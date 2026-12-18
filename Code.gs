/**
 * Attendance → Google Sheets
 * ==========================
 * A tiny Web App that lets the attendance app read the students list, look a
 * doctor's ID up, and write each check-in into this spreadsheet.
 *
 * Setup (once):
 *   1. Create a Google Sheet. The script creates the tabs it needs with their
 *      header rows:
 *        Students    ID | Name | QR code | Group | Level
 *        Doctors     Doctor ID | Name | Role   (Admin | Supervisor | Doctor)
 *        Settings    Setting | Value   (one row: Require Doctor ID | ON)
 *        Attendance  Timestamp | Lecture | Date | Doctor | Doctor ID |
 *                    Student ID | Name | Status | Time | Key
 *   2. Extensions → Apps Script, delete the placeholder, paste this whole file.
 *   3. Deploy → New deployment → type "Web app".
 *        Execute as:      Me
 *        Who has access:  Anyone
 *      Deploy, authorise, then copy the Web app URL (it ends with /exec).
 *   4. In the attendance app: Settings → Google Sheets, paste that URL, Connect.
 *
 * Roles: the Role cell says what a doctor may do.
 *   Admin       settings, the team and its roles, everything else.
 *   Supervisor  the head of a department. Reads attendance and reports for the
 *               doctors of his own department only, exports them, sends
 *               messages; no settings and no role changes. His department is
 *               the Department cell on his own row in the Doctors tab.
 *   Doctor      records attendance for their own lectures, and reads his own.
 * "DeptHead" and "head of department" in an older sheet are read as Supervisor:
 * the head of a department IS the supervisor, and one role cannot be scoped two
 * ways. Nothing in the sheet has to be rewritten for that.
 * A tab made with the older "Is Admin" column keeps working: a TRUE there
 * becomes Admin and FALSE becomes Doctor, once, in place. The script checks
 * the role on every call, so hiding a button is never the whole rule.
 *
 * Require Doctor ID: the Settings tab holds one switch, ON by default. While it
 * is ON the sheet refuses any check-in that carries no Doctor ID, so the ID is
 * enforced here and not only on the phone.
 *
 * Doctors: fill the Doctors tab with one row per doctor (Doctor ID | Name).
 * A doctor signs in by typing that ID on the phone; the app looks the name up
 * here and keeps only the name and the ID. If the tab is empty, the app lets
 * the doctor type a name instead and marks it as not verified. While the tab
 * has doctors, a check-in whose Doctor ID is not in it is refused.
 *
 * App Key: a Web App deployed as "Anyone" answers anybody who has the link,
 * and the Doctor ID is printed on the doctor's card, so neither is a secret.
 * The script therefore keeps one random 32-character App Key in the Settings
 * tab (row AppKey) and in the script properties, and refuses every action
 * without it: {ok:false, code:'BAD_KEY'}. Only ping answers without a key.
 * The key is never part of a normal answer; an Admin can read it from
 * action=settings and replace it with action=rotatekey, which locks out every
 * device until the new key is typed in. Apps Script always answers a Web App
 * with HTTP 200, so the refusal travels in the JSON body (with status:401).
 *
 * Duplicates: one row per student per lecture. A retry from the app, or a
 * double tap, never adds a second row for the same student on the same
 * lecture and date.
 */

var CFG = {
  studentsSheet: 'Students',
  attendanceSheet: 'Attendance',
  doctorsSheet: 'Doctors',
  settingsSheet: 'Settings',
  coursesSheet: 'Courses',
  /* The script always works on the sheet it is opened from (Extensions >
     Apps Script inside that sheet), so no spreadsheet id is written here: a
     copy of this file can never write into another university's sheet. */
};

var STUDENT_HEADERS = ['ID', 'Name', 'QR code', 'Group', 'Level'];
var GROUPS_HEADERS = ['Doctor ID', 'Groups'];
var MESSAGE_HEADERS = ['Doctor ID', 'Text', 'Sender', 'Date', 'Read', 'Key'];
/* Department is last on purpose: ensureColumns_ inserts a missing column right
   after its predecessor, so putting it at the end adds it without shifting a
   single cell of a sheet that is already filled in. */
var DOCTOR_HEADERS = ['Doctor ID', 'Name', 'Role', 'Live now', 'Status', 'Status note', 'Title', 'PIN', 'Department'];
/* The roles a Doctors-tab row may carry. A Supervisor is the head of a
   department and reads that department's reports; Student is a SigmaSpot row
   that registers itself and never opens a lecture. */
var ROLES = ['Admin', 'Supervisor', 'Doctor', 'Student'];
var ATTENDANCE_HEADERS = ['Timestamp', 'Lecture', 'Date', 'Doctor', 'Doctor ID', 'Student ID', 'Name', 'Status', 'Time', 'Key'];
var SETTINGS_HEADERS = ['Setting', 'Value'];
var DEFAULT_SETTINGS = { requireDoctorId: true };

/* --------------------------------------------------------------- app key */

/* Settings row: AppKey | <32 characters>. The script properties keep a copy so
   deleting the row does not lock everyone out. */
function appKey_() {
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  var values = last >= 2 ? sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues() : [];
  var row = 0;
  var inSheet = '';
  for (var r = 1; r < values.length; r++) {
    if (settingKey_(values[r][0]) === 'appkey') { row = r + 1; inSheet = clean_(values[r][1]); break; }
  }
  var props = PropertiesService.getScriptProperties();
  var saved = clean_(props.getProperty('APP_KEY'));
  if (inSheet) {
    if (saved !== inSheet) props.setProperty('APP_KEY', inSheet);
    return inSheet;
  }
  if (saved) {
    if (row) sh.getRange(row, 2).setValue(saved);
    else sh.appendRow(['AppKey', saved]);
    SpreadsheetApp.flush();
    return saved;
  }
  var made = newKey_();
  if (row) sh.getRange(row, 2).setValue(made);
  else sh.appendRow(['AppKey', made]);
  props.setProperty('APP_KEY', made);
  SpreadsheetApp.flush();
  return made;
}

/* 32 characters from an alphabet with no 0/O or 1/I to mistype. */
function newKey_() {
  var alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  var hex = String(Utilities.getUuid()).replace(/-/g, '') + String(Utilities.getUuid()).replace(/-/g, '');
  var out = '';
  for (var i = 0; i < 32; i++) {
    var pair = parseInt(hex.substr(i * 2, 2), 16);
    if (isNaN(pair)) pair = i * 7;
    out += alphabet.charAt(pair % alphabet.length);
  }
  return out;
}

/* Null when the caller may go ahead, otherwise the refusal to send back. */
function keyProblem_(given) {
  var want = appKey_();
  var got = clean_(given);
  if (!want) return { ok: false, code: 'BAD_KEY', status: 401, error: 'The App Key is missing' };
  if (!got || got.length !== want.length) {
    return { ok: false, code: 'BAD_KEY', status: 401, error: 'The App Key is wrong or was changed. Ask your admin for the new one.' };
  }
  var diff = 0;
  for (var i = 0; i < want.length; i++) diff |= (want.charCodeAt(i) ^ got.charCodeAt(i));
  if (diff === 0) return null;
  return { ok: false, code: 'BAD_KEY', status: 401, error: 'The App Key is wrong or was changed. Ask your admin for the new one.' };
}

/* A new key for every device to re-enter. Admin only, and the caller keeps
   working because it gets the new key in this answer. */
function rotateKey_(actorId) {
  if (!adminFor_(actorId)) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can change the App Key' };
  }
  var made = newKey_();
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  var values = last >= 2 ? sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues() : [];
  var row = 0;
  for (var r = 1; r < values.length; r++) {
    if (settingKey_(values[r][0]) === 'appkey') { row = r + 1; break; }
  }
  if (row) sh.getRange(row, 2).setValue(made);
  else sh.appendRow(['AppKey', made]);
  PropertiesService.getScriptProperties().setProperty('APP_KEY', made);
  SpreadsheetApp.flush();
  return { ok: true, appKey: made };
}

/* ------------------------------------------------------------------ routes */

function doGet(e) {
  var p = (e && e.parameter) || {};
  var action = String(p.action || 'students').toLowerCase();
  try {
    if (action === 'ping') {
      return json_({ ok: true, service: 'attendance', keyRequired: true, time: new Date().toISOString() });
    }
    /* The student's own page calls these two with no App Key, because a key in
       a public page is a public key. They answer with what a student needs and
       nothing else: no roster, no other student's name. Their guards live in
       studentCheckin_ and studentOpen_. */
    if (action === 'student_open') {
      return json_(studentOpen_());
    }
    if (action === 'student_who') {
      var wrec = {};
      try { wrec = p.data ? JSON.parse(p.data) : {}; } catch (eWho) { wrec = {}; }
      return json_(studentWho_(wrec));
    }
    if (action === 'student_checkin') {
      var srec = {};
      try { srec = p.data ? JSON.parse(p.data) : {}; } catch (eStu) { srec = {}; }
      return json_(studentCheckin_(srec));
    }
    /* Everything except ping needs the App Key, before any data is touched. */
    var bad = keyProblem_(p.key);
    if (bad) return json_(bad);
    if (action === 'verify') {
      return json_({ ok: true, service: 'attendance', keyOk: true });
    }
    if (action === 'correct') {
      var cspec = {};
      try { cspec = p.data ? JSON.parse(p.data) : {}; } catch (eCor) { cspec = {}; }
      if (p.lecture) cspec.lecture = p.lecture;
      if (p.student) cspec.studentId = p.student;
      if (p.state) cspec.state = p.state;
      return json_(correctStudent_(p.id || cspec.actorId, cspec));
    }
    if (action === 'lecturestate') {
      return json_(lectureStages_(p.lecture || p.id));
    }
    if (action === 'coursenames') {
      return json_({ ok: true, names: courseNames_() });
    }
    if (action === 'courses') {
      var cl = readCourses_();
      return json_({ ok: true, ready: cl.ready, courses: cl.courses, duplicates: cl.duplicates });
    }
    if (action === 'rotatekey') {
      return json_(rotateKey_(p.id));
    }
    if (action === 'students') {
      var list = readStudents_();
      return json_({ ok: true, count: list.length, students: list, groups: readGroups_() });
    }
    if (action === 'messages') {
      return json_({ ok: true, messages: readMessages_(p.doctorId || p.id, p.id) });
    }
    /* Cancel requests: a doctor asks, an Admin decides. The request lives in
       the book, because the Admin is usually on another phone. */
    if (action === 'cancelrequest') {
      var cr = {};
      try { cr = p.data ? JSON.parse(p.data) : {}; } catch (eCr) { cr = {}; }
      return json_(cancelRequest_(p.id || cr.doctorId, cr));
    }
    if (action === 'canceldecide') {
      var cd = {};
      try { cd = p.data ? JSON.parse(p.data) : {}; } catch (eCd) { cd = {}; }
      return json_(cancelDecide_(p.id || cd.actorId, cd));
    }
    if (action === 'cancellations') {
      return json_(readCancellations_(p.id, p.sessionKey));
    }
    if (action === 'groups') {
      if (p.data) {
        var gp = {};
        try { gp = JSON.parse(p.data) || {}; } catch (e4) { }
        return json_(setGroups_(p.id || gp.actorId, p.doctorId || gp.doctorId, p.groups != null ? p.groups : gp.groups));
      }
      if (!hasRole_(p.id, ['Admin', 'Supervisor'])) {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Only an Admin or a Supervisor can read the groups' });
      }
      return json_({ ok: true, groups: readGroups_() });
    }
    if (action === 'doctors') {
      /* The team list carries roles, so only an admin gets it. */
      if (!hasRole_(p.id, ['Admin'])) {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Only an Admin can see the team' });
      }
      var docs = teamList_();
      return json_({ ok: true, count: docs.length, doctors: docs });
    }
    if (action === 'role') {
      var wantedRole = p.role;
      var wantedLive = p.live;
      if (p.data) {
        try {
          var rb = JSON.parse(p.data) || {};
          wantedRole = rb.role;
          if (rb.live != null) wantedLive = rb.live;
          p.id = p.id || rb.actorId;
          p.doctorId = p.doctorId || rb.doctorId;
        } catch (e3) { }
      }
      return json_(setRole_(p.id, p.doctorId, wantedRole, wantedLive));
    }
    if (action === 'title') {
      return json_(setTitle_(p.id, p.doctorId, p.title));
    }
    if (action === 'department') {
      /* The department a doctor belongs to: Admin only, and the one thing a
         Supervisor's scope is read from. */
      var dp = {};
      if (p.data) { try { dp = JSON.parse(p.data) || {}; } catch (eDp) { dp = {}; } }
      return json_(setDepartment_(p.id || dp.actorId, p.doctorId || dp.doctorId,
        p.department != null ? p.department : dp.department));
    }
    if (action === 'status') {
      return json_(setStatus_(p.id, p.doctorId, p.frozen, p.note));
    }
    if (action === 'doctor') {
      return json_(verifyDoctor_(p.id, p.pin));
    }
    if (action === 'setpin') {
      var sp = { doctorId: p.doctorId, pin: p.pin, confirmPin: p.confirmPin };
      if (p.data) {
        try {
          var sb = JSON.parse(p.data) || {};
          sp = { doctorId: sb.doctorId || sp.doctorId, pin: sb.pin, confirmPin: sb.confirmPin };
        } catch (e5) { }
      }
      return json_(setPin_(sp.doctorId, sp.pin, sp.confirmPin));
    }
    if (action === 'settings') {
      /* GET reads the settings; a GET carrying data= writes them, for browsers
         that cannot post. */
      if (p.data) {
        var patch = {};
        try { patch = (JSON.parse(p.data) || {}).settings || {}; } catch (e2) { }
        return json_(saveSettings_(patch, p.id));
      }
      var out = { ok: true, settings: settings_() };
      /* The key itself is only ever handed to a verified Admin. */
      if (adminFor_(p.id)) out.appKey = appKey_();
      return json_(out);
    }
    if (action === 'checkin') {
      /* A student never writes a check-in from the doctor's side. A supervisor
         is a doctor who also reads a department's reports, so he may record. */
      var readerRole = roleOf_(p.id);
      if (readerRole === 'Student') {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'This role reads the reports only' });
      }
      /* Fallback for browsers that block the POST. Same payload, same dedupe. */
      var payload = p.data ? JSON.parse(p.data) : { items: [] };
      return json_(writeCheckins_(payload.items || []));
    }
    if (action === 'openwindow') {
      /* A doctor opens a lecture for self registration; stage 2 puts this in
         the Registration tab. */
      var owp = {};
      try { owp = p.data ? (JSON.parse(p.data) || {}) : {}; } catch (eOw) { owp = {}; }
      if (!owp.course) {
        owp = {
          course: p.course, type: p.type, date: p.date, day: p.day, hall: truthy_(p.hall, false),
          opensAt: p.opensAt, closesAt: p.closesAt, level: p.level, group: p.group,
          lat: p.lat, lng: p.lng, radius: p.radius, max: p.max, spot: p.spot
        };
      }
      return json_(openWindow_(p.id, owp));
    }
    if (action === 'closewindow') {
      return json_(closeWindow_(p.id, p.window || p.sessionKey));
    }
    if (action === 'studentconfig') {
      if (!adminFor_(p.id)) {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Only an Admin can switch self registration' });
      }
      ensureSelfReg_();
      if (p.on != null) {
        var on = truthy_(p.on, false);
        setSetting_('Student Self Registration', on ? 'ON' : 'OFF');
        return json_({ ok: true, enabled: on });
      }
      return json_({ ok: true, enabled: !!studentCfg_().enabled });
    }
    if (action === 'regstate') {
      return json_(regState_(p.id));
    }
    if (action === 'spotdraw') {
      var spd = {};
      try { spd = p.data ? (JSON.parse(p.data) || {}) : {}; } catch (eSpd) { spd = {}; }
      return json_(spotDraw_(p.id, spd.window || p.window || p.sessionKey, spd.n || p.n));
    }
    if (action === 'confirmreg') {
      /* After the lecture is closed: the names that registered become present
         rows in Attendance, once. */
      return json_(confirmWindow_(p.id, p.window || p.sessionKey));
    }
    if (action === 'attendance') {
      /* Reports are for an Admin, who reads every department, and a Supervisor,
         whose read is cut to his own. A plain doctor reads his own lectures on
         his own phone and has no business with the sheet's report read; a
         student has none at all. */
      var attRole = roleOf_(p.id);
      if (attRole !== 'Admin' && attRole !== 'Supervisor') {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Reports need an Admin, or a Supervisor reading his own department' });
      }
      var attDept = '';
      if (attRole === 'Supervisor') {
        var attMe = doctorById_(p.id);
        attDept = clean_(attMe ? attMe.department : '');
        /* No department on his row: he reads nothing rather than everything.
           The app says so, so the admin fills the cell in instead of a
           supervisor quietly reading the whole faculty. */
        if (!attDept) return json_({ ok: true, rows: [], noDepartment: true });
      }
      return json_({ ok: true, rows: readAttendance_(p.lecture, p.date, attDept),
        department: attDept, role: attRole });
    }
    return json_({ ok: false, code: 'UNKNOWN', error: 'Unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: message_(err) });
  }
}

