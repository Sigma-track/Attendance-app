/**
 * Attendance → Google Sheets
 * ==========================
 * A tiny Web App that lets the attendance app read the students list, look a
 * doctor's ID up, and write each check-in into this spreadsheet.
 *
 * Setup (once):
 *   1. Create a Google Sheet. The script creates the tabs it needs with their
 *      header rows:
 *        Students    ID | Name | QR code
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
 *   Supervisor  reads attendance and reports and exports them; no settings and
 *               no role changes.
 *   Doctor      records attendance for their own lectures.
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
  /* The script always works on the sheet it is opened from (Extensions >
     Apps Script inside that sheet), so no spreadsheet id is written here: a
     copy of this file can never write into another university's sheet. */
};

var STUDENT_HEADERS = ['ID', 'Name', 'QR code', 'Group'];
var GROUPS_HEADERS = ['Doctor ID', 'Groups'];
var MESSAGE_HEADERS = ['Doctor ID', 'Text', 'Sender', 'Date', 'Read', 'Key'];
var DOCTOR_HEADERS = ['Doctor ID', 'Name', 'Role', 'Live now', 'Status', 'Status note', 'Title', 'PIN'];
var ROLES = ['Admin', 'Supervisor', 'Doctor'];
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
    /* Everything except ping needs the App Key, before any data is touched. */
    var bad = keyProblem_(p.key);
    if (bad) return json_(bad);
    if (action === 'verify') {
      return json_({ ok: true, service: 'attendance', keyOk: true });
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
      /* Fallback for browsers that block the POST. Same payload, same dedupe. */
      var payload = p.data ? JSON.parse(p.data) : { items: [] };
      return json_(writeCheckins_(payload.items || []));
    }
    if (action === 'attendance') {
      /* Reports are for an Admin or a Supervisor, never a plain doctor. */
      if (!hasRole_(p.id, ['Admin', 'Supervisor'])) {
        return json_({ ok: false, code: 'FORBIDDEN', error: 'Reports need an Admin or a Supervisor' });
      }
      return json_({ ok: true, rows: readAttendance_(p.lecture, p.date) });
    }
    return json_({ ok: false, code: 'UNKNOWN', error: 'Unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: message_(err) });
  }
}

