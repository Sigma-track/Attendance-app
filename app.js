/* Attendance Sheet - offline web app.
   Everything stays on the device: lectures, students, attendance and the
   imported doctor sheets live in localStorage. Nothing is sent anywhere.
   There is no network code in this build at all. */
(function () {
  'use strict';

  var db = { sessions: [], students: [], attendance: [], doctor: '', ready: false };
  var route = { name: 'home' };
  var app = document.getElementById('app');
  var modal = document.getElementById('startModal');
  var toastEl = document.getElementById('toast');
  var toastTimer = null;

  /* ---------------- helpers ---------------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nowHM(d) { d = d || new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  function fmtHM(hm) {
    if (!hm) return '';
    var p = String(hm).split(':');
    var h = parseInt(p[0], 10), m = p[1] || '00';
    var ap = h >= 12 ? 'PM' : 'AM';
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + m + ' ' + ap;
  }
  var DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  var MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var MSHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDateLong(iso) {
    var d = iso ? new Date(iso + 'T00:00:00') : new Date();
    return DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()];
  }
  function fmtDateShort(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    return d.getDate() + ' ' + MSHORT[d.getMonth()];
  }
  function initials(name) {
    var p = String(name || '').trim().split(/\s+/);
    return ((p[0] || '')[0] || '') + ((p[1] || '')[0] || '');
  }
  function toast(msg, kind) {
    toastEl.textContent = msg;
    toastEl.className = 'toast ' + (kind || '');
    toastEl.hidden = false;
    var anchor = app.querySelector('.checkin, .export, .end');
    if (anchor) {
      var r = anchor.getBoundingClientRect();
      toastEl.style.bottom = Math.round(window.innerHeight - r.top + 18) + 'px';
    } else {
      toastEl.style.bottom = '';
    }
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 2800);
  }

  /* ---------------- data layer ----------------
     Everything lives on this device. The app answers one internal contract,
     flow('read' | 'create' | 'update', payload), so another store could be
     dropped in later; this build has no other store and no network code. */
  var LS_DB = 'att.db.v1';
  var LS_IMPORTS = 'att.imports.v1';

  function lsGet(key, def) {
    try { var raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : def; } catch (e) { return def; }
  }
  function lsSet(key, val) { try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) { } }

  function localRead() {
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    return { sessions: d.sessions || [], students: d.students || [], attendance: d.attendance || [] };
  }
  function localCreate(list, fields) {
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    var key = String(list || '').toLowerCase();
    if (!d[key]) d[key] = [];
    var maxId = 0;
    d[key].forEach(function (r) { if (r.Id > maxId) maxId = r.Id; });
    var item = Object.assign({}, fields);
    item.Id = maxId + 1;
    d[key].push(item);
    lsSet(LS_DB, d);
    return item;
  }
  function localUpdate(list, id, fields) {
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    var key = String(list || '').toLowerCase();
    (d[key] || []).forEach(function (r) { if (String(r.Id) === String(id)) Object.assign(r, fields); });
    lsSet(LS_DB, d);
    return {};
  }

  function flow(op, payload) {
    payload = payload || {};
    if (op === 'read') return Promise.resolve(localRead());
    if (op === 'create') return Promise.resolve(localCreate(payload.list, payload.fields || {}));
    if (op === 'update') return Promise.resolve(localUpdate(payload.list, payload.id, payload.fields || {}));
    return Promise.reject(new Error('Unknown op ' + op));
  }

  function loadAll() {
    return flow('read').then(function (j) {
      db.sessions = j.sessions || [];
      db.students = j.students || [];
      db.attendance = j.attendance || [];
      db.ready = true;
    });
  }

  function sessionOfKey(k) { return String(k || '').split('_')[0]; }
  function attendanceFor(sid) {
    return db.attendance.filter(function (a) { return sessionOfKey(a.SessionStudentKey) === String(sid); });
  }
  function sessionById(id) {
    for (var i = 0; i < db.sessions.length; i++) if (String(db.sessions[i].Id) === String(id)) return db.sessions[i];
    return null;
  }
  function todaySessions() {
    var t = todayISO();
    return db.sessions.filter(function (s) { return s.field_2 === t; });
  }
  function isEnded(s) { return !!(s.field_4 && String(s.field_4).trim()); }

  /* ---------------- icons ---------------- */
  var ICON_DOC = '<svg viewBox="0 0 30 38" aria-hidden="true"><rect x="1.4" y="1.4" width="27.2" height="35.2" rx="4.6" fill="none" stroke="#1F4E5F" stroke-width="2.8"/><path d="M8 12.5h14M8 19h14M8 25.5h9" stroke="#1F4E5F" stroke-width="2.8" stroke-linecap="round"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M23 1.5 6.5 17 23 32.5" fill="none" stroke="#1B1B1B" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CHEV = '<svg class="chev" viewBox="0 0 34 34" aria-hidden="true"><path d="M11 3 24 17 11 31" fill="none" stroke="#9AA3AE" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_TICK = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M11 23.5 19 31.5 34 15" fill="none" stroke="#2E7D32" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_DASH = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M14 22.5h17" fill="none" stroke="#9AA3AE" stroke-width="3.4" stroke-linecap="round"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.2" fill="none" stroke="#9AA3AE" stroke-width="2.1"/><path d="M13 6.6v6.9l4.3 2.6" fill="none" stroke="#9AA3AE" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SCAN = '<svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="#1F4E5F" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9.5A6 6 0 0 1 9.5 3.5H15"/><path d="M31 3.5h5.5a6 6 0 0 1 6 6V15"/><path d="M42.5 31v5.5a6 6 0 0 1-6 6H31"/><path d="M15 42.5H9.5a6 6 0 0 1-6-6V31"/></g><rect x="16.5" y="16.5" width="13" height="13" rx="3.4" fill="#1F4E5F"/></svg>';

  /* ---------------- views ---------------- */
  function renderHome() {
    var today = todaySessions();
    var ids = today.map(function (s) { return String(s.Id); });
    var seenToday = {}, checked = 0;
    db.attendance.forEach(function (a) {
      if (ids.indexOf(sessionOfKey(a.SessionStudentKey)) < 0) return;
      var sid = String(a.field_1 || '').trim();
      if (!sid || seenToday[sid]) return;
      seenToday[sid] = 1;
      checked++;
    });
    var total = db.students.length;
    var pct = total ? Math.min(100, (checked / total) * 100) : 0;

    var cards = today.map(function (s) {
      var n = attendanceFor(s.Id).length;
      var pill = isEnded(s)
        ? '<span class="pill upcoming">Ended</span>'
        : '<span class="pill open"><i class="dot"></i>Open</span>';
      return '<li><a class="lecture" data-nav="live:' + s.Id + '" href="#">' +
        '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="ltext"><h2>' + esc(s.field_1 || 'Lecture') + '</h2>' +
        '<p>' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + esc(fmtHM(s.field_3)) + ' &middot; ' + n + ' of ' + total + ' present</p></div>' +
        pill + '</a></li>';
    }).join('');

    var empty = today.length ? '' :
      '<li style="list-style:none;color:#6B7480;font-size:calc(32 * var(--k));line-height:1.45;padding:calc(4 * var(--k)) calc(6 * var(--k))">No lectures yet today.<br>Tap Start Lecture to open one.</li>';

    app.innerHTML =
      '<main class="screen home">' +
        '<section class="hero">' +
          '<img class="cover" src="mark.svg" alt="">' +
          '<img class="bue" src="bue-logo.png" alt="The British University in Egypt">' +
          '<div class="hero-body">' +
            '<p class="eyebrow">' + fmtDateLong() + '</p>' +
            '<h1 class="title">Attendance</h1>' +
            '<p class="subtitle">' + today.length + (today.length === 1 ? ' lecture' : ' lectures') + ' today &middot; ' + total + ' students expected</p>' +
          '</div>' +
          '<p class="counter"><span class="num">' + checked + '</span><span class="rest">of ' + total + ' checked in today</span></p>' +
          '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
        '</section>' +
        '<a class="start" data-nav="start" href="#">' +
          '<span class="chip"><svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9.5A6 6 0 0 1 9.5 3.5H15"/><path d="M31 3.5h5.5a6 6 0 0 1 6 6V15"/><path d="M42.5 31v5.5a6 6 0 0 1-6 6H31"/><path d="M15 42.5H9.5a6 6 0 0 1-6-6V31"/></g><rect x="16.5" y="16.5" width="13" height="13" rx="3.4" fill="#fff"/></svg></span>' +
          '<span class="label">Start Lecture</span>' +
          '<svg class="chev" viewBox="0 0 38 38" aria-hidden="true"><path d="M14 7.5 26 19 14 30.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>' +
        '<div class="section-head"><span class="accent"></span><span class="label">TODAY&rsquo;S LECTURES</span>' +
          '<a class="viewall" data-nav="sheets" href="#">View all</a></div>' +
        '<ul class="lectures">' + cards + empty + '</ul>' +
      '</main>';
  }

  function renderLive(s) {
    var rows = attendanceFor(s.Id).slice().sort(function (a, b) { return b.Id - a.Id; });
    var total = db.students.length;
    var pct = total ? Math.min(100, (rows.length / total) * 100) : 0;

    var list = rows.map(function (a) {
      return '<li class="attendee">' +
        '<span class="avatar">' + esc(initials(a.field_2)) + '</span>' +
        '<div class="who"><h2>' + esc(a.field_2) + '</h2><p>ID ' + esc(a.field_1) + ' &middot; ' + esc(fmtHM(a.field_3)) + '</p></div>' +
        '<span class="tick">' + ICON_TICK + '</span></li>';
    }).join('') || '<li style="list-style:none;color:#6B7480;font-size:calc(32 * var(--k));padding:calc(10 * var(--k)) 0">No one checked in yet.</li>';

    app.innerHTML =
      '<main class="screen live">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(s.field_1 || 'Lecture') + '</h1>' +
            '<p>Started ' + esc(fmtHM(s.field_3)) + (s.DoctorName ? ' &middot; ' + esc(s.DoctorName) : '') + '</p></div>' +
          '<span class="live-pill"><i class="dot"></i>LIVE</span>' +
        '</div>' +
        '<section class="summary">' +
          '<p class="count"><span class="big">' + rows.length + '</span><span class="of">/ ' + total + ' students</span></p>' +
          '<p class="cap">Checked in so far</p>' +
          '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<p class="started">' + ICON_CLOCK + ' ' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + esc(fmtHM(s.field_3)) + ' &middot; ' + esc(s.field_1 || '') + '</p>' +
        '</section>' +
        '<div class="att-head"><span class="label">ATTENDEES</span><span class="sort">Newest first</span></div>' +
        '<ul class="attendees">' + list + '</ul>' +
        '<div class="checkin">' +
          '<input id="cid" inputmode="numeric" autocomplete="off" placeholder="Student ID">' +
          '<button type="button" id="cbtn">Check in</button>' +
          '<button type="button" class="scan" id="cscan" aria-label="Scan ID card">' + ICON_SCAN + '</button>' +
        '</div>' +
        '<button class="end" id="endBtn" type="button">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="#CE0B21" stroke-width="3" stroke-linecap="round"/></svg>' +
          'End Lecture</button>' +
      '</main>';

    var input = document.getElementById('cid');
    var btn = document.getElementById('cbtn');
    function submit() {
      var id = input.value.trim();
      if (!id) return;
      btn.disabled = true;
      checkIn(s, id).then(function (msg) { toast(msg, 'ok'); })
        .catch(function (e) { toast(e.message || 'Check-in failed', 'err'); })
        .then(function () { btn.disabled = false; var i2 = document.getElementById('cid'); if (i2) { i2.value = ''; i2.focus(); } });
    }
    btn.addEventListener('click', submit);
    input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    document.getElementById('cscan').addEventListener('click', function () {
      toast('Type the student ID — camera scanning is not set up yet.');
    });
    document.getElementById('endBtn').addEventListener('click', function () { endLecture(s); });
  }

  function checkIn(s, rawId) {
    var id = String(rawId).trim();
    var student = null;
    for (var i = 0; i < db.students.length; i++) {
      if (String(db.students[i].field_1).trim() === id) { student = db.students[i]; break; }
    }
    if (!student) return Promise.reject(new Error('Unknown ID ' + id));
    var dup = attendanceFor(s.Id).filter(function (a) { return String(a.field_1).trim() === id; });
    if (dup.length) return Promise.reject(new Error(student.Title + ' is already checked in'));

    var body = {
      '__metadata': { 'type': 'SP.Data.AttendanceListItem' },
      'Title': s.Id + '-' + id,
      'field_1': id,
      'field_2': student.Title,
      'field_3': nowHM(),
      'field_4': 'Present',
      'SessionStudentKey': s.Id + '_' + id,
      'Date': new Date().toISOString()
    };
    return flow('create', { list: 'Attendance', fields: body }).then(function (created) {
      db.attendance.push({
        Id: created.Id || (Date.now() % 100000), Title: body.Title, field_1: body.field_1,
        field_2: body.field_2, field_3: body.field_3, field_4: body.field_4,
        SessionStudentKey: body.SessionStudentKey, Date: body.Date
      });
      go({ name: 'live', id: s.Id });
      return student.Title + ' checked in';
    });
  }

  function endLecture(s) {
    var btn = document.getElementById('endBtn');
    if (btn) btn.disabled = true;
    var hm = nowHM();
    flow('update', { list: 'Sessions', id: s.Id, fields: { field_4: hm } }).then(function () {
      s.field_4 = hm;
      go({ name: 'sheet', id: s.Id });
    }).catch(function (e) {
      toast('Could not end the lecture: ' + e.message, 'err');
      if (btn) btn.disabled = false;
    });
  }

  function renderSheets() {
    var total = db.students.length;
    var items = db.sessions.slice().sort(function (a, b) {
      if (a.field_2 !== b.field_2) return String(b.field_2 || '').localeCompare(String(a.field_2 || ''));
      return b.Id - a.Id;
    });
    var cards = items.map(function (s) {
      var n = attendanceFor(s.Id).length;
      return '<li><a class="rowcard" data-nav="sheet:' + s.Id + '" href="#">' +
        '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="txt"><h2>' + esc(s.field_1 || 'Lecture') + '</h2>' +
        '<p>' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + esc(fmtHM(s.field_3)) + ' &middot; ' + n + ' of ' + total + ' present</p></div>' +
        (isEnded(s) ? '' : '<span class="pill open" style="margin-right:calc(10 * var(--k))"><i class="dot"></i>Live</span>') +
        ICON_CHEV + '</a></li>';
    }).join('') || '<li style="list-style:none;color:#6B7480;font-size:calc(32 * var(--k))">No lectures recorded yet.</li>';
    cards += '<li><a class="rowcard" data-nav="admin" href="#"><span class="chip">' + ICON_UP + '</span>' +
      '<div class="txt"><h2>Merge sheets</h2><p>Import the files other doctors send you</p></div>' + ICON_CHEV + '</a></li>';

    app.innerHTML =
      '<main class="screen sheets">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Attendance sheets</h1><p>All lectures</p></div>' +
        '</div>' +
        '<ul class="list">' + cards + '</ul>' +
      '</main>';
  }

  function renderSheet(s) {
    var total = db.students.length;
    var att = attendanceFor(s.Id);
    var byId = {};
    att.forEach(function (a) { byId[String(a.field_1).trim()] = a; });
    var present = att.length;
    var pct = total ? Math.min(100, (present / total) * 100) : 0;

    var rows = db.students.map(function (st) {
      var a = byId[String(st.field_1).trim()];
      return '<li class="attendee ' + (a ? '' : 'absent') + '">' +
        '<span class="avatar">' + esc(initials(st.Title)) + '</span>' +
        '<div class="who"><h2>' + esc(st.Title) + '</h2><p>ID ' + esc(st.field_1) + (a ? ' &middot; ' + esc(fmtHM(a.field_3)) : ' &middot; absent') + '</p></div>' +
        '<span class="tick">' + (a ? ICON_TICK : ICON_DASH) + '</span></li>';
    }).join('');

    app.innerHTML =
      '<main class="screen sheet">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="sheets" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(s.field_1 || 'Lecture') + '</h1>' +
            '<p>' + esc(fmtDateLong(s.field_2)) + ' &middot; ' + esc(fmtHM(s.field_3)) + (isEnded(s) ? ' &ndash; ' + esc(fmtHM(s.field_4)) : ' &middot; running') + '</p></div>' +
        '</div>' +
        '<section class="summary">' +
          '<p class="count"><span class="big">' + present + '</span><span class="of">/ ' + total + ' students</span></p>' +
          '<p class="cap">Present on this sheet</p>' +
          '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<p class="started">' + ICON_CLOCK + ' ' + esc(s.DoctorName || 'Attendance Sheet') + ' &middot; ' + esc(fmtDateShort(s.field_2)) + '</p>' +
        '</section>' +
        '<ul class="list">' + rows + '</ul>' +
        '<button class="export" id="exportBtn" type="button">Export sheet (CSV)</button>' +
      '</main>';

    document.getElementById('exportBtn').addEventListener('click', function () { exportCsv(s); });
  }

  function exportCsv(s) {
    var att = attendanceFor(s.Id);
    var byId = {};
    att.forEach(function (a) { byId[String(a.field_1).trim()] = a; });
    var meta = '#meta lecture=' + String(s.field_1 || '').replace(/;/g, ',') +
      ';date=' + (s.field_2 || '') + ';doctor=' + String(s.DoctorName || '').replace(/;/g, ',') +
      ';session=' + (s.Title || '');
    var lines = [meta, 'ID,Name,Time,Status'];
    db.students.forEach(function (st) {
      var a = byId[String(st.field_1).trim()];
      lines.push([st.field_1, '"' + String(st.Title).replace(/"/g, '""') + '"', a ? a.field_3 : '', a ? 'Present' : 'Absent'].join(','));
    });
    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = String(s.field_1 || 'sheet').replace(/[^a-z0-9]+/gi, '-') + '_' + (s.field_2 || '') + '_' + (s.Title || '') + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    toast('Sheet exported', 'ok');
  }

  /* ---------------- start lecture ---------------- */
  function openStart() {
    document.getElementById('startDate').textContent = fmtDateLong() + ' · ' + db.students.length + ' students on the list';
    document.getElementById('fLecture').value = '';
    document.getElementById('fDoctor').value = db.doctor || '';
    modal.hidden = false;
    setTimeout(function () { document.getElementById('fLecture').focus(); }, 60);
  }
  function closeStart() { modal.hidden = true; if (route.name === 'start') go({ name: 'home' }); }

  document.getElementById('cancelStart').addEventListener('click', closeStart);
  modal.addEventListener('click', function (e) { if (e.target === modal) closeStart(); });
  document.getElementById('startForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var lecture = document.getElementById('fLecture').value.trim();
    var doctor = document.getElementById('fDoctor').value.trim();
    if (!lecture || !doctor) return;
    var btn = document.getElementById('confirmStart');
    btn.disabled = true;
    var num = 1;
    db.sessions.forEach(function (s) {
      var m = /^S(\d+)$/.exec(String(s.Title || ''));
      if (m) num = Math.max(num, parseInt(m[1], 10) + 1);
    });
    var body = {
      '__metadata': { 'type': 'SP.Data.SessionsListItem' },
      'Title': 'S' + num,
      'field_1': lecture,
      'field_2': todayISO(),
      'field_3': nowHM(),
      'field_4': '',
      'DoctorName': doctor
    };
    flow('create', { list: 'Sessions', fields: body }).then(function (created) {
      db.doctor = doctor;
      try { localStorage.setItem('att.doctor', doctor); } catch (err) { }
      var s = { Id: created.Id, Title: body.Title, field_1: lecture, field_2: body.field_2, field_3: body.field_3, field_4: '', DoctorName: doctor };
      db.sessions.unshift(s);
      modal.hidden = true;
      btn.disabled = false;
      go({ name: 'live', id: s.Id });
    }).catch(function (err) {
      btn.disabled = false;
      toast('Could not start: ' + err.message, 'err');
    });
  });

  /* ---------------- admin: import and merge ---------------- */
  var ICON_UP = '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 27V8M15 8l-7 7M15 8l7 7" fill="none" stroke="#1F4E5F" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 25v7h22v-7" fill="none" stroke="#1F4E5F" stroke-width="2.8" stroke-linecap="round"/></svg>';

  function parseCsv(text) {
    var rows = [], row = [], cur = '', q = false;
    text = String(text).replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    for (var i = 0; i < text.length; i++) {
      var c = text.charAt(i);
      if (q) {
        if (c === '"') { if (text.charAt(i + 1) === '"') { cur += '"'; i++; } else { q = false; } }
        else { cur += c; }
      } else if (c === '"') { q = true; }
      else if (c === ',') { row.push(cur); cur = ''; }
      else if (c === '\n') { row.push(cur); rows.push(row); row = []; cur = ''; }
      else { cur += c; }
    }
    if (cur !== '' || row.length) { row.push(cur); rows.push(row); }
    return rows.filter(function (r) { return r.some(function (c2) { return String(c2).trim() !== ''; }); });
  }

  function importSheetText(text, fallbackName) {
    var rows = parseCsv(text);
    var meta = { lecture: fallbackName || 'Lecture', date: '', doctor: '', session: '' };
    if (rows.length && String(rows[0][0] || '').indexOf('#meta') === 0) {
      rows[0].join(',').replace(/^#meta\s*/, '').split(';').forEach(function (kv) {
        var i = kv.indexOf('=');
        if (i < 0) return;
        var k = kv.slice(0, i).trim(), v = kv.slice(i + 1).trim();
        if (Object.prototype.hasOwnProperty.call(meta, k)) meta[k] = v;
      });
      rows = rows.slice(1);
    }
    if (rows.length && /^id$/i.test(String(rows[0][0] || '').trim())) rows = rows.slice(1);
    var items = rows.map(function (r) {
      return {
        id: String(r[0] || '').trim(),
        name: String(r[1] || '').trim(),
        time: String(r[2] || '').trim(),
        status: String(r[3] || '').trim() || 'Present'
      };
    }).filter(function (r) { return r.id; });
    return { lecture: meta.lecture, date: meta.date, doctor: meta.doctor, session: meta.session, items: items };
  }

  function importStudentsText(text) {
    var rows = parseCsv(text);
    if (rows.length && /^id$/i.test(String(rows[0][0] || '').trim())) rows = rows.slice(1);
    var seen = {}, list = [];
    rows.forEach(function (r) {
      var id = String(r[0] || '').trim();
      if (!id || seen[id]) return;
      seen[id] = 1;
      list.push({ Id: list.length + 1, field_1: id, Title: String(r[1] || '').trim() || id });
    });
    return list;
  }

  function renderAdmin() {
    var imports = lsGet(LS_IMPORTS, []);
    var students = localRead().students;
    var totalRows = imports.reduce(function (n, s) { return n + s.items.length; }, 0);
    var cards = imports.map(function (s) {
      var present = s.items.filter(function (i) { return /present|^p$|^1$/i.test(i.status); }).length;
      return '<li><div class="rowcard"><span class="chip">' + ICON_DOC + '</span>' +
        '<div class="txt"><h2>' + esc(s.lecture) + '</h2>' +
        '<p>' + esc(s.doctor || 'Unknown doctor') + ' &middot; ' + esc(fmtDateShort(s.date)) + ' &middot; ' + present + ' of ' + s.items.length + ' present</p></div>' +
        '</div></li>';
    }).join('');

    app.innerHTML =
      '<main class="screen sheets admin">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="sheets" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Merge sheets</h1><p>Collect attendance from doctors</p></div>' +
        '</div>' +
        '<section class="summary">' +
          '<p class="count"><span class="big">' + imports.length + '</span><span class="of">/ sheets</span></p>' +
          '<p class="cap">' + totalRows + ' students in the merged file</p>' +
        '</section>' +
        '<ul class="list">' +
          '<li><button class="rowcard" id="impStudents" type="button"><span class="chip">' + ICON_UP + '</span>' +
            '<div class="txt"><h2>Students list</h2><p>' + students.length + ' students on this device &middot; tap to import</p></div></button></li>' +
          '<li><button class="rowcard" id="impSheets" type="button"><span class="chip">' + ICON_UP + '</span>' +
            '<div class="txt"><h2>Doctor sheets</h2><p>Import the CSV files they send you</p></div></button></li>' +
          cards +
        '</ul>' +
        '<button class="export" id="expMerged" type="button">Export merged CSV</button>' +
        '<input id="fileStudents" type="file" accept=".csv,text/csv" hidden>' +
        '<input id="fileSheets" type="file" accept=".csv,text/csv" multiple hidden>' +
      '</main>';

    document.getElementById('impStudents').addEventListener('click', function () { document.getElementById('fileStudents').click(); });
    document.getElementById('impSheets').addEventListener('click', function () { document.getElementById('fileSheets').click(); });

    document.getElementById('fileStudents').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      var reader = new FileReader();
      reader.onload = function () {
        var list = importStudentsText(String(reader.result || ''));
        var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
        d.students = list;
        lsSet(LS_DB, d);
        loadAll().then(function () { renderAdmin(); toast(list.length + ' students imported', 'ok'); });
      };
      reader.readAsText(f);
    });

    document.getElementById('fileSheets').addEventListener('change', function (e) {
      var files = [].slice.call(e.target.files || []);
      if (!files.length) return;
      var done = 0, added = 0;
      var store = lsGet(LS_IMPORTS, []);
      files.forEach(function (f) {
        var reader = new FileReader();
        reader.onload = function () {
          var rec = importSheetText(String(reader.result || ''), f.name.replace(/\.csv$/i, ''));
          var dup = store.some(function (s) {
            return s.lecture === rec.lecture && s.date === rec.date && s.doctor === rec.doctor && s.session === rec.session;
          });
          if (!dup && rec.items.length) { store.push(rec); added++; }
          done++;
          if (done === files.length) {
            lsSet(LS_IMPORTS, store);
            renderAdmin();
            toast(added + ' sheet' + (added === 1 ? '' : 's') + ' imported', 'ok');
          }
        };
        reader.readAsText(f);
      });
    });

    document.getElementById('expMerged').addEventListener('click', function () {
      var store = lsGet(LS_IMPORTS, []);
      if (!store.length) return toast('Import a sheet first', 'err');
      var lines = ['Lecture,Date,Doctor,Session,ID,Name,Status,Time'];
      store.forEach(function (s) {
        s.items.forEach(function (i) {
          lines.push([csvCell(s.lecture), csvCell(s.date), csvCell(s.doctor), csvCell(s.session), csvCell(i.id), csvCell(i.name), csvCell(i.status), csvCell(i.time)].join(','));
        });
      });
      downloadCsv(lines, 'attendance-merged.csv');
    });
  }

  function csvCell(v) {
    var s2 = String(v == null ? '' : v);
    return /[",\n]/.test(s2) ? '"' + s2.replace(/"/g, '""') + '"' : s2;
  }

  function downloadCsv(lines, name) {
    var blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* ---------------- router ---------------- */
  function go(r) {
    route = r;
    if (r.name === 'live') { var s = sessionById(r.id); if (s) return renderLive(s); }
    if (r.name === 'sheet') { var s2 = sessionById(r.id); if (s2) return renderSheet(s2); }
    if (r.name === 'sheets') return renderSheets();
    if (r.name === 'admin') return renderAdmin();
    if (r.name === 'start') { renderHome(); return openStart(); }
    renderHome();
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-nav]') : null;
    if (!el) return;
    e.preventDefault();
    var v = el.getAttribute('data-nav');
    var p = v.split(':');
    go(p.length > 1 ? { name: p[0], id: p[1] } : { name: p[0] });
  });

  function boot() {
    try { db.doctor = localStorage.getItem('att.doctor') || ''; } catch (e) { }
    app.innerHTML = '<main class="screen home"><p style="padding:40px;font:16px system-ui;color:#6B7480">Loading…</p></main>';
    loadAll().then(function () { go({ name: 'home' }); }).catch(function (e) {
      app.innerHTML = '<main class="screen home"><div style="padding:32px;font:15px system-ui;color:#CE0B21">' +
        'Could not read the attendance data.<br><br>' + esc(e.message) + '</div></main>';
    });
  }

  boot();
})();