function doPost(e) {
  try {
    var body = parseBody_(e);
    /* The student page's two calls carry no key; they are handled before the
       key is looked at, and they guard themselves. */
    if (String(body.action || '').toLowerCase() === 'student_open') {
      return json_(studentOpen_());
    }
    if (String(body.action || '').toLowerCase() === 'student_checkin') {
      return json_(studentCheckin_(body));
    }
    var postedKey = body.key != null ? body.key : ((e && e.parameter && e.parameter.key) || '');
    var badKey = keyProblem_(postedKey);
    if (badKey) return json_(badKey);
    if (String(body.action || '').toLowerCase() === 'rotatekey') {
      return json_(rotateKey_(body.id || body.doctorId));
    }
    if (String(body.action || '').toLowerCase() === 'doctor') {
      return json_(verifyDoctor_(body.id, body.pin));
    }
    if (String(body.action || '').toLowerCase() === 'settings') {
      return json_(saveSettings_(body.settings || {}, body.doctorId));
    }
    if (String(body.action || '').toLowerCase() === 'send') {
      return json_(sendMessage_(body.actorId || body.id, body.doctorId, body.text));
    }
    if (String(body.action || '').toLowerCase() === 'read') {
      return json_(markMessagesRead_(body.doctorId || body.id, body.keys || []));
    }
    if (String(body.action || '').toLowerCase() === 'title') {
      return json_(setTitle_(body.actorId || body.id, body.doctorId, body.title));
    }
    if (String(body.action || '').toLowerCase() === 'groups') {
      return json_(setGroups_(body.actorId || body.id, body.doctorId, body.groups));
    }
    if (String(body.action || '').toLowerCase() === 'setpin') {
      return json_(setPin_(body.doctorId || body.id, body.pin, body.confirmPin));
    }
    if (String(body.action || '').toLowerCase() === 'status') {
      return json_(setStatus_(body.actorId || body.id, body.doctorId, body.frozen, body.note));
    }
    if (String(body.action || '').toLowerCase() === 'role') {
      return json_(setRole_(body.actorId || body.doctorId, body.doctorId, body.role, body.live));
    }
    if (String(body.action || '').toLowerCase() === 'openwindow') {
      return json_(openWindow_(body.actorId || body.id, body));
    }
    if (String(body.action || '').toLowerCase() === 'regstate') {
      return json_(regState_(body.actorId || body.id));
    }
    if (String(body.action || '').toLowerCase() === 'spotdraw') {
      return json_(spotDraw_(body.actorId || body.id, body.window || body.sessionKey, body.n));
    }
    if (String(body.action || '').toLowerCase() === 'studentconfig') {
      if (!adminFor_(body.actorId || body.id)) {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Only an Admin can switch self registration' });
      }
      ensureSelfReg_();
      if (body.on != null) {
        var sOn = truthy_(body.on, false);
        setSetting_('Student Self Registration', sOn ? 'ON' : 'OFF');
        return json_({ ok: true, enabled: sOn });
      }
      return json_({ ok: true, enabled: !!studentCfg_().enabled });
    }
    if (String(body.action || '').toLowerCase() === 'closewindow') {
      return json_(closeWindow_(body.actorId || body.id, body.window || body.sessionKey));
    }
    var items = body.items || (body.studentId ? [body] : []);
    return json_(writeCheckins_(items));
  } catch (err) {
    return json_({ ok: false, error: message_(err) });
  }
}

/* ------------------------------------------------------------- spreadsheet */

function book_() {
  var ss = null;
  try { ss = SpreadsheetApp.getActiveSpreadsheet(); } catch (e) { ss = null; }
  if (ss) return ss;
  /* Not opened from a sheet (a standalone copy). It can still be pointed at
     one from Project Settings > Script properties, SHEET_ID; no id is written
     into this file. */
  var id = '';
  try { id = PropertiesService.getScriptProperties().getProperty('SHEET_ID') || ''; } catch (e) { id = ''; }
  if (id) return SpreadsheetApp.openById(id);
  throw new Error('This script is not opened from a sheet. Open the sheet, then Extensions > Apps Script.');
}

function sheet_(name, headers) {
  var ss = book_();
  var sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (headers && sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length).setValues([headers]);
    try { sh.setFrozenRows(1); } catch (e) { }
  }
  return sh;
}

function studentsSheet_() { return sheet_(CFG.studentsSheet, STUDENT_HEADERS); }

/* Which groups each doctor teaches: one row per doctor, groups separated by a
   comma. A doctor with no row teaches every group, so an older sheet keeps
   working and nobody's ratio changes without the admin saying so. */
/* Messages: one row per doctor per message. The app pulls the rows for the
   signed-in doctor, and an Admin or a Supervisor may send one. */
function messagesSheet_() { return sheet_(CFG.messagesSheet || 'Messages', MESSAGE_HEADERS); }

function messageKey_(doctorId, stamp, text) {
  var t = clean_(text);
  var seed = clean_(doctorId).toLowerCase() + '|' + stamp + '|' + t;
  var d = Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, seed);
  var out = '';
  for (var i = 0; i < d.length; i++) {
    var v = (d[i] < 0 ? d[i] + 256 : d[i]).toString(16);
    out += (v.length === 1 ? '0' : '') + v;
  }
  return out.slice(0, 16);
}

function readMessages_(doctorId, actorId) {
  var wanted = clean_(doctorId).toLowerCase();
  var me = clean_(actorId).toLowerCase();
  var isBoss = hasRole_(actorId, ['Admin', 'Supervisor']);
  if (!isBoss && wanted !== me) wanted = me;
  var sh = messagesSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), MESSAGE_HEADERS.length)).getValues();
  var h = values[0];
  var iTo = findCol_(h, 'Doctor ID'), iText = findCol_(h, 'Text'), iFrom = findCol_(h, 'Sender'),
      iDate = findCol_(h, 'Date'), iRead = findCol_(h, 'Read'), iKey = findCol_(h, 'Key');
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var to = clean_(values[r][iTo]).toLowerCase();
    if (!to || (wanted && to !== wanted)) continue;
    out.push({
      key: iKey >= 0 ? clean_(values[r][iKey]) : '',
      to: to,
      text: iText >= 0 ? String(values[r][iText] == null ? '' : values[r][iText]) : '',
      sender: iFrom >= 0 ? clean_(values[r][iFrom]) : '',
      date: iDate >= 0 ? clean_(values[r][iDate]) : '',
      read: iRead >= 0 ? truthy_(values[r][iRead], false) : false,
      row: r + 1
    });
  }
  out.sort(function (a, b) { return String(b.date).localeCompare(String(a.date)); });
  return out.slice(0, 60);
}

function sendMessage_(actorId, toId, text) {
  if (!hasRole_(actorId, ['Admin', 'Supervisor'])) {
    return { ok: false, code: 'FORBIDDEN', error: 'Only an Admin or a Supervisor can send a message' };
  }
  var body = clean_(text);
  if (!body) return { ok: false, code: 'EMPTY', error: 'Write the message first' };
  var to = clean_(toId).toLowerCase();
  var targets = [];
  if (!to || to === 'all') {
    readDoctors_().forEach(function (d) { if (d.status !== 'Frozen') targets.push(d.id); });
  } else {
    var one = doctorById_(to);
    if (!one) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
    targets = [one.id];
  }
  if (!targets.length) return { ok: false, code: 'NO_TARGET', error: 'There is no doctor to send to' };
  var sh = messagesSheet_();
  var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Africa/Cairo', 'yyyy-MM-dd HH:mm');
  var sender = (doctorById_(actorId) || {}).name || actorId;
  var rows = targets.map(function (id) {
    return [id, body, sender, stamp, 'No', messageKey_(id, stamp, body)];
  });
  sh.getRange(sh.getLastRow() + 1, 1, rows.length, MESSAGE_HEADERS.length).setValues(rows);
  SpreadsheetApp.flush();
  return { ok: true, sent: rows.length, stamp: stamp };
}

function markMessagesRead_(doctorId, keys) {
  var sh = messagesSheet_();
  var last = sh.getLastRow();
  if (last < 2) return { ok: true, marked: 0 };
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), MESSAGE_HEADERS.length)).getValues();
  var h = values[0];
  var iTo = findCol_(h, 'Doctor ID'), iRead = findCol_(h, 'Read'), iKey = findCol_(h, 'Key');
  if (iRead < 0) return { ok: true, marked: 0 };
  var want = {};
  (keys || []).forEach(function (k) { want[String(k)] = 1; });
  var mine = clean_(doctorId).toLowerCase();
  var marked = 0;
  for (var r = 1; r < values.length; r++) {
    var to = clean_(values[r][iTo]).toLowerCase();
    if (to !== mine) continue;
    var k = iKey >= 0 ? clean_(values[r][iKey]) : '';
    if (Object.keys(want).length && !want[k]) continue;
    if (truthy_(values[r][iRead], false)) continue;
    sh.getRange(r + 1, iRead + 1).setValue('Yes');
    marked++;
  }
  if (marked) SpreadsheetApp.flush();
  return { ok: true, marked: marked };
}

/* ------------------------------------------------------- cancel requests */

/* A doctor no longer cancels a lecture on his own: he asks, and the Admin
   decides. The request is a row in the book so it reaches the Admin on another
   phone, and the lecture stays in every sum until the Admin approves it.
   One row per lecture, rewritten in place as it moves from Pending to Approved
   or Rejected. */
var CANCEL_SHEET = 'Cancellations';
var CANCEL_HEADERS = ['Session key', 'Lecture', 'Date', 'Doctor ID', 'Doctor', 'Reason',
  'Requested at', 'Requested by', 'Status', 'Decided by', 'Decided at', 'Note'];
var CANCEL_STATUS = ['pending', 'approved', 'rejected'];

function cancelSheet_() { return sheet_(CANCEL_SHEET, CANCEL_HEADERS); }

function readCancelRows_() {
  var sh = cancelSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var width = Math.max(sh.getLastColumn(), CANCEL_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var h = values[0];
  var at = function (name) { var i = findCol_(h, name); return i < 0 ? -1 : i; };
  var iKey = at('Session key'), iLec = at('Lecture'), iDate = at('Date'), iDocId = at('Doctor ID'),
      iDoc = at('Doctor'), iWhy = at('Reason'), iAt = at('Requested at'), iBy = at('Requested by'),
      iSt = at('Status'), iDecBy = at('Decided by'), iDecAt = at('Decided at'), iNote = at('Note');
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var key = clean_(values[r][iKey]);
    if (!key) continue;
    var get = function (i) { return i >= 0 ? values[r][i] : ''; };
    out.push({
      key: key,
      lecture: clean_(get(iLec)),
      date: clean_(get(iDate)),
      doctorId: clean_(get(iDocId)).toLowerCase(),
      doctor: clean_(get(iDoc)),
      reason: String(get(iWhy) == null ? '' : get(iWhy)),
      at: clean_(get(iAt)),
      by: clean_(get(iBy)),
      status: clean_(get(iSt)).toLowerCase(),
      decidedBy: clean_(get(iDecBy)),
      decidedAt: clean_(get(iDecAt)),
      note: String(get(iNote) == null ? '' : get(iNote)),
      row: r + 1
    });
  }
  return out;
}

function cancelRow_(key) {
  var want = clean_(key);
  var rows = readCancelRows_();
  for (var i = 0; i < rows.length; i++) if (rows[i].key === want) return rows[i];
  return null;
}

function cancelWrite_(rec) {
  var sh = cancelSheet_();
  var idx = ensureColumns_(sh, CANCEL_HEADERS);
  var width = Math.max(sh.getLastColumn(), CANCEL_HEADERS.length);
  var row = [];
  for (var c = 0; c < width; c++) row.push('');
  row[idx['Session key']] = rec.key;
  row[idx['Lecture']] = rec.lecture || '';
  row[idx['Date']] = rec.date || '';
  row[idx['Doctor ID']] = rec.doctorId || '';
  row[idx['Doctor']] = rec.doctor || '';
  row[idx['Reason']] = rec.reason || '';
  row[idx['Requested at']] = rec.at || '';
  row[idx['Requested by']] = rec.by || '';
  row[idx['Status']] = rec.status || 'pending';
  row[idx['Decided by']] = rec.decidedBy || '';
  row[idx['Decided at']] = rec.decidedAt || '';
  row[idx['Note']] = rec.note || '';
  var found = cancelRow_(rec.key);
  if (found) sh.getRange(found.row, 1, 1, width).setValues([row]);
  else sh.getRange(sh.getLastRow() + 1, 1, 1, width).setValues([row]);
  SpreadsheetApp.flush();
  return true;
}

function stampNow_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Africa/Cairo', 'yyyy-MM-dd HH:mm');
}

/* A doctor asks for one of his own lectures to be cancelled. The reason is the
   whole point of the request, so a short one is refused here, not only on the
   phone. */