function doPost(e) {
  try {
    var body = parseBody_(e);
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
  if (s === 'admin' || s === 'administrator') return 'Admin';
  if (s === 'supervisor' || s === 'sup') return 'Supervisor';
  if (s === 'doctor' || s === 'dr' || s === 'member') return 'Doctor';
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

function readStudents_() {
  var sh = studentsSheet_();
  var last = sh.getLastRow();
  if (last < 2) return [];
  var values = sh.getRange(1, 1, last, Math.max(sh.getLastColumn(), STUDENT_HEADERS.length)).getValues();
  var header = values[0].map(function (h) { return String(h == null ? '' : h).trim(); });
  var iId = indexOfHeader_(header, /^(id|student id|studentid|student number|code no)$/);
  var iName = indexOfHeader_(header, /^(name|student name|full name)$/);
  var iQr = indexOfHeader_(header, /^(qr|qr code|code|barcode)$/);
  var iGroup = indexOfHeader_(header, /^(group|section|class|\u0627\u0644\u0641\u0631\u0642\u0629)$/);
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
      group: iGroup >= 0 ? String(values[r][iGroup] == null ? '' : values[r][iGroup]).trim() : ''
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
  var iAdmin = findCol_(header, 'Is Admin');
  if (iId < 0) iId = indexOfHeader_(header, /^(doctor id|doctor code|id|code)$/);
  if (iName < 0) iName = indexOfHeader_(header, /^(name|doctor name|full name)$/);
  if (iRole < 0) iRole = indexOfHeader_(header, /^(role|permission)$/);
  if (iLive < 0) iLive = indexOfHeader_(header, /^(live now|live|see live|now)$/);
  if (iStatus < 0) iStatus = indexOfHeader_(header, /^(status|state|account status)$/);
  if (iNote < 0) iNote = indexOfHeader_(header, /^(status note|note|reason)$/);
  if (iTitle < 0) iTitle = indexOfHeader_(header, /^(title|degree|academic title|rank)$/);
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
  if (!wanted && wantsLive === null) return { ok: false, code: 'BAD_ROLE', error: 'Role must be Admin, Supervisor or Doctor' };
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

function teamList_() {
  return readDoctors_().map(function (d) {
    return { id: d.id, name: d.name, role: d.role, live: !!d.live, status: d.status,
      statusNote: d.statusNote, title: d.title || '' };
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
    status: d.status, statusNote: d.statusNote || '', title: d.title || '' };
}

function verifyDoctor_(id, pin) {
  var doctors = readDoctors_();
  if (!doctors.length) {
    return { ok: false, code: 'NO_DOCTORS', error: 'The Doctors tab is empty' };
  }
  var anyAdmin = doctors.some(function (d) { return d.role === 'Admin'; });
  var wanted = clean_(id).toLowerCase();
  for (var i = 0; i < doctors.length; i++) {
    var d = doctors[i];
    if (d.id.toLowerCase() !== wanted) continue;
    /* No PIN yet: this is the first sign-in on a phone, and the app asks him
       to choose one. The doctor's details go back so that screen can name him. */
    if (!d.pinHash) {
      return { ok: false, code: 'NO_PIN', error: 'No PIN yet for this Doctor ID', doctor: publicDoctor_(d), anyAdmin: anyAdmin };
    }
    var given = String(pin == null ? '' : pin).trim();
    if (!given) {
      return { ok: false, code: 'PIN_REQUIRED', error: 'Enter your PIN', anyAdmin: anyAdmin };
    }
    /* A wrong PIN says only that: nothing else about the account is returned. */
    if (!pinMatches_(d.pinHash, given)) {
      return { ok: false, code: 'BAD_PIN', error: 'Wrong PIN', anyAdmin: anyAdmin };
    }
    return { ok: true, doctor: publicDoctor_(d), anyAdmin: anyAdmin };
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found', anyAdmin: anyAdmin };
}

/* First PIN for a doctor. Refused once a PIN exists: only an Admin can reset
   one, by emptying the cell in the Doctors tab. */
function setPin_(doctorId, pin, confirmPin) {
  var d = doctorById_(doctorId);
  if (!d) return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
  var p1 = String(pin == null ? '' : pin).trim();
  var p2 = String(confirmPin == null ? '' : confirmPin).trim();
  if (!/^[0-9]{4}$/.test(p1)) return { ok: false, code: 'BAD_PIN_FORMAT', error: 'The PIN is 4 digits' };
  if (p1 !== p2) return { ok: false, code: 'PIN_MISMATCH', error: 'The two PINs are not the same' };
  if (d.pinHash) return { ok: false, code: 'PIN_EXISTS', error: 'This Doctor ID already has a PIN. Ask the admin to clear it.' };

  var sh = doctorsSheet_();
  ensureColumns_(sh, DOCTOR_HEADERS);
  var last = sh.getLastRow();
  var width = Math.max(sh.getLastColumn(), DOCTOR_HEADERS.length);
  var values = sh.getRange(1, 1, last, width).getValues();
  var iId = findCol_(values[0], 'Doctor ID');
  var iPin = findCol_(values[0], 'PIN');
  if (iId < 0 || iPin < 0) return { ok: false, code: 'NO_PIN_COLUMN', error: 'The Doctors tab has no PIN column' };
  for (var r = 1; r < values.length; r++) {
    if (clean_(values[r][iId]).toLowerCase() !== d.id.toLowerCase()) continue;
    var salt = pinSalt_();
    sh.getRange(r + 1, iPin + 1).setValue('s1$' + salt + '$' + pinHash_(p1, salt));
    SpreadsheetApp.flush();
    var after = doctorById_(d.id);
    var doctors = readDoctors_();
    return { ok: true, doctor: publicDoctor_(after),
      anyAdmin: doctors.some(function (x) { return x.role === 'Admin'; }) };
  }
  return { ok: false, code: 'NO_DOCTOR', error: 'Doctor ID not found' };
}

function readAttendance_(lecture, date) {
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
  var rows = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (lecture && clean_(row[cLec]) !== clean_(lecture)) continue;
    if (date && dayStr_(row[cDate]) !== dayStr_(date)) continue;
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
          /* The PIN has to match the Doctor ID on the row, so a phone cannot
             write attendance under another doctor's name. */
          if (known && known.pinHash && !pinMatches_(known.pinHash, rec.pin)) {
            results.push({
              key: rec.key, added: false, duplicate: false, code: 'BAD_PIN',
              error: 'PIN does not match ' + rec.doctorId
            });
            return;
          }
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
  appKey_();
  SpreadsheetApp.getActiveSpreadsheet().toast('Sheets are ready. The App Key is in the Settings tab, row AppKey.');
}