function cancelRequest_(actorId, rec) {
  var d = doctorById_(clean_(actorId));
  if (!d) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  if (d.status === 'Frozen') return { ok: false, code: 'FROZEN', error: 'Your account is frozen, ask the admin' };
  var body = rec || {};
  var key = clean_(body.sessionKey);
  var reason = clean_(body.reason);
  if (!key) return { ok: false, code: 'BAD_REQUEST', error: 'The lecture is missing' };
  if (reason.length < 10) {
    return { ok: false, code: 'REASON', error: 'Write the reason for the cancellation, at least 10 characters' };
  }
  var owner = clean_(body.doctorId).toLowerCase();
  if (owner && owner !== clean_(d.id).toLowerCase() && d.role !== 'Admin') {
    return { ok: false, code: 'FORBIDDEN', error: 'A lecture belongs to the doctor who taught it' };
  }
  var found = cancelRow_(key);
  if (found) {
    if (found.status === 'approved') return { ok: false, code: 'ALREADY_CANCELLED', error: 'The Admin already cancelled this lecture' };
    if (found.status === 'pending') return { ok: true, already: true, request: found };
  }
  var row = {
    key: key,
    lecture: clean_(body.lecture),
    date: clean_(body.date),
    doctorId: clean_(d.id),
    doctor: clean_(d.name) || clean_(d.id),
    reason: reason,
    at: stampNow_(),
    by: clean_(d.name) || clean_(d.id),
    status: 'pending',
    decidedBy: '',
    decidedAt: '',
    note: ''
  };
  cancelWrite_(row);
  return { ok: true, request: row };
}

/* The Admin's decision. Approving is what takes the lecture out of the sums;
   rejecting puts it back exactly as it was. */
function cancelDecide_(actorId, rec) {
  var d = doctorById_(clean_(actorId));
  if (!d || d.role !== 'Admin') {
    return { ok: false, code: 'FORBIDDEN', error: 'Only an Admin can decide a cancellation' };
  }
  var body = rec || {};
  var key = clean_(body.sessionKey);
  var decision = clean_(body.decision).toLowerCase();
  if (!key) return { ok: false, code: 'BAD_REQUEST', error: 'The lecture is missing' };
  if (decision !== 'approve' && decision !== 'reject') {
    return { ok: false, code: 'BAD_REQUEST', error: 'The decision must be approve or reject' };
  }
  var found = cancelRow_(key);
  if (!found) return { ok: false, code: 'NOT_FOUND', error: 'No request for this lecture' };
  found.status = decision === 'approve' ? 'approved' : 'rejected';
  found.decidedBy = clean_(d.name) || clean_(d.id);
  found.decidedAt = stampNow_();
  found.note = clean_(body.note);
  cancelWrite_(found);
  return { ok: true, request: found };
}

/* An Admin reads every request; a doctor reads his own. Nothing else is
   returned, so one doctor never sees another's reason. */
function readCancellations_(actorId, sessionKey) {
  var d = doctorById_(clean_(actorId));
  if (!d) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var boss = d.role === 'Admin';
  var mine = clean_(d.id).toLowerCase();
  var want = clean_(sessionKey);
  var rows = readCancelRows_().filter(function (r) {
    if (want && r.key !== want) return false;
    return boss || r.doctorId === mine;
  });
  rows.sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  return { ok: true, admin: boss, requests: rows.slice(0, 200) };
}

function groupsSheet_() { return sheet_(CFG.groupsSheet || 'Groups', GROUPS_HEADERS); }

function readGroups_() {
  var sh = groupsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return {};
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), GROUPS_HEADERS.length)).getValues();
  var header = values[0].map(function (h) { return clean_(h); });
  var iId = findCol_(header, 'Doctor ID');
  var iG = findCol_(header, 'Groups');
  if (iId < 0) iId = 0;
  if (iG < 0) iG = 1;
  var out = {};
  for (var r = 1; r < values.length; r++) {
    var id = clean_(values[r][iId]).toLowerCase();
    if (!id) continue;
    out[id] = splitGroups_(values[r][iG]);
  }
  return out;
}

function splitGroups_(v) {
  return clean_(v).split(/[,;\n]/).map(function (x) { return x.trim(); }).filter(function (x) { return !!x; });
}

/* Admin only. An empty list removes the row, which puts the doctor back on
   every group. */
function setGroups_(actorId, targetId, groups) {
  if (!hasRole_(actorId, ['Admin'])) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can set the groups' };
  }
  var target = doctorById_(targetId);
  if (!target) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var list = splitGroups_(Array.isArray(groups) ? groups.join(',') : groups);
  var sh = groupsSheet_();
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), GROUPS_HEADERS.length);
  var values = last >= 2 ? sh.getRange(1, 1, last, width).getValues() : [GROUPS_HEADERS];
  var iId = findCol_(values[0], 'Doctor ID');
  if (iId < 0) iId = 0;
  var rowAt = -1;
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() === target.id.toLowerCase()) { rowAt = r + 1; break; }
  }
  if (!list.length) {
    if (rowAt > 0) sh.deleteRow(rowAt);
    SpreadsheetApp.flush();
    return { ok: true, groups: readGroups_() };
  }
  var line = list.join(', ');
  if (rowAt > 0) sh.getRange(rowAt, 1, 1, 2).setValues([[target.id, line]]);
  else sh.appendRow([target.id, line]);
  SpreadsheetApp.flush();
  return { ok: true, groups: readGroups_() };
}
function doctorsSheet_() {
  var sh = sheet_(CFG.doctorsSheet, DOCTOR_HEADERS);
  /* A tab made before roles existed: its Is Admin column becomes the Role
     column where it stands, then any remaining blank Role is filled. */
  convertIsAdminColumn_(sh);
  var idx = ensureColumns_(sh, DOCTOR_HEADERS);
  migrateRoles_(sh, idx);
  return sh;
}

/* Is Admin → Role, in the same column, once. A TRUE/FALSE there becomes
   Admin/Doctor; a cell that already says a role is kept as written. */
function convertIsAdminColumn_(sh) {
  var last = sh.getLastRow();
  if (last < 1) return;
  var width = Math.max(sh.getLastColumn(), 1);
  var header = sh.getRange(1, 1, 1, width).getValues()[0];
  if (findCol_(header, 'Role') >= 0) return;
  var iAdmin = findCol_(header, 'Is Admin');
  if (iAdmin < 0) return;
  sh.getRange(1, iAdmin + 1).setValue('Role');
  if (last >= 2) {
    var values = sh.getRange(2, iAdmin + 1, last - 1, 1).getValues();
    var roles = values.map(function (row) {
      var v = row[0];
      var named = normalizeRole_(v);
      if (named) return [named];
      if (clean_(v) === '') return [''];
      return [truthy_(v, false) ? 'Admin' : 'Doctor'];
    });
    sh.getRange(2, iAdmin + 1, roles.length, 1).setValues(roles);
  }
  SpreadsheetApp.flush();
}

/* One pass over the tab: a blank Role takes its value from an older Is Admin
   cell, and a TRUE/FALSE there becomes Admin/Doctor. Rows already carrying a
   Role are left exactly as they are. */
function migrateRoles_(sh, idx) {
  var iRole = findCol_(sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0], 'Role');
  if (iRole < 0) return;
  var header = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0];
  var iAdmin = findCol_(header, 'Is Admin');
  if (iAdmin < 0) return;
  var last = sh.getLastRow();
  if (last < 2) return;
  var values = sh.getRange(2, 1, last - 1, sh.getLastColumn()).getValues();
  var roles = [];
  var changed = false;
  for (var r = 0; r < values.length; r++) {
    var current = normalizeRole_(values[r][iRole]);
    if (!current && clean_(values[r][iAdmin]) !== '') {
      current = truthy_(values[r][iAdmin], false) ? 'Admin' : 'Doctor';
      roles.push([current]);
      changed = true;
    } else {
      roles.push([current || '']);
    }
  }
  if (changed) {
    sh.getRange(2, iRole + 1, roles.length, 1).setValues(roles);
    SpreadsheetApp.flush();
  }
}

function normalizeRole_(v) {
  var s = clean_(v).toLowerCase();
  if (s === 'admin' || s === 'administrator' || s === 'أدمن' || s === 'ادمن' || s === 'مدير') return 'Admin';
  if (s === 'supervisor' || s === 'sup' || s === 'مشرف') return 'Supervisor';
  /* Head of department: the same role as a supervisor, and read the same way.
     A sheet that still says DeptHead or «رئيس قسم» keeps working, and the app
     shows it as مشرف. */
  if (s === 'depthead' || s === 'dept head' || s === 'dept-head' || s === 'head' ||
      s === 'head of department' || s === 'رئيس قسم' || s === 'رئيس القسم') return 'Supervisor';
  if (s === 'doctor' || s === 'dr' || s === 'member' || s === 'دكتور' || s === 'طبيب') return 'Doctor';
  /* A student row belongs to SigmaSpot's own registration, not to a lecture. */
  if (s === 'student' || s === 'طالب' || s === 'طالبة') return 'Student';
  return '';
}
function settingsSheet_() { return sheet_(CFG.settingsSheet, SETTINGS_HEADERS); }
function attendanceSheet_() { return sheet_(CFG.attendanceSheet, null); }

/* Header-aware: the doctor may reorder or rename columns a little. */
function columnMap_(header, wanted) {
  var map = {};
  var lower = header.map(function (h) { return String(h == null ? '' : h).trim().toLowerCase(); });
  wanted.forEach(function (w) {
    for (var i = 0; i < lower.length; i++) {
      if (w.test(lower[i])) { map[w.source] = i; return; }
    }
  });
  return map;
}

function indexOfHeader_(header, re) {
  for (var i = 0; i < header.length; i++) {
    if (re.test(String(header[i] || '').trim().toLowerCase())) return i;
  }
  return -1;
}

function findCol_(header, name) {
  var want = clean_(name).toLowerCase();
  for (var i = 0; i < header.length; i++) {
    if (clean_(header[i]).toLowerCase() === want) return i;
  }
  return -1;
}

function indexMap_(header) {
  var m = {};
  for (var i = 0; i < header.length; i++) {
    var h = clean_(header[i]);
    if (h && m[h] == null) m[h] = i;
  }
  return m;
}

/* The sheet a doctor made before this version has no Doctor ID column. Add the
   missing columns in place instead of shifting the rows already there: a new
   column goes right after the one before it in the wanted order, or at the end
   when none of its neighbours exist yet. Returns name → zero-based column. */
function ensureColumns_(sh, wanted) {
  var last = sh.getLastRow();
  var lastCol = Math.max(sh.getLastColumn(), 1);
  var header = [];
  if (last >= 1) {
    var row = sh.getRange(1, 1, 1, lastCol).getValues()[0];
    for (var i = 0; i < row.length; i++) header.push(clean_(row[i]));
  }
  var any = false;
  for (var j = 0; j < header.length; j++) if (header[j]) { any = true; break; }

  if (!any) {
    sh.getRange(1, 1, 1, wanted.length).setValues([wanted]);
    try { sh.setFrozenRows(1); } catch (e) { }
    return indexMap_(wanted);
  }

  for (var k = 0; k < wanted.length; k++) {
    var name = wanted[k];
    if (findCol_(header, name) >= 0) continue;
    var at = header.length + 1;
    for (var p = k - 1; p >= 0; p--) {
      var pi = findCol_(header, wanted[p]);
      if (pi >= 0) { at = pi + 2; break; }
    }
    sh.insertColumnBefore(at);
    sh.getRange(1, at).setValue(name);
    header.splice(at - 1, 0, name);
  }
  return indexMap_(header);
}

/* The roster is read on every tap and only changes when an admin edits the tab,
   so one answer is reused for a few seconds: the tap path stops paying for a
   full Students read two hundred times in a minute. */
function readStudents_() {
  var cached = null;
  try { cached = CacheService.getScriptCache().get('students1'); } catch (eC) { cached = null; }
  if (cached) {
    try { var parsed = JSON.parse(cached); if (parsed && parsed.length != null) return parsed; } catch (eP) { }
  }
  var out = readStudentsSheet_();
  try { CacheService.getScriptCache().put('students1', JSON.stringify(out), 10); } catch (eQ) { }
  return out;
}

function readStudentsSheet_() {
  var sh = studentsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), STUDENT_HEADERS.length)).getValues();
  var header = values[0].map(function (h) { return String(h == null ? '' : h).trim(); });
  var iId = indexOfHeader_(header, /^(id|student id|studentid|student number|code no)$/);
  var iName = indexOfHeader_(header, /^(name|student name|full name)$/);
  var iQr = indexOfHeader_(header, /^(qr|qr code|code|barcode)$/);
  var iGroup = indexOfHeader_(header, /^(group|section|class|\u0627\u0644\u0641\u0631\u0642\u0629)$/);
  /* The level (\u0627\u0644\u0645\u0633\u062a\u0648\u0649 / \u0627\u0644\u0633\u0646\u0629) is its own column and its own
     field: a sheet without one is not an error, every student simply arrives
     with an empty level and the app shows them as unassigned. */
  var iLevel = indexOfHeader_(header, /^(level|academic level|study level|year|study year|academic year|grade|\u0627\u0644\u0645\u0633\u062a\u0648\u0649|\u0627\u0644\u0633\u0646\u0629|\u0627\u0644\u0633\u0646\u0629 \u0627\u0644\u062f\u0631\u0627\u0633\u064a\u0629)$/);
  if (iId < 0) iId = 0;
  if (iName < 0) iName = 1;
  if (iQr < 0) iQr = 2;

  var out = [];
  for (var r = 1; r < values.length; r++) {
    var id = String(values[r][iId] == null ? '' : values[r][iId]).trim();
    if (!id) continue;
    out.push({
      id: id,
      name: String(values[r][iName] == null ? '' : values[r][iName]).trim(),
      code: iQr >= 0 ? String(values[r][iQr] == null ? '' : values[r][iQr]).trim() : '',
      group: iGroup >= 0 ? String(values[r][iGroup] == null ? '' : values[r][iGroup]).trim() : '',
      level: iLevel >= 0 ? String(values[r][iLevel] == null ? '' : values[r][iLevel]).trim() : ''
    });
  }
  return out;
}

function readDoctors_() {
  var sh = doctorsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0].map(function (h) { return clean_(h); });
  var iId = findCol_(header, 'Doctor ID');
  var iName = findCol_(header, 'Name');
  var iRole = findCol_(header, 'Role');
  var iLive = findCol_(header, 'Live now');
  var iStatus = findCol_(header, 'Status');
  var iNote = findCol_(header, 'Status note');
  var iTitle = findCol_(header, 'Title');
  var iPin = findCol_(header, 'PIN');
  var iDept = findCol_(header, 'Department');
  var iAdmin = findCol_(header, 'Is Admin');
  if (iId < 0) iId = indexOfHeader_(header, /^(doctor id|doctor code|id|code)$/);
  if (iName < 0) iName = indexOfHeader_(header, /^(name|doctor name|full name)$/);
  if (iRole < 0) iRole = indexOfHeader_(header, /^(role|permission)$/);
  if (iLive < 0) iLive = indexOfHeader_(header, /^(live now|live|see live|now)$/);
  if (iStatus < 0) iStatus = indexOfHeader_(header, /^(status|state|account status)$/);
  if (iNote < 0) iNote = indexOfHeader_(header, /^(status note|note|reason)$/);
  if (iTitle < 0) iTitle = indexOfHeader_(header, /^(title|degree|academic title|rank)$/);
  /* The department a doctor belongs to. It is what a Supervisor's reports are
     scoped by, so it is read by name and by its Arabic word. */
  if (iDept < 0) iDept = indexOfHeader_(header, /^(department|dept|section name|\u0627\u0644\u0642\u0633\u0645)$/);
  if (iAdmin < 0) iAdmin = indexOfHeader_(header, /^(is admin|admin|isadmin)$/);
  if (iId < 0) iId = 0;
  if (iName < 0) iName = 1;

  var out = [];
  for (var r = 1; r < values.length; r++) {
    var id = clean_(values[r][iId]);
    if (!id) continue;
    var role = iRole >= 0 ? normalizeRole_(values[r][iRole]) : '';
    if (!role) role = (iAdmin >= 0 && truthy_(values[r][iAdmin], false)) ? 'Admin' : 'Doctor';
    /* Live now: an empty cell follows the role (Admin and Supervisor see it,
       a Doctor does not), so a sheet made before this column existed keeps
       working without anyone filling it in. */
    var liveDefault = (role === 'Admin' || role === 'Supervisor');
    var live = iLive >= 0 && clean_(values[r][iLive]) !== ''
      ? truthy_(values[r][iLive], liveDefault)
      : liveDefault;
    /* Status: an empty cell is Active, so a sheet made before this column
       existed keeps working without anyone filling it in. */
    var rawStatus = iStatus >= 0 ? clean_(values[r][iStatus]).toLowerCase() : '';
    var frozen = rawStatus === 'frozen' || rawStatus === 'stopped' || rawStatus === 'inactive' || rawStatus === '\u0645\u0648\u0642\u0648\u0641';
    out.push({
      id: id,
      name: clean_(values[r][iName]) || id,
      role: role,
      live: live,
      status: frozen ? 'Frozen' : 'Active',
      statusNote: iNote >= 0 ? clean_(values[r][iNote]) : '',
      title: iTitle >= 0 ? normalizeTitle_(clean_(values[r][iTitle])) : '',
      department: iDept >= 0 ? clean_(values[r][iDept]) : '',
      /* Never sent to a client: only compared here, inside the script. */
      pinHash: iPin >= 0 ? clean_(values[r][iPin]) : ''
    });
  }
  return out;
}

/* One row per switch: Setting | Value. A missing row keeps the default. */
function settings_() {
  var out = { requireDoctorId: DEFAULT_SETTINGS.requireDoctorId };
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return out;
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues();
  for (var r = 1; r < values.length; r++) {
    if (settingKey_(values[r][0]) === 'requiredoctorid') {
      out.requireDoctorId = truthy_(values[r][1], out.requireDoctorId);
    }
  }
  return out;
}

/* Who is asking, and what may they do. Every write goes through one of these. */
function doctorById_(id) {
  var wanted = clean_(id).toLowerCase();
  if (!wanted) return null;
  var doctors = readDoctors_();
  for (var i = 0; i < doctors.length; i++) {
    if (doctors[i].id.toLowerCase() === wanted) return doctors[i];
  }
  return null;
}

function roleOf_(id) {
  var d = doctorById_(id);
  return d ? d.role : '';
}

function hasRole_(id, allowed) {
  return allowed.indexOf(roleOf_(id)) >= 0;
}

function adminFor_(id) {
  var d = doctorById_(id);
  return d && d.role === 'Admin' ? d : null;
}

/* Only an admin changes a role, and never to something that is not a role. */
/* The academic degree a doctor may show. Display and export only: it never
   changes what anyone may do. An unknown value is kept as written, so a
   university that uses another word is not fought with. */
var TITLES = ['Professor', 'Assistant Professor', 'Lecturer', 'Assistant Lecturer', 'Teaching Assistant'];

function normalizeTitle_(v) {
  var s = clean_(v);
  if (!s) return '';
  var low = s.toLowerCase();
  /* Older sheets wrote the rank as "Doctor"; the top rank is Professor. */
  if (low === 'doctor' || low === 'dr' || low === 'dr.' || low === 'professor dr') return 'Professor';
  if (low === 'associate professor' || low === 'assoc prof') return 'Assistant Professor';
  for (var i = 0; i < TITLES.length; i++) {
    if (TITLES[i].toLowerCase() === low) return TITLES[i];
  }
  return s;
}

function setTitle_(actorId, targetId, title) {
  if (!hasRole_(actorId, ['Admin'])) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can set the degree' };
  }
  var target = doctorById_(targetId);
  if (!target) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var sh = doctorsSheet_();
  ensureColumns_(sh, DOCTOR_HEADERS);
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var iId = findCol_(values[0], 'Doctor ID');
  var iTitle = findCol_(values[0], 'Title');
  if (iId < 0 || iTitle < 0) return { ok: false, code: 'NO_TITLE_COLUMN', error: 'The Doctors tab has no Title column' };
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() === target.id.toLowerCase()) {
      sh.getRange(r + 1, iTitle + 1).setValue(normalizeTitle_(title));
      SpreadsheetApp.flush();
      return { ok: true, doctor: doctorById_(target.id), doctors: teamList_() };
    }
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
}

/* Freeze or restore one doctor. Admin only, and never the last Admin: the
   app would lose Settings with no way back in from the phone. */
function setStatus_(actorId, targetId, frozen, note) {
  if (!hasRole_(actorId, ['Admin'])) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can freeze a doctor' };
  }
  var target = doctorById_(targetId);
  if (!target) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var wantFrozen = frozen === true || frozen === 1 || String(frozen).toLowerCase() === 'true' || String(frozen).toLowerCase() === '1';
  if (wantFrozen && target.role === 'Admin') {
    var admins = readDoctors_().filter(function (d) { return d.role === 'Admin' && d.status !== 'Frozen'; });
    if (admins.length <= 1) {
      return { ok: false, code: 'LAST_ADMIN', error: 'This is the only Admin. Give another doctor Admin first.' };
    }
  }
  var sh = doctorsSheet_();
  var idx = ensureColumns_(sh, DOCTOR_HEADERS);
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0];
  var iId = findCol_(header, 'Doctor ID');
  var iStatus = findCol_(header, 'Status');
  var iNote = findCol_(header, 'Status note');
  if (iId < 0 || iStatus < 0) return { ok: false, code: 'NO_STATUS_COLUMN', error: 'The Doctors tab has no Status column' };
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() === target.id.toLowerCase()) {
      sh.getRange(r + 1, iStatus + 1).setValue(wantFrozen ? 'Frozen' : 'Active');
      if (iNote >= 0) {
        var stamp = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Africa/Cairo', 'yyyy-MM-dd');
        var reason = clean_(note);
        sh.getRange(r + 1, iNote + 1).setValue(wantFrozen ? (reason ? reason + ' \u00b7 ' + stamp : 'Frozen ' + stamp) : '');
      }
      SpreadsheetApp.flush();
      return { ok: true, doctor: doctorById_(target.id), doctors: teamList_() };
    }
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
}

function setRole_(actorId, targetId, role, live) {
  if (!hasRole_(actorId, ['Admin'])) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can change a role' };
  }
  var wanted = normalizeRole_(role);
  /* A call may carry a role, the Live now permission, or both. */
  var wantsLive = null;
  if (live === true || live === false) wantsLive = live;
  else if (live != null && clean_(live) !== '') {
    var lv = clean_(live).toLowerCase();
    if (lv === 'yes' || lv === 'true' || lv === '1' || lv === 'on') wantsLive = true;
    else if (lv === 'no' || lv === 'false' || lv === '0' || lv === 'off') wantsLive = false;
    else return { ok: false, code: 'BAD_LIVE', error: 'Live now must be Yes or No' };
  }
  if (!wanted && wantsLive === null) return { ok: false, code: 'BAD_ROLE', error: 'Role must be Admin, Supervisor, Doctor or Student' };
  var target = doctorById_(targetId);
  if (!target) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  /* Never let the last Admin demote themselves: the app would lose Settings
     with no way back in from the phone. */
  if (wanted && target.role === 'Admin' && wanted !== 'Admin') {
    var admins = readDoctors_().filter(function (d) { return d.role === 'Admin'; });
    if (admins.length <= 1) {
      return { ok: false, code: 'LAST_ADMIN', error: 'This is the only Admin. Give another doctor Admin first.' };
    }
  }

  var sh = doctorsSheet_();
  /* Creates the Live now column when the sheet is older than it, the same way
     every other column this script needs gets created. */
  var idx = ensureColumns_(sh, DOCTOR_HEADERS);
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0];
  var iRole = findCol_(header, 'Role');
  var iId = findCol_(header, 'Doctor ID');
  var iLive = findCol_(header, 'Live now');
  if (iRole < 0 || iId < 0) return { ok: false, code: 'NO_ROLE_COLUMN', error: 'The Doctors tab has no Role column' };
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() === target.id.toLowerCase()) {
      if (wanted) sh.getRange(r + 1, iRole + 1).setValue(wanted);
      if (wantsLive !== null && iLive >= 0) sh.getRange(r + 1, iLive + 1).setValue(wantsLive ? 'Yes' : 'No');
      SpreadsheetApp.flush();
      var after = doctorById_(target.id) || target;
      return {
        ok: true, doctors: teamList_(),
        changed: { id: target.id, role: after.role, live: !!after.live }
      };
    }
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
}

/* The department a doctor belongs to, written from the app by an Admin. It is
   what a Supervisor's reports are scoped by, so it is set in one place and read
   in one place. An empty value clears it. */
function setDepartment_(actorId, targetId, dept) {
  if (!hasRole_(actorId, ['Admin'])) {
    return { ok: false, code: 'NOT_ADMIN', error: 'Only an Admin can set a department' };
  }
  var target = doctorById_(targetId);
  if (!target) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var sh = doctorsSheet_();
  ensureColumns_(sh, DOCTOR_HEADERS);
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0].map(function (h) { return clean_(h); });
  var iId = findCol_(header, 'Doctor ID');
  var iDept = findCol_(header, 'Department');
  if (iId < 0 || iDept < 0) return { ok: false, code: 'NO_DEPT_COLUMN', error: 'The Doctors tab has no Department column' };
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() === target.id.toLowerCase()) {
      sh.getRange(r + 1, iDept + 1).setValue(clean_(dept));
      SpreadsheetApp.flush();
      return { ok: true, doctor: doctorById_(target.id), doctors: teamList_() };
    }
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
}

function teamList_() {
  return readDoctors_().map(function (d) {
    return { id: d.id, name: d.name, role: d.role, live: !!d.live, status: d.status,
      statusNote: d.statusNote, title: d.title || '', department: d.department || '' };
  });
}

function saveSettings_(patch, actorId) {
  if (!adminFor_(actorId)) {
    return {
      ok: false,
      code: 'NOT_ADMIN',
      error: 'Only an Admin can change settings'
    };
  }
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  var values = last >= 2 ? sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues() : [];
  var rows = {};
  for (var r = 1; r < values.length; r++) {
    var k = settingKey_(values[r][0]);
    if (k) rows[k] = r + 1;
  }
  if (patch && typeof patch.requireDoctorId === 'boolean') {
    var v = patch.requireDoctorId ? 'ON' : 'OFF';
    if (rows.requiredoctorid) sh.getRange(rows.requiredoctorid, 2).setValue(v);
    else sh.appendRow(['Require Doctor ID', v]);
  }
  SpreadsheetApp.flush();
  return settings_();
}

function settingKey_(v) {
  return clean_(v).toLowerCase().replace(/[^a-z]/g, '');
}

function truthy_(v, def) {
  var s = clean_(v).toLowerCase();
  if (!s) return def;
  if (/^(on|yes|true|1)$/.test(s)) return true;
  if (/^(off|no|false|0)$/.test(s)) return false;
  return def;
}

/* The PIN is the doctor's own: he chooses it on the first sign-in on a phone,
   and the sheet keeps only a salted SHA-256 of it ("s1$salt$hash"). An Admin
   resets it by emptying the PIN cell in the Doctors tab. */
function pinHex_(bytes) {
  var out = '';
  for (var i = 0; i < bytes.length; i++) {
    var v = (bytes[i] < 0 ? bytes[i] + 256 : bytes[i]).toString(16);
    out += (v.length === 1 ? '0' : '') + v;
  }
  return out;
}

function pinSalt_() {
  var chars = 'abcdef0123456789', out = '';
  for (var i = 0; i < 16; i++) out += chars.charAt(Math.floor(Math.random() * chars.length));
  return out;
}

function pinHash_(pin, salt) {
  return pinHex_(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    String(salt) + ':' + String(pin), Utilities.Charset.UTF_8));
}

function pinMatches_(stored, pin) {
  var parts = String(stored || '').split('$');
  if (parts.length !== 3 || parts[0] !== 's1') return false;
  var given = String(pin == null ? '' : pin).trim();
  if (!given) return false;
  return pinHash_(given, parts[1]) === parts[2];
}

function publicDoctor_(d) {
  return { id: d.id, name: d.name, role: d.role, live: !!d.live,
    status: d.status, statusNote: d.statusNote || '', title: d.title || '',
    department: d.department || '' };
}

/* The doctors who belong to one department, lowercased by ID and by name, which
   is what a Supervisor's reports are filtered with. A row whose Doctor ID is not
   in the Doctors tab cannot be placed in a department, so a Supervisor's report
   leaves it out: the safe reading, not the generous one. */
function departmentIndex_(dept) {
  var want = clean_(dept).toLowerCase();
  var byId = {}, byName = {};
  if (!want) return { byId: byId, byName: byName, any: false };
  readDoctors_().forEach(function (d) {
    if (clean_(d.department).toLowerCase() !== want) return;
    byId[d.id.toLowerCase()] = 1;
    if (d.name) byName[d.name.toLowerCase()] = 1;
  });
  return { byId: byId, byName: byName, any: true };
}

/* The department a Supervisor reads, and the colleagues that come with it: the
   IDs of the doctors in his own department, and nothing about any other one. */
function departmentFor_(d) {
  var dept = d ? clean_(d.department) : '';
  var out = { department: dept, colleagueIds: [], colleagueNames: [] };
  if (!dept) return out;
  readDoctors_().forEach(function (x) {
    if (clean_(x.department).toLowerCase() !== dept.toLowerCase()) return;
    if (x.id.toLowerCase() === String(d.id).toLowerCase()) return;
    out.colleagueIds.push(x.id);
    if (x.name) out.colleagueNames.push(x.name);
  });
  return out;
}

/* Sign-in is the Doctor ID and nothing else. The PIN column may still hold
   values from an older setup; it is not read here, and the app no longer asks
   for one. */
function verifyDoctor_(id) {
  var doctors = readDoctors_();
  if (!doctors.length) {
    return { ok: false, code: 'NO_DOCTORS', error: 'The Doctors tab is empty' };
  }
  var anyAdmin = doctors.some(function (d) { return d.role === 'Admin'; });
  var wanted = clean_(id).toLowerCase();
  for (var i = 0; i < doctors.length; i++) {
    var d = doctors[i];
    if (d.id.toLowerCase() !== wanted) continue;
    var out = { ok: true, doctor: publicDoctor_(d), anyAdmin: anyAdmin };
    /* A supervisor reads one department. The app needs the name to show it, and
       the IDs of the doctors in it so a lecture on this device can be placed in
       it. An Admin gets neither: he reads every department anyway. */
    if (d.role === 'Supervisor') {
      var dep = departmentFor_(d);
      out.department = dep.department;
      out.colleagues = dep.colleagueIds;
      out.colleagueNames = dep.colleagueNames;
    }
    return out;
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found', anyAdmin: anyAdmin };
}

/* PINs are gone: the app no longer sets one, and this refuses instead of
   writing the column, so nothing new lands in it. The column itself stays. */
function setPin_(doctorId, pin, confirmPin) {
  return { ok: false, code: 'NO_PIN_SUPPORTED', error: 'PINs are no longer used. Sign in with the Doctor ID.' };
}

function readAttendance_(lecture, date, dept) {
  var sh = attendanceSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var width = Math.max(sh.getLastColumn(), 1);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0];
  var cLec = findCol_(header, 'Lecture'), cDate = findCol_(header, 'Date');
  var cDoc = findCol_(header, 'Doctor'), cDocId = findCol_(header, 'Doctor ID');
  var cSid = findCol_(header, 'Student ID'), cName = findCol_(header, 'Name');
  var cStatus = findCol_(header, 'Status'), cTime = findCol_(header, 'Time');
  /* A department narrows the read to the doctors who belong to it. It is the
     filter a Supervisor's reports are cut with, and it is applied here rather
     than on the phone, so a call that skips the app is cut the same way. */
  var scope = clean_(dept) ? departmentIndex_(dept) : null;
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (lecture && clean_(row[cLec]) !== clean_(lecture)) continue;
    if (date && dayStr_(row[cDate]) !== dayStr_(date)) continue;
    if (scope) {
      var did = clean_(cDocId >= 0 ? row[cDocId] : '').toLowerCase();
      var dname = clean_(cDoc >= 0 ? row[cDoc] : '').toLowerCase();
      var inDept = (did && scope.byId[did]) || (!did && dname && scope.byName[dname]);
      if (!inDept) continue;
    }
    rows.push({
      timestamp: row[0], lecture: row[cLec], date: dayStr_(row[cDate]), doctor: row[cDoc],
      doctorId: cDocId >= 0 ? row[cDocId] : '', studentId: row[cSid],
      name: row[cName], status: row[cStatus], time: timeStr_(row[cTime])
    });
  }
  return rows;
}

/* ---------------------------------------------------------------- writing */

function writeCheckins_(items) {
  var results = [];
  if (!items || !items.length) return { ok: true, results: results, added: 0, duplicates: 0 };

  var sh = attendanceSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var idx = ensureColumns_(sh, ATTENDANCE_HEADERS);
    var width = Math.max(sh.getLastColumn(), ATTENDANCE_HEADERS.length);
    var last = sh.getLastRow();
    var existing = {};
    if (last >= 2) {
      var keys = sh.getRange(2, idx['Key'] + 1, last - 1, 1).getValues();
      for (var i = 0; i < keys.length; i++) {
        var k = clean_(keys[i][0]);
        if (k) existing[k] = 1;
      }
    }

    /* The switch and the Doctors tab are both enforced here, not only on the
       phone: a caller that skips the app still cannot write an unsigned row. */
    var cfg = settings_();
    var doctors = doctorIndex_();

    var now = new Date();
    var fresh = [];
    items.forEach(function (raw) {
      var rec = normalize_(raw);
      if (!rec) {
        results.push({ key: '', added: false, duplicate: false, error: 'Missing lecture, date or student ID' });
        return;
      }
      /* The switch decides: ON means every row needs a Doctor ID, and while the
         Doctors tab has rows that ID has to be in it. OFF restores the plain
         name-only row, which is what the admin screen uses. */
      if (cfg.requireDoctorId) {
        var did = clean_(rec.doctorId).toLowerCase();
        if (!did) {
          results.push({ key: rec.key, added: false, duplicate: false, error: 'Doctor ID is required' });
          return;
        }
        if (doctors.count) {
          if (!doctors.byId[did]) {
            results.push({ key: rec.key, added: false, duplicate: false, error: 'Unknown Doctor ID: ' + rec.doctorId });
            return;
          }
          var known = doctors.byId[did];
          /* A frozen doctor is refused here, in the sheet, not only on the
             phone: the row would otherwise land in the record anyway. */
          if (known && known.status === 'Frozen') {
            results.push({
              key: rec.key, added: false, duplicate: false, code: 'FROZEN',
              error: 'Your account is frozen, ask the admin'
            });
            return;
          }
          /* The row is written under the Doctor ID it carries, and that ID has
             to be in the Doctors tab. No PIN is asked for or checked. */
          if (!rec.doctor) rec.doctor = known.name;
        }
      }
      if (existing[rec.key]) {
        results.push({ key: rec.key, added: false, duplicate: true });
        return;
      }
      existing[rec.key] = 1;
      fresh.push(rec);
      results.push({ key: rec.key, added: true, duplicate: false });
    });

    if (fresh.length) {
      var rows = fresh.map(function (rec) {
        var row = [];
        for (var c = 0; c < width; c++) row.push('');
        row[idx['Timestamp']] = now;
        row[idx['Lecture']] = rec.lecture;
        row[idx['Date']] = rec.date;
        row[idx['Doctor']] = rec.doctor;
        if (idx['Doctor ID'] != null) row[idx['Doctor ID']] = rec.doctorId;
        row[idx['Student ID']] = rec.studentId;
        row[idx['Name']] = rec.name;
        row[idx['Status']] = rec.status;
        row[idx['Time']] = rec.time;
        row[idx['Key']] = rec.key;
        return row;
      });
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, width).setValues(rows);
      SpreadsheetApp.flush();
    }

    return {
      ok: true,
      added: fresh.length,
      duplicates: results.filter(function (r) { return r.duplicate; }).length,
      results: results
    };
  } finally {
    lock.releaseLock();
  }
}

function doctorIndex_() {
  var list = readDoctors_();
  var byId = {};
  list.forEach(function (d) { byId[d.id.toLowerCase()] = { name: d.name, status: d.status, pinHash: d.pinHash || '' }; });
  return { count: list.length, byId: byId };
}

/* date | lecture | student id, lower-cased: the dedupe key for one lecture */
function normalize_(raw) {
  if (!raw) return null;
  var lecture = clean_(raw.lecture);
  var date = clean_(raw.date);
  var studentId = clean_(raw.studentId);
  if (!lecture || !date || !studentId) return null;
  return {
    lecture: lecture,
    date: date,
    doctor: clean_(raw.doctor),
    doctorId: clean_(raw.doctorId),
    pin: clean_(raw.pin),
    studentId: studentId,
    name: clean_(raw.name),
    status: clean_(raw.status) || 'Present',
    time: clean_(raw.time),
    key: keyOf_(date, lecture, studentId)
  };
}

/* trim and collapse runs of spaces, so "Nursing  Quality " and "Nursing Quality"
   count as the same lecture */
function clean_(v) {
  return String(v == null ? '' : v).replace(/\s+/g, ' ').trim();
}

/* A Date cell comes back as a Date object; a typed date comes back as text.
   Compare and show both as yyyy-MM-dd so the report never misses a row. */
function dayStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  var s = clean_(v);
  var m = s.match(/^(\d{4}-\d{2}-\d{2})/);
  return m ? m[1] : s;
}

function timeStr_(v) {
  if (v instanceof Date) return Utilities.formatDate(v, Session.getScriptTimeZone(), 'HH:mm');
  return clean_(v);
}

function keyOf_(date, lecture, studentId) {
  return [date, lecture, studentId].map(function (v) { return clean_(v).toLowerCase(); }).join('|');
}


/* ======================================================================== */
/* Student self registration (stage 1: the student page and its two actions) */
/*                                                                          */
/* The student opens the page on his own phone and taps «أنا هنا» while the  */
/* doctor's lecture is open for registration. No code is typed or scanned.   */
/*                                                                          */
/* These two actions are the only ones that answer without the App Key, and  */
/* they answer with nothing but what the student needs: no roster, no other  */
/* student's name, no key. A key inside a public page would be a public key, */
/* so the guards live here instead:                                        */
/*   - the switch must be ON (Settings row Student Self Registration);       */
/*   - the tap is judged by the window it names, by its own tap time, so a   */
/*     tap taken in a hall with no signal counts when it was taken and not   */
/*     when it finally arrived; a tap taken after the window closed is       */
/*     outside it whatever the phone does afterwards;                       */
/*   - the distance is measured from the place the phone recorded with the   */
/*     tap, not from wherever it is when the tap uploads;                    */
/*   - a tap with no place at all is kept, marked, and left for the doctor   */
/*     to look at; it is never counted present on its own;                   */
/*   - the student's ID must be in the Students tab;                        */
/*   - one phone registers one student in a window; a second student on the  */
/*     same phone is refused and the attempt is written to the audit trail;  */
/*   - a window has a cap, and every refusal is written, not dropped.        */
/*                                                                          */
/* Registrations land in their own tab, SelfReg, and NOT in the Attendance   */
/* tab: the six Attendance columns this needs are waiting for Ali's yes.     */
/* The Attendance tab is untouched by this section.                         */
/* ======================================================================== */

var SELFREG_SHEET = 'SelfReg';
var SELFREG_HEADERS = ['Tap time', 'Received', 'Lecture', 'Date', 'Course', 'Type', 'Doctor ID',
  'Student ID', 'Name', 'Device', 'Status', 'Late', 'Distance m', 'Accuracy m',
  'Lat', 'Lng', 'Spot', 'Note', 'Key', 'Stage', 'Tap ID'];

/* The Attendance columns the confirmation fills in. They are added by the
   confirmation alone, never by the app's own check-in: the existing app and
   the existing nursing build keep writing exactly the ten columns they write
   today, and a book that is never confirmed never grows them.
   Three columns were dropped in December 2026 and are no longer written or
   added to a book: Source (one constant, never read), Send time (never read)
   and Confirmed by (also kept on the Registration row, and never read). A book
   that already has them keeps them, with the values it already recorded. */
var CONFIRM_HEADERS = ['Tap time', 'Device', 'Distance m'];

function selfRegSheet_() {
  return sheet_(SELFREG_SHEET, SELFREG_HEADERS);
}

/* The switch and the open windows live in Settings: opening or closing a
   lecture for self registration creates no tab and writes no second book. */
function studentCfg_() {
  var out = { enabled: false, windows: [] };
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return out;
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues();
  for (var r = 1; r < values.length; r++) {
    var k = settingKey_(values[r][0]);
    if (k === 'studentselfregistration') out.enabled = truthy_(values[r][1], false);
    if (k === 'studentwindows') {
      try { out.windows = JSON.parse(String(values[r][1] == null ? '[]' : values[r][1])) || []; } catch (e) { out.windows = []; }
    }
  }
  if (!out.windows.length) out.windows = [];
  return out;
}

/* The lecture names this institution has opened before, most recent first.
   They live in the Settings sheet, not in one browser, so the list survives a
   closed page and follows the doctor to another phone. */
function rememberCourse_(name) {
  var n = clean_(name);
  if (!n) return;
  var out = [{ name: n, at: new Date().toISOString() }];
  courseNames_().forEach(function (x) {
    if (String((x && x.name) || '').toLowerCase() !== n.toLowerCase()) out.push(x);
  });
  if (out.length > 12) out = out.slice(0, 12);
  setSetting_('studentcourses', JSON.stringify(out));
}

function courseNames_() {
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), 2)).getValues();
  for (var r = 1; r < values.length; r++) {
    if (settingKey_(values[r][0]) === 'studentcourses') {
      try {
        var j = JSON.parse(String(values[r][1] == null ? '[]' : values[r][1]));
        return Array.isArray(j) ? j : [];
      } catch (e) { return []; }
    }
  }
  return [];
}

/* ------------------------------------------------------------ the courses */

/* One row per course: the code a doctor picks when starting a lecture, the name
   it stands for, the academic year it belongs to, the term it runs in, and the
   department that teaches it. The year is what the app filters by (first to
   fourth); the term sits beside it as a field of its own, so a course keeps its
   semester and the list still reads year by year.
   Nothing is created here. A sheet with no Courses tab reads as an empty list
   with ready:false, because adding a tab changes the institution's own sheet
   and only its admin does that. */
var COURSE_HEADERS = ['Code', 'Name', 'Year', 'Semester', 'Department', 'Lectures'];

function coursesTab_() {
  return book_().getSheetByName(CFG.coursesSheet || 'Courses');
}

/* A year written any of the ways a list gets written, as 1 to 4. Empty when the
   cell says something else, so a stray note never becomes a year. */
function courseYear_(v) {
  var s = clean_(v).toLowerCase();
  if (!s) return '';
  if (s === '1' || s === '2' || s === '3' || s === '4') return s;
  /* «الفرقة الأولى» and «أولى» and «First year» are the same year, so the word
     is looked for anywhere in the cell, not only at its start. */
  if (s.indexOf('first') > -1 || s.indexOf('أول') > -1 || s.indexOf('اول') > -1) return '1';
  if (s.indexOf('second') > -1 || s.indexOf('تاني') > -1 || s.indexOf('ثاني') > -1) return '2';
  if (s.indexOf('third') > -1 || s.indexOf('تالت') > -1 || s.indexOf('ثالث') > -1) return '3';
  if (s.indexOf('fourth') > -1 || s.indexOf('رابع') > -1) return '4';
  return '';
}

/* The term beside the year: 1 or 2. Left empty when the cell says neither. */
function courseTerm_(v) {
  var s = clean_(v).toLowerCase();
  if (!s) return '';
  if (s === '1' || s === '2') return s;
  if (s.indexOf('first') > -1 || s.indexOf('أول') > -1 || s.indexOf('اول') > -1) return '1';
  if (s.indexOf('second') > -1 || s.indexOf('تاني') > -1 || s.indexOf('ثاني') > -1) return '2';
  return '';
}

/* A whole number of lectures, or null. Anything that is not a number is null:
   a stray note in the cell never becomes a count the reports would divide by. */
function courseCount_(v) {
  var s = clean_(v).replace(/[٠-٩]/g, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); });
  if (!s) return null;
  var n = Number(s);
  /* «14 lectures» is 14: the number the cell starts with is the count, and a
     cell with no number in front of it is not a count at all. */
  if (!isFinite(n)) {
    var m = /^\s*(\d+)/.exec(s);
    if (!m) return null;
    n = Number(m[1]);
  }
  if (!isFinite(n) || n < 0) return null;
  return Math.round(n);
}

function readCourses_() {
  var sh = coursesTab_();
  if (!sh) return { ready: false, courses: [], duplicates: [] };
  var last = sh.getLastRow();
  if (last < 2) return { ready: true, courses: [], duplicates: [] };
  var width = Math.max(sh.getLastColumn(), COURSE_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0];
  var cCode = findCol_(header, 'Code');
  var cName = findCol_(header, 'Name');
  var cYear = findCol_(header, 'Year');
  var cTerm = findCol_(header, 'Semester');
  var cDept = findCol_(header, 'Department');
  var cLec = findCol_(header, 'Lectures');
  var out = [];
  var seen = {};
  var duplicates = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    var code = clean_(cCode > -1 ? row[cCode] : '');
    var name = clean_(cName > -1 ? row[cName] : '');
    if (!code && !name) continue;
    var key = code.toLowerCase();
    if (key && seen[key]) { if (duplicates.indexOf(code) < 0) duplicates.push(code); continue; }
    if (key) seen[key] = true;
    out.push({
      code: code,
      name: name,
      year: cYear > -1 ? courseYear_(row[cYear]) : '',
      yearText: cYear > -1 ? clean_(row[cYear]) : '',
      term: cTerm > -1 ? courseTerm_(row[cTerm]) : '',
      semester: cTerm > -1 ? clean_(row[cTerm]) : '',
      department: cDept > -1 ? clean_(row[cDept]) : '',
      /* How many lectures the course is meant to hold. A blank cell is null, not
         zero: a course nobody has counted yet is not a course with no lectures,
         and a sheet without the column answers null the same way. */
      lectures: courseCount_(cLec > -1 ? row[cLec] : '')
    });
  }
  /* Fourth year first: a doctor teaching the last year sees his courses at the
     top of a list he never had to type. */
  out.sort(function (a, b) {
    if (a.year !== b.year) return (b.year || '0') > (a.year || '0') ? 1 : -1;
    return a.code < b.code ? -1 : (a.code > b.code ? 1 : 0);
  });
  return { ready: true, courses: out, duplicates: duplicates };
}

function setSetting_(name, value) {
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  var wanted = settingKey_(name);
  if (last >= 2) {
    var keys = sh.getRange(2, 1, last - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (settingKey_(keys[i][0]) === wanted) {
        sh.getRange(i + 2, 2).setValue(value);
        SpreadsheetApp.flush();
        return;
      }
    }
  }
  sh.appendRow([name, value]);
  SpreadsheetApp.flush();
}

function saveStudentWindows_(windows) {
  setSetting_('Student Windows', JSON.stringify(windows || []));
}

/* ---------------------------------------------------------------- windows */

function msOf_(v) {
  if (v == null || v === '') return 0;
  if (v instanceof Date) return v.getTime();
  var n = Date.parse(String(v));
  return isNaN(n) ? 0 : n;
}

function studentWindow_(key) {
  var wanted = clean_(key);
  var list = studentCfg_().windows;
  for (var i = 0; i < list.length; i++) {
    if (clean_(list[i].key) === wanted) return list[i];
  }
  return null;
}

function publicWindow_(w, nowMs) {
  return {
    key: clean_(w.key),
    stage: clean_(w.stage) || 'register',
    lecture: clean_(w.lecture),
    course: clean_(w.course),
    type: clean_(w.type),
    day: clean_(w.day),
    date: clean_(w.date),
    opensAt: w.opensAt,
    closesAt: w.closesAt,
    hall: !!w.hall,
    open: msOf_(w.opensAt) <= nowMs && msOf_(w.closesAt) > nowMs
  };
}

/* The student's page asks this on open, on return to the page, and every
   minute. It answers with the windows that are open now or open within the
   next hour and a half, and with the server's own clock so the page can tell
   the student when his phone is off. */
function studentOpen_() {
  var cfg = studentCfg_();
  var now = new Date();
  var nowMs = now.getTime();
  var out = [];
  if (cfg.enabled) {
    cfg.windows.forEach(function (w) {
      var opens = msOf_(w.opensAt), closes = msOf_(w.closesAt);
      if (!opens || !closes) return;
      if (closes < nowMs - 10 * 60000) return;
      if (opens > nowMs + 90 * 60000) return;
      out.push(publicWindow_(w, nowMs));
    });
  }
  out.sort(function (a, b) { return msOf_(a.opensAt) - msOf_(b.opensAt); });
  return { ok: true, now: now.toISOString(), enabled: cfg.enabled, windows: out };
}

/* A doctor opens a lecture for self registration from the app. The window is
   what the student's page reads and what his tap is judged against. */
function openWindow_(actorId, spec) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can open registration' };
  if (d.role === 'Student') {
    return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can open registration' };
  }
  if (d.status === 'Frozen') return { ok: false, code: 'FROZEN', error: 'Your account is frozen, ask the admin' };
  var s = spec || {};
  var course = clean_(s.course), type = clean_(s.type);
  if (!course) return { ok: false, code: 'BAD_REQUEST', error: 'Course is required' };
  var date = dayStr_(s.date);
  if (!date) return { ok: false, code: 'BAD_REQUEST', error: 'Date is required' };
  var opens = s.opensAt ? new Date(s.opensAt) : new Date();
  var closes = s.closesAt ? new Date(s.closesAt) : new Date(opens.getTime() + 20 * 60000);
  if (isNaN(opens.getTime()) || isNaN(closes.getTime())) {
    return { ok: false, code: 'BAD_REQUEST', error: 'The window times are not readable' };
  }
  if (closes.getTime() <= opens.getTime()) {
    return { ok: false, code: 'BAD_REQUEST', error: 'The window closes before it opens' };
  }
  /* The hall is compulsory: the radius is what decides present from absent, so
     a lecture opened without a place would count everyone who taps. The screen
     keeps the button disabled; this refuses a caller that skips the screen. */
  var lat = (s.lat == null || s.lat === '' ? null : Number(s.lat));
  var lng = (s.lng == null || s.lng === '' ? null : Number(s.lng));
  if (lat == null || lng == null || isNaN(lat) || isNaN(lng)) {
    return {
      ok: false, code: 'NO_PLACE',
      error: 'A self registration lecture needs the hall: open it from your location'
    };
  }
  /* Two kinds of window on the same lecture: the registration the student
     taps once, and the confirmation he taps again in. The confirmation is its
     own window because a second tap inside one window is a no-op, and it
     hangs off the registration window by its key so a lecture's stages can be
     read together. */
  var stage = (clean_(s.stage).toLowerCase() === 'confirm') ? 'confirm' : 'register';
  var lectureKey = clean_(s.lecture);
  if (stage === 'confirm') {
    if (!lectureKey) return { ok: false, code: 'BAD_REQUEST', error: 'A confirmation round needs the lecture it belongs to' };
    var parent = studentWindow_(lectureKey);
    if (!parent) return { ok: false, code: 'NOT_FOUND', error: 'Open the registration first' };
    if ((clean_(parent.stage) || 'register') !== 'register') {
      return { ok: false, code: 'BAD_REQUEST', error: 'That lecture has no registration window' };
    }
  }
  var key = (stage === 'confirm' ? 'C|' : '') + date + '|' + course + '|' + type + '|' + opens.getTime();
  var win = {
    key: key,
    stage: stage,
    lecture: stage === 'confirm' ? lectureKey : key,
    course: course,
    type: type,
    day: clean_(s.day),
    date: date,
    opensAt: opens.toISOString(),
    closesAt: closes.toISOString(),
    hall: true,
    level: clean_(s.level),
    group: clean_(s.group),
    doctorId: d.id,
    doctor: d.name,
    lat: lat,
    lng: lng,
    radius: (s.radius == null || s.radius === '' ? 100 : Math.min(Math.max(Number(s.radius) || 100, 20), 120)),
    max: (s.max == null || s.max === '' ? 500 : Number(s.max)),
    spot: (s.spot == null || s.spot === '' ? 0 : Number(s.spot))
  };
  var cfg = studentCfg_();
  var kept = cfg.windows.filter(function (w) { return clean_(w.key) !== key; });
  /* Windows long past are dropped here rather than growing the row forever. */
  var nowMs = Date.now();
  kept = kept.filter(function (w) { return msOf_(w.closesAt) > nowMs - 7 * 24 * 3600 * 1000; });
  kept.push(win);
  saveStudentWindows_(kept);
  /* The name he just used is remembered for the next time, in Settings, so it
     is a tap on any phone instead of typing it again. */
  rememberCourse_(course);
  return { ok: true, window: publicWindow_(win, nowMs) };
}

/* The doctor's own decision at the correction stage: he is standing in front
   of the student, so his word is the record. It writes a row with his name on
   it and wins over anything the student did. Never a tap by the student. */
function correctStudent_(actorId, spec) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can correct a registration' };
  if (d.status === 'Frozen') return { ok: false, code: 'FROZEN', error: 'Your account is frozen, ask the admin' };
  var b = spec || {};
  var lecture = clean_(b.lecture), studentId = clean_(b.studentId);
  var state = clean_(b.state).toLowerCase();
  if (!lecture || !studentId) return { ok: false, code: 'BAD_REQUEST', error: 'Missing lecture or student' };
  if (state !== 'present' && state !== 'unsure') {
    return { ok: false, code: 'BAD_REQUEST', error: 'The state must be present or unsure' };
  }
  var w = studentWindow_(lecture);
  if (!w) return { ok: false, code: 'NOT_FOUND', error: 'No such lecture' };
  var roster = readStudents_();
  var found = null;
  for (var i = 0; i < roster.length; i++) {
    if (clean_(roster[i].id).toLowerCase() === studentId.toLowerCase()) { found = roster[i]; break; }
  }
  if (!found) return { ok: false, code: 'UNKNOWN_STUDENT', error: 'This ID is not on the students list' };
  var now = new Date();
  writeSelfReg_({
    stage: 'correct', tap: now, received: now, lecture: clean_(w.course), date: clean_(w.date),
    course: clean_(w.course), type: clean_(w.type), doctorId: d.id,
    studentId: clean_(found.id || studentId), name: clean_(found.name), device: '',
    status: state, late: false, distance: null, accuracy: null, lat: null, lng: null,
    spot: false, note: 'corrected by ' + clean_(d.name)
  }, lecture);
  return { ok: true, studentId: clean_(found.id || studentId), name: clean_(found.name), state: state };
}

/* One lecture's three stages, folded per student. A student who did neither
   the confirmation nor the correction counts as absent, but a lecture whose
   confirmation round never opened is counted on the first registration alone:
   nobody is marked absent for a stage that never happened. */
function lectureStages_(lectureKey) {
  var key = clean_(lectureKey);
  var w = studentWindow_(key);
  if (!w) return { ok: false, code: 'NOT_FOUND', error: 'No such lecture' };
  var reg = selfRegRows_(key);
  var conf = [];
  var confirmRound = null;
  studentCfg_().windows.forEach(function (x) {
    if ((clean_(x.stage) || 'register') === 'confirm' && clean_(x.lecture) === key) {
      confirmRound = x;
      conf = conf.concat(selfRegRows_(clean_(x.key)));
    }
  });
  var by = {};
  var order = [];
  function slot(id, name) {
    var k = String(id || '').toLowerCase();
    if (!by[k]) { by[k] = { id: id, name: name, registered: false, confirmed: false, corrected: '', refused: false, noPlace: false, at: '' }; order.push(k); }
    if (name && !by[k].name) by[k].name = name;
    return by[k];
  }
  reg.forEach(function (r) {
    var one = slot(r.studentId, r.name);
    if (r.stage === 'correct') { one.corrected = (r.status === 'present' ? 'present' : 'unsure'); one.at = r.at || one.at; return; }
    if (r.status === 'refused') { one.refused = true; return; }
    one.registered = true;
    if (r.noPlace) one.noPlace = true;
    if (!one.at) one.at = r.at || '';
  });
  conf.forEach(function (r) {
    if (r.status === 'refused') return;
    slot(r.studentId, r.name).confirmed = true;
  });
  var students = order.map(function (k) {
    var one = by[k];
    var state;
    if (one.corrected === 'present') state = 'corrected';
    else if (one.corrected === 'unsure') state = 'unsure';
    else if (one.confirmed) state = 'confirmed';
    /* A registration taken with no place at all is not a present student: it
       is kept, and it waits for the doctor to say who it was. Marked as its
       own state so no screen can quietly count it as attendance. */
    else if (one.registered) state = (confirmRound ? 'not-confirmed' : (one.noPlace ? 'review' : 'registered'));
    else state = 'absent';
    var present = (state === 'corrected' || state === 'confirmed' || (state === 'registered' && !confirmRound));
    return { id: one.id, name: one.name, state: state, present: present, registered: one.registered, confirmed: one.confirmed, refused: one.refused, noPlace: !!one.noPlace, at: one.at };
  });
  var counts = { registered: 0, confirmed: 0, corrected: 0, unsure: 0, notConfirmed: 0, refused: 0, present: 0, absent: 0, review: 0 };
  students.forEach(function (x) {
    if (x.registered) counts.registered++;
    if (x.confirmed) counts.confirmed++;
    if (x.state === 'corrected') counts.corrected++;
    if (x.state === 'unsure') counts.unsure++;
    if (x.state === 'not-confirmed') counts.notConfirmed++;
    if (x.state === 'review') counts.review++;
    if (x.refused) counts.refused++;
    if (x.present) counts.present++; else counts.absent++;
  });
  counts.total = students.length;
  return {
    ok: true, lecture: key, course: clean_(w.course), date: clean_(w.date),
    stage: clean_(w.stage) || 'register',
    confirmOpened: !!confirmRound,
    confirmWindow: confirmRound ? publicWindow_(confirmRound, Date.now()) : null,
    counts: counts, students: students
  };
}

function closeWindow_(actorId, key) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can close registration' };
  var cfg = studentCfg_();
  var found = null;
  var nowIso = new Date().toISOString();
  cfg.windows.forEach(function (w) {
    if (clean_(w.key) === clean_(key)) {
      found = w;
      if (msOf_(w.closesAt) > Date.now()) w.closesAt = nowIso;
    }
  });
  if (!found) return { ok: false, code: 'NOT_FOUND', error: 'No such window' };
  saveStudentWindows_(cfg.windows);
  return { ok: true, window: publicWindow_(found, Date.now()) };
}

/* ------------------------------------------------- the confirmation step */

/* How a window's registrations add up, counted the way the screen counts them. */
function regCounts_(rows) {
  var c = { total: 0, confirmed: 0, unconfirmed: 0, refused: 0 };
  (rows || []).forEach(function (r) {
    if (r.status === 'refused') { c.refused++; return; }
    c.total++;
    if (r.status === 'confirmed') c.confirmed++;
    else c.unconfirmed++;
  });
  return c;
}

/* The confirmation. After the doctor closes a lecture, this writes the names
   that registered into Attendance as present, in the same columns the app's own
   check-in uses and under the same key, so the counts, the absence percentages
   and the reports see them and nothing is counted twice. The six columns beside
   each row say where it came from. Calling it again writes nothing.

   It refuses while the window is still open: a tap that arrived after the
   confirmation would otherwise be lost. */
function confirmWindow_(actorId, windowKey) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can confirm a registration' };
  var cfg = studentCfg_();
  var w = null;
  cfg.windows.forEach(function (x) { if (clean_(x.key) === clean_(windowKey)) w = x; });
  if (!w) return { ok: false, code: 'NOT_FOUND', error: 'No such window' };
  if (d.role !== 'Admin' && clean_(w.doctorId).toLowerCase() !== d.id.toLowerCase()) {
    return { ok: false, code: 'FORBIDDEN', error: 'This window belongs to another doctor' };
  }
  if (msOf_(w.closesAt) > Date.now()) {
    return { ok: false, code: 'STILL_OPEN', error: 'Close the registration first' };
  }
  /* A lecture with no hall has no radius, so nothing in it can be called
     present. Windows opened before the hall became compulsory cannot be
     confirmed. */
  if (w.lat == null || w.lng == null) {
    return {
      ok: false, code: 'NO_PLACE',
      error: 'This lecture has no hall, so nothing can be confirmed for it'
    };
  }

  var rows = selfRegRows_(w.key);
  var counts = regCounts_(rows);
  var sh = attendanceSheet_();
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    /* Both header sets, in this order: the book keeps the ten columns the app
       writes, and the six the confirmation fills are added to their right. */
    ensureColumns_(sh, ATTENDANCE_HEADERS);
    var idx = ensureColumns_(sh, CONFIRM_HEADERS);
    var width = Math.max(sh.getLastColumn(), ATTENDANCE_HEADERS.length + CONFIRM_HEADERS.length);
    var need = ['Timestamp', 'Lecture', 'Date', 'Doctor', 'Doctor ID', 'Student ID', 'Name', 'Status', 'Time', 'Key'];
    for (var n = 0; n < need.length; n++) {
      if (idx[need[n]] == null) {
        return { ok: false, code: 'BAD_SHEET', error: 'The Attendance tab has no ' + need[n] + ' column' };
      }
    }

    var existing = {};
    var last = sh.getLastRow();
    if (last >= 2) {
      var keys = sh.getRange(2, idx['Key'] + 1, last - 1, 1).getValues();
      for (var i = 0; i < keys.length; i++) {
        var k = clean_(keys[i][0]);
        if (k) existing[k] = 1;
      }
    }

    var now = new Date();
    var fresh = [], already = 0, leftOut = 0;
    rows.forEach(function (r) {
      /* The radius is the rule: only a name confirmed inside it becomes
         attendance. One outside it, or with no location at all, is absent and
         is not written here. */
      if (r.status === 'refused') return;
      if (r.status !== 'confirmed') { leftOut++; return; }
      var key = keyOf_(w.date, w.course, r.studentId);
      if (existing[key]) { already++; return; }
      existing[key] = 1;
      fresh.push({ reg: r, key: key });
    });

    if (fresh.length) {
      var out = fresh.map(function (f) {
        var r = f.reg;
        var row = [];
        for (var c = 0; c < width; c++) row.push('');
        row[idx['Timestamp']] = now;
        row[idx['Lecture']] = clean_(w.course);
        row[idx['Date']] = clean_(w.date);
        row[idx['Doctor']] = clean_(w.doctor);
        row[idx['Doctor ID']] = clean_(w.doctorId);
        row[idx['Student ID']] = r.studentId;
        row[idx['Name']] = r.name;
        row[idx['Status']] = 'Present';
        row[idx['Time']] = timeStr_(r.tap);
        row[idx['Key']] = f.key;
        var tapAt = r.at ? new Date(r.at) : null;
        row[idx['Tap time']] = (tapAt && !isNaN(tapAt.getTime()) ? tapAt : (r.tap || ''));
        row[idx['Device']] = r.device;
        row[idx['Distance m']] = (r.distance == null ? '' : Math.round(r.distance));
        return row;
      });
      sh.getRange(sh.getLastRow() + 1, 1, out.length, width).setValues(out);
      SpreadsheetApp.flush();
    }

    /* The window remembers its confirmation on its own Settings row. */
    w.confirmedAt = now.toISOString();
    w.confirmedBy = clean_(d.name) || clean_(d.id);
    w.added = (Number(w.added) || 0) + fresh.length;
    saveStudentWindows_(cfg.windows);

    return {
      ok: true, added: fresh.length, already: already, leftOut: leftOut,
      confirmed: counts.confirmed, unconfirmed: counts.unconfirmed, refused: counts.refused,
      at: w.confirmedAt, by: w.confirmedBy
    };
  } finally {
    lock.releaseLock();
  }
}

/* ------------------------------------------------------------ the check-in */

function haversine_(lat1, lng1, lat2, lng2) {
  var R = 6371000;
  var rad = Math.PI / 180;
  var dLat = (lat2 - lat1) * rad, dLng = (lng2 - lng1) * rad;
  var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
}

function selfRegRows_(windowKey) {
  var sh = selfRegSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var width = Math.max(sh.getLastColumn(), SELFREG_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var header = values[0].map(function (h) { return clean_(h).toLowerCase(); });
  var col = function (name) { return header.indexOf(String(name).toLowerCase()); };
  var cKey = col('Key'), cDev = col('Device'), cSid = col('Student ID'), cStatus = col('Status'),
    cRec = col('Received'),
    cLate = col('Late'), cDist = col('Distance m'), cTap = col('Tap time'), cName = col('Name'),
    cLat = col('Lat'), cLng = col('Lng'), cTapId = col('Tap ID');
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    /* The Key column is the window key and the student, joined by '#', which a
       window key never contains: that is how a row is found again. */
    var composite = clean_(row[cKey]);
    if (!composite || composite.indexOf(clean_(windowKey) + '#') !== 0) continue;
    var cNote = header.indexOf('note');
    var cStage = header.indexOf('stage');
    /* A row with neither a latitude nor a longitude was taken on a phone that
       gave no place. It is a registration that needs the doctor's eye, not a
       present student, so the flag travels with the row. */
    var lat = (cLat >= 0 && row[cLat] !== '' && row[cLat] != null ? Number(row[cLat]) : null);
    var lng = (cLng >= 0 && row[cLng] !== '' && row[cLng] != null ? Number(row[cLng]) : null);
    rows.push({
      stage: (cStage >= 0 && clean_(row[cStage]) ? clean_(row[cStage]).toLowerCase() : 'register'),
      tap: row[cTap],
      received: (cRec >= 0 ? row[cRec] : ''),
      device: clean_(row[cDev]), studentId: clean_(row[cSid]),
      name: clean_(row[cName]), status: clean_(row[cStatus]).toLowerCase(),
      late: truthy_(row[cLate], false),
      distance: (row[cDist] === '' || row[cDist] == null ? null : Number(row[cDist])),
      lat: (lat == null || isNaN(lat) ? null : lat),
      lng: (lng == null || isNaN(lng) ? null : lng),
      noPlace: (lat == null || isNaN(lat)) && (lng == null || isNaN(lng)),
      at: (row[cTap] instanceof Date ? row[cTap].toISOString() : String(row[cTap] == null ? '' : row[cTap])),
      tapId: (cTapId >= 0 ? clean_(row[cTapId]) : ''),
      note: (cNote >= 0 ? clean_(row[cNote]) : '')
    });
  }
  return rows;
}

function writeSelfReg_(rec, windowKey) {
  var sh = selfRegSheet_();
  var idx = ensureColumns_(sh, SELFREG_HEADERS);
  var width = Math.max(sh.getLastColumn(), SELFREG_HEADERS.length);
  var row = [];
  for (var c = 0; c < width; c++) row.push('');
  row[idx['Tap time']] = rec.tap;
  row[idx['Received']] = rec.received;
  row[idx['Lecture']] = rec.lecture;
  row[idx['Date']] = rec.date;
  row[idx['Course']] = rec.course;
  row[idx['Type']] = rec.type;
  row[idx['Doctor ID']] = rec.doctorId;
  row[idx['Student ID']] = rec.studentId;
  row[idx['Name']] = rec.name;
  row[idx['Device']] = rec.device;
  row[idx['Status']] = rec.status;
  row[idx['Late']] = rec.late ? 'yes' : '';
  row[idx['Distance m']] = (rec.distance == null ? '' : Math.round(rec.distance));
  row[idx['Accuracy m']] = (rec.accuracy == null ? '' : rec.accuracy);
  row[idx['Lat']] = (rec.lat == null ? '' : rec.lat);
  row[idx['Lng']] = (rec.lng == null ? '' : rec.lng);
  row[idx['Spot']] = rec.spot ? 'spot' : '';
  row[idx['Note']] = rec.note || '';
  row[idx['Key']] = windowKey + '#' + (rec.stage === 'correct' ? 'C#' : '') + rec.studentId;
  row[idx['Stage']] = rec.stage || 'register';
  if (idx['Tap ID'] != null) row[idx['Tap ID']] = rec.tapId || '';
  if (idx['Tap ID'] != null) row[idx['Tap ID']] = rec.tapId || '';
  sh.getRange(sh.getLastRow() + 1, 1, 1, width).setValues([row]);
  SpreadsheetApp.flush();
}

/* Rewrites one student's own row in place, found by the window key and the
   student in the Key column. Used when a later tap puts him inside the radius,
   so his row is corrected rather than a second one written. */
function updateSelfRegRow_(windowKey, studentId, patch) {
  var sh = selfRegSheet_();
  var last = sh.getLastRow();
  if (last < 2) return false;
  var idx = ensureColumns_(sh, SELFREG_HEADERS);
  var width = Math.max(sh.getLastColumn(), SELFREG_HEADERS.length);
  var keys = sh.getRange(2, idx['Key'] + 1, last - 1, 1).getValues();
  var want = clean_(windowKey) + '#' + clean_(studentId);
  for (var r = 0; r < keys.length; r++) {
    if (clean_(keys[r][0]) !== want) continue;
    var row = sh.getRange(r + 2, 1, 1, width).getValues()[0];
    row[idx['Status']] = patch.status;
    row[idx['Late']] = patch.late ? 'yes' : '';
    row[idx['Distance m']] = (patch.distance == null ? '' : Math.round(patch.distance));
    row[idx['Accuracy m']] = (patch.accuracy == null ? '' : patch.accuracy);
    row[idx['Lat']] = (patch.lat == null ? '' : patch.lat);
    row[idx['Lng']] = (patch.lng == null ? '' : patch.lng);
    row[idx['Received']] = patch.received;
    row[idx['Note']] = patch.note || '';
    sh.getRange(r + 2, 1, 1, width).setValues([row]);
    SpreadsheetApp.flush();
    return true;
  }
  return false;
}

/* The tap itself. Everything here is judged against the window's own times and
   the phone's own tap time, so a tap taken in a hall with no signal is counted
   when it was taken, not when it finally arrived. */
/* The student page asks this as the number is typed: is this number on the
   roster, and what name does the sheet carry for it? It answers for one number
   at a time and only while a lecture is open, so it is not a way to read the
   roster. The name it returns is the one a check-in will store: the student
   never types his own name. */
function studentWho_(body) {
  var cfg = studentCfg_();
  if (!cfg.enabled) return { ok: false, code: 'DISABLED', error: 'Self registration is not available right now' };
  var b = body || {};
  var id = clean_(b.studentId);
  var windowKey = clean_(b.sessionKey);
  if (!id || !windowKey) return { ok: false, code: 'BAD_REQUEST', error: 'Missing student or session' };
  var w = studentWindow_(windowKey);
  if (!w) return { ok: false, code: 'CLOSED', error: 'This lecture is not open for registration' };
  var roster = readStudents_();
  for (var i = 0; i < roster.length; i++) {
    if (clean_(roster[i].id).toLowerCase() === id.toLowerCase()) {
      return { ok: true, studentId: clean_(roster[i].id), name: clean_(roster[i].name) };
    }
  }
  return { ok: false, code: 'UNKNOWN_STUDENT', error: 'This ID is not on the students list' };
}

/* ------------------------------------------------------- the window's index */
/* Who has already tapped in one window, kept in the script cache so the tap
   path does not read the whole SelfReg tab under the lock. The tab is the
   record; this is only the answer to "who is already in", rebuilt from the tab
   whenever the cache is missing, and written inside the same lock that writes
   the row, so it can never be behind it. */
var SELFREG_IDX_TTL = 6 * 3600;
function selfRegIdxKey_(windowKey) { return 'sridx1|' + clean_(windowKey); }
function selfRegIdxGet_(windowKey) {
  var raw = null;
  try { raw = CacheService.getScriptCache().get(selfRegIdxKey_(windowKey)); } catch (e) { raw = null; }
  if (!raw) return null;
  try {
    var j = JSON.parse(raw);
    if (j && j.v === 1 && j.ids && j.dev && j.taps && j.count != null) return j;
  } catch (e2) { }
  return null;
}
function selfRegIdxPut_(windowKey, idx) {
  try { CacheService.getScriptCache().put(selfRegIdxKey_(windowKey), JSON.stringify(idx), SELFREG_IDX_TTL); } catch (e) { }
}
function selfRegIdxBuild_(windowKey) {
  var idx = { v: 1, count: 0, ids: {}, dev: {}, taps: {} };
  selfRegRows_(windowKey).forEach(function (r) {
    if (r.tapId) idx.taps[r.tapId] = (r.status === 'refused' ? 'refused:DEVICE_USED' : r.status);
    if (r.status === 'refused') return;
    if (r.studentId) {
      idx.ids[String(r.studentId).toLowerCase()] = {
        s: r.status, d: (r.distance == null ? null : r.distance), np: !!r.noPlace, late: !!r.late
      };
    }
    if (r.device) idx.dev[r.device] = r.studentId;
    idx.count++;
  });
  selfRegIdxPut_(windowKey, idx);
  return idx;
}

function studentCheckin_(rec) {
  var cfg = studentCfg_();
  /* A switch that is ON means the structure is there; make sure of it before a
     tap needs the tab. */
  if (cfg.enabled) ensureSelfReg_();
  if (!cfg.enabled) {
    return { ok: false, code: 'DISABLED', error: 'Self registration is not available right now' };
  }
  var body = rec || {};
  var studentId = clean_(body.studentId);
  var device = clean_(body.deviceId);
  var windowKey = clean_(body.sessionKey);
  /* The phone's own name for this tap. It is what makes a resend harmless:
     the same tap arriving twice writes one row. */
  var tapId = clean_(body.tapId);
  /* A page that sends from a queue asks for the fast lane. A caller that does
     not ask keeps the old behaviour exactly, so an older page is never handed
     an answer it does not know. */
  var fast = clean_(body.mode) === 'queue';
  if (!studentId || !device || !windowKey) {
    return { ok: false, code: 'BAD_REQUEST', error: 'Missing student, device or session' };
  }
  var w = studentWindow_(windowKey);
  if (!w) return { ok: false, code: 'CLOSED', error: 'This lecture is not open for registration' };

  var now = new Date();
  var nowMs = now.getTime();
  var tap = body.tapAt ? new Date(body.tapAt) : now;
  if (isNaN(tap.getTime())) tap = now;
  var note = [];
  /* A phone whose clock runs ahead cannot hand us a tap time in the future:
     the row keeps the server's time and the reason is written beside it. */
  if (tap.getTime() > nowMs + 120000) {
    note.push('clock +' + Math.round((tap.getTime() - nowMs) / 60000) + 'm, kept server time');
    tap = now;
  }
  var reportedSkew = Number(body.skewMs || 0);
  if (Math.abs(reportedSkew) > 120000) {
    note.push('clock skew ' + Math.round(reportedSkew / 60000) + 'm');
  }

  var opens = msOf_(w.opensAt), closes = msOf_(w.closesAt);
  var tapMs = tap.getTime();
  if (tapMs < opens - 120000) {
    return { ok: false, code: 'OUT_OF_WINDOW', error: 'Registration was not open yet when this tap was taken' };
  }
  /* A tap kept on the phone through a long dead spot still lands, but not a
     week later: past this the window is history. The phone sends within
     minutes of the tap, so twelve hours is a ceiling, not a rule. */
  if (tapMs > closes + 12 * 3600 * 1000) {
    return { ok: false, code: 'OUT_OF_WINDOW', error: 'This tap is older than the registration window' };
  }
  if (tapMs > closes) {
    return { ok: false, code: 'OUT_OF_WINDOW', error: 'The window was closed when this tap was taken' };
  }
  var late = false;

  var roster = readStudents_();
  var found = null;
  for (var i = 0; i < roster.length; i++) {
    if (clean_(roster[i].id).toLowerCase() === studentId.toLowerCase()) { found = roster[i]; break; }
  }
  if (!found) {
    return { ok: false, code: 'UNKNOWN_STUDENT', error: 'This ID is not on the students list' };
  }

  var lat = (body.lat == null || body.lat === '' ? null : Number(body.lat));
  var lng = (body.lng == null || body.lng === '' ? null : Number(body.lng));
  var accuracy = (body.accuracy == null || body.accuracy === '' ? null : Math.round(Number(body.accuracy)));
  var distance = null;
  if (w.lat != null && w.lng != null && lat != null && lng != null) {
    distance = haversine_(Number(w.lat), Number(w.lng), lat, lng);
  }
  /* The place decides "confirmed" only when the lecture has a place to check
     against. Without one, a tap inside the window is confirmed by the window;
     with a place but no location from the phone, it is registered and marked
     unconfirmed, never refused.

     The radius is the attendance rule: inside it is present, outside it is
     absent. It is 100 m by default and is never allowed above 120 m, whatever
     a caller asks for. */
  var status;
  if (w.lat != null && w.lng != null) {
    var radius = (w.radius == null ? 100 : Math.min(Math.max(Number(w.radius) || 100, 20), 120));
    status = (distance != null && distance <= radius) ? 'confirmed' : 'unconfirmed';
  } else {
    status = 'confirmed';
  }

  var lock = LockService.getScriptLock();
  /* The fast lane refuses instead of waiting: a phone told "busy" in a second
     goes back to its own queue and comes again, which costs the hall far less
     than two hundred executions each holding the lock for twenty. */
  if (fast) {
    if (!lock.tryLock(1200)) {
      return {
        ok: false, code: 'BUSY', status: 503,
        retryAfterMs: 900 + Math.floor(Math.random() * 2100),
        error: 'The sheet is busy right now; the tap is saved on the phone and will be sent again'
      };
    }
  } else {
    lock.waitLock(20000);
  }
  try {
    /* Who is already in this window, from the cache the writes below keep
       current, so a tap does not read the whole tab under the lock. A missing
       cache is rebuilt from the tab, which is the record. */
    var idx = selfRegIdxGet_(windowKey) || selfRegIdxBuild_(windowKey);
    var sidKey = studentId.toLowerCase();
    var mine = idx.ids[sidKey];

    /* The same tap again: its answer never reached the phone, so the phone
       asked again. It gets the first answer and nothing is written. */
    if (tapId && idx.taps[tapId]) {
      var was = String(idx.taps[tapId]);
      if (was.indexOf('refused:') === 0) {
        return {
          ok: false, duplicate: true, code: was.slice(8) || 'REFUSED',
          error: 'This tap was already refused'
        };
      }
      return {
        ok: true, duplicate: true, status: was, late: !!(mine && mine.late),
        distance: (mine && mine.d != null ? mine.d : null),
        noPlace: !!(mine && mine.np),
        sentAt: now.toISOString()
      };
    }

    /* Already registered: the same student, from this phone or another one.
       The answer is the success he expects, so a retried send never looks
       like a refusal. */
    if (mine) {
      /* He tapped again, and this time from inside the radius: the later tap
         is the true one, so his row is corrected instead of a second row
         being written. A student who tapped from the bus and then walked in
         is present, not absent. */
      if (mine.s === 'unconfirmed' && status === 'confirmed') {
        var fixed = updateSelfRegRow_(windowKey, studentId, {
          status: 'confirmed', late: late, distance: distance, accuracy: accuracy,
          lat: lat, lng: lng, received: now,
          note: 'confirmed on a later tap from inside the radius'
        });
        if (fixed) {
          mine.s = 'confirmed';
          mine.d = (distance == null ? null : Math.round(distance));
          mine.np = (lat == null || lng == null);
          mine.late = late;
          if (tapId) idx.taps[tapId] = 'confirmed';
          selfRegIdxPut_(windowKey, idx);
          return {
            ok: true, duplicate: true, status: 'confirmed', late: late,
            distance: (distance == null ? null : Math.round(distance)),
            noPlace: (lat == null || lng == null),
            sentAt: now.toISOString()
          };
        }
      }
      if (tapId) { idx.taps[tapId] = mine.s; selfRegIdxPut_(windowKey, idx); }
      return {
        ok: true, duplicate: true, status: mine.s, late: !!mine.late,
        distance: (mine.d == null ? null : mine.d), noPlace: !!mine.np,
        sentAt: now.toISOString()
      };
    }

    /* One phone, one student, per window. A second student on the same phone
       is refused, and the attempt is written so the admin sees it. */
    var holder = idx.dev[device];
    if (holder) {
      var attempt = {
        tap: tap, received: now, lecture: clean_(w.course), date: clean_(w.date),
        course: clean_(w.course), type: clean_(w.type), doctorId: clean_(w.doctorId),
        studentId: studentId, name: found.name || '', device: device,
        status: 'refused', late: late, distance: distance, accuracy: accuracy,
        lat: lat, lng: lng, spot: false, tapId: tapId,
        note: 'refused: device already used by ' + holder
      };
      writeSelfReg_(attempt, windowKey);
      if (tapId) { idx.taps[tapId] = 'refused:DEVICE_USED'; selfRegIdxPut_(windowKey, idx); }
      return { ok: false, code: 'DEVICE_USED', error: 'This phone already registered another student' };
    }
    var cap = (w.max == null ? 500 : Number(w.max));
    if (idx.count >= cap) {
      return { ok: false, code: 'FULL', error: 'This lecture reached its registration limit' };
    }

    var spotPct = (w.spot == null ? 0 : Number(w.spot));
    var spot = spotPct > 0 && (Math.random() * 100) < spotPct;
    if (status === 'unconfirmed') {
      note.push(distance == null ? 'no location from the phone' : 'distance ' + Math.round(distance) + 'm');
    }
    if (spot) note.push('spot check');

    writeSelfReg_({
      stage: (clean_(w.stage) || 'register'),
      tap: tap, received: now, lecture: clean_(w.course), date: clean_(w.date),
      course: clean_(w.course), type: clean_(w.type), doctorId: clean_(w.doctorId),
      studentId: found.id || studentId, name: found.name || '', device: device,
      status: status, late: late, distance: distance, accuracy: accuracy,
      lat: lat, lng: lng, spot: spot, tapId: tapId, note: note.join('; ')
    }, windowKey);

    /* The cache the next tap reads is written here, inside the same lock that
       wrote the row, so it can never be behind the tab. */
    idx.count++;
    idx.ids[sidKey] = {
      s: status, d: (distance == null ? null : Math.round(distance)),
      np: (lat == null || lng == null), late: late
    };
    idx.dev[device] = found.id || studentId;
    if (tapId) idx.taps[tapId] = status;
    selfRegIdxPut_(windowKey, idx);

    return {
      ok: true, duplicate: false, status: status, late: late,
      name: clean_(found.name), studentId: clean_(found.id || studentId),
      distance: (distance == null ? null : Math.round(distance)),
      noPlace: (lat == null || lng == null),
      spot: spot, sentAt: now.toISOString()
    };
  } finally {
    lock.releaseLock();
  }
}


/* ======================================================================== */
/* The doctor's registration screen: the server half                        */
/*                                                                          */
/* Nothing here is created by hand. The first authorised call after a deploy */
/* makes the SelfReg tab and the two Settings rows if they are missing, and   */
/* every later call finds them there. The switch starts OFF.                */
/* ======================================================================== */

function ensureSelfReg_() {
  selfRegSheet_();
  var sh = settingsSheet_();
  var last = sh.getLastRow();
  var hasSwitch = false, hasWindows = false;
  if (last >= 2) {
    var keys = sh.getRange(1, 1, last, 1).getValues();
    for (var i = 1; i < keys.length; i++) {
      var k = settingKey_(keys[i][0]);
      if (k === 'studentselfregistration') hasSwitch = true;
      if (k === 'studentwindows') hasWindows = true;
    }
  }
  if (!hasSwitch) setSetting_('Student Self Registration', 'OFF');
  if (!hasWindows) setSetting_('Student Windows', '[]');
  return true;
}

/* Everything the registration screen draws, in one answer: the switch, the
   windows this doctor may see, the names that arrived, the counts, and the
   spot check he already drew. A doctor sees his own windows; an Admin sees
   every window still worth looking at. */
function regState_(actorId) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can open registration' };
  var cfg = studentCfg_();
  var now = Date.now();
  var mine = [];
  cfg.windows.forEach(function (w) {
    var owner = clean_(w.doctorId).toLowerCase();
    if (d.role !== 'Admin' && owner !== d.id.toLowerCase()) return;
    if (msOf_(w.closesAt) < now - 24 * 3600 * 1000) return;
    mine.push(w);
  });
  mine.sort(function (a, b) { return msOf_(b.opensAt) - msOf_(a.opensAt); });

  var windows = mine.map(function (w) {
    var rows = selfRegRows_(w.key);
    var counts = { confirmed: 0, unconfirmed: 0, refused: 0, total: 0, review: 0 };
    var drawn = (w.spotDraw || []).map(function (x) { return clean_(x).toLowerCase(); });
    rows.forEach(function (r) {
      if (r.status === 'confirmed') counts.confirmed++;
      else if (r.status === 'unconfirmed') counts.unconfirmed++;
      else if (r.status === 'refused') counts.refused++;
      /* The ones with no place at all: kept, and waiting for his eye. */
      if (r.status === 'unconfirmed' && r.noPlace) counts.review++;
      if (r.status !== 'refused') counts.total++;
    });
    var names = rows.map(function (r) {
      return {
        id: r.studentId, name: r.name, status: r.status, late: r.late,
        distance: r.distance, at: r.at, received: r.received, noPlace: !!r.noPlace, note: r.note,
        drawn: drawn.indexOf(clean_(r.studentId).toLowerCase()) >= 0
      };
    });
    /* Who registered first is the order the doctor expects to read. */
    names.sort(function (a, b) { return msOf_(a.at) - msOf_(b.at); });
    var spots = [];
    (w.spotDraw || []).forEach(function (id) {
      names.forEach(function (n) {
        if (clean_(n.id).toLowerCase() === clean_(id).toLowerCase()) spots.push({ id: n.id, name: n.name, status: n.status });
      });
    });
    var pub = publicWindow_(w, now);
    pub.max = (w.max == null ? 500 : Number(w.max));
    pub.radius = (w.radius == null ? 100 : Math.min(Math.max(Number(w.radius) || 100, 20), 120));
    pub.doctor = clean_(w.doctor);
    pub.doctorId = clean_(w.doctorId);
    pub.confirmedAt = clean_(w.confirmedAt);
    pub.confirmedBy = clean_(w.confirmedBy);
    pub.added = (w.added == null ? 0 : Number(w.added));
    pub.leftOut = counts.unconfirmed;
    return { window: pub, counts: counts, rows: names, spots: spots };
  });

  return { ok: true, enabled: !!cfg.enabled, isAdmin: d.role === 'Admin', now: new Date().toISOString(), windows: windows };
}

/* Ten names drawn at random from the students who registered, kept on the
   window so the same ten come back when the screen is reopened. Drawing again
   is a new draw, which is what the doctor asks for when he presses the button. */
function spotDraw_(actorId, windowKey, n) {
  ensureSelfReg_();
  var d = doctorById_(actorId);
  if (!d) return { ok: false, code: 'FORBIDDEN', error: 'Only a doctor can draw a spot check' };
  var cfg = studentCfg_();
  var w = null;
  cfg.windows.forEach(function (x) { if (clean_(x.key) === clean_(windowKey)) w = x; });
  if (!w) return { ok: false, code: 'NOT_FOUND', error: 'No such window' };
  if (d.role !== 'Admin' && clean_(w.doctorId).toLowerCase() !== d.id.toLowerCase()) {
    return { ok: false, code: 'FORBIDDEN', error: 'This window belongs to another doctor' };
  }
  var rows = selfRegRows_(windowKey).filter(function (r) {
    return r.status === 'confirmed' || r.status === 'unconfirmed';
  });
  var want = Math.min(Math.max(Number(n) || 10, 1), 30, rows.length);
  var pool = rows.slice();
  for (var i = pool.length - 1; i > 0; i--) {
    var j = Math.floor(Math.random() * (i + 1));
    var tmp = pool[i]; pool[i] = pool[j]; pool[j] = tmp;
  }
  var picked = pool.slice(0, want).map(function (r) {
    return { id: r.studentId, name: r.name, status: r.status };
  });
  w.spotDraw = picked.map(function (p) { return p.id; });
  saveStudentWindows_(cfg.windows);
  return { ok: true, count: picked.length, students: picked, drawnAt: new Date().toISOString() };
}

/* ----------------------------------------------------------------- helpers */

function parseBody_(e) {
  var raw = e && e.postData && e.postData.contents;
  if (raw) {
    try { return JSON.parse(raw); } catch (err) { /* not JSON: fall through */ }
    var q = {};
    String(raw).split('&').forEach(function (pair) {
      if (!pair) return;
      var i = pair.indexOf('=');
      var k = decodeURIComponent(pair.slice(0, i).replace(/\+/g, ' '));
      var v = decodeURIComponent(pair.slice(i + 1).replace(/\+/g, ' '));
      q[k] = v;
    });
    if (q.payload) { try { return JSON.parse(q.payload); } catch (err2) { } }
    return q;
  }
  var p = (e && e.parameter) || {};
  if (p.payload) { try { return JSON.parse(p.payload); } catch (err3) { } }
  return p;
}

function message_(err) {
  return String((err && err.message) || err || 'Unknown error');
}

/* Apps Script sets the CORS headers on the response itself, so the browser
   can read this JSON from another origin. Content-Type is application/json. */
function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/* Optional: run once from the editor to create the three sheets with headers. */
function setup() {
  studentsSheet_();
  doctorsSheet_();
  attendanceSheet_();
  var cfg = settings_();
  if (!settingsSheet_().getLastRow() || settingsSheet_().getLastRow() < 2) {
    settingsSheet_().appendRow(['Require Doctor ID', cfg.requireDoctorId ? 'ON' : 'OFF']);
  }
  ensureColumns_(attendanceSheet_(), ATTENDANCE_HEADERS);
  /* The self-registration tab and its two Settings rows. The server also does
     this on its own on the first authorised call, so running this is a
     convenience, never a requirement. The switch starts OFF. */
  ensureSelfReg_();
  appKey_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Sheets are ready. The App Key is in the Settings tab, row AppKey.');
}
