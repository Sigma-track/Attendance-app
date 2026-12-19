/* Attendance Sheet - offline web app.
   Everything stays on the device: lectures, students, attendance and the
   imported doctor sheets live in localStorage. Nothing is sent anywhere.
   There is no network code in this build at all. */
(function () {
  'use strict';

  /* ---------------- identity ----------------
     brand.config.js holds one profile per university (name + logo) plus the
     product identity. The active profile decides what the header shows AND
     which records the app reads, so two universities on one device never mix
     their lectures, students or imported sheets. */
  var BRAND = window.BRAND || {};
  var C = {
    ink: '#1F4E5F', blue: '#1F3A93', sky: '#04A6D5', highlight: '#EA222C',
    ok: '#2E7D32', danger: '#CE0B21', text: '#1B1B1B', muted: '#6B7480', label: '#9AA3AE'
  };
  (function () {
    var c = BRAND.colors || {};
    for (var k in c) if (Object.prototype.hasOwnProperty.call(c, k) && c[k]) C[k] = c[k];
  })();

  var PROFILES = BRAND.profiles || {};
  var PROFILE_ORDER = Object.keys(PROFILES);
  var PRODUCT = BRAND.product || {};
  var FALLBACK_PROFILE = {
    name: 'SigmaTrack', short: 'S', mark: '', logo: ''
  };
  var DEFAULT_PROFILE = (BRAND.active && PROFILES[BRAND.active])
    ? BRAND.active : (PROFILE_ORDER[0] || 'default');

  /* One-time move. The root build used to carry this institution under an older
     key; it is `nursing` now, the same key the faculty's own build uses. A phone
     that recorded lectures under the old key gets them under the new one, once.
     The old key is kept verbatim: it is what a phone still has on it.
     Nothing is deleted, and nothing is overwritten: a key that already holds a
     value under the new name is left exactly as it is, so a device that has
     records under both names keeps both and simply sees the new one. */
  function moveLegacyProfile() {
    /* Which key a build's older copy used is the institution's business, not
       this file's: it is named in the config, and a build that names nothing
       moves nothing. */
    var FROM = String(BRAND.legacyProfile || '').trim();
    var TO = DEFAULT_PROFILE;
    if (!FROM) return;
    var DONE = 'att.moved.v1.' + FROM;
    if (!PROFILES[TO]) return;
    try { if (localStorage.getItem(DONE)) return; } catch (e) { return; }
    var PREFIXES = ['att.db.v1.', 'att.imports.v1.', 'att.doctor.', 'att.me.v1.', 'att.settings.v1.',
      'att.groups.v1.', 'att.messages.v1.', 'att.rosters.v1.', 'att.lastroster.v1.',
      'att.cancelled.v1.', 'att.cloud.v1.', 'att.queue.v1.', 'att.delstudents.v1.'];
    PREFIXES.forEach(function (pre) {
      var old = null, cur = null;
      try { old = localStorage.getItem(pre + FROM); cur = localStorage.getItem(pre + TO); } catch (e) { return; }
      if (old == null || cur != null) return;
      try { localStorage.setItem(pre + TO, old); } catch (e) { }
    });
    /* A phone that was pinned to the old name opens the same institution. */
    try { if (localStorage.getItem('att.profile') === FROM) localStorage.setItem('att.profile', TO); } catch (e) { }
    try { localStorage.setItem(DONE, '1'); } catch (e) { }
  }
  moveLegacyProfile();

  function savedProfileId() {
    try { return localStorage.getItem('att.profile') || ''; } catch (e) { return ''; }
  }
  /* A phone that was set up before keeps its own profile. When nothing is
     saved yet, open the profile that already holds data on this device, so an
     upgrade never lands on an empty screen. Which brand a brand-new install
     shows is a separate question, and stays DEFAULT_PROFILE. */
  function profileWithData() {
    var best = '', bestN = 0;
    Object.keys(PROFILES).forEach(function (id) {
      var d = null;
      try { d = JSON.parse(localStorage.getItem('att.db.v1.' + id) || 'null'); } catch (e) { d = null; }
      if (!d) return;
      var n = (d.sessions || []).length + (d.students || []).length + (d.attendance || []).length;
      if (n > bestN) { bestN = n; best = id; }
    });
    return best;
  }

  /* ---------------- the trial walk-through ----------------
     A visitor who has no key and no sheet can still see the app working. The
     trial is a profile of its own: its records live under their own keys, so a
     doctor's real lectures are never mixed with sample ones, and nothing in the
     trial ever reaches the network. It is entered from the sign-in screen and
     left by the bar it puts on the screen. */
  var DEMO_ID = 'demo';
  var DEMO_FLAG = 'att.demo.v1';
  var DEMO_BACK = 'att.demo.back.v1';
  function demoOn() {
    try { return localStorage.getItem(DEMO_FLAG) === '1'; } catch (e) { return false; }
  }
  function demoProfile() {
    /* The trial is the product the visitor opened, with the institution taken
       out of it: the capture, the product's own name and the screens stay
       exactly as they are, and only the name, the marks and the sheet address
       go. The address goes most of all: a trial that kept it could reach a real
       sheet, and nothing in a trial may leave the device. */
    var base = (BRAND.active && PROFILES[BRAND.active]) ? PROFILES[BRAND.active] : {};
    var out = {};
    for (var k in base) if (Object.prototype.hasOwnProperty.call(base, k)) out[k] = base[k];
    out.name = 'Institution';
    out.short = '';
    out.facultyAr = '\u0645\u0624\u0633\u0633\u0629 \u062a\u0639\u0644\u064a\u0645\u064a\u0629';
    out.facultyEn = 'Institution';
    out.universityAr = '';
    out.universityEn = '';
    out.badgeLogo = '';
    out.uniLogo = '';
    out.uniLogoDark = '';
    out.logo = '';
    out.logoDark = '';
    out.shortName = 'Institution';
    out.cloud = { exec: '' };
    out.demo = true;
    return out;
  }
  if (demoOn()) PROFILES[DEMO_ID] = demoProfile();

  var PROFILE_ID = demoOn() ? DEMO_ID : savedProfileId();
  if (!PROFILES[PROFILE_ID]) {
    var profileHoldingData = profileWithData();
    PROFILE_ID = (profileHoldingData && PROFILES[profileHoldingData]) ? profileHoldingData : DEFAULT_PROFILE;
    /* Pin the choice, so a second profile that gains data later cannot move
       this phone to another profile on the next open. */
    try { localStorage.setItem('att.profile', PROFILE_ID); } catch (e) { }
  }
  var PROFILE = PROFILES[PROFILE_ID] || FALLBACK_PROFILE;
  var PROFILE_NAME = PROFILE.name || 'Attendance';
  /* A faculty that teaches in numbered lectures, sections, labs and practicals
     turns this on in its profile: the start dialog asks for the type and the
     number. A build without it (the SigmaTrack product copy) types the lecture
     name by hand. One codebase and one dialog, no second copy to keep in step. */
  var LECTURE_TYPES_ON = !!PROFILE.lectureTypes;
  /* The departments this build carries. A build that sets none never asks. */
  var DEPARTMENTS = (PROFILE.departments || []).map(function (d) {
    if (typeof d === 'string') return { ar: d, en: d };
    return { ar: String(d.ar || d.en || ''), en: String(d.en || d.ar || '') };
  }).filter(function (d) { return d.ar || d.en; });
  function deptLabel(d) { return d ? (I18N.lang() === 'ar' ? (d.ar || d.en) : (d.en || d.ar)) : ''; }

  /* The institution's course list, read from its sheet's Courses tab: the code a
     doctor picks, the name it stands for, the academic year it belongs to and
     the term stored beside it. A sheet with no Courses tab answers ready:false
     and the start dialog never shows the two questions. */
  var COURSES = { ready: false, list: [], duplicates: [], at: 0, busy: false, err: '' };
  var YEAR_LABELS = {
    '1': { ar: 'الفرقة الأولى', en: 'First year' },
    '2': { ar: 'الفرقة التانية', en: 'Second year' },
    '3': { ar: 'الفرقة التالتة', en: 'Third year' },
    '4': { ar: 'الفرقة الرابعة', en: 'Fourth year' }
  };
  function yearLabel(y) {
    var l = YEAR_LABELS[String(y || '')];
    return l ? (I18N.lang() === 'ar' ? l.ar : l.en) : '';
  }
  function courseLabel(c) {
    if (!c) return '';
    if (!c.code) return c.name || '';
    if (!c.name) return c.code;
    return c.code + ' \u00b7 ' + c.name;
  }
  function courseByCode(code) {
    var want = String(code || '').trim().toLowerCase();
    if (!want) return null;
    for (var i = 0; i < COURSES.list.length; i++) {
      if (String(COURSES.list[i].code || '').toLowerCase() === want) return COURSES.list[i];
    }
    return null;
  }
  /* Read once per session of the dialog, and again when the sheet has never
     answered: a list that arrives later fills the selects without the doctor
     doing anything. */
  function loadCourses(force) {
    if (!cloudOn() || COURSES.busy) return Promise.resolve(COURSES);
    if (!force && COURSES.at && (Date.now() - COURSES.at) < 5 * 60 * 1000) return Promise.resolve(COURSES);
    COURSES.busy = true;
    return cloudGet('courses').then(function (j) {
      COURSES.busy = false;
      COURSES.ready = !!j.ready;
      COURSES.list = Array.isArray(j.courses) ? j.courses : [];
      COURSES.duplicates = Array.isArray(j.duplicates) ? j.duplicates : [];
      COURSES.err = '';
      COURSES.at = Date.now();
      return COURSES;
    }, function (e) {
      COURSES.busy = false;
      COURSES.err = (e && e.message) || 'The course list did not answer';
      return COURSES;
    });
  }
  function coursesForYear(year) {
    var y = String(year || '');
    return COURSES.list.filter(function (c) { return !y || String(c.year || '') === y; });
  }
  function fillCourseSelects() {
    var ysel = document.getElementById('fYear'), csel = document.getElementById('fCourse');
    if (!ysel || !csel) return;
    var has = COURSES.list.length > 0;
    var ylab = document.getElementById('yearLabel'), clab = document.getElementById('courseLabel');
    if (ylab) ylab.hidden = !has;
    if (clab) clab.hidden = !has;
    ysel.hidden = !has;
    csel.hidden = !has;
    if (!has) { ysel.innerHTML = ''; csel.innerHTML = ''; return; }
    if (ylab) ylab.textContent = ui('YEAR', 'السنة الدراسية');
    if (clab) clab.textContent = ui('COURSE', 'المادة');
    var keepYear = ysel.value, keepCode = csel.value;
    var years = [];
    COURSES.list.forEach(function (c) {
      var y = String(c.year || '');
      if (y && years.indexOf(y) < 0) years.push(y);
    });
    years.sort();
    ysel.innerHTML = '<option value="">' + esc(ui('ALL YEARS', 'كل السنوات')) + '</option>' +
      years.map(function (y) {
        return '<option value="' + esc(y) + '">' + esc(yearLabel(y) || y) + '</option>';
      }).join('');
    if (keepYear && years.indexOf(keepYear) > -1) ysel.value = keepYear;
    var list = coursesForYear(ysel.value);
    csel.innerHTML = '<option value="">' + esc(ui('NO COURSE', 'بدون مادة')) + '</option>' +
      list.map(function (c) {
        return '<option value="' + esc(c.code || c.name) + '">' + esc(courseLabel(c)) + '</option>';
      }).join('');
    if (keepCode && list.some(function (c) { return (c.code || c.name) === keepCode; })) csel.value = keepCode;
  }
  function deptByEn(en) {
    for (var i = 0; i < DEPARTMENTS.length; i++) if (DEPARTMENTS[i].en === en) return DEPARTMENTS[i];
    return null;
  }
  /* Only an institution whose profile says so may show the institutions list
     and switch to another one. A faculty build leaves the flag out, so it opens
     on itself with no list, no row in Settings and no route to that screen: the
     rule lives in the config, never in a name in the code. */
  var CAN_SWITCH = !!PROFILE.canSwitch;
  var PROFILE_SHORT = PROFILE.short || PROFILE_NAME;

  /* --------------------------------------------------------------- product
     Two products are built from this code, and the profile says which one it
     is. SigmaCard takes attendance by scanning the printed QR card; SigmaSpot
     takes it by the student's own phone inside the hall. Each product is
     delivered on its own, with its own sheet, its own students and its own
     records: nothing is shared between them. What the profile picks is the
     capture screen and the name, not a shared sheet. The three
     stages, the counters, the archive, the languages and the dark theme are
     one set of code under both, so a doctor's records look the same in each. */
  var PRODUCT_SPEC = PROFILE.product || null;
  var CAPTURE = String(PROFILE.capture || 'card').toLowerCase();
  var IS_SPOT = CAPTURE === 'spot';
  function productName() {
    return PRODUCT_SPEC ? ui(String(PRODUCT_SPEC.en || ''), String(PRODUCT_SPEC.ar || '')) : PROFILE_NAME;
  }
  function productTag() {
    return PRODUCT_SPEC ? ui(String(PRODUCT_SPEC.tagEn || ''), String(PRODUCT_SPEC.tagAr || '')) : '';
  }
  function productPlatform() {
    return PRODUCT_SPEC ? ui(String(PRODUCT_SPEC.platformEn || 'by SigmaTrack'), String(PRODUCT_SPEC.platformAr || 'من SigmaTrack')) : '';
  }
  /* The two marks are drawn here, not shipped as artwork: they stay crisp at
     every size, they take the product's own ink, and a build carries no file
     it does not use. */
  var CARD_MARK = '<svg viewBox="0 0 40 40" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round">' +
    '<rect x="4.5" y="11" width="23" height="21" rx="4"/>' +
    '<path d="M10.5 11V8.6a3.1 3.1 0 0 1 3.1-3.1h18.8a3.1 3.1 0 0 1 3.1 3.1v18.8a3.1 3.1 0 0 1-3.1 3.1H32"/>' +
    '</g>' +
    '<g fill="currentColor"><rect x="10" y="16.5" width="5" height="5" rx="1.2"/><rect x="18.5" y="16.5" width="4.5" height="4.5" rx="1"/><rect x="10" y="25" width="4.5" height="4.5" rx="1"/><rect x="18.5" y="24.5" width="5" height="5" rx="1.2"/></g></svg>';
  var SPOT_MARK = '<svg viewBox="0 0 40 40" aria-hidden="true">' +
    '<g fill="none" stroke="currentColor" stroke-width="2.2">' +
    '<circle cx="20" cy="20" r="16" opacity=".28"/><circle cx="20" cy="20" r="9.6" opacity=".55"/></g>' +
    '<circle cx="20" cy="20" r="4.6" fill="currentColor"/></svg>';
  function productMark(cls) {
    return '<span class="' + (cls || 'pmark') + '">' + (IS_SPOT ? SPOT_MARK : CARD_MARK) + '</span>';
  }
  /* The product, on the doctor's sign-in screen too. The first screen of a
     link is what the Faculty sees before any sheet is linked, so it says
     which of the two apps this is: the mark, the name, and the platform line
     under it. A build that is not a product carries none of it. */
  function signInProduct() {
    if (!PRODUCT_SPEC) return '';
    var tag = productTag();
    return '<div class="sprod">' +
      productMark('pmark') +
      '<div class="pnames">' +
        '<div class="pname">' + esc(productName()) + '</div>' +
        '<div class="ptag">' + (tag ? esc(tag) : '') +
          '<i>' + esc(productPlatform()) + '</i></div>' +
      '</div>' +
    '</div>';
  }

  /* The layout is sized from the real client width, not 100vw, so a visible
     scrollbar can never make the app wider than the screen. */
  function fitWidth() {
    /* A phone column on a tablet leaves more bare page than content either
       side of it. Between the phone and the wide layout the column takes the
       room it has, and everything sized from it grows with it. */
    var vw = document.documentElement.clientWidth || window.innerWidth || 390;
    var cap = (vw >= 600 && vw < 1024) ? 620 : 430;
    var w = Math.min(vw, cap);
    document.documentElement.style.setProperty('--w', w + 'px');
  }

  function applyTheme() {
    var r = document.documentElement.style;
    r.setProperty('--teal', C.ink);
    r.setProperty('--link', C.blue);
    r.setProperty('--red', C.danger);
    r.setProperty('--sky', C.sky);
    r.setProperty('--green', C.ok);
    r.setProperty('--ink', C.text);
    r.setProperty('--muted', C.muted);
    r.setProperty('--label', C.label);
    /* Chrome names a home-screen shortcut after the page title, not after the
       manifest, so the title is the product's one fixed name. */
    document.title = 'Sigma Track';
  }

  /* The same artwork rules serve profile cards, sign-in and the footer.
     Logo dimensions are set by the destination slot, not by the theme. */
  function themedLogo(identity, cls, alt) {
    var className = cls ? cls + ' ' : '';
    var attr = ' alt="' + esc(alt) + '">';
    if (identity.logoDark) {
      return '<img class="' + className + 'plight" src="' + esc(identity.logo) + '"' + attr +
        '<img class="' + className + 'pdark" src="' + esc(identity.logoDark) + '"' + attr;
    }
    return '<img' + (cls ? ' class="' + cls + '"' : '') + ' src="' + esc(identity.logo) + '"' + attr;
  }

  /* An institution's two marks: the faculty's own badge, and the university's
     crest beside it. Either may have a dark artwork, and the theme picks one,
     the same way the wide logos do. A profile with no badge has no lockup. */
  function badgeImg(p, cls) {
    if (!p.badgeLogo) return '';
    if (p.badgeLogoDark) {
      return '<img class="' + cls + ' plight" src="' + esc(p.badgeLogo) + '" alt="">' +
             '<img class="' + cls + ' pdark" src="' + esc(p.badgeLogoDark) + '" alt="">';
    }
    return '<img class="' + cls + '" src="' + esc(p.badgeLogo) + '" alt="">';
  }
  function crestImg(p) {
    if (!p.uniLogo) return '';
    if (p.uniLogoDark) {
      return '<img class="lgcrest plight" src="' + esc(p.uniLogo) + '" alt="">' +
             '<img class="lgcrest pdark" src="' + esc(p.uniLogoDark) + '" alt="">';
    }
    return '<img class="lgcrest" src="' + esc(p.uniLogo) + '" alt="">';
  }

  /* The name a build shows is the faculty's, with the university under it. Both
     come from the profile in brand.config.js, in the language the app is in. */
  function nameIn(ar, en) {
    return I18N.lang() === 'ar' ? (ar || en || '') : (en || ar || '');
  }
  function facultyName(p) {
    var pr = p || PROFILE;
    return nameIn(pr.facultyAr, pr.facultyEn) || pr.name || 'Attendance';
  }
  /* The role line a row shows under the institution's name: two nursing rows
     are the same faculty, so each one says which it is. Empty when the
     institution carries no role. */
  function roleLine(p) {
    var r = nameIn(p.roleAr, p.roleEn);
    return r ? '<span class="rrole">' + esc(r) + '</span>' : '';
  }
  function universityName(p) {
    var pr = p || PROFILE;
    return nameIn(pr.universityAr, pr.universityEn);
  }

  function uniMarkup(cls) {
    if (PROFILE.logo) return themedLogo(PROFILE, cls, PROFILE_NAME);
    var uni = universityName();
    /* The faculty's own mark sits above the two lines, not beside them: the
       names swap between Arabic and English, and a side-by-side lockup would
       need re-balancing for every language. */
    var badge = PROFILE.badgeLogo
      ? '<img class="unibadge" src="' + esc(PROFILE.badgeLogo) + '" alt="">'
      : '';
    return '<span class="unibrand">' + badge +
      '<span class="uniname" data-noi18n>' +
      '<span class="uniname1">' + esc(facultyName()) + '</span>' +
      (uni ? '<span class="uniname2">' + esc(uni) + '</span>' : '') +
      '</span></span>';
  }

  /* The institution in the header: a small square mark, then its name. A
     profile with no mark image shows its initials instead, so a new
     institution is a config entry and never a layout change. */
  function instMarkup() {
    var faculty = facultyName();
    var uni = universityName();
    /* The mark is the institution's own badge when the build has one. Without
       one there is no stand-in: a single letter told a reader nothing about who
       runs the app, so the name below it is the identity. */
    var badge = PROFILE.badgeLogo || PROFILE.mark;
    var art = PROFILE.badgeLogo
      ? badgeImg(PROFILE, 'imk')
      : '<img src="' + esc(badge) + '" alt="">';
    var mark = badge ? '<span class="imark onimg">' + art + '</span>' : '';
    return '<header class="instbar">' + mark +
      '<span class="iname" data-noi18n>' +
        '<span class="iname1">' + esc(faculty) + '</span>' +
        (uni ? '<span class="iname2">' + esc(uni) + '</span>' : '') +
      '</span></header>';
  }

  /* The build this file is. Bump it with the cache name so a doctor can tell
     from the app itself whether the phone took the new version. */
  var BUILD_VERSION = 'V95';
  function appVersion() { return BUILD_VERSION; }
  /* The release a printed report names. Ali named the current release 365;
     BUILD_VERSION stays the internal build counter the app shows in Settings,
     so a report a reviewer keeps says one fixed thing. */
  function releaseLabel() { return ui('Release 365', 'الإصدار 365'); }
  function productMarkup(cls) {
    return PRODUCT.show && PRODUCT.logo ? themedLogo(PRODUCT, cls, PRODUCT.name || '') : '';
  }

  var db = { sessions: [], students: [], attendance: [], rosters: [], groups: {}, doctor: '', me: null, ready: false };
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
  /* A lecture's code is its title, and it carries the logo's own two colours:
     the letter part in the turquoise of the mark, the number in its pink.
     Split at the digits so "L12" reads as L + 12 and never as one flat label. */
  function codeHtml(code) {
    var raw = String(code == null ? '' : code);
    var m = /^(\D*?)(\d+)(\D*)$/.exec(raw);
    if (!m) return '<span class="lc-l">' + datum(raw) + '</span>';
    return (m[1] ? '<span class="lc-l">' + esc(m[1]) + '</span>' : '') +
      '<span class="lc-n">' + esc(m[2]) + '</span>' +
      (m[3] ? '<span class="lc-l">' + esc(m[3]) + '</span>' : '');
  }
  function ui(en, ar) { return I18N.lang() === 'ar' ? ar : en; }
  /* Arabic counts: 1 محاضرة, 2 محاضرتين, 3-10 محاضرات, 11+ محاضرة. */
  function nLectures(n) {
    if (I18N.lang() !== 'ar') return n + (n === 1 ? ' lecture' : ' lectures');
    if (n === 1) return 'محاضرة واحدة';
    if (n === 2) return 'محاضرتين';
    if (n >= 3 && n <= 10) return n + ' محاضرات';
    return n + ' محاضرة';
  }
  function datum(v) { return '<bdi data-noi18n>' + esc(v) + '</bdi>'; }
  function clockLabel(hm) { return '<bdi class="clock-label" dir="ltr">' + esc(fmtHM(hm)) + '</bdi>'; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function todayISO(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function nowHM(d) { d = d || new Date(); return pad(d.getHours()) + ':' + pad(d.getMinutes()); }
  /* One clock for the whole app: twelve hours, seconds on the end, and the
     Arabic marker in Arabic. What is stored keeps its own shape (a lecture's
     start is "16:14", a registration window carries a full ISO stamp), so this
     only decides how a time is written, never what is kept. */
  function fmtClock(v) {
    if (!v) return '';
    var str = String(v).trim();
    var h, m, sec;
    if (str.indexOf('T') > 0 || /^\d{4}-\d{2}-\d{2}/.test(str)) {
      var d = new Date(str);
      if (isNaN(d.getTime())) return '';
      h = d.getHours(); m = d.getMinutes(); sec = d.getSeconds();
    } else {
      var q = str.split(':');
      h = parseInt(q[0], 10); m = parseInt(q[1] || '0', 10); sec = parseInt(q[2] || '0', 10);
      if (isNaN(h)) return '';
      if (isNaN(m)) m = 0;
      if (isNaN(sec)) sec = 0;
    }
    var ap = I18N.lang() === 'ar' ? (h >= 12 ? '\u0645' : '\u0635') : (h >= 12 ? 'PM' : 'AM');
    var hh = h % 12; if (hh === 0) hh = 12;
    return hh + ':' + pad(m) + ':' + pad(sec) + ' ' + ap;
  }
  function fmtHM(hm) { return fmtClock(hm); }
  /* A time cell in a spreadsheet is written the way the screen writes it. A
     value that is already written that way is left alone, so re-exporting an
     imported file never turns 4:19 PM into 4:19 AM. */
  function clockCell(v) {
    var s = String(v == null ? '' : v).trim();
    if (!s) return '';
    if (/[AP]M|\u0645|\u0635/.test(s)) return s;
    return fmtClock(s) || s;
  }

  var DAYS = ['SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY'];
  var MONTHS = ['JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE', 'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER'];
  var MSHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  function fmtDateLong(iso) {
    var d = iso ? new Date(iso + 'T00:00:00') : new Date();
    return I18N.t(DAYS[d.getDay()] + ', ' + d.getDate() + ' ' + MONTHS[d.getMonth()]);
  }
  function fmtDateShort(iso) {
    if (!iso) return '';
    var d = new Date(iso + 'T00:00:00');
    var arabicMonths = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
    return d.getDate() + ' ' + (I18N.lang() === 'ar' ? arabicMonths : MSHORT)[d.getMonth()];
  }
  function initials(name) {
    var p = String(name || '').trim().split(/\s+/);
    var a = (p[0] || '')[0] || '', b = (p[1] || '')[0] || '';
    /* A thin space between the two letters, so Arabic initials never join into
       one shape that reads as a different letter. */
    return b ? a + '\u2009' + b : a;
  }
  function toast(msg, kind) {
    toastEl.textContent = I18N.t(msg);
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

  /* The same line, with one action in it, for the few seconds after something
     that can be taken back. Undo is a real button, not a hint. */
  function toastAction(msg, label, fn) {
    clearTimeout(toastTimer);
    toastEl.className = 'toast ok action';
    toastEl.hidden = false;
    toastEl.innerHTML = '<span>' + esc(msg) + '</span>' +
      '<button type="button" class="tundo">' + esc(label) + '</button>';
    var anchor = app.querySelector('.checkin, .export, .end');
    if (anchor) {
      var r = anchor.getBoundingClientRect();
      toastEl.style.bottom = Math.round(window.innerHeight - r.top + 18) + 'px';
    } else {
      toastEl.style.bottom = '';
    }
    var b = toastEl.querySelector('.tundo');
    if (b) b.addEventListener('click', function () {
      clearTimeout(toastTimer);
      toastEl.hidden = true;
      toastEl.innerHTML = '';
      fn();
    });
    toastTimer = setTimeout(function () { toastEl.hidden = true; toastEl.innerHTML = ''; }, 9000);
  }

  /* ---------------- data layer ----------------
     Everything lives on this device. The app answers one internal contract,
     flow('read' | 'create' | 'update', payload), so another store could be
     dropped in later; this build has no other store and no network code. */
  var LS_DB = 'att.db.v1.' + PROFILE_ID;
  var LS_IMPORTS = 'att.imports.v1.' + PROFILE_ID;
  var LS_DOCTOR = 'att.doctor.' + PROFILE_ID;
  var LS_ME = 'att.me.v1.' + PROFILE_ID;
  var LS_SET = 'att.settings.v1.' + PROFILE_ID;
  var LS_GROUPS = 'att.groups.v1.' + PROFILE_ID;
  var LS_MSG = 'att.messages.v1.' + PROFILE_ID;
  var LS_ROSTERS = 'att.rosters.v1.' + PROFILE_ID;
  var LS_LASTROSTER = 'att.lastroster.v1.' + PROFILE_ID;

  /* A copy that ran before profiles existed keeps its records: the old
     unkeyed store becomes the default university's store, once. */
  function migrateLegacy() {
    if (PROFILE_ID !== DEFAULT_PROFILE) return;
    [['att.db.v1', LS_DB], ['att.imports.v1', LS_IMPORTS], ['att.doctor', LS_DOCTOR]].forEach(function (p) {
      try {
        var old = localStorage.getItem(p[0]);
        if (old !== null && localStorage.getItem(p[1]) === null) localStorage.setItem(p[1], old);
      } catch (e) { }
    });
  }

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
      db.groups = lsGet(LS_GROUPS, {});
      db.messages = lsGet(LS_MSG, []);
      db.rosters = lsGet(LS_ROSTERS, []);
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
  /* ---- rosters: who is expected in a lecture ----
     The students stay one registry on the device. A roster ties a subject, a
     year and a group to one doctor and to the students in it. A lecture that
     starts from a roster freezes that roster's student IDs on the lecture, so
     a student who moves group later cannot rewrite an old lecture's numbers. */
  function rostersAll() { return db.rosters || []; }
  function rostersSave() { lsSet(LS_ROSTERS, rostersAll()); }
  function rosterById(id) {
    var a = rostersAll();
    for (var i = 0; i < a.length; i++) if (String(a[i].id) === String(id)) return a[i];
    return null;
  }
  function nextRosterId() {
    var n = 1;
    rostersAll().forEach(function (r) {
      var m = /^R(\d+)$/.exec(String(r.id || ''));
      if (m) n = Math.max(n, parseInt(m[1], 10) + 1);
    });
    return 'R' + n;
  }
  function rostersMine() {
    if (canReport()) return rostersAll();
    var id = (db.me && db.me.id) || '';
    if (!id) return [];
    return rostersAll().filter(function (r) { return String(r.doctorId) === String(id); });
  }
  /* A lecture started from a roster carries its own expected list. A lecture
     started without one expects every student on the device, which is what
     every lecture did before rosters existed. */
  /* A cancelled lecture leaves the denominator completely, and a lecture the
     doctor ended counts even when nobody checked in: zero present is a real
     result, not a missing record. The flag is device-local because the sheet
     has no column for it, and it is keyed by the session Id. */
  var LS_CANCEL = 'att.cancelled.v1.' + PROFILE_ID;
  function cancelledMap() { return lsGet(LS_CANCEL, {}); }
  /* A cancellation is a record, not a flag: it carries who cancelled the
     lecture, when, in what role, and why, because the report has to answer
     that question to an accreditation reviewer. v78 wrote a bare 1, and those
     older entries still read as cancelled, with no audit behind them. */
  function cancelRecord(s) {
    var r = s ? cancelledMap()[String(s.Id)] : null;
    if (!r) return null;
    if (r === 1) return { at: 0, by: '', byName: '', role: '', reason: '' };
    return r;
  }
  function isCancelled(s) { return !!cancelRecord(s); }
  function cancelLecture(s, reason) {
    var m = cancelledMap();
    m[String(s.Id)] = {
      at: Date.now(),
      by: String((db.me && db.me.id) || ''),
      byName: String((db.me && db.me.name) || ''),
      role: roleOf(),
      reason: String(reason || '').trim()
    };
    lsSet(LS_CANCEL, m);
    auditAdd({ action: 'cancel', session: s.Id, sessionLabel: s.field_1,
      before: ui('held', 'اتقدّمت'), after: ui('cancelled', 'ملغاة') + (reason ? ' \u00b7 ' + String(reason).trim() : '') });
  }
  /* Undo is exact: a cancellation never deletes a check-in, it takes the whole
     lecture out of the sums. Restoring the lecture restores its absences with
     it, because they were never removed in the first place. */
  function restoreLecture(s) {
    var m = cancelledMap();
    delete m[String(s.Id)];
    lsSet(LS_CANCEL, m);
    auditAdd({ action: 'restore', session: s.Id, sessionLabel: s.field_1,
      before: ui('cancelled', 'ملغاة'), after: ui('held', 'اتقدّمت') });
  }

  /* ---------------- cancel requests ----------------
     A doctor no longer cancels a lecture on his own: he asks, and the Admin
     decides. The request is a row in the book (tab Cancellations), so it
     reaches the Admin on another phone. Until the Admin approves it the lecture
     stays in every sum; the approval is what takes it out, exactly the way the
     old immediate cancel did. */
  var LS_CANCELREQ = 'att.cancelreq.v1.' + PROFILE_ID;
  function cancelReqMap() { return lsGet(LS_CANCELREQ, {}); }
  function cancelReqGet(key) { return cancelReqMap()[String(key || '')] || null; }
  function cancelReqSet(key, rec) {
    var m = cancelReqMap();
    if (rec) m[String(key)] = rec; else delete m[String(key)];
    lsSet(LS_CANCELREQ, m);
  }
  function cancelPendingList() {
    var m = cancelReqMap();
    return Object.keys(m).map(function (k) { return m[k]; })
      .filter(function (r) { return r && r.status === 'pending'; })
      .sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
  }
  function cancelReqQueued() {
    var m = cancelReqMap();
    return Object.keys(m).filter(function (k) { return m[k] && m[k].queued; }).length;
  }
  /* What the sheet says is the truth; the local copy is only a mirror of it. */
  function mergeCancelRequests(rows) {
    if (!Array.isArray(rows) || !rows.length) return 0;
    var map = cancelReqMap(), changed = 0;
    rows.forEach(function (r) {
      var key = String((r && r.key) || '');
      if (!key) return;
      var prev = map[key];
      map[key] = {
        key: key, status: String(r.status || 'pending').toLowerCase(), reason: r.reason || '',
        at: r.at || '', by: r.by || '', decidedBy: r.decidedBy || '', decidedAt: r.decidedAt || '',
        note: r.note || '', lecture: r.lecture || '', date: r.date || '',
        doctorId: r.doctorId || '', doctor: r.doctor || '', queued: false
      };
      changed++;
      /* An approval is the decision: from here the lecture leaves the sums. */
      if (map[key].status === 'approved' && (!prev || prev.status !== 'approved')) {
        var lec = sessionById(key);
        if (lec && !isCancelled(lec)) cancelLecture(lec, map[key].reason || '');
      }
    });
    lsSet(LS_CANCELREQ, map);
    return changed;
  }
  function cloudPullCancels() {
    var u = cloudUrl();
    if (!u || !db.me) return Promise.resolve();
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=cancellations&id=' + encodeURIComponent(db.me.id), { method: 'GET' })
      .then(looseJson).then(function (j) {
        if (!j || !j.ok) return;
        var n = mergeCancelRequests(j.requests || []);
        if (n && route.name === 'home') renderHome();
        if (n && route.name === 'cancels') renderCancelRequests();
      }).catch(function () { });
  }
  var cancelPullAt = 0;
  function cancelPullThrottled() {
    var now = Date.now();
    if (now - cancelPullAt < 45000) return;
    cancelPullAt = now;
    setTimeout(function () { flushCancelQueue(); cloudPullCancels(); }, 320);
  }
  function pushCancelRequest(rec, after) {
    var u = cloudUrl();
    if (!u) { if (after) after(); return Promise.resolve(); }
    var join = u.indexOf('?') < 0 ? '?' : '&';
    var body = { sessionKey: rec.key, lecture: rec.lecture, date: rec.date, doctorId: rec.doctorId, reason: rec.reason };
    return cloudFetch(u + join + 'action=cancelrequest&id=' + encodeURIComponent(rec.doctorId) +
      '&data=' + encodeURIComponent(JSON.stringify(body)), { method: 'GET' })
      .then(looseJson).then(function (j) {
        if (j && j.ok) {
          rec.queued = false;
          if (j.request && j.request.at) rec.at = j.request.at;
          cancelReqSet(rec.key, rec);
        }
      }).catch(function () { });
  }
  function flushCancelQueue() {
    if (!cloudOn()) return;
    var m = cancelReqMap();
    Object.keys(m).forEach(function (k) {
      if (m[k] && m[k].queued) pushCancelRequest(m[k], null);
    });
  }
  function sendCancelRequest(s, reason, after) {
    var key = String(s.Id);
    var rec = {
      key: key, status: 'pending', reason: String(reason || '').trim(),
      at: new Date().toISOString(), by: String((db.me && db.me.name) || ''),
      lecture: sessionName(s), date: String(s.field_2 || ''),
      doctorId: String((db.me && db.me.id) || ''), doctor: String((db.me && db.me.name) || ''),
      decidedBy: '', decidedAt: '', note: '', queued: true
    };
    cancelReqSet(key, rec);
    auditAdd({ action: 'cancel_request', session: s.Id, sessionLabel: s.field_1,
      after: ui('requested', 'طلب إلغاء') + (rec.reason ? ' \u00b7 ' + rec.reason : '') });
    pushCancelRequest(rec, after);
    return rec;
  }
  function decideCancel(key, decision, note, after) {
    var rec = cancelReqGet(key);
    if (!rec) return Promise.resolve(false);
    var u = cloudUrl();
    if (!u) {
      toast(ui('Approving needs the sheet: connect Google Sheets first.',
        'الموافقة محتاجة الشيت: وصّل جوجل شيت الأول.'), 'err');
      return Promise.resolve(false);
    }
    var join = u.indexOf('?') < 0 ? '?' : '&';
    var body = { sessionKey: String(key), decision: decision, note: String(note || '') };
    return cloudFetch(u + join + 'action=canceldecide&id=' + encodeURIComponent(String((db.me && db.me.id) || '')) +
      '&data=' + encodeURIComponent(JSON.stringify(body)), { method: 'GET' })
      .then(looseJson).then(function (j) {
        if (!j || !j.ok) {
          toast((j && j.error) || ui('The sheet refused the decision', 'الشيت رفض القرار'), 'err');
          return false;
        }
        mergeCancelRequests([j.request]);
        auditAdd({ action: decision === 'approve' ? 'cancel_approve' : 'cancel_reject',
          session: key, sessionLabel: rec.lecture || '',
          after: (decision === 'approve' ? ui('approved', 'اتوافق عليه') : ui('rejected', 'اترفض')) + (note ? ' \u00b7 ' + note : '') });
        if (after) after();
        return true;
      }).catch(function () {
        toast(ui('No connection to the sheet', 'مفيش اتصال بالشيت'), 'err');
        return false;
      });
  }
  /* Only the doctor the lecture belongs to, and an Admin. The owner is the
     DoctorId the lecture was written with; a lecture from before that column
     existed falls back to the name on it. Hiding the control is not the guard:
     every handler checks again before it writes anything. */
  function canCancelLecture(s) {
    if (!s || !db.me) return false;
    var myId = String(db.me.id || '').trim().toLowerCase();
    if (myId && isAdmin()) return true;
    var owner = String(s.DoctorId || '').trim().toLowerCase();
    if (owner) return !!(myId && owner === myId);
    var mine = String(db.me.name || '').trim().toLowerCase();
    var theirs = String(s.DoctorName || '').trim().toLowerCase();
    return !!(mine && theirs && mine === theirs);
  }
  function cancelAuditText(s) {
    var r = cancelRecord(s);
    if (!r) return '';
    var who = r.byName || r.by || ui('Unknown doctor', 'دكتور غير معروف');
    var when = r.at ? fmtWhen(r.at) : '';
    var why = r.reason || ui('No reason recorded', 'مفيش سبب مسجّل');
    return ui('Cancelled by ', 'اتلغت بواسطة ') + who + (when ? ' \u00b7 ' + when : '') + ' \u00b7 ' + why;
  }
  function expectedIds(s) {
    var ids;
    if (s && s.rosterId) {
      var roster = rosterById(s.rosterId);
      ids = Array.isArray(s.expected) ? s.expected : (roster && roster.ids) || [];
    } else {
      ids = (db.students || []).map(function (st) { return st.field_1; });
    }
    return Array.from(new Set(ids.map(function (id) { return String(id == null ? '' : id).trim(); }).filter(Boolean)));
  }
  /* ---------------- levels and absence ----------------
     A student's level (الفرقة / السنة) comes from the sheet when the sheet has
     one, from the roster they were imported on, or from the doctor editing it
     on the Students screen. An empty level is a real answer, not a fault:
     those students are shown as unassigned and are their own row in every
     count, so nothing breaks when a level has not been filled in yet. */
  function studentLevel(st) { return String((st && st.level) || '').trim(); }
  function levelLabel(v) { return v ? v : ui('Unassigned', 'غير محدّد'); }
  /* Every level this class knows about: the ones students carry, the ones the
     rosters are set to, and any the sheet names outright. The filter offers all
     of them, so a level with no student yet is still there to filter by. */
  function levelList() {
    var seen = {}, out = [];
    function add(v) {
      v = String(v == null ? '' : v).trim();
      if (v && !seen[v]) { seen[v] = 1; out.push(v); }
    }
    (db.students || []).forEach(function (st) { add(studentLevel(st)); });
    (db.rosters || []).forEach(function (r) { add(r.year); add(r.level); });
    (db.levels || []).forEach(add);
    if (db.meta && Array.isArray(db.meta.levels)) db.meta.levels.forEach(add);
    return out.sort(function (a, b) {
      var na = parseFloat(a), nb = parseFloat(b);
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return String(a).localeCompare(String(b));
    });
  }

  /* A lecture counts as held when it was not cancelled and something was
     actually recorded for it: at least one check-in, or an end time. A lecture
     that was started and abandoned is "never recorded", and it stays out of
     every denominator, exactly as the report says on its own face. */
  function sessionHeld(s) {
    if (!s || isCancelled(s)) return false;
    if (String(s.field_4 || '').trim()) return true;
    return attendanceFor(s.Id).length > 0;
  }
  function sessionCourse(s) {
    var r = (s && s.rosterId) ? rosterById(s.rosterId) : null;
    /* The course picked from the institution's list wins: it is the one the
       lecture says it belongs to, and the roster's subject is only a fallback
       for a lecture started before there was a list. */
    return String((s && s.courseName) || (s && s.subject) || (r && r.subject) || '').trim();
  }
  /* What one student actually missed: only the held lectures they were expected
     in, so a lecture for another cohort never counts against them. */
  function absenceFor(studentId) {
    var id = String(studentId || '').trim();
    var held = 0, missed = 0;
    sessionsInScope().forEach(function (s) {
      if (!sessionHeld(s)) return;
      if (expectedIds(s).indexOf(id) < 0) return;
      held++;
      var there = attendanceFor(s.Id).some(function (a) { return String(a.field_1 || '').trim() === id; });
      if (!there) missed++;
    });
    return { held: held, missed: missed, rate: held ? missed / held : 0 };
  }
  /* ---------------- absence by activity type ----------------
     The university sets a different limit for each kind of session, and the
     warning is raised when the student REACHES the percentage, not when they
     pass it. Lectures and sections share one equation because they share one
     75% rule; lab and practical each have their own 80% rule. */
  var ABS_SCALES = {
    lecture: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 25, tone: 'red', n: 3 }],
    lab: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 20, tone: 'red', n: 3 }],
    practical: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 20, tone: 'red', n: 3 }]
  };
  /* The line where the university denies the student, which is the last step of
     each scale and is printed on the report even where a scale has no colour of
     its own for it. */
  var ABS_DENY = { lecture: 25, lab: 20, practical: 20 };
  function scaleOf(kind) { return ABS_SCALES[kind] || ABS_SCALES.lecture; }
  function kindLabel(kind) {
    if (kind === 'lecture') return ui('Lectures and sections', 'المحاضرات والسكاشن');
    if (kind === 'lab') return ui('Lab', 'المعمل');
    if (kind === 'practical') return ui('Practical', 'العملي');
    return kind;
  }
  function warningAt(rate, kind) {
    var pct = rate * 100, out = null;
    scaleOf(kind).forEach(function (st) { if (pct + 1e-9 >= st.at) out = st; });
    return out;
  }
  /* The short form of the standing, for the printed table cell. */
  function standing(kind, rate, ar) {
    var deny = ABS_DENY[kind], pct = rate * 100, pass = 100 - deny;
    if (pct > deny + 1e-9) return ar ? 'فوق الحد: محروم' : 'above the limit: denied';
    if (pct >= deny - 1e-9) return ar ? 'على الحد: جوّه القاعدة ومش محروم' : 'at the limit: inside the rule, not denied';
    return '';
  }
  /* The rule in words only, for the printed report: the report names the level a
     student has reached and leaves every figure to the app, so no threshold
     percentage is printed anywhere on the page. */
  function rulesSentence(ar) {
    return ar
      ? 'كل نوع نشاط له حد من الجامعة: الطالب اللي غيابه يعدّي الحد بيتحرم، واللي على الحد بالظبط لسه جوّه القاعدة. التقرير ده بيقول الطالب وصل لأنّي مستوى، والأرقام في التطبيق.'
      : 'Each kind of session has its own limit set by the university: a student whose absence passes that limit is denied, and a student sitting exactly on the limit is still inside the rule. This report names the level a student has reached and leaves the figures to the app.';
  }
  /* The printed report names the warning in words and nothing else: no
     percentage and no threshold. */
  function docWarnName(n) {
    return [ui('First warning', 'إنذار أول'), ui('Second warning', 'إنذار ثاني'), ui('Warning', 'تحذير')][n - 1] || '';
  }
  /* What kind of session this is. New lectures record it; a lecture from before
     that is read from the label the start dialog wrote ("Lab 2", "العملي الرابع"). */
  function activityKind(s) {
    var t = String((s && s.type) || '').toLowerCase();
    if (t === 'lecture' || t === 'section' || t === 'lab' || t === 'practical') return t;
    var l = String((s && s.field_1) || '');
    if (/معمل|^lab\b/i.test(l)) return 'lab';
    if (/عملي|^practical\b/i.test(l)) return 'practical';
    if (/سيكشن|^section\b/i.test(l)) return 'section';
    return 'lecture';
  }
  /* "Day 4" / «اليوم الرابع», for the per-day practical table. */
  function dayLabel(s) {
    var d = sessionNo(s);
    if (!d) return ui('Practical', 'عملي');
    return I18N.lang() === 'ar' ? 'اليوم ' + (ORD_M[d - 1] || d) : 'Day ' + d;
  }
  /* The session's own name, built from its type and its number, never from the
     raw stored name. A session recorded before the type was a field still has
     an English name like "Practical 2" or an Arabic one like "العملي الرابع";
     the type is read the same way and the label is written in the language on
     screen, so the Arabic interface never shows an English name. */
  function sessionNo(s) {
    var stored = parseInt((s && s.day), 10);
    if (stored > 0) return stored;
    var l = String((s && s.field_1) || '');
    var m = /(\d+)/.exec(l);
    if (m) return parseInt(m[1], 10);
    var last = l.trim().split(/\s+/).pop();
    var i = (typeof ORD_M !== 'undefined' ? ORD_M : []).indexOf(last);
    if (i >= 0) return i + 1;
    var j = (typeof ORD_F !== 'undefined' ? ORD_F : []).indexOf(last);
    if (j >= 0) return j + 1;
    return 0;
  }
  function sessionName(s) {
    /* A build without numbered lecture types has no number to show: the
       doctor typed the name himself, so that name is the title. The number
       rule below belongs to a faculty that teaches in numbered lectures. */
    if (!LECTURE_TYPES_ON) {
      var typed = String((s && s.field_1) || '').trim();
      if (typed) return typed;
      return I18N.lang() === 'ar' ? 'محاضرة' : 'Lecture';
    }
    var kind = activityKind(s), n = sessionNo(s);
    var base;
    if (kind === 'practical') base = dayName(n);
    else {
      var ty = (typeof typeById === 'function' ? typeById(kind) : null) || { ar: 'محاضرة', en: 'Lecture' };
      var noun = I18N.lang() === 'ar' ? ty.ar : ty.en;
      base = n ? noun + ' ' + n : noun;
    }
    /* The course the lecture belongs to, when the record carries one: the same
       line the doctor saw when he started it. */
    var cn = String((s && s.courseName) || '').trim();
    return cn ? (cn + ' \u00b7 ' + base) : base;
  }
  /* One fraction for a set of activity kinds. The denominator is the plan: how
     many lectures the course is meant to hold, from the institution's own
     Courses list, so a student is measured against the term and not against
     however many lectures happened to be recorded. A course whose Lectures cell
     is empty keeps the older rule and divides by what was recorded, and a
     lecture that was never recorded is not an absence either way. The numerator
     stays the sessions the student was expected in and missed. */
  function absenceOfKinds(studentId, kinds, course) {
    var id = String(studentId || '').trim();
    var held = 0, missed = 0, heldByKind = {};
    sessionsInScope().forEach(function (s) {
      if (!sessionHeld(s)) return;
      var kind = activityKind(s);
      if (kinds.indexOf(kind) < 0) return;
      if (course && (sessionCourse(s) || ui('No course', 'بدون كورس')) !== course) return;
      if (expectedIds(s).indexOf(id) < 0) return;
      held++;
      heldByKind[kind] = (heldByKind[kind] || 0) + 1;
      var there = attendanceFor(s.Id).some(function (a) { return String(a.field_1 || '').trim() === id; });
      if (!there) missed++;
    });
    /* The plan covers lectures. Sections, labs and practicals keep the plan the
       app has always used for them until the sheet counts them too. */
    var denom = 0, fromPlan = false;
    kinds.forEach(function (k) {
      var p = (k === 'lecture') ? courseLectures(course) : null;
      if (p != null) { denom += p; fromPlan = true; }
      else denom += (heldByKind[k] || 0);
    });
    return { held: held, missed: missed, planned: denom, fromPlan: fromPlan,
      rate: denom ? missed / denom : 0 };
  }
  /* Lectures and sections are one scale; lab and practical each their own. */
  function absenceKinds() { return { lecture: ['lecture', 'section'], lab: ['lab'], practical: ['practical'] }; }
  function presentCount(rows, expected) {
    var roster = new Set(expected), checked = new Set();
    rows.forEach(function (a) {
      var id = String(a.field_1 || '').trim();
      if (roster.has(id)) checked.add(id);
    });
    return checked.size;
  }
  function studentById(id) {
    var want = String(id || '').trim();
    for (var i = 0; i < db.students.length; i++) if (String(db.students[i].field_1).trim() === want) return db.students[i];
    return null;
  }
  function sessionsOfRoster(id) {
    return db.sessions.filter(function (s) { return String(s.rosterId || '') === String(id); });
  }

  function todaySessions() {
    var t = todayISO();
    return sessionsInScope().filter(function (s) { return s.field_2 === t; });
  }
  function isEnded(s) { return !!(s.field_4 && String(s.field_4).trim()); }

  /* ---------------- cloud sync: Google Sheets web app ----------------
     Optional, and off until a link is saved. With no link, flow() above is
     still the only store and nothing leaves the device. With a link, the
     students list is pulled when the app opens and every check-in is posted
     to the sheet. A check-in that cannot be sent stays in a queue on this
     device and is retried until the sheet acknowledges it, so nothing is
     lost and nothing is written twice: the sheet keeps one row per student
     per lecture. */
  var LS_CLOUD = 'att.cloud.v1.' + PROFILE_ID;
  var LS_QUEUE = 'att.queue.v1.' + PROFILE_ID;
  var CLOUD_TIMEOUT = 12000;

  /* The sheet this institution talks to: the profile's own when it has one, the
     build's otherwise. Two institutions on one phone never share a sheet. */
  function sheetExec() {
    return String((PROFILE.cloud && PROFILE.cloud.exec) || (BRAND.cloud && BRAND.cloud.exec) || '').trim();
  }
  function sheetKeySeed() {
    return String((PROFILE.cloud && PROFILE.cloud.key) || (BRAND.cloud && BRAND.cloud.key) || '').trim();
  }

  var cloud = {
    cfg: lsGet(LS_CLOUD, {
      url: sheetExec(),
      key: '', connected: false, lastSync: 0, lastError: '', keyError: false, students: 0
    }),
    sending: false,
    retryTimer: null,
    retryDelay: 0,
    staleShown: false
  };

  function cloudSave() { lsSet(LS_CLOUD, cloud.cfg); }
  /* A deployment handed to a whole faculty can carry its App Key in the config,
     so a fresh install starts with the key already in place. A key typed on the
     device always wins, and nothing counts as connected until the sheet
     answers: this only fills the field on the connect screen. */
  if (sheetKeySeed() && !cloud.cfg.key) {
    cloud.cfg.key = sheetKeySeed();
    cloudSave();
  }
  function cloudUrl() { return String(cloud.cfg.url || '').trim(); }
  function cloudKeyVal() { return String(cloud.cfg.key || '').trim(); }
  function cloudOn() { return !!(cloud.cfg.connected && cloudUrl()); }
  /* The App Key rides on every request, GET or POST, so one place adds it. */
  function withKey(url) {
    var k = cloudKeyVal();
    if (!k) return url;
    var join = url.indexOf('?') < 0 ? '?' : '&';
    return url + join + 'key=' + encodeURIComponent(k);
  }
  /* A refusal from the sheet about the key is worth showing on any screen, so
     every answer passes through here. */
  function noteKeyAnswer(j) {
    if (!j || typeof j !== 'object') return;
    if (j.code === 'BAD_KEY' && !cloud.cfg.keyError) { cloud.cfg.keyError = true; cloudSave(); }
    else if (j.ok === true && cloud.cfg.keyError) { cloud.cfg.keyError = false; cloudSave(); }
  }
  function queueList() { return lsGet(LS_QUEUE, []); }
  function queueSet(list) { lsSet(LS_QUEUE, list); }
  function queueCount() { return queueList().length; }
  function cloudKey(rec) { return [rec.date, rec.lecture, rec.studentId].join('|'); }

  function cloudStatusLine() {
    if (!cloudOn()) return 'Google Sheets \u00b7 not connected';
    var q = queueCount();
    return 'Google Sheets \u00b7 connected' + (q ? ' \u00b7 ' + q + ' waiting' : '');
  }

  function fmtWhen(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return fmtDateShort(todayISO(d)) + ' \u00b7 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function cloudNote() {
    var n = queueCount();
    if (!n) return '';
    var why = cloud.cfg.lastError ? ' \u00b7 ' + esc(cloud.cfg.lastError) : '';
    return '<button class="syncnote" id="syncNote" type="button">' +
      n + ' check-in' + (n === 1 ? '' : 's') + ' waiting to sync' + why + ' \u00b7 Tap to retry</button>';
  }
  /* Connected, but the sheet has not answered since. The device keeps working;
     the warning stays on Home until an answer actually comes back, so a doctor
     never believes a lecture reached a sheet that is refusing every call. */
  function cloudStale() { return !!(cloudOn() && cloud.cfg.lastError); }
  function cloudStaleNote() {
    cloud.staleShown = cloudStale();
    if (!cloudStale()) return '';
    return '<p class="cloudstale">' +
      esc('The sheet is not answering. Check-ins stay on this phone and go up when it does.') + '</p>';
  }

  /* A doctor should never have to leave Home to find out the sheet stopped
     answering, so the line is redrawn the moment its state changes. */
  function cloudStaleSync() {
    var now = cloudStale();
    if (now === cloud.staleShown) return;
    cloud.staleShown = now;
    if (route.name === 'home') go({ name: 'home' });
  }

  function cloudBindNote() {
    var el = document.getElementById('syncNote');
    if (el) el.addEventListener('click', function () { cloudFlush(); toast('Trying to sync\u2026'); });
  }
  function cloudRefreshNote() {
    var el = document.getElementById('syncNote');
    if (!el) return;
    var n = queueCount();
    if (!n) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    el.textContent = n + ' check-in' + (n === 1 ? '' : 's') + ' waiting to sync' +
      (cloud.cfg.lastError ? ' \u00b7 ' + cloud.cfg.lastError : '') + ' \u00b7 Tap to retry';
  }

  /* One request helper for both directions. Apps Script answers a POST with a
     redirect to googleusercontent; fetch follows it and reads the JSON. */
  function cloudFetch(url, opts) {
    url = withKey(url);
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) { try { ctl.abort(); } catch (e) { } } }, CLOUD_TIMEOUT);
    opts = opts || {};
    if (ctl) opts.signal = ctl.signal;
    opts.cache = 'no-store';
    return fetch(url, opts).then(function (r) {
      clearTimeout(timer);
      return r.text().then(function (t) { return { ok: r.ok, status: r.status, text: t }; });
    }, function (e) {
      clearTimeout(timer);
      throw new Error(e && e.name === 'AbortError' ? 'The sheet took too long to answer' : 'No connection to the sheet');
    });
  }

  /* A Web App on Apps Script always answers 200, but a server that does set a
     status still sends the JSON, so the body is read first either way. */
  function parseSheetJson(res) {
    var t = String(res.text || '').replace(/^\)\]\}'\s*/, '').trim();
    var j = null;
    try { j = JSON.parse(t); } catch (e) { j = null; }
    if (j && typeof j === 'object') { noteKeyAnswer(j); return j; }
    if (!res.ok) throw new Error('The sheet did not answer properly');
    throw new Error('The link did not answer with sheet data. Check it is the Web App link and that access is set to anyone.');
  }

  function cloudJson(res) {
    var j = parseSheetJson(res);
    if (j.ok === false) throw new Error(j.error || 'The sheet refused the request');
    /* It answered: whatever was wrong before is over, and the warning goes. */
    if (cloud.cfg.lastError) {
      cloud.cfg.lastError = '';
      cloudSave();
      cloudStaleSync();
    }
    return j;
  }


  /* The trial answers the app's own questions itself. The hall is open on the
     demo lecture, and every count comes from the check-ins this device holds:
     no request is made, and no address is called. */
  function demoAnswer(action, extra) {
    var live = liveSessions()[0] || null;
    var rows = live ? attendanceFor(live.Id) : [];
    var here = {};
    rows.forEach(function (a) { here[String(a.field_1 || '').trim()] = 1; });
    var ids = live ? expectedIds(live) : [];
    var win = live ? {
      key: String(live.Id), course: String(live.field_1 || ''), open: true,
      opensAt: live.field_2 + 'T' + (live.field_3 || '00:00') + ':00',
      closesAt: live.field_2 + 'T23:59:00',
      date: live.field_2, hall: true, lat: 30.0, lng: 31.0, radius: 100
    } : null;
    if (action === 'student_open') return Promise.resolve({ ok: true, windows: win ? [win] : [] });
    if (action === 'regstate') return Promise.resolve({ ok: true, window: win });
    if (action === 'attendance') {
      var dm = /date=([0-9-]+)/.exec(String(extra || ''));
      return Promise.resolve({ ok: true, rows: dayRepLocalRows(dm ? dm[1] : todayISO()) });
    }
    if (action === 'lecturestate') {
      var students = ids.map(function (id) {
        var st = null;
        for (var i = 0; i < (db.students || []).length; i++) {
          if (String(db.students[i].field_1) === String(id)) { st = db.students[i]; break; }
        }
        return { id: id, name: (st && st.Title) || id, state: here[id] ? 'confirmed' : 'not-confirmed' };
      });
      return Promise.resolve({
        ok: true,
        counts: {
          registered: rows.length, confirmed: rows.length, notConfirmed: 0, refused: 0,
          review: 0, present: rows.length, absent: Math.max(ids.length - rows.length, 0),
          total: ids.length
        },
        students: students
      });
    }
    return Promise.resolve({ ok: true });
  }

  /* Every read that is scoped by who is asking carries his Doctor ID. The
     sheet cannot cut a report to a department if it is not told who is reading;
     without it, it refuses the read instead of answering the whole faculty. */
  function whoParam() { return 'id=' + encodeURIComponent((db.me && db.me.id) || ''); }
  function cloudGet(action, extra) {
    if (demoOn()) return demoAnswer(action, extra);
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=' + encodeURIComponent(action) + (extra ? '&' + extra : ''), { method: 'GET' }).then(cloudJson);
  }

  function cloudPost(recs) {
    var u = cloudUrl();
    var body = JSON.stringify({ action: 'checkin', items: recs });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    /* text/plain keeps this a simple request: no preflight, which Apps Script
       cannot answer. If the POST is blocked anyway, the same payload goes
       through as a GET. Either way the sheet dedupes, so a retry is safe. */
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(cloudJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=checkin&data=' + encodeURIComponent(body), { method: 'GET' }).then(cloudJson);
      });
  }

  /* The sheet is the list: it replaces the students on this device. An empty
     answer never wipes them. */
  function cloudPullStudents() {
    return cloudGet('students').then(function (j) {
      var rows = j.students || [];
      var fromSheet = [];
      rows.forEach(function (r, i) {
        var id = String(r && r.id != null ? r.id : '').trim();
        if (!id) return;
        var code = String(r.code == null ? '' : r.code).trim();
        fromSheet.push({
          Id: 800000 + i,
          Title: String(r.name == null ? '' : r.name).trim() || id,
          field_1: id,
          field_2: code,
          QRCode: code,
          group: String(r.group == null ? '' : r.group).trim(),
          level: String((r.level != null ? r.level : (r.year != null ? r.year : (r.Level != null ? r.Level : (r.LevelName != null ? r.LevelName : (r.grade != null ? r.grade : ''))))) || '').trim()
        });
      });
      if (j.groups && typeof j.groups === 'object') { db.groups = j.groups; lsSet(LS_GROUPS, j.groups); }
      if (!fromSheet.length) return 0;
      var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
      d.students = fromSheet;
      lsSet(LS_DB, d);
      db.students = fromSheet;
      cloud.cfg.lastSync = Date.now();
      cloud.cfg.students = fromSheet.length;
      cloud.cfg.lastError = '';
      cloudSave();
      cloudStaleSync();
      return fromSheet.length;
    });
  }

  function cloudQueue(rec) {
    if (!cloudOn()) return;
    /* A row carries the doctor's number and nothing secret: the sheet takes the
       Doctor ID on its own. */
    if (rec) delete rec.pin;
    var key = cloudKey(rec);
    var q = queueList();
    for (var i = 0; i < q.length; i++) if (q[i].key === key) { cloudFlush(); return; }
    q.push({ key: key, rec: rec, tries: 0, ts: Date.now() });
    queueSet(q);
    cloudFlush();
  }

  function cloudFlush() {
    if (!cloudOn() || cloud.sending) return;
    var q = queueList();
    if (!q.length) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { cloudScheduleRetry(); return; }
    cloud.sending = true;
    var batch = q.slice(0, 20);
    var mine = String((db.me && db.me.id) || '').toLowerCase();
    cloudPost(batch.map(function (i) {
      return Object.assign({}, i.rec || {});
    })).then(function (j) {
      /* The sheet answers in the order it was asked, and normalises the key,
         so an answer is matched by position first and by key second. */
      var done = {};
      var refused = [];
      (j.results || []).forEach(function (r, i) {
        if (!r) return;
        if (r.added || r.duplicate) {
          if (batch[i]) done[batch[i].key] = 1;
          if (r.key) done[r.key] = 1;
          return;
        }
        /* The sheet answered and said no: retrying would say no again, so the
           record leaves the queue and the doctor is told why. */
        if (r.error) {
          refused.push(r.error);
          if (batch[i]) done[batch[i].key] = 1;
          if (r.key) done[r.key] = 1;
        }
      });
      var left = [];
      queueList().forEach(function (item) {
        if (done[item.key]) return;
        item.tries = (item.tries || 0) + 1;
        left.push(item);
      });
      queueSet(left);
      cloud.cfg.lastSync = Date.now();
      cloud.cfg.lastError = refused.length
        ? refused.length + ' check-in' + (refused.length === 1 ? '' : 's') + ' refused by the sheet: ' + refused[0]
        : (left.length ? 'Some check-ins are still waiting' : '');
      cloudSave();
      cloud.sending = false;
      cloud.retryDelay = 0;
      cloudRefreshNote();
      cloudStaleSync();
      if (refused.length) toast(cloud.cfg.lastError, 'err');
      if (left.length) cloudScheduleRetry();
    }).catch(function (e) {
      cloud.sending = false;
      cloud.cfg.lastError = (e && e.message) || 'Could not reach the sheet';
      cloudSave();
      cloudScheduleRetry();
      cloudRefreshNote();
      cloudStaleSync();
    });
  }

  function cloudScheduleRetry() {
    if (cloud.retryTimer) return;
    cloud.retryDelay = cloud.retryDelay ? Math.min(cloud.retryDelay * 2, 300000) : 15000;
    cloud.retryTimer = setTimeout(function () { cloud.retryTimer = null; cloudFlush(); }, cloud.retryDelay);
  }

  /* The sheet may have the switch the other way round from this device: an
     identity typed by hand is valid again as soon as it says OFF. */
  function syncSettingsRoute() {
    if (route.name !== 'signin') return;
    if (db.me && entryRoute().name === 'home') return go({ name: 'home' });
    renderSignIn();
  }

  /* The tab can promote or demote a doctor after they signed in. This only
     updates the name and the admin flag; it never signs anyone out mid-lecture. */
  function cloudDoctorRefresh() {
    if (!cloudOn() || !db.me || !db.me.id) return Promise.resolve();
    return cloudAsk('doctor', 'id=' + encodeURIComponent(db.me.id)).then(function (j) {
      if (!j || !j.ok || !j.doctor) return;
      var known = typeof j.doctor.role === 'string' || typeof j.doctor.admin === 'boolean';
      var legacy = known ? false : !!(db.me && db.me.legacy);
      var role = known ? (j.doctor.role || (j.doctor.admin ? 'Admin' : 'Doctor')) : 'Admin';
      var admin = role === 'Admin';
      var anyAdmin = typeof j.anyAdmin === 'boolean' ? j.anyAdmin : admin;
      var name = String(j.doctor.name || db.me.name || '').trim();
      if (role === roleOf() && anyAdmin === db.me.anyAdmin && legacy === !!db.me.legacy && name === db.me.name) return;
      var next = Object.assign({}, db.me, { name: name || db.me.name, role: role, admin: admin, anyAdmin: anyAdmin, legacy: legacy });
      meSet(next);
      if (route.name === 'sheets') go({ name: 'sheets' });
      else if (route.name === 'home') go({ name: 'home' });
      else if (route.name === 'settings' && !db.me) go({ name: 'sheets' });
    }).catch(function () { });
  }

  function cloudInit() {
    window.addEventListener('online', function () {
      cloudSettings().then(syncSettingsRoute);
      cloud.retryDelay = 0;
      cloudFlush();
      if (!cloudOn()) return;
      cloudPullStudents().then(function (n) {
        if (n && route.name === 'home') go({ name: 'home' });
      }).catch(function () { });
    });
    if (!cloudOn()) return;
    cloudSettings().then(syncSettingsRoute);
    cloudDoctorRefresh();
    cloudPullStudents().then(function (n) {
      if (n && route.name === 'home') go({ name: 'home' });
    }).catch(function (e) {
      cloud.cfg.lastError = (e && e.message) || 'Could not reach the sheet';
      cloudSave();
      cloudStaleSync();
    }).then(function () { cloudFlush(); });
  }

  /* ---------------- doctor identity ----------------
     A doctor signs in once with the Doctor ID from the Doctors tab of the
     connected sheet. The device keeps the name and the ID, so the app opens
     straight on the lectures after that, online or not. With no Doctors tab,
     or with no connection, the doctor can type a name instead and the app
     marks it as not verified. */
  var signin = { view: 'id', busy: false, error: '', note: '', id: '', name: '' };

  /* The one switch that is not stored on the device: it lives in the sheet's
     Settings tab, so every phone follows it. The device keeps the last value
     it read, which is what it uses while it is offline. */
  var appSet = { requireDoctorId: true };
  function appSetLoad() {
    var v = lsGet(LS_SET, null);
    if (v && typeof v.requireDoctorId === 'boolean') appSet.requireDoctorId = v.requireDoctorId;
  }
  function appSetSave() { lsSet(LS_SET, { requireDoctorId: appSet.requireDoctorId, at: Date.now() }); }
  function requireId() { return appSet.requireDoctorId !== false; }

  function cloudSettings() {
    if (!cloudOn()) return Promise.resolve(appSet.requireDoctorId);
    return cloudGet('settings').then(function (j) {
      var v = j && j.settings ? j.settings.requireDoctorId : undefined;
      if (typeof v === 'boolean') { appSet.requireDoctorId = v; appSetSave(); }
      return appSet.requireDoctorId;
    }).catch(function () { return appSet.requireDoctorId; });
  }

  function cloudSetRequire(v) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var who = (db.me && db.me.id) || '';
    var body = JSON.stringify({ action: 'settings', doctorId: who, settings: { requireDoctorId: !!v } });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(cloudJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=settings&id=' + encodeURIComponent(who) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(cloudJson);
      });
  }

  function meGet() {
    var m = lsGet(LS_ME, null);
    if (m && 'pin' in m) { delete m.pin; lsSet(LS_ME, m); }
    return (m && String(m.name || '').trim()) ? m : null;
  }

  /* A build before this one saved the PIN on the device, in the doctor record
     and in every queued check-in. This clears both, once, on the first open of
     this version. Nothing else on the device carries a PIN. */
  function scrubStoredPins() {
    try {
      var me = lsGet(LS_ME, null);
      if (me && 'pin' in me) { delete me.pin; lsSet(LS_ME, me); }
      var q = queueList(), dirty = false;
      q.forEach(function (it) {
        if (it && it.rec && 'pin' in it.rec) { delete it.rec.pin; dirty = true; }
      });
      if (dirty) queueSet(q);
      var ro = lsGet(LS_ROSTERS, []), rd = false;
      (Array.isArray(ro) ? ro : []).forEach(function (r) { if (r && 'pin' in r) { delete r.pin; rd = true; } });
      if (rd) lsSet(LS_ROSTERS, ro);
    } catch (e) { }
  }
  function meSet(m) {
    var save = Object.assign({}, m);
    delete save.pin;
    lsSet(LS_ME, save);
    db.me = save;
    db.doctor = save.name || '';
    try { localStorage.setItem(LS_DOCTOR, db.doctor); } catch (e) { }
  }
  function meClear() {
    try { localStorage.removeItem(LS_ME); localStorage.removeItem(LS_DOCTOR); } catch (e) { }
    db.me = null;
    db.doctor = '';
    team = { loaded: false, loading: false, list: [], error: '', edit: '', busy: false };
  }
  function meVerified() { return !!(db.me && db.me.verified && db.me.id); }
  /* Admin | Supervisor | Doctor, as the sheet says. */
  /* ---------------- live now ----------------
     Nobody pings anything. A lecture is live while it has a start time and no
     end time, which is the record the app already writes. The sheet is only
     read when an Admin or a Supervisor opens the screen, and only to add the
     check-ins that other doctors' phones wrote. */
  var nowState = { loading: false, rows: null, error: '', at: 0 };

  function roleOf() {
    var m = db.me;
    if (!m) return '';
    /* An older Code.gs says nothing about permissions. The app then behaves as
       it did before roles existed, and Settings says a redeploy is needed. */
    if (m.legacy) return 'Admin';
    /* A phone that signed in before the two were merged still holds the old
       word: it means the same role, and it is read as one. */
    if (m.role === 'DeptHead') return 'Supervisor';
    if (m.role) return m.role;
    return m.admin ? 'Admin' : 'Doctor';
  }
  /* The Settings screen and the team belong to the Admin. */
  function isAdmin() { return !!(meVerified() && roleOf() === 'Admin'); }
  /* Reports and exporting: an Admin, who reads every department, or a
     Supervisor, whose own reports are cut to the department he heads. Merging
     other doctors' sheets stays with those two because it writes. */
  function canReport() { var r = roleOf(); return meVerified() && (r === 'Admin' || r === 'Supervisor'); }
  /* Sending a message writes a row in the sheet, and the script allows an Admin
     and a Supervisor only (Code.gs sendMessage_). The button follows the same
     rule, so a head of department is never offered a button that answers
     FORBIDDEN. */
  function canMessage() { var r = roleOf(); return meVerified() && (r === 'Admin' || r === 'Supervisor'); }
  /* Connecting, disconnecting, syncing and sending the queue all change what
     this phone does with the sheet: the Admin's, not a reader's. */
  function canConnect() { return isAdmin(); }
  /* A lecture belongs to the doctor who started it: its Doctor ID, or its name
     on a lecture recorded before IDs were asked for. */
  function myLecture(s) {
    if (!s || !db.me) return false;
    var myId = String(db.me.id || '').trim().toLowerCase();
    var owner = String(s.DoctorId || '').trim().toLowerCase();
    if (owner) return !!(myId && owner === myId);
    var mine = String(db.me.name || '').trim().toLowerCase();
    var his = String(s.DoctorName || '').trim().toLowerCase();
    return !!(mine && his && mine === his);
  }
  /* An Admin reads every doctor's lectures on the device. A Supervisor reads
     the doctors of his own department and a Doctor his own lectures: one rule,
     inScope() below, so no screen can disagree with another. */
  function seesEveryDoctor() { return isAdmin(); }
  /* The department a Supervisor heads, as the Doctors tab spells it, and the
     doctors who belong to it. The sheet answers both at sign-in, and only for a
     Supervisor: an Admin reads every department anyway. */
  function myDepartment() { return String((db.me && db.me.department) || '').trim(); }
  function deptIds() {
    return ((db.me && db.me.colleagues) || []).map(function (x) { return String(x).toLowerCase(); });
  }
  function deptNames() {
    return ((db.me && db.me.colleagueNames) || []).map(function (x) { return String(x).toLowerCase(); });
  }
  /* Is this lecture inside what the reader may see? Admin: everything.
     Supervisor: his own lectures and those of the doctors in his department.
     Doctor: his own lectures only. */
  function inScope(s) {
    if (!s || !db.me) return false;
    if (seesEveryDoctor()) return true;
    if (myLecture(s)) return true;
    if (roleOf() !== 'Supervisor') return false;
    var id = String(s.DoctorId || '').trim().toLowerCase();
    if (id) return deptIds().indexOf(id) >= 0;
    /* A lecture recorded before Doctor IDs were asked for: its doctor's name is
       all there is to place it by. */
    var nm = String(s.DoctorName || '').trim().toLowerCase();
    return !!(nm && deptNames().indexOf(nm) >= 0);
  }
  function sessionsInScope() { return (db.sessions || []).filter(inScope); }
  /* The one line that says what a reader's reports cover. Empty for an Admin,
     who reads every department and has no need to be told so. */
  function deptScopeLine() {
    if (!meVerified() || seesEveryDoctor()) return '';
    if (roleOf() === 'Supervisor') {
      var d = myDepartment();
      return d ? ui('Your department: ' + d, '\u0642\u0633\u0645\u0643: ' + d)
        : ui('No department is set for you yet', '\u0645\u0641\u064a\u0634 \u0642\u0633\u0645 \u0645\u062a\u062d\u062f\u062f \u0644\u0643 \u0644\u0633\u0647');
    }
    return ui('Your own lectures only', '\u0645\u062d\u0627\u0636\u0631\u0627\u062a\u0643 \u0627\u0646\u062a \u0628\u0633');
  }
  /* The same rule for a row read from the Attendance sheet: its Doctor ID
     places it, and its doctor's name only when the row has no ID. */
  function rowInScope(r) {
    if (seesEveryDoctor()) return true;
    if (roleOf() !== 'Supervisor') return false;
    var id = String(r.doctorId || '').trim().toLowerCase();
    if (id) return id === String((db.me && db.me.id) || '').toLowerCase() || deptIds().indexOf(id) >= 0;
    var nm = String(r.doctor || '').trim().toLowerCase();
    if (!nm) return false;
    return nm === String((db.me && db.me.name) || '').toLowerCase() || deptNames().indexOf(nm) >= 0;
  }
  /* A head of department reads and changes nothing, so every write is hidden.
     A Supervisor is that head: the role the sheet used to call DeptHead. */
  function readOnlyRole() { return roleOf() === 'Supervisor'; }
  /* The role as the doctor reads it, in the language of the app. */
  function roleLabel(r) {
    var v = String(r || '');
    if (v === 'Admin') return ui('Admin', 'أدمن');
    if (v === 'Supervisor') return ui('Supervisor', 'مشرف');
    if (v === 'DeptHead') return ui('Supervisor', 'مشرف');
    if (v === 'Student') return ui('Student', 'طالب');
    if (v === 'Doctor') return ui('Doctor', 'دكتور');
    return v;
  }
  function settingsLine() {
    var who = db.me && db.me.name ? db.me.name : 'No doctor';
    return who + ' \u00b7 ' + (cloudOn() ? 'Sheets connected' : 'Sheets off');
  }

  /* A GET that hands back the sheet's own answer even when it says no: the
     sign-in screen needs the difference between a wrong ID and no connection. */
  function looseJson(res) {
    return parseSheetJson(res);
  }

  function cloudAsk(action, extra) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=' + encodeURIComponent(action) + (extra ? '&' + extra : ''), { method: 'GET' })
      .then(looseJson);
  }

  function doctorSignIn(id) {
    if (!cloudOn()) return Promise.resolve({ ok: false, code: 'OFFLINE', error: 'Google Sheets is not connected' });
    var u = cloudUrl();
    var body = JSON.stringify({ action: 'doctor', id: id });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=doctor&id=' + encodeURIComponent(id) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      })
      .then(function (j) {
      if (j && j.ok && j.doctor) {
        return { ok: true, doctor: {
          id: String(j.doctor.id == null ? id : j.doctor.id).trim() || String(id),
          name: String(j.doctor.name || '').trim() || String(id),
          role: j.doctor.role || (j.doctor.admin ? 'Admin' : (j.doctor.role === undefined ? '' : j.doctor.role)),
          admin: !!j.doctor.admin,
          /* undefined when the deployed script is older than the role column:
             the app then shows no Settings row and no warning either way. */
          anyAdmin: typeof j.anyAdmin === 'boolean'
            ? j.anyAdmin
            : (typeof j.doctor.admin === 'boolean' ? !!j.doctor.admin : undefined),
          /* Active, or Frozen by an Admin. An older script says nothing, and
             the app then treats the account as active. */
          title: String(j.doctor.title || ''),
          status: String(j.doctor.status || 'Active'),
          statusNote: String(j.doctor.statusNote || ''),
          /* A Supervisor's scope: the department he heads, and the doctors in
             it. The sheet answers both, and only for a Supervisor. */
          department: String(j.doctor.department || j.department || ''),
          colleagues: (j.colleagues || []).map(function (x) { return String(x); }),
          colleagueNames: (j.colleagueNames || []).map(function (x) { return String(x); }),
          /* true when the deployed script is older than roles: it answers with
             an id and a name and nothing about permissions. */
          legacy: !(typeof j.doctor.role === 'string' || typeof j.doctor.admin === 'boolean')
        } };
      }
      var msg = (j && j.error) || 'Could not sign in';
      var code = (j && j.code) || (/unknown action/i.test(msg) ? 'UNSUPPORTED' : 'ERROR');
      return { ok: false, code: code, error: msg };
    }, function (e) {
      return { ok: false, code: 'OFFLINE', error: (e && e.message) || 'No connection to the sheet' };
    });
  }

  /* ---------------- icons ---------------- */
  var ICON_NOW = '<svg viewBox="0 0 30 38" aria-hidden="true"><g fill="none" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"><circle cx="15" cy="19" r="4.4"/><path d="M7.4 11.4a11.6 11.6 0 0 0 0 15.2M22.6 11.4a11.6 11.6 0 0 1 0 15.2"/></g></svg>';
  var ICON_DOC = '<svg viewBox="0 0 30 38" aria-hidden="true"><rect x="1.4" y="1.4" width="27.2" height="35.2" rx="4.6" fill="none" stroke="' + C.ink + '" stroke-width="2.8"/><path d="M8 12.5h14M8 19h14M8 25.5h9" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M23 1.5 6.5 17 23 32.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CHEV = '<svg class="chev" viewBox="0 0 34 34" aria-hidden="true"><path d="M11 3 24 17 11 31" fill="none" stroke="' + C.label + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_TICK = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M11 23.5 19 31.5 34 15" fill="none" stroke="' + C.ok + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_DASH = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M14 22.5h17" fill="none" stroke="' + C.label + '" stroke-width="3.4" stroke-linecap="round"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 11l18 18M29 11L11 29" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.2" fill="none" stroke="' + C.label + '" stroke-width="2.1"/><path d="M13 6.6v6.9l4.3 2.6" fill="none" stroke="' + C.label + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SCAN = '<svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9.5A6 6 0 0 1 9.5 3.5H15"/><path d="M31 3.5h5.5a6 6 0 0 1 6 6V15"/><path d="M42.5 31v5.5a6 6 0 0 1-6 6H31"/><path d="M15 42.5H9.5a6 6 0 0 1-6-6V31"/></g><rect x="16.5" y="16.5" width="13" height="13" rx="3.4" fill="currentColor"/></svg>';
  var ICON_NOENTRY = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="12.2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8.7 25.3 25.3 8.7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  var ICON_UNDO = '<svg viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7.6 17a9.4 9.4 0 0 1 16-6.7l3.2 3.1"/><path d="M26.8 5.6v8.1h-8.1"/><path d="M26.4 17a9.4 9.4 0 0 1-16 6.7L7.2 20.6"/><path d="M7.2 28.4v-8.1h8.1"/></g></svg>';

  /* ---------------- views ---------------- */
  /* Minutes since a lecture started. A lecture from an earlier day counts as
     older than a day, so a forgotten one keeps showing as a warning. */
  function minutesSinceStart(s) {
    var parts = String(s.field_3 || '0:00').split(':');
    var start = (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
    var now = new Date();
    var nowM = now.getHours() * 60 + now.getMinutes();
    var day = String(s.field_2 || '');
    var today = todayISO();
    if (day === today) return nowM - start;
    var diff = Math.round((new Date(today + 'T00:00:00') - new Date(day + 'T00:00:00')) / 86400000);
    if (!isFinite(diff)) return nowM - start;
    return diff * 1440 + (nowM - start);
  }

  /* Every lecture that has not been ended, newest first. */
  function liveSessions() {
    return sessionsInScope().filter(function (s) { return !isEnded(s); })
      .sort(function (a, b) { return minutesSinceStart(a) - minutesSinceStart(b); });
  }

  /* Check-ins per lecture: what this device recorded, plus what the sheet says
     for the same lecture and date (other doctors' phones write there). */
  function checkinCountFor(s, sheetRows) {
    var local = attendanceFor(s.Id).length;
    if (!sheetRows || !sheetRows.length) return local;
    var seen = {}, n = 0;
    attendanceFor(s.Id).forEach(function (a) { seen[String(a.field_1 || '').trim()] = 1; });
    sheetRows.forEach(function (r) {
      if (String(r.lecture || '') !== String(s.field_1 || '')) return;
      if (String(r.date || '') !== String(s.field_2 || '')) return;
      var sid = String(r.studentId || '').trim();
      if (!sid || seen[sid]) return;
      seen[sid] = 1;
      n++;
    });
    return local + n;
  }

  /* The last check-in of every doctor today: the local rows (with the doctor
     taken from their lecture) and the sheet rows, which carry it directly. */
  function lastCheckinByDoctor(sheetRows) {
    var today = todayISO();
    var byId = {};
    function put(id, name, hm) {
      if (!id && !name) return;
      var k = String(id || name);
      if (!byId[k] || String(hm) > String(byId[k].hm)) byId[k] = { id: id, name: name, hm: hm };
    }
    sessionsInScope().forEach(function (s) {
      if (String(s.field_2) !== today) return;
      attendanceFor(s.Id).forEach(function (a) {
        put(s.DoctorId || s.DoctorName, s.DoctorName || '', a.field_3);
      });
    });
    (sheetRows || []).forEach(function (r) {
      if (String(r.date || '') !== today) return;
      put(r.doctorId || r.doctor, r.doctor || '', r.time);
    });
    return Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (a, b) { return String(b.hm).localeCompare(String(a.hm)); });
  }

  function nowSummary(sheetRows) {
    var live = liveSessions();
    var late = live.filter(function (s) { return minutesSinceStart(s) > 120; });
    return { live: live, late: late, count: live.length };
  }

  /* The one-line card at the top of Home. Admin and Supervisor only. */
  /* The Live now permission: an Admin always sees it, everyone else needs the
     Live now cell in the Doctors tab to say Yes. */
  function canSeeNow() {
    if (!meVerified()) return false;
    if (roleOf() === 'Admin') return true;
    return !!(db.me && db.me.live);
  }

  function nowCard() {
    if (!canSeeNow()) return '';
    var sum = nowSummary(nowState.rows);
    var warn = sum.late.length ? '<span class="nowwarn">' + sum.late.length + ' over 2h</span>' : '';
    return '<a class="nowcard' + (sum.count ? ' on' : '') + '" data-nav="now" href="#">' +
      '<span class="nowdot"></span>' +
      '<span class="nowtext"><b>Live lectures now: ' + sum.count + '</b>' + warn + '</span>' +
      '<span class="chev">' + ICON_CHEV + '</span></a>';
  }

  function renderNow() {
    if (!canSeeNow()) {
      toast('Live lectures are not switched on for your ID. Ask an admin.', 'err');
      return renderHome();
    }
    var rows = nowState.rows;
    var sum = nowSummary(rows);
    var lectureRows = sum.live.map(function (s) {
      var mins = minutesSinceStart(s);
      var late = mins > 120;
      var n = checkinCountFor(s, rows);
      return '<li class="nowrow' + (late ? ' late' : '') + '">' +
        '<span class="avatar">' + esc(initials(s.DoctorName || 'Doctor')) + '</span>' +
        '<div class="who"><h2>' + (s.DoctorName ? datum(s.DoctorName) : I18N.t('Doctor')) + '</h2>' +
        '<p>' + datum(sessionName(s)) + ' &middot; ' + esc(fmtDateShort(s.field_2)) + ui(' &middot; started ',' &middot; بدأت الساعة ') + clockLabel(s.field_3) + '</p></div>' +
        '<span class="nowcount"><b>' + n + '</b> in</span></li>';
    }).join('') || '<li class="nonote">No lecture is running right now.</li>';

    var warnings = sum.late.map(function (s) {
      /* bdi keeps an Arabic name from re-ordering the English sentence around it. */
      return '<li class="nowwarnrow">' + (s.DoctorName ? datum(s.DoctorName) : I18N.t('A doctor')) + ui(' started ', ' بدأ ') +
        datum(sessionName(s)) + ui(' at ', ' الساعة ') + clockLabel(s.field_3) + ui(' and never ended it (', ' ولسه مفتوحة (من ') +
        Math.floor(minutesSinceStart(s) / 60) + ui('h ago).', ' ساعة).') + '</li>';
    }).join('');

    var last = lastCheckinByDoctor(rows).map(function (d) {
      return '<li class="nowrow"><span class="avatar">' + esc(initials(d.name || 'Doctor')) + '</span>' +
        '<div class="who"><h2>' + (d.name ? datum(d.name) : I18N.t('Doctor')) + '</h2><p>ID ' + esc(d.id || '') + '</p></div>' +
        '<span class="nowcount">' + esc(fmtHM(d.hm)) + '</span></li>';
    }).join('') || '<li class="nonote">No check-ins today yet.</li>';

    var sheetLine = !cloudOn()
      ? 'Only this device is counted. Connect Google Sheets to include the other doctors.'
      : (nowState.loading ? 'Reading the sheet\u2026'
        : (nowState.error ? 'The sheet could not be read: ' + esc(nowState.error)
          : 'Includes the check-ins other doctors sent to the sheet.'));

    app.innerHTML =
      '<main class="screen sheets settings now">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Live lectures now', 'محاضرات شغالة دلوقتي')) + '</h1><p>' + esc(fmtDateLong()) + '</p></div>' +
        '</div>' +
        '<section class="cloudcard"><p class="cstat' + (sum.count ? '' : ' bad') + '">' +
          (sum.count ? sum.count + ' lecture' + (sum.count === 1 ? '' : 's') + ' running' : 'Nothing is running now') +
        '</p><p class="cline">' + sheetLine + '</p></section>' +
        (warnings ? '<section class="cloudcard warnbox"><p class="cstat bad">Started over 2 hours ago, never ended</p>' +
          '<ul class="nowwarnlist">' + warnings + '</ul></section>' : '') +
        '<div class="section-head"><span class="accent"></span><span class="label">RUNNING NOW</span></div>' +
        '<ul class="list">' + lectureRows + '</ul>' +
        '<div class="section-head"><span class="accent"></span><span class="label">LAST CHECK-IN PER DOCTOR TODAY</span></div>' +
        '<ul class="list">' + last + '</ul>' +
      '</main>';

    if (cloudOn() && !nowState.loading && !nowState.at) loadNowSheet();
  }

  /* One read of the sheet, when the screen opens, and only for an Admin or a
     Supervisor. Nothing is written and no phone is polled. */
  function loadNowSheet() {
    if (!cloudOn() || !canSeeNow()) return;
    nowState.loading = true;
    nowState.at = Date.now();
    cloudGet('attendance', whoParam()).then(function (j) {
      nowState.loading = false;
      nowState.error = '';
      nowState.rows = (j && j.rows) || [];
      if (route.name === 'now') renderNow();
    }, function (e) {
      nowState.loading = false;
      nowState.error = (e && e.message) || 'Could not reach the sheet';
      nowState.rows = nowState.rows || [];
      if (route.name === 'now') renderNow();
    });
  }


  /* ---------------- help screens ----------------
     Two reference screens a doctor can read on the phone, offline: what to
     check before a lecture, and the fix for each message the app can show. */
  /* Two lines each: what it looks like, and what to do. The rest of the
     troubleshooting moved to the printed guide, because a doctor standing in a
     lecture hall cannot read eight cards of the same weight. */
  var HELP_BEFORE = [
    { t: "Check before you start", items: [
      "Settings: Google Sheets is connected, and Sync students now was tapped today.",
      "Start Lecture: the roster is the right one, and its expected count is the class.",
      "Camera allowed, phone charged, screen lock long enough."
    ] },
    { t: "The first minute", items: [
      "Name the lecture, choose its roster, start.",
      "Scan the card or type the ID. Check the name and the count after each one."
    ] }
  ];

  var HELP_ISSUES = [
    { t: "Camera does not open", items: [
      "The screen stays black, or the app says the camera is blocked.",
      "Allow the camera for this site, close other apps using it, then open Scan again."
    ] },
    { t: "The code is not reading", items: [
      "The camera is on, but the card is not picked up.",
      "Keep the whole code inside the box, steady, with enough light. If it still fails, type the student ID."
    ] },
    { t: "No sound or vibration", items: [
      "A student is added and you hear nothing.",
      "Check the name and the count on screen. Tap the screen once, and check the phone\u2019s silent switch."
    ] },
    { t: "Blank screen", items: [
      "The app opens to an empty screen.",
      "Open the link in a normal browser tab. If a new-version bar appears, tap it. Do not clear site data: it deletes the lectures on the phone."
    ] },
    { t: "Check-ins waiting to sync", items: [
      "A strip says check-ins are waiting.",
      "Tap the strip to retry. They stay on the phone until the sheet answers."
    ] },
    { t: "Fewer students than the class", items: [
      "The count is lower than the roster.",
      "Check the lecture\u2019s roster. If the sheet is connected, open Settings and tap Sync students now."
    ] }
  ];

  /* One line to the guide and the admin, instead of a card of instructions. */
  var HELP_ISSUES_TAIL = "Anything else: the printed guide, or ask your admin.";

  var HELP_AFTER = [
    "Tap End Lecture when attendance is finished. The lecture stays available to view or export.",
    "Open Attendance sheets, choose the lecture and tap Export sheet (xlsx). Keep this copy even if Google Sheets is connected."
  ];

  /* One help screen: the steps around a lecture, then the messages a doctor
     actually meets. The two screens shared most of their advice, so they are
     one list in one place. */
  function renderHelp() {
    var cards = function (list, from) {
      return list.map(function (g, i) {
        var head = '<p class="hstep"><span class="hnum">' + (from + i) + '</span>' + esc(g.t || g.p) + '</p>' +
          (g.msg ? '<p class="hmsg">' + esc(g.msg) + '</p>' : '');
        var items = (g.items || g.fix || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
        return '<section class="hcard">' + head + '<ol class="hlist">' + items + '</ol></section>';
      }).join('');
    };
    var afterCard = '<section class="hcard">' +
      '<p class="hstep"><span class="hnum">' + (HELP_BEFORE.length + 1) + '</span>' + esc(ui('After the lecture', 'بعد المحاضرة')) + '</p>' +
      '<ol class="hlist">' + HELP_AFTER.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '</section>';
    /* The two rules that answer the two questions asked most: why the figure
       is not the whole class, and where a check-in goes before it reaches the
       sheet. Both used to sit on Home and in Settings. */
    var notes = '<section class="hcard">' +
      '<p class="hstep"><span class="hnum">i</span>' + esc(ui('Two rules worth knowing', 'قاعدتين تستاهل تعرفهم')) + '</p>' +
      '<ol class="hlist">' +
        '<li>' + esc(ui('Class attendance counts against each lecture\u2019s roster.', 'حضور كل محاضرة بيتحسب على كشفها.')) + '</li>' +
        '<li>' + esc(ui('Attendance stays on this device. To sync new check-ins, use the Web App link and App Key from your admin.', 'الحضور بيتحفظ على الجهاز ده. لمزامنة التسجيلات الجديدة، استخدم لينك تطبيق الويب ومفتاح التطبيق من الأدمن.')) + '</li>' +
      '</ol></section>';

    app.innerHTML =
      '<main class="screen sheets help">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Before the lecture and after it', 'قبل المحاضرة وبعدها')) + '</h1>' +
            '<p>' + esc(ui('Five minutes before the students come in, and what to do if something goes wrong.',
              'خمس دقايق قبل ما الطلاب يدخلوا، وإيه اللي تعمله لو حصلت مشكلة.')) + '</p></div>' +
        '</div>' +
        '<div class="helplist">' +
          '<p class="hgroup">' + esc(ui('Before and after', 'قبل وبعد')) + '</p>' +
          cards(HELP_BEFORE, 1) + afterCard +
          '<p class="hgroup">' + esc(ui('Common issues', 'مشاكل شائعة')) + '</p>' +
          cards(HELP_ISSUES, 1) +
          '<p class="hnote">' + esc(HELP_ISSUES_TAIL) + '</p>' +
          notes +
        '</div>' +
      '</main>';
  }

  /* A frozen doctor keeps the app working on the phone, but nothing they
     record reaches the sheet. Saying nothing would let them finish a lecture
     believing the record is safe, so the warning sits at the top of Home. */
  function frozenNote() {
    if (!db.me || String(db.me.status || '') !== 'Frozen') return '';
    return '<section class="frozenbar">' +
      '<p class="fhead">Your account is frozen</p>' +
      '<p class="ftext">You can still record attendance on this phone, but nothing reaches the sheet. ' +
        'Send this to the admin and ask them to restore it.</p>' +
      (db.me.statusNote ? '<p class="fnote">' + esc(db.me.statusNote) + '</p>' : '') +
      '</section>';
  }

  /* The groups the signed-in doctor teaches, as the sheet says. Empty means
     every group: an older sheet, or an admin who teaches the whole year. */
  function myGroups() {
    var map = db.groups || {};
    var id = db.me && db.me.id ? String(db.me.id).toLowerCase() : '';
    var list = id && map[id] ? map[id] : [];
    return Array.isArray(list) ? list : [];
  }

  function homeDayTotals(today) {

    var cancelled = cancelledMap();
    var lectures = new Map();
    var people = new Set();
    var expected = 0, present = 0;
    today.forEach(function (s) {
      if (cancelled[String(s.Id)]) return;
      var want = new Set(expectedIds(s));
      lectures.set(String(s.Id), { expected: want, present: new Set() });
      expected += want.size;
    });
    db.attendance.forEach(function (a) {
      var lecture = lectures.get(sessionOfKey(a.SessionStudentKey));
      var id = String(a.field_1 || '').trim();
      if (!lecture || !id) return;
      people.add(id);
      if (lecture.expected.has(id) && !lecture.present.has(id)) {
        lecture.present.add(id);
        present++;
      }
    });

    // Count each person once for the day, but each expected attendance once
    // per lecture for the ratio. One person's two lectures are two places.
    return { people: people.size, present: present, expected: expected };
  }

  function homeDaySummary(today, counts) {
    if (!today.length) return ''; // The lecture list already explains the empty day.
    var expected = counts.expected, present = counts.present;
    var ratio = expected ? present + '/' + expected + ' (' + Math.round(present * 100 / expected) + '%)' : ui('N/A', 'غير متاح');
    var compact = Math.max(expected, counts.people) >= 1000;
    var ratioDetail = expected ? ui('Present out of expected across today’s lectures', 'الحضور من المتوقع في محاضرات النهاردة')
      : ui('No expected attendees', 'مفيش حضور متوقع');
    return '<dl class="day-strip' + (compact ? ' day-strip-compact' : '') + '" data-noi18n aria-label="' + ui('Today on this device', 'النهاردة على الجهاز') + '">' +
      '<div><dt>' + ui('Lectures', 'المحاضرات') + '</dt><dd><bdi>' + today.length + '</bdi></dd></div>' +
      '<div><dt title="' + ui('Unique people checked in today', 'عدد الأشخاص اللي سجّلوا النهاردة بدون تكرار') + '">' + ui(compact ? 'People' : 'Checked in', 'سجّلوا') + '</dt><dd><bdi>' + counts.people + '</bdi></dd></div>' +
      '<div><dt title="' + ratioDetail + '">' + ui(compact ? 'Rate' : 'Present', 'الحضور') + '</dt><dd><bdi id="dayRatio" dir="' + (expected ? 'ltr' : 'auto') + '">' + ratio + '</bdi></dd></div>' +
      '</dl>';
  }

  /* ---------------- cancelling a lecture ----------------
     One control wherever a lecture is listed, and one dialog behind it. The
     reason is asked for because the record it leaves is the answer to "why is
     this lecture outside the numbers?" on the accreditation report. */
  /* Only the doctor the lecture belongs to, and an Admin. The owner is the
     DoctorId the lecture was written with; a lecture from before that column
     existed falls back to the name on it. Hiding the control is not the guard:
     every handler checks again before it writes anything. */
  function canCancelLecture(s) {
    if (!s || !db.me) return false;
    var myId = String(db.me.id || '').trim().toLowerCase();
    if (myId && isAdmin()) return true;
    var owner = String(s.DoctorId || '').trim().toLowerCase();
    if (owner) return !!(myId && owner === myId);
    var mine = String(db.me.name || '').trim().toLowerCase();
    var theirs = String(s.DoctorName || '').trim().toLowerCase();
    return !!(mine && theirs && mine === theirs);
  }
  function cancelAuditText(s) {
    var r = cancelRecord(s);
    if (!r) return '';
    var who = r.byName || r.by || ui('Unknown doctor', 'دكتور غير معروف');
    var when = r.at ? fmtWhen(r.at) : '';
    var why = r.reason || ui('No reason recorded', 'مفيش سبب مسجّل');
    return ui('Cancelled by ', 'اتلغت بواسطة ') + who + (when ? ' \u00b7 ' + when : '') + ' \u00b7 ' + why;
  }
  function expectedIds(s) {
    var ids;
    if (s && s.rosterId) {
      var roster = rosterById(s.rosterId);
      ids = Array.isArray(s.expected) ? s.expected : (roster && roster.ids) || [];
    } else {
      ids = (db.students || []).map(function (st) { return st.field_1; });
    }
    return Array.from(new Set(ids.map(function (id) { return String(id == null ? '' : id).trim(); }).filter(Boolean)));
  }
  /* ---------------- levels and absence ----------------
     A student's level (الفرقة / السنة) comes from the sheet when the sheet has
     one, from the roster they were imported on, or from the doctor editing it
     on the Students screen. An empty level is a real answer, not a fault:
     those students are shown as unassigned and are their own row in every
     count, so nothing breaks when a level has not been filled in yet. */
  function studentLevel(st) { return String((st && st.level) || '').trim(); }
  function levelLabel(v) { return v ? v : ui('Unassigned', 'غير محدّد'); }
  /* Every level this class knows about: the ones students carry, the ones the
     rosters are set to, and any the sheet names outright. The filter offers all
     of them, so a level with no student yet is still there to filter by. */
  function levelList() {
    var seen = {}, out = [];
    function add(v) {
      v = String(v == null ? '' : v).trim();
      if (v && !seen[v]) { seen[v] = 1; out.push(v); }
    }
    (db.students || []).forEach(function (st) { add(studentLevel(st)); });
    (db.rosters || []).forEach(function (r) { add(r.year); add(r.level); });
    (db.levels || []).forEach(add);
    if (db.meta && Array.isArray(db.meta.levels)) db.meta.levels.forEach(add);
    return out.sort(function (a, b) {
      var na = parseFloat(a), nb = parseFloat(b);
      if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
      return String(a).localeCompare(String(b));
    });
  }

  /* A lecture counts as held when it was not cancelled and something was
     actually recorded for it: at least one check-in, or an end time. A lecture
     that was started and abandoned is "never recorded", and it stays out of
     every denominator, exactly as the report says on its own face. */
  function sessionHeld(s) {
    if (!s || isCancelled(s)) return false;
    if (String(s.field_4 || '').trim()) return true;
    return attendanceFor(s.Id).length > 0;
  }
  function sessionCourse(s) {
    var r = (s && s.rosterId) ? rosterById(s.rosterId) : null;
    /* The course picked from the institution's list wins: it is the one the
       lecture says it belongs to, and the roster's subject is only a fallback
       for a lecture started before there was a list. */
    return String((s && s.courseName) || (s && s.subject) || (r && r.subject) || '').trim();
  }
  /* What one student actually missed: only the held lectures they were expected
     in, so a lecture for another cohort never counts against them. */
  function absenceFor(studentId) {
    var id = String(studentId || '').trim();
    var held = 0, missed = 0;
    sessionsInScope().forEach(function (s) {
      if (!sessionHeld(s)) return;
      if (expectedIds(s).indexOf(id) < 0) return;
      held++;
      var there = attendanceFor(s.Id).some(function (a) { return String(a.field_1 || '').trim() === id; });
      if (!there) missed++;
    });
    return { held: held, missed: missed, rate: held ? missed / held : 0 };
  }
  /* ---------------- absence by activity type ----------------
     The university sets a different limit for each kind of session, and the
     warning is raised when the student REACHES the percentage, not when they
     pass it. Lectures and sections share one equation because they share one
     75% rule; lab and practical each have their own 80% rule. */
  var ABS_SCALES = {
    lecture: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 25, tone: 'red', n: 3 }],
    lab: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 20, tone: 'red', n: 3 }],
    practical: [{ at: 10, tone: 'green', n: 1 }, { at: 15, tone: 'orange', n: 2 }, { at: 20, tone: 'red', n: 3 }]
  };
  /* The line where the university denies the student, which is the last step of
     each scale and is printed on the report even where a scale has no colour of
     its own for it. */
  var ABS_DENY = { lecture: 25, lab: 20, practical: 20 };
  function scaleOf(kind) { return ABS_SCALES[kind] || ABS_SCALES.lecture; }
  function kindLabel(kind) {
    if (kind === 'lecture') return ui('Lectures and sections', 'المحاضرات والسكاشن');
    if (kind === 'lab') return ui('Lab', 'المعمل');
    if (kind === 'practical') return ui('Practical', 'العملي');
    return kind;
  }
  function warningAt(rate, kind) {
    var pct = rate * 100, out = null;
    scaleOf(kind).forEach(function (st) { if (pct + 1e-9 >= st.at) out = st; });
    return out;
  }
  /* The short form of the standing, for the printed table cell. */
  function standing(kind, rate, ar) {
    var deny = ABS_DENY[kind], pct = rate * 100, pass = 100 - deny;
    if (pct > deny + 1e-9) return ar ? 'فوق الحد: محروم' : 'above the limit: denied';
    if (pct >= deny - 1e-9) return ar ? 'على الحد: جوّه القاعدة ومش محروم' : 'at the limit: inside the rule, not denied';
    return '';
  }
  /* The rule in words only, for the printed report: the report names the level a
     student has reached and leaves every figure to the app, so no threshold
     percentage is printed anywhere on the page. */
  function rulesSentence(ar) {
    return ar
      ? 'كل نوع نشاط له حد من الجامعة: الطالب اللي غيابه يعدّي الحد بيتحرم، واللي على الحد بالظبط لسه جوّه القاعدة. التقرير ده بيقول الطالب وصل لأنّي مستوى، والأرقام في التطبيق.'
      : 'Each kind of session has its own limit set by the university: a student whose absence passes that limit is denied, and a student sitting exactly on the limit is still inside the rule. This report names the level a student has reached and leaves the figures to the app.';
  }
  /* The printed report names the warning in words and nothing else: no
     percentage and no threshold. */
  function docWarnName(n) {
    return [ui('First warning', 'إنذار أول'), ui('Second warning', 'إنذار ثاني'), ui('Warning', 'تحذير')][n - 1] || '';
  }
  /* What kind of session this is. New lectures record it; a lecture from before
     that is read from the label the start dialog wrote ("Lab 2", "العملي الرابع"). */
  function activityKind(s) {
    var t = String((s && s.type) || '').toLowerCase();
    if (t === 'lecture' || t === 'section' || t === 'lab' || t === 'practical') return t;
    var l = String((s && s.field_1) || '');
    if (/معمل|^lab\b/i.test(l)) return 'lab';
    if (/عملي|^practical\b/i.test(l)) return 'practical';
    if (/سيكشن|^section\b/i.test(l)) return 'section';
    return 'lecture';
  }
  /* "Day 4" / «اليوم الرابع», for the per-day practical table. */
  function dayLabel(s) {
    var d = sessionNo(s);
    if (!d) return ui('Practical', 'عملي');
    return I18N.lang() === 'ar' ? 'اليوم ' + (ORD_M[d - 1] || d) : 'Day ' + d;
  }
  /* The session's own name, built from its type and its number, never from the
     raw stored name. A session recorded before the type was a field still has
     an English name like "Practical 2" or an Arabic one like "العملي الرابع";
     the type is read the same way and the label is written in the language on
     screen, so the Arabic interface never shows an English name. */
  function sessionNo(s) {
    var stored = parseInt((s && s.day), 10);
    if (stored > 0) return stored;
    var l = String((s && s.field_1) || '');
    var m = /(\d+)/.exec(l);
    if (m) return parseInt(m[1], 10);
    var last = l.trim().split(/\s+/).pop();
    var i = (typeof ORD_M !== 'undefined' ? ORD_M : []).indexOf(last);
    if (i >= 0) return i + 1;
    var j = (typeof ORD_F !== 'undefined' ? ORD_F : []).indexOf(last);
    if (j >= 0) return j + 1;
    return 0;
  }
  function sessionName(s) {
    /* A build without numbered lecture types has no number to show: the
       doctor typed the name himself, so that name is the title. The number
       rule below belongs to a faculty that teaches in numbered lectures. */
    if (!LECTURE_TYPES_ON) {
      var typed = String((s && s.field_1) || '').trim();
      if (typed) return typed;
      return I18N.lang() === 'ar' ? 'محاضرة' : 'Lecture';
    }
    var kind = activityKind(s), n = sessionNo(s);
    var base;
    if (kind === 'practical') base = dayName(n);
    else {
      var ty = (typeof typeById === 'function' ? typeById(kind) : null) || { ar: 'محاضرة', en: 'Lecture' };
      var noun = I18N.lang() === 'ar' ? ty.ar : ty.en;
      base = n ? noun + ' ' + n : noun;
    }
    /* The course the lecture belongs to, when the record carries one: the same
       line the doctor saw when he started it. */
    var cn = String((s && s.courseName) || '').trim();
    return cn ? (cn + ' \u00b7 ' + base) : base;
  }
  /* One fraction for a set of activity kinds. The denominator is the plan: how
     many lectures the course is meant to hold, from the institution's own
     Courses list, so a student is measured against the term and not against
     however many lectures happened to be recorded. A course whose Lectures cell
     is empty keeps the older rule and divides by what was recorded, and a
     lecture that was never recorded is not an absence either way. The numerator
     stays the sessions the student was expected in and missed. */
  function absenceOfKinds(studentId, kinds, course) {
    var id = String(studentId || '').trim();
    var held = 0, missed = 0, heldByKind = {};
    sessionsInScope().forEach(function (s) {
      if (!sessionHeld(s)) return;
      var kind = activityKind(s);
      if (kinds.indexOf(kind) < 0) return;
      if (course && (sessionCourse(s) || ui('No course', 'بدون كورس')) !== course) return;
      if (expectedIds(s).indexOf(id) < 0) return;
      held++;
      heldByKind[kind] = (heldByKind[kind] || 0) + 1;
      var there = attendanceFor(s.Id).some(function (a) { return String(a.field_1 || '').trim() === id; });
      if (!there) missed++;
    });
    /* The plan covers lectures. Sections, labs and practicals keep the plan the
       app has always used for them until the sheet counts them too. */
    var denom = 0, fromPlan = false;
    kinds.forEach(function (k) {
      var p = (k === 'lecture') ? courseLectures(course) : null;
      if (p != null) { denom += p; fromPlan = true; }
      else denom += (heldByKind[k] || 0);
    });
    return { held: held, missed: missed, planned: denom, fromPlan: fromPlan,
      rate: denom ? missed / denom : 0 };
  }
  /* Lectures and sections are one scale; lab and practical each their own. */
  function absenceKinds() { return { lecture: ['lecture', 'section'], lab: ['lab'], practical: ['practical'] }; }
  function presentCount(rows, expected) {
    var roster = new Set(expected), checked = new Set();
    rows.forEach(function (a) {
      var id = String(a.field_1 || '').trim();
      if (roster.has(id)) checked.add(id);
    });
    return checked.size;
  }
  function studentById(id) {
    var want = String(id || '').trim();
    for (var i = 0; i < db.students.length; i++) if (String(db.students[i].field_1).trim() === want) return db.students[i];
    return null;
  }
  function sessionsOfRoster(id) {
    return db.sessions.filter(function (s) { return String(s.rosterId || '') === String(id); });
  }

  function todaySessions() {
    var t = todayISO();
    return sessionsInScope().filter(function (s) { return s.field_2 === t; });
  }
  function isEnded(s) { return !!(s.field_4 && String(s.field_4).trim()); }

  /* ---------------- cloud sync: Google Sheets web app ----------------
     Optional, and off until a link is saved. With no link, flow() above is
     still the only store and nothing leaves the device. With a link, the
     students list is pulled when the app opens and every check-in is posted
     to the sheet. A check-in that cannot be sent stays in a queue on this
     device and is retried until the sheet acknowledges it, so nothing is
     lost and nothing is written twice: the sheet keeps one row per student
     per lecture. */
  var LS_CLOUD = 'att.cloud.v1.' + PROFILE_ID;
  var LS_QUEUE = 'att.queue.v1.' + PROFILE_ID;
  var CLOUD_TIMEOUT = 12000;

  /* The sheet this institution talks to: the profile's own when it has one, the
     build's otherwise. Two institutions on one phone never share a sheet. */
  function sheetExec() {
    return String((PROFILE.cloud && PROFILE.cloud.exec) || (BRAND.cloud && BRAND.cloud.exec) || '').trim();
  }
  function sheetKeySeed() {
    return String((PROFILE.cloud && PROFILE.cloud.key) || (BRAND.cloud && BRAND.cloud.key) || '').trim();
  }

  var cloud = {
    cfg: lsGet(LS_CLOUD, {
      url: sheetExec(),
      key: '', connected: false, lastSync: 0, lastError: '', keyError: false, students: 0
    }),
    sending: false,
    retryTimer: null,
    retryDelay: 0,
    staleShown: false
  };

  function cloudSave() { lsSet(LS_CLOUD, cloud.cfg); }
  /* A deployment handed to a whole faculty can carry its App Key in the config,
     so a fresh install starts with the key already in place. A key typed on the
     device always wins, and nothing counts as connected until the sheet
     answers: this only fills the field on the connect screen. */
  if (sheetKeySeed() && !cloud.cfg.key) {
    cloud.cfg.key = sheetKeySeed();
    cloudSave();
  }
  function cloudUrl() { return String(cloud.cfg.url || '').trim(); }
  function cloudKeyVal() { return String(cloud.cfg.key || '').trim(); }
  function cloudOn() { return !!(cloud.cfg.connected && cloudUrl()); }
  /* The App Key rides on every request, GET or POST, so one place adds it. */
  function withKey(url) {
    var k = cloudKeyVal();
    if (!k) return url;
    var join = url.indexOf('?') < 0 ? '?' : '&';
    return url + join + 'key=' + encodeURIComponent(k);
  }
  /* A refusal from the sheet about the key is worth showing on any screen, so
     every answer passes through here. */
  function noteKeyAnswer(j) {
    if (!j || typeof j !== 'object') return;
    if (j.code === 'BAD_KEY' && !cloud.cfg.keyError) { cloud.cfg.keyError = true; cloudSave(); }
    else if (j.ok === true && cloud.cfg.keyError) { cloud.cfg.keyError = false; cloudSave(); }
  }
  function queueList() { return lsGet(LS_QUEUE, []); }
  function queueSet(list) { lsSet(LS_QUEUE, list); }
  function queueCount() { return queueList().length; }
  function cloudKey(rec) { return [rec.date, rec.lecture, rec.studentId].join('|'); }

  function cloudStatusLine() {
    if (!cloudOn()) return 'Google Sheets \u00b7 not connected';
    var q = queueCount();
    return 'Google Sheets \u00b7 connected' + (q ? ' \u00b7 ' + q + ' waiting' : '');
  }

  function fmtWhen(ts) {
    if (!ts) return '';
    var d = new Date(ts);
    return fmtDateShort(todayISO(d)) + ' \u00b7 ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  function cloudNote() {
    var n = queueCount();
    if (!n) return '';
    var why = cloud.cfg.lastError ? ' \u00b7 ' + esc(cloud.cfg.lastError) : '';
    return '<button class="syncnote" id="syncNote" type="button">' +
      n + ' check-in' + (n === 1 ? '' : 's') + ' waiting to sync' + why + ' \u00b7 Tap to retry</button>';
  }
  /* Connected, but the sheet has not answered since. The device keeps working;
     the warning stays on Home until an answer actually comes back, so a doctor
     never believes a lecture reached a sheet that is refusing every call. */
  function cloudStale() { return !!(cloudOn() && cloud.cfg.lastError); }
  function cloudStaleNote() {
    cloud.staleShown = cloudStale();
    if (!cloudStale()) return '';
    return '<p class="cloudstale">' +
      esc('The sheet is not answering. Check-ins stay on this phone and go up when it does.') + '</p>';
  }

  /* A doctor should never have to leave Home to find out the sheet stopped
     answering, so the line is redrawn the moment its state changes. */
  function cloudStaleSync() {
    var now = cloudStale();
    if (now === cloud.staleShown) return;
    cloud.staleShown = now;
    if (route.name === 'home') go({ name: 'home' });
  }

  function cloudBindNote() {
    var el = document.getElementById('syncNote');
    if (el) el.addEventListener('click', function () { cloudFlush(); toast('Trying to sync\u2026'); });
  }
  function cloudRefreshNote() {
    var el = document.getElementById('syncNote');
    if (!el) return;
    var n = queueCount();
    if (!n) { if (el.parentNode) el.parentNode.removeChild(el); return; }
    el.textContent = n + ' check-in' + (n === 1 ? '' : 's') + ' waiting to sync' +
      (cloud.cfg.lastError ? ' \u00b7 ' + cloud.cfg.lastError : '') + ' \u00b7 Tap to retry';
  }

  /* One request helper for both directions. Apps Script answers a POST with a
     redirect to googleusercontent; fetch follows it and reads the JSON. */
  /* The server the app was set up to talk to, and the one it falls back to.
     The fallback is the deployment this build used before: if the new server
     cannot be reached at all, the app goes back to the old one rather than
     leaving the doctor with nothing. What counts as "cannot be reached", and
     how long the app stays there, is set out at cloudFetch below. */
  function cloudFallbackUrl() {
    return String((PROFILE.cloud && PROFILE.cloud.fallback) || (BRAND.cloud && BRAND.cloud.fallback) || '').trim();
  }
  function swapToFallback(url) {
    var from = cloudUrl();
    var to = cloudFallbackUrl();
    if (!from || !to || from === to) return '';
    if (url.indexOf(from) !== 0) return '';
    return to + url.slice(from.length);
  }

  /* The fallback is a rescue, not a mirror, and it is rationed.
     It is used only when the main server cannot be reached at all: no network,
     the timeout fired, or the server itself answered 5xx. A 4xx, a BAD_KEY, a
     NO_DOCTOR or any other refusal is the server doing its job, so it goes
     straight back to the caller and the fallback is never touched: asking the
     other server the same question would only produce a second, different
     answer.
     After a rescue the app stays on the fallback for a minute before it tries
     the main server again, so one bad minute does not cost a twelve-second
     timeout on every screen. The first request after that minute goes to the
     main server, and one answer from it puts the app back on it for good. The
     fallback is also the older deployment, so every request that lands there
     is a request the Google account has to serve: the cooldown is what keeps
     that rare. */
  var FALLBACK_COOL_MS = 60000;
  var fallbackCoolingUntil = 0;

  function fallbackCooling() { return Date.now() < fallbackCoolingUntil; }
  /* A server that answered is a server that works, whatever it answered. Only
     "cannot be reached" and "the server itself broke" are reasons to leave. */
  function serverUnreachable(res) { return !!res && res.status >= 500; }

  function cloudFetch(url, opts) {
    var alt = swapToFallback(url);
    if (!alt) return cloudFetchOnce(withKey(url), opts);
    if (fallbackCooling()) return cloudFetchOnce(withKey(alt), opts);
    return cloudFetchOnce(withKey(url), opts).then(function (res) {
      if (!serverUnreachable(res)) return res;
      fallbackCoolingUntil = Date.now() + FALLBACK_COOL_MS;
      return cloudFetchOnce(withKey(alt), opts);
    }, function (e) {
      fallbackCoolingUntil = Date.now() + FALLBACK_COOL_MS;
      return cloudFetchOnce(withKey(alt), opts).then(function (res) { return res; },
        function () { throw e; });
    });
  }

  function cloudFetchOnce(url, opts) {
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) { try { ctl.abort(); } catch (e) { } } }, CLOUD_TIMEOUT);
    opts = opts || {};
    if (ctl) opts.signal = ctl.signal;
    opts.cache = 'no-store';
    return fetch(url, opts).then(function (r) {
      clearTimeout(timer);
      return r.text().then(function (t) { return { ok: r.ok, status: r.status, text: t }; });
    }, function (e) {
      clearTimeout(timer);
      throw new Error(e && e.name === 'AbortError' ? 'The sheet took too long to answer' : 'No connection to the sheet');
    });
  }

  /* A Web App on Apps Script always answers 200, but a server that does set a
     status still sends the JSON, so the body is read first either way. */
  function parseSheetJson(res) {
    var t = String(res.text || '').replace(/^\)\]\}'\s*/, '').trim();
    var j = null;
    try { j = JSON.parse(t); } catch (e) { j = null; }
    if (j && typeof j === 'object') { noteKeyAnswer(j); return j; }
    if (!res.ok) throw new Error('The sheet did not answer properly');
    throw new Error('The link did not answer with sheet data. Check it is the Web App link and that access is set to anyone.');
  }

  function cloudJson(res) {
    var j = parseSheetJson(res);
    if (j.ok === false) throw new Error(j.error || 'The sheet refused the request');
    /* It answered: whatever was wrong before is over, and the warning goes. */
    if (cloud.cfg.lastError) {
      cloud.cfg.lastError = '';
      cloudSave();
      cloudStaleSync();
    }
    return j;
  }


  /* The trial answers the app's own questions itself. The hall is open on the
     demo lecture, and every count comes from the check-ins this device holds:
     no request is made, and no address is called. */
  function demoAnswer(action, extra) {
    var live = liveSessions()[0] || null;
    var rows = live ? attendanceFor(live.Id) : [];
    var here = {};
    rows.forEach(function (a) { here[String(a.field_1 || '').trim()] = 1; });
    var ids = live ? expectedIds(live) : [];
    var win = live ? {
      key: String(live.Id), course: String(live.field_1 || ''), open: true,
      opensAt: live.field_2 + 'T' + (live.field_3 || '00:00') + ':00',
      closesAt: live.field_2 + 'T23:59:00',
      date: live.field_2, hall: true, lat: 30.0, lng: 31.0, radius: 100
    } : null;
    if (action === 'student_open') return Promise.resolve({ ok: true, windows: win ? [win] : [] });
    if (action === 'regstate') return Promise.resolve({ ok: true, window: win });
    if (action === 'attendance') {
      var dm = /date=([0-9-]+)/.exec(String(extra || ''));
      return Promise.resolve({ ok: true, rows: dayRepLocalRows(dm ? dm[1] : todayISO()) });
    }
    if (action === 'lecturestate') {
      var students = ids.map(function (id) {
        var st = null;
        for (var i = 0; i < (db.students || []).length; i++) {
          if (String(db.students[i].field_1) === String(id)) { st = db.students[i]; break; }
        }
        return { id: id, name: (st && st.Title) || id, state: here[id] ? 'confirmed' : 'not-confirmed' };
      });
      return Promise.resolve({
        ok: true,
        counts: {
          registered: rows.length, confirmed: rows.length, notConfirmed: 0, refused: 0,
          review: 0, present: rows.length, absent: Math.max(ids.length - rows.length, 0),
          total: ids.length
        },
        students: students
      });
    }
    return Promise.resolve({ ok: true });
  }

  function cloudGet(action, extra) {
    if (demoOn()) return demoAnswer(action, extra);
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=' + encodeURIComponent(action) + (extra ? '&' + extra : ''), { method: 'GET' }).then(cloudJson);
  }

  function cloudPost(recs) {
    var u = cloudUrl();
    var body = JSON.stringify({ action: 'checkin', items: recs });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    /* text/plain keeps this a simple request: no preflight, which Apps Script
       cannot answer. If the POST is blocked anyway, the same payload goes
       through as a GET. Either way the sheet dedupes, so a retry is safe. */
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(cloudJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=checkin&data=' + encodeURIComponent(body), { method: 'GET' }).then(cloudJson);
      });
  }

  /* The sheet is the list: it replaces the students on this device. An empty
     answer never wipes them. */
  function cloudPullStudents() {
    return cloudGet('students').then(function (j) {
      var rows = j.students || [];
      var fromSheet = [];
      rows.forEach(function (r, i) {
        var id = String(r && r.id != null ? r.id : '').trim();
        if (!id) return;
        var code = String(r.code == null ? '' : r.code).trim();
        fromSheet.push({
          Id: 800000 + i,
          Title: String(r.name == null ? '' : r.name).trim() || id,
          field_1: id,
          field_2: code,
          QRCode: code,
          group: String(r.group == null ? '' : r.group).trim(),
          level: String((r.level != null ? r.level : (r.year != null ? r.year : (r.Level != null ? r.Level : (r.LevelName != null ? r.LevelName : (r.grade != null ? r.grade : ''))))) || '').trim()
        });
      });
      if (j.groups && typeof j.groups === 'object') { db.groups = j.groups; lsSet(LS_GROUPS, j.groups); }
      if (!fromSheet.length) return 0;
      var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
      d.students = fromSheet;
      lsSet(LS_DB, d);
      db.students = fromSheet;
      cloud.cfg.lastSync = Date.now();
      cloud.cfg.students = fromSheet.length;
      cloud.cfg.lastError = '';
      cloudSave();
      cloudStaleSync();
      return fromSheet.length;
    });
  }

  function cloudQueue(rec) {
    if (!cloudOn()) return;
    /* A row carries the doctor's number and nothing secret: the sheet takes the
       Doctor ID on its own. */
    if (rec) delete rec.pin;
    var key = cloudKey(rec);
    var q = queueList();
    for (var i = 0; i < q.length; i++) if (q[i].key === key) { cloudFlush(); return; }
    q.push({ key: key, rec: rec, tries: 0, ts: Date.now() });
    queueSet(q);
    cloudFlush();
  }

  function cloudFlush() {
    if (!cloudOn() || cloud.sending) return;
    var q = queueList();
    if (!q.length) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { cloudScheduleRetry(); return; }
    cloud.sending = true;
    var batch = q.slice(0, 20);
    var mine = String((db.me && db.me.id) || '').toLowerCase();
    cloudPost(batch.map(function (i) {
      return Object.assign({}, i.rec || {});
    })).then(function (j) {
      /* The sheet answers in the order it was asked, and normalises the key,
         so an answer is matched by position first and by key second. */
      var done = {};
      var refused = [];
      (j.results || []).forEach(function (r, i) {
        if (!r) return;
        if (r.added || r.duplicate) {
          if (batch[i]) done[batch[i].key] = 1;
          if (r.key) done[r.key] = 1;
          return;
        }
        /* The sheet answered and said no: retrying would say no again, so the
           record leaves the queue and the doctor is told why. */
        if (r.error) {
          refused.push(r.error);
          if (batch[i]) done[batch[i].key] = 1;
          if (r.key) done[r.key] = 1;
        }
      });
      var left = [];
      queueList().forEach(function (item) {
        if (done[item.key]) return;
        item.tries = (item.tries || 0) + 1;
        left.push(item);
      });
      queueSet(left);
      cloud.cfg.lastSync = Date.now();
      cloud.cfg.lastError = refused.length
        ? refused.length + ' check-in' + (refused.length === 1 ? '' : 's') + ' refused by the sheet: ' + refused[0]
        : (left.length ? 'Some check-ins are still waiting' : '');
      cloudSave();
      cloud.sending = false;
      cloud.retryDelay = 0;
      cloudRefreshNote();
      cloudStaleSync();
      if (refused.length) toast(cloud.cfg.lastError, 'err');
      if (left.length) cloudScheduleRetry();
    }).catch(function (e) {
      cloud.sending = false;
      cloud.cfg.lastError = (e && e.message) || 'Could not reach the sheet';
      cloudSave();
      cloudScheduleRetry();
      cloudRefreshNote();
      cloudStaleSync();
    });
  }

  function cloudScheduleRetry() {
    if (cloud.retryTimer) return;
    cloud.retryDelay = cloud.retryDelay ? Math.min(cloud.retryDelay * 2, 300000) : 15000;
    cloud.retryTimer = setTimeout(function () { cloud.retryTimer = null; cloudFlush(); }, cloud.retryDelay);
  }

  /* The sheet may have the switch the other way round from this device: an
     identity typed by hand is valid again as soon as it says OFF. */
  function syncSettingsRoute() {
    if (route.name !== 'signin') return;
    if (db.me && entryRoute().name === 'home') return go({ name: 'home' });
    renderSignIn();
  }

  /* The tab can promote or demote a doctor after they signed in. This only
     updates the name and the admin flag; it never signs anyone out mid-lecture. */
  function cloudDoctorRefresh() {
    if (!cloudOn() || !db.me || !db.me.id) return Promise.resolve();
    return cloudAsk('doctor', 'id=' + encodeURIComponent(db.me.id)).then(function (j) {
      if (!j || !j.ok || !j.doctor) return;
      var known = typeof j.doctor.role === 'string' || typeof j.doctor.admin === 'boolean';
      var legacy = known ? false : !!(db.me && db.me.legacy);
      var role = known ? (j.doctor.role || (j.doctor.admin ? 'Admin' : 'Doctor')) : 'Admin';
      var admin = role === 'Admin';
      var anyAdmin = typeof j.anyAdmin === 'boolean' ? j.anyAdmin : admin;
      var name = String(j.doctor.name || db.me.name || '').trim();
      if (role === roleOf() && anyAdmin === db.me.anyAdmin && legacy === !!db.me.legacy && name === db.me.name) return;
      var next = Object.assign({}, db.me, { name: name || db.me.name, role: role, admin: admin, anyAdmin: anyAdmin, legacy: legacy });
      meSet(next);
      if (route.name === 'sheets') go({ name: 'sheets' });
      else if (route.name === 'home') go({ name: 'home' });
      else if (route.name === 'settings' && !db.me) go({ name: 'sheets' });
    }).catch(function () { });
  }

  function cloudInit() {
    window.addEventListener('online', function () {
      cloudSettings().then(syncSettingsRoute);
      cloud.retryDelay = 0;
      cloudFlush();
      if (!cloudOn()) return;
      cloudPullStudents().then(function (n) {
        if (n && route.name === 'home') go({ name: 'home' });
      }).catch(function () { });
    });
    if (!cloudOn()) return;
    cloudSettings().then(syncSettingsRoute);
    cloudDoctorRefresh();
    cloudPullStudents().then(function (n) {
      if (n && route.name === 'home') go({ name: 'home' });
    }).catch(function (e) {
      cloud.cfg.lastError = (e && e.message) || 'Could not reach the sheet';
      cloudSave();
      cloudStaleSync();
    }).then(function () { cloudFlush(); });
  }

  /* ---------------- doctor identity ----------------
     A doctor signs in once with the Doctor ID from the Doctors tab of the
     connected sheet. The device keeps the name and the ID, so the app opens
     straight on the lectures after that, online or not. With no Doctors tab,
     or with no connection, the doctor can type a name instead and the app
     marks it as not verified. */
  var signin = { view: 'id', busy: false, error: '', note: '', id: '', name: '' };

  /* The one switch that is not stored on the device: it lives in the sheet's
     Settings tab, so every phone follows it. The device keeps the last value
     it read, which is what it uses while it is offline. */
  var appSet = { requireDoctorId: true };
  function appSetLoad() {
    var v = lsGet(LS_SET, null);
    if (v && typeof v.requireDoctorId === 'boolean') appSet.requireDoctorId = v.requireDoctorId;
  }
  function appSetSave() { lsSet(LS_SET, { requireDoctorId: appSet.requireDoctorId, at: Date.now() }); }
  function requireId() { return appSet.requireDoctorId !== false; }

  function cloudSettings() {
    if (!cloudOn()) return Promise.resolve(appSet.requireDoctorId);
    return cloudGet('settings').then(function (j) {
      var v = j && j.settings ? j.settings.requireDoctorId : undefined;
      if (typeof v === 'boolean') { appSet.requireDoctorId = v; appSetSave(); }
      return appSet.requireDoctorId;
    }).catch(function () { return appSet.requireDoctorId; });
  }

  function cloudSetRequire(v) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var who = (db.me && db.me.id) || '';
    var body = JSON.stringify({ action: 'settings', doctorId: who, settings: { requireDoctorId: !!v } });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(cloudJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=settings&id=' + encodeURIComponent(who) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(cloudJson);
      });
  }

  function meGet() {
    var m = lsGet(LS_ME, null);
    if (m && 'pin' in m) { delete m.pin; lsSet(LS_ME, m); }
    return (m && String(m.name || '').trim()) ? m : null;
  }

  /* A build before this one saved the PIN on the device, in the doctor record
     and in every queued check-in. This clears both, once, on the first open of
     this version. Nothing else on the device carries a PIN. */
  function scrubStoredPins() {
    try {
      var me = lsGet(LS_ME, null);
      if (me && 'pin' in me) { delete me.pin; lsSet(LS_ME, me); }
      var q = queueList(), dirty = false;
      q.forEach(function (it) {
        if (it && it.rec && 'pin' in it.rec) { delete it.rec.pin; dirty = true; }
      });
      if (dirty) queueSet(q);
      var ro = lsGet(LS_ROSTERS, []), rd = false;
      (Array.isArray(ro) ? ro : []).forEach(function (r) { if (r && 'pin' in r) { delete r.pin; rd = true; } });
      if (rd) lsSet(LS_ROSTERS, ro);
    } catch (e) { }
  }
  function meSet(m) {
    var save = Object.assign({}, m);
    delete save.pin;
    lsSet(LS_ME, save);
    db.me = save;
    db.doctor = save.name || '';
    try { localStorage.setItem(LS_DOCTOR, db.doctor); } catch (e) { }
  }
  function meClear() {
    try { localStorage.removeItem(LS_ME); localStorage.removeItem(LS_DOCTOR); } catch (e) { }
    db.me = null;
    db.doctor = '';
    team = { loaded: false, loading: false, list: [], error: '', edit: '', busy: false };
  }
  function meVerified() { return !!(db.me && db.me.verified && db.me.id); }
  /* Admin | Supervisor | Doctor, as the sheet says. */
  /* ---------------- live now ----------------
     Nobody pings anything. A lecture is live while it has a start time and no
     end time, which is the record the app already writes. The sheet is only
     read when an Admin or a Supervisor opens the screen, and only to add the
     check-ins that other doctors' phones wrote. */
  var nowState = { loading: false, rows: null, error: '', at: 0 };

  function roleOf() {
    var m = db.me;
    if (!m) return '';
    /* An older Code.gs says nothing about permissions. The app then behaves as
       it did before roles existed, and Settings says a redeploy is needed. */
    if (m.legacy) return 'Admin';
    /* A phone that signed in before the two were merged still holds the old
       word: it means the same role, and it is read as one. */
    if (m.role === 'DeptHead') return 'Supervisor';
    if (m.role) return m.role;
    return m.admin ? 'Admin' : 'Doctor';
  }
  /* The Settings screen and the team belong to the Admin. */
  function isAdmin() { return !!(meVerified() && roleOf() === 'Admin'); }
  /* Reports and exporting: an Admin, who reads every department, or a
     Supervisor, whose own reports are cut to the department he heads. Merging
     other doctors' sheets stays with those two because it writes. */
  function canReport() { var r = roleOf(); return meVerified() && (r === 'Admin' || r === 'Supervisor'); }
  /* Sending a message writes a row in the sheet, and the script allows an Admin
     and a Supervisor only (Code.gs sendMessage_). The button follows the same
     rule, so a head of department is never offered a button that answers
     FORBIDDEN. */
  function canMessage() { var r = roleOf(); return meVerified() && (r === 'Admin' || r === 'Supervisor'); }
  /* Connecting, disconnecting, syncing and sending the queue all change what
     this phone does with the sheet: the Admin's, not a reader's. */
  function canConnect() { return isAdmin(); }
  /* A lecture belongs to the doctor who started it: its Doctor ID, or its name
     on a lecture recorded before IDs were asked for. */
  function myLecture(s) {
    if (!s || !db.me) return false;
    var myId = String(db.me.id || '').trim().toLowerCase();
    var owner = String(s.DoctorId || '').trim().toLowerCase();
    if (owner) return !!(myId && owner === myId);
    var mine = String(db.me.name || '').trim().toLowerCase();
    var his = String(s.DoctorName || '').trim().toLowerCase();
    return !!(mine && his && mine === his);
  }
  /* An Admin reads every doctor's lectures on the device. A Supervisor reads
     the doctors of his own department and a Doctor his own lectures: one rule,
     inScope(), so no screen can disagree with another. */
  function seesEveryDoctor() { return isAdmin(); }
  /* A head of department reads and changes nothing, so every write is hidden.
     A Supervisor is that head: the role the sheet used to call DeptHead. */
  function readOnlyRole() { return roleOf() === 'Supervisor'; }
  /* The role as the doctor reads it, in the language of the app. */
  function roleLabel(r) {
    var v = String(r || '');
    if (v === 'Admin') return ui('Admin', 'أدمن');
    if (v === 'Supervisor') return ui('Supervisor', 'مشرف');
    if (v === 'DeptHead') return ui('Supervisor', 'مشرف');
    if (v === 'Student') return ui('Student', 'طالب');
    if (v === 'Doctor') return ui('Doctor', 'دكتور');
    return v;
  }
  function settingsLine() {
    var who = db.me && db.me.name ? db.me.name : 'No doctor';
    return who + ' \u00b7 ' + (cloudOn() ? 'Sheets connected' : 'Sheets off');
  }

  /* A GET that hands back the sheet's own answer even when it says no: the
     sign-in screen needs the difference between a wrong ID and no connection. */
  function looseJson(res) {
    return parseSheetJson(res);
  }

  function cloudAsk(action, extra) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=' + encodeURIComponent(action) + (extra ? '&' + extra : ''), { method: 'GET' })
      .then(looseJson);
  }

  function doctorSignIn(id) {
    if (!cloudOn()) return Promise.resolve({ ok: false, code: 'OFFLINE', error: 'Google Sheets is not connected' });
    var u = cloudUrl();
    var body = JSON.stringify({ action: 'doctor', id: id });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=doctor&id=' + encodeURIComponent(id) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      })
      .then(function (j) {
      if (j && j.ok && j.doctor) {
        return { ok: true, doctor: {
          id: String(j.doctor.id == null ? id : j.doctor.id).trim() || String(id),
          name: String(j.doctor.name || '').trim() || String(id),
          role: j.doctor.role || (j.doctor.admin ? 'Admin' : (j.doctor.role === undefined ? '' : j.doctor.role)),
          admin: !!j.doctor.admin,
          /* undefined when the deployed script is older than the role column:
             the app then shows no Settings row and no warning either way. */
          anyAdmin: typeof j.anyAdmin === 'boolean'
            ? j.anyAdmin
            : (typeof j.doctor.admin === 'boolean' ? !!j.doctor.admin : undefined),
          /* Active, or Frozen by an Admin. An older script says nothing, and
             the app then treats the account as active. */
          title: String(j.doctor.title || ''),
          status: String(j.doctor.status || 'Active'),
          statusNote: String(j.doctor.statusNote || ''),
          /* A Supervisor's scope: the department he heads, and the doctors in
             it. The sheet answers both, and only for a Supervisor. */
          department: String(j.doctor.department || j.department || ''),
          colleagues: (j.colleagues || []).map(function (x) { return String(x); }),
          colleagueNames: (j.colleagueNames || []).map(function (x) { return String(x); }),
          /* true when the deployed script is older than roles: it answers with
             an id and a name and nothing about permissions. */
          legacy: !(typeof j.doctor.role === 'string' || typeof j.doctor.admin === 'boolean')
        } };
      }
      var msg = (j && j.error) || 'Could not sign in';
      var code = (j && j.code) || (/unknown action/i.test(msg) ? 'UNSUPPORTED' : 'ERROR');
      return { ok: false, code: code, error: msg };
    }, function (e) {
      return { ok: false, code: 'OFFLINE', error: (e && e.message) || 'No connection to the sheet' };
    });
  }

  /* ---------------- icons ---------------- */
  var ICON_NOW = '<svg viewBox="0 0 30 38" aria-hidden="true"><g fill="none" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"><circle cx="15" cy="19" r="4.4"/><path d="M7.4 11.4a11.6 11.6 0 0 0 0 15.2M22.6 11.4a11.6 11.6 0 0 1 0 15.2"/></g></svg>';
  var ICON_DOC = '<svg viewBox="0 0 30 38" aria-hidden="true"><rect x="1.4" y="1.4" width="27.2" height="35.2" rx="4.6" fill="none" stroke="' + C.ink + '" stroke-width="2.8"/><path d="M8 12.5h14M8 19h14M8 25.5h9" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
  var ICON_BACK = '<svg viewBox="0 0 34 34" aria-hidden="true"><path d="M23 1.5 6.5 17 23 32.5" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_CHEV = '<svg class="chev" viewBox="0 0 34 34" aria-hidden="true"><path d="M11 3 24 17 11 31" fill="none" stroke="' + C.label + '" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_TICK = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M11 23.5 19 31.5 34 15" fill="none" stroke="' + C.ok + '" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_DASH = '<svg viewBox="0 0 45 45" aria-hidden="true"><path d="M14 22.5h17" fill="none" stroke="' + C.label + '" stroke-width="3.4" stroke-linecap="round"/></svg>';
  var ICON_CLOSE = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M11 11l18 18M29 11L11 29" fill="none" stroke="#fff" stroke-width="3.6" stroke-linecap="round"/></svg>';
  var ICON_CLOCK = '<svg viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="11.2" fill="none" stroke="' + C.label + '" stroke-width="2.1"/><path d="M13 6.6v6.9l4.3 2.6" fill="none" stroke="' + C.label + '" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICON_SCAN = '<svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9.5A6 6 0 0 1 9.5 3.5H15"/><path d="M31 3.5h5.5a6 6 0 0 1 6 6V15"/><path d="M42.5 31v5.5a6 6 0 0 1-6 6H31"/><path d="M15 42.5H9.5a6 6 0 0 1-6-6V31"/></g><rect x="16.5" y="16.5" width="13" height="13" rx="3.4" fill="currentColor"/></svg>';
  var ICON_NOENTRY = '<svg viewBox="0 0 34 34" aria-hidden="true"><circle cx="17" cy="17" r="12.2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M8.7 25.3 25.3 8.7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  var ICON_UNDO = '<svg viewBox="0 0 34 34" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M7.6 17a9.4 9.4 0 0 1 16-6.7l3.2 3.1"/><path d="M26.8 5.6v8.1h-8.1"/><path d="M26.4 17a9.4 9.4 0 0 1-16 6.7L7.2 20.6"/><path d="M7.2 28.4v-8.1h8.1"/></g></svg>';

  /* ---------------- views ---------------- */
  /* Minutes since a lecture started. A lecture from an earlier day counts as
     older than a day, so a forgotten one keeps showing as a warning. */
  function minutesSinceStart(s) {
    var parts = String(s.field_3 || '0:00').split(':');
    var start = (parseInt(parts[0], 10) || 0) * 60 + (parseInt(parts[1], 10) || 0);
    var now = new Date();
    var nowM = now.getHours() * 60 + now.getMinutes();
    var day = String(s.field_2 || '');
    var today = todayISO();
    if (day === today) return nowM - start;
    var diff = Math.round((new Date(today + 'T00:00:00') - new Date(day + 'T00:00:00')) / 86400000);
    if (!isFinite(diff)) return nowM - start;
    return diff * 1440 + (nowM - start);
  }

  /* Every lecture that has not been ended, newest first. */
  function liveSessions() {
    return sessionsInScope().filter(function (s) { return !isEnded(s); })
      .sort(function (a, b) { return minutesSinceStart(a) - minutesSinceStart(b); });
  }

  /* Check-ins per lecture: what this device recorded, plus what the sheet says
     for the same lecture and date (other doctors' phones write there). */
  function checkinCountFor(s, sheetRows) {
    var local = attendanceFor(s.Id).length;
    if (!sheetRows || !sheetRows.length) return local;
    var seen = {}, n = 0;
    attendanceFor(s.Id).forEach(function (a) { seen[String(a.field_1 || '').trim()] = 1; });
    sheetRows.forEach(function (r) {
      if (String(r.lecture || '') !== String(s.field_1 || '')) return;
      if (String(r.date || '') !== String(s.field_2 || '')) return;
      var sid = String(r.studentId || '').trim();
      if (!sid || seen[sid]) return;
      seen[sid] = 1;
      n++;
    });
    return local + n;
  }

  /* The last check-in of every doctor today: the local rows (with the doctor
     taken from their lecture) and the sheet rows, which carry it directly. */
  function lastCheckinByDoctor(sheetRows) {
    var today = todayISO();
    var byId = {};
    function put(id, name, hm) {
      if (!id && !name) return;
      var k = String(id || name);
      if (!byId[k] || String(hm) > String(byId[k].hm)) byId[k] = { id: id, name: name, hm: hm };
    }
    sessionsInScope().forEach(function (s) {
      if (String(s.field_2) !== today) return;
      attendanceFor(s.Id).forEach(function (a) {
        put(s.DoctorId || s.DoctorName, s.DoctorName || '', a.field_3);
      });
    });
    (sheetRows || []).forEach(function (r) {
      if (String(r.date || '') !== today) return;
      put(r.doctorId || r.doctor, r.doctor || '', r.time);
    });
    return Object.keys(byId).map(function (k) { return byId[k]; })
      .sort(function (a, b) { return String(b.hm).localeCompare(String(a.hm)); });
  }

  function nowSummary(sheetRows) {
    var live = liveSessions();
    var late = live.filter(function (s) { return minutesSinceStart(s) > 120; });
    return { live: live, late: late, count: live.length };
  }

  /* The one-line card at the top of Home. Admin and Supervisor only. */
  /* The Live now permission: an Admin always sees it, everyone else needs the
     Live now cell in the Doctors tab to say Yes. */
  function canSeeNow() {
    if (!meVerified()) return false;
    if (roleOf() === 'Admin') return true;
    return !!(db.me && db.me.live);
  }

  function nowCard() {
    if (!canSeeNow()) return '';
    var sum = nowSummary(nowState.rows);
    var warn = sum.late.length ? '<span class="nowwarn">' + sum.late.length + ' over 2h</span>' : '';
    return '<a class="nowcard' + (sum.count ? ' on' : '') + '" data-nav="now" href="#">' +
      '<span class="nowdot"></span>' +
      '<span class="nowtext"><b>Live lectures now: ' + sum.count + '</b>' + warn + '</span>' +
      '<span class="chev">' + ICON_CHEV + '</span></a>';
  }

  function renderNow() {
    if (!canSeeNow()) {
      toast('Live lectures are not switched on for your ID. Ask an admin.', 'err');
      return renderHome();
    }
    var rows = nowState.rows;
    var sum = nowSummary(rows);
    var lectureRows = sum.live.map(function (s) {
      var mins = minutesSinceStart(s);
      var late = mins > 120;
      var n = checkinCountFor(s, rows);
      return '<li class="nowrow' + (late ? ' late' : '') + '">' +
        '<span class="avatar">' + esc(initials(s.DoctorName || 'Doctor')) + '</span>' +
        '<div class="who"><h2>' + (s.DoctorName ? datum(s.DoctorName) : I18N.t('Doctor')) + '</h2>' +
        '<p>' + datum(sessionName(s)) + ' &middot; ' + esc(fmtDateShort(s.field_2)) + ui(' &middot; started ',' &middot; بدأت الساعة ') + clockLabel(s.field_3) + '</p></div>' +
        '<span class="nowcount"><b>' + n + '</b> in</span></li>';
    }).join('') || '<li class="nonote">No lecture is running right now.</li>';

    var warnings = sum.late.map(function (s) {
      /* bdi keeps an Arabic name from re-ordering the English sentence around it. */
      return '<li class="nowwarnrow">' + (s.DoctorName ? datum(s.DoctorName) : I18N.t('A doctor')) + ui(' started ', ' بدأ ') +
        datum(sessionName(s)) + ui(' at ', ' الساعة ') + clockLabel(s.field_3) + ui(' and never ended it (', ' ولسه مفتوحة (من ') +
        Math.floor(minutesSinceStart(s) / 60) + ui('h ago).', ' ساعة).') + '</li>';
    }).join('');

    var last = lastCheckinByDoctor(rows).map(function (d) {
      return '<li class="nowrow"><span class="avatar">' + esc(initials(d.name || 'Doctor')) + '</span>' +
        '<div class="who"><h2>' + (d.name ? datum(d.name) : I18N.t('Doctor')) + '</h2><p>ID ' + esc(d.id || '') + '</p></div>' +
        '<span class="nowcount">' + esc(fmtHM(d.hm)) + '</span></li>';
    }).join('') || '<li class="nonote">No check-ins today yet.</li>';

    var sheetLine = !cloudOn()
      ? 'Only this device is counted. Connect Google Sheets to include the other doctors.'
      : (nowState.loading ? 'Reading the sheet\u2026'
        : (nowState.error ? 'The sheet could not be read: ' + esc(nowState.error)
          : 'Includes the check-ins other doctors sent to the sheet.'));

    app.innerHTML =
      '<main class="screen sheets settings now">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Live lectures now', 'محاضرات شغالة دلوقتي')) + '</h1><p>' + esc(fmtDateLong()) + '</p></div>' +
        '</div>' +
        '<section class="cloudcard"><p class="cstat' + (sum.count ? '' : ' bad') + '">' +
          (sum.count ? sum.count + ' lecture' + (sum.count === 1 ? '' : 's') + ' running' : 'Nothing is running now') +
        '</p><p class="cline">' + sheetLine + '</p></section>' +
        (warnings ? '<section class="cloudcard warnbox"><p class="cstat bad">Started over 2 hours ago, never ended</p>' +
          '<ul class="nowwarnlist">' + warnings + '</ul></section>' : '') +
        '<div class="section-head"><span class="accent"></span><span class="label">RUNNING NOW</span></div>' +
        '<ul class="list">' + lectureRows + '</ul>' +
        '<div class="section-head"><span class="accent"></span><span class="label">LAST CHECK-IN PER DOCTOR TODAY</span></div>' +
        '<ul class="list">' + last + '</ul>' +
      '</main>';

    if (cloudOn() && !nowState.loading && !nowState.at) loadNowSheet();
  }

  /* One read of the sheet, when the screen opens, and only for an Admin or a
     Supervisor. Nothing is written and no phone is polled. */
  function loadNowSheet() {
    if (!cloudOn() || !canSeeNow()) return;
    nowState.loading = true;
    nowState.at = Date.now();
    /* The sheet reads this action as an Admin, or as a Supervisor whose own
       department is the answer, and it knows which by the Doctor ID on the
       call. Sent without one it refuses the read, so the screen says the sheet
       did not answer. */
    cloudGet('attendance', whoParam()).then(function (j) {
      nowState.loading = false;
      nowState.error = '';
      nowState.rows = (j && j.rows) || [];
      if (route.name === 'now') renderNow();
    }, function (e) {
      nowState.loading = false;
      nowState.error = (e && e.message) || 'Could not reach the sheet';
      nowState.rows = nowState.rows || [];
      if (route.name === 'now') renderNow();
    });
  }


  /* ---------------- help screens ----------------
     Two reference screens a doctor can read on the phone, offline: what to
     check before a lecture, and the fix for each message the app can show. */
  /* Two lines each: what it looks like, and what to do. The rest of the
     troubleshooting moved to the printed guide, because a doctor standing in a
     lecture hall cannot read eight cards of the same weight. */
  var HELP_BEFORE = [
    { t: "Check before you start", items: [
      "Settings: Google Sheets is connected, and Sync students now was tapped today.",
      "Start Lecture: the roster is the right one, and its expected count is the class.",
      "Camera allowed, phone charged, screen lock long enough."
    ] },
    { t: "The first minute", items: [
      "Name the lecture, choose its roster, start.",
      "Scan the card or type the ID. Check the name and the count after each one."
    ] }
  ];

  var HELP_ISSUES = [
    { t: "Camera does not open", items: [
      "The screen stays black, or the app says the camera is blocked.",
      "Allow the camera for this site, close other apps using it, then open Scan again."
    ] },
    { t: "The code is not reading", items: [
      "The camera is on, but the card is not picked up.",
      "Keep the whole code inside the box, steady, with enough light. If it still fails, type the student ID."
    ] },
    { t: "No sound or vibration", items: [
      "A student is added and you hear nothing.",
      "Check the name and the count on screen. Tap the screen once, and check the phone\u2019s silent switch."
    ] },
    { t: "Blank screen", items: [
      "The app opens to an empty screen.",
      "Open the link in a normal browser tab. If a new-version bar appears, tap it. Do not clear site data: it deletes the lectures on the phone."
    ] },
    { t: "Check-ins waiting to sync", items: [
      "A strip says check-ins are waiting.",
      "Tap the strip to retry. They stay on the phone until the sheet answers."
    ] },
    { t: "Fewer students than the class", items: [
      "The count is lower than the roster.",
      "Check the lecture\u2019s roster. If the sheet is connected, open Settings and tap Sync students now."
    ] }
  ];

  /* One line to the guide and the admin, instead of a card of instructions. */
  var HELP_ISSUES_TAIL = "Anything else: the printed guide, or ask your admin.";

  var HELP_AFTER = [
    "Tap End Lecture when attendance is finished. The lecture stays available to view or export.",
    "Open Attendance sheets, choose the lecture and tap Export sheet (xlsx). Keep this copy even if Google Sheets is connected."
  ];

  /* The three sections the student page shows, word for word: the common
     problems, how the page is used, and the warnings about fraud. The same copy
     is in tools/student-spot/student.js (HELP), because the doctor's own tile
     and the student's own tiles are the same instructions. Change one, change
     the other. */
  var GUIDE = [
    { kind: "faq", t: ["Common problems, and what to do", "مشاكل شائعة وحلولها"], items: [
        { en: "My number is not on the list", ar: "رقمي غير موجود في القائمة",
          enb: "Check the number you typed first. If it is right, speak to the doctor before the lecture ends so he can add you to the roster.",
          arb: "راجع الرقم الذي أدخلته أولًا. إذا كان صحيحًا، فراجع الدكتور قبل نهاية المحاضرة لتسجيلك في كشف المحاضرة." },
        { en: "I tapped and no confirmation appeared", ar: "ضغطت ولم يظهر تأكيد",
          enb: "Wait for the check to finish. If \"your attendance is recorded\" does not appear, reload the page and try again.",
          arb: "انتظر حتى تنتهي رسالة التحقق. إذا لم تظهر رسالة «تم تسجيل حضورك»، فحدّث الصفحة وأعد المحاولة." },
        { en: "It says \"no lecture is open now\"", ar: "ظهرت رسالة «لا توجد محاضرة مفتوحة الآن»",
          enb: "The doctor has not opened registration yet. Wait a little and reload. If you are in the hall and it is still closed, that is the doctor's side.",
          arb: "لم يفتح الدكتور التسجيل بعد. انتظر قليلًا ثم حدّث الصفحة. إن كنت داخل القاعة ولم يُفتح التسجيل، فذلك شأن الدكتور." },
        { en: "It says registration is closed or the time is over", ar: "ظهرت رسالة أن التسجيل مغلق أو أن الوقت انتهى",
          enb: "The window has ended. A tap after it closes is refused, or recorded as late with the time it was taken, and the doctor sees that.",
          arb: "انتهت مدة التسجيل. يُرفض التسجيل بعد الإغلاق، أو يُسجَّل متأخرًا بوقت الضغط ويظهر ذلك للدكتور." },
        { en: "Location does not work", ar: "خدمة الموقع لا تعمل",
          enb: "Turn location on in the phone, allow the browser to use it, then tap the button again.",
          arb: "فعّل خدمة الموقع في الهاتف، واسمح للمتصفح باستخدامها، ثم أعد الضغط على زر التسجيل." },
        { en: "It says I am outside the hall", ar: "ظهرت رسالة أنك خارج نطاق القاعة",
          enb: "Move closer to where the lecture is and tap again. A tap from outside the radius does not count as attendance.",
          arb: "اقترب من مكان المحاضرة ثم أعد الضغط. التسجيل من خارج النطاق لا يُحتسب حضورًا." },
        { en: "I tapped twice", ar: "ضغطت مرتين",
          enb: "The second tap confirms the first; it is not a second registration. A repeat is refused with a clear message.",
          arb: "الضغطة الثانية تأكيد للحضور وليست تسجيلًا مكررًا. والتسجيل المكرر يرفضه التطبيق برسالة واضحة." },
        { en: "There is no internet", ar: "لا يوجد اتصال بالإنترنت",
          enb: "The tap is kept on your phone and sent by itself when the network comes back. It counts from the time you tapped, not the time it was sent.",
          arb: "يُحفظ التسجيل على هاتفك ويُرسل تلقائيًا عند عودة الشبكة. ويُحتسب بوقت الضغط، لا بوقت الإرسال." }
    ] },
    { kind: "steps", t: ["How to use the page", "تعليمات الاستخدام"], items: [
        { en: "Open the lecture link on your phone while you are in the hall.", ar: "افتح رابط المحاضرة من هاتفك، وأنت داخل القاعة." },
        { en: "Type your student number in the field. The name comes from the list.", ar: "اكتب رقم الطالب في الحقل المخصص. يظهر الاسم من القائمة." },
        { en: "Tap \"I am here\" while registration is open.", ar: "اضغط زر «أنا هنا» أثناء فتح التسجيل." },
        { en: "Tap \"I confirmed\" to confirm you are in the hall.", ar: "اضغط «أكدت حضوري» لتأكيد وجودك في القاعة." },
        { en: "Make sure \"your attendance is recorded\" appears. If it says the tap is waiting for the network, it is saved and will be sent by itself.", ar: "تأكد من ظهور رسالة «تم تسجيل حضورك». وإذا ظهر أن التسجيل بانتظار الشبكة، فهو محفوظ وسيُرسل تلقائيًا." },
        { en: "Check the time and the distance on the screen. If the distance is outside the radius, register again from inside the hall.", ar: "راجع الوقت والمسافة المعروضين على الشاشة. وإذا ظهرت مسافة خارج النطاق، فأعد التسجيل من داخل القاعة." }
    ] },
    { kind: "warn", t: ["Warnings about attendance fraud", "تحذيرات من الغش في الحضور"], items: [
        { en: "Registering for a classmate.", ar: "التسجيل بالنيابة عن زميل.",
          enb: "The app refuses more than one student from the same phone in the same lecture. Anyone who does it exposes himself to disciplinary action under the approved rules.",
          arb: "يرفض التطبيق تسجيل أكثر من طالب من هاتف واحد في المحاضرة نفسها. ومن يفعل ذلك يُعرض نفسه للمساءلة التأديبية وفق اللوائح المعتمدة." },
        { en: "Sharing the lecture link with someone outside the hall.", ar: "مشاركة رابط المحاضرة مع من ليس داخل القاعة.",
          enb: "The registration is reviewed and cancelled, and the person who shared the link faces disciplinary action.",
          arb: "يُعرض التسجيل للمراجعة ويُلغى، ويُعرض صاحب الرابط للمساءلة التأديبية." },
        { en: "Faking the location, or using an app that changes it.", ar: "تزييف الموقع أو استخدام تطبيقات تغيير الموقع.",
          enb: "The registration is refused and the student is referred to the discipline committee.",
          arb: "يُرفض التسجيل، ويُحال الطالب إلى لجنة الانضباط." },
        { en: "Registering from outside the hall.", ar: "التسجيل من خارج القاعة.",
          enb: "It does not count as attendance, even when the app says the tap was saved.",
          arb: "لا يُحتسب حضورًا، حتى لو ظهرت رسالة أن التسجيل حُفظ." },
        { en: "Using a classmate's phone.", ar: "استخدام هاتف زميل.",
          enb: "The app refuses the registration, and both students face disciplinary action.",
          arb: "يرفض التطبيق التسجيل، ويُعرض الطالبان للمساءلة التأديبية." },
        { en: "Changing the phone clock, or trying to register after the window closed.", ar: "التلاعب بوقت الهاتف أو محاولة التسجيل بعد إغلاق النافذة.",
          enb: "The real time of the tap is recorded, the registration is reviewed, and the student faces disciplinary action.",
          arb: "يُسجَّل وقت الضغط الفعلي، ويُعرض التسجيل للمراجعة، ويُعرض الطالب للمساءلة التأديبية." }
    ] }
  ];

  /* The doctor's copy of that page: three cards, the same words the student
     reads, so a doctor can answer "what does my page say" without leaving the
     app. Reached from the fourth tile on Home. */
  function renderGuide() {
    var ar = I18N.lang() === 'ar';
    var cards = GUIDE.map(function (sec) {
      var body;
      if (sec.kind === 'steps') {
        body = '<ol class="gsteps">' + sec.items.map(function (x, i) {
          return '<li><b class="gnum">' + (i + 1) + '</b><span>' + esc(ar ? x.ar : x.en) + '</span></li>';
        }).join('') + '</ol>';
      } else if (sec.kind === 'warn') {
        body = '<ul class="glist">' + sec.items.map(function (x) {
          return '<li><b>' + esc(ar ? x.ar : x.en) + '</b>' +
            '<span>' + esc(ar ? x.arb : x.enb) + '</span></li>';
        }).join('') + '</ul>';
      } else {
        body = '<dl class="glist">' + sec.items.map(function (x) {
          return '<dt>' + esc(ar ? x.ar : x.en) + '</dt>' +
            '<dd>' + esc(ar ? x.arb : x.enb) + '</dd>';
        }).join('') + '</dl>';
      }
      return '<section class="hcard"><p class="hstep">' + esc(ar ? sec.t[1] : sec.t[0]) + '</p>' + body + '</section>';
    }).join('');
    app.innerHTML =
      '<main class="screen sheets help guide">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Instructions', 'التعليمات')) + '</h1>' +
            '<p>' + esc(ui('What the student page says, word for word', 'نفس الكلام اللي صفحة الطالب بتقوله، بالحرف')) + '</p></div>' +
        '</div>' +
        '<div class="helplist">' + cards + '</div>' +
      '</main>';
  }

  /* One help screen: the steps around a lecture, then the messages a doctor
     actually meets. The two screens shared most of their advice, so they are
     one list in one place. */
  function renderHelp() {
    var cards = function (list, from) {
      return list.map(function (g, i) {
        var head = '<p class="hstep"><span class="hnum">' + (from + i) + '</span>' + esc(g.t || g.p) + '</p>' +
          (g.msg ? '<p class="hmsg">' + esc(g.msg) + '</p>' : '');
        var items = (g.items || g.fix || []).map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
        return '<section class="hcard">' + head + '<ol class="hlist">' + items + '</ol></section>';
      }).join('');
    };
    var afterCard = '<section class="hcard">' +
      '<p class="hstep"><span class="hnum">' + (HELP_BEFORE.length + 1) + '</span>' + esc(ui('After the lecture', 'بعد المحاضرة')) + '</p>' +
      '<ol class="hlist">' + HELP_AFTER.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' +
      '</section>';
    /* The two rules that answer the two questions asked most: why the figure
       is not the whole class, and where a check-in goes before it reaches the
       sheet. Both used to sit on Home and in Settings. */
    var notes = '<section class="hcard">' +
      '<p class="hstep"><span class="hnum">i</span>' + esc(ui('Two rules worth knowing', 'قاعدتين تستاهل تعرفهم')) + '</p>' +
      '<ol class="hlist">' +
        '<li>' + esc(ui('Class attendance counts against each lecture\u2019s roster.', 'حضور كل محاضرة بيتحسب على كشفها.')) + '</li>' +
        '<li>' + esc(ui('Attendance stays on this device. To sync new check-ins, use the Web App link and App Key from your admin.', 'الحضور بيتحفظ على الجهاز ده. لمزامنة التسجيلات الجديدة، استخدم لينك تطبيق الويب ومفتاح التطبيق من الأدمن.')) + '</li>' +
      '</ol></section>';

    app.innerHTML =
      '<main class="screen sheets help">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Before the lecture and after it', 'قبل المحاضرة وبعدها')) + '</h1>' +
            '<p>' + esc(ui('Five minutes before the students come in, and what to do if something goes wrong.',
              'خمس دقايق قبل ما الطلاب يدخلوا، وإيه اللي تعمله لو حصلت مشكلة.')) + '</p></div>' +
        '</div>' +
        '<div class="helplist">' +
          '<p class="hgroup">' + esc(ui('Before and after', 'قبل وبعد')) + '</p>' +
          cards(HELP_BEFORE, 1) + afterCard +
          '<p class="hgroup">' + esc(ui('Common issues', 'مشاكل شائعة')) + '</p>' +
          cards(HELP_ISSUES, 1) +
          '<p class="hnote">' + esc(HELP_ISSUES_TAIL) + '</p>' +
          notes +
        '</div>' +
      '</main>';
  }

  /* A frozen doctor keeps the app working on the phone, but nothing they
     record reaches the sheet. Saying nothing would let them finish a lecture
     believing the record is safe, so the warning sits at the top of Home. */
  function frozenNote() {
    if (!db.me || String(db.me.status || '') !== 'Frozen') return '';
    return '<section class="frozenbar">' +
      '<p class="fhead">Your account is frozen</p>' +
      '<p class="ftext">You can still record attendance on this phone, but nothing reaches the sheet. ' +
        'Send this to the admin and ask them to restore it.</p>' +
      (db.me.statusNote ? '<p class="fnote">' + esc(db.me.statusNote) + '</p>' : '') +
      '</section>';
  }

  /* The groups the signed-in doctor teaches, as the sheet says. Empty means
     every group: an older sheet, or an admin who teaches the whole year. */
  function myGroups() {
    var map = db.groups || {};
    var id = db.me && db.me.id ? String(db.me.id).toLowerCase() : '';
    var list = id && map[id] ? map[id] : [];
    return Array.isArray(list) ? list : [];
  }

  function homeDayTotals(today) {

    var cancelled = cancelledMap();
    var lectures = new Map();
    var people = new Set();
    var expected = 0, present = 0;
    today.forEach(function (s) {
      if (cancelled[String(s.Id)]) return;
      var want = new Set(expectedIds(s));
      lectures.set(String(s.Id), { expected: want, present: new Set() });
      expected += want.size;
    });
    db.attendance.forEach(function (a) {
      var lecture = lectures.get(sessionOfKey(a.SessionStudentKey));
      var id = String(a.field_1 || '').trim();
      if (!lecture || !id) return;
      people.add(id);
      if (lecture.expected.has(id) && !lecture.present.has(id)) {
        lecture.present.add(id);
        present++;
      }
    });

    // Count each person once for the day, but each expected attendance once
    // per lecture for the ratio. One person's two lectures are two places.
    return { people: people.size, present: present, expected: expected };
  }

  function homeDaySummary(today, counts) {
    if (!today.length) return ''; // The lecture list already explains the empty day.
    var expected = counts.expected, present = counts.present;
    var ratio = expected ? present + '/' + expected + ' (' + Math.round(present * 100 / expected) + '%)' : ui('N/A', 'غير متاح');
    var compact = Math.max(expected, counts.people) >= 1000;
    var ratioDetail = expected ? ui('Present out of expected across today’s lectures', 'الحضور من المتوقع في محاضرات النهاردة')
      : ui('No expected attendees', 'مفيش حضور متوقع');
    return '<dl class="day-strip' + (compact ? ' day-strip-compact' : '') + '" data-noi18n aria-label="' + ui('Today on this device', 'النهاردة على الجهاز') + '">' +
      '<div><dt>' + ui('Lectures', 'المحاضرات') + '</dt><dd><bdi>' + today.length + '</bdi></dd></div>' +
      '<div><dt title="' + ui('Unique people checked in today', 'عدد الأشخاص اللي سجّلوا النهاردة بدون تكرار') + '">' + ui(compact ? 'People' : 'Checked in', 'سجّلوا') + '</dt><dd><bdi>' + counts.people + '</bdi></dd></div>' +
      '<div><dt title="' + ratioDetail + '">' + ui(compact ? 'Rate' : 'Present', 'الحضور') + '</dt><dd><bdi id="dayRatio" dir="' + (expected ? 'ltr' : 'auto') + '">' + ratio + '</bdi></dd></div>' +
      '</dl>';
  }

  /* ---------------- cancelling a lecture ----------------
     One control wherever a lecture is listed, and one dialog behind it. The
     reason is asked for because the record it leaves is the answer to "why is
     this lecture outside the numbers?" on the accreditation report. */
  function cancelBtnHtml(s, where) {
    if (!canCancelLecture(s)) return '';
    var req = cancelReqGet(s.Id);
    var on = isCancelled(s);
    /* A request that is still waiting is the state of the lecture: the row says
       so, and offers no second request for the same lecture. */
    /* The waiting state is the lecture's own pill, drawn inside the card; the
       row needs no second control for a lecture that is already asked about. */
    if (!isAdmin() && req && req.status === 'pending') return '';
    var label = on ? ui('Restore this lecture', 'رجّع المحاضرة دي')
      : (isAdmin() ? ui('Cancel this lecture', 'الغِ المحاضرة دي')
        : ui('Request cancellation', 'طلب إلغاء المحاضرة'));
    return '<button class="lectcancel' + (on ? ' on' : '') + (where ? ' ' + where : '') +
      '" data-cancellect="' + esc(String(s.Id)) + '" type="button" title="' + esc(label) +
      '" aria-label="' + esc(label) + '">' + (on ? ICON_UNDO : ICON_NOENTRY) + '</button>';
  }
  function bindCancelButtons(after) {
    [].slice.call(document.querySelectorAll('[data-cancellect]')).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var s = sessionById(b.getAttribute('data-cancellect'));
        if (!s) return;
        if (!canCancelLecture(s)) {
          toast(ui('Only the doctor who owns this lecture, or an Admin, can cancel it.',
            'إلغاء المحاضرة متاح لدكتور المحاضرة أو الأدمن بس.'), 'err');
          return;
        }
        if (isCancelled(s)) {
          restoreLecture(s);
          toast(ui('Lecture restored', 'المحاضرة رجعت'), 'ok');
          after();
          return;
        }
        if (isAdmin()) openCancelSheet(s, after);
        else openCancelRequestSheet(s, after);
      });
    });
  }
  function closeCancelSheet() {
    var w = document.getElementById('cancelWrap');
    if (w && w.parentNode) w.parentNode.removeChild(w);
  }
  function openCancelSheet(s, after) {
    closeCancelSheet();
    var name = sessionName(s);
    var line = name + (s.field_2 ? ' \u00b7 ' + fmtDateShort(s.field_2) : '') +
      (sessionCourse(s) ? ' \u00b7 ' + sessionCourse(s) : '');
    var wrap = document.createElement('div');
    wrap.id = 'cancelWrap';
    wrap.className = 'sheetwrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', ui('Cancel this lecture?', 'إلغاء المحاضرة؟'));
    wrap.innerHTML =
      '<div class="sheetbg" data-cancelclose="1"></div>' +
      '<div class="sheetbox cancelsheet">' +
        '<h2>' + esc(ui('Cancel this lecture?', 'إلغاء المحاضرة؟')) + '</h2>' +
        '<p class="sheetsub">' + esc(line) + '</p>' +
        '<p class="cancelwhy">' + esc(ui(
          'Cancelling takes this lecture out of every percentage: it leaves the denominator, and any absence recorded in it is withdrawn as if it had never been recorded. It stays listed as cancelled, with who cancelled it, when and why.',
          'الإلغاء بيطلّع المحاضرة من كل النسب: بتخرج من المقام، وأي غياب اتسجل فيها يتشال كأنه ما اتسجلش. وبتفضل مذكورة كملغاة، ومعاها مين ألغاها وامتى وليه.')) + '</p>' +
        '<label for="cancelReason">' + esc(ui('Reason (recorded in the report)', 'السبب (بيتسجل في التقرير)')) + '</label>' +
        '<textarea id="cancelReason" rows="2" placeholder="' + esc(ui(
          'For example: the lecturer was unwell and the lecture was moved',
          'مثلاً: الدكتور كان عيان والمحاضرة اتأجلت')) + '"></textarea>' +
        '<p class="hint">' + esc(ui('A reason is required: it is what an accreditation reviewer reads.',
          'السبب مطلوب: ده اللي بيقراه مراجع الاعتماد.')) + '</p>' +
        '<div class="actions">' +
          '<button class="ghost" id="cancelNo" type="button">' + esc(ui('Keep lecture', 'سيبها')) + '</button>' +
          '<button class="primary danger" id="cancelYes" type="button" disabled>' + esc(ui('Cancel lecture', 'الغِ المحاضرة')) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    var ta = document.getElementById('cancelReason');
    var yes = document.getElementById('cancelYes');
    var no = document.getElementById('cancelNo');
    no.addEventListener('click', closeCancelSheet);
    wrap.querySelector('.sheetbg').addEventListener('click', closeCancelSheet);
    ta.addEventListener('input', function () { yes.disabled = !ta.value.trim(); });
    yes.addEventListener('click', function () {
      var reason = ta.value.trim();
      if (!reason) return;
      closeCancelSheet();
      cancelLecture(s, reason);
      if (after) after();
      toastAction(ui('Lecture cancelled', 'المحاضرة اتلغت'), ui('Undo', 'رجّع'), function () {
        restoreLecture(s);
        if (after) after();
        toast(ui('Lecture restored', 'المحاضرة رجعت'), 'ok');
      });
    });
    setTimeout(function () { try { ta.focus(); } catch (e) { } }, 40);
  }

  /* The doctor's version of the same dialog: he is not cancelling, he is
     asking. The lecture keeps counting until the Admin answers, so the text
     says that instead of promising the lecture is out of the numbers. */
  function openCancelRequestSheet(s, after) {
    closeCancelSheet();
    var name = sessionName(s);
    var line = name + (s.field_2 ? ' \u00b7 ' + fmtDateShort(s.field_2) : '') +
      (sessionCourse(s) ? ' \u00b7 ' + sessionCourse(s) : '');
    var wrap = document.createElement('div');
    wrap.id = 'cancelWrap';
    wrap.className = 'sheetwrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.setAttribute('aria-label', ui('Request a cancellation', 'طلب إلغاء محاضرة'));
    wrap.innerHTML =
      '<div class="sheetbg" data-cancelclose="1"></div>' +
      '<div class="sheetbox cancelsheet">' +
        '<h2>' + esc(ui('Request a cancellation', 'طلب إلغاء محاضرة')) + '</h2>' +
        '<p class="sheetsub">' + esc(line) + '</p>' +
        '<p class="cancelwhy">' + esc(ui(
          'The request goes to the Admin with your reason. The lecture keeps counting in every percentage until the Admin approves it; approving takes it out the way a cancellation does, and rejecting leaves it exactly as it is.',
          'الطلب بيروح للأدمن ومعاه السبب. المحاضرة بتفضل محسوبة في كل النسب لحد ما الأدمن يوافق؛ الموافقة بتطلّعها من الحساب زي الإلغاء، والرفض بيسيبها زي ما هي.')) + '</p>' +
        '<label for="cancelReason">' + esc(ui('Reason for the cancellation (required)', 'سبب الإلغاء (إلزامي)')) + '</label>' +
        '<textarea id="cancelReason" rows="3" placeholder="' + esc(ui(
          'For example: the hall was taken by another exam',
          'مثلاً: القاعة كانت محجوزة لامتحان تاني')) + '"></textarea>' +
        '<p class="hint" id="cancelHint">' + esc(ui('At least 10 characters: it is what the Admin decides on.',
          '10 حروف على الأقل: ده اللي الأدمن بيقرر على أساسه.')) + '</p>' +
        '<div class="actions">' +
          '<button class="ghost" id="cancelNo" type="button">' + esc(ui('Keep lecture', 'سيبها')) + '</button>' +
          '<button class="primary" id="cancelYes" type="button" disabled>' + esc(ui('Send the request', 'ابعت الطلب')) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    var ta = document.getElementById('cancelReason');
    var yes = document.getElementById('cancelYes');
    var no = document.getElementById('cancelNo');
    no.addEventListener('click', closeCancelSheet);
    wrap.querySelector('.sheetbg').addEventListener('click', closeCancelSheet);
    ta.addEventListener('input', function () { yes.disabled = ta.value.trim().length < 10; });
    yes.addEventListener('click', function () {
      var reason = ta.value.trim();
      if (reason.length < 10) return;
      closeCancelSheet();
      var rec = sendCancelRequest(s, reason, function () {
        if (after) after();
        if (rec.queued && cloudOn()) {
          toast(ui('The request is saved on this phone and will be sent when the sheet answers.',
            'الطلب متسجل على الموبايل ده وهيتنشر لما الشيت يرد.'), 'ok');
        } else if (rec.queued) {
          toast(ui('The request is saved on this phone. Connect Google Sheets so the Admin sees it.',
            'الطلب متسجل على الموبايل. وصّل جوجل شيت عشان الأدمن يشوفه.'), 'ok');
        } else {
          toast(ui('Request sent to the Admin', 'الطلب اتبعت للأدمن'), 'ok');
        }
      });
      if (after) after();
    });
    setTimeout(function () { try { ta.focus(); } catch (e) { } }, 40);
  }

  /* The Admin's note when he says no. Optional, but it is what the doctor
     reads, so it gets its own box rather than a browser prompt. */
  function openRejectSheet(key, after) {
    closeCancelSheet();
    var rec = cancelReqGet(key) || {};
    var wrap = document.createElement('div');
    wrap.id = 'cancelWrap';
    wrap.className = 'sheetwrap';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.innerHTML =
      '<div class="sheetbg" data-cancelclose="1"></div>' +
      '<div class="sheetbox cancelsheet">' +
        '<h2>' + esc(ui('Reject the request', 'رفض الطلب')) + '</h2>' +
        '<p class="sheetsub">' + esc((rec.lecture || '') + (rec.doctor ? ' \u00b7 ' + rec.doctor : '')) + '</p>' +
        '<label for="rejectNote">' + esc(ui('A note for the doctor (optional)', 'ملاحظة للدكتور (اختياري)')) + '</label>' +
        '<textarea id="rejectNote" rows="2" placeholder="' + esc(ui('For example: the lecture was held, the record is right',
          'مثلاً: المحاضرة اتقدّمت فعلًا والسجل صح')) + '"></textarea>' +
        '<div class="actions">' +
          '<button class="ghost" id="rejectNo" type="button">' + esc(ui('Back', 'رجوع')) + '</button>' +
          '<button class="primary danger" id="rejectYes" type="button">' + esc(ui('Reject', 'ارفض')) + '</button>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    var ta = document.getElementById('rejectNote');
    document.getElementById('rejectNo').addEventListener('click', closeCancelSheet);
    wrap.querySelector('.sheetbg').addEventListener('click', closeCancelSheet);
    document.getElementById('rejectYes').addEventListener('click', function () {
      var note = ta.value.trim();
      closeCancelSheet();
      decideCancel(key, 'reject', note, after);
    });
    setTimeout(function () { try { ta.focus(); } catch (e) { } }, 40);
  }

  /* ---------------- the Admin's list of requests ---------------- */
  function renderCancelRequests() {
    if (!isAdmin()) {
      toast(ui('Cancellation requests are the Admin\u2019s', 'طلبات الإلغاء للأدمن'), 'err');
      return renderSettings();
    }
    var map = cancelReqMap();
    var all = Object.keys(map).map(function (k) { return map[k]; });
    var pending = all.filter(function (r) { return r && r.status === 'pending'; })
      .sort(function (a, b) { return String(b.at).localeCompare(String(a.at)); });
    var decided = all.filter(function (r) { return r && r.status !== 'pending'; })
      .sort(function (a, b) { return String(b.decidedAt || b.at).localeCompare(String(a.decidedAt || a.at)); })
      .slice(0, 20);
    var card = function (r, live) {
      return '<section class="cloudcard cancelreq">' +
        '<p class="cstat">' + esc(r.lecture || r.key) + '</p>' +
        '<p class="cline">' + esc(r.doctor || r.doctorId || '') +
          (r.at ? ' \u00b7 ' + esc(ui('requested ', 'طلب ')) + esc(fmtWhen(r.at)) : '') + '</p>' +
        '<p class="cancelwhy">' + esc(r.reason || '') + '</p>' +
        (live
          ? '<div class="cactions">' +
            '<button class="cbtn primary" data-approve="' + esc(r.key) + '" type="button">' + esc(ui('Approve', 'موافقة')) + '</button>' +
            '<button class="cbtn ghost" data-reject="' + esc(r.key) + '" type="button">' + esc(ui('Reject', 'رفض')) + '</button>' +
            '</div>'
          : '<p class="cline">' + esc(r.status === 'approved' ? ui('Approved', 'اتوافق عليه') : ui('Rejected', 'اترفض')) +
            (r.decidedBy ? ' \u00b7 ' + esc(r.decidedBy) : '') +
            (r.decidedAt ? ' \u00b7 ' + esc(fmtWhen(r.decidedAt)) : '') +
            (r.note ? ' \u00b7 ' + esc(r.note) : '') + '</p>') +
        '</section>';
    };
    app.innerHTML =
      '<main class="screen sheets settings cancels">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Cancellations', 'طلبات الإلغاء')) + '</h1>' +
            '<p>' + esc(ui('A doctor asks, you decide', 'الدكتور بيطلب، وإنت بتقرر')) + '</p></div>' +
        '</div>' +
        (pending.length
          ? '<p class="grp-label">' + esc(ui('Waiting for your decision', 'مستنية قرارك')) + '</p>' +
            pending.map(function (r) { return card(r, true); }).join('')
          : '<section class="cloudcard"><p class="cstat">' + esc(ui('Nothing is waiting', 'مفيش طلبات مستنية')) + '</p>' +
            '<p class="cline">' + esc(ui('A doctor\u2019s request for a cancellation lands here.',
              'طلب الإلغاء اللي الدكتور بيبعته بيوصل هنا.')) + '</p></section>') +
        (decided.length
          ? '<p class="grp-label">' + esc(ui('Already decided', 'اتقرر فيها')) + '</p>' +
            decided.map(function (r) { return card(r, false); }).join('')
          : '') +
      '</main>';
    [].slice.call(document.querySelectorAll('[data-approve]')).forEach(function (b) {
      b.addEventListener('click', function () {
        decideCancel(b.getAttribute('data-approve'), 'approve', '', function () { renderCancelRequests(); });
      });
    });
    [].slice.call(document.querySelectorAll('[data-reject]')).forEach(function (b) {
      b.addEventListener('click', function () {
        openRejectSheet(b.getAttribute('data-reject'), function () { renderCancelRequests(); });
      });
    });
    cloudPullCancels();
  }

  /* ---------------- the lecture he is running ----------------
     The home screen carries one lecture: the one that is live now. Its three
     counters are the self registration's own numbers for that lecture, read
     from the institution's server, and each one opens the names inside it so he
     can call a student out in the hall. Everything else lives in the archive. */
  var homeStage = { lecture: '', counts: null, students: [], err: '', timer: null };
  function liveSession() {
    var list = todaySessions().filter(function (s) { return !isEnded(s) && !isCancelled(s); });
    return list[0] || null;
  }
  function stageWindowFor(s) {
    /* The window that belongs to this lecture: same course, and the one the
       doctor opened for it. Names are compared without case or spaces. */
    /* The name the doctor typed, which is what the registration screen opens
       the window with; sessionName may be a numbered label for a faculty. */
    /* Only the place product has windows at all: the card product takes its
       attendance on this device and asks the server nothing about them. */
    if (!selfRegOn()) return Promise.resolve(null);
    var want = String(s.field_1 || sessionName(s) || '').trim().toLowerCase();
    if (!want) return Promise.resolve(null);
    return selfRegRequest().then(function (j) {
      var list = (j && j.windows) || [];
      for (var i = 0; i < list.length; i++) {
        if (String(list[i].course || '').trim().toLowerCase() === want) return list[i];
      }
      return null;
    }, function () { return null; });
  }
  function stageRead(s) {
    if (!s) return Promise.resolve(null);
    return stageWindowFor(s).then(function (w) {
      if (!w) { homeStage.counts = null; homeStage.students = []; return null; }
      return cloudGet('lecturestate', 'lecture=' + encodeURIComponent(w.key)).then(function (j) {
        homeStage.lecture = w.key;
        homeStage.session = s.Id;
        homeStage.counts = j.counts || null;
        homeStage.students = j.students || [];
        homeStage.err = '';
        return j;
      });
    }).catch(function () { homeStage.err = 'neterr'; return null; });
  }
  function stageCountsHtml() {
    /* The card product has no server counters: its numbers are the ones this
       device recorded, which is the same record it sends to the sheet. */
    if (!IS_SPOT || demoOn()) {
      var live = liveSession();
      var exp = live ? expectedIds(live) : [];
      var rows = live ? attendanceFor(live.Id) : [];
      var p = presentCount(rows, exp);
      var tot = exp.length;
      return '<div class="lc-counts">' +
        '<button class="lcc ok" type="button" data-count="present"><b>' + p + '</b><span>' + esc(ui('Present', 'حاضر')) + '</span></button>' +
        '<button class="lcc no" type="button" data-count="absent"><b>' + Math.max(0, tot - p) + '</b><span>' + esc(ui('Absent', 'غايب')) + '</span></button>' +
        '<button class="lcc" type="button" data-count="all"><b>' + tot + '</b><span>' + esc(ui('On the list', 'في الكشف')) + '</span></button>' +
        '</div>';
    }
    var c = homeStage.counts;
    var v = function (k) { return c && c[k] != null ? c[k] : '\u2014'; };
    /* The third counter is the one the doctor acts on: a refusal under the
       card product, a registration with no place under the spot product. */
    var thirdKey = IS_SPOT ? 'review' : 'refused';
    var thirdLabel = IS_SPOT ? ui('Needs review', 'محتاج مراجعة') : ui('Refused', 'مرفوض');
    return '<div class="lc-counts">' +
      '<button class="lcc" type="button" data-count="registered"><b>' + v('registered') + '</b><span>' + esc(ui('Registered', 'سجّلوا')) + '</span></button>' +
      '<button class="lcc ok" type="button" data-count="confirmed"><b>' + v('confirmed') + '</b><span>' + esc(ui('Confirmed', 'أكدوا')) + '</span></button>' +
      '<button class="lcc no" type="button" data-count="' + thirdKey + '"><b>' + v(thirdKey) + '</b><span>' + esc(thirdLabel) + '</span></button>' +
      '</div>';
  }
  function presentLine(a, b) {
    return a + ' ' + ui('of', 'من') + ' ' + b + ' ' + ui('present', 'حاضر');
  }
  var COUNT_LABEL = { registered: ['Registered', 'سجّلوا'], confirmed: ['Confirmed', 'أكدوا'], notConfirmed: ['Not confirmed', 'غير مؤكد'], refused: ['Refused', 'مرفوض'], review: ['Needs review', 'محتاج مراجعة'],
    present: ['Present', 'حاضر'], absent: ['Absent', 'غايب'], all: ['On the list', 'في الكشف'] };
  function namesFor(kind) {
    var out = [];
    /* The card product's three lists come off this device. */
    if (kind === 'present' || kind === 'absent' || kind === 'all') {
      var live = liveSession();
      if (!live) return out;
      var exp = expectedIds(live);
      var seen = {};
      attendanceFor(live.Id).forEach(function (a) { seen[String(a.field_1 || '').trim()] = a; });
      if (kind === 'present') {
        return attendanceFor(live.Id).map(function (a) { return { id: a.field_1, name: a.field_2 }; });
      }
      if (kind === 'absent') {
        return exp.filter(function (id) { return !seen[id]; }).map(function (id) {
          var st = studentById(id);
          return { id: id, name: (st && st.Title) || id };
        });
      }
      return exp.map(function (id) {
        var st = studentById(id);
        return { id: id, name: (st && st.Title) || id };
      });
    }
    (homeStage.students || []).forEach(function (x) {
      if (kind === 'notConfirmed' && x.state === 'not-confirmed') out.push(x);
      else if (kind === 'registered' && x.registered) out.push(x);
      else if (kind === 'confirmed' && (x.confirmed || x.state === 'corrected')) out.push(x);
      else if (kind === 'refused' && x.refused) out.push(x);
      else if (kind === 'review' && (x.state === 'review' || (x.noPlace && x.registered && !x.confirmed))) out.push(x);
    });
    return out;
  }
  function openNames(kind) {
    var lab = COUNT_LABEL[kind] || ['', ''];
    var rows = namesFor(kind).map(function (x) {
      return '<li class="nmrow"><span class="avatar">' + esc(initials(x.name || x.id)) + '</span>' +
        '<div class="who"><h2 dir="auto">' + esc(x.name || x.id) + '</h2><p>' + esc(x.id) + '</p></div></li>';
    }).join('') || '<li class="nmempty">' + esc(ui('Nobody here.', 'مفيش حد هنا.')) + '</li>';
    var wrap = document.createElement('div');
    wrap.className = 'sheetwrap nmsheet';
    wrap.innerHTML = '<div class="sheetbg"></div><div class="sheetbox">' +
      '<h2>' + esc(ui(lab[0], lab[1])) + ' \u00b7 ' + namesFor(kind).length + '</h2>' +
      '<ul class="nmlist">' + rows + '</ul>' +
      '<button class="cbtn" type="button" id="nmClose">' + esc(ui('Close', 'اقفل')) + '</button>' +
      '</div>';
    document.body.appendChild(wrap);
    var close = function () { wrap.remove(); };
    wrap.querySelector('.sheetbg').addEventListener('click', close);
    wrap.querySelector('#nmClose').addEventListener('click', close);
  }

  function renderHome() {
    var today = todaySessions();
    var dayCounts = homeDayTotals(today);
    var scopeLine = (myGroups().length
      ? ' &middot; ' + esc(myGroups().join(', '))
      : '');

    if (cloudOn()) { msgPullThrottled(); cancelPullThrottled(); }

    var live = liveSession();
    var cards = (live ? [live] : []).map(function (s) {
      var expected = expectedIds(s);
      var n = presentCount(attendanceFor(s.Id), expected);
      var tot = expected.length;
      var pill = isCancelled(s)
        ? '<span class="pill upcoming">Cancelled</span>'
        : (isEnded(s)
          ? '<span class="pill upcoming">Ended</span>'
          : '<span class="pill open"><i class="dot"></i>LIVE</span>');
      /* A lecture started before rosters existed keeps its device-wide
         denominator, and it is labelled on the sheet screen instead of adding
         a second tag to this line, which ran under the status badge. */
      var legacy = '';
      var same = homeStage.session && homeStage.session === s.Id && homeStage.counts;
      var presentShown = (same && homeStage.counts.present != null) ? homeStage.counts.present : n;
      var totalShown = (same && homeStage.counts.total != null) ? homeStage.counts.total : tot;
      /* The one lecture he is running: prominent, its three counters in front
         of him, and one way in. */
      return '<li class="livecard"><div class="lc-head"><h2>' + codeHtml(sessionName(s)) + '</h2>' + pill + '</div>' +
        '<p class="lc-sub">' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + clockLabel(s.field_3) + '</p>' +
        stageCountsHtml() +
        /* One source for both: when the lecture's own state has answered, the
           present line and the counters above it are the same numbers, so the
           two can never disagree in front of him in the hall. */
        '<p class="lc-foot"><span class="lecture-count" id="lcPresent">' + esc(presentLine(presentShown, totalShown)) + '</span></p>' +
        '<a class="lc-open" data-nav="live:' + s.Id + '" href="#">' + esc(ui('Open the lecture', 'افتح المحاضرة')) + '</a></li>';
    }).join('');

    var empty = live ? '' :
      '<li style="list-style:none;color:var(--secondary-readable);font-size:max(13px, 32 * var(--k));line-height:1.45;padding:calc(4 * var(--k)) calc(6 * var(--k))">' +
        esc(ui('No lecture is running right now.', 'مفيش محاضرة شغالة دلوقتي.')) + '<br>' + esc(ui('Start one, or open the archive for the lectures that ended.', 'ابدأ واحدة، أو افتح الأرشيف للمحاضرات اللي خلصت.')) + '</li>';

    app.innerHTML =
      '<main class="screen home">' +
        frozenNote() +
        '<div class="homerow">' + instMarkup() + '<div class="home-actions">' + languageBtn() + themeBtn() + msgBell() + '</div></div>' +
        '<section class="hero">' +
          '<div class="hero-body">' +
            '<p class="eyebrow">' + fmtDateLong() + '</p>' +
            (PRODUCT_SPEC
              ? '<div class="prod">' + productMark('pmark') +
                '<div class="pnames"><h1 class="title pname">' + esc(productName()) + '</h1>' +
                '<p class="ptag">' + esc(productTag()) + '<i>' + esc(productPlatform()) + '</i></p></div></div>'
              : '<h1 class="title">Attendance</h1>') +
            '<p class="subtitle">' + (I18N.lang() === 'ar' ? nLectures(today.length) + ' النهاردة' : nLectures(today.length) + ' today') + scopeLine + '</p>' +
          '</div>' +
          /* The hero counts the day on this device only. Class attendance is a
             per-lecture figure and lives on the lecture cards, so the two are
             never mixed into one ratio. */
          /* The day's own figure, on this device only. The per-lecture number
             lives on the lecture card and nowhere else, so the two are never
             shown as one ratio. */
          '<div class="statcard">' +
            '<p class="counter"><span class="num">' + dayCounts.people + '</span>' +
              '<span class="rest">' + esc(IS_SPOT
                ? ui('presence taps today on this device', 'حضور بالمكان النهاردة على الموبايل ده')
                : 'checked in today on this device') + '</span></p>' +
          '</div>' +
        '</section>' +
        '<a class="start" data-nav="start" href="#">' +
          '<span class="chip">' + (IS_SPOT
            ? '<svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="3.4"><circle cx="23" cy="23" r="17" opacity=".45"/><circle cx="23" cy="23" r="10" opacity=".75"/></g><circle cx="23" cy="23" r="5" fill="#fff"/></svg>'
            : '<svg viewBox="0 0 46 46" aria-hidden="true"><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 15V9.5A6 6 0 0 1 9.5 3.5H15"/><path d="M31 3.5h5.5a6 6 0 0 1 6 6V15"/><path d="M42.5 31v5.5a6 6 0 0 1-6 6H31"/><path d="M15 42.5H9.5a6 6 0 0 1-6-6V31"/></g><rect x="16.5" y="16.5" width="13" height="13" rx="3.4" fill="#fff"/></svg>') + '</span>' +
          '<span class="label">' + esc(IS_SPOT ? ui('Open a lecture', 'افتح محاضرة') : ui('Start Lecture', 'ابدأ محاضرة')) + '</span>' +
          '<svg class="chev" viewBox="0 0 38 38" aria-hidden="true"><path d="M14 7.5 26 19 14 30.5" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
        '</a>' +
        '<div class="section-head"><span class="accent"></span><span class="label">' + esc(ui('TODAY\u2019S LECTURES', 'محاضرات النهاردة')) + '</span>' +
          '<a class="viewall" data-nav="archive" href="#">' + esc(ui('See all', 'شوف الكل')) + '</a></div>' +
        '<ul class="lectures">' + cards + empty + '</ul>' +
        printBar('homePrint') +
        cloudStaleNote() +
        cloudNote() +
        '<div class="helprow">' +
          '<a class="helptile" data-nav="help" href="#">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.6"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.2 1-1.2 1.8v.3"/><path d="M12 17.2h.01"/></g></svg>' +
            '<span>' + esc(ui('Before the lecture and after it', 'قبل المحاضرة وبعدها')) + '</span></a>' +
          '<a class="helptile" data-nav="help:guide" href="#">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="4.6" y="3.6" width="14.8" height="16.8" rx="2.8"/><path d="M8.4 8.6h7.2M8.4 12h7.2M8.4 15.4h4.6"/></g></svg>' +
            '<span>' + esc(ui('Instructions', '\u0627\u0644\u062a\u0639\u0644\u064a\u0645\u0627\u062a')) + '</span></a>' +
        '</div>' +
        (PRODUCT.show ? '<div class="product-foot">' + productMarkup('prod-foot') + '</div>' : '') +
        homeDoc(today, dayCounts) +
      '</main>';

    if (live) {
      stageRead(live).then(function () {
        var box = document.querySelector('.screen.home .lc-counts');
        if (box) box.outerHTML = stageCountsHtml();
        /* The strip's present number comes from the same fold the card uses,
           so the card and the strip under it can never print two answers. The
           sheet keeps the record it writes on confirmation. */
        var ratioEl = document.getElementById('dayRatio');
        if (ratioEl && homeStage.counts && homeStage.counts.present != null && dayCounts.expected) {
          var sheetHere = presentCount(attendanceFor(live.Id), expectedIds(live));
          var shownP = Math.max(0, dayCounts.present - sheetHere + homeStage.counts.present);
          ratioEl.textContent = shownP + '/' + dayCounts.expected + ' (' + Math.round(shownP * 100 / dayCounts.expected) + '%)';
        }
        var foot = document.getElementById('lcPresent');
        if (foot && homeStage.counts && homeStage.counts.present != null) {
          foot.textContent = presentLine(homeStage.counts.present, homeStage.counts.total != null ? homeStage.counts.total : homeStage.students.length);
        }
        [].forEach.call(document.querySelectorAll('.screen.home .lcc'), function (b) {
          b.addEventListener('click', function () { openNames(b.getAttribute('data-count')); });
        });
      });
    }
    [].forEach.call(document.querySelectorAll('.screen.home .lcc'), function (b) {
      b.addEventListener('click', function () { openNames(b.getAttribute('data-count')); });
    });
    /* The header keeps the three shortcuts — the bell, the language and the
       theme — and Settings carries the full controls for language and theme. */
    var langToggle = document.getElementById('langToggle');
    if (langToggle) langToggle.addEventListener('click', function () {
      changeLanguage(I18N.lang() === 'ar' ? 'en' : 'ar', renderHome, 'langToggle', langToggle);
    });
    var themeToggle = document.getElementById('themeToggle');
    if (themeToggle) themeToggle.addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      I18N.setTheme(dark ? 'light' : 'dark');
      renderHome();
    });
    bindCancelButtons(renderHome);
    bindPrint();
    cloudBindNote();
  }

  /* ---------------- the self registration light ----------------
     The new institution's server answers one question with no key: is a window
     open right now, and is the switch on. The light is that answer and nothing
     else, so it can never be green because this phone guessed: green means the
     server said a window is open, red means it said no, and grey means it did
     not answer at all. */
  var selfReg = { state: '', windows: [], at: 0, timer: null };
  var SELFREG_TIMEOUT = 8000;
  function selfRegUrl() { return String((PROFILE.cloud && PROFILE.cloud.exec) || '').trim(); }
  /* Only a profile that carries the institution's own server shows the light:
     the product profile and the faculty's own build have nothing to ask. */
  /* The trial has no address to ask, but it does have a hall to show: its own
     answer stands in for the server's. */
  function selfRegOn() { return !!(PROFILE.selfReg && (selfRegUrl() || demoOn())); }
  function selfRegRequest() {
    if (demoOn()) return demoAnswer('student_open');
    var u = selfRegUrl(), join = u.indexOf('?') < 0 ? '?' : '&';
    var ctl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) { try { ctl.abort(); } catch (e) { } } }, SELFREG_TIMEOUT);
    var opts = { method: 'GET', cache: 'no-store' };
    if (ctl) opts.signal = ctl.signal;
    /* Its own request, not the app's sheet helper: the key in the address is
       not this app's, and a good answer here must not clear a warning that
       belongs to the doctor's own sheet. */
    return fetch(u + join + 'action=student_open&t=' + Date.now(), opts).then(function (r) {
      clearTimeout(timer);
      return r.text();
    }, function (e) { clearTimeout(timer); throw e; }).then(function (t) {
      var j = null;
      try { j = JSON.parse(String(t || '').replace(/^\)\]\}'\s*/, '').trim()); } catch (e) { j = null; }
      if (!j || typeof j !== 'object') throw new Error('The sheet did not answer with data');
      return j;
    });
  }
  function selfRegRead() {
    if (!selfRegOn()) return Promise.resolve(selfReg);
    return selfRegRequest().then(function (j) {
      var open = ((j && j.windows) || []).filter(function (w) { return w && w.open; });
      selfReg.state = (j && j.enabled === false) ? 'off' : (open.length ? 'open' : 'closed');
      selfReg.windows = open;
      selfReg.at = Date.now();
      return selfReg;
    }).catch(function () {
      selfReg.state = 'unknown';
      selfReg.windows = [];
      selfReg.at = Date.now();
      return selfReg;
    });
  }
  /* Minutes until the window closes, from the server's own close time. */
  function selfRegLeft() {
    var best = 0;
    selfReg.windows.forEach(function (w) {
      var ms = Date.parse(w.closesAt) - Date.now();
      if (ms > 0 && (!best || ms < best)) best = ms;
    });
    return best ? Math.max(1, Math.round(best / 60000)) : 0;
  }
  function selfRegChip() {
    if (!selfRegOn()) return '';
    var s = selfReg.state;
    var cls = s === 'open' ? 'on' : (s === 'closed' || s === 'off' ? 'off' : 'wait');
    var label = s === 'open' ? ui('Registration open', 'التسجيل مفتوح')
      : s === 'off' ? ui('Self registration is off', 'التسجيل الذاتي مقفول')
        : s === 'closed' ? ui('Registration closed', 'التسجيل مقفول')
          : s === 'unknown' ? ui('The sheet is not answering', 'الشيت مش بيرد')
            : ui('Reading the state\u2026', 'بيقرا الحالة\u2026');
    var tail = '';
    if (s === 'open') {
      var m = selfRegLeft();
      if (m) tail = ' \u00b7 ' + m + ui(' min left', ' دقيقة فاضلة');
    }
    return '<span class="srstat ' + cls + '"><i class="srlight" aria-hidden="true"></i>' +
      '<span class="srlbl">' + esc(label) + '</span>' + esc(tail) + '</span>';
  }
  function selfRegPaint() {
    var row = document.querySelector('.screen.live .srrow');
    if (row) row.innerHTML = selfRegChip();
  }
  function selfRegStart() {
    if (!selfRegOn()) return;
    selfRegRead().then(selfRegPaint);
    if (selfReg.timer) return;
    selfReg.timer = setInterval(function () {
      if (!document.querySelector('.screen.live .srrow')) {
        clearInterval(selfReg.timer);
        selfReg.timer = null;
        return;
      }
      selfRegRead().then(selfRegPaint);
    }, 30000);
  }

  /* ------------------------------------------------------------- the spot
     The lecture screen for the place product: no scanner and no ID box. The
     doctor opens the hall for a few minutes, watches the names arrive with
     their three counters, closes it and confirms. Every call here is the same
     server action the registration page uses, so the sheet, the students and
     the record are one set of data under both products, and a doctor who has
     both sees the same names. */
  var spot = { win: null, counts: null, students: [], busy: '', msg: '', minutes: 15, draw: null, err: '', sig: '', timer: null, closeAck: 0 };

  /* Who should be in the room, and how many taps have reached the sheet. The
     doctor sees both, so "close" is never pressed blind while the hall is still
     uploading: the page says how many are missing and asks again. */
  function spotExpected(s) {
    var ids = expectedIds(s);
    return (ids && ids.length) ? ids.length : ((db.students || []).length);
  }
  function spotArrived() {
    return (spot.counts && spot.counts.registered != null) ? Number(spot.counts.registered) : 0;
  }
  function spotMissing(s) { return Math.max(spotExpected(s) - spotArrived(), 0); }
  /* The address without its scheme: the part a doctor reads is the path, and
     the scheme costs eight characters of a 320 px line. */
  function shortUrl(u) { return String(u || '').replace(/^https?:\/\//i, ''); }

  function spotMe() { return encodeURIComponent((db.me && db.me.id) || ''); }
  function spotCall(action, extra) {
    return cloudGet(action, 'id=' + spotMe() + (extra ? '&' + extra : ''));
  }
  function spotStudentUrl() { return location.href.split('#')[0].replace(/[^/]*$/, '') + 'student/'; }
  /* The times the spot screen shows come from the sheet as full timestamps,
     not as the "HH:MM" clock the local record keeps, so they are read here. */
  function spotClock(iso) { return fmtClock(iso); }

  /* What the server knows about this lecture's registration: the window the
     doctor opened for it, and the names inside it. Nothing is kept on the
     phone, so two doctors watching one lecture see one set of numbers. */
  function spotRead(s) {
    return stageWindowFor(s).then(function (w) {
      spot.win = w || null;
      if (!w) { spot.counts = null; spot.students = []; return null; }
      return spotCall('lecturestate', 'lecture=' + encodeURIComponent(w.key)).then(function (j) {
        spot.counts = j.counts || null;
        spot.students = j.students || [];
        return j;
      });
    }).then(function (j) { spot.err = ''; return j; }, function () { spot.err = 'neterr'; return null; });
  }

  /* The five answers a name can carry, in the words the doctor uses. */
  function spotState(x) {
    if (x.state === 'corrected') return 'present';
    if (x.state === 'confirmed') return 'confirmed';
    if (x.state === 'review' || (x.noPlace && x.registered && !x.confirmed)) return 'review';
    if (x.state === 'not-confirmed') return 'notConfirmed';
    if (x.state === 'unsure') return 'unsure';
    if (x.registered) return 'wait';
    return 'absent';
  }

  /* Redraw only when something actually changed, so the screen can keep itself
     current every few seconds without flickering under his hand. */
  function spotPaint(s) {
    var sig = JSON.stringify([spot.win, spot.counts, spot.students, spot.busy, spot.msg, spot.minutes, spot.draw, spot.err]);
    if (sig === spot.sig) return;
    spot.sig = sig;
    renderSpot(s);
  }

  function spotAct(what, s) {
    var win = spot.win;
    if (what === 'open') { spotOpen(s); return; }
    if (!win) return;
    var key = 'window=' + encodeURIComponent(win.key);
    var fail = function (e) {
      spot.busy = ''; spot.msg = (e && e.message) || ui('The sheet did not answer', 'الشيت مش بيرد'); spotPaint(s);
    };
    spot.busy = what; spot.msg = ''; spotPaint(s);
    if (what === 'close') {
      /* Closing is the moment a tap stops being counted as "on its way", so a
         hall that has not finished uploading is said out loud, and the button
         has to be pressed again before the window shuts. */
      var miss = spotMissing(s);
      if (miss > 0 && !spot.closeAck) {
        spot.closeAck = miss;
        spot.busy = '';
        spot.msg = (miss === 1
          ? ui('1 tap has not reached the sheet yet. Press close again to close anyway.',
               '\u0644\u0633\u0647 \u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629 \u0645\u0648\u0635\u0644\u062a\u0634 \u0644\u0644\u0634\u064a\u062a. \u0627\u0636\u063a\u0637 \u0627\u0642\u0641\u0644 \u062a\u0627\u0646\u064a \u0644\u0648 \u0639\u0627\u064a\u0632 \u062a\u0642\u0641\u0644 \u0628\u0631\u0636\u0647.')
          : ui(miss + ' taps have not reached the sheet yet. Press close again to close anyway.',
               '\u0644\u0633\u0647 ' + miss + ' \u0636\u063a\u0637\u0629 \u0645\u0648\u0635\u0644\u062a\u0634 \u0644\u0644\u0634\u064a\u062a. \u0627\u0636\u063a\u0637 \u0627\u0642\u0641\u0644 \u062a\u0627\u0646\u064a \u0644\u0648 \u0639\u0627\u064a\u0632 \u062a\u0642\u0641\u0644 \u0628\u0631\u0636\u0647.'));
        spotPaint(s);
        return;
      }
      spot.closeAck = 0;
      spotCall('closewindow', key).then(function () { spot.busy = ''; return spotRead(s); })
        .then(function () { spotPaint(s); }, fail);
    } else if (what === 'confirm') {
      spotCall('confirmreg', key).then(function (j) {
        spot.busy = '';
        toast(ui('Added ' + (j.added || 0) + ' to attendance', 'نزل ' + (j.added || 0) + ' في الحضور'), 'ok');
        return spotRead(s);
      }).then(function () { spotPaint(s); }, fail);
    } else if (what === 'draw') {
      spotCall('spotdraw', key + '&n=10').then(function (j) {
        spot.busy = ''; spot.draw = (j.students || []);
        return spotRead(s);
      }).then(function () { spotPaint(s); }, fail);
    } else if (what === 'refresh') {
      spot.closeAck = 0;
      spotRead(s).then(function () { spot.busy = ''; spotPaint(s); }, fail);
    }
  }

  /* The doctor's own word at the correction stage: he is standing in front of
     the student, so his decision is the record. */
  function spotCorrect(s, id, state) {
    var win = spot.win;
    if (!win) return;
    spot.busy = 'corr'; spotPaint(s);
    var spec = { lecture: win.key, studentId: id, state: state };
    spotCall('correct', 'data=' + encodeURIComponent(JSON.stringify(spec))).then(function () {
      spot.busy = ''; return spotRead(s);
    }).then(function () { spotPaint(s); }, function (e) {
      spot.busy = ''; spot.msg = (e && e.message) || ui('The sheet did not answer', 'الشيت مش بيرد'); spotPaint(s);
    });
  }

  /* The hall is the rule, so opening registration means standing in it: the
     window carries the place, and every tap is measured from there. */
  function spotOpen(s) {
    if (spot.busy) return;
    spot.busy = 'open'; spot.msg = ''; spotPaint(s);
    var send = function (pos) {
      if (!pos) {
        spot.busy = '';
        spot.msg = ui('We could not read your location. Allow it and try again.',
          'مش قادرين ناخد موقعك. اسمح بالموقع وجرّب تاني.');
        spotPaint(s);
        return;
      }
      var now = Date.now();
      var spec = {
        course: String(sessionName(s) || '').trim(),
        type: String(s.Type || 'lecture'),
        date: String(s.field_2 || '').slice(0, 10) || new Date().toISOString().slice(0, 10),
        opensAt: new Date(now).toISOString(),
        closesAt: new Date(now + spot.minutes * 60000).toISOString(),
        lat: pos.lat, lng: pos.lng, radius: 100, stage: 'register'
      };
      spotCall('openwindow', 'data=' + encodeURIComponent(JSON.stringify(spec))).then(function () {
        spot.busy = ''; return spotRead(s);
      }).then(function () { spotPaint(s); }, function (e) {
        spot.busy = ''; spot.msg = (e && e.message) || ui('The sheet did not answer', 'الشيت مش بيرد'); spotPaint(s);
      });
    };
    if (!navigator.geolocation) { send(null); return; }
    navigator.geolocation.getCurrentPosition(function (p) {
      send({ lat: p.coords.latitude, lng: p.coords.longitude });
    }, function () { send(null); }, { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 });
  }

  function renderSpot(s) {
    var win = spot.win;
    var open = !!(win && win.open);
    var c = spot.counts || {};
    var v = function (k) { return c && c[k] != null ? c[k] : '\u2014'; };
    var MARK = {
      present: [ui('Present', 'كان موجود'), 'ok'],
      confirmed: [ui('Confirmed', 'مؤكد'), 'ok'],
      review: [ui('Needs review', 'محتاج مراجعة'), 'warn'],
      wait: [ui('Waiting', 'مستني'), 'wait'],
      unsure: [ui('Not sure', 'غير متأكد'), 'warn'],
      absent: [ui('Absent', 'غايب'), 'off']
    };
    var rows = (spot.students || []).map(function (x) {
      var st = spotState(x);
      var mk = MARK[st] || MARK.wait;
      var bits = [esc(x.id)];
      if (x.at) bits.push(esc(spotClock(x.at)));
      var fixable = !!win && !open && st !== 'present' && st !== 'confirmed';
      return '<li class="sprow ' + mk[1] + '"><span class="spdot"></span>' +
        '<div class="spwho"><b dir="auto">' + esc(x.name || x.id) + '</b><span>' + bits.join(' &middot; ') + '</span></div>' +
        (fixable
          ? '<button class="spmini" type="button" data-corr="' + esc(x.id) + '">' + esc(ui('He was there', 'كان موجود')) + '</button>'
          : '<span class="spmark ' + mk[1] + '">' + esc(mk[0]) + '</span>') +
        '</li>';
    }).join('') || '<li class="spempty">' + esc(ui('Nobody has registered yet.', 'مفيش حد سجّل لسه.')) + '</li>';

    var head = win
      ? '<div class="sphead"><span class="srstat ' + (open ? 'on' : 'off') + '"><i class="srlight" aria-hidden="true"></i>' +
        '<span class="srlbl">' + esc(open ? ui('Registration open', 'التسجيل مفتوح') : ui('Registration closed', 'التسجيل مقفول')) + '</span></span>' +
        '<p class="sptime">' + esc(spotClock(win.opensAt)) + ' \u2192 ' + esc(spotClock(win.closesAt)) +
        ' &middot; ' + esc(ui('hall radius ', 'نطاق القاعة ') + (win.radius || 100) + ui(' m', ' متر')) + '</p></div>'
      : '<div class="sphead"><span class="srstat off"><i class="srlight" aria-hidden="true"></i>' +
        '<span class="srlbl">' + esc(ui('Registration closed', 'التسجيل مقفول')) + '</span></span></div>';

    var openForm = win ? '' :
      '<p class="spnote">' + esc(ui('Open the hall and the students register from their own phones inside the radius, with a connection or without one. A tap counts by its own time and place.',
        'افتح النطاق والطلبة يسجلوا من موبايلاتهم جوّه النطاق، بالنت أو من غيره. الضغط بيتحسب بوقته ومكانه.')) + '</p>' +
      '<p class="splabel">' + esc(ui('Choose how long', 'اختار المدة')) + '</p>' +
      '<div class="spchips">' + [10, 15, 20, 30].map(function (m) {
        return '<button class="spchip' + (spot.minutes === m ? ' on' : '') + '" type="button" data-min="' + m + '">' +
          m + ' ' + esc(ui('min', 'دقيقة')) + '</button>';
      }).join('') + '</div>' +
      '<button class="spbtn" type="button" data-spot="open"' + (spot.busy ? ' disabled' : '') + '>' +
      esc(spot.busy === 'open' ? ui('Opening\u2026', 'بيفتح\u2026') : ui('Open registration', 'افتح التسجيل')) + '</button>';

    var acts = win
      ? '<div class="spacts">' +
        (open
          ? '<button class="spbtn" type="button" data-spot="close">' + esc(ui('Close registration', 'اقفل التسجيل')) + '</button>'
          : '<button class="spbtn" type="button" data-spot="confirm">' + esc(ui('Add to attendance', 'نزّل الحضور')) + '</button>') +
        '<button class="spbtn ghost" type="button" data-spot="draw">' + esc(ui('Draw 10 students', 'اسحب 10 طلاب')) + '</button>' +
        '<button class="spbtn ghost" type="button" data-spot="refresh">' + esc(ui('Refresh', 'تحديث')) + '</button>' +
        '</div>'
      : '';

    /* The hall in four numbers: who tapped, who the sheet confirmed, who tapped
       without a confirmation, and who was refused. */
    var counters = win
      ? '<div class="spcounts">' +
        '<div class="spn"><b>' + v('registered') + '</b><span>' + esc(ui('Registered', 'سجّلوا')) + '</span></div>' +
        '<div class="spn ok"><b>' + v('confirmed') + '</b><span>' + esc(ui('Confirmed', 'مؤكدين')) + '</span></div>' +
        '<div class="spn"><b>' + v('notConfirmed') + '</b><span>' + esc(ui('Not confirmed', 'غير مؤكد')) + '</span></div>' +
        '<div class="spn warn"><b>' + v('refused') + '</b><span>' + esc(ui('Refused', 'مرفوض')) + '</span></div>' +
        '</div>'
      : '';

    /* How many of the hall's taps have reached the sheet, and whether the doctor
       may close yet. */
    var missing = spotMissing(s);
    var arrival = win
      ? '<div class="sparrive ' + (missing ? 'warn' : 'ok') + '">' +
        '<b>' + esc(spotExpected(s)
                       ? ui('Arrived ' + spotArrived() + ' of ' + spotExpected(s),
                            '\u0648\u0635\u0644 ' + spotArrived() + ' \u0645\u0646 ' + spotExpected(s))
                       : ui('Arrived ' + spotArrived(), '\u0648\u0635\u0644 ' + spotArrived())) + '</b>' +
        '<span>' + esc(missing
          ? (missing === 1 ? ui('1 tap has not reached the sheet yet', '\u0644\u0633\u0647 \u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629 \u0645\u0648\u0635\u0644\u062a\u0634')
            : ui(missing + ' taps have not reached the sheet yet', '\u0644\u0633\u0647 ' + missing + ' \u0636\u063a\u0637\u0629 \u0645\u0648\u0635\u0644\u062a\u0634'))
          : ui('All taps have arrived', '\u0643\u0644 \u0627\u0644\u0636\u063a\u0637\u0627\u062a \u0648\u0635\u0644\u062a')) + '</span></div>'
      : '';

    var drawCard = (spot.draw && spot.draw.length)
      ? '<section class="spotcard"><p class="splabel">' + esc(ui('Spot check', 'تأكيد عشوائي')) + ' \u00b7 ' + spot.draw.length + '</p>' +
        '<div class="spchips">' + spot.draw.map(function (x) {
          return '<span class="spchip">' + esc(x.name || x.id) + '</span>';
        }).join('') + '</div></section>'
      : '';

    app.innerHTML =
      '<main class="screen live spot">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + codeHtml(sessionName(s)) + '</h1>' +
            '<p>' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + clockLabel(s.field_3) + '</p></div>' +
          (isCancelled(s) ? '<span class="live-pill off">' + esc(ui('Cancelled', 'ملغاة')) + '</span>'
            : (isEnded(s) ? '<span class="live-pill off">' + esc(ui('Ended', 'خلصت')) + '</span>'
              : '<span class="live-pill"><i class="dot"></i>LIVE</span>')) +
        '</div>' +
        '<section class="spotcard">' + head + counters + arrival + openForm +
          (win ? '<ul class="splist">' + rows + '</ul>' + acts : '') +
          (spot.msg ? '<p class="spmsg">' + esc(spot.msg) + '</p>' : '') +
          (spot.err ? '<p class="spmsg">' + esc(ui('The sheet is not answering.', 'الشيت مش بيرد.')) + '</p>' : '') +
          /* The student page is a door inside the card, under the counters: it
             belongs to this lecture, so it stays with it instead of printing a
             truncated address the reader has to decode. */
          (isEnded(s) || isCancelled(s) ? '' :
            '<a class="splink" href="' + esc(spotStudentUrl()) + '" target="_blank" rel="noopener">' +
            esc(ui('Open the student page', 'افتح صفحة الطالب')) + ICON_CHEV + '</a>') +
        '</section>' +
        drawCard +
        (isEnded(s) || isCancelled(s) ? '' :
          '<button class="end" id="endBtn" type="button">' +
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="' + C.danger + '" stroke-width="3" stroke-linecap="round"/></svg>' +
          esc(ui('End lecture', 'اقفل المحاضرة')) + '</button>') +
      '</main>';

    [].forEach.call(document.querySelectorAll('[data-min]'), function (b) {
      b.addEventListener('click', function () { spot.minutes = Number(b.getAttribute('data-min')); spotPaint(s); });
    });
    [].forEach.call(document.querySelectorAll('[data-spot]'), function (b) {
      b.addEventListener('click', function () { spotAct(b.getAttribute('data-spot'), s); });
    });
    [].forEach.call(document.querySelectorAll('[data-corr]'), function (b) {
      b.addEventListener('click', function () { spotCorrect(s, b.getAttribute('data-corr'), 'present'); });
    });
    var eb = document.getElementById('endBtn');
    if (eb) eb.addEventListener('click', function () { endLecture(s); });

    spot.sig = JSON.stringify([spot.win, spot.counts, spot.students, spot.busy, spot.msg, spot.minutes, spot.draw, spot.err]);
    spotRead(s).then(function () { spotPaint(s); });
    if (!spot.timer) {
      spot.timer = setInterval(function () {
        if (!document.querySelector('.screen.live.spot')) { clearInterval(spot.timer); spot.timer = null; return; }
        spotRead(s).then(function () { spotPaint(s); });
      }, 12000);
    }
  }

  /* Everything that is not the lecture he is running: the ones that ended, and
     the ones that were called off, each with its own final counts. */
  function renderArchive() {
    var list = sessionsInScope().filter(function (s) { return isEnded(s) || isCancelled(s); });
    list.sort(function (a, b) { return String(b.field_2 + b.field_3).localeCompare(String(a.field_2 + a.field_3)); });
    var rows = list.map(function (s) {
      var expected = expectedIds(s);
      var n = presentCount(attendanceFor(s.Id), expected);
      var tag = isCancelled(s) ? '<span class="pill upcoming">' + esc(ui('Cancelled', 'ملغاة')) + '</span>'
        : '<span class="pill upcoming">' + esc(ui('Ended', 'خلصت')) + '</span>';
      return '<li class="lectrow"><a class="lecture" data-nav="live:' + s.Id + '" href="#">' +
        '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="ltext"><h2>' + codeHtml(sessionName(s)) + '</h2>' +
        '<p><span class="lecture-when">' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + clockLabel(s.field_3) + '</span>' +
        '<span class="lecture-count">' + n + ' / ' + expected.length + '</span></p></div>' + tag + '</a></li>';
    }).join('');
    app.innerHTML = '<main class="screen sheets archive">' +
      '<div class="topbar"><a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
      '<div class="head-text"><h1>' + esc(ui('Archive', 'الأرشيف')) + '</h1><p>' + esc(ui('Lectures that ended or were called off', 'المحاضرات اللي خلصت أو اتلغت')) + '</p></div></div>' +
      '<ul class="list">' + (rows || '<li class="emptyrow">' + esc(ui('The archive is empty.', 'الأرشيف فاضي.')) + '</li>') + '</ul>' +
      '</main>';
  }

  /* The course on a lecture that is already running or finished. It rewrites
     this one record's name and its course fields and nothing else: the students
     who checked in, the times and the rest of the day stay as they are. */
  function courseTailOf(s) {
    var name = String((s && s.field_1) || '');
    var at = name.indexOf(' \u00b7 ');
    if (at > -1) return name.slice(at + 3);
    var t = (s && s.type) || 'lecture';
    var n = (s && s.day) || 1;
    return (t === 'practical') ? dayName(n) : (typeLabel(t) + ' ' + n);
  }
  function openCourseDialog(s) {
    var old = document.getElementById('courseModal');
    if (old) old.parentNode.removeChild(old);
    var wrap = document.createElement('div');
    wrap.className = 'modal';
    wrap.id = 'courseModal';
    wrap.innerHTML =
      '<form class="sheetbox" id="courseForm">' +
        '<h2>' + esc(ui('Course', 'المادة')) + '</h2>' +
        '<p class="sub">' + esc(ui('This lecture only. Its students and its times stay as they are.', 'المحاضرة دي بس. طلابها ومواعيدها زي ما هي.')) + '</p>' +
        '<label for="ecYear">' + esc(ui('YEAR', 'السنة الدراسية')) + '</label>' +
        '<select id="ecYear" name="year"></select>' +
        '<label for="ecCourse">' + esc(ui('COURSE', 'المادة')) + '</label>' +
        '<select id="ecCourse" name="course"></select>' +
        '<div class="actions">' +
          '<button type="button" class="ghost" id="ecCancel">' + esc(ui('Cancel', 'إلغاء')) + '</button>' +
          '<button type="submit" class="primary" id="ecSave">' + esc(ui('Save', 'حفظ')) + '</button>' +
        '</div>' +
      '</form>';
    document.body.appendChild(wrap);
    var ysel = document.getElementById('ecYear'), csel = document.getElementById('ecCourse');
    var years = [];
    COURSES.list.forEach(function (c) { var y = String(c.year || ''); if (y && years.indexOf(y) < 0) years.push(y); });
    years.sort();
    function fillCourses() {
      var y = ysel.value;
      var list = COURSES.list.filter(function (c) { return !y || String(c.year || '') === y; });
      csel.innerHTML = '<option value="">' + esc(ui('NO COURSE', 'بدون مادة')) + '</option>' +
        list.map(function (c) {
          return '<option value="' + esc(c.code || c.name) + '">' + esc(courseLabel(c)) + '</option>';
        }).join('');
    }
    ysel.innerHTML = '<option value="">' + esc(ui('ALL YEARS', 'كل السنوات')) + '</option>' +
      years.map(function (y) { return '<option value="' + esc(y) + '">' + esc(yearLabel(y) || y) + '</option>'; }).join('');
    var cur = courseByCode(s.courseCode);
    if (cur && cur.year) ysel.value = String(cur.year);
    fillCourses();
    if (cur) csel.value = cur.code || cur.name;
    ysel.addEventListener('change', function () { fillCourses(); csel.value = ''; });
    function close() { if (wrap.parentNode) wrap.parentNode.removeChild(wrap); }
    document.getElementById('ecCancel').addEventListener('click', close);
    wrap.addEventListener('click', function (e) { if (e.target === wrap) close(); });
    document.getElementById('courseForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var c = courseByCode(csel.value);
      var tail = courseTailOf(s);
      var name = c ? ((c.name || c.code || '') + (tail ? ' \u00b7 ' + tail : '')) : tail;
      var before = String(s.field_1 || '');
      s.field_1 = name;
      s.courseCode = c ? (c.code || '') : '';
      s.courseName = c ? (c.name || '') : '';
      s.courseYear = c ? (c.year || '') : '';
      s.courseSemester = c ? (c.semester || '') : '';
      flow('update', { list: 'Sessions', id: s.Id, fields: {
        field_1: s.field_1, courseCode: s.courseCode, courseName: s.courseName,
        courseYear: s.courseYear, courseSemester: s.courseSemester } }).then(function () {
        auditAdd({ action: 'course', session: s.Id, sessionLabel: s.field_1, before: before, after: s.field_1 });
        close();
        toast(ui('Course changed on this lecture', 'المادة اتغيّرت على المحاضرة دي'), 'ok');
        renderLive(s);
      }).catch(function (err) { toast(err.message || 'Could not save', 'err'); });
    });
  }
  function renderLive(s) {
    /* The capture decides this screen and nothing else does: the card product
       scans a printed card here, the spot product opens the hall. */
    if (IS_SPOT) return renderSpot(s);
    var expected = expectedIds(s);
    var rows = attendanceFor(s.Id).slice().sort(function (a, b) { return b.Id - a.Id; });
    var total = expected.length;
    var present = presentCount(rows, expected);
    var pct = total ? (present / total) * 100 : 0;

    var list = rows.map(function (a) {
      return '<li class="attendee">' +
        '<span class="avatar">' + esc(initials(a.field_2)) + '</span>' +
        '<div class="who"><h2>' + datum(a.field_2) + '</h2><p>ID ' + esc(a.field_1) + ' &middot; ' + esc(fmtHM(a.field_3)) + '</p></div>' +
        '<span class="tick">' + ICON_TICK + '</span></li>';
    }).join('') || '<li style="list-style:none;color:var(--secondary-readable);font-size:max(13px, 32 * var(--k));padding:calc(10 * var(--k)) 0">No one checked in yet.</li>';

    /* Everyone on the list, not only the ones who already checked in: the
       doctor sees the name and the ID of the students still missing too. */
    var seen = {};
    rows.forEach(function (a) { seen[String(a.field_1).trim()] = 1; });
    var pending = expected.filter(function (id) { return !seen[id]; }).map(function (id) {
      return studentById(id) || { field_1: id, Title: id };
    });
    var pendingHtml = pending.length
      ? '<li class="att-div"><span>NOT CHECKED IN YET</span><span class="n">' + pending.length + '</span></li>' +
        pending.map(function (st) {
          return '<li class="attendee quiet">' +
            '<span class="avatar">' + esc(initials(st.Title)) + '</span>' +
            '<div class="who"><h2>' + datum(st.Title) + '</h2><p>ID ' + esc(st.field_1) + '</p></div>' +
            '<span class="tick">' + ICON_DASH + '</span></li>';
        }).join('')
      : '';

    app.innerHTML =
      '<main class="screen live">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + codeHtml(sessionName(s)) + '</h1>' +
            '<p>' + ui('Started ', 'بدأت الساعة ') + clockLabel(s.field_3) + (s.DoctorName ? ' &middot; ' + datum(s.DoctorName) : '') + '</p></div>' +
          (isCancelled(s)
            ? '<span class="live-pill off">Cancelled</span>'
            : (isEnded(s)
              ? '<span class="live-pill off">Ended</span>'
              : '<span class="live-pill"><i class="dot"></i>LIVE</span>')) +
        '</div>' +
        '<section class="summary">' +
          '<p class="count"><span class="big">' + present + '</span><span class="of">/ ' + total + ' students</span></p>' +
          '<p class="cap">Checked in so far</p>' +
          '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<p class="started">' + ICON_CLOCK + '<span>' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + clockLabel(s.field_3) + ' &middot; ' + datum(sessionName(s)) + '</span>' + '</p>' +
          (selfRegOn() ? '<p class="srrow">' + selfRegChip() + '</p>' : '') +
        '</section>' +
        printBar('lecPrint') +
        '<div class="att-head"><span class="label">ATTENDEES</span><span class="sort">Newest first</span></div>' +
        '<ul class="attendees">' + list + pendingHtml + '</ul>' +
        cloudNote() +
        (isCancelled(s)
          ? '<div class="cancelnote on"><b>' + esc(ui('Cancelled', 'ملغاة')) + '</b>' +
            '<span>' + esc(cancelAuditText(s)) + '</span>' +
            '<p>' + esc(ui('It stays out of every percentage, and nobody can check in.',
              'المحاضرة برة كل النسب، ومحدش يقدر يسجّل فيها.')) + '</p></div>'
          : (isEnded(s)
            ? '<p class="cancelnote">' + esc(ui('This lecture ended at ' + fmtHM(s.field_4) + ', so the record is read-only. Cancelling it withdraws the absences recorded in it.',
              'المحاضرة خلصت الساعة ' + fmtHM(s.field_4) + '، فالسجل للقراءة بس. إلغاؤها بيشيل الغياب اللي اتسجل فيها.')) + '</p>'
            : '<div class="checkin">' +
            '<input id="cid" inputmode="numeric" autocomplete="off" placeholder="Student ID">' +
            '<button type="button" id="cbtn">Check in</button>' +
            '<button type="button" class="scan" id="cscan" aria-label="Scan ID card">' + ICON_SCAN + '</button>' +
            '</div>' +
            '<button class="end" id="endBtn" type="button">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" fill="none" stroke="' + C.danger + '" stroke-width="3" stroke-linecap="round"/></svg>' +
            'End Lecture</button>')) +
        /* Cancelling is how a lecture that did not happen stops counting. It is
           offered on an ended lecture too, because that is the lecture whose
           absences a doctor finds out about afterwards. */
        /* Changing the course is the doctor's own correction, and it touches
           this lecture only: the record keeps its students and its times. */
        (canCancelLecture(s) && COURSES.list.length
          ? '<button class="cancel-lect" id="courseBtn" type="button">' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h11M4 12h7M4 17h5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
            '<circle cx="18" cy="16" r="4" fill="none" stroke="currentColor" stroke-width="2.4"/></svg>' +
            '<span>' + esc(ui('Change course', 'غيّر المادة')) + '</span></button>'
          : '') +
        (canCancelLecture(s)
          ? '<button class="cancel-lect' + (isCancelled(s) ? ' on' : '') + '" id="cancelBtn" type="button">' +
            (isCancelled(s) ? ICON_UNDO : ICON_NOENTRY) +
            '<span>' + esc(isCancelled(s) ? ui('Restore lecture', 'رجّع المحاضرة') : ui('Cancel lecture', 'الغِ المحاضرة')) + '</span></button>'
          : '') +
        lectureDoc(s) +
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
    if (btn && input) {
      btn.addEventListener('click', submit);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    }
    var sc = document.getElementById('cscan');
    if (sc) sc.addEventListener('click', function () { openScanner(s); });
    /* The course list may not have been read yet on this screen: read it once
       and draw the button when it lands. The loader remembers its own answer,
       so a sheet with no list never asks twice in a row. */
    if (!COURSES.list.length && !COURSES.busy && cloudOn()) {
      loadCourses(false).then(function () {
        if (route && route.name === 'live') renderLive(s);
      });
    }
    var cc = document.getElementById('courseBtn');
    if (cc) cc.addEventListener('click', function () { openCourseDialog(s); });
    var cb = document.getElementById('cancelBtn');
    if (cb) cb.addEventListener('click', function () {
      if (!canCancelLecture(s)) {
        toast(ui('Only the doctor who owns this lecture, or an Admin, can cancel it.',
          'إلغاء المحاضرة متاح لدكتور المحاضرة أو الأدمن بس.'), 'err');
        return;
      }
      if (isCancelled(s)) {
        restoreLecture(s);
        toast(ui('Lecture restored', 'المحاضرة رجعت'), 'ok');
        renderLive(s);
        return;
      }
      if (isAdmin()) openCancelSheet(s, function () { renderLive(s); });
      else openCancelRequestSheet(s, function () { renderLive(s); });
    });
    var eb = document.getElementById('endBtn');
    if (eb) eb.addEventListener('click', function () { endLecture(s); });
    bindPrint();
    cloudBindNote();
    selfRegStart();
  }

  function checkIn(s, rawId) {
    if (s && isCancelled(s)) return Promise.reject(new Error('This lecture is cancelled'));
    if (s && isEnded(s)) return Promise.reject(new Error('This lecture has ended'));
    var id = String(rawId).trim();
    var student = null;
    for (var i = 0; i < db.students.length; i++) {
      if (String(db.students[i].field_1).trim() === id) { student = db.students[i]; break; }
    }
    if (!student) {
      return Promise.reject(new Error(db.students.length
        ? 'Unknown ID ' + id
        : 'Import the students list first.'));
    }
    if (s && s.rosterId && expectedIds(s).indexOf(id) === -1) {
      return Promise.reject(new Error('Not on this lecture\u2019s roster'));
    }
    var dup = attendanceFor(s.Id).filter(function (a) { return String(a.field_1).trim() === id; });
    if (dup.length) {
      var dupErr = new Error(student.Title + ' is already checked in');
      dupErr.code = 'DUPLICATE';
      return Promise.reject(dupErr);
    }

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
      auditAdd({ action: 'checkin', session: s.Id, sessionLabel: s.field_1,
        student: id, studentName: student.Title, before: ui('absent', 'غايب'),
        after: ui('present', 'حاضر') + ' ' + body.field_3 });
      cloudQueue({
        lecture: s.field_1 || '',
        date: s.field_2 || '',
        doctor: s.DoctorName || db.doctor || '',
        doctorId: s.DoctorId || (db.me && db.me.id) || '',
        studentId: id,
        name: student.Title || '',
        status: 'Present',
        time: body.field_3,
        session: String(s.Id)
      });
      go({ name: 'live', id: s.Id });
      return student.Title + ' checked in';
    });
  }

  function endLecture(s) {
    /* A lecture that already has an end time is finished: ending it again would
       rewrite the record of when it closed. */
    if (isCancelled(s)) { toast('This lecture is cancelled', 'err'); return; }
    if (isEnded(s)) { toast('This lecture has already ended', 'err'); return; }
    var btn = document.getElementById('endBtn');
    if (btn) btn.disabled = true;
    var hm = nowHM();
    flow('update', { list: 'Sessions', id: s.Id, fields: { field_4: hm } }).then(function () {
      s.field_4 = hm;
      auditAdd({ action: 'end', session: s.Id, sessionLabel: s.field_1, before: ui('open', 'مفتوحة'), after: hm });
      go({ name: 'sheet', id: s.Id });
    }).catch(function (e) {
      toast('Could not end the lecture: ' + e.message, 'err');
      if (btn) btn.disabled = false;
    });
  }

  function rosterLabel(r) {
    return [r.subject || '', r.year || '', r.group || ''].filter(Boolean).join(' \u00b7 ');
  }
  /* The line under a roster's name: the year and the group only. The name is
     already the title above it, so repeating it there says nothing. */
  function rosterMeta(r) {
    return [r.year || '', r.group || ''].filter(Boolean).join(' \u00b7 ');
  }

  /* ---------------- rosters screen ---------------- */
  function renderRosters() {
    var admin = isAdmin();
    var mine = rostersMine();
    var cards = mine.map(function (r) {
      var n = (r.ids || []).length;
      var lec = sessionsOfRoster(r.id).length;
      return '<li class="lecrow"><a class="rowcard leccard" data-nav="roster:' + esc(r.id) + '" href="#">' +
        '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="txt"><h2>' + (r.subject ? datum(r.subject) : I18N.t('Roster')) + '</h2>' +
        '<p>' + esc([r.year, r.group].filter(Boolean).join(' \u00b7 ') || 'No group') + '</p>' +
        '<p class="sub2">' + esc(n + ' students \u00b7 ' + lec + ' lectures \u00b7 ' + (r.doctorName || '')) + '</p></div>' +
        ICON_CHEV + '</a></li>';
    }).join('') || '<li class="emptyrow">No rosters yet.</li>';

    app.innerHTML =
      '<main class="screen sheets docscren">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Rosters', 'الكشوف')) + '</h1><p>' + esc(ui('Which students each doctor teaches', 'كل دكتور بيدرّس مين')) + '</p></div>' +
        '</div>' +
        '<ul class="list">' + cards + '</ul>' +
        (admin ? '<section class="card"><p class="cstat">' + esc(ui('New roster', 'كشف جديد')) + '</p>' +
          '<p class="cline">A subject and a group for one doctor. The students come next.</p>' +
          '<div class="cactions"><button class="cbtn primary" id="newRoster" type="button">Create a roster</button></div>' +
        '</section>' : '') +
        '<p class="cnote">The students stay one list on the device. A roster only says who is expected in a lecture, so a lecture counts 30 of 40 and not 30 of every student on the phone.</p>' +
      '</main>';

    var nb = document.getElementById('newRoster');
    if (nb) nb.addEventListener('click', function () { go({ name: 'roster', id: 'new' }); });
  }

  function renderRoster(id) {
    var isNew = String(id) === 'new';
    if (isNew && !isAdmin()) { toast('Rosters are set by the admin doctor', 'err'); return renderRosters(); }
    var r = isNew ? { id: nextRosterId(), subject: '', year: '', group: '', doctorId: (db.me && db.me.id) || '', doctorName: db.doctor || (db.me && db.me.name) || '', ids: [] }
                  : rosterById(id);
    if (!r) { toast('Roster not found', 'err'); return renderRosters(); }
    var ids = (r.ids || []);
    var rows = ids.map(function (sid) {
      var st = studentById(sid);
      return '<li class="attendee"><span class="avatar">' + esc(initials(st ? st.Title : sid)) + '</span>' +
        '<div class="who"><h2>' + datum(st ? st.Title : sid) + '</h2><p>' + esc(sid) + '</p></div>' +
        '<button class="delrow" data-drop="' + esc(sid) + '" type="button" aria-label="Remove">' + ICON_TRASH + '</button></li>';
    }).join('') || '<li class="emptyrow">No students in this roster yet.</li>';

    app.innerHTML =
      '<main class="screen sheets docscren">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="rosters" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + (isNew ? I18N.t('New roster') : (r.subject ? datum(r.subject) : I18N.t('Roster'))) + '</h1>' +
          '<p>' + esc(isNew ? 'Subject, year and group' : (rosterMeta(r) || I18N.t('No group'))) + '</p></div>' +
        '</div>' +
        '<section class="card">' +
          '<p class="cstat">Subject</p>' +
          '<input id="rSubject" class="field" type="text" value="' + esc(r.subject || '') + '" placeholder="e.g. Nursing Quality Standards">' +
          '<p class="cstat" style="margin-top:calc(18 * var(--k))">Year</p>' +
          '<input id="rYear" class="field" type="text" value="' + esc(r.year || '') + '" placeholder="e.g. Third year">' +
          '<p class="cstat" style="margin-top:calc(18 * var(--k))">Group</p>' +
          '<input id="rGroup" class="field" type="text" value="' + esc(r.group || '') + '" placeholder="e.g. Group A">' +
          '<div class="cactions"><button class="cbtn primary" id="rSave" type="button">Save</button></div>' +
        '</section>' +
        '<div class="section-head"><span class="accent"></span><span class="label">Students in this roster (' + ids.length + ')</span></div>' +
        '<ul class="list">' + rows + '</ul>' +
        '<section class="card"><p class="cstat">Add students</p>' +
          '<input id="rSearch" class="field" type="text" placeholder="Name or student ID">' +
          '<ul class="list" id="rPick" style="margin-top:calc(14 * var(--k))"></ul>' +
        '</section>' +
      '</main>';

    var save = document.getElementById('rSave');
    if (save) save.addEventListener('click', function () {
      r.subject = (document.getElementById('rSubject').value || '').trim();
      r.year = (document.getElementById('rYear').value || '').trim();
      r.group = (document.getElementById('rGroup').value || '').trim();
      if (!r.subject) { toast('Give the roster a subject', 'err'); return; }
      if (isNew) { db.rosters.push(r); }
      rostersSave();
      toast('Roster saved', 'ok');
      go({ name: 'roster', id: r.id });
    });

    [].slice.call(document.querySelectorAll('[data-drop]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var sid = b.getAttribute('data-drop');
        r.ids = (r.ids || []).filter(function (x) { return String(x) !== String(sid); });
        rostersSave();
        renderRoster(r.id);
      });
    });

    var search = document.getElementById('rSearch');
    var pick = document.getElementById('rPick');
    function paint(q) {
      var want = String(q || '').trim().toLowerCase();
      var have = {};
      (r.ids || []).forEach(function (x) { have[String(x)] = 1; });
      var list = db.students.filter(function (st) {
        var sid = String(st.field_1 || '').trim();
        if (have[sid]) return false;
        if (!want) return true;
        return sid.toLowerCase().indexOf(want) > -1 || String(st.Title || '').toLowerCase().indexOf(want) > -1;
      }).slice(0, 25);
      pick.innerHTML = list.map(function (st) {
        var sid = String(st.field_1 || '').trim();
        return '<li class="pickrow"><span class="avatar">' + esc(initials(st.Title)) + '</span>' +
          '<div class="who"><h2>' + datum(st.Title) + '</h2><p>' + esc(sid) + '</p></div>' +
          '<button class="cbtn small ghost" data-add="' + esc(sid) + '" type="button">Add</button></li>';
      }).join('') || '<li class="emptyrow">No more students to add.</li>';
      [].slice.call(pick.querySelectorAll('[data-add]')).forEach(function (b) {
        b.addEventListener('click', function () {
          r.ids = (r.ids || []).concat([b.getAttribute('data-add')]);
          rostersSave();
          renderRoster(r.id);
        });
      });
    }
    if (search) { search.addEventListener('input', function () { paint(search.value); }); paint(''); }
  }

  /* ---------------- term report ---------------- */
  /* One set of rules for every report. Home, the Term report and the
     accreditation report all count every lecture on this device with the same
     denominator: the students on that lecture's own list, added up over the
     lectures that were actually held. A lecture started without a roster (the
     device-wide list) is counted too, under its own row, because leaving it out
     is how a Term report once read 0% while Home read 14%. */
  function reportRows() {
    var groups = {}, order = [];
    function group(key, roster) {
      if (!groups[key]) {
        groups[key] = { roster: roster, course: '', department: '', lectures: 0, recorded: 0,
          missing: 0, cancelled: 0, zero: 0, expected: 0, actual: 0 };
        order.push(key);
      }
      return groups[key];
    }
    /* a roster with no lecture yet still belongs in the report */
    rostersMine().forEach(function (r) { group(String(r.id), r); });
    sessionsInScope().forEach(function (s) {
      /* One rule for every report: an Admin reads every department, a
         Supervisor his own department, a Doctor his own lectures. */
      if (!inScope(s)) return;
      var rid = String(s.rosterId || '');
      var roster = rid ? rosterById(rid) : null;
      if (rid && !roster) {
        roster = { id: rid, subject: sessionCourse(s) || '', year: '', group: '', ids: expectedIds(s), doctorName: s.DoctorName || '' };
      }
      if (!roster) {
        roster = { id: '', subject: ui('No roster (the device list)', 'بدون كشف (قائمة الجهاز)'),
          year: '', group: '', ids: [], doctorName: '' };
      }
      var g = group(rid, roster);
      /* The course and the department the lectures of this group carry: the
         first one that names them, so a group taught for one course reads as
         that course and never as an empty cell. */
      if (!g.course && courseLine(s)) g.course = courseLine(s);
      if (!g.department && sessionDept(s)) g.department = sessionDept(s);
      g.lectures += 1;
      if (isCancelled(s)) { g.cancelled += 1; return; }
      if (!sessionHeld(s)) { g.missing += 1; return; }
      var ids = expectedIds(s), got = presentCount(attendanceFor(s.Id), ids);
      g.recorded += 1;
      if (!got) g.zero += 1;
      g.expected += ids.length;
      g.actual += got;
    });
    return order.map(function (k) {
      var g = groups[k];
      g.pct = g.expected ? (g.actual * 100 / g.expected) : 0;
      return g;
    });
  }

  /* One line per roster, in the language the app is in, with the counts spelled
     the way each language spells them (never "1 lectures"). */
  function countOf(n, en, ar1, ar2, arMany) {
    if (I18N.lang() !== 'ar') return n + ' ' + en + (n === 1 ? '' : 's');
    if (n === 1) return ar1;
    if (n === 2) return ar2;
    if (n >= 3 && n <= 10) return n + ' ' + arMany;
    return n + ' ' + ar1.replace(/^واحدة$/, '');
  }
  function reportLine(x) {
    var ar = I18N.lang() === 'ar';
    var tail = ar
      ? countOf(x.missing, 'not recorded', 'ما اتسجلش', 'ما اتسجلوش', 'ما اتسجلوش') +
        (x.cancelled ? ' \u00b7 ' + countOf(x.cancelled, 'cancelled', 'ملغاة', 'ملغيتين', 'ملغاة') : '') +
        (x.zero ? ' \u00b7 ' + countOf(x.zero, 'ended with nobody', 'خلصت من غير حضور', 'خلصوا من غير حضور', 'خلصوا من غير حضور') : '')
      : x.missing + ' not recorded' + (x.cancelled ? ' \u00b7 ' + x.cancelled + ' cancelled' : '') +
        (x.zero ? ' \u00b7 ' + x.zero + ' ended with nobody' : '');
    if (!x.expected) return ar ? 'مفيش محاضرة متسجّلة لسه \u00b7 ' + tail : 'No recorded lecture yet \u00b7 ' + tail;
    var head = ar
      ? x.actual + ' من ' + x.expected + ' متوقع \u00b7 ' + Math.round(x.pct) + '%'
      : x.actual + ' of ' + x.expected + ' expected \u00b7 ' + Math.round(x.pct) + '%';
    var counted = ar
      ? countOf(x.recorded, 'counted', 'محاضرة واحدة محسوبة', 'محاضرتين محسوبتين', 'محاضرات محسوبة')
      : x.recorded + (x.recorded === 1 ? ' lecture counted' : ' lectures counted');
    return head + ' \u00b7 ' + counted + ' \u00b7 ' + tail;
  }

  /* ---------------- accreditation report ----------------
     The page a quality-assurance officer hands to a reviewer. Every number on
     it is computed here from the records on this device, and every percentage
     divides by the attendances expected in lectures that were actually held.
     Cancelled lectures and lectures that were never recorded are counted and
     listed on the page, never treated as absences. */
  var accFilter = { month: '', level: '', course: '' };

  function accMonthKey(s) { return String((s && s.field_2) || '').slice(0, 7); }
  function accMonthLabel(m) {
    if (!m) return ui('All recorded lectures', 'كل المحاضرات المسجّلة');
    var d = new Date(m + '-01T12:00:00');
    try {
      return d.toLocaleDateString(I18N.lang() === 'ar' ? 'ar-EG' : 'en-GB', { month: 'long', year: 'numeric' });
    } catch (e) { return m; }
  }
  function accUniq(fn) {
    var seen = {}, out = [];
    sessionsInScope().forEach(function (s) {
      var v = fn(s);
      if (v && !seen[v]) { seen[v] = 1; out.push(v); }
    });
    return out.sort();
  }
  function accMonths() { return accUniq(accMonthKey).sort().reverse(); }
  function accCourses() { return accUniq(function (s) { return sessionCourse(s) || ui('No course', 'بدون كورس'); }); }
  function pctText(p, e) { return e ? (Math.round((p * 100 / e) * 10) / 10).toFixed(1) + '%' : '\u2014'; }

  function accCompute() {
    var rows = {}, cancelled = [], never = [], dates = [], heldCount = 0;
    sessionsInScope().forEach(function (s) {
      if (accFilter.month && accMonthKey(s) !== accFilter.month) return;
      var course = sessionCourse(s) || ui('No course', 'بدون كورس');
      if (accFilter.course && course !== accFilter.course) return;
      if (isCancelled(s)) { cancelled.push(s); return; }
      if (!sessionHeld(s)) { never.push(s); return; }
      var presentSet = {};
      attendanceFor(s.Id).forEach(function (a) { presentSet[String(a.field_1 || '').trim()] = 1; });
      var per = {};
      expectedIds(s).forEach(function (id) {
        var lv = studentLevel(studentById(id));
        if (accFilter.level === '~none' ? lv !== '' : (accFilter.level && lv !== accFilter.level)) return;
        per[lv] = per[lv] || { n: 0, p: 0 };
        per[lv].n++;
        if (presentSet[id]) per[lv].p++;
      });
      if (!Object.keys(per).length) return;
      heldCount++;
      if (s.field_2) dates.push(String(s.field_2));
      Object.keys(per).forEach(function (lv) {
        var k = course + '|' + lv;
        var r = rows[k] || (rows[k] = { course: course, level: lv, held: 0, expected: 0, present: 0 });
        r.held++; r.expected += per[lv].n; r.present += per[lv].p;
      });
    });
    var list = Object.keys(rows).map(function (k) { return rows[k]; });
    list.sort(function (a, b) {
      if (a.course !== b.course) return String(a.course).localeCompare(String(b.course));
      return String(a.level).localeCompare(String(b.level));
    });
    var tot = { held: heldCount, expected: 0, present: 0 };
    list.forEach(function (r) { tot.expected += r.expected; tot.present += r.present; });
    dates.sort();
    var byLevel = {};
    list.forEach(function (r) {
      var b = byLevel[r.level] || (byLevel[r.level] = { level: r.level, held: 0, expected: 0, present: 0, courses: {} });
      b.held += r.held; b.expected += r.expected; b.present += r.present;
      b.courses[r.course] = 1;
    });
    var levels = Object.keys(byLevel).map(function (k) { return byLevel[k]; });
    levels.sort(function (a, b) { return String(a.level).localeCompare(String(b.level)); });
    return { rows: list, levels: levels, cancelled: cancelled, never: never, tot: tot, dates: dates };
  }

  function accTable(head, rows, totalRow) {
    return '<table class="acc-table"><thead><tr>' +
      head.map(function (h, i) { return '<th' + (i ? ' class="num"' : '') + '>' + esc(h) + '</th>'; }).join('') +
      '</tr></thead><tbody>' + rows.join('') + (totalRow || '') + '</tbody></table>';
  }

  /* ---------------- printable documents ----------------
     One document layout for every screen that shows figures: the institution's
     mark and name, a title, the facts that say what the figures cover, the
     denominator on the page, then the tables, then a footer. The accreditation
     report was the first of them; the rest reuse the same head so a report
     printed from any screen reads the same way. Printing is the browser's own
     print-to-PDF, so there is no library and nothing to install. */
  function docHead(o) {
    var brandMark = PROFILE.logo ? themedLogo(PROFILE, 'acc-logo', PROFILE_NAME)
      : (PROFILE.badgeLogo ? badgeImg(PROFILE, 'acc-badge') : '');
    var instName = facultyName() + (universityName() ? ' \u00b7 ' + universityName() : '');
    return '<header class="acc-head">' +
      '<div class="acc-brand">' + brandMark +
        '<div class="acc-names"><b>' + esc(instName) + '</b>' +
          /* The report's head names the release, not the build number: the
             product's own name belongs in the app, and a build number that
             changes with every deploy is no use on a document a reviewer
             keeps. */
          '<span>' + esc(releaseLabel()) + '</span>' +
        '</div>' +
      '</div>' +
      '<h1>' + esc(o.title) + '</h1>' +
      '<dl class="acc-meta">' + (o.meta || []).map(function (m) {
        return '<div><dt>' + esc(m[0]) + '</dt><dd>' + m[1] + '</dd></div>';
      }).join('') + '</dl>' +
      (o.note ? '<p class="acc-denom">' + esc(o.note) + '</p>' : '') +
      '</header>';
  }
  function docStamp() { return esc(fmtDateShort(todayISO()) + ' \u00b7 ' + nowHM()); }
  function docShell(o) {
    return '<article class="acc-doc printdoc" id="printDoc">' + docHead(o) + (o.body || '') +
      '<footer class="acc-foot">' + esc(o.foot || ui(
        'Compiled from the attendance records on this device. It is not a consolidated record of the sheet or of the other doctors\u2019 phones.',
        'مُجمَّع من سجلات الحضور على الجهاز ده. مش سجل مجمّع من الشيت ولا من تليفونات الدكاترة التانية.')) + '</footer></article>';
  }
  /* The button sits beside the figures it prints, and prints only the document. */
  function printBar(id) {
    return '<div class="docbar no-print"><button class="cbtn primary" id="' + id + '" data-print type="button">' +
      esc(ui('Print or save as PDF', 'اطبع أو احفظ PDF')) + '</button></div>';
  }
  function bindPrint() {
    [].slice.call(document.querySelectorAll('[data-print]')).forEach(function (b) {
      b.addEventListener('click', function () { window.print(); });
    });
  }
  function docSection(title, body) {
    return '<section class="acc-sec"><h2>' + esc(title) + '</h2>' + body + '</section>';
  }

  /* The figures on Home, as a document. */
  function homeDoc(today, counts) {
    var held = today.filter(sessionHeld);
    var exp = 0, pre = 0;
    held.forEach(function (s) {
      var ids = expectedIds(s);
      exp += ids.length;
      pre += presentCount(attendanceFor(s.Id), ids);
    });
    var rows = today.map(function (s) {
      var ids = expectedIds(s), n = presentCount(attendanceFor(s.Id), ids), h = sessionHeld(s);
      var st = isCancelled(s) ? ui('Cancelled', 'ملغاة')
        : (h ? (isEnded(s) ? ui('Held', 'اتقدّمت') : ui('Running', 'شغالة')) : ui('Never recorded', 'ما اتسجلش'));
      return '<tr><td>' + esc(sessionName(s)) + '</td><td>' + clockLabel(s.field_3) + '</td>' +
        '<td>' + esc(st) + '</td><td class="num">' + ids.length + '</td>' +
        '<td class="num">' + (h ? n : '\u2014') + '</td><td class="num">' + (h ? pctText(n, ids.length) : '\u2014') + '</td></tr>';
    });
    var outside = [];
    today.forEach(function (s) {
      if (isCancelled(s)) outside.push([s, ui('Cancelled', 'ملغاة')]);
      else if (!sessionHeld(s)) outside.push([s, ui('Never recorded', 'ما اتسجلش')]);
    });
    return docShell({
      title: ui('Attendance today', 'حضور النهاردة'),
      meta: [
        [ui('Date', 'التاريخ'), esc(fmtDateLong())],
        [ui('Lectures today', 'محاضرات النهاردة'), String(today.length)],
        [ui('Held', 'اتقدّمت'), String(held.length)],
        [ui('Checked in', 'سجّلوا'), String(counts.people)],
        [ui('Present', 'الحضور'), exp ? esc(pre + ' / ' + exp + ' (' + Math.round(pre * 100 / exp) + '%)') : esc(ui('No expected attendees', 'مفيش حضور متوقع'))],
        [ui('Generated', 'تاريخ الإصدار'), docStamp()]
      ],
      note: ui('Every percentage here divides by the attendances expected in today\u2019s lectures that were actually held: the students on each held lecture\u2019s list, added up. A cancelled lecture, or one started and left with no record, is listed separately and is in no denominator.',
        'كل نسبة هنا مقسومة على الحضور المتوقع في محاضرات النهاردة اللي اتقدّمت فعلًا: عدد الطلبة في قايمة كل محاضرة اتقدّمت، مجموع. المحاضرة الملغاة أو اللي بدأت واتسابت من غير تسجيل مذكورة لوحدها ومش داخلة في أي حساب.'),
      body: docSection(ui('Today\u2019s lectures', 'محاضرات النهاردة'),
        accTable([ui('Lecture', 'المحاضرة'), ui('Start', 'البداية'), ui('Status', 'الحالة'),
          ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Present %', 'نسبة الحضور')],
          rows.length ? rows : ['<tr><td colspan="6" class="acc-empty">' +
            esc(ui('No lecture recorded today.', 'مفيش محاضرات متسجّلة النهاردة.')) + '</td></tr>'])) +
        (outside.length ? docSection(ui('Lectures outside today\u2019s denominators', 'محاضرات خارج حساب النهاردة'),
          '<ul class="acc-list">' + outside.map(function (x) {
            var s = x[0], audit = cancelAuditText(s);
            return '<li>' + esc(sessionName(s) + ' \u00b7 ' + (s.field_2 ? fmtDateShort(s.field_2) : '') + ' \u00b7 ' + x[1]) +
              (audit ? '<span class="acc-audit">' + esc(audit) + '</span>' : '') + '</li>';
          }).join('') + '</ul>') : '')
    });
  }

  /* Every lecture on the device, as a register. */
  function registerDoc() {
    var items = sessionsInScope().slice().sort(function (a, b) {
      if (a.field_2 !== b.field_2) return String(b.field_2 || '').localeCompare(String(a.field_2 || ''));
      return b.Id - a.Id;
    });
    var heldN = 0, cancN = 0, neverN = 0;
    var rows = items.map(function (s) {
      var ids = expectedIds(s), n = presentCount(attendanceFor(s.Id), ids), h = sessionHeld(s);
      if (isCancelled(s)) cancN++; else if (h) heldN++; else neverN++;
      var st = isCancelled(s) ? ui('Cancelled', 'ملغاة')
        : (h ? (isEnded(s) ? ui('Held', 'اتقدّمت') : ui('Running', 'شغالة')) : ui('Never recorded', 'ما اتسجلش'));
      return '<tr><td>' + esc(s.field_2 ? fmtDateShort(s.field_2) : '') + '</td>' +
        '<td>' + esc(sessionName(s)) + '</td>' +
        '<td>' + esc(sessionCourse(s) || ui('No course', 'بدون كورس')) + '</td>' +
        '<td>' + esc(st) + '</td><td class="num">' + ids.length + '</td>' +
        '<td class="num">' + (h ? n : '\u2014') + '</td>' +
        '<td class="num">' + (h ? pctText(n, ids.length) : '\u2014') + '</td>' +
        '<td class="num">' + (h ? (ids.length - n) : '\u2014') + '</td></tr>';
    });
    var cancelled = items.filter(isCancelled), never = items.filter(function (s) { return !isCancelled(s) && !sessionHeld(s); });
    var line = function (s) {
      var audit = cancelAuditText(s);
      return '<li>' + esc(sessionName(s) + ' \u00b7 ' + (s.field_2 ? fmtDateShort(s.field_2) : '') +
        (sessionCourse(s) ? ' \u00b7 ' + sessionCourse(s) : '')) +
        (audit ? '<span class="acc-audit">' + esc(audit) + '</span>' : '') + '</li>';
    };
    return docShell({
      title: ui('Attendance register', 'سجل المحاضرات'),
      meta: [
        [ui('Lectures recorded', 'محاضرات متسجّلة'), String(items.length)],
        [ui('Held', 'اتقدّمت'), String(heldN)],
        [ui('Cancelled', 'ملغاة'), String(cancN)],
        [ui('Never recorded', 'ما اتسجلش'), String(neverN)],
        [ui('Generated', 'تاريخ الإصدار'), docStamp()]
      ],
      note: ui('Present is the number of students on that lecture\u2019s list who checked in, and the percentage divides by that same list. Cancelled lectures and lectures that were never recorded carry no percentage at all: they are listed at the end and are in no denominator.',
        'الحاضر هو عدد الطلبة في قايمة المحاضرة اللي سجّلوا، والنسبة مقسومة على نفس القايمة. المحاضرات الملغاة واللي ما اتسجلش ليها حضور من غير أي نسبة: مذكورة في الآخر ومش داخلة في أي حساب.'),
      body: docSection(ui('All lectures', 'كل المحاضرات'),
        accTable([ui('Date', 'التاريخ'), ui('Lecture', 'المحاضرة'), ui('Course', 'الكورس'), ui('Status', 'الحالة'),
          ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Present %', 'نسبة الحضور'), ui('Absent', 'غايب')],
          rows.length ? rows : ['<tr><td colspan="8" class="acc-empty">' +
            esc(ui('No lecture recorded yet.', 'مفيش محاضرات متسجّلة لسه.')) + '</td></tr>'])) +
        (cancelled.length ? docSection(ui('Cancelled', 'ملغاة'), '<ul class="acc-list">' + cancelled.map(line).join('') + '</ul>') : '') +
        (never.length ? docSection(ui('Never recorded (started and left without attendance or an end)', 'ما اتسجلش ليها حضور (بدأت واتسابت من غير حضور ولا إنهاء)'),
          '<ul class="acc-list">' + never.map(line).join('') + '</ul>') : '')
    });
  }

  /* One lecture, as the sheet a doctor signs. */
  function lectureDoc(s) {
    var ids = expectedIds(s);
    var byId = {};
    attendanceFor(s.Id).forEach(function (a) { byId[String(a.field_1 || '').trim()] = a; });
    var present = ids.filter(function (id) { return !!byId[id]; }).length;
    var rows = ids.map(function (id) {
      var st = studentById(id) || { field_1: id, Title: id };
      var a = byId[id];
      return '<tr><td>' + esc(st.Title || '') + '</td><td>' + esc(id) + '</td>' +
        '<td>' + (a ? esc(ui('Present', 'حاضر')) + ' \u00b7 ' + clockLabel(a.field_3) : esc(ui('Absent', 'غايب'))) + '</td></tr>';
    });
    var status = isCancelled(s) ? ui('Cancelled', 'ملغاة')
      : (sessionHeld(s) ? (isEnded(s) ? ui('Held', 'اتقدّمت') : ui('Running', 'شغالة')) : ui('Never recorded', 'ما اتسجلش'));
    var note = isCancelled(s)
      ? ui('This lecture is cancelled, so it is in no denominator and any absence recorded in it is withdrawn. ' +
        cancelAuditText(s),
        'المحاضرة دي ملغاة، فهي برة أي حساب وأي غياب اتسجل فيها اتشال. ' + cancelAuditText(s))
      : ui('Every row is one expected attendance: the students on this lecture\u2019s list. A student who did not check in is absent from this lecture only, and the percentage divides by this list.',
        'كل سطر حضور متوقع واحد: الطلبة اللي في قايمة المحاضرة دي. الطالب اللي ما سجّلش غايب في المحاضرة دي بس، والنسبة مقسومة على القايمة دي.');
    return docShell({
      title: ui('Attendance sheet', 'كشف حضور'),
      meta: [
        [ui('Lecture', 'المحاضرة'), esc(sessionName(s))],
        [ui('Date', 'التاريخ'), esc(s.field_2 ? fmtDateShort(s.field_2) : '')],
        [ui('Start', 'البداية'), esc(fmtHM(s.field_3)) + (String(s.field_4 || '').trim() ? ' \u2013 ' + esc(fmtHM(s.field_4)) : '')],
        [ui('Doctor', 'الدكتور'), esc(s.DoctorName || '')],
        [ui('Course', 'المادة'), esc(courseLine(s))],
        [ui('Department', 'القسم'), esc(sessionDept(s))],
        [ui('Status', 'الحالة'), esc(status)],
        [ui('Present', 'الحضور'), esc(present + ' / ' + ids.length + ' (' + (ids.length ? Math.round(present * 100 / ids.length) : 0) + '%)')]
      ],
      note: note,
      body: docSection(ui('Expected attendance', 'الحضور المتوقع'),
        accTable([ui('Student', 'الطالب'), ui('ID', 'الرقم'), ui('Result', 'النتيجة')],
          rows.length ? rows : ['<tr><td colspan="3" class="acc-empty">' +
            esc(ui('This lecture has no expected list.', 'المحاضرة دي مالهاش قايمة متوقعة.')) + '</td></tr>'],
          '<tr class="total"><td>' + esc(ui('Total', 'الإجمالي')) + '</td><td></td><td class="num">' +
            esc(present + ' / ' + ids.length) + '</td></tr>'))
    });
  }

  /* Every student on the device, with the absence that the badge colours. */
  function studentsDoc() {
    var heldList = sessionsInScope().filter(sessionHeld);
    var per = {};
    heldList.forEach(function (s) {
      var there = {};
      attendanceFor(s.Id).forEach(function (a) { there[String(a.field_1 || '').trim()] = 1; });
      expectedIds(s).forEach(function (id) {
        var x = per[id] || (per[id] = { held: 0, missed: 0 });
        x.held++;
        if (!there[id]) x.missed++;
      });
    });
    var all = (db.students || []).slice().sort(function (a, b) {
      var la = studentLevel(a), lb = studentLevel(b);
      if (la !== lb) {
        if (!la) return 1;
        if (!lb) return -1;
        var na = parseFloat(la), nb = parseFloat(lb);
        if (!isNaN(na) && !isNaN(nb) && na !== nb) return na - nb;
        return String(la).localeCompare(String(lb));
      }
      return String(a.Title || '').localeCompare(String(b.Title || ''));
    });
    var groups = {}, order = [];
    all.forEach(function (st) {
      var lv = studentLevel(st);
      if (!groups[lv]) { groups[lv] = { n: 0, held: 0, missed: 0 }; order.push(lv); }
      var g = groups[lv];
      g.n++;
      var x = per[String(st.field_1 || '').trim()] || { held: 0, missed: 0 };
      g.held += x.held; g.missed += x.missed;
    });
    var levelRows = order.map(function (lv) {
      var g = groups[lv];
      return '<tr><td>' + esc(levelLabel(lv)) + '</td><td class="num">' + g.n + '</td>' +
        '<td class="num">' + g.held + '</td><td class="num">' + (g.held - g.missed) + '</td>' +
        '<td class="num">' + g.missed + '</td><td class="num">' + pctText(g.missed, g.held) + '</td></tr>';
    });
    var studentRows = all.map(function (st) {
      var id = String(st.field_1 || '').trim();
      var x = per[id] || { held: 0, missed: 0 };
      return '<tr><td>' + esc(st.Title || '') + '</td><td>' + esc(id) + '</td>' +
        '<td>' + esc(levelLabel(studentLevel(st))) + '</td>' +
        '<td class="num">' + x.held + '</td><td class="num">' + x.missed + '</td>' +
        '<td class="num">' + pctText(x.missed, x.held) + '</td></tr>';
    });
    /* one row per student: the three fractions and the warning each raises */
    var typeMap = absenceKinds();
    var cellFor = function (a, kind) {
      if (!a.held) return '<td class="num">\u2014</td><td>' + esc(ui('no session held', 'مفيش محاضرات اتقدّمت')) + '</td>';
      var st = warningAt(a.rate, kind);
      var pct = Math.round(a.rate * 1000) / 10;
      var note = st ? standing(kind, a.rate, I18N.lang() === 'ar') : '';
      return '<td class="num">' + a.missed + ' / ' + a.held + ' \u00b7 ' + pct + '%</td>' +
        '<td>' + esc(st ? docWarnName(st.n) : ui('none', 'لا شيء')) +
        (note ? '<br><span class="thin">' + esc(note) + '</span>' : '') + '</td>';
    };
    var typeRows = all.map(function (st) {
      var id = String(st.field_1 || '').trim();
      return '<tr><td>' + esc(st.Title || '') + '</td>' +
        cellFor(absenceOfKinds(id, typeMap.lecture), 'lecture') +
        cellFor(absenceOfKinds(id, typeMap.lab), 'lab') +
        cellFor(absenceOfKinds(id, typeMap.practical), 'practical') + '</tr>';
    });
    /* Practical days on their own: one row per day for each student who had
       one, then that student's practical total, next to the overall figure the
       activity table already carries. */
    var practicalDays = function () {
      var list = sessionsInScope().filter(function (s) { return sessionHeld(s) && activityKind(s) === 'practical'; });
      if (!list.length) return '';
      var rows = [];
      all.forEach(function (st) {
        var id = String(st.field_1 || '').trim();
        var mine = list.filter(function (s) { return expectedIds(s).indexOf(id) >= 0; });
        if (!mine.length) return;
        mine.sort(function (a, b) { return sessionNo(a) - sessionNo(b); });
        mine.forEach(function (s) {
          var ids = expectedIds(s), pre = presentCount(attendanceFor(s.Id), ids);
          rows.push('<tr><td>' + esc(st.Title || '') + '</td><td>' + esc(dayLabel(s)) + '</td>' +
            '<td class="num">' + ids.length + '</td><td class="num">' + pre + '</td></tr>');
        });
        var tot = absenceOfKinds(id, ['practical']);
        rows.push('<tr class="total"><td>' + esc(st.Title || '') + '</td><td>' + esc(ui('All practical days', 'كل أيام العملي')) + '</td>' +
          '<td class="num">' + tot.held + '</td><td class="num">' + (tot.held - tot.missed) + '</td></tr>');
      });
      return docSection(ui('Practical days', 'أيام العملي'),
        accTable([ui('Student', 'الطالب'), ui('Day', 'اليوم'), ui('Expected', 'متوقع'), ui('Present', 'حاضر')], rows));
    };
    var totHeld = 0, totMissed = 0;
    order.forEach(function (lv) { totHeld += groups[lv].held; totMissed += groups[lv].missed; });
    return docShell({
      title: ui('Students and absence', 'الطلبة والغياب'),
      meta: [
        [ui('Students', 'الطلبة'), String(all.length)],
        [ui('Levels', 'الفرق'), String(order.filter(Boolean).length) + (groups[''] ? ' + ' + esc(ui('unassigned', 'غير محدّد')) : '')],
        [ui('Lectures held', 'محاضرات اتقدّمت'), String(heldList.length)],
        [ui('Absent', 'الغياب'), pctText(totMissed, totHeld)],
        [ui('Generated', 'تاريخ الإصدار'), docStamp()]
      ],
      note: ui('Absence is the held lectures this student was expected in and did not attend, divided by the held lectures they were expected in. Cancelled lectures and lectures that were never recorded are in no denominator. The badge on the student follows the scale of the session type. ' + rulesSentence(false),
        'الغياب هو المحاضرات اللي اتقدّمت وكان الطالب متوقع فيها وما حضرهاش، مقسومة على المحاضرات اللي اتقدّمت وكان متوقع فيها. المحاضرات الملغاة واللي ما اتسجلتش مش داخلة في أي حساب. علامة الطالب بتتبع مقياس نوع النشاط. ' + rulesSentence(true)),
      body: docSection(ui('Absence by level', 'الغياب حسب الفرقة'),
        accTable([ui('Level', 'الفرقة'), ui('Students', 'الطلبة'), ui('Lectures held', 'محاضرات اتقدّمت'),
          ui('Present', 'حاضر'), ui('Absent', 'غايب'), ui('Absent %', 'نسبة الغياب')],
          levelRows.length ? levelRows : ['<tr><td colspan="6" class="acc-empty">' + esc(ui('No students yet.', 'مفيش طلبة لسه.')) + '</td></tr>'],
          '<tr class="total"><td>' + esc(ui('Total', 'الإجمالي')) + '</td><td class="num">' + all.length + '</td>' +
            '<td class="num">' + totHeld + '</td><td class="num">' + (totHeld - totMissed) + '</td>' +
            '<td class="num">' + totMissed + '</td><td class="num">' + pctText(totMissed, totHeld) + '</td></tr>')) +
        docSection(ui('Every student', 'كل طالب'),
          accTable([ui('Student', 'الطالب'), ui('ID', 'الرقم'), ui('Level', 'الفرقة'),
            ui('Lectures held', 'محاضرات اتقدّمت'), ui('Missed', 'غاب'), ui('Absent %', 'نسبة الغياب')],
            studentRows.length ? studentRows : ['<tr><td colspan="6" class="acc-empty">' + esc(ui('No students yet.', 'مفيش طلبة لسه.')) + '</td></tr>'])) +
        docSection(ui('Absence by activity type, and the warning it raises', 'الغياب حسب نوع النشاط والإنذار المترتب عليه'),
          accTable([ui('Student', 'الطالب'), ui('Lectures & sections', 'محاضرات وسكاشن'), ui('Warning', 'الإنذار'),
            ui('Lab', 'معمل'), ui('Warning', 'الإنذار'), ui('Practical', 'عملي'), ui('Warning', 'الإنذار')],
            typeRows.length ? typeRows : ['<tr><td colspan="7" class="acc-empty">' + esc(ui('No held session yet.', 'مفيش محاضرات اتقدّمت لسه.')) + '</td></tr>'])) +
        practicalDays() +
        '<p class="acc-note">' + esc(ui(
          'Lectures and sections are one fraction, because they share one rule: every held lecture or section the student was expected in is one place in the denominator, every one they missed is one in the numerator. The warning is raised when the student reaches the level. ' + rulesSentence(false),
          'المحاضرات والسكاشن نسبة واحدة، لأن لهم نفس القاعدة: كل محاضرة أو سيكشن اتعمل وكان الطالب متوقع فيه بيتحسب مرة في المقام، وكل واحد غابه بيتحسب مرة في البسط. والإنذار بيطلع لما الطالب يوصل للمستوى. ' + rulesSentence(true))) + '</p>'
    });
  }

  /* The Term report, as a document. */
  function termDoc() {
    var rows = reportRows();
    var tot = rows.reduce(function (a, x) {
      a.expected += x.expected; a.actual += x.actual; a.recorded += x.recorded;
      a.missing += x.missing; a.cancelled += x.cancelled;
      return a;
    }, { expected: 0, actual: 0, recorded: 0, missing: 0, cancelled: 0 });
    /* The same columns, in the same order, with the same rounding as the .xlsx
       export, so the printed page and the file never disagree. */
    var body = rows.map(function (x) {
      return '<tr><td>' + esc(x.roster.id) + '</td>' +
        '<td>' + esc(x.roster.subject || '') + '</td>' +
        '<td>' + esc(x.roster.year || '') + '</td>' +
        '<td>' + esc(x.roster.group || '') + '</td>' +
        '<td>' + esc(x.roster.doctorName || '') + '</td>' +
        '<td class="num">' + (x.roster.ids || []).length + '</td>' +
        '<td class="num">' + x.recorded + '</td><td class="num">' + x.missing + '</td>' +
        '<td class="num">' + x.expected + '</td><td class="num">' + x.actual + '</td>' +
        '<td class="num">' + Math.round(x.pct) + '%</td></tr>';
    });
    return docShell({
      title: ui('Term report', 'تقرير الترم'),
      meta: [
        [ui('Rosters', 'الكشوف'), String(rows.length)],
        [ui('Lectures counted', 'محاضرات محسوبة'), String(tot.recorded)],
        [ui('Not recorded', 'ما اتسجلش'), String(tot.missing)],
        [ui('Expected', 'متوقع'), String(tot.expected)],
        [ui('Actual', 'حاضر'), String(tot.actual)],
        [ui('Present', 'نسبة الحضور'), (tot.expected ? Math.round(tot.actual * 100 / tot.expected) : 0) + '%'],
        [ui('Generated', 'تاريخ الإصدار'), docStamp()]
      ],
      note: ui('Expected is the attendances each counted lecture asked for, and actual is the ones recorded. A lecture whose attendance was never recorded is counted on its own and is not treated as an absence; a cancelled lecture is counted on its own and is in no denominator. A recorded lecture with nobody present still counts, so a zero is a real zero.',
        'المتوقع هو الحضور اللي كل محاضرة محسوبة طلبته، والحاضر هو اللي اتسجل. المحاضرة اللي ما اتسجلش ليها حضور بتتحسب لوحدها ومش بتتحسب غياب؛ والمحاضرة الملغاة بتتحسب لوحدها ومش داخلة في أي حساب. والمحاضرة المسجّلة من غير ولا حاضر بتتحسب برضه، فالصفر صفر حقيقي.'),
      body: docSection(ui('Rosters', 'الكشوف'),
        accTable([ui('Roster', 'الكشف'), ui('Subject', 'المادة'), ui('Year', 'السنة'), ui('Group', 'المجموعة'),
          ui('Doctor', 'الدكتور'), ui('Students', 'الطلبة'), ui('Lectures counted', 'محاضرات محسوبة'),
          ui('Not recorded', 'ما اتسجلش'), ui('Expected', 'متوقع'), ui('Actual', 'حاضر'), ui('Percent', 'النسبة')],
          body.length ? body : ['<tr><td colspan="11" class="acc-empty">' + esc(ui('No rosters yet.', 'مفيش كشوف لسه.')) + '</td></tr>'],
          '<tr class="total"><td>' + esc(ui('Total', 'الإجمالي')) + '</td><td></td><td></td><td></td><td></td><td></td>' +
            '<td class="num">' + tot.recorded + '</td><td class="num">' + tot.missing + '</td>' +
            '<td class="num">' + tot.expected + '</td>' +
            '<td class="num">' + tot.actual + '</td><td class="num">' +
            (tot.expected ? Math.round(tot.actual * 100 / tot.expected) : 0) + '%</td></tr>'))
    });
  }


  /* ---------------- audit log ----------------
     Every change the app makes to a record leaves one line here: who, when,
     which session, which student, the value before and the value after. The app
     writes the line itself, so a change cannot happen without one. The log
     lives on this device; there is no Sheet column for it yet. */
  var LS_AUDIT = 'att.audit.v1.' + PROFILE_ID;
  var AUDIT_WORDS = {
    start: ['Session started', 'بداية محاضرة'],
    end: ['Session ended', 'إنهاء محاضرة'],
    checkin: ['Check-in recorded', 'تسجيل حضور'],
    uncheck: ['Check-in removed', 'إلغاء تسجيل حضور'],
    cancel: ['Session cancelled', 'إلغاء محاضرة'],
    restore: ['Session restored', 'رجوع محاضرة'],
    level: ['Student level changed', 'تغيير فرقة طالب']
  };
  function auditWord(a) {
    var w = AUDIT_WORDS[a] || [String(a), String(a)];
    return I18N.lang() === 'ar' ? w[1] : w[0];
  }
  function auditAll() { var a = lsGet(LS_AUDIT, []); return Array.isArray(a) ? a : []; }
  function auditAdd(e) {
    var list = auditAll();
    list.push({
      at: Date.now(),
      by: String((db.me && db.me.id) || ''),
      byName: String((db.me && db.me.name) || db.doctor || ''),
      action: String(e.action || ''),
      session: e.session == null ? '' : String(e.session),
      sessionLabel: String(e.sessionLabel || ''),
      student: String(e.student || ''),
      studentName: String(e.studentName || ''),
      before: e.before == null ? '' : String(e.before),
      after: e.after == null ? '' : String(e.after)
    });
    if (list.length > 5000) list = list.slice(list.length - 5000);
    lsSet(LS_AUDIT, list);
  }
  function auditSessionLabel(e) {
    var s = e.session ? sessionById(e.session) : null;
    if (s) return sessionName(s);
    return e.sessionLabel || (e.session ? '#' + e.session : '');
  }

  /* ---------------- the six reports ----------------
     One screen, six printable documents. They follow the rules the other
     printed pages follow: no threshold percentages anywhere, warning words
     only, and the student's own figures kept as his arithmetic. */
  var packState = { doc: 'audit', course: '' };
  var PACK_DOCS = [
    { id: 'audit', en: 'Audit trail', ar: 'سجل التغييرات' },
    { id: 'lectures', en: 'Per-lecture', ar: 'كل محاضرة' },
    { id: 'coverage', en: 'Syllabus coverage', ar: 'تغطية المنهج' },
    { id: 'near', en: 'Approaching the limit', ar: 'قريبين من الحد' },
    { id: 'sections', en: 'Section comparison', ar: 'مقارنة السكاشن' },
    { id: 'pack', en: 'End-of-term pack', ar: 'ملف آخر الترم' }
  ];
  /* The plain name of one activity type, for the coverage table, where each
     type is a line of its own rather than one scale. */
  function typeLabel(t) {
    if (t === 'lecture') return ui('Lecture', 'محاضرة');
    if (t === 'section') return ui('Section', 'سيكشن');
    if (t === 'lab') return ui('Lab', 'معمل');
    if (t === 'practical') return ui('Practical', 'عملي');
    return String(t || '');
  }
  function packCourseName(course) { return course || ui('All courses on this device', 'كل الكورسات على الجهاز'); }
  function inCourse(s, course) {
    if (!course) return true;
    return (sessionCourse(s) || ui('No course', 'بدون كورس')) === course;
  }
  function courseSessions(course) {
    return sessionsInScope().filter(function (s) { return inCourse(s, course); });
  }
  function minutesOf(hm) {
    var p = String(hm || '').split(':');
    var h = parseInt(p[0], 10), m = parseInt(p[1], 10);
    if (isNaN(h)) return null;
    return h * 60 + (isNaN(m) ? 0 : m);
  }
  function lengthText(s) {
    if (!isEnded(s)) return ui('no end recorded', 'مفيش وقت إنهاء');
    var a = minutesOf(s.field_3), b = minutesOf(s.field_4);
    if (a == null || b == null || b < a) return ui('no end recorded', 'مفيش وقت إنهاء');
    var d = b - a;
    return ui(d + ' min', d + ' دقيقة');
  }
  function packMeta(course) {
    return [
      [ui('Course', 'الكورس'), packCourseName(course)],
      [ui('Sessions', 'المحاضرات'), String(courseSessions(course).length)],
      [ui('Students', 'الطلبة'), String((db.students || []).length)],
      [ui('Generated', 'تاريخ الإصدار'), docStamp()]
    ];
  }

  function auditSectionHtml(course) {
    var list = auditAll().slice().reverse();
    if (course) {
      list = list.filter(function (e) {
        var s = e.session ? sessionById(e.session) : null;
        return s ? inCourse(s, course) : true;
      });
    }
    var rows = list.map(function (e) {
      return '<tr><td>' + esc(fmtWhen(e.at)) + '</td>' +
        '<td>' + esc(e.byName || '') + '</td><td>' + esc(e.by || '') + '</td>' +
        '<td>' + esc(auditWord(e.action)) + '</td>' +
        '<td>' + esc(auditSessionLabel(e)) + '</td>' +
        '<td>' + esc(e.studentName ? e.studentName + ' \u00b7 ' + e.student : '') + '</td>' +
        '<td>' + esc(e.before || '\u2014') + '</td><td>' + esc(e.after || '\u2014') + '</td></tr>';
    });
    return docSection(ui('Every change, newest first', 'كل تغيير، الأحدث الأول'),
      accTable([ui('When', 'الوقت'), ui('Doctor', 'الدكتور'), ui('Doctor number', 'رقم الدكتور'),
        ui('Action', 'الإجراء'), ui('Session', 'المحاضرة'), ui('Student', 'الطالب'),
        ui('Before', 'قبل'), ui('After', 'بعد')],
        rows.length ? rows : ['<tr><td colspan="8" class="acc-empty">' +
          esc(ui('Nothing recorded yet on this device.', 'مفيش حاجة متسجّلة على الجهاز ده لسه.')) + '</td></tr>']));
  }

  function lecturesSectionHtml(course) {
    var list = courseSessions(course).slice().sort(function (a, b) {
      if (String(a.field_2 || '') !== String(b.field_2 || '')) return String(b.field_2 || '').localeCompare(String(a.field_2 || ''));
      return b.Id - a.Id;
    });
    var rows = list.map(function (s) {
      var ids = expectedIds(s), pre = presentCount(attendanceFor(s.Id), ids), held = sessionHeld(s);
      var st = isCancelled(s) ? ui('Cancelled', 'ملغاة')
        : (held ? (isEnded(s) ? ui('Held', 'اتقدّمت') : ui('Running', 'شغالة')) : ui('Never recorded', 'ما اتسجلش'));
      return '<tr><td>' + esc(s.field_2 ? fmtDateShort(s.field_2) : '') + '</td>' +
        '<td>' + esc(sessionName(s)) + '</td>' +
        '<td>' + esc(sessionCourse(s) || ui('No course', 'بدون كورس')) + '</td>' +
        '<td>' + esc(fmtHM(s.field_3)) + '</td>' +
        '<td>' + (isEnded(s) ? esc(fmtHM(s.field_4)) : esc(ui('not ended', 'لسه مفتوحة'))) + '</td>' +
        '<td>' + esc(lengthText(s)) + '</td>' +
        '<td class="num">' + ids.length + '</td><td class="num">' + (held ? pre : '\u2014') + '</td>' +
        '<td class="num">' + (held ? pctText(pre, ids.length) : '\u2014') + '</td>' +
        '<td>' + esc(st) + '</td></tr>';
    });
    return docSection(ui('Sessions on this device', 'المحاضرات على الجهاز ده'),
      accTable([ui('Date', 'التاريخ'), ui('Session', 'المحاضرة'), ui('Course', 'الكورس'),
        ui('Start', 'البداية'), ui('End', 'النهاية'), ui('Length', 'المدة'),
        ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Present %', 'نسبة الحضور'), ui('Status', 'الحالة')],
        rows.length ? rows : ['<tr><td colspan="10" class="acc-empty">' +
          esc(ui('No session recorded yet.', 'مفيش محاضرات متسجّلة لسه.')) + '</td></tr>']));
  }

  function coverageSectionHtml(course) {
    var map = {}, order = [];
    courseSessions(course).forEach(function (s) {
      if (isCancelled(s)) return;
      var c = sessionCourse(s) || ui('No course', 'بدون كورس');
      var t = activityKind(s);
      var k = c + '|' + t;
      var r = map[k];
      if (!r) { r = map[k] = { course: c, type: t, held: 0, expected: 0, present: 0, notRecorded: 0 }; order.push(k); }
      if (!sessionHeld(s)) { r.notRecorded++; return; }
      r.held++;
      var ids = expectedIds(s);
      r.expected += ids.length;
      r.present += presentCount(attendanceFor(s.Id), ids);
    });
    order.sort(function (a, b) {
      var x = map[a], y = map[b];
      if (x.course !== y.course) return String(x.course).localeCompare(String(y.course));
      return String(x.type).localeCompare(String(y.type));
    });
    var rows = order.map(function (k) {
      var r = map[k], planned = plannedFor(r.course, r.type), left = planned - r.held;
      return '<tr><td>' + esc(r.course) + '</td><td>' + esc(typeLabel(r.type)) + '</td>' +
        '<td class="num">' + planned + '</td><td class="num">' + r.held + '</td>' +
        '<td class="num">' + (left > 0 ? left : 0) + '</td>' +
        '<td class="num">' + r.notRecorded + '</td>' +
        '<td class="num">' + r.expected + '</td><td class="num">' + r.present + '</td>' +
        '<td class="num">' + pctText(r.present, r.expected) + '</td></tr>';
    });
    return docSection(ui('Held against the plan', 'اللي اتقدّم مقابل الخطة'),
      accTable([ui('Course', 'الكورس'), ui('Type', 'النوع'), ui('Planned', 'المخطط'),
        ui('Held', 'اتقدّمت'), ui('Still to go', 'الباقي'), ui('Never recorded', 'ما اتسجلش'),
        ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Present %', 'نسبة الحضور')],
        rows.length ? rows : ['<tr><td colspan="9" class="acc-empty">' +
          esc(ui('Nothing recorded yet.', 'مفيش حاجة متسجّلة لسه.')) + '</td></tr>']));
  }

  function nearSectionHtml(course) {
    var kinds = absenceKinds(), out = [];
    (db.students || []).forEach(function (st) {
      var id = String(st.field_1 || '').trim();
      ['lecture', 'lab', 'practical'].forEach(function (kind) {
        var a = absenceOfKinds(id, kinds[kind], course);
        if (!a.planned) return;
        var allow = Math.floor(a.planned * ABS_DENY[kind] / 100 + 1e-9);
        var st2 = warningAt(a.rate, kind);
        out.push({
          name: st.Title || id, id: id, kind: kind, held: a.planned, missed: a.missed,
          allow: allow, left: allow - a.missed, warn: st2
        });
      });
    });
    out.sort(function (a, b) {
      if (a.left !== b.left) return a.left - b.left;
      return b.missed - a.missed;
    });
    var rows = out.map(function (x) {
      return '<tr><td>' + esc(x.name) + '</td><td>' + esc(x.id) + '</td>' +
        '<td>' + esc(kindLabel(x.kind)) + '</td>' +
        '<td class="num">' + x.held + '</td><td class="num">' + x.missed + '</td>' +
        '<td class="num">' + x.allow + '</td>' +
        '<td class="num">' + (x.left < 0 ? ui('over by ', 'زاد ') + Math.abs(x.left) : x.left) + '</td>' +
        '<td>' + esc(x.warn ? docWarnName(x.warn.n) : ui('none', 'لا شيء')) + '</td></tr>';
    });
    return docSection(ui('Closest to the limit first', 'الأقرب للحد الأول'),
      accTable([ui('Student', 'الطالب'), ui('ID', 'الرقم'), ui('Type', 'النوع'),
        ui('Planned', 'المقرر'), ui('Absences used', 'غياب مستخدم'),
        ui('Absences allowed', 'غياب مسموح'), ui('Left', 'الباقي'), ui('Level', 'الإنذار')],
        rows.length ? rows : ['<tr><td colspan="8" class="acc-empty">' +
          esc(ui('No planned lectures yet.', 'مفيش مقرر لسه.')) + '</td></tr>']));
  }

  function sectionsSectionHtml(course) {
    var map = {}, order = [];
    (db.students || []).forEach(function (st) {
      var g = String(st.group || '').trim() || ui('No section', 'بدون سكشن');
      var r = map[g];
      if (!r) { r = map[g] = { name: g, students: 0, held: 0, missed: 0 }; order.push(g); }
      r.students++;
      var a = absenceOfKinds(String(st.field_1 || '').trim(), ['lecture', 'section', 'lab', 'practical'], course);
      r.held += a.held;
      r.missed += a.missed;
    });
    order.sort(function (a, b) {
      var x = map[a], y = map[b];
      var rx = x.held ? x.missed / x.held : -1, ry = y.held ? y.missed / y.held : -1;
      return ry - rx;
    });
    var rows = order.map(function (g) {
      var r = map[g];
      return '<tr><td>' + esc(r.name) + '</td><td class="num">' + r.students + '</td>' +
        '<td class="num">' + r.held + '</td><td class="num">' + r.missed + '</td>' +
        '<td class="num">' + pctText(r.missed, r.held) + '</td></tr>';
    });
    return docSection(ui('Absence by section, highest first', 'الغياب حسب السكشن، الأعلى الأول'),
      accTable([ui('Section', 'السكشن'), ui('Students', 'الطلبة'), ui('Sessions held', 'محاضرات اتقدّمت'),
        ui('Absences', 'غياب'), ui('Absent %', 'نسبة الغياب')],
        rows.length ? rows : ['<tr><td colspan="5" class="acc-empty">' +
          esc(ui('No students yet.', 'مفيش طلبة لسه.')) + '</td></tr>']));
  }

  var PACK_NOTES = {
    audit: ['Every line is written by the app when a change is made on this device: who did it, when, which session, which student, the value before and the value after. A change cannot be made without a line, and lines cannot be edited or deleted from the app. The log starts with this version; before it, only cancellations were recorded with who, when and why.',
      'كل سطر بيكتبه التطبيق لما يتعمل تغيير على الجهاز ده: مين عمله، وامتى، وأنهي محاضرة، وأنهي طالب، والقيمة قبل وبعد. مفيش تغيير بيتعمل من غير سطر، ومفيش سطر بيتعدل أو يتمسح من التطبيق. السجل بيبدأ من النسخة دي؛ قبلها كان بيتسجل الإلغاء بس ومين عمله وامتى وليه.'],
    lectures: ['One row per session: when it started, when it ended, how long it ran, how many students were expected and how many were recorded. A session that was started and never ended says so instead of showing a length.',
      'سطر لكل محاضرة: بدأت امتى، وخلصت امتى، ومدةها، وكام طالب متوقع وكام اتسجل. المحاضرة اللي بدأت وما اتقفلتش بيقول كده بدل ما يعرض مدة.'],
    coverage: ['Held against the plan for that course and type. The plan is the app plan for each type, the same for every course, until the Sheet carries a plan per course. A cancelled session is in no count; a session that was never recorded is counted on its own.',
      'اللي اتقدّم مقابل الخطة للكورس والنوع. الخطة هي خطة التطبيق لكل نوع، زي بعضها لكل الكورسات، لحد ما الشيت يبقى فيه خطة لكل كورس. المحاضرة الملغاة مش داخلة في أي حساب، واللي ما اتسجلتش بتتحسب لوحدها.'],
    near: ['Absences allowed is the limit for that activity type applied to the sessions held so far, and Left is what the student can still miss without passing it. Counts, not thresholds: a student exactly on the limit is inside the rule.',
      'الغياب المسموح هو الحد لنوع النشاط ده مطبّق على المحاضرات اللي اتقدّمت لحد دلوقتي، والباقي هو اللي الطالب يقدر يغيبه من غير ما يعدّي الحد. أعداد مش نسب: والطالب اللي على الحد بالظبط جوّه القاعدة.'],
    sections: ['Absence per section: every held session a student in that section was expected in, and the ones he missed. The percentage is the section total, so the highest ones stand out first.',
      'الغياب حسب السكشن: كل محاضرة اتقدّمت وكان طالب السكشن ده متوقع فيها، واللي غابها. النسبة إجمالي السكشن، فالأعلى بيظهر الأول.'],
    pack: ['The whole term in one document: the audit trail, every session with its length, coverage against the plan, the students closest to the limit, and absence per section. Ready to drop into an accreditation file. No threshold percentages are printed anywhere: the warning is a word, and the figures are the student\u2019s own.',
      'الترم كله في مستند واحد: سجل التغييرات، وكل محاضرة بمدةها، والتغطية مقابل الخطة، والأقرب للحد، والغياب حسب السكشن. جاهز يتحط في ملف الاعتماد. مفيش نسب حد مطبوعة في أي مكان: الإنذار كلمة، والأرقام بتاعة الطالب نفسه.']
  };
  function packBody(id, course) {
    if (id === 'audit') return auditSectionHtml(course);
    if (id === 'lectures') return lecturesSectionHtml(course);
    if (id === 'coverage') return coverageSectionHtml(course);
    if (id === 'near') return nearSectionHtml(course);
    if (id === 'sections') return sectionsSectionHtml(course);
    return auditSectionHtml(course) + lecturesSectionHtml(course) + coverageSectionHtml(course) +
      nearSectionHtml(course) + sectionsSectionHtml(course);
  }
  function packDocFor(id, course) {
    var d = null;
    for (var i = 0; i < PACK_DOCS.length; i++) if (PACK_DOCS[i].id === id) d = PACK_DOCS[i];
    if (!d) d = PACK_DOCS[0];
    var note = PACK_NOTES[d.id] || PACK_NOTES.audit;
    return docShell({
      title: ui(d.en, d.ar),
      meta: packMeta(course),
      note: ui(note[0], note[1]),
      body: packBody(d.id, course)
    });
  }

  function renderPacks() {
    if (!db.me) { go({ name: 'signin' }); return; }
    var courses = accCourses();
    if (packState.course && courses.indexOf(packState.course) < 0) packState.course = '';
    var courseChips = '<button class="lvlchip' + (packState.course ? '' : ' on') + '" data-pcourse="" type="button">' +
        esc(ui('All courses', 'كل الكورسات')) + '</button>' +
      courses.map(function (c) {
        return '<button class="lvlchip' + (packState.course === c ? ' on' : '') + '" data-pcourse="' + esc(c) + '" type="button">' +
          esc(c) + '</button>';
      }).join('');
    var docChips = PACK_DOCS.map(function (d) {
      return '<button class="lvlchip' + (packState.doc === d.id ? ' on' : '') + '" data-pdoc="' + d.id + '" type="button">' +
        esc(ui(d.en, d.ar)) + '</button>';
    }).join('');
    app.innerHTML =
      '<main class="screen sheets docscren packdoc">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Reports', 'التقارير')) + '</h1><p>' +
            esc(ui('Six reports, ready to print', 'ست تقارير، جاهزة للطباعة')) + '</p></div>' +
        '</div>' +
        '<div class="lvlrow">' + courseChips + '</div>' +
        '<div class="lvlrow">' + docChips + '</div>' +
        printBar('packPrint') +
        packDocFor(packState.doc, packState.course) +
      '</main>';
    bindPrint();
    [].forEach.call(document.querySelectorAll('[data-pcourse]'), function (b) {
      b.addEventListener('click', function () { packState.course = b.getAttribute('data-pcourse') || ''; renderPacks(); });
    });
    [].forEach.call(document.querySelectorAll('[data-pdoc]'), function (b) {
      b.addEventListener('click', function () { packState.doc = b.getAttribute('data-pdoc') || 'audit'; renderPacks(); });
    });
  }

  function renderAccredit() {
    /* The plan a course is measured against comes from its own Lectures cell,
       so the list is read here too: without it every course falls back to the
       app's default plan and the report would quietly be the old one. */
    if (!COURSES.list.length && !COURSES.busy && cloudOn()) {
      loadCourses(false).then(function () { if (route && route.name === 'accredit') renderAccredit(); });
    }
    var d = accCompute();
    var months = accMonths(), courses = accCourses(), levels = levelList();
    if (accFilter.month && months.indexOf(accFilter.month) < 0) accFilter.month = '';
    if (accFilter.course && courses.indexOf(accFilter.course) < 0) accFilter.course = '';
    var cohort = accFilter.level === '~none'
      ? ui('Unassigned students only', 'الطلبة غير المحدّدين فقط')
      : (accFilter.level ? ui('Level ', 'الفرقة ') + accFilter.level : ui('All levels on this device', 'كل الفرق على الجهاز'));
    var period = accFilter.month ? accMonthLabel(accFilter.month)
      : (d.dates.length
        ? fmtDateShort(d.dates[0]) + ' \u2013 ' + fmtDateShort(d.dates[d.dates.length - 1])
        : ui('No lecture recorded yet', 'مفيش محاضرات متسجّلة'));
    var levelRows = d.levels.map(function (b) {
      return '<tr><td>' + esc(levelLabel(b.level)) + '</td>' +
        '<td class="num">' + Object.keys(b.courses).length + '</td>' +
        '<td class="num">' + b.held + '</td>' +
        '<td class="num">' + b.expected + '</td>' +
        '<td class="num">' + b.present + '</td>' +
        '<td class="num">' + (b.expected - b.present) + '</td>' +
        '<td class="num">' + pctText(b.present, b.expected) + '</td>' +
        '<td class="num">' + pctText(b.expected - b.present, b.expected) + '</td></tr>';
    });
    var courseRows = d.rows.map(function (r) {
      return '<tr><td>' + esc(r.course) + '</td><td>' + esc(levelLabel(r.level)) + '</td>' +
        '<td class="num">' + r.held + '</td>' +
        '<td class="num">' + r.expected + '</td>' +
        '<td class="num">' + r.present + '</td>' +
        '<td class="num">' + (r.expected - r.present) + '</td>' +
        '<td class="num">' + pctText(r.present, r.expected) + '</td>' +
        '<td class="num">' + pctText(r.expected - r.present, r.expected) + '</td></tr>';
    });
    var totalRow = '<tr class="total"><td>' + esc(ui('Total', 'الإجمالي')) + '</td><td></td>' +
      '<td class="num">' + d.tot.held + '</td><td class="num">' + d.tot.expected + '</td>' +
      '<td class="num">' + d.tot.present + '</td><td class="num">' + (d.tot.expected - d.tot.present) + '</td>' +
      '<td class="num">' + pctText(d.tot.present, d.tot.expected) + '</td>' +
      '<td class="num">' + pctText(d.tot.expected - d.tot.present, d.tot.expected) + '</td></tr>';
    var emptyRow = '<tr><td colspan="8" class="acc-empty">' +
      esc(ui('No lecture has been held in this selection yet.', 'مفيش محاضرات اتقدّمت في الاختيار ده لسه.')) + '</td></tr>';

    var lectureLine = function (s) {
      var audit = cancelAuditText(s);
      return esc(sessionName(s) + ' \u00b7 ' + (s.field_2 ? fmtDateShort(s.field_2) : '') +
        (sessionCourse(s) ? ' \u00b7 ' + sessionCourse(s) : '')) +
        (audit ? '<span class="acc-audit">' + esc(audit) + '</span>' : '');
    };
    var outside = '<p class="acc-note">' + esc(ui('Cancelled', 'ملغاة')) + ' \u00b7 ' + d.cancelled.length + '</p>' +
      (d.cancelled.length ? '<ul class="acc-list">' + d.cancelled.map(function (s) { return '<li>' + lectureLine(s) + '</li>'; }).join('') + '</ul>' : '') +
      '<p class="acc-note">' + esc(ui('Never recorded (started and left without attendance or an end)', 'ما اتسجلش ليها حضور (بدأت واتسابت من غير حضور ولا إنهاء)')) + ' \u00b7 ' + d.never.length + '</p>' +
      (d.never.length ? '<ul class="acc-list">' + d.never.map(function (s) { return '<li>' + lectureLine(s) + '</li>'; }).join('') + '</ul>' : '');

    app.innerHTML =
      '<main class="screen sheets accredit">' +
        '<div class="topbar no-print">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Accreditation report', 'تقرير الاعتماد')) + '</h1>' +
            '<p>' + esc(ui('Attendance by course and level', 'الحضور حسب الكورس والفرقة')) + '</p></div>' +
        '</div>' +
        '<div class="accfilters no-print">' +
          '<div class="accf"><label>' + esc(ui('Period', 'الفترة')) + '</label><select id="accMonth">' +
            '<option value="">' + esc(ui('All recorded lectures', 'كل المحاضرات المسجّلة')) + '</option>' +
            months.map(function (m) { return '<option value="' + esc(m) + '"' + (accFilter.month === m ? ' selected' : '') + '>' + esc(accMonthLabel(m)) + '</option>'; }).join('') +
          '</select></div>' +
          '<div class="accf"><label>' + esc(ui('Level', 'الفرقة')) + '</label><select id="accLevel">' +
            '<option value="">' + esc(ui('All levels', 'كل الفرق')) + '</option>' +
            levels.map(function (v) { return '<option value="' + esc(v) + '"' + (accFilter.level === v ? ' selected' : '') + '>' + esc(v) + '</option>'; }).join('') +
            '<option value="~none"' + (accFilter.level === '~none' ? ' selected' : '') + '>' + esc(ui('Unassigned', 'غير محدّد')) + '</option>' +
          '</select></div>' +
          '<div class="accf"><label>' + esc(ui('Course', 'الكورس')) + '</label><select id="accCourse">' +
            '<option value="">' + esc(ui('All courses', 'كل الكورسات')) + '</option>' +
            courses.map(function (c) { return '<option value="' + esc(c) + '"' + (accFilter.course === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') +
          '</select></div>' +
        '</div>' +
        '<div class="accactions no-print">' +
          '<button class="cbtn primary" id="accPrint" data-print type="button">' + esc(ui('Print or save as PDF', 'اطبع أو احفظ PDF')) + '</button>' +
          '<button class="cbtn ghost" id="accXlsx" type="button">' + esc(ui('Download .xlsx', 'نزّل .xlsx')) + '</button>' +
        '</div>' +
        '<article class="acc-doc printdoc" id="accDoc">' +
          docHead({
            title: ui('Attendance report for accreditation', 'تقرير الحضور للاعتماد'),
            meta: [
              [ui('Period', 'الفترة'), esc(period)],
              [ui('Cohort', 'الفئة'), esc(cohort) + (accFilter.course ? ' \u00b7 ' + esc(accFilter.course) : '')],
              [ui('Lectures held', 'محاضرات اتقدّمت'), String(d.tot.held)],
              [ui('Generated', 'تاريخ الإصدار'), esc(fmtDateShort(todayISO()) + ' \u00b7 ' + nowHM())]
            ],
            note: ui('Every percentage on this page divides by the attendances expected in lectures that were actually held: the students on each held lecture\u2019s list, added up. Cancelled lectures and lectures that were never recorded are listed at the end and are in no denominator, so a lecture that did not happen can never appear as an absence.',
              'كل نسبة على الصفحة دي مقسومة على الحضور المتوقع في المحاضرات اللي اتقدّمت فعلًا: عدد الطلبة في قايمة كل محاضرة اتقدّمت، مجموع. المحاضرات الملغاة والمحاضرات اللي ما اتسجلش ليها حضور متذكورة في الآخر ومش داخلة في أي حساب، فمحاضرة ما حصلتش عمرها ما تتحسب غياب.')
          }) +
          '<section class="acc-sec">' +
            '<h2>' + esc(ui('Attendance by student level', 'الحضور حسب الفرقة')) + '</h2>' +
            accTable([ui('Level', 'الفرقة'), ui('Courses', 'كورسات'), ui('Lectures held', 'محاضرات اتقدّمت'),
              ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Absent', 'غايب'),
              ui('Present %', 'نسبة الحضور'), ui('Absent %', 'نسبة الغياب')],
              levelRows.length ? levelRows : [emptyRow],
              levelRows.length ? totalRow : '') +
          '</section>' +
          '<section class="acc-sec">' +
            '<h2>' + esc(ui('Attendance by course and level', 'الحضور حسب الكورس والفرقة')) + '</h2>' +
            accTable([ui('Course', 'الكورس'), ui('Level', 'الفرقة'), ui('Lectures held', 'محاضرات اتقدّمت'),
              ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Absent', 'غايب'),
              ui('Present %', 'نسبة الحضور'), ui('Absent %', 'نسبة الغياب')],
              courseRows.length ? courseRows : [emptyRow],
              courseRows.length ? totalRow : '') +
          '</section>' +
          '<section class="acc-sec">' +
            '<h2>' + esc(ui('Lectures outside the denominators', 'محاضرات خارج الحساب')) + '</h2>' +
            outside +
          '</section>' +
          '<footer class="acc-foot">' + esc(ui(
            'Compiled from the attendance records on this device. It is not a consolidated record of the sheet or of the other doctors\u2019 phones. A lecture counts as held when it was not cancelled and at least one check-in or an end time was recorded. Every cancellation is recorded with who cancelled it, when and why, and the lecture is listed above instead of being counted. Absence is counted by activity type: lectures and sections as one fraction, lab and practical each on its own. The student is denied when his absence passes the limit set for that activity type, and a student sitting exactly on the limit is still inside the rule.',
            'مُجمَّع من سجلات الحضور على الجهاز ده. مش سجل مجمّع من الشيت ولا من تليفونات الدكاترة التانية. المحاضرة بتتحسب اتقدّمت لو ما اتلغتش واتسجل عليها حضور واحد على الأقل أو وقت إنهاء. وكل إلغاء متسجّل بمين ألغى وامتى وليه، والمحاضرة مذكورة فوق بدل ما تتحسب. والغياب بيتحسب حسب نوع النشاط: المحاضرات والسكاشن نسبة واحدة، والمعمل والعملي كل واحد لوحده. والطالب بيتحرم لما غيابه يعدّي الحد المحدد لنوع النشاط، واللي على الحد بالظبط لسه جوّه القاعدة.')) + '</footer>' +
        '</article>' +
      '</main>';

    var mSel = document.getElementById('accMonth'), lSel = document.getElementById('accLevel'), cSel = document.getElementById('accCourse');
    if (mSel) mSel.addEventListener('change', function () { accFilter.month = mSel.value; renderAccredit(); });
    if (lSel) lSel.addEventListener('change', function () { accFilter.level = lSel.value; renderAccredit(); });
    if (cSel) cSel.addEventListener('change', function () { accFilter.course = cSel.value; renderAccredit(); });
    var xl = document.getElementById('accXlsx');
    if (xl) xl.addEventListener('click', function () {
      var out = [[ui('Course', 'الكورس'), ui('Level', 'الفرقة'), ui('Lectures held', 'محاضرات اتقدّمت'),
        ui('Expected', 'متوقع'), ui('Present', 'حاضر'), ui('Absent', 'غايب'),
        ui('Present %', 'نسبة الحضور'), ui('Absent %', 'نسبة الغياب')]];
      d.rows.forEach(function (r) {
        out.push([r.course, levelLabel(r.level), r.held, r.expected, r.present, r.expected - r.present,
          pctText(r.present, r.expected), pctText(r.expected - r.present, r.expected)]);
      });
      out.push([]);
      out.push([ui('Cancelled lectures', 'محاضرات ملغاة'), d.cancelled.length]);
      d.cancelled.forEach(function (s) { out.push(['', s.field_1 || '', s.field_2 || '', cancelAuditText(s)]); });
      out.push([ui('Never recorded', 'ما اتسجلش ليها حضور'), d.never.length]);
      d.never.forEach(function (s) { out.push(['', s.field_1 || '', s.field_2 || '']); });
      downloadXlsx(out, 'Accreditation', 'accreditation-report.xlsx');
    });
    bindPrint();
  }

  function renderReport() {
    var rows = reportRows();
    var tot = rows.reduce(function (a, x) {
      a.expected += x.expected; a.actual += x.actual; a.recorded += x.recorded;
      a.missing += x.missing; a.cancelled += x.cancelled;
      return a;
    }, { expected: 0, actual: 0, recorded: 0, missing: 0, cancelled: 0 });
    var pct = tot.expected ? (tot.actual / tot.expected) * 100 : 0;
    /* How many of the term's lectures this lecturer has recorded, per type:
       the same source as the lock in the lecture picker, so the two never
       disagree. A build without the type control has no per-type count, so
       the card is left out. */
    var doneByType = LECTURE_TYPES_ON ? recordedByType() : null;

    var cards = rows.map(function (x) {
      var inner = '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="txt"><h2>' + (x.roster.subject ? datum(x.roster.subject) : I18N.t('Roster')) + '</h2>' +
        '<p>' + esc(x.roster.id ? (rosterMeta(x.roster) || I18N.t('No group')) : ui('Started from the device list', 'بدأت من قائمة الجهاز')) + '</p>' +
        (x.course || x.department
          ? '<p class="sub2">' + esc((x.course || '') + (x.department ? (x.course ? ' \u00b7 ' : '') + x.department : '')) + '</p>'
          : '') +
        '<p class="sub2">' + esc(reportLine(x)) + '</p></div>';
      return x.roster.id
        ? '<li class="lecrow"><a class="rowcard leccard" data-nav="roster:' + esc(x.roster.id) + '" href="#">' + inner + ICON_CHEV + '</a></li>'
        : '<li class="lecrow"><div class="rowcard leccard">' + inner + '</div></li>';
    }).join('') || '<li class="emptyrow">No rosters yet, so there is nothing to report.</li>';

    app.innerHTML =
      '<main class="screen sheets docscren">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Term report', 'تقرير الترم')) + '</h1><p>' + esc(ui('Expected against actual', 'المتوقع مقابل الحاضر')) + '</p></div>' +
        '</div>' +
        (LECTURE_TYPES_ON ?
        '<section class="card">' +
          '<p class="cstat">' + esc(ui('Recorded', 'المسجّل')) + '</p>' +
          '<div class="typecounts">' + LEC_TYPES.map(function (t) {
            return '<div class="tc"><span>' + esc(typeName(t.id)) + '</span>' +
              '<b>' + Object.keys(doneByType[t.id] || {}).length + '</b></div>';
          }).join('') + '</div>' +
          '<p class="cline">' + esc(ui('Recorded by you on this device.', 'مسجّلة باسمك على الجهاز ده.')) + '</p>' +
        '</section>' : '') +
        '<section class="card">' +
          '<p class="cstat">' + esc(ui('Roster totals', 'إجمالي الكشوف')) + '</p>' +
          '<p class="bigpct">' + Math.round(pct) + '%</p>' +
          '<p class="cline">' + esc((I18N.lang() === 'ar'
            ? tot.actual + ' من ' + tot.expected + ' حضور متوقع \u00b7 ' +
              countOf(tot.recorded, 'counted', 'محاضرة واحدة محسوبة', 'محاضرتين محسوبتين', 'محاضرات محسوبة') +
              ' \u00b7 ' + countOf(tot.missing, 'not recorded', 'ما اتسجلش', 'ما اتسجلوش', 'ما اتسجلوش') +
              (tot.cancelled ? ' \u00b7 ' + countOf(tot.cancelled, 'cancelled', 'ملغاة', 'ملغيتين', 'ملغاة') : '')
            : tot.actual + ' of ' + tot.expected + ' expected attendances \u00b7 ' +
              tot.recorded + (tot.recorded === 1 ? ' lecture counted' : ' lectures counted') + ' \u00b7 ' +
              tot.missing + ' not recorded' +
              (tot.cancelled ? ' \u00b7 ' + tot.cancelled + ' cancelled' : ''))) + '</p>' +
          '<p class="cline">' + esc(seesEveryDoctor()
            ? ui('This view uses every lecture on this device, including the ones started from the device list with no roster. It has no term or year filter.',
                'العرض ده بيستخدم كل محاضرة على الجهاز، بما فيها اللي بدأت من قائمة الجهاز من غير كشف. مفيش فلتر ترم أو سنة.')
            : ui('This view uses your own lectures only, the ones this Doctor ID started on this device.',
                'العرض ده بيستخدم محاضراتك انت بس، اللي بدأها رقم الدكتور ده على الجهاز.')) + '</p>' +
          '<div class="cactions">' +
            '<button class="cbtn ghost" id="repExport" type="button">Download .xlsx</button>' +
            '<button class="cbtn primary" id="repPrint" data-print type="button">' +
              esc(ui('Print or save as PDF', 'اطبع أو احفظ PDF')) + '</button>' +
          '</div>' +
        '</section>' +
        '<ul class="list">' + cards + '</ul>' +
        '<p class="cnote">' + esc(ui('A lecture whose attendance was never recorded is counted on its own and is not treated as an absence. A recorded lecture with nobody present still counts, so a zero is a real zero.',
          'المحاضرة اللي ما اتسجلش ليها حضور بتتحسب لوحدها ومش بتتحسب غياب. والمحاضرة المسجّلة من غير ولا حاضر بتتحسب برضه، فالصفر صفر حقيقي.')) + '</p>' +
        termDoc() +
      '</main>';

    var ex = document.getElementById('repExport');
    if (ex) ex.addEventListener('click', function () {
      var out = [['Roster', 'Subject', 'Course', 'Department', 'Year', 'Group', 'Doctor', 'Students',
        'Lectures counted', 'Not recorded', 'Expected', 'Actual', 'Percent']];
      rows.forEach(function (x) {
        out.push([x.roster.id, x.roster.subject || '', x.course || '', x.department || '',
          x.roster.year || '', x.roster.group || '', x.roster.doctorName || '', (x.roster.ids || []).length,
          x.recorded, x.missing, x.expected, x.actual, Math.round(x.pct) + '%']);
      });
      downloadXlsx(out, 'Term report', 'sigmatrack-term-report.xlsx');
    });
    bindPrint();
  }

  /* The course a lecture carries, as «NUR401 · Critical Care Nursing». The code
     is what the institution's list calls it; the name is what a reader needs. */
  function courseLine(s) {
    if (!s) return '';
    var code = String(s.courseCode || '').trim();
    var name = String(s.courseName || sessionCourse(s) || '').trim();
    if (code && name && code.toLowerCase() !== name.toLowerCase()) return code + ' \u00b7 ' + name;
    return code || name;
  }

  /* The department a lecture carries, in the reader's language. */
  function sessionDept(s) {
    if (!s) return '';
    if (I18N.lang() === 'ar') return String(s.deptAr || s.dept || '');
    return String(s.dept || s.deptAr || '');
  }

  /* lang: the language the rows were named in. A lecture's name is built when
     the rows are read, so a change of language has to read them again or the
     cards keep the old language. */
  var dayRep = { day: '', rows: null, windows: [], err: '', busy: false, local: false, lang: '', noDept: false };

  function dayRepLocalRows(day) {
    var rows = [];
    sessionsInScope().forEach(function (s) {
      if (String(s.field_2 || '') !== day) return;
      var present = {};
      attendanceFor(s.Id).forEach(function (a) { present[String(a.field_1 || '').trim()] = a; });
      var ids = expectedIds(s);
      if (!ids.length) ids = Object.keys(present);
      ids.forEach(function (id) {
        var a = present[String(id)];
        var st = studentById(id);
        rows.push({
          lecture: sessionName(s), doctor: ((db.me && db.me.name) || ''), studentId: String(id),
          name: (st && st.Title) || '', status: a ? 'present' : 'absent',
          time: a && a.field_3 ? String(a.field_3) : ''
        });
      });
      Object.keys(present).forEach(function (id) {
        if (ids.indexOf(id) >= 0) return;
        var a = present[id], st = studentById(id);
        rows.push({ lecture: sessionName(s), doctor: ((db.me && db.me.name) || ''), studentId: String(id),
          name: (st && st.Title) || '', status: 'present', time: a && a.field_3 ? String(a.field_3) : '' });
      });
    });
    /* The doctor reads this list to see who came, so the present sit on top and
       the absent follow, each group in the roster's own order. */
    rows.sort(function (x, y) {
      var px = x.status === 'present' ? 0 : 1, py = y.status === 'present' ? 0 : 1;
      if (px !== py) return px - py;
      return String(x.studentId).localeCompare(String(y.studentId), undefined, { numeric: true });
    });
    return rows;
  }

  function dayRepLoad(day, after) {
    dayRep.day = day; dayRep.err = ''; dayRep.busy = true;
    if (after) after();
    var done = function (rows, local) {
      dayRep.rows = rows; dayRep.local = local; dayRep.busy = false; dayRep.lang = I18N.lang();
      if (after) after();
    };
    /* The self registration's windows for the day, unfiltered: the open one is
       the app's business, a closed one still explains the lecture. */
    dayRep.windows = [];
    cloudGet('regstate', whoParam()).then(function (j) {
      var list = (j && (j.windows || (j.window ? [j.window] : []))) || [];
      dayRep.windows = list;
      if (route.name === 'day' && dayRep.rows) renderDayReports();
    }).catch(function () { });
    cloudGet('attendance', whoParam() + '&date=' + encodeURIComponent(day)).then(function (j) {
      if (!j || !j.ok) throw new Error((j && j.error) || 'refused');
      /* The sheet cuts a Supervisor's read to his own department already. The
         same cut is made here as well, so a server that answered more than it
         should still cannot put another department's lecture on his screen. */
      dayRep.noDept = !!j.noDepartment;
      done((j.rows || []).filter(rowInScope), false);
    }).catch(function (e) {
      dayRep.err = String((e && e.message) || '');
      done(dayRepLocalRows(day), true);
    });
  }

  /* The rows of one day, grouped into lectures, with the self registration's
     own window beside each one. */
  function dayRepLectures(day) {
    var rows = dayRep.rows || [];
    var by = {};
    var order = [];
    rows.forEach(function (r) {
      var k = String(r.lecture || '').toLowerCase();
      if (!by[k]) { by[k] = { name: r.lecture || '', doctor: r.doctor || '', rows: [] }; order.push(k); }
      by[k].rows.push(r);
    });
    var windows = (dayRep.windows || []);
    var out = order.map(function (k) {
      var l = by[k];
      var win = null;
      for (var i = 0; i < windows.length; i++) {
        var w = windows[i];
        if (String(w.course || '').toLowerCase() === String(l.name || '').toLowerCase() && String(w.date || '') === day) { win = w; break; }
      }
      var present = l.rows.filter(function (r) { return String(r.status).toLowerCase() === 'present'; }).length;
      return { name: l.name, doctor: l.doctor, rows: l.rows, win: win, present: present, absent: l.rows.length - present };
    });
    /* Opened and nobody registered: the lecture belongs to the day with a zero. */
    windows.forEach(function (w) {
      if (String(w.date || '') !== day) return;
      var name = String(w.course || '');
      /* A window that carries no rows of its own is only worth a card when the
         day has nothing else: otherwise the same lecture is already in the list
         under the name this device gave it, and a second empty card appears. */
      if (!name || out.length) return;
      for (var i = 0; i < out.length; i++) {
        if (String(out[i].name || '').toLowerCase() === name.toLowerCase()) return;
      }
      out.push({ name: name, doctor: w.doctor || '', rows: [], win: w, present: 0, absent: 0 });
    });
    out.sort(function (a, b) {
      var wa = (a.win && a.win.opensAt) || '', wb = (b.win && b.win.opensAt) || '';
      if (wa !== wb) return String(wa).localeCompare(String(wb));
      return String(a.name).localeCompare(String(b.name));
    });
    return out;
  }

  function dayRepState(l) {
    if (!l.win) return { cls: 'none', label: ui('Doctor check-in', 'تسجيل من الدكتور') };
    var now = Date.now();
    var o = Date.parse(l.win.opensAt || ''), c = Date.parse(l.win.closesAt || '');
    if (o && c && now >= o && now < c) return { cls: 'open', label: ui('Open now', 'مفتوحة الآن') };
    return { cls: 'closed', label: ui('Closed', 'مقفلة') };
  }

  function renderDayReports() {
    if (dayRep.rows && dayRep.lang && dayRep.lang !== I18N.lang()) { dayRep.rows = null; }
    if (!canReport()) {
      toast(ui('The day reports are for an Admin or a Supervisor', 'كشوف اليوم للأدمن أو السوبيرفايزر'), 'err');
      return renderSettings();
    }
    var day = dayRep.day || todayISO();
    var list = dayRep.rows ? dayRepLectures(day) : null;
    var present = 0, absent = 0;
    (list || []).forEach(function (l) { present += l.present; absent += l.absent; });
    var pctOf = function (n, d) { return d ? Math.round(n / d * 100) + '%' : '—'; };
    /* The label sits over the figure: the card is read as "present: 7", the
       name first and the number under it, both centred in the card. */
    var stat = function (n, label) {
      return '<div class="dstat"><span>' + esc(label) + '</span><b>' + esc(String(n)) + '</b></div>';
    };
    var card = function (l) {
      var st = dayRepState(l);
      var when = l.win ? (fmtClock(l.win.opensAt) + (l.win.closesAt ? ' – ' + fmtClock(l.win.closesAt) : '')) : '';
      /* Present above absent: this list is read to see who came. Inside each group
       the check-in time orders the row, and an absent row has no time at all,
       which is why sorting by time alone put the absent on top. */
      var rows = l.rows.slice().sort(function (a, b) {
        var pa = String(a.status).toLowerCase() === 'present' ? 0 : 1;
        var pb = String(b.status).toLowerCase() === 'present' ? 0 : 1;
        if (pa !== pb) return pa - pb;
        return String(a.time || '').localeCompare(String(b.time || ''));
      });
      return '<section class="dlect">' +
        '<div class="dhead">' +
          '<div class="dtop"><h2>' + esc(l.name) + '</h2><div class="dchips">' +
            '<span class="dchip ok">' + esc(ui('Present ', 'حاضر ')) + l.present + '</span>' +
            '<span class="dchip bad">' + esc(ui('Absent ', 'غايب ')) + l.absent + '</span>' +
            '<span class="dchip">' + pctOf(l.present, l.present + l.absent) + '</span>' +
          '</div></div>' +
          '<p class="dmeta"><span class="dstate ' + st.cls + '">' + esc(st.label) + '</span>' +
            (l.doctor ? '<span>' + esc(l.doctor) + '</span>' : '') +
            (when ? '<span>' + esc(when) + '</span>' : '') + '</p>' +
        '</div>' +
        (rows.length
          ? '<table class="dtable"><thead><tr><th>' + esc(ui('Student', 'الطالب')) + '</th><th>' + esc(ui('ID', 'الرقم')) +
            '</th><th>' + esc(ui('Status', 'الحالة')) + '</th><th>' + esc(ui('Time', 'الوقت')) + '</th></tr></thead><tbody>' +
            rows.map(function (r) {
              return '<tr><td class="dname">' + esc(r.name || '—') + '</td><td class="dnum">' + esc(r.studentId) +
                '</td><td>' + esc(String(r.status).toLowerCase() === 'present' ? ui('Present', 'حاضر') : ui('Absent', 'غايب')) +
                '</td><td class="dnum">' + esc(fmtClock(r.time || '')) + '</td></tr>';
            }).join('') + '</tbody></table>'
          : '') +
        '</section>';
    };
    app.innerHTML =
      '<main class="screen sheets dayrep">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Reports by day', 'الكشوف باليوم')) + '</h1>' +
            '<p>' + esc(deptScopeLine() || ui('The day\u2019s lectures and how each one stands', 'محاضرات اليوم وحالة كل واحدة')) + '</p></div>' +
        '</div>' +
        '<div class="dbar">' +
          '<button class="dbtn" id="dPrev" type="button" aria-label="previous day">\u2039</button>' +
          '<input type="date" id="dDate" value="' + esc(day) + '">' +
          '<button class="dbtn" id="dNext" type="button" aria-label="next day">\u203a</button>' +
          '<button class="dbtn primary" id="dToday" type="button">' + esc(ui('Today', 'النهاردة')) + '</button>' +
        '</div>' +
        '<div class="dwrap">' +
        (dayRep.noDept
          ? '<p class="dnote">' + esc(ui('Your row in the Doctors tab has no department yet, so there is nothing to report. Ask the admin to set it.',
            'صفك في تاب الدكاترة مفيهوش قسم لسه، فمفيش حاجة تتعرض. اطلب من الأدمن يحدده.')) + '</p>' : '') +
        (dayRep.local && dayRep.rows
          ? '<p class="dnote">' + esc(ui('No connection to the sheet: this is the record on this phone.',
            'مفيش اتصال بالشيت: ده السجل اللي على الموبايل.')) + '</p>' : '') +
        (list
          ? '<div class="dstats">' + stat(list.length, list.length === 1 ? ui('Lecture', 'محاضرة') : ui('Lectures', 'محاضرات')) + stat(present, ui('Present', 'حاضر')) +
            stat(absent, ui('Absent', 'غايب')) + stat(pctOf(present, present + absent), ui('Attendance', 'نسبة الحضور')) + '</div>' +
            (list.length ? list.map(card).join('')
              : '<div class="dempty">' + esc(ui('No lectures on this day', 'مفيش محاضرات في اليوم ده')) + '</div>')
          : '<div class="dempty">' + esc(ui('Reading the day\u2026', 'بيقرا اليوم…')) + '</div>') +
        printBar('dayPrint') +
        '</div>' +
      '</main>';
    var go = function (d) { dayRepLoad(d, function () { renderDayReports(); }); };
    var pv = document.getElementById('dPrev');
    if (pv) pv.addEventListener('click', function () { go(dayRepShift(dayRep.day || day, -1)); });
    var nx = document.getElementById('dNext');
    if (nx) nx.addEventListener('click', function () { go(dayRepShift(dayRep.day || day, 1)); });
    var td = document.getElementById('dToday');
    if (td) td.addEventListener('click', function () { go(todayISO()); });
    var dt = document.getElementById('dDate');
    if (dt) dt.addEventListener('change', function () { if (dt.value) go(dt.value); });
    if (!dayRep.rows && !dayRep.busy) go(day);
    bindPrint();
    /* The header's bell, language and theme are mounted by go(); this screen
       draws itself again when the day arrives, so it mounts them again. */
    mountTopActions();
  }

  function dayRepShift(day, n) {
    var d = new Date(String(day) + 'T12:00:00');
    if (isNaN(d.getTime())) return todayISO();
    d.setDate(d.getDate() + n);
    var m = d.getMonth() + 1, dd = d.getDate();
    return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (dd < 10 ? '0' : '') + dd;
  }


  function renderSheets() {
    var items = sessionsInScope().slice().sort(function (a, b) {
      if (a.field_2 !== b.field_2) return String(b.field_2 || '').localeCompare(String(a.field_2 || ''));
      return b.Id - a.Id;
    });
    var cards = items.map(function (s) {
      var ids = expectedIds(s);
      var n = presentCount(attendanceFor(s.Id), ids);
      var total = ids.length;
      return '<li class="lecrow"><a class="rowcard leccard" data-nav="sheet:' + s.Id + '" href="#">' +
        '<span class="chip">' + ICON_DOC + '</span>' +
        '<div class="txt"><h2>' + codeHtml(sessionName(s)) + '</h2>' +
        '<p>' + esc(fmtDateShort(s.field_2)) + ' &middot; ' + esc(fmtHM(s.field_3)) +
          (sessionDept(s) ? ' &middot; ' + esc(sessionDept(s)) : '') + '</p>' +
        '<p class="sub2">' + n + ' of ' + total + ' present</p></div>' +
        (isCancelled(s) ? '<span class="pill upcoming">Cancelled</span>' :
          ((cancelReqGet(s.Id) || {}).status === 'pending'
            ? '<span class="pill waiting" title="' + esc((cancelReqGet(s.Id) || {}).reason || '') + '">' +
              esc(ui('Cancellation requested', 'طلب إلغاء')) + '</span>'
            : (isEnded(s) ? '<span class="pill upcoming">Ended</span>' : '<span class="pill open"><i class="dot"></i>LIVE</span>'))) +
        ICON_CHEV + '</a>' +
        cancelBtnHtml(s, 'listcancel') +
        (isAdmin() ? '<button class="delrow listdel" data-delsession="' + s.Id + '" type="button" aria-label="Delete lecture">' + ICON_TRASH + '</button>' : '') +
        '</li>';
    }).join('') || '<li style="list-style:none;color:var(--secondary-readable);font-size:max(13px, 32 * var(--k))">' +
      esc(ui('No lectures recorded yet.', 'مفيش محاضرات متسجّلة لسه.')) + '</li>';
    /* This screen is the lecture list and nothing else. Settings, the
       connection and the sheet tools live behind the Settings icon on Home. */

    app.innerHTML =
      '<main class="screen sheets">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Attendance sheets', 'كشوف الحضور')) + '</h1><p>' + esc(ui('All lectures', 'كل المحاضرات')) + '</p></div>' +
        '</div>' +
        printBar('regPrint') +
        (cloudOn() ? '' :
          '<div class="offbanner">' +
            '<p class="offtitle">Not connected to Google Sheets</p>' +
            '<p class="offtext">Attendance stays on this device and nothing reaches the sheet yet.</p>' +
            '<button class="offgo" id="offConnect" type="button">Connect</button>' +
          '</div>') +
        '<ul class="list">' + cards + '</ul>' +
        registerDoc() +
      '</main>';

    [].slice.call(document.querySelectorAll('[data-delsession]')).forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault(); e.stopPropagation();
        var sid = b.getAttribute('data-delsession');
        var lec = sessionById(sid) || {};
        var n = attendanceFor(sid).length;
        if (!window.confirm(I18N.t('Delete "' + sessionName(lec) + '" from this device?\n\nIt removes the lecture and its ' + n + ' check-in' + (n === 1 ? '' : 's') + ' from this phone. The copy in the Google Sheet stays as it is.'))) return;
        deleteLecture(sid);
        toast('Lecture deleted', 'ok');
        renderSheets();
      });
    });

    var offBtn = document.getElementById('offConnect');
    if (offBtn) offBtn.addEventListener('click', function () {
      conn.error = '';
      conn.note = '';
      conn.url = null;
      conn.key = null;
      go({ name: 'connect' });
    });
    bindCancelButtons(renderSheets);
    bindPrint();
  }

  function renderSheet(s) {
    var expected = expectedIds(s);
    var total = expected.length;
    var att = attendanceFor(s.Id);
    var byId = Object.create(null);
    att.forEach(function (a) { byId[String(a.field_1).trim()] = a; });
    var present = presentCount(att, expected);
    var pct = total ? (present / total) * 100 : 0;

    var rows = expected.map(function (id) {
      var a = byId[id];
      var st = studentById(id) || { field_1: id, Title: (a && a.field_2) || id };
      return '<li class="attendee ' + (a ? '' : 'absent') + '">' +
        '<span class="avatar">' + esc(initials(st.Title)) + '</span>' +
        '<div class="who"><h2>' + datum(st.Title) + '</h2><p>ID ' + esc(st.field_1) + (a ? ' &middot; ' + esc(fmtHM(a.field_3)) : ' &middot; absent') + '</p></div>' +
        (a && isAdmin()
          ? '<button class="delrow checkdel" data-delcheck="' + esc(String(st.field_1)) + '" type="button" aria-label="Remove check-in">' + ICON_TRASH + '</button>'
          : '<span class="tick">' + (a ? ICON_TICK : ICON_DASH) + '</span>') +
        '</li>';
    }).join('');

    app.innerHTML =
      '<main class="screen sheet">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="sheets" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + codeHtml(sessionName(s)) + '</h1>' +
            '<p>' + esc(fmtDateLong(s.field_2)) + ' &middot; ' + clockLabel(s.field_3) + (isCancelled(s) ? ui(' &middot; Cancelled',' &middot; ملغية') : isEnded(s) ? ' &ndash; ' + clockLabel(s.field_4) : ui(' &middot; running',' &middot; شغالة')) + '</p></div>' +
        '</div>' +
        (courseLine(s) || sessionDept(s)
          ? '<p class="sheetmeta">' +
            (courseLine(s) ? '<span><b>' + esc(ui('Course', 'المادة')) + '</b> ' + esc(courseLine(s)) + '</span>' : '') +
            (sessionDept(s) ? '<span><b>' + esc(ui('Department', 'القسم')) + '</b> ' + esc(sessionDept(s)) + '</span>' : '') +
            '</p>'
          : '') +
        '<section class="summary">' +
          '<p class="count"><span class="big">' + present + '</span><span class="of">/ ' + total + ' students</span></p>' +
          '<p class="cap">Present on this sheet</p>' +
          '<div class="bar"><i style="width:' + pct.toFixed(1) + '%"></i></div>' +
          '<p class="started">' + ICON_CLOCK + ' ' + (s.DoctorName ? datum(s.DoctorName) : I18N.t('Attendance Sheet')) + ' &middot; ' + esc(fmtDateShort(s.field_2)) + '</p>' +
        '</section>' +
        /* A lecture taken before rosters existed has no expected list of its
           own, so it is labelled here rather than borrowing a roster count. */
        (s.rosterId ? '' : '<p class="cancelnote">This lecture predates rosters, so it counts every student on the device.</p>') +
        '<ul class="list">' + rows + '</ul>' +
        printBar('sheetPrint') +
        '<button class="export" id="exportBtn" type="button">Export sheet (xlsx)</button>' +
        /* One control on this screen, and it says cancel, because cancelling
           keeps the record and can be undone. Deleting a lecture outright stays
           on the attendance list, beside the trash, for an Admin only. */
        (canCancelLecture(s)
          ? (function () {
            var req = cancelReqGet(s.Id);
            if (!isAdmin() && req && req.status === 'pending') {
              return '<p class="cancelwaiting">' + esc(ui('Cancellation requested \u2014 waiting for the Admin',
                'طلب إلغاء \u2014 مستني موافقة الأدمن')) +
                (req.reason ? '<br><b>' + esc(ui('Reason: ', 'السبب: ')) + esc(req.reason) + '</b>' : '') + '</p>';
            }
            if (!isAdmin() && req && req.status === 'rejected') {
              return '<p class="cancelwaiting rejected">' + esc(ui('The Admin rejected the cancellation',
                'الأدمن رفض طلب الإلغاء')) + (req.note ? ' \u00b7 ' + esc(req.note) : '') + '</p>' +
                '<button class="cancel-lect sheet-cancel" id="cancelBtn" type="button">' + ICON_NOENTRY +
                '<span>' + esc(ui('Request cancellation', 'طلب إلغاء المحاضرة')) + '</span></button>';
            }
            return '<button class="cancel-lect sheet-cancel' + (isCancelled(s) ? ' on' : '') + '" id="cancelBtn" type="button">' +
              (isCancelled(s) ? ICON_UNDO : ICON_NOENTRY) +
              '<span>' + esc(isCancelled(s) ? ui('Restore lecture', 'رجّع المحاضرة')
                : (isAdmin() ? ui('Cancel lecture', 'الغِ المحاضرة') : ui('Request cancellation', 'طلب إلغاء المحاضرة'))) + '</span></button>';
          })()
          : '') +
        lectureDoc(s) +
      '</main>';

    document.getElementById('exportBtn').addEventListener('click', function () { exportSheet(s); });
    [].slice.call(document.querySelectorAll('[data-delcheck]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var sid = b.getAttribute('data-delcheck');
        var who = '';
        db.students.forEach(function (st) { if (String(st.field_1).trim() === String(sid).trim()) who = st.Title; });
        if (!window.confirm(I18N.t('Remove the check-in of ' + (who || sid) + ' from this lecture?\n\nIt goes back to absent on this phone. The row in the Google Sheet stays as it is.'))) return;
        removeCheckin(s.Id, sid);
        toast('Check-in removed', 'ok');
        renderSheet(sessionById(s.Id) || s);
      });
    });
    var cb2 = document.getElementById('cancelBtn');
    if (cb2) cb2.addEventListener('click', function () {
      if (!canCancelLecture(s)) {
        toast(ui('Only the doctor who owns this lecture, or an Admin, can cancel it.',
          'إلغاء المحاضرة متاح لدكتور المحاضرة أو الأدمن بس.'), 'err');
        return;
      }
      if (isCancelled(s)) {
        restoreLecture(s);
        toast(ui('Lecture restored', 'المحاضرة رجعت'), 'ok');
        renderSheet(sessionById(s.Id) || s);
        return;
      }
      if (isAdmin()) openCancelSheet(s, function () { renderSheet(sessionById(s.Id) || s); });
      else openCancelRequestSheet(s, function () { renderSheet(sessionById(s.Id) || s); });
    });
    bindPrint();
  }

  /* A lecture lives on the device; the sheet keeps its own copy of every
     check-in, so deleting here never touches the archive in the sheet. */
  function deleteLecture(sid) {
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    d.sessions = (d.sessions || []).filter(function (x) { return String(x.Id) !== String(sid); });
    d.attendance = (d.attendance || []).filter(function (a) { return sessionOfKey(a.SessionStudentKey) !== String(sid); });
    lsSet(LS_DB, d);
    db.sessions = d.sessions;
    db.attendance = d.attendance;
  }

  /* Undo one check-in: the student goes back to absent on this lecture, on
     this device only. The sheet keeps the row it was sent, because that is the
     record the university keeps. */
  function removeCheckin(sid, studentId) {
    var s0 = sessionById(sid), st0 = studentById(studentId);
    auditAdd({ action: 'uncheck', session: sid, sessionLabel: (s0 && s0.field_1) || '',
      student: studentId, studentName: (st0 && st0.Title) || '',
      before: ui('present', 'حاضر'), after: ui('absent', 'غايب') });
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    d.attendance = (d.attendance || []).filter(function (a) {
      if (sessionOfKey(a.SessionStudentKey) !== String(sid)) return true;
      return String(a.field_1).trim() !== String(studentId).trim();
    });
    lsSet(LS_DB, d);
    db.attendance = d.attendance;
  }

  /* ---------------- students ----------------
     The Students tab in the sheet is the list, so a delete goes to the sheet
     first when the phone is connected; only then does it leave the device,
     otherwise the next sync would bring the student straight back. */
  var studentsQuery = '';
  var LS_DELSTU = 'att.delstudents.v1.' + PROFILE_ID;
  function deletedIds() { return lsGet(LS_DELSTU, []); }
  function markDeleted(id) {
    var list = deletedIds();
    var v = String(id).trim();
    if (list.indexOf(v) < 0) list.push(v);
    lsSet(LS_DELSTU, list);
  }

  function localDeleteStudent(id) {
    markDeleted(id);
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    d.students = (d.students || []).filter(function (x) { return String(x.field_1).trim() !== String(id).trim(); });
    d.attendance = (d.attendance || []).filter(function (a) { return String(a.field_1).trim() !== String(id).trim(); });
    lsSet(LS_DB, d);
    db.students = d.students;
    db.attendance = d.attendance;
  }

  /* Delete every student in one go. Same rules as one delete: the IDs are
     remembered as deleted, so the next sheet pull leaves them off, and each
     student's attendance rows go with them. Lectures, settings, the doctor and
     the App Key are untouched. */
  function deleteAllStudents() {
    var ids = (db.students || []).map(function (st) { return String(st.field_1 || '').trim(); }).filter(Boolean);
    if (!ids.length) return 0;
    var list = deletedIds();
    ids.forEach(function (id) { if (list.indexOf(id) < 0) list.push(id); });
    lsSet(LS_DELSTU, list);

    var gone = {};
    ids.forEach(function (id) { gone[id] = 1; });
    var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
    d.students = [];
    d.attendance = (d.attendance || []).filter(function (a) { return !gone[String(a.field_1 || '').trim()]; });
    lsSet(LS_DB, d);
    db.students = d.students;
    db.attendance = d.attendance;
    return ids.length;
  }

  function renderDeleteAll() {
    var n = (db.students || []).length;
    var rows = (db.attendance || []).length;
    app.innerHTML =
      '<main class="screen sheets settings deleteall">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Delete all students</h1><p>This cannot be undone</p></div>' +
        '</div>' +
        '<section class="cloudcard">' +
          '<p class="cstat bad">' + (n ? n + ' student' + (n === 1 ? '' : 's') + ' will be deleted' : 'There are no students to delete') + '</p>' +
          '<p class="cline">Every student on this device is removed in one go, and their attendance rows (' + rows + ' on this device) are removed with them.</p>' +
          '<p class="cline">Lectures, settings, your doctor identity and the App Key stay as they are.</p>' +
          '<p class="cline">The Students tab in the sheet keeps its rows; delete them there too if you want them gone from the sheet.</p>' +
          '<p class="cline">These IDs are remembered as deleted, so the next sync will not bring them back.</p>' +
          '<div class="cactions">' +
            (n ? '<button class="cbtn danger-fill" id="delAllGo" type="button">Delete ' + n + ' student' + (n === 1 ? '' : 's') + '</button>' : '') +
            '<button class="cbtn ghost" id="delAllNo" type="button">Cancel</button>' +
          '</div>' +
        '</section>' +
      '</main>';

    var yes = document.getElementById('delAllGo');
    if (yes) yes.addEventListener('click', function () {
      if (yes.disabled) return;
      yes.disabled = true;
      var done = deleteAllStudents();
      toast(done + ' student' + (done === 1 ? '' : 's') + ' deleted', 'ok');
      studentsQuery = '';
      go({ name: 'settings' });
    });
    var no = document.getElementById('delAllNo');
    if (no) no.addEventListener('click', function () { go({ name: 'settings' }); });
  }

  var levelFilter = '';
  function renderStudents() {
    var q = studentsQuery.trim().toLowerCase();
    var all = db.students || [];
    var levels = levelList();
    if (levelFilter && levelFilter !== '~none' && levels.indexOf(levelFilter) < 0) levelFilter = '';
    var byLevel = function (v) {
      return all.filter(function (st) {
        var lv = studentLevel(st);
        return v === '~none' ? !lv : lv === v;
      }).length;
    };
    var list = all.filter(function (st) {
      var lv = studentLevel(st);
      if (levelFilter === '~none' && lv) return false;
      if (levelFilter && levelFilter !== '~none' && lv !== levelFilter) return false;
      if (!q) return true;
      return (String(st.Title || '') + ' ' + String(st.field_1 || '')).toLowerCase().indexOf(q) >= 0;
    });
    var shown = list.slice(0, 80);
    /* A chip is a name and a count. In Arabic the count goes inside its own
       bidi island after the name, so "level 1, nobody in it" never renders as
       two bare digits reordered by the right-to-left layout. */
    var chip = function (value, on, label, count) {
      return '<button class="lvlchip' + (on ? ' on' : '') + '" data-level="' + esc(value) + '">' +
        '<span class="lvlname">' + esc(label) + '</span>' +
        '<bdi class="lvlnum">(' + count + ')</bdi></button>';
    };
    var chips = chip('', levelFilter === '', ui('All levels', 'كل الفرق'), all.length) +
      levels.map(function (v) {
        return chip(v, levelFilter === v, ui('Level ' + v, 'الفرقة ' + v), byLevel(v));
      }).join('') +
      (byLevel('~none') || levelFilter === '~none'
        ? chip('~none', levelFilter === '~none', ui('Unassigned', 'غير محدّد'), byLevel('~none'))
        : '');
    var options = function (cur) {
      return '<option value=""' + (cur ? '' : ' selected') + '>' + esc(ui('\u2014 none', '\u2014 بدون')) + '</option>' +
        levels.map(function (v) {
          return '<option value="' + esc(v) + '"' + (cur === v ? ' selected' : '') + '>' + esc(v) + '</option>';
        }).join('');
    };
    var rows = shown.map(function (st) {
      var id = String(st.field_1 || '');
      return '<li class="attendee studentrow">' +
        '<span class="avatar">' + esc(initials(st.Title)) + '</span>' +
        '<div class="who"><h2>' + datum(st.Title) + '</h2><p>ID ' + esc(id) + '</p></div>' +
        '<select class="lvsel" data-stu="' + esc(id) + '" aria-label="' + esc(ui('Level', 'الفرقة')) + '">' + options(studentLevel(st)) + '</select>' +
        '</li>';
    }).join('') || '<li class="nonote">No student matches that.</li>';

    app.innerHTML =
      '<main class="screen sheet studentslist">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>' + esc(ui('Students', 'الطلبة')) + '</h1><p>' + esc(
            I18N.lang() === 'ar'
              ? all.length + ' على الجهاز ده' + (list.length !== all.length ? ' \u00b7 ' + list.length + ' ظاهر' : '')
              : all.length + ' on this device' + (list.length !== all.length ? ' \u00b7 ' + list.length + ' shown' : '')
          ) + '</p></div>' +
        '</div>' +
        '<input class="searchbox" id="stuSearch" type="search" placeholder="' + esc(ui('Search name or ID', 'ابحث بالاسم أو الرقم')) + '" value="' + esc(studentsQuery) + '">' +
        '<div class="lvlrow">' + chips + '</div>' +
        printBar('stuPrint') +
        '<ul class="list">' + rows + '</ul>' +
        (list.length > shown.length ? '<p class="nonote">Showing the first 80. Type a name or ID, or pick a level, to narrow it.</p>' : '') +
        '<div class="cactions"><button class="cbtn ghost" id="stuExport" type="button">' +
          esc(ui('Download this list (.xlsx)', 'نزّل القايمة دي (.xlsx)')) + '</button></div>' +
        '<p class="cnote">' + esc(ui('A student with no level is not an error: they are listed as unassigned, they are their own row in every count, and you can set the level here or fill it in the sheet.',
          'الطالب اللي من غير فرقة مش مشكلة: بيتكتب «غير محدّد»، وبيبقى سطر لوحده في كل حساب، وتقدر تحدد الفرقة من هنا أو من الشيت.')) + '</p>' +
        (levelList().length ? '' : '<p class="cnote">' + esc(ui('The sheet does not send a Level column yet, so every student shows as unassigned. Set the level here, and it is kept on this device.',
          'الشيت لسه مبيبعتش عمود الفرقة، فكل الطلبة ظاهرين «غير محدّد». حدد الفرقة من هنا، وبتتحفظ على الجهاز ده.')) + '</p>') +
        '<p class="cnote">' + esc(ui('This list comes from the Students tab of the sheet. To remove a student, delete their row there and sync again: one list, one place to change it, and no phone can hide a student the others still see.',
          'القايمة دي جاية من تبويب الطلبة في الشيت. عشان تشيل طالب، امسح سطره هناك واعمل مزامنة تاني: قايمة واحدة ومكان واحد للتعديل، ومفيش تليفون يقدر يخبي طالب التانيين شايفينه.')) + '</p>' +
        studentsDoc() +
      '</main>';

    var box = document.getElementById('stuSearch');
    if (box) box.addEventListener('input', function () {
      studentsQuery = box.value;
      var pos = box.selectionStart;
      renderStudents();
      var again = document.getElementById('stuSearch');
      if (again) { again.focus(); try { again.setSelectionRange(pos, pos); } catch (e) { } }
    });
    [].forEach.call(document.querySelectorAll('.lvlchip'), function (b) {
      b.addEventListener('click', function () {
        levelFilter = b.getAttribute('data-level') || '';
        renderStudents();
      });
    });
    [].forEach.call(document.querySelectorAll('.lvsel'), function (sel) {
      sel.addEventListener('change', function () {
        var id = sel.getAttribute('data-stu');
        var st = studentById(id);
        if (!st) return;
        var wasLevel = String(st.level || '');
        st.level = String(sel.value || '').trim();
        if (String(st.level) !== wasLevel) {
          auditAdd({ action: 'level', student: id, studentName: st.Title || '',
            before: wasLevel || ui('unassigned', 'غير محدّد'), after: st.level || ui('unassigned', 'غير محدّد') });
        }
        var d = localRead();
        (d.students || []).forEach(function (x) {
          if (String(x.field_1 || '').trim() === String(id).trim()) x.level = st.level;
        });
        lsSet(LS_DB, d);
        toast(ui('Level saved', 'الفرقة اتحفظت'), 'ok');
        renderStudents();
      });
    });
    var ex = document.getElementById('stuExport');
    if (ex) ex.addEventListener('click', function () {
      var out = [['ID', 'Name', 'Level', 'Group', 'QR code']];
      list.forEach(function (st) {
        out.push([String(st.field_1 || ''), String(st.Title || ''), studentLevel(st),
          String(st.group || ''), String(st.QRCode || st.field_2 || '')]);
      });
      var lvl = fileSafeName(levelFilter && levelFilter !== '~none' ? levelFilter : '');
      downloadXlsx(out, 'Students', 'students-' + (lvl ? lvl + '-' : '') + 'sigmatrack.xlsx');
    });
    bindPrint();
  }

  function deleteStudent(id) {
    var done = function (msg) { localDeleteStudent(id); toast(msg, 'ok'); renderStudents(); };
    if (!cloudOn()) return done('Deleted from this device');
    cloudGet('deletestudent', 'student=' + encodeURIComponent(id) + '&id=' + encodeURIComponent((db.me && db.me.id) || '')).then(function (j) {
      if (j && j.ok === false) {
        if (j.code === 'UNKNOWN') return done('Deleted here. The sheet keeps the row, and this device will not bring it back');
        toast(j.error || 'The sheet refused the delete', 'err');
        return;
      }
      done('Deleted from the sheet and this device');
    }, function (e) {
      done('Deleted here. The sheet keeps the row' + (e && e.message ? ' \u00b7 ' + e.message : ''));
    });
  }

  /* ---------------- xlsx ----------------
     SheetJS (xlsx.mini.min.js) is bundled in this folder, so writing and
     reading spreadsheets works with no network at all. */
  function xlsxReady() { return typeof XLSX !== 'undefined' && XLSX && XLSX.utils; }

  /* The reader is ~280 KB, so it is fetched the first time a file is imported
     or exported instead of on every open. */
  var xlsxLoading = false, xlsxQueue = [];
  function needXlsx(fn) {
    if (xlsxReady()) { fn(); return; }
    xlsxQueue.push(fn);
    if (xlsxLoading) return;
    xlsxLoading = true;
    var s = document.createElement('script');
    s.src = 'xlsx.mini.min.js';
    s.onload = function () {
      xlsxLoading = false;
      var q = xlsxQueue; xlsxQueue = [];
      q.forEach(function (f) { try { f(); } catch (e) { } });
    };
    s.onerror = function () {
      xlsxLoading = false; xlsxQueue = [];
      toast('Could not load the Excel reader. Use a .csv file, or open the app once with a connection.', 'err');
    };
    document.head.appendChild(s);
  }

  function sheetNameFor(v) {
    return String(v || 'Sheet1').replace(/[\\\/\?\*\[\]:]/g, ' ').slice(0, 31) || 'Sheet1';
  }

  /* A file name the browser keeps whole: the Arabic (or any other script) stays
     as it is written, and only what a file system refuses becomes a dash. */
  function fileSafeName(v) {
    return String(v == null ? '' : v)
      .replace(/[\\\/:*?"<>|\u0000-\u001f]+/g, '-')
      .replace(/\s*-\s*/g, '-')
      .replace(/\s+/g, ' ')
      .replace(/-{2,}/g, '-')
      .replace(/^[\s.\-]+|[\s.\-]+$/g, '')
      .slice(0, 80);
  }

  /* Several sheets in one file: used by "Download everything first". */
  function downloadWorkbook(sheets, fileName) {
    if (!xlsxReady()) { needXlsx(function () { downloadWorkbook(sheets, fileName); }); return true; }
    var wb = XLSX.utils.book_new();
    sheets.forEach(function (sh) {
      XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(sh.rows), sheetNameFor(sh.name));
    });
    var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    var blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
    return true;
  }

  function downloadXlsx(rows, name, fileName) {
    if (!xlsxReady()) { needXlsx(function () { downloadXlsx(rows, name, fileName); }); return true; }
    var wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(rows), sheetNameFor(name));
    var out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    var blob = new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = fileName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 2000);
  }

  /* One reader for both formats: an .xlsx is turned into CSV text so the two
     parsers below keep working on one shape. */
  function readSpreadsheet(file, cb) {
    var name = String(file.name || '').toLowerCase();
    var isXlsx = /\.(xlsx|xlsm)$/.test(name);
    var isCsv = /\.(csv|txt)$/.test(name);
    if (!isXlsx && !isCsv) { cb('type'); return; }
    if (isXlsx && !xlsxReady()) { needXlsx(function () { readSpreadsheet(file, cb); }); return; }
    var reader = new FileReader();
    reader.onerror = function () { cb('read'); };
    reader.onload = function () {
      if (!isXlsx) { cb(null, String(reader.result || '')); return; }
      try {
        var wb = XLSX.read(new Uint8Array(reader.result), { type: 'array' });
        var ws = wb.Sheets[wb.SheetNames[0]];
        var rows = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '' });
        cb(null, rows.map(function (r) {
          return r.map(function (c) { return csvCell(c); }).join(',');
        }).join('\r\n'));
      } catch (e) { cb('parse'); }
    };
    if (isXlsx) reader.readAsArrayBuffer(file); else reader.readAsText(file);
  }

  var IMPORT_ERRORS = {
    type: 'That file is not a spreadsheet. Use .xlsx or .csv.',
    nolib: 'The spreadsheet reader is missing from this copy. Use .csv instead.',
    parse: 'That file could not be read. Try saving it again as .xlsx or .csv.',
    read: 'That file could not be opened.'
  };

  function exportSheet(s) {
    var att = attendanceFor(s.Id);
    var byId = Object.create(null);
    att.forEach(function (a) { byId[String(a.field_1).trim()] = a; });
    var expected = expectedIds(s);
    var rows = [['Lecture', 'Course code', 'Course', 'Department', 'Date', 'Doctor', 'Session', 'ID', 'Name', 'Status', 'Time']];
    expected.forEach(function (id) {
      var a = byId[id];
      var st = studentById(id) || { field_1: id, Title: (a && a.field_2) || id };
      rows.push([
        String(s.field_1 || ''), String(s.courseCode || ''), String(s.courseName || sessionCourse(s) || ''),
        String(sessionDept(s)), String(s.field_2 || ''), String(s.DoctorName || ''), String(s.Title || ''),
        String(st.field_1), String(st.Title), a ? 'Present' : 'Absent', a ? clockCell(a.field_3) : ''
      ]);
    });
    var named = [s.field_1, s.field_2, s.Title].map(fileSafeName).filter(function (x) { return x; });
    var file = (named.join('_') || 'attendance') + '.xlsx';
    downloadXlsx(rows, s.field_1 || 'Attendance', file);
    toast('Sheet exported', 'ok');
  }

  /* ---------------- the term's lectures, sections, labs and practicals -------- */
  /* A term holds 30 of each type: lecture, section, lab and practical (hospital
     attendance). They are counted apart and locked apart. The name is picked,
     never typed, so two doctors cannot spell the same lecture two ways, and one
     this lecturer has already recorded cannot be recorded again. What the sheet
     stores is always the English label with its type ("Lecture 7",
     "Section 7"), so a lecture and a section carrying the same number stay two
     different records. */
  var LECTURE_COUNT = 30;
  /* Practical is exactly 20 days; every other type keeps the term's 30. */
  var TYPE_TOTAL = { lecture: 30, section: 30, lab: 30, practical: 20 };
  function typeTotal(t) { return TYPE_TOTAL[t] || LECTURE_COUNT; }
  /* The number in a course's own Lectures cell, or null when it is empty or the
     sheet has no such course. Null is not zero: it means «nobody has counted»,
     and the caller falls back to what was recorded. */
  function courseLectures(course) {
    var want = String(course || '').trim().toLowerCase();
    if (!want) return null;
    for (var i = 0; i < COURSES.list.length; i++) {
      var c = COURSES.list[i];
      var name = String(c.name || '').trim().toLowerCase();
      var code = String(c.code || '').trim().toLowerCase();
      if (name === want || code === want) {
        var n = Number(c.lectures);
        if (c.lectures != null && isFinite(n) && n > 0) return n;
        return null;
      }
    }
    return null;
  }

  /* How many of a course's lectures are planned. The institution's own list
     answers first (Courses → Lectures), and only a course with no count, or a
     sheet with no list at all, falls back to the app's own plan. A count is a
     number of lectures, so the other activity types keep their own plan. */
  function plannedFor(course, type) {
    if (type === 'lecture') {
      var want = String(course || '').trim().toLowerCase();
      if (want) {
        for (var i = 0; i < COURSES.list.length; i++) {
          var c = COURSES.list[i];
          var name = String(c.name || '').trim().toLowerCase();
          var code = String(c.code || '').trim().toLowerCase();
          if (name === want || code === want) {
            var n = Number(c.lectures);
            if (c.lectures != null && isFinite(n) && n > 0) return n;
            break;
          }
        }
      }
    }
    return typeTotal(type);
  }
  var ORD_F = ['الأولى', 'الثانية', 'الثالثة', 'الرابعة', 'الخامسة', 'السادسة', 'السابعة', 'الثامنة', 'التاسعة', 'العاشرة',
    'الحادية عشرة', 'الثانية عشرة', 'الثالثة عشرة', 'الرابعة عشرة', 'الخامسة عشرة', 'السادسة عشرة', 'السابعة عشرة', 'الثامنة عشرة', 'التاسعة عشرة', 'العشرون',
    'الحادية والعشرون', 'الثانية والعشرون', 'الثالثة والعشرون', 'الرابعة والعشرون', 'الخامسة والعشرون', 'السادسة والعشرون', 'السابعة والعشرون', 'الثامنة والعشرون', 'التاسعة والعشرون', 'الثلاثون'];
  var ORD_M = ['الأول', 'الثاني', 'الثالث', 'الرابع', 'الخامس', 'السادس', 'السابع', 'الثامن', 'التاسع', 'العاشر',
    'الحادي عشر', 'الثاني عشر', 'الثالث عشر', 'الرابع عشر', 'الخامس عشر', 'السادس عشر', 'السابع عشر', 'الثامن عشر', 'التاسع عشر', 'العشرون',
    'الحادي والعشرون', 'الثاني والعشرون', 'الثالث والعشرون', 'الرابع والعشرون', 'الخامس والعشرون', 'السادس والعشرون', 'السابع والعشرون', 'الثامن والعشرون', 'التاسع والعشرون', 'الثلاثون'];
  var LEC_TYPES = [
    { id: 'lecture', en: 'Lecture', ar: 'محاضرة', nounAr: 'المحاضرة', ord: ORD_F },
    { id: 'section', en: 'Section', ar: 'سيكشن', nounAr: 'السيكشن', ord: ORD_M },
    { id: 'lab', en: 'Lab', ar: 'معمل', nounAr: 'المعمل', ord: ORD_M },
    { id: 'practical', en: 'Practical', ar: 'عملي', nounAr: 'العملي', ord: ORD_M }
  ];
  var lecType = 'lecture';
  /* The number the doctor has chosen, so a course picked after it can be put in
     front of the same number without asking again. */
  var lecNum = 1;

  function typeById(id) {
    for (var i = 0; i < LEC_TYPES.length; i++) { if (LEC_TYPES[i].id === id) return LEC_TYPES[i]; }
    return LEC_TYPES[0];
  }
  function typeName(t) { return I18N.lang() === 'ar' ? typeById(t).ar : typeById(t).en; }
  function lectureKey(n) { return typeById(lecType).en + ' ' + n; }
  function lectureLabel(n) {
    var ty = typeById(lecType);
    if (lecType === 'practical') return dayName(n);
    return I18N.lang() === 'ar' ? ty.nounAr + ' ' + (ty.ord[n - 1] || n) : ty.en + ' ' + n;
  }
  /* «عملي — اليوم الأول» / "Practical - Day 1", the way the practical is named. */
  function dayName(n) {
    if (!n) return ui('Practical', 'عملي');
    return I18N.lang() === 'ar' ? 'عملي — اليوم ' + (ORD_M[n - 1] || n) : 'Practical - Day ' + n;
  }
  /* The lecturer is the Doctor ID when the device is verified, the typed name
     otherwise: the same key decides the lock and the count. */
  function lecturerKey() {
    var id = String((db.me && db.me.id) || '').trim();
    return id ? 'id:' + id : 'name:' + String(db.doctor || '').trim().toLowerCase();
  }
  function sessionLecturer(s) {
    var id = String((s && s.DoctorId) || '').trim();
    return id ? 'id:' + id : 'name:' + String((s && s.DoctorName) || '').trim().toLowerCase();
  }
  /* Which numbers this lecturer has recorded, per type, on this device. Read
     from the lectures themselves, never from a stored flag: delete a lecture
     and it is open again, with nothing else to keep in step. */
  function recordedByType() {
    var key = lecturerKey();
    var out = { lecture: {}, section: {}, lab: {}, practical: {} };
    sessionsInScope().forEach(function (s) {
      if (sessionLecturer(s) !== key) return;
      /* the stored type and day first; the name is only a fallback for records
         made before those fields existed */
      var day = parseInt(s.day, 10);
      if (day > 0) { out[activityKind(s)][day] = true; return; }
      var m = /^(Lecture|Section|Lab|Practical) (\d+)$/.exec(String(s.field_1 || '').trim());
      if (m) out[m[1].toLowerCase()][parseInt(m[2], 10)] = true;
    });
    return out;
  }
  function typeDone(done, t) { return (done && done[t]) || {}; }
  function typeAllDone(done, t) {
    var d = typeDone(done, t), n = typeTotal(t);
    for (var i = 1; i <= n; i++) { if (!d[i]) return false; }
    return true;
  }
  function firstOpen(done, t) {
    var d = typeDone(done, t), n = typeTotal(t);
    for (var i = 1; i <= n; i++) { if (!d[i]) return i; }
    return 1;
  }
  /* The lecture is known by its course, its type and its number together, one
     line: «Pediatric Nursing · محاضرة ٣». A build with no course picked, or no
     course list at all, keeps the plain type-and-number name. */
  function lectureWithCourse(n) {
    var csel = document.getElementById('fCourse');
    if (!csel || csel.hidden) return '';
    var c = courseByCode(csel.value);
    if (!c) return '';
    var name = c.name || c.code || '';
    if (!name) return '';
    var tail = (lecType === 'practical') ? dayName(n) : (typeLabel(lecType) + ' ' + n);
    return name + ' \u00b7 ' + tail;
  }
  function setLecture(n) {
    lecNum = n || 1;
    var hid = document.getElementById('fLecture');
    var withCourse = LECTURE_TYPES_ON ? lectureWithCourse(lecNum) : '';
    if (hid) hid.value = withCourse || lectureKey(lecNum);
    var val = document.getElementById('fLectureVal');
    if (val) val.textContent = withCourse || lectureLabel(lecNum);
    [].forEach.call(document.querySelectorAll('#fLectureList .lecopt'), function (o) {
      o.setAttribute('aria-selected', o.getAttribute('data-lec') === String(n) ? 'true' : 'false');
    });
  }
  function renderTypeControl() {
    var seg = document.getElementById('lecSeg');
    if (!seg) return;
    seg.innerHTML = LEC_TYPES.map(function (t) {
      return '<button type="button" data-type="' + t.id + '" aria-pressed="' + (t.id === lecType ? 'true' : 'false') + '">' +
        esc(typeName(t.id)) + '</button>';
    }).join('');
  }
  function buildLectureList(sel) {
    var done = recordedByType();
    var mine = typeDone(done, lecType);
    /* A recorded number is greyed and cannot be picked again, unless all 30 of
       this type are recorded: then that type is finished and its list opens
       again, the smallest way to keep the app usable. */
    var open = typeAllDone(done, lecType);
    var html = '';
    for (var i = 1; i <= typeTotal(lecType); i++) {
      var isDone = !!mine[i] && !open;
      html += '<button type="button" class="lecopt' + (isDone ? ' done' : '') + '" role="option" data-lec="' + i + '"' +
        (isDone ? ' aria-disabled="true"' : '') + ' aria-selected="' + (String(i) === String(sel) ? 'true' : 'false') + '">' +
        '<span class="lecn">' + esc(lectureLabel(i)) + '</span>' +
        (isDone ? '<span class="lecdone">' + esc(ui('Done', 'تم')) + '</span>' : '') + '</button>';
    }
    if (open) {
      html += '<p class="lecnote">' + esc(ui('All ' + typeTotal(lecType) + ' of this type are recorded. You can pick any of them again.',
        'كل الـ' + typeTotal(lecType) + ' من النوع ده مسجّلين. تقدر تختار أي واحد تاني.')) + '</p>';
    }
    var list = document.getElementById('fLectureList');
    if (list) list.innerHTML = html;
    return done;
  }
  function openLectureList(open) {
    var list = document.getElementById('fLectureList');
    var btn = document.getElementById('fLectureBtn');
    if (!list || !btn) return;
    list.hidden = !open;
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.classList.toggle('open', !!open);
  }
  function chooseType(t) {
    lecType = t;
    renderTypeControl();
    var done = buildLectureList(0);
    setLecture(firstOpen(done, lecType));
  }
  /* The dialog is one piece of markup with two modes. With the type control on,
     the name field is the value the picker writes and the doctor never types
     it. With it off, that same field is a plain text input with its own label
     and the control is out of the way, exactly as the app was before it. */
  function applyLectureMode() {
    var on = LECTURE_TYPES_ON;
    var nameLabel = document.getElementById('lecNameLabel');
    if (nameLabel) {
      nameLabel.hidden = on;
      if (!on) nameLabel.textContent = I18N.t('NAME LECTURE');
    }
    var input = document.getElementById('fLecture');
    if (input) {
      input.type = on ? 'hidden' : 'text';
      if (!on) {
        input.value = '';
        input.placeholder = ui('e.g. week 3 lecture', 'مثال: محاضرة الأسبوع الثالث');
      }
    }
    ['lecTypeLabel', 'lecSeg', 'lecNumLabel', 'lecSel'].forEach(function (id) {
      var el = document.getElementById(id);
      if (el) el.hidden = !on;
    });
    if (!on) openLectureList(false);
  }

  /* ---------------- start lecture ---------------- */
  function openStart() {
    var nameEl = document.getElementById('fDoctor');
    var hintEl = document.getElementById('fDoctorHint');
    /* The next number of the first type is already chosen: the first one this
       lecturer has not recorded yet. Opening the list is a deliberate act. */
    applyLectureMode();
    if (LECTURE_TYPES_ON) {
      var tl = document.getElementById('lecTypeLabel'), nl = document.getElementById('lecNumLabel');
      if (tl) tl.textContent = ui('TYPE', 'النوع');
      if (nl) nl.textContent = ui('NUMBER', 'الرقم');
      lecType = 'lecture';
      renderTypeControl();
      var done = buildLectureList(0);
      setLecture(firstOpen(done, lecType));
      openLectureList(false);
    }
    /* The department question, only where the build carries departments. */
    var dlab = document.getElementById('deptLabel'), dsel = document.getElementById('fDept');
    if (dlab && dsel) {
      var hasDept = DEPARTMENTS.length > 0;
      dlab.hidden = !hasDept;
      dsel.hidden = !hasDept;
      if (hasDept) {
        dlab.textContent = ui('DEPARTMENT', 'القسم');
        var keep = dsel.value;
        dsel.innerHTML = DEPARTMENTS.map(function (d) {
          return '<option value="' + esc(d.en) + '">' + esc(deptLabel(d)) + '</option>';
        }).join('');
        var lastDept = '';
        try { lastDept = localStorage.getItem('att.dept.v1') || ''; } catch (e0) { }
        if (keep && deptByEn(keep)) dsel.value = keep;
        else if (lastDept && deptByEn(lastDept)) dsel.value = lastDept;
      }
    }
    /* The year and the course questions, only where the sheet has a list: the
       cached one fills them at once, and a fresh answer fills them if the cache
       was empty, without the doctor doing anything. */
    fillCourseSelects();
    loadCourses(false).then(function () { fillCourseSelects(); });
    var rsel = document.getElementById('fRoster');
    if (rsel) {
      var mine = rostersMine();
      rsel.innerHTML = '<option value="">' + esc('All students on this device (' + expectedIds(null).length + ')') + '</option>' +
        mine.map(function (r) {
          return '<option value="' + esc(r.id) + '">' + esc(rosterLabel(r)) + ' \u00b7 ' + (r.ids || []).length + '</option>';
        }).join('');
      var lastRoster = '';
      try { lastRoster = localStorage.getItem(LS_LASTROSTER) || ''; } catch (e) { }
      if (lastRoster && rosterById(lastRoster)) rsel.value = lastRoster;
    }
    startCount();
    nameEl.value = db.doctor || '';
    if (db.me) {
      /* The name comes from the Doctor ID: it is not typed again per lecture. */
      nameEl.readOnly = true;
      nameEl.classList.add('locked');
      hintEl.hidden = false;
      hintEl.textContent = (meVerified()
        ? 'Doctor ID ' + db.me.id + ' · switch doctor in Settings'
        : 'No Doctor ID on this device · not verified') +
        (db.me.title ? ' · ' + db.me.title : '');
    } else {
      nameEl.readOnly = false;
      nameEl.classList.remove('locked');
      hintEl.hidden = true;
    }
    modal.hidden = false;
    setTimeout(function () {
      var b = document.getElementById(LECTURE_TYPES_ON ? 'fLectureBtn' : 'fLecture');
      if (b) b.focus();
    }, 60);
  }
  /* The expected count follows the roster picked in this dialog, so the line
     never says one number while the lecture will be counted against another. */
  function startCount() {
    var el = document.getElementById('startDate');
    if (!el) return;
    var rsel = document.getElementById('fRoster');
    var ro = rsel && rsel.value ? rosterById(rsel.value) : null;
    var n = expectedIds(ro ? { rosterId: ro.id, expected: ro.ids || [] } : null).length;
    el.textContent = fmtDateLong() + ' \u00b7 ' + n + ui(' students on the list',' طالب في القايمة');
  }
  function closeStart() { modal.hidden = true; if (route.name === 'start') go({ name: 'home' }); }

  (function () {
    var rs = document.getElementById('fRoster');
    if (rs) rs.addEventListener('change', startCount);
    var btn = document.getElementById('fLectureBtn');
    if (btn) btn.addEventListener('click', function () {
      openLectureList(document.getElementById('fLectureList').hidden);
    });
    var seg = document.getElementById('lecSeg');
    if (seg) seg.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-type]') : null;
      if (!b) return;
      chooseType(b.getAttribute('data-type'));
    });
    var list = document.getElementById('fLectureList');
    if (list) list.addEventListener('click', function (e) {
      var o = e.target.closest ? e.target.closest('.lecopt') : null;
      if (!o || o.getAttribute('aria-disabled') === 'true') return;
      setLecture(parseInt(o.getAttribute('data-lec'), 10));
      openLectureList(false);
      var b = document.getElementById('fLectureBtn');
      if (b) b.focus();
    });
  })();
  /* Picking a year narrows the codes; picking a code names the lecture. The
     code travels with the record, so a report can group by it later. */
  function applyCourseToLecture() {
    var csel = document.getElementById('fCourse');
    if (!csel || csel.hidden) return;
    var c = courseByCode(csel.value);
    if (!c) return;
    var name = c.name || c.code || '';
    if (!name) return;
    /* Course, type and number on one line: the number the doctor already chose
       is kept, and the course name goes in front of it. */
    if (LECTURE_TYPES_ON) { setLecture(lecNum); return; }
    var el = document.getElementById('fLecture');
    if (el) el.value = name;
  }
  (function () {
    var ysel = document.getElementById('fYear');
    if (ysel) ysel.addEventListener('change', function () {
      fillCourseSelects();
      var csel = document.getElementById('fCourse');
      if (csel) csel.value = '';
    });
    var csel = document.getElementById('fCourse');
    if (csel) csel.addEventListener('change', applyCourseToLecture);
  })();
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
    var cselPicked = document.getElementById('fCourse');
    var course = (cselPicked && !cselPicked.hidden) ? courseByCode(cselPicked.value) : null;
    var dsel = document.getElementById('fDept');
    var deptEn = (DEPARTMENTS.length && dsel && !dsel.hidden) ? dsel.value : '';
    var deptObj = deptByEn(deptEn);
    var rsel = document.getElementById('fRoster');
    var rid = rsel ? rsel.value : '';
    var ro = rid ? rosterById(rid) : null;
    var body = {
      '__metadata': { 'type': 'SP.Data.SessionsListItem' },
      'Title': 'S' + num,
      'field_1': lecture,
      'day': LECTURE_TYPES_ON ? sessionNo({ field_1: lecture }) : 0,
      'field_2': todayISO(),
      'field_3': nowHM(),
      'field_4': '',
      'DoctorName': doctor,
      'DoctorId': (db.me && db.me.id) || '',
      /* the department travels with the record, so a reload and a report both
         still know which one the lecture belongs to */
      'dept': deptObj ? deptObj.en : '',
      'deptAr': deptObj ? deptObj.ar : '',
      /* The course the lecture belongs to, taken from the institution's own
         Courses tab. Empty when the sheet has no list or none was picked. */
      'courseCode': course ? (course.code || '') : '',
      'courseName': course ? (course.name || '') : '',
      'courseYear': course ? (course.year || '') : '',
      'courseSemester': course ? (course.semester || '') : ''
    };
    if (ro) {
      body.rosterId = ro.id;
      body.subject = ro.subject || '';
      body.group = ro.group || '';
      body.expected = (ro.ids || []).slice();
    }
    flow('create', { list: 'Sessions', fields: body }).then(function (created) {
      db.doctor = doctor;
      try { localStorage.setItem(LS_DOCTOR, doctor); } catch (err) { }
      var s = { Id: created.Id, Title: body.Title, field_1: lecture, field_2: body.field_2, field_3: body.field_3, field_4: '',
        DoctorName: doctor, DoctorId: body.DoctorId,
        rosterId: body.rosterId || '', subject: body.subject || '', group: body.group || '',
        /* the activity type is recorded with the lecture, so a report never has
           to guess it from the lecture name again */
        type: LECTURE_TYPES_ON ? lecType : 'lecture',
        day: body.day || 0,
        /* the department the lecture belongs to, when the build has them */
        dept: deptObj ? deptObj.en : '',
        deptAr: deptObj ? deptObj.ar : '',
        courseCode: course ? (course.code || '') : '',
        courseName: course ? (course.name || '') : '',
        courseYear: course ? (course.year || '') : '',
        courseSemester: course ? (course.semester || '') : '',
        expected: body.expected || [] };
      if (deptObj) { try { localStorage.setItem('att.dept.v1', deptObj.en); } catch (e3) { } }
      if (ro) { try { localStorage.setItem(LS_LASTROSTER, ro.id); } catch (e2) { } }
      db.sessions.unshift(s);
      auditAdd({ action: 'start', session: s.Id, sessionLabel: lecture, before: '',
        after: ui('started', 'بدأت') + ' ' + body.field_3 });
      modal.hidden = true;
      btn.disabled = false;
      go({ name: 'live', id: s.Id });
    }).catch(function (err) {
      btn.disabled = false;
      toast('Could not start: ' + err.message, 'err');
    });
  });

  /* ---------------- admin: import and merge ---------------- */
  var ICON_LINK = '<svg viewBox="0 0 30 38" aria-hidden="true"><g fill="none" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"><path d="M12.6 22.4a5.4 5.4 0 0 0 7.6 0l4-4a5.4 5.4 0 0 0-7.6-7.6l-1.6 1.6"/><path d="M17.4 15.6a5.4 5.4 0 0 0-7.6 0l-4 4a5.4 5.4 0 0 0 7.6 7.6l1.6-1.6"/></g></svg>';
  var ICON_UP = '<svg viewBox="0 0 30 38" aria-hidden="true"><path d="M15 27V8M15 8l-7 7M15 8l7 7" fill="none" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 25v7h22v-7" fill="none" stroke="' + C.ink + '" stroke-width="2.8" stroke-linecap="round"/></svg>';
  var ICON_TRASH = '<svg viewBox="0 0 30 38" aria-hidden="true"><g fill="none" stroke="' + C.danger + '" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"><path d="M6 10h18M12 10V6.5h6V10M8.5 10l1.3 21h10.4l1.3-21"/><path d="M12.5 16v10M17.5 16v10"/></g></svg>';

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
    /* Column order is read from the header when there is one, so a file
       exported from this app (Lecture, Date, Doctor, Session, ID, Name,
       Status, Time) and a doctor's simple ID, Name, Time, Status both work. */
    var col = { id: 0, name: 1, time: 2, status: 3 };
    var head = rows.length ? rows[0].map(function (c) { return String(c).trim().toLowerCase(); }) : [];
    var idx = {};
    head.forEach(function (h, i) {
      if (h === 'id' || h === 'university id') idx.id = i;
      else if (h === 'name' || h === 'student' || h === 'student name') idx.name = i;
      else if (h === 'status') idx.status = i;
      else if (h === 'time') idx.time = i;
      else if (h === 'lecture') idx.lecture = i;
      else if (h === 'date') idx.date = i;
      else if (h === 'doctor') idx.doctor = i;
      else if (h === 'session') idx.session = i;
    });
    if (idx.id != null) {
      col = { id: idx.id, name: idx.name, time: idx.time, status: idx.status };
      rows = rows.slice(1);
      var first = rows[0] || [];
      if (idx.lecture != null && String(first[idx.lecture] || '').trim()) meta.lecture = String(first[idx.lecture]).trim();
      if (idx.date != null && String(first[idx.date] || '').trim()) meta.date = String(first[idx.date]).trim();
      if (idx.doctor != null && String(first[idx.doctor] || '').trim()) meta.doctor = String(first[idx.doctor]).trim();
      if (idx.session != null && String(first[idx.session] || '').trim()) meta.session = String(first[idx.session]).trim();
    }
    function cell(r, i) { return i == null ? '' : String(r[i] == null ? '' : r[i]).trim(); }
    var items = rows.map(function (r) {
      return {
        id: cell(r, col.id),
        name: cell(r, col.name),
        time: cell(r, col.time),
        status: cell(r, col.status) || 'Present'
      };
    }).filter(function (r) { return r.id; });
    return { lecture: meta.lecture, date: meta.date, doctor: meta.doctor, session: meta.session, items: items };
  }

  /* The students file comes from the university, so its columns are whatever
     the registrar wrote. The header row is read when there is one, and each
     column is found by its name: a real Student ID beats a running Serial
     number, and the header row itself is never imported as a student. */
  function importStudentsText(text) {
    var rows = parseCsv(text).filter(function (r) {
      return r && r.join('').replace(/[\s,]/g, '') !== '';
    });
    if (!rows.length) return [];
    var head = rows[0].map(function (c) { return String(c || '').trim().toLowerCase(); });
    var headerish = head.some(function (h) {
      return /^(student )?(full )?name$|^(id|student id|student code|code|code no|student number|number|no|serial|serial number|qr|qr code|barcode)$/.test(h);
    }) && !head.some(function (h) { return /^\d+$/.test(h); });

    var iId = 0, iName = 1, iQr = 2, iLevel = -1;
    if (headerish) {
      var pick = function (re, notRe) {
        for (var i = 0; i < head.length; i++) {
          if (notRe && notRe.test(head[i])) continue;
          if (re.test(head[i])) return i;
        }
        return -1;
      };
      var idCol = pick(/^(student id|student code|student number|id|code|code no|number|no)$/);
      if (idCol < 0) idCol = pick(/serial/);
      var nameCol = pick(/name/);
      var qrCol = pick(/qr|barcode/);
      var levelCol = pick(/^(level|year|grade|academic year|الفرقة|السنة)$/);
      if (idCol >= 0) iId = idCol;
      if (nameCol >= 0) iName = nameCol;
      if (levelCol >= 0) iLevel = levelCol;
      /* No QR column means no QR value. Leaving the default would copy the
         student's ID into the QR field and print the wrong card. */
      iQr = qrCol;
      rows = rows.slice(1);
    }

    var seen = {}, list = [];
    rows.forEach(function (r) {
      var id = String(r[iId] == null ? '' : r[iId]).trim();
      if (!id || seen[id]) return;
      seen[id] = 1;
      var nm = String(r[iName] == null ? '' : r[iName]).trim();
      list.push({
        Id: list.length + 1,
        field_1: id,
        Title: nm || id,
        QRCode: iQr >= 0 ? String(r[iQr] == null ? '' : r[iQr]).trim() : '',
        level: iLevel >= 0 ? String(r[iLevel] == null ? '' : r[iLevel]).trim() : ''
      });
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
        '<p>' + esc(s.doctor || 'Unknown doctor') + ' &middot; <span dir="ltr">' + esc(fmtDateShort(s.date)) + '</span> &middot; <span>' + present + ' of ' + s.items.length + ' present</span></p></div>' +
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
          '<p class="cap">' + (imports.length
            ? totalRows + ' students in the merged file'
            : 'Nothing imported yet. Add the doctor sheets below and they appear here.') + '</p>' +
        '</section>' +
        '<ul class="list">' +
          '<li><button class="rowcard" id="impStudents" type="button"><span class="chip">' + ICON_UP + '</span>' +
            '<div class="txt"><h2>Students list</h2><p>' + students.length + ' students &middot; .xlsx or .csv: ID, Name, QR code</p></div></button></li>' +
          '<li><button class="rowcard" id="impSheets" type="button"><span class="chip">' + ICON_UP + '</span>' +
            '<div class="txt"><h2>Doctor sheets</h2><p>Import the .xlsx or .csv files they send you</p></div></button></li>' +
          cards +
        '</ul>' +
        (imports.length ? '<button class="export" id="expMerged" type="button">Export merged (xlsx)</button>' : '') +
        '<input id="fileStudents" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden>' +
        '<input id="fileSheets" type="file" accept=".csv,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" multiple hidden>' +
      '</main>';

    document.getElementById('impStudents').addEventListener('click', function () { document.getElementById('fileStudents').click(); });
    document.getElementById('impSheets').addEventListener('click', function () { document.getElementById('fileSheets').click(); });

    document.getElementById('fileStudents').addEventListener('change', function (e) {
      var f = e.target.files && e.target.files[0];
      if (!f) return;
      readSpreadsheet(f, function (err, text) {
        if (err) { e.target.value = ''; return toast(IMPORT_ERRORS[err] || IMPORT_ERRORS.parse, 'err'); }
        var list = importStudentsText(text);
        if (!list.length) { e.target.value = ''; return toast('No students found in that file', 'err'); }
        var d = lsGet(LS_DB, { sessions: [], students: [], attendance: [] });
        d.students = list;
        lsSet(LS_DB, d);
        loadAll().then(function () { renderAdmin(); toast(list.length + ' students imported', 'ok'); });
        e.target.value = '';
      });
    });

    document.getElementById('fileSheets').addEventListener('change', function (e) {
      var files = [].slice.call(e.target.files || []);
      if (!files.length) return;
      var done = 0, added = 0, failed = 0;
      var store = lsGet(LS_IMPORTS, []);
      files.forEach(function (f) {
        readSpreadsheet(f, function (err, text) {
          if (!err) {
            var rec = importSheetText(text, f.name.replace(/\.(csv|xlsx|xlsm|txt)$/i, ''));
            var dup = store.some(function (s) {
              return s.lecture === rec.lecture && s.date === rec.date && s.doctor === rec.doctor && s.session === rec.session;
            });
            if (!dup && rec.items.length) { store.push(rec); added++; } else if (!rec.items.length) { failed++; }
          } else { failed++; }
          done++;
          if (done === files.length) {
            lsSet(LS_IMPORTS, store);
            renderAdmin();
            e.target.value = '';
            if (added) toast(added + ' sheet' + (added === 1 ? '' : 's') + ' imported', 'ok');
            else if (failed) toast(IMPORT_ERRORS[err] || 'Nothing imported: check the file columns', 'err');
            else toast('Those sheets are already imported', 'err');
          }
        });
      });
    });

    var expBtn = document.getElementById('expMerged');
    if (expBtn) expBtn.addEventListener('click', function () {
      var store = lsGet(LS_IMPORTS, []);
      if (!store.length) return toast('Import a sheet first', 'err');
      var rows = [['Lecture', 'Date', 'Doctor', 'Session', 'ID', 'Name', 'Status', 'Time']];
      store.forEach(function (s) {
        s.items.forEach(function (i) {
          rows.push([String(s.lecture || ''), String(s.date || ''), String(s.doctor || ''), String(s.session || ''),
            String(i.id || ''), String(i.name || ''), String(i.status || ''), clockCell(i.time)]);
        });
      });
      downloadXlsx(rows, 'Merged attendance', 'attendance-merged.xlsx');
      toast('Merged file exported', 'ok');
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

  /* ---------------- camera scanner ----------------
     The scan button opens the back camera and reads the code on a student
     card. Chrome and Android answer with the built-in BarcodeDetector;
     everything else, iOS Safari included, falls back to jsQR, which ships in
     this folder. Both go through decodeFromVideo(), so another symbology can
     be added by naming it in SCAN_FORMATS (jsQR itself is QR only). */
  var SCAN_FORMATS = ['qr_code'];
  var SCAN_EVERY_MS = 140;
  var SCAN_NEED = 3;        /* the same code this many times ... */
  var SCAN_WINDOW = 5;      /* ... out of the last this many frames read */
  var SCAN_DUP_MS = 3500;   /* the same card again inside this is ignored */
  var SCAN_JSQR_MAX = 640;  /* jsQR works on at most this many pixels a side */
  var SCAN_JSQR_MIN = 240;  /* below this a crop is enlarged for jsQR */
  var SCAN_PAD = 0.25;      /* the read box, plus a quarter again on each side */
  /* A card that is already in this lecture: the mark says "read again", so the
     state is not carried by colour alone. */
  var ICON_AGAIN = '<svg viewBox="0 0 40 40" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 20a11.5 11.5 0 0 1 19.6-8.1L33 16.6"/><path d="M33 6.5v10.1H22.9"/><path d="M31.5 20a11.5 11.5 0 0 1-19.6 8.1L7 23.4"/><path d="M7 33.5V23.4h10.1"/></g></svg>';
  var ICON_TORCH = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M22 4 10 22h7l-1 14 12-18h-7l1-14z" fill="currentColor"/></svg>';
  var scan = { el: null, video: null, canvas: null, ctx: null, stream: null, track: null, raf: 0, active: false,
    detector: null, last: 0, warned: false, session: null, busy: false, reads: [], torch: false, torchable: false,
    onCode: null, pick: null, title: '', hint: '', manualLabel: '', manualShort: 'Type ID', manualTarget: '', unknownMsg: '' };

  function makeDetector() {
    if (!('BarcodeDetector' in window) || !window.BarcodeDetector.getSupportedFormats) return Promise.resolve(null);
    return window.BarcodeDetector.getSupportedFormats().then(function (list) {
      var use = SCAN_FORMATS.filter(function (f) { return list.indexOf(f) > -1; });
      return use.length ? new window.BarcodeDetector({ formats: use }) : null;
    }).catch(function () { return null; });
  }

  /* Only the square in the middle of the screen is read. The video fills the
     stage with object-fit: cover, so the square on screen is mapped back to
     video pixels here; without that mapping a wide frame in a tall stage would
     be read in the wrong place. A poster or a second card outside the square
     never reaches the decoder. */
  function scanRegion() {
    var v = scan.video, stage = scan.el && scan.el.querySelector('.scanner-stage');
    var frame = scan.el && scan.el.querySelector('.scanner-frame');
    if (!v || !stage || !frame) return null;
    var vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return null;
    var s = stage.getBoundingClientRect(), f = frame.getBoundingClientRect();
    if (!s.width || !s.height || !f.width || !f.height) return null;
    var scale = Math.max(s.width / vw, s.height / vh);
    var offX = (s.width - vw * scale) / 2, offY = (s.height - vh * scale) / 2;
    var x = (f.left - s.left - offX) / scale;
    var y = (f.top - s.top - offY) / scale;
    var x0 = Math.max(0, Math.min(vw, x)), y0 = Math.max(0, Math.min(vh, y));
    var x1 = Math.max(0, Math.min(vw, x + f.width / scale)), y1 = Math.max(0, Math.min(vh, y + f.height / scale));
    if (x1 - x0 < 32 || y1 - y0 < 32) return null;
    return { x: Math.round(x0), y: Math.round(y0), w: Math.round(x1 - x0), h: Math.round(y1 - y0) };
  }

  /* The box is the read area, but a card held a little too close still counts:
     the crop keeps a quarter of the box again on every side, which is nowhere
     near a poster at the edge of the screen. Both decoders use this, so a card
     behaves the same on Android and on an iPhone. */
  function scanCrop() {
    var v = scan.video;
    var r = scanRegion();
    if (!r || !v) return null;
    var px = Math.round(r.w * SCAN_PAD), py = Math.round(r.h * SCAN_PAD);
    var x0 = Math.max(0, r.x - px), y0 = Math.max(0, r.y - py);
    var x1 = Math.min(v.videoWidth, r.x + r.w + px), y1 = Math.min(v.videoHeight, r.y + r.h + py);
    return { x: x0, y: y0, w: Math.max(32, x1 - x0), h: Math.max(32, y1 - y0) };
  }

  function decodeWithJsQR(v) {
    if (!window.jsQR) return '';
    var vw = v.videoWidth, vh = v.videoHeight;
    if (!vw || !vh) return '';
    var r = scanCrop() || { x: 0, y: 0, w: vw, h: vh };
    var scale = Math.min(1, SCAN_JSQR_MAX / Math.max(r.w, r.h));
    /* A small crop (a low-resolution camera, or a 4:3 frame in a tall screen)
       gives jsQR too few pixels per module, so it is enlarged instead of
       shrunk. Only ever up to twice the crop, never beyond the frame. */
    var small = Math.max(r.w, r.h) * scale;
    if (small < SCAN_JSQR_MIN) scale = Math.min(2, SCAN_JSQR_MIN / small) * scale;
    var cw = Math.max(32, Math.round(r.w * scale)), ch = Math.max(32, Math.round(r.h * scale));
    if (scan.canvas.width !== cw) scan.canvas.width = cw;
    if (scan.canvas.height !== ch) scan.canvas.height = ch;
    scan.ctx.drawImage(v, r.x, r.y, r.w, r.h, 0, 0, cw, ch);
    var img = scan.ctx.getImageData(0, 0, cw, ch);
    var res = window.jsQR(img.data, cw, ch, { inversionAttempts: 'dontInvert' });
    return res && res.data ? String(res.data) : '';
  }

  /* The native detector reads the whole frame, so its answers are filtered to
     the codes whose centre sits inside the same square. The largest one wins,
     which is the card in front rather than a poster behind it. */
  function decodeFromVideo() {
    var v = scan.video;
    if (!v || !v.videoWidth) return Promise.resolve('');
    if (scan.detector) {
      return scan.detector.detect(v).then(function (codes) {
        if (!codes || !codes.length) return '';
        var list = codes;
        var r = scanCrop();
        if (r) {
          list = codes.filter(function (c) {
            var b = c.boundingBox || {};
            var cx = (b.x || 0) + (b.width || 0) / 2, cy = (b.y || 0) + (b.height || 0) / 2;
            return cx >= r.x && cx <= r.x + r.w && cy >= r.y && cy <= r.y + r.h;
          });
          if (!list.length) return '';
        }
        list = list.slice().sort(function (a, b) {
          var aa = (a.boundingBox ? a.boundingBox.width * a.boundingBox.height : 0);
          var bb = (b.boundingBox ? b.boundingBox.width * b.boundingBox.height : 0);
          return bb - aa;
        });
        return String(list[0].rawValue || '');
      }).catch(function () { scan.detector = null; return decodeWithJsQR(v); });
    }
    return Promise.resolve(decodeWithJsQR(v));
  }

  /* The doctor's own card: a single token is taken as it is (a Doctor ID can be
     any length, and may carry letters), a named field is read when the payload
     is a URL or JSON, and a bare number is the last resort. */
  function doctorIdFromCode(text) {
    var raw = String(text || '').trim();
    if (!raw) return '';
    if (/^[A-Za-z0-9][A-Za-z0-9._\/-]{1,31}$/.test(raw)) return raw;
    var hay = searchableText(raw);
    var m = /(?:doctor\s*id|doctorid|staff\s*id|staffid|employee\s*id|emp\s*id|id)["']?\s*[=:]\s*["']?([A-Za-z0-9._-]{2,32})/i.exec(hay);
    if (m) return m[1];
    var runs = hay.match(/\d{3,}/g) || [];
    if (runs.length) {
      var best = runs[0];
      runs.forEach(function (r) { if (r.length > best.length) best = r; });
      return best;
    }
    return '';
  }

  /* A student card carries one QR string that holds the student's name and
     university ID together. It may arrive as plain text, a URL, JSON, or
     comma/newline separated fields, and the ID may carry a prefix or suffix.
     Order of the match: stored QR code, then the digits of a university ID
     anywhere in the text, then the student's name. Nothing matches means the
     scan is ignored and the student is not recorded. */
  function normText(v) {
    return String(v == null ? '' : v).toLowerCase()
      .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }
  function digitsOf(v) { return String(v == null ? '' : v).replace(/\D+/g, ''); }

  function searchableText(raw) {
    var out = raw;
    if (raw.indexOf('%') > -1) {
      try { out += ' ' + decodeURIComponent(raw); } catch (e) { }
    }
    return out;
  }

  function idFromCode(text) {
    var raw = String(text || '').trim();
    if (!raw) return '';
    var hay = searchableText(raw);
    var hayNorm = normText(hay);
    var runs = hay.match(/\d{4,}/g) || [];
    var rawNorm = normText(raw);
    var i, r, st;

    /* One helper for every step: a scan is accepted only when it names exactly
       one student. Two students answering the same code is a broken list, and
       recording the first one would put the wrong name in the sheet. */
    function only(ids) {
      var seen = {}, out = [];
      for (var k = 0; k < ids.length; k++) {
        var v = String(ids[k] || '').trim();
        if (v && !seen[v]) { seen[v] = 1; out.push(v); }
      }
      return out.length === 1 ? out[0] : '';
    }
    function idOf(st2) { return String(st2.field_1 || '').trim(); }

    // 1) the payload is exactly a stored QR code. A student pulled from the
    //    sheet keeps the code in field_2, an imported one in QRCode, so read
    //    both: a device that cached the sheet list before this fix still works.
    var byCode = [];
    for (i = 0; i < db.students.length; i++) {
      st = db.students[i];
      var qr = normText(st.QRCode || st.field_2);
      if (qr && qr === rawNorm) byCode.push(idOf(st));
    }
    if (byCode.length) return only(byCode);

    // 2) a run of digits that IS a university ID, whole. Only when no ID
    //    matches whole does a shorter ID inside the payload count, so a
    //    payload that carries several numbers cannot pick a neighbour.
    var byWhole = [];
    for (i = 0; i < db.students.length; i++) {
      var uidWhole = digitsOf(db.students[i].field_1);
      if (uidWhole.length < 4) continue;
      for (r = 0; r < runs.length; r++) {
        if (runs[r] === uidWhole) byWhole.push(idOf(db.students[i]));
      }
    }
    if (byWhole.length) return only(byWhole);

    /* Last resort: an ID sitting inside a longer number. Only when the run is
       no longer than the ID itself, because a run with an extra digit is a
       misread, and answering it with a neighbour's ID puts a wrong name in the
       sheet. A misread is refused, and the doctor types the ID instead. */
    var byPart = [];
    for (i = 0; i < db.students.length; i++) {
      var uidDigits = digitsOf(db.students[i].field_1);
      if (uidDigits.length < 4) continue;
      for (r = 0; r < runs.length; r++) {
        if (runs[r].length === uidDigits.length && runs[r].indexOf(uidDigits) > -1) byPart.push(idOf(db.students[i]));
      }
    }
    if (byPart.length) return only(byPart);

    // 3) the student's name, spaces and letter case ignored
    var byName = [];
    for (i = 0; i < db.students.length; i++) {
      st = db.students[i];
      var name = normText(st.Title);
      if (name.length >= 6 && hayNorm.indexOf(name) > -1) byName.push(idOf(st));
      else {
        var parts = name.split(' ').filter(Boolean);
        if (parts.length > 1 && hayNorm.indexOf(parts.slice().reverse().join(' ')) > -1) byName.push(idOf(st));
      }
    }
    if (byName.length) return only(byName);

    // 4) a bare number: the check-in answers "unknown ID" for it
    if (/^\d{4,14}$/.test(raw)) return raw;
    return '';
  }

  function setScanMsg(msg) {
    if (!scan.el) return;
    var m = scan.el.querySelector('.scanner-msg');
    if (!m) return;
    m.textContent = I18N.t(msg);
    m.hidden = !msg;
  }

  function stopStream() {
    if (scan.stream) {
      scan.stream.getTracks().forEach(function (t) { try { t.stop(); } catch (e) { } });
      scan.stream = null;
    }
  }

  /* Closing from the X also removes the history entry the scanner pushed, so
     the phone's back gesture keeps working normally afterwards. */
  function closeScanner() {
    var pushed = false;
    try { pushed = !!(history.state && history.state.scan); } catch (e) { }
    stopScanner();
    if (pushed) { try { history.back(); } catch (e) { } }
  }

  function stopScanner() {
    scan.active = false;
    scan.busy = false;
    scan.reads = [];
    scan.track = null;
    scan.torch = false;
    if (scan.onPop) { try { window.removeEventListener('popstate', scan.onPop); } catch (e) { } scan.onPop = null; }
    if (scan.raf) { cancelAnimationFrame(scan.raf); scan.raf = 0; }
    stopStream();
    if (scan.el && scan.el.parentNode) scan.el.parentNode.removeChild(scan.el);
    scan.el = null;
    scan.video = null;
    scan.canvas = null;
    scan.ctx = null;
    scan.detector = null;
  }

  function showScanError(e) {
    var name = (e && e.name) || '';
    var instead = scan.manualLabel ? scan.manualLabel + '.' : 'Type the student ID instead.';
    var msg = 'The camera did not start. ' + instead;
    if (name === 'NotAllowedError' || name === 'SecurityError') {
      msg = 'Camera access is blocked. Allow the camera for this site in your browser settings, then try again.';
    } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError' || name === 'OverconstrainedError') {
      msg = 'No camera was found on this device. ' + instead;
    } else if (name === 'NotReadableError' || name === 'TrackStartError') {
      msg = 'The camera is busy in another app. Close that app and tap scan again.';
    }
    stopStream();
    setScanMsg(msg);
    toast(msg, 'err');
  }

  /* A short tone on every read, so the student standing in front of the phone
     hears that the card was accepted. Built with the audio API, so it needs no
     sound file and works with the app offline. */
  var audioCtx = null;
  function beep(kind) {
    try {
      /* Three patterns a doctor learns in a minute: one short high note for a
         new check-in, two even notes for a student who is already in, one low
         note for a refusal. The vibration follows the same three shapes. */
      if (navigator.vibrate) {
        navigator.vibrate(kind === 'ok' ? 45 : kind === 'dup' ? [18, 55, 18] : [35, 70, 35]);
      }
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();
      var t0 = audioCtx.currentTime;
      var notes = kind === 'ok' ? [[1046, 0, 0.10]]
        : kind === 'dup' ? [[622, 0, 0.08], [622, 0.12, 0.08]]
          : [[233, 0, 0.20]];
      notes.forEach(function (n) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = n[0];
        g.gain.setValueAtTime(0.0001, t0 + n[1]);
        g.gain.exponentialRampToValueAtTime(0.32, t0 + n[1] + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n[1] + n[2]);
        o.connect(g);
        g.connect(audioCtx.destination);
        o.start(t0 + n[1]);
        o.stop(t0 + n[1] + n[2] + 0.03);
      });
    } catch (e) { }
  }

  function scanBanner(text, kind) {
    if (!scan.el) return;
    var b = scan.el.querySelector('.scan-banner');
    if (!b) return;
    b.hidden = false;
    b.className = 'scan-banner ' + (kind || '');
    /* The message line sits above the banner instead of under it, so the two
       never write over each other on a small screen. */
    var stage = scan.el.querySelector('.scanner-stage');
    if (stage) stage.classList.add('has-banner');
    var n = b.querySelector('.scan-name');
    if (n) n.textContent = I18N.t(text);
    var c = b.querySelector('.scan-count');
    if (c) { c.textContent = String(scan.count || 0); c.hidden = (kind !== 'ok'); }
    var ico = b.querySelector('.scan-ico');
    if (ico) ico.hidden = (kind !== 'dup');
  }

  /* A code is accepted only when the same text has been read on several
     frames in a row. Every frame counts, including the ones that read nothing:
     a card that flashes past once a second never fills the window, and a frame
     with a smudge, a reflection or half a code starts the count again. */
  function noteRead(text) {
    var key = text ? (normText(text) || String(text).trim()) : '';
    scan.reads.push(key);
    while (scan.reads.length > SCAN_WINDOW) scan.reads.shift();
    if (!key) return false;
    var n = 0;
    for (var i = 0; i < scan.reads.length; i++) if (scan.reads[i] === key) n++;
    return n >= SCAN_NEED;
  }

  function scanFeedback(text, kind) {
    if (kind === 'ok') scan.count = (scan.count || 0) + 1;
    beep(kind);
    scanBanner(text, kind);
  }

  function handleCode(text) {
    var pick = scan.pick || idFromCode;
    var id = pick(text);
    scan.reads = [];
    if (!id) {
      if (!scan.warned) {
        scan.warned = true;
        /* One state, one bar: the reason goes in the banner itself instead of
           a second line under it. */
        scanFeedback(scan.unknownMsg || (db.students.length
          ? 'Unknown ID. That code does not match a student on the list.'
          : 'Import the students list first.'), 'err');
      }
      return;
    }
    var cb = scan.onCode;
    if (!scan.continuous) {
      stopScanner();
      if (cb) cb(id);
      return;
    }
    var now = Date.now();
    if (scan.lastId === id && now - scan.lastIdAt < SCAN_DUP_MS) return;
    scan.lastId = id;
    scan.lastIdAt = now;
    var out = cb ? cb(id) : null;
    if (out && out.then) {
      out.then(function (msg) {
        scanFeedback(msg || 'Checked in', 'ok');
      }, function (e) {
        var msg = (e && e.message) || 'Not checked in';
        /* Already in this lecture is not a failure: it answers with its own
           neutral state, and the card keeps working. */
        var dup = (e && e.code === 'DUPLICATE') || /already/i.test(msg);
        /* A refused check-in must not lock the same card out of a retry. */
        if (!dup) { scan.lastId = ''; scan.lastIdAt = 0; }
        scanFeedback(msg, dup ? 'dup' : 'err');
      });
    } else {
      scanFeedback('Scanned ' + id, 'ok');
    }
  }

  function scanLoop(ts) {
    if (!scan.active) return;
    var v = scan.video;
    if (v && v.readyState >= 2 && !scan.busy && (!ts || ts - scan.last >= SCAN_EVERY_MS)) {
      scan.last = ts || 0;
      scan.busy = true;
      decodeFromVideo().then(function (text) {
        scan.busy = false;
        if (!scan.active) return;
        if (text && !scan.markedDecode) { scan.markedDecode = true; perfMark('scan:first-decode'); }
        if (noteRead(text)) handleCode(text);
        scan.raf = requestAnimationFrame(scanLoop);
      }).catch(function () {
        scan.busy = false;
        scan.raf = requestAnimationFrame(scanLoop);
      });
      return;
    }
    scan.raf = requestAnimationFrame(scanLoop);
  }

  /* Continuous autofocus where the browser exposes it, and the torch button
     only on a camera that has one. Both are best effort: a browser that says
     nothing keeps its own focus, which is what it did before. */
  function tuneCamera() {
    var t = scan.track;
    if (!t) return;
    var caps = null;
    try { caps = t.getCapabilities ? t.getCapabilities() : null; } catch (e) { caps = null; }
    scan.torchable = !!(caps && caps.torch);
    var torchBtn = scan.el && scan.el.querySelector('#scanTorch');
    if (torchBtn) torchBtn.hidden = !scan.torchable;
    var modes = caps && caps.focusMode;
    if (typeof modes === 'string') modes = [modes];
    if (modes && modes.indexOf && modes.indexOf('continuous') > -1 && t.applyConstraints) {
      t.applyConstraints({ advanced: [{ focusMode: 'continuous' }] }).catch(function () { });
    }
  }

  /* The scanner serves two cards now: a student's, which checks the student
     in, and the doctor's own, which only fills the Doctor ID field. `purpose`
     carries what changes between them; without it the student flow is used. */
  /* Timing marks for the scanner, so its speed can be measured from outside
     instead of guessed: open -> camera stream -> first frame -> first decode. */
  function perfMark(name) {
    try { if (window.performance && performance.mark) performance.mark(name); } catch (e) { }
  }
  function openScanner(s, purpose) {
    var p = purpose || {};
    if (scan.active) return;
    var instead = p.manualLabel || 'Type the student ID instead';
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      toast('This browser cannot open the camera. ' + instead + '.', 'err');
      return;
    }
    if (!window.isSecureContext) {
      toast('The camera needs an https address. ' + instead + '.', 'err');
      return;
    }
    scan.session = s || null;
    scan.title = p.title || 'Scan student ID';
    scan.hint = p.hint || 'Point the camera at the QR code on the card';
    scan.manualLabel = instead;
    scan.manualShort = p.manualShort || 'Type ID';
    scan.manualTarget = p.manualTarget || 'cid';
    scan.unknownMsg = p.unknownMsg || '';
    scan.pick = p.pick || idFromCode;
    scan.continuous = p.continuous !== false;
    scan.count = 0;
    scan.lastId = '';
    scan.lastIdAt = 0;
    scan.onCode = p.onCode || function (id) {
      /* The promise goes back to the loop, which plays the tone and shows the
         name on screen when it resolves. */
      return checkIn(s, id).then(function (msg) { toast(msg, 'ok'); return msg; })
        .catch(function (e) { toast((e && e.message) || 'Check-in failed', 'err'); throw e; });
    };
    scan.active = true;
    perfMark('scan:open');
    scan.warned = false;
    scan.last = 0;
    scan.busy = false;
    scan.reads = [];
    scan.torch = false;
    scan.torchable = false;
    scan.track = null;
    scan.el = document.createElement('div');
    scan.el.className = 'scanner';
    scan.el.innerHTML =
      '<div class="scanner-head">' +
        '<button type="button" class="scanner-close" aria-label="Close the camera">' + ICON_CLOSE +
          '<span class="scanner-closetext">Close</span></button>' +
        '<div class="scanner-title"><h1>' + esc(scan.title) + '</h1><p>' + esc(scan.hint) + '</p></div>' +
        '<button type="button" class="scanner-torch" id="scanTorch" aria-label="Torch" hidden>' + ICON_TORCH + '</button>' +
        '<button type="button" class="scanner-manual" id="scanManual">' +
          '<span class="scanner-manualtext">' + esc(scan.manualShort) + '</span></button>' +
      '</div>' +
      '<div class="scanner-stage">' +
        '<video class="scanner-video" playsinline muted autoplay></video>' +
        '<div class="scanner-frame"></div>' +
        '<div class="scan-banner" hidden>' +
          '<span class="scan-count">0</span>' +
          '<span class="scan-ico" hidden>' + ICON_AGAIN + '</span>' +
          '<span class="scan-name"></span></div>' +
        '<p class="scanner-msg" hidden></p>' +
      '</div>';
    document.body.appendChild(scan.el);
    I18N.apply(scan.el);
    scan.video = scan.el.querySelector('.scanner-video');
    scan.canvas = document.createElement('canvas');
    scan.ctx = scan.canvas.getContext('2d', { willReadFrequently: true });
    scan.el.querySelector('.scanner-close').addEventListener('click', function () { closeScanner(); });
    /* Typing is always one tap away, whether or not the camera ever opens. */
    scan.el.querySelector('#scanManual').addEventListener('click', function () {
      var target = scan.manualTarget || 'cid';
      stopScanner();
      var i = document.getElementById(target);
      if (i) { try { i.focus(); } catch (e) { } }
    });
    var torchBtn = scan.el.querySelector('#scanTorch');
    if (torchBtn) torchBtn.addEventListener('click', function () {
      if (!scan.track || !scan.track.applyConstraints) return;
      var want = !scan.torch;
      scan.track.applyConstraints({ advanced: [{ torch: want }] }).then(function () {
        scan.torch = want;
        torchBtn.classList.toggle('on', want);
      }).catch(function () { });
    });
    /* The first touch unlocks the audio context on iOS, so the tone is there
       from the first card rather than from the second one. */
    scan.el.addEventListener('pointerdown', function () {
      try {
        var AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return;
        if (!audioCtx) audioCtx = new AC();
        if (audioCtx.state === 'suspended') audioCtx.resume();
      } catch (e) { }
    });
    /* The phone's own back gesture closes the camera too, instead of walking
       out of the app with the camera still on. */
    scan.onPop = function () { if (scan.active) { stopScanner(); if (history.state && history.state.scan) history.back(); } };
    try { history.pushState({ scan: 1 }, ''); window.addEventListener('popstate', scan.onPop); } catch (e) { }

    /* The highest resolution the device will give, then a lower one, then the
       camera's own default. Nothing is asked for with `exact`, so a phone that
       cannot do the top size still opens instead of failing. */
    var wants = [
      { facingMode: { ideal: 'environment' }, width: { ideal: 1920 }, height: { ideal: 1080 } },
      { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } },
      { facingMode: { ideal: 'environment' } }
    ];
    var lastErr = null;
    function openAt(i) {
      if (i >= wants.length) return Promise.reject(lastErr || new Error('No camera'));
      return navigator.mediaDevices.getUserMedia({ audio: false, video: wants[i] })
        .catch(function (e) {
          lastErr = e;
          if (e && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) throw e;
          return openAt(i + 1);
        });
    }
    makeDetector().then(function (d) {
      scan.detector = d;
      return openAt(0);
    }).then(function (stream) {
      if (!scan.active) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
      scan.stream = stream;
      scan.track = stream.getVideoTracks()[0] || null;
      tuneCamera();
      scan.video.srcObject = stream;
      perfMark('scan:stream');
      scan.video.addEventListener('loadeddata', function () { perfMark('scan:first-frame'); }, { once: true });
      var playing = scan.video.play();
      if (playing && playing.catch) playing.catch(function () { });
      scan.raf = requestAnimationFrame(scanLoop);
    }).catch(function (e) { if (scan.active) showScanError(e); });
  }


  /* ---------------- settings screen ---------------- */
  var dangerConfirm = false;
  var switchConfirm = false;
  var team = { loaded: false, loading: false, list: [], error: '', edit: '', editDept: '', busy: false };
  /* The team list starts closed: Settings stays short, and the names are one
     tap away. It stays open for the rest of the visit once opened. */
  var teamOpen = false;

  /* Who this device is signed in as, and the one way out of it. */
  function doctorCard(confirming) {
    var m = db.me || {};
    var verified = meVerified();
    var who = m.name ? String(m.name) : 'No doctor signed in';
    var line = verified
      ? 'Doctor ID ' + String(m.id) + ' \u00b7 verified from the sheet \u00b7 ' + roleOf()
      : (m.name ? 'No Doctor ID \u00b7 not verified' : 'Sign in with your Doctor ID');

    if (!confirming) {
      /* A Supervisor's card says which department his reports cover, so he can
         see the scope without opening a report to find it. */
      var deptLine = (verified && roleOf() === 'Supervisor')
        ? '<p class="cline">' + esc(myDepartment()
            ? ui('Department: ' + myDepartment(), 'القسم: ' + myDepartment())
            : ui('No department is set yet: ask the admin to fill it in.', 'مفيش قسم متحدد لسه: اطلب من الأدمن يكتبه.')) + '</p>'
        : '';
      return '<section class="cloudcard doccard">' +
        '<p class="cstat' + (verified ? '' : ' off') + '">' + esc(who) + '</p>' +
        '<p class="cline">' + esc(line) + '</p>' +
        deptLine +
        '<div class="dacts"><button class="cbtn ghost" id="switchDoctor" type="button">Switch doctor</button></div>' +
        '</section>';
    }
    return '<section class="cloudcard doccard">' +
      '<p class="cstat">Switch doctor?</p>' +
      '<p class="cline">The Doctor ID and the name are removed from this device and the sign-in screen opens. ' +
        'Your lectures and students stay on this device.</p>' +
      '<div class="dacts">' +
        '<button class="cbtn danger-fill" id="switchYes" type="button">Yes, switch doctor</button>' +
        '<button class="cbtn ghost" id="switchNo" type="button">Cancel</button>' +
      '</div></section>';
  }

  /* Wipes this device's records and nothing else: the Cloud sync link, the
     university and the doctor's name stay, and the sheet is never touched. */
  function clearLocalData() {
    [LS_DB, LS_IMPORTS, LS_QUEUE, LS_DELSTU, 'att.db.v1', 'att.imports.v1'].forEach(function (k) {
      try { localStorage.removeItem(k); } catch (e) { }
    });
    db.sessions = [];
    db.students = [];
    db.attendance = [];
    cloud.cfg.students = 0;
    cloud.cfg.lastError = '';
    cloudSave();
    if (cloud.retryTimer) { clearTimeout(cloud.retryTimer); cloud.retryTimer = null; }
    cloud.retryDelay = 0;
  }

  function plural(n, one, many) { return n + ' ' + (n === 1 ? one : many); }

  /* Everything on this device, in one file: the lectures, every check-in and
     the students list, each on its own sheet. */
  function downloadEverything() {
    var lec = [['Lecture', 'Date', 'Doctor', 'Start', 'End', 'Present', 'Students']];
    sessionsInScope().sort(function (a, b) {
      if (a.field_2 !== b.field_2) return String(b.field_2 || '').localeCompare(String(a.field_2 || ''));
      return b.Id - a.Id;
    }).forEach(function (s) {
      var ids = expectedIds(s);
      lec.push([String(s.field_1 || ''), String(s.field_2 || ''), String(s.DoctorName || ''),
        clockCell(s.field_3), clockCell(s.field_4), presentCount(attendanceFor(s.Id), ids), ids.length]);
    });

    var att = [['Lecture', 'Date', 'Doctor', 'Session', 'ID', 'Name', 'Status', 'Time']];
    /* Only the check-ins of the lectures this reader may see: the file is the
       same scope as the screens it is exported from. */
    var visible = {};
    sessionsInScope().forEach(function (s) { visible[String(s.Id)] = 1; });
    db.attendance.slice().sort(function (a, b) { return (a.Id || 0) - (b.Id || 0); }).forEach(function (a) {
      var s = sessionById(sessionOfKey(a.SessionStudentKey)) || {};
      if (!visible[String(s.Id)]) return;
      att.push([String(s.field_1 || ''), String(s.field_2 || ''), String(s.DoctorName || ''), String(s.Id || ''),
        String(a.field_1 || ''), String(a.field_2 || ''), String(a.field_4 || ''), clockCell(a.field_3)]);
    });

    var stu = [['ID', 'Name', 'QR code']];
    db.students.forEach(function (st) {
      stu.push([String(st.field_1 || ''), String(st.Title || ''), String(st.field_2 || '')]);
    });

    var okDone = downloadWorkbook([
      { name: 'Lectures', rows: lec },
      { name: 'Attendance', rows: att },
      { name: 'Students', rows: stu }
    ], 'attendance-everything-' + todayISO() + '.xlsx');
    if (okDone) toast('Downloaded: lectures, check-ins and students', 'ok');
    return okDone;
  }

  function downloadCard() {
    var lec = sessionsInScope().length, stu = db.students.length;
    if (!lec && !stu) return '';
    return '<section class="cloudcard">' +
      '<p class="cstat">Keep a copy</p>' +
      '<p class="cline">' + plural(lec, 'lecture', 'lectures') + ' and ' + plural(stu, 'student', 'students') +
        ' on this device. One Excel file with the lectures, the check-ins and the students.</p>' +
      '<div class="cactions"><button class="cbtn ghost" id="downloadAll" type="button">Download everything</button></div>' +
      '</section>';
  }

  /* The switch that closes the manual door. It is read from the sheet and
     written back to it, so a phone cannot quietly opt out. */
  function requireCard() {
    var on = requireId();
    var canChange = cloudOn();
    var note = db.me && db.me.legacy
      ? 'The Web App on the sheet is older than this switch. Deploy the new Code.gs to change it here.'
      : (canChange
        ? 'Stored in the sheet, in the Settings tab, so every phone follows it.'
        : 'Connect Google Sheets to change it: the switch lives in the sheet, not on this device.');
    return '<section class="cloudcard setcard">' +
      '<div class="setrow">' +
        '<div class="settext"><p class="cstat">Require Doctor ID</p>' +
        '<p class="cline">' + (on
          ? 'A Doctor ID is the only way in, and every check-in carries it.'
          : 'Manual name entry is allowed, and a check-in can go out without a Doctor ID.') + '</p></div>' +
        '<button class="switch' + (on ? ' on' : '') + '" id="setReq" type="button" role="switch" ' +
          'aria-label="Require Doctor ID" aria-checked="' + (on ? 'true' : 'false') + '"' + (canChange ? '' : ' disabled') + '><i></i></button>' +
      '</div>' +
      '<p class="cline">' + esc(note) + '</p>' +
      '</section>';
  }

  function cloudSetRole(targetId, role, live) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'role', actorId: (db.me && db.me.id) || '', doctorId: targetId };
    if (role) payload.role = role;
    if (live === true || live === false) payload.live = live ? 'yes' : 'no';
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=role&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&doctorId=' + encodeURIComponent(targetId) +
          (role ? '&role=' + encodeURIComponent(role) : '') +
          (live === true || live === false ? '&live=' + (live ? 'yes' : 'no') : '') +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  /* Freeze or restore one doctor, written to the Status column of the
     Doctors tab by the script, never by the phone. */
  function cloudSetStatus(targetId, frozen) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'status', actorId: (db.me && db.me.id) || '', doctorId: targetId, frozen: !!frozen };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=status&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&doctorId=' + encodeURIComponent(targetId) + '&frozen=' + (frozen ? '1' : '0') +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  /* The degree an Admin sets for one doctor. Display only. */
  function cloudSetTitle(targetId, title) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'title', actorId: (db.me && db.me.id) || '', doctorId: targetId, title: title };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=title&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&doctorId=' + encodeURIComponent(targetId) + '&title=' + encodeURIComponent(title) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  function setTitle(id, title) {
    if (team.busy) return;
    team.busy = true;
    cloudSetTitle(id, title).then(function (j) {
      team.busy = false;
      if (j && j.ok && j.doctors) {
        team.list = j.doctors;
        team.editDegree = '';
        j.doctors.forEach(function (d) {
          if (db.me && d.id === db.me.id) meSet(Object.assign({}, db.me, { title: d.title || '' }));
        });
        renderSettings();
        toast(title ? 'Degree saved: ' + title : 'Degree cleared', 'ok');
        return;
      }
      toast((j && j.error) || 'Could not save the degree', 'err');
      renderSettings();
    }, function (e) {
      team.busy = false;
      toast((e && e.message) || 'Could not reach the sheet', 'err');
      renderSettings();
    });
  }

  /* The department a doctor belongs to. It is what a Supervisor's reports are
     scoped by, so an Admin sets it here, in the Doctors tab's Department cell. */
  function cloudSetDepartment(targetId, department) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'department', actorId: (db.me && db.me.id) || '', doctorId: targetId, department: department };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=department&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&doctorId=' + encodeURIComponent(targetId) + '&department=' + encodeURIComponent(department) +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  function setDepartment(id, department) {
    if (team.busy) return;
    team.busy = true;
    cloudSetDepartment(id, department).then(function (j) {
      team.busy = false;
      if (j && j.ok && j.doctors) {
        team.list = j.doctors;
        team.editDept = '';
        j.doctors.forEach(function (d) {
          if (db.me && d.id === db.me.id) meSet(Object.assign({}, db.me, { department: d.department || '' }));
        });
        renderSettings();
        toast(department ? 'Department saved: ' + department : 'Department cleared', 'ok');
        return;
      }
      toast((j && j.error) || 'Could not save the department', 'err');
      renderSettings();
    }, function (e) {
      team.busy = false;
      toast((e && e.message) || 'Could not reach the sheet', 'err');
      renderSettings();
    });
  }

  /* Every department already written on the team list, so the same one is
     picked instead of typed twice with a different spelling. */
  function deptChoices() {
    var seen = {}, out = [];
    (team.list || []).forEach(function (d) {
      var v = String(d.department || '').trim();
      if (v && !seen[v.toLowerCase()]) { seen[v.toLowerCase()] = 1; out.push(v); }
    });
    return out.sort();
  }

  /* The department picker rides over the screen, like the degree one: the same
     sheet, with the departments already in use and a box for a new one. */
  function departmentSheet() {
    if (!team.editDept) return '';
    var list = (team.list || []).concat(team.doctors || []);
    var who = '', cur = '';
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === team.editDept) { who = list[i].name || list[i].id; cur = list[i].department || ''; break; }
    }
    var choices = deptChoices();
    return '<div class="sheetwrap" role="dialog" aria-modal="true" aria-label="Department">' +
      '<div class="sheetbg" data-deptcancel="1"></div>' +
      '<div class="sheetbox">' +
        '<h2>' + esc(ui('Department', 'القسم')) + '</h2>' +
        '<p class="sheetsub">' + esc(who || team.editDept) + '</p>' +
        choices.map(function (v) {
          return '<button class="sheetopt' + (cur === v ? ' on' : '') + '" data-setdept="' + esc(team.editDept) +
            '" data-deptvalue="' + esc(v) + '" type="button"><span>' + esc(v) + '</span>' +
            (cur === v ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '') +
            '</button>';
        }).join('') +
        '<label class="deptlab" for="deptIn">' + esc(ui('Or type a department', 'أو اكتب القسم')) + '</label>' +
        '<input class="deptin" id="deptIn" type="text" autocomplete="off" value="' + esc(cur) + '" placeholder="' + esc(ui('Department', 'القسم')) + '">' +
        '<button class="cbtn primary" id="deptSave" type="button">' + esc(ui('Save', 'حفظ')) + '</button>' +
        '<button class="sheetcancel" data-deptcancel="1" type="button">' + esc(ui('Cancel', 'إلغاء')) + '</button>' +
      '</div></div>';
  }

  /* Which groups one doctor teaches. Written to the Groups tab by the script;
     an empty cell puts the doctor back on every group. */
  function cloudSetGroups(targetId, groups) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'groups', actorId: (db.me && db.me.id) || '', doctorId: targetId, groups: groups };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=groups&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&doctorId=' + encodeURIComponent(targetId) + '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  /* Admin screen: one row per doctor, the groups they teach, comma separated. */
  var groupsState = { busy: '', error: '' };
  function renderGroups() {
    if (!isAdmin()) return renderSheets();
    var map = db.groups || {};
    var list = team.list.length ? team.list : [];
    var rows = list.map(function (d) {
      var mine = map[String(d.id).toLowerCase()] || [];
      return '<li class="grow"><label for="g_' + esc(d.id) + '">' + datum(d.name) +
        ' <span class="gid">' + esc(d.id) + '</span></label>' +
        '<input id="g_' + esc(d.id) + '" data-gid="' + esc(d.id) + '" type="text" ' +
          'value="' + esc(mine.join(', ')) + '" placeholder="Every group" autocomplete="off">' +
        '<button class="cbtn ghost" data-gsave="' + esc(d.id) + '" type="button">Save</button></li>';
    }).join('');
    app.innerHTML =
      '<main class="screen sheets settings groups">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="settings" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Groups</h1><p>Which groups each doctor teaches</p></div>' +
        '</div>' +
        '<p class="cnote">' + I18N.t("Use comma-separated names from the Students tab. An empty field means every group.") + '</p>' +
        '<ul class="glist">' + (rows || '<li class="grow"><p class="cnote">No doctors yet.</p></li>') + '</ul>' +
      '</main>';

    [].slice.call(app.querySelectorAll('[data-gsave]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-gsave');
        var input = app.querySelector('[data-gid="' + id.replace(/"/g, '') + '"]');
        if (!input) return;
        groupsState.busy = id;
        b.disabled = true;
        cloudSetGroups(id, input.value).then(function (j) {
          b.disabled = false;
          groupsState.busy = '';
          if (j && j.ok && j.groups) {
            db.groups = j.groups;
            lsSet(LS_GROUPS, j.groups);
            renderGroups();
            toast('Groups saved', 'ok');
            return;
          }
          toast((j && j.error) || 'Could not save the groups', 'err');
        }, function (e) {
          b.disabled = false;
          groupsState.busy = '';
          toast((e && e.message) || 'Could not reach the sheet', 'err');
        });
      });
    });
  }

  function setStatus(id, frozen) {
    if (team.busy) return;
    team.busy = true;
    cloudSetStatus(id, frozen).then(function (j) {
      team.busy = false;
      if (j && j.ok && j.doctors) {
        team.list = j.doctors;
        j.doctors.forEach(function (d) {
          if (db.me && d.id === db.me.id) meSet(Object.assign({}, db.me, { status: d.status, statusNote: d.statusNote || '' }));
        });
        renderSettings();
        toast(frozen ? 'Frozen in the sheet' : 'Restored in the sheet', 'ok');
        return;
      }
      toast((j && j.error) || 'Could not change the status', 'err');
      renderSettings();
    }, function (e) {
      team.busy = false;
      toast((e && e.message) || 'Could not reach the sheet', 'err');
      renderSettings();
    });
  }

  function loadTeam() {
    if (team.loaded || team.loading || team.error || !cloudOn() || !isAdmin()) return;
    team.loading = true;
    team.error = '';
    cloudAsk('doctors', 'id=' + encodeURIComponent(db.me.id)).then(function (j) {
      team.loading = false;
      if (j && j.ok && j.doctors) { team.list = j.doctors; team.loaded = true; }
      else team.error = (j && j.error) || 'Could not read the team';
      if (route.name === 'groups') renderGroups();
      else if (route.name === 'compose') renderCompose();
      else if (route.name === 'settings') renderSettings();
    }, function (e) {
      team.loading = false;
      team.error = (e && e.message) || 'Could not reach the sheet';
      if (route.name === 'groups') renderGroups();
      else if (route.name === 'settings') renderSettings();
    });
  }

  function changeRole(id, role) {
    if (team.busy) return;
    team.busy = true;
    cloudSetRole(id, role).then(function (j) {
      team.busy = false;
      if (j && j.ok && j.doctors) {
        team.list = j.doctors;
        team.edit = '';
        var me = null;
        j.doctors.forEach(function (d) { if (db.me && d.id === db.me.id) me = d; });
        if (me) {
          meSet(Object.assign({}, db.me, { role: me.role, admin: me.role === 'Admin', name: me.name || db.me.name }));
        }
        renderSettings();
        toast('Role saved in the sheet', 'ok');
        return;
      }
      team.error = (j && j.error) || 'Could not change the role';
      renderSettings();
      toast(team.error, 'err');
    }, function (e) {
      team.busy = false;
      team.error = (e && e.message) || 'Could not reach the sheet';
      renderSettings();
      toast(team.error, 'err');
    });
  }

  /* The Live now permission, written to the Doctors tab through the same role
     call the app already uses. */
  function setLive(id, on) {
    if (team.busy) return;
    team.busy = true;
    cloudSetRole(id, '', on).then(function (j) {
      team.busy = false;
      if (j && j.ok && j.doctors) {
        team.list = j.doctors;
        j.doctors.forEach(function (d) {
          if (db.me && d.id === db.me.id && db.me.live !== !!d.live) {
            meSet(Object.assign({}, db.me, { live: !!d.live }));
          }
        });
        renderSettings();
        toast('Live now ' + (on ? 'on' : 'off') + ' for ' + id, 'ok');
        return;
      }
      team.error = (j && j.error) || 'Could not save the permission';
      renderSettings();
      toast(team.error, 'err');
    }, function (e) {
      team.busy = false;
      team.error = (e && e.message) || 'Could not reach the sheet';
      renderSettings();
      toast(team.error, 'err');
    });
  }

  var TITLE_LIST = ['Professor', 'Assistant Professor', 'Lecturer', 'Assistant Lecturer', 'Teaching Assistant'];
  /* One role for the head of a department: Supervisor. A sheet that still says
     DeptHead is read as Supervisor, so the list here never offers both. */
  var ROLE_LIST = ['Admin', 'Supervisor', 'Doctor', 'Student'];

  /* Everyone in the Doctors tab, and the role each one carries. The admin
     changes a role here instead of opening the sheet. */
  function teamCard() {
    if (!cloudOn()) {
      return '<section class="cloudcard teamcard"><p class="cstat">Team</p>' +
        '<p class="cline">Connect Google Sheets to see the doctors and their roles.</p></section>';
    }
    if (db.me && db.me.legacy) {
      return '<section class="cloudcard teamcard"><p class="cstat">Team</p>' +
        '<p class="cline">The Web App on the sheet is older than roles. Deploy the new Code.gs, then the team and its roles show up here.</p></section>';
    }
    if (team.error) {
      return '<section class="cloudcard teamcard"><p class="cstat">Team</p>' +
        '<p class="cline">' + esc(team.error) + '</p>' +
        '<div class="dacts"><button class="cbtn ghost" id="teamRetry" type="button">Try again</button></div></section>';
    }
    if (!team.loaded) {
      return '<section class="cloudcard teamcard"><p class="cstat">Team</p>' +
        '<p class="cline">Reading the Doctors tab…</p></section>';
    }
    var rows = team.list.map(function (d) {
      var editing = team.edit === d.id;
      var mine = !!(db.me && d.id === db.me.id);
      var head = '<div class="tinfo"><h2>' + datum(d.name) + (mine ? ' <span class="you">you</span>' : '') +
        '</h2><p>ID ' + esc(d.id) + '</p></div>';
      if (!editing) {
        /* Your own row is read-only here, so an Admin cannot lock the app out of
           Settings by demoting the last admin by accident. */
        var chip = mine
          ? '<span class="tchip static r-' + esc(String(d.role || '').toLowerCase()) + '">' + esc(roleLabel(d.role)) + '</span>'
          : '<button class="tchip r-' + esc(String(d.role || '').toLowerCase()) + '" data-edit="' + esc(d.id) + '" type="button">' + esc(roleLabel(d.role)) + '</button>';
        var liveBtn = mine
          ? '<span class="tlive static' + (d.live ? ' on' : '') + '">Live now ' + (d.live ? 'Yes' : 'No') + '</span>'
          : '<button class="tlive' + (d.live ? ' on' : '') + '" data-live="' + esc(d.id) + '" data-liveon="' + (d.live ? '1' : '0') + '" type="button" aria-label="Live now for ' + esc(d.name) + '">Live now ' + (d.live ? 'Yes' : 'No') + '</button>';
        var degreeBtn = '<button class="tdegree' + (d.title ? ' on' : '') + '" data-degree="' + esc(d.id) + '" type="button" aria-label="Degree for ' + esc(d.name) + '">' +
          (d.title ? esc(d.title) : 'Degree') + '</button>';
        /* The department a Supervisor's reports are cut by. It sits beside the
           degree because both are set per doctor, and neither changes a role. */
        var deptBtn = '<button class="tdept' + (d.department ? ' on' : '') + '" data-dept="' + esc(d.id) + '" type="button" aria-label="Department for ' + esc(d.name) + '">' +
          (d.department ? esc(d.department) : 'Department') + '</button>';
        var frozen = String(d.status || '') === 'Frozen';
        var statusChip = frozen ? '<span class="tchip r-frozen">Frozen</span>' : '';
        var statusBtn = mine
          ? ''
          : '<button class="tstat' + (frozen ? ' on' : '') + '" data-status="' + esc(d.id) + '" data-frozen="' + (frozen ? '1' : '0') + '" type="button" aria-label="' + (frozen ? 'Restore' : 'Freeze') + ' ' + esc(d.name) + '">' + (frozen ? 'Restore' : 'Freeze') + '</button>';
        return '<li class="teamrow">' + head + '<div class="tchips">' + chip + statusChip + deptBtn + degreeBtn + liveBtn + statusBtn + '</div></li>';
      }
      return '<li class="teamrow editing">' + head +
        '<div class="troles">' + ROLE_LIST.map(function (r) {
          return '<button class="trole' + (d.role === r ? ' on' : '') + '" data-set="' + esc(d.id) +
            '" data-role="' + r + '" type="button">' + esc(roleLabel(r)) + '</button>';
        }).join('') +
        '<button class="tcancel" data-cancel="1" type="button">Cancel</button></div></li>';
    }).join('') || '<li class="teamrow"><div class="tinfo"><h2>No doctors yet</h2><p>The Doctors tab has no rows.</p></div></li>';

    var admins = team.list.filter(function (d) { return String(d.role || '').toLowerCase() === 'admin'; }).length;
    var summary = team.list.length + ' doctor' + (team.list.length === 1 ? '' : 's') +
      (admins ? ' \u00b7 ' + admins + ' admin' + (admins === 1 ? '' : 's') : '');
    var head = '<button class="teamhead" id="teamToggle" type="button" aria-expanded="' + (teamOpen ? 'true' : 'false') + '">' +
      '<span class="cstat">Team</span>' +
      '<span class="teamsum">' + esc(summary) + '</span>' +
      '<span class="teamchev' + (teamOpen ? ' open' : '') + '">' + ICON_CHEV + '</span>' +
      '</button>';

    return '<section class="cloudcard teamcard">' + head +
      (teamOpen
        ? '<p class="cline">Tap a role to change it. It is written to the Role column of the Doctors tab. Your own role is changed there too, not here.</p>' +
          '<ul class="teamlist">' + rows + '</ul>'
        : '') +
      '</section>';
  }

  var conn = { busy: false, error: '', note: '' };
  var keyState = { loaded: false, loading: false, value: '', error: '', confirm: false, busy: false };

  function hostOf(u) {
    return String(u || '').replace(/^https?:\/\//i, '').replace(/\/.*$/, '');
  }

  /* Shown wherever a request came back refused, so the fix is one tap away. */
  function keyErrorCard() {
    if (!cloud.cfg.keyError) return '';
    return '<section class="cloudcard keybad">' +
      '<p class="cstat bad">App key</p>' +
      '<p class="cline">The App Key is wrong or was changed. Ask your admin for the new one, then enter it here. Nothing on this device is lost.</p>' +
      '<div class="cactions"><button class="cbtn primary" id="fixKey" type="button">Enter the App Key</button></div>' +
      '</section>';
  }

  function bindFixKey() {
    var b = document.getElementById('fixKey');
    if (b) b.addEventListener('click', function () { conn.error = ''; conn.note = ''; go({ name: 'connect' }); });
  }

  /* The setup screen: the Web App link and the App Key the admin handed out. */
  /* Apps Script always answers HTTP 200, even when it refuses, so the body is
     the only thing worth reading. Three shapes, three different meanings:
       {ok:true, ...}                      the sheet answered
       {ok:false, code:'BAD_KEY', ...}     the key is wrong, and only this is
       {ok:false, error:...}               the backend failed (no code, no status)
     An HTML or non-JSON answer is not a wrong key either: the deployment is
     unauthorised or the URL is wrong, and it reads as "cannot reach the sheet". */
  function sheetFailure(j) {
    if (j && j.code === 'BAD_KEY') {
      var k = new Error('The App Key is wrong. Ask the admin for the current key.');
      k.code = 'BAD_KEY';
      return k;
    }
    var e = new Error((j && j.error) || 'The sheet did not answer');
    e.code = 'BACKEND';
    return e;
  }

  function connectSheet(u, k) {
    conn.busy = true;
    conn.error = '';
    conn.note = '';
    conn.url = u;
    conn.key = k;
    renderConnect();
    /* The key is stored before the check so the request itself carries it. */
    cloud.cfg.url = u;
    cloud.cfg.key = k;
    cloud.cfg.keyError = false;
    cloudSave();
    /* ping answers without a key and says whether this Web App wants one at
       all, so an older Code.gs still connects. */
    return cloudAsk('ping').then(function (p) {
      if (!p) return { ok: true };
      if (p.code === 'BAD_KEY') throw sheetFailure(p);
      if (p.ok === false) throw sheetFailure(p);
      if (p.keyRequired !== true) return { ok: true };
      if (!k) throw new Error('Enter the App Key from your admin');
      /* verify is the test that means something: it answers ok only when the
         key and the sheet behind it are both good. */
      return cloudAsk('verify').then(function (j) {
        if (j && j.ok === true && j.keyOk !== false) return j;
        throw sheetFailure(j);
      });
    }).then(function () {
      cloud.cfg.connected = true;
      cloud.cfg.lastError = '';
      cloudSave();
      cloudStaleSync();
      return cloudSettings().then(function () { return cloudPullStudents().catch(function () { return 0; }); });
    }).then(function (n) {
      conn.busy = false;
      cloudFlush();
      if (db.me && meVerified()) { go({ name: 'home' }); toast('Connected \u00b7 ' + n + ' students', 'ok'); return n; }
      conn.note = 'Connected \u00b7 ' + n + ' students in the sheet. Sign in with your Doctor ID.';
      renderConnect();
      return n;
    }).catch(function (e) {
      conn.busy = false;
      var msg = (e && e.message) || 'Could not connect';
      if (e && e.code === 'BAD_KEY') {
        /* The one case that is about the key, and it stops here. */
        cloud.cfg.connected = false;
        cloud.cfg.keyError = true;
        cloudSave();
        conn.error = msg;
        renderConnect();
        throw e;
      }
      /* Anything else is the sheet, not the key: the phone keeps working on
         its own and the screen says exactly that. */
      cloud.cfg.connected = true;
      cloud.cfg.lastError = msg;
      cloudSave();
      cloudStaleSync();
      conn.note = 'The sheet is not answering right now. The app works on this phone, and check-ins go up when it answers.';
      renderConnect();
      return 0;
    });
  }

  /* The build carries the sheet link but never the key, so an empty key box on
     a fresh install is expected, not broken: one short line says where the key
     comes from. It stays out of the way once this phone has a key. */
  function keyNotInBuildLine() {
    if (sheetKeySeed()) return '';
    if (cloudKeyVal()) return '';
    return '<p class="cnote keynote">' + esc(ui(
      'The app does not carry the key. Type it once on this phone and it stays here.',
      '\u0627\u0644\u0645\u0641\u062a\u0627\u062d \u0645\u0634 \u062c\u0648\u0647 \u0627\u0644\u062a\u0637\u0628\u064a\u0642. \u0627\u0643\u062a\u0628\u0647 \u0645\u0631\u0629 \u0648\u0627\u062d\u062f\u0629 \u0639\u0644\u0649 \u0627\u0644\u062c\u0647\u0627\u0632 \u062f\u0647 \u0648\u0647\u064a\u0641\u0636\u0644 \u0645\u062d\u0641\u0648\u0638 \u0639\u0644\u064a\u0647.')) + '</p>';
  }

  function renderConnect() {
    /* The faculty's own Sheet link is in the build, so the doctor never types
       it: the field opens already filled and only the key is missing. */
    var url = conn.url != null ? conn.url
      : (cloudUrl() || sheetExec());
    var key = conn.key != null ? conn.key : cloudKeyVal();
    var back = isAdmin() ? 'settings' : (db.me ? 'home' : 'signin');
    app.innerHTML =
      '<main class="screen sheets settings connect">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="' + back + '" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Connection</h1><p>Web App link and App Key' +
            (appVersion() ? ' \u00b7 ' + esc(appVersion()) : '') + '</p></div>' +
        '</div>' +
        keyErrorCard() +
        '<div class="cfield"><label for="cUrl">WEB APP URL</label>' +
          '<input id="cUrl" type="url" inputmode="url" autocomplete="off" spellcheck="false" ' +
          'placeholder="https://script.google.com/macros/s/.../exec" value="' + esc(url) + '"></div>' +
        '<div class="cfield"><label for="cKey">APP KEY</label>' +
          '<input id="cKey" type="text" autocomplete="off" spellcheck="false" autocapitalize="characters" ' +
          'placeholder="32 characters from your admin" value="' + esc(key) + '"></div>' +
        keyNotInBuildLine() +
        (conn.error ? '<p class="serr">' + esc(conn.error) + '</p>' : '') +
        (conn.note ? '<p class="cnote">' + esc(conn.note) + '</p>' : '') +
        '<div class="cactions">' +
          '<button class="cbtn primary" id="cGo" type="button"' + (conn.busy ? ' disabled' : '') + '>' +
            (conn.busy ? 'Checking\u2026' : 'Connect') + '</button>' +
          (cloudOn() ? '<button class="cbtn ghost" id="cOff" type="button">Disconnect</button>' : '') +
        '</div>' +
        '<p class="cnote">The App Key is the password of this sheet. Without it the sheet refuses every request, so a Doctor ID alone is not enough. ' +
        'Ask the admin for it once per phone. Changing the key later locks out every phone until the new key is typed in.</p>' +
      '</main>';

    var urlEl = document.getElementById('cUrl');
    var keyEl = document.getElementById('cKey');
    var goBtn = document.getElementById('cGo');

    goBtn.addEventListener('click', function () {
      if (conn.busy) return;
      var u = String(urlEl.value || '').trim();
      var k = String(keyEl.value || '').trim();
      if (!u) { conn.error = 'Paste the Web App link first'; conn.url = u; conn.key = k; return renderConnect(); }
      if (!/^https?:\/\//i.test(u)) { conn.error = 'The link must start with https://'; conn.url = u; conn.key = k; return renderConnect(); }
      /* An empty key is not a sheet problem, so it never reaches the network:
         the screen says what is missing, and the wrong-key message stays for a
         key that was actually typed. */
      if (!k) {
        conn.error = ui('Enter the App Key first; your admin has it.',
          '\u0627\u0643\u062a\u0628 \u0645\u0641\u062a\u0627\u062d \u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0627\u0644\u0623\u0648\u0644\u060c \u0647\u062a\u0644\u0627\u0642\u064a\u0647 \u0639\u0646\u062f \u0627\u0644\u0623\u062f\u0645\u0646.');
        conn.url = u; conn.key = k;
        return renderConnect();
      }
      connectSheet(u, k).catch(function () { });
    });

    var offBtn = document.getElementById('cOff');
    if (offBtn) offBtn.addEventListener('click', function () {
      cloud.cfg.connected = false;
      cloud.cfg.lastError = '';
      cloud.cfg.keyError = false;
      cloudSave();
      renderConnect();
      toast('Disconnected. The app works on this device only.');
    });

    bindFixKey();
  }

  function loadAppKey() {
    if (keyState.loaded || keyState.loading || !cloudOn() || !isAdmin() || (db.me && db.me.legacy)) return;
    keyState.loading = true;
    cloudAsk('settings', 'id=' + encodeURIComponent(db.me.id)).then(function (j) {
      keyState.loading = false;
      if (j && j.ok && j.appKey) { keyState.value = String(j.appKey); keyState.loaded = true; }
      else keyState.error = (j && j.error) || 'Only an Admin can read the key';
      if (route.name === 'settings') renderSettings();
    }, function (e) {
      keyState.loading = false;
      keyState.error = (e && e.message) || 'Could not read the key';
      if (route.name === 'settings') renderSettings();
    });
  }

  function copyText(v) {
    return new Promise(function (resolve, reject) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(v).then(resolve, function () { fallback(); });
      } else fallback();
      function fallback() {
        try {
          var ta = document.createElement('textarea');
          ta.value = v;
          ta.setAttribute('readonly', '');
          ta.style.position = 'fixed';
          ta.style.opacity = '0';
          document.body.appendChild(ta);
          ta.select();
          var ok = document.execCommand('copy');
          document.body.removeChild(ta);
          ok ? resolve() : reject(new Error('Could not copy'));
        } catch (e) { reject(new Error('Could not copy')); }
      }
    });
  }

  function rotateAppKey() {
    if (keyState.busy) return;
    keyState.busy = true;
    var u = cloudUrl();
    var body = JSON.stringify({ action: 'rotatekey', id: (db.me && db.me.id) || '' });
    var join = u.indexOf('?') < 0 ? '?' : '&';
    cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=rotatekey&id=' + encodeURIComponent((db.me && db.me.id) || ''), { method: 'GET' }).then(looseJson);
      })
      .then(function (j) {
        keyState.busy = false;
        keyState.confirm = false;
        if (j && j.ok && j.appKey) {
          /* This phone keeps working: it saves the new key before anything else. */
          keyState.value = String(j.appKey);
          keyState.loaded = true;
          cloud.cfg.key = keyState.value;
          cloud.cfg.keyError = false;
          cloudSave();
          renderSettings();
          toast('New App key saved. Other phones need it now.', 'ok');
          return;
        }
        keyState.error = (j && j.error) || 'Could not change the key';
        renderSettings();
        toast(keyState.error, 'err');
      }, function (e) {
        keyState.busy = false;
        keyState.error = (e && e.message) || 'Could not reach the sheet';
        renderSettings();
        toast(keyState.error, 'err');
      });
  }

  function appKeyCard() {
    /* While the key on this phone is refused, the banner above is the one to
       act on; reading the old key here would only be noise. */
    if (!isAdmin() || !cloudOn() || cloud.cfg.keyError || (db.me && db.me.legacy)) return '';
    if (keyState.loaded && keyState.value) {
      return '<section class="cloudcard keycard">' +
        '<p class="cstat">App key</p>' +
        '<p class="cline">Every phone sends this key with every request. The sheet refuses anything without it.</p>' +
        '<code class="keyval" id="keyVal">' + esc(keyState.value) + '</code>' +
        '<div class="cactions">' +
          '<button class="cbtn ghost" id="keyCopy" type="button">Copy</button>' +
          '<button class="cbtn ghost' + (keyState.confirm ? ' danger-fill' : '') + '" id="keyRotate" type="button">' +
            (keyState.busy ? 'Replacing\u2026' : (keyState.confirm ? 'Tap again to replace it' : 'Regenerate')) + '</button>' +
        '</div>' +
        (keyState.confirm
          ? '<p class="cwarn">A new key refuses every other phone until the new key is typed in. This phone saves the new key first, so it keeps working.</p>'
          : '') +
        '</section>';
    }
    return '<section class="cloudcard keycard">' +
      '<p class="cstat">App key</p>' +
      '<p class="cline">' + esc(keyState.error || 'Reading the key\u2026') + '</p>' +
      '<div class="cactions"><button class="cbtn ghost" id="keyRetry" type="button">Try again</button></div>' +
      '</section>';
  }

  /* Messages: an Admin or a Supervisor writes to one doctor, and the doctor
     reads it in the app. The rows live in the Messages tab of the sheet. */
  var msgState = { busy: false, error: '', to: '' };
  /* Inbox is what a doctor reads; Sent is the Admin's own record of what he
     sent, one row per recipient, straight from the Messages tab. */
  var msgTab = 'inbox';
  var msgSent = { rows: null, error: '', loading: false };

  function messages() { return db.messages || []; }
  function unreadCount() {
    return messages().filter(function (m) { return !m.read; }).length;
  }
  /* Light / dark, next to the messages bell. A tap overrides the phone. */
  /* The button names the language it switches to in Latin capitals, the same on
     both sides: a lone Arabic letter at this size read as a currency sign. */
  function languageBtn() {
    var other = I18N.lang() === 'ar' ? 'en' : 'ar';
    return '<button class="langbtn" id="langToggle" type="button" data-noi18n aria-label="' +
      ui('Switch to Arabic', 'غيّر اللغة للإنجليزية') + '"><span lang="en" dir="ltr">' +
      (other === 'en' ? 'EN' : 'AR') + '</span></button>';
  }

  function changeLanguage(next, render, focusId, previousButton) {
    var restoreFocus = document.activeElement === previousButton;
    I18N.setLang(next);
    render();
    if (demoOn()) mountDemoBar();
    if (restoreFocus) document.getElementById(focusId).focus({ preventScroll: true });
  }

  /* Both icons sit in the button and the page's own theme decides which one is
     seen. Drawing one icon in JavaScript meant a cold start, with the theme
     already dark from the last visit, could paint the moon and leave it there:
     the header is built before the theme reaches the page. */
  function themeBtn() {
    return '<button class="themebtn" id="themeToggle" type="button" data-noi18n aria-label="' +
      esc(ui('Switch the theme', 'بدّل الوضع')) + '">' +
      '<span class="themebtn-icon themebtn-sun"><svg viewBox="2.6 2.6 18.8 18.8" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.41" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M5.4 18.6l1.6-1.6M17 7l1.6-1.6"/></g></svg></span>' +
      '<span class="themebtn-icon themebtn-moon"><svg viewBox="3.7 3.6 16.7 16.7" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z"/></g></svg></span>' +
      '</button>';
  }

  function msgBell() {
    if (!db.me) return '';
    var n = unreadCount();
    return '<button class="bell" data-nav="messages" type="button" aria-label="Messages' +
      (n ? ', ' + n + ' unread' : '') + '">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' +
      '<path d="M18.2 16.2V10.4a6.2 6.2 0 1 0-12.4 0v5.8L4.2 18.6h15.6Z"/><path d="M9.8 18.6a2.2 2.2 0 0 0 4.4 0"/></g></svg>' +
      (n ? '<span class="bellcount">' + n + '</span>' : '') + '</button>';
  }

  var msgPullAt = 0;
  function msgPullThrottled() {
    var now = Date.now();
    if (now - msgPullAt < 45000) return;
    msgPullAt = now;
    setTimeout(cloudPullMessages, 300);
  }

  function cloudPullMessages() {
    var u = cloudUrl();
    if (!u || !db.me) return Promise.resolve();
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u + join + 'action=messages&id=' + encodeURIComponent(db.me.id), { method: 'GET' })
      .then(looseJson).then(function (j) {
        if (!j || !j.ok || !Array.isArray(j.messages)) return;
        var before = unreadCount();
        db.messages = j.messages;
        lsSet(LS_MSG, db.messages);
        if (unreadCount() !== before && route.name === 'home') renderHome();
        if (route.name === 'messages') renderMessages();
      }).catch(function () { });
  }

  function cloudMarkRead(keys) {
    var u = cloudUrl();
    if (!u || !keys.length) return Promise.resolve();
    var payload = { action: 'read', actorId: (db.me && db.me.id) || '', doctorId: (db.me && db.me.id) || '', keys: keys };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=read&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  function cloudSendMessage(toId, text) {
    var u = cloudUrl();
    if (!u) return Promise.reject(new Error('No link saved'));
    var payload = { action: 'send', actorId: (db.me && db.me.id) || '', doctorId: toId, text: text };
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return cloudFetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(looseJson)
      .catch(function () {
        return cloudFetch(u + join + 'action=send&id=' + encodeURIComponent((db.me && db.me.id) || '') +
          '&data=' + encodeURIComponent(body), { method: 'GET' }).then(looseJson);
      });
  }

  function loadSent() {
    if (!cloudOn() || !db.me || msgSent.loading) return;
    msgSent.loading = true;
    msgSent.error = '';
    cloudAsk('sent', 'id=' + encodeURIComponent(db.me.id)).then(function (j) {
      msgSent.loading = false;
      if (j && j.ok) msgSent.rows = j.sent || [];
      else msgSent.error = (j && j.error) || 'Could not read the sent messages';
      if (route.name === 'messages') renderMessages();
    }, function (e) {
      msgSent.loading = false;
      msgSent.error = (e && e.message) || 'Could not reach the sheet';
      if (route.name === 'messages') renderMessages();
    });
  }

  function renderMessages() {
    if (!db.me) { go({ name: 'signin' }); return; }
    var sentView = canMessage() && msgTab === 'sent';
    if (sentView && !msgSent.rows && !msgSent.loading) loadSent();
    var sentRows = (msgSent.rows || []).map(function (m) {
      return '<li class="msgrow">' +
        '<div class="msghead"><b>' + datum(m.toName || m.to) + '</b>' +
        '<span dir="ltr">' + esc(fmtWhen(m.date)) + '</span></div>' +
        '<p class="msgtext" dir="auto">' + datum(m.text || '') + '</p>' +
        '<p class="msgstate ' + (m.read ? 'opened' : '') + '">' + (m.read ? 'Opened by the doctor' : 'Not opened yet') + '</p></li>';
    }).join('') ||
      '<li class="msgempty">' + (msgSent.loading ? 'Reading what you sent\u2026' : (msgSent.error || 'You have not sent any messages yet.')) + '</li>';
    var list = messages();
    var rows = list.map(function (m) {
      return '<li class="msgrow' + (m.read ? '' : ' unread') + '">' +
        '<div class="msghead"><b>' + (m.sender ? datum(m.sender) : I18N.t('Admin')) + '</b>' +
        '<span dir="ltr">' + esc(fmtWhen(m.date)) + '</span></div>' +
        '<p class="msgtext" dir="auto">' + datum(m.text || '') + '</p></li>';
    }).join('') ||
      '<li class="msgempty">No messages yet. An Admin or a Supervisor can send you one.</li>';

    app.innerHTML =
      '<main class="screen sheets messages">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Messages</h1><p>' + (sentView
            ? 'What you sent'
            : (unreadCount() ? unreadCount() + ' unread' : 'All read')) + '</p></div>' +
        '</div>' +
        (cloudOn() ? '' : '<div class="offbanner"><p class="offtitle">Not connected to Google Sheets</p>' +
          '<p class="offtext">Messages come from the sheet, so they need the connection.</p></div>') +
        (canMessage()
          ? '<div class="msgtabs">' +
              '<button class="msgtab' + (msgTab === 'inbox' ? ' on' : '') + '" data-msgtab="inbox" type="button">Inbox</button>' +
              '<button class="msgtab' + (msgTab === 'sent' ? ' on' : '') + '" data-msgtab="sent" type="button">Sent</button>' +
            '</div>'
          : '') +
        (canMessage() ? '<button class="msgnew" data-nav="compose" type="button">New message</button>' : '') +
        '<ul class="msglist">' + (sentView ? sentRows : rows) + '</ul>' +
      '</main>';

    [].slice.call(app.querySelectorAll('[data-msgtab]')).forEach(function (b) {
      b.addEventListener('click', function () {
        msgTab = b.getAttribute('data-msgtab');
        renderMessages();
      });
    });

    if (sentView) return;
    var keys = list.filter(function (m) { return !m.read; }).map(function (m) { return m.key; }).filter(Boolean);
    if (keys.length) {
      db.messages.forEach(function (m) { m.read = true; });
      lsSet(LS_MSG, db.messages);
      cloudMarkRead(keys);
    }
  }

  function renderCompose() {
    if (!db.me) { go({ name: 'signin' }); return; }
    if (!canMessage()) { toast('Only an Admin or a Supervisor can send a message', 'err'); return renderMessages(); }
    var docs = (team.list || []).filter(function (d) { return d && d.id !== (db.me && db.me.id) && d.status !== 'Frozen'; });
    /* Never offer "All doctors" while the list is still unknown: an empty
       picker must not turn into a message to everyone by accident. */
    var ready = team.loaded || docs.length > 0;
    if (!ready) { loadTeam(); }
    var opts = '<option value="all">All doctors</option>' + docs.map(function (d) {
      return '<option value="' + esc(d.id) + '"' + (msgState.to === d.id ? ' selected' : '') + '>' +
        esc(d.name || d.id) + ' \u00b7 ' + esc(d.id) + '</option>';
    }).join('');
    app.innerHTML =
      '<main class="screen sheets settings compose">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="messages" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>New message</h1><p>One doctor, or every doctor</p></div>' +
        '</div>' +
        '<section class="cloudcard">' +
          (ready ? '<p class="cstat">To</p>' +
            '<select id="msgTo" class="msgselect">' + opts + '</select>' +
            '<p class="cstat" style="margin-top:calc(18 * var(--k))">Message</p>' +
            '<textarea id="msgText" class="msginput" rows="5" placeholder="Write the message"></textarea>' +
            (msgState.error ? '<p class="cwarn">' + esc(msgState.error) + '</p>' : '') +
            '<div class="cactions"><button class="cbtn primary" id="msgSend" type="button">' +
              (msgState.busy ? 'Sending\u2026' : 'Send') + '</button></div>'
            : '<p class="cstat">To</p><p class="cline">Reading the team\u2026</p>' +
              (team.error ? '<p class="cwarn">' + esc(team.error) + '</p>' : '')) +
        '</section>' +
      '</main>';
    var sel = document.getElementById('msgTo');
    if (sel) sel.addEventListener('change', function () { msgState.to = sel.value; });
    var btn = document.getElementById('msgSend');
    if (btn) btn.addEventListener('click', function () {
      if (msgState.busy) return;
      var ta = document.getElementById('msgText');
      var text = (ta && ta.value || '').trim();
      if (!text) { msgState.error = 'Write the message first'; renderCompose(); return; }
      msgState.busy = true;
      msgState.to = sel ? sel.value : 'all';
      msgState.error = '';
      cloudSendMessage(msgState.to, text).then(function (j) {
        msgState.busy = false;
        if (j && j.ok) {
          toast('Message sent', 'ok');
          go({ name: 'messages' });
          cloudPullMessages();
          return;
        }
        msgState.error = (j && j.error) || 'Could not send the message';
        renderCompose();
      }, function (e) {
        msgState.busy = false;
        msgState.error = (e && e.message) || 'Could not reach the sheet';
        renderCompose();
      });
    });
  }

  /* The degree picker rides over the screen instead of opening inside the row,
     so the team list keeps its height while a degree is chosen. */
  function degreeSheet() {
    if (!team.editDegree) return '';
    var list = (team.list || []).concat(team.doctors || []);
    var who = '';
    var cur = '';
    for (var i = 0; i < list.length; i++) {
      if (list[i] && list[i].id === team.editDegree) { who = list[i].name || list[i].id; cur = list[i].title || ''; break; }
    }
    return '<div class="sheetwrap" role="dialog" aria-modal="true" aria-label="Degree">' +
      '<div class="sheetbg" data-degcancel="1"></div>' +
      '<div class="sheetbox">' +
        '<h2>Degree</h2>' +
        '<p class="sheetsub">' + esc(who || team.editDegree) + '</p>' +
        TITLE_LIST.map(function (t) {
          return '<button class="sheetopt' + (cur === t ? ' on' : '') + '" data-settitle="' + esc(team.editDegree) +
            '" data-title="' + esc(t) + '" type="button"><span>' + esc(t) + '</span>' +
            (cur === t ? '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.4 4.4L19 6.6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>' : '') +
            '</button>';
        }).join('') +
        '<button class="sheetcancel" data-degcancel="1" type="button">Cancel</button>' +
      '</div></div>';
  }

  /* Disconnecting costs the doctor the App Key, so it asks first. */
  var offAsk = false;

  function renderSettings() {
    if (!db.me) { go({ name: 'signin' }); return; }
    var on = cloudOn();
    var bad = !!(on && cloud.cfg.lastError);
    var q = queueCount();
    var status = !on ? 'Not connected' : (bad ? 'Connected \u00b7 not syncing' : 'Connected');
    var cls = !on ? 'off' : (bad ? 'bad' : '');
    var lines;
    if (on) {
      lines = '<p class="cline">' + db.students.length + ' students on this device</p>' +
        (cloud.cfg.lastSync ? '<p class="cline">Last sync ' + esc(fmtWhen(cloud.cfg.lastSync)) + '</p>' : '') +
        (bad ? '<p class="cline">' + esc(cloud.cfg.lastError) + '</p>' : '');
    } else {
      lines = '';
    }

    app.innerHTML =
      '<main class="screen sheets settings">' +
        '<div class="topbar">' +
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Settings</h1><p>Doctor and Google Sheets</p></div>' +
        '</div>' +
        doctorCard(switchConfirm) +
        '<section class="cloudcard"><p class="cstat">Language</p>' +
          '<p class="cline">' + esc(ui('Switch here, or use EN / ع on Home. Names and lecture titles stay the same.', 'غيّر اللغة من هنا أو من زر EN / ع في الرئيسية. أسماء الطلاب وعناوين المحاضرات بتفضل زي ما هي.')) + '</p>' +
          '<div class="cactions">' +
            '<button class="cbtn ' + (I18N.lang() === 'ar' ? 'primary' : 'ghost') + '" id="langAr" type="button" lang="ar" aria-pressed="' + (I18N.lang() === 'ar') + '">\u0627\u0644\u0639\u0631\u0628\u064a\u0629</button>' +
            '<button class="cbtn ' + (I18N.lang() === 'en' ? 'primary' : 'ghost') + '" id="langEn" type="button" lang="en" aria-pressed="' + (I18N.lang() === 'en') + '">English</button>' +
          '</div></section>' +
        '<section class="cloudcard"><p class="cstat">Dark mode</p>' +
          '<p class="cline">' + esc(ui('Follow the phone, or pick Light or Dark. The choice stays on this device.', 'حسب الموبايل، أو اختار فاتح أو ليلي. الاختيار بيتحفظ على الجهاز ده.')) + '</p>' +
          '<div class="cactions">' +
            '<button class="cbtn ' + (I18N.theme() === 'auto' ? 'primary' : 'ghost') + '" id="themeAuto" type="button">Follow the phone</button>' +
            '<button class="cbtn ' + (I18N.theme() === 'light' ? 'primary' : 'ghost') + '" id="themeLight" type="button">Light</button>' +
            '<button class="cbtn ' + (I18N.theme() === 'dark' ? 'primary' : 'ghost') + '" id="themeDark" type="button">Dark</button>' +
          '</div></section>' +
        (isAdmin() ? requireCard() : '') +
        (isAdmin() ? teamCard() : '') +
        (isAdmin() ? '<ul class="setlist">' +
          '<li><a class="rowcard" data-nav="cancels" href="#"><span class="chip">' + ICON_NOENTRY + '</span>' +
            '<div class="txt"><h2>' + esc(ui('Cancellation requests', 'طلبات الإلغاء')) +
              (cancelPendingList().length ? ' <span class="badge">' + cancelPendingList().length + '</span>' : '') +
            '</h2><p>' + esc(ui('A doctor asks for a lecture to be cancelled, and you approve or reject.',
              'الدكتور بيطلب إلغاء محاضرة، وإنت توافق أو ترفض.')) +
            '</p></div>' + ICON_CHEV + '</a></li>' +
          '<li><a class="rowcard" data-nav="now" href="#"><span class="chip">' + ICON_NOW + '</span>' +
            '<div class="txt"><h2>' + esc(ui('Live lectures now', 'محاضرات شغالة دلوقتي')) + '</h2><p>' +
              esc(ui('Every doctor with a lecture running right now, and the last check-in from each.',
                'محاضرات كل الدكاترة الشغالة دلوقتي، وآخر تسجيل من كل دكتور.')) +
            '</p></div>' + ICON_CHEV + '</a></li></ul>' : '') +
        '<section class="cloudcard"><p class="cstat ' + cls + '">' + esc(status) + '</p>' + lines +
          (on ? '<p class="cline">' + esc(hostOf(cloudUrl())) + '</p><p class="cline">Disconnecting keeps lectures on this device. To reconnect to a protected sheet, use its App Key.</p>' : '') +
          /* The buttons change what this phone does with the sheet, so they are
             the Admin's. Everyone else reads the state and nothing more. */
          (canConnect()
            ? '<div class="cactions">' +
              '<button class="cbtn primary" id="cloudGo" type="button">' + (on ? 'Connection settings' : 'Connect Google Sheets') + '</button>' +
              (on ? '<button class="cbtn ghost" id="cloudSync" type="button">Sync students now</button>' : '') +
              (q ? '<button class="cbtn ghost" id="cloudSend" type="button">Send ' + q + ' waiting check-in' + (q === 1 ? '' : 's') + '</button>' : '') +
              (on ? (offAsk
                ? '<button class="cbtn danger" id="cloudOffYes" type="button">Yes, disconnect</button>' +
                  '<button class="cbtn ghost" id="cloudOffNo" type="button">Cancel</button>'
                : '<button class="cbtn ghost" id="cloudOff" type="button">Disconnect</button>') : '') +
              '</div>'
            : '<p class="cline">' + esc(ui('Only an Admin can change the connection or send what is waiting.',
                'تغيير الاتصال وإرسال اللي مستني، للأدمن بس.')) + '</p>') +
          (offAsk ? '<p class="cwarn">Disconnecting stops this phone from sending attendance to the sheet. ' +
            'If the sheet requires a key, reconnect with the App Key from your admin. Your lectures and students stay on the phone.</p>' : '') +
        '</section>' +
        (isAdmin() ? keyErrorCard() + appKeyCard() : '') +
        (isAdmin() && on ? '<section class="cloudcard"><p class="cstat">Students</p><p class="cline">' + db.students.length +
          ' students on this device \u00b7 search and delete</p>' +
          '<div class="cactions"><button class="cbtn ghost" id="stuManage" type="button">Manage students</button>' +
          (db.students.length ? '<button class="cbtn danger" id="stuDelAll" type="button">Delete all students</button>' : '') +
          '</div></section>' : '') +
        (isAdmin() ? '<section class="cloudcard"><p class="cstat">Groups</p>' +
          '<p class="cline">Set a doctor’s groups. Attendance counts use the lecture’s roster, not this setting.</p>' +
          '<div class="cactions"><button class="cbtn ghost" id="groupsGo" type="button">Set the groups</button></div></section>' : '') +
        '<p class="cnote">Attendance sheets show each lecture. Open one to see who attended or to export a copy.</p>' +
        '<p class="cnote">Each check-in writes one row to the sheet: <b>lecture, date, doctor and Doctor ID, student ID, name, status</b> and the time. ' +
        'Without a connection the app keeps working on the device and sends what is waiting when the link answers again. ' +
        'The sheet keeps one row per student per lecture, so a retry never doubles a record.</p>' +
        (canReport() ? '<ul class="setlist">' +
          '<li><a class="rowcard" data-nav="admin" href="#"><span class="chip">' + ICON_UP + '</span>' +
            '<div class="txt"><h2>Merge sheets</h2><p>Import the files other doctors send you</p></div>' + ICON_CHEV + '</a></li></ul>' : '') +
        '<ul class="setlist">' +
          '<li><a class="rowcard" data-nav="rosters" href="#"><span class="chip">' + ICON_DOC + '</span>' +
            '<div class="txt"><h2>Rosters</h2><p>A lecture uses its saved roster. With no roster, it uses the student list on this device.</p></div>' + ICON_CHEV + '</a></li>' +
          /* The day report reads the whole sheet for a day. A doctor's own day
             is his lecture list, so the row is not offered to him. */
          (canReport() ? '<li><a class="rowcard" data-nav="day" href="#"><span class="chip">' + ICON_DOC + '</span>' +
            '<div class="txt"><h2>' + esc(ui('Reports by day', 'الكشوف باليوم')) + '</h2>' +
            '<p>' + esc(ui('Every lecture on a day, and how each one stands', 'محاضرات اليوم وحالة كل واحدة')) + '</p></div></a></li>' : '') +
          '<li><a class="rowcard" data-nav="report" href="#"><span class="chip">' + ICON_DOC + '</span>' +
            '<div class="txt"><h2>Term report</h2><p>Compare recorded attendance by roster on this device. Cancelled and unrecorded lectures are listed separately. There is no date filter.</p></div>' + ICON_CHEV + '</a></li>' +
          '<li><a class="rowcard" data-nav="accredit" href="#"><span class="chip">' + ICON_DOC + '</span>' +
            '<div class="txt"><h2>' + esc(ui('Accreditation report', 'تقرير الاعتماد')) + '</h2><p>' +
              esc(ui('Attendance by course and level, with the denominators, for a reviewer. Print or save as PDF.',
                'الحضور حسب الكورس والفرقة، بالأرقام اللي اتحسبت منها، للمراجع. اطبعها أو احفظها PDF.')) +
            '</p></div>' + ICON_CHEV + '</a></li>' +
          '<li><a class="rowcard" data-nav="packs" href="#"><span class="chip">' + ICON_DOC + '</span>' +
            '<div class="txt"><h2>' + esc(ui('Reports', 'التقارير')) + '</h2><p>' +
              esc(ui('Audit trail, every session, coverage, students near the limit, sections, and the end-of-term pack. Print or save as PDF.',
                'سجل التغييرات، وكل محاضرة، والتغطية، والأقرب للحد، والسكاشن، وملف آخر الترم. اطبعها أو احفظها PDF.')) +
            '</p></div>' + ICON_CHEV + '</a></li>' +
          (CAN_SWITCH
            ? '<li><a class="rowcard" data-nav="identity" href="#"><span class="chip">' + ICON_DOC + '</span>' +
              '<div class="txt"><h2>Institutions</h2><p>' + datum(facultyName() + (universityName() ? ' \u00b7 ' + universityName() : '')) + ui(' · view profiles',' · عرض الجهات') + '</p></div>' + ICON_CHEV + '</a></li>'
            : '') + '</ul>' +
        downloadCard() +
        '<p class="cnote">' + esc(PRODUCT.name || 'SigmaTrack') +
          (appVersion() ? ' ' + esc(appVersion()) : '') + '</p>' +
        degreeSheet() +
        departmentSheet() +
      '</main>';

    var langAr = document.getElementById('langAr');
    if (langAr) langAr.addEventListener('click', function () { changeLanguage('ar', renderSettings, 'langAr', langAr); });
    var langEn = document.getElementById('langEn');
    if (langEn) langEn.addEventListener('click', function () { changeLanguage('en', renderSettings, 'langEn', langEn); });
    ['themeAuto:auto', 'themeLight:light', 'themeDark:dark'].forEach(function (pair) {
      var id = 'theme' + pair.split(':')[1].charAt(0).toUpperCase() + pair.split(':')[1].slice(1);
      var b = document.getElementById(id);
      if (b) b.addEventListener('click', function () { I18N.setTheme(pair.split(':')[1]); renderSettings(); });
    });

    var goCloud = document.getElementById('cloudGo');
    if (goCloud) goCloud.addEventListener('click', function () {
      conn.error = '';
      conn.note = '';
      conn.url = null;
      conn.key = null;
      go({ name: 'connect' });
    });
    bindFixKey();

    var keyCopy = document.getElementById('keyCopy');
    if (keyCopy) keyCopy.addEventListener('click', function () {
      copyText(keyState.value).then(function () { toast('App key copied', 'ok'); },
        function () { toast('Could not copy. Read it above and type it.', 'err'); });
    });

    var keyRotate = document.getElementById('keyRotate');
    if (keyRotate) keyRotate.addEventListener('click', function () {
      if (keyState.busy) return;
      if (!keyState.confirm) { keyState.confirm = true; renderSettings(); return; }
      rotateAppKey();
    });

    var keyRetry = document.getElementById('keyRetry');
    if (keyRetry) keyRetry.addEventListener('click', function () {
      keyState.error = '';
      keyState.loaded = false;
      renderSettings();
      loadAppKey();
    });

    var syncBtn = document.getElementById('cloudSync');
    if (syncBtn) syncBtn.addEventListener('click', function () {
      syncBtn.disabled = true;
      cloudPullStudents().then(function (n) {
        /* Nothing came back: either the tab is empty, or every row is a student
           this device was told to delete. Saying "the sheet has no students"
           for the second case would be a lie, so name it. */
        var hidden = n ? 0 : deletedIds().length;
        toast(n ? n + ' students from the sheet'
          : (hidden ? 'The sheet\u2019s students are all marked deleted on this device' : 'The sheet has no students'),
          n ? 'ok' : 'err');
        cloudFlush();
        renderSettings();
      }).catch(function (e) {
        cloud.cfg.lastError = (e && e.message) || 'Could not reach the sheet';
        cloudSave();
        cloudStaleSync();
        syncBtn.disabled = false;
        toast('Sync failed: ' + cloud.cfg.lastError, 'err');
        renderSettings();
      });
    });

    var sendBtn = document.getElementById('cloudSend');
    if (sendBtn) sendBtn.addEventListener('click', function () {
      cloud.retryDelay = 0;
      cloudFlush();
      toast('Sending\u2026');
      setTimeout(function () { if (route.name === 'settings') renderSettings(); }, 2500);
    });

    var offBtn = document.getElementById('cloudOff');
    if (offBtn) offBtn.addEventListener('click', function () {
      offAsk = true;
      renderSettings();
    });
    var offNo = document.getElementById('cloudOffNo');
    if (offNo) offNo.addEventListener('click', function () {
      offAsk = false;
      renderSettings();
    });
    var offYes = document.getElementById('cloudOffYes');
    if (offYes) offYes.addEventListener('click', function () {
      offAsk = false;
      cloud.cfg.connected = false;
      cloud.cfg.lastError = '';
      cloudSave();
      renderSettings();
      toast('Disconnected. The app works on this device only.');
    });

    [].slice.call(app.querySelectorAll('[data-degree]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-degree');
        team.editDegree = team.editDegree === id ? '' : id;
        renderSettings();
      });
    });
    [].slice.call(app.querySelectorAll('[data-dept]')).forEach(function (b) {
      b.addEventListener('click', function () {
        team.editDept = b.getAttribute('data-dept');
        renderSettings();
      });
    });
    [].slice.call(app.querySelectorAll('[data-setdept]')).forEach(function (b) {
      b.addEventListener('click', function () {
        setDepartment(b.getAttribute('data-setdept'), b.getAttribute('data-deptvalue'));
      });
    });
    [].slice.call(app.querySelectorAll('[data-deptcancel]')).forEach(function (b) {
      b.addEventListener('click', function () { team.editDept = ''; renderSettings(); });
    });
    var deptSave = document.getElementById('deptSave');
    if (deptSave) deptSave.addEventListener('click', function () {
      var inp = document.getElementById('deptIn');
      setDepartment(team.editDept, inp ? String(inp.value || '').trim() : '');
    });
    [].slice.call(app.querySelectorAll('[data-settitle]')).forEach(function (b) {
      b.addEventListener('click', function () {
        setTitle(b.getAttribute('data-settitle'), b.getAttribute('data-title'));
      });
    });
    [].slice.call(app.querySelectorAll('[data-degcancel]')).forEach(function (b) {
      b.addEventListener('click', function () { team.editDegree = ''; renderSettings(); });
    });
    [].slice.call(app.querySelectorAll('[data-status]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-status');
        var nowFrozen = b.getAttribute('data-frozen') === '1';
        if (nowFrozen) { setStatus(id, false); return; }
        if (!window.confirm(I18N.t('Freeze ' + id + '?\n\nTheir check-ins stop reaching the sheet. They can still record on the phone, and the app tells them the account is frozen. Nothing already in the sheet changes.'))) return;
        setStatus(id, true);
      });
    });

    var teamToggle = document.getElementById('teamToggle');
    if (teamToggle) teamToggle.addEventListener('click', function () {
      teamOpen = !teamOpen;
      renderSettings();
    });

    var retry = document.getElementById('teamRetry');
    if (retry) retry.addEventListener('click', function () { team.loaded = false; team.error = ''; renderSettings(); loadTeam(); });

    [].forEach.call(app.querySelectorAll('[data-edit]'), function (b) {
      b.addEventListener('click', function () {
        team.edit = b.getAttribute('data-edit');
        renderSettings();
      });
    });
    [].forEach.call(app.querySelectorAll('[data-live]'), function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-live');
        var on = b.getAttribute('data-liveon') === '1';
        setLive(id, !on);
      });
    });
    [].forEach.call(app.querySelectorAll('[data-set]'), function (b) {
      b.addEventListener('click', function () {
        changeRole(b.getAttribute('data-set'), b.getAttribute('data-role'));
      });
    });
    [].forEach.call(app.querySelectorAll('[data-cancel]'), function (b) {
      b.addEventListener('click', function () { team.edit = ''; renderSettings(); });
    });

    var reqBtn = document.getElementById('setReq');
    if (reqBtn) reqBtn.addEventListener('click', function () {
      if (!cloudOn()) return toast('Connect Google Sheets to change this', 'err');
      var next = !requireId();
      reqBtn.disabled = true;
      cloudSetRequire(next).then(function (j) {
        var v = j && j.settings ? j.settings.requireDoctorId : next;
        appSet.requireDoctorId = (typeof v === 'boolean') ? v : next;
        appSetSave();
        renderSettings();
        toast(appSet.requireDoctorId ? 'Doctor ID is now required' : 'Manual entry is allowed', 'ok');
        /* A name typed by hand is not a Doctor ID: with the switch on, that
           device goes back to the door. */
        if (appSet.requireDoctorId && db.me && !meVerified()) {
          signin.note = 'A Doctor ID is now required on this sheet. Sign in with yours.';
          go({ name: 'signin' });
        }
      }).catch(function (e) {
        renderSettings();
        toast('Could not change it: ' + ((e && e.message) || e), 'err');
      });
    });

    var swBtn = document.getElementById('switchDoctor');
    if (swBtn) swBtn.addEventListener('click', function () { switchConfirm = true; renderSettings(); });
    var swYes = document.getElementById('switchYes');
    if (swYes) swYes.addEventListener('click', function () {
      meClear();
      switchConfirm = false;
      go({ name: 'signin' });
    });
    var swNo = document.getElementById('switchNo');
    if (swNo) swNo.addEventListener('click', function () { switchConfirm = false; renderSettings(); });

    var dlBtn = document.getElementById('downloadAll');
    if (dlBtn) dlBtn.addEventListener('click', downloadEverything);

    var groupsGo = document.getElementById('groupsGo');
    if (groupsGo) groupsGo.addEventListener('click', function () {
      if (!team.loaded) loadTeam();
      go({ name: 'groups' });
    });

    var stuManage = document.getElementById('stuManage');
    if (stuManage) stuManage.addEventListener('click', function () { studentsQuery = ''; go({ name: 'students' }); });
    var stuDelAll = document.getElementById('stuDelAll');
    if (stuDelAll) stuDelAll.addEventListener('click', function () { go({ name: 'delall' }); });
    if (!team.error) loadTeam();
    loadAppKey();
  }

  /* ---------------- doctor sign-in screen ----------------
     One field: the Doctor ID. The sheet answers with the name, and the device
     keeps the pair. A wrong ID says so; no sheet, an empty Doctors tab or an
     older Web App falls through to a typed name that is marked as not
     verified, so the app is never locked out. */

  /* ---------------- trial data ----------------
     Twelve invented students, one lecture running now and one that ended
     yesterday, with a handful of check-ins. Nothing here is a real name, a real
     ID, or a real record, and nothing is ever sent anywhere: the trial profile
     has no sheet address and no key, so every call the app would make is simply
     not made. */
  function demoSeed() {
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var now = new Date();
    var today = now.getFullYear() + '-' + pad(now.getMonth() + 1) + '-' + pad(now.getDate());
    var was = new Date(now.getTime() - 86400000);
    var yesterday = was.getFullYear() + '-' + pad(was.getMonth() + 1) + '-' + pad(was.getDate());
    var clock = pad(now.getHours()) + ':' + pad(now.getMinutes());
    var NAMES = ['\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 1', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 2',
      '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 3', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 4',
      '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 5', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 6',
      '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 7', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 8',
      '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 9', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 10',
      '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 11', '\u0637\u0627\u0644\u0628 \u062a\u062c\u0631\u064a\u0628\u064a 12'];
    var students = NAMES.map(function (n, i) {
      return { Title: n, field_1: 'D' + pad(i + 1), level: i < 6 ? '1' : '2',
        dept: '', course: '', active: true };
    });
    var ids = students.map(function (st) { return st.field_1; });
    var sessions = [
      { Id: 'DEMO-1', field_1: ui('Demo lecture', '\u0645\u062d\u0627\u0636\u0631\u0629 \u062a\u062c\u0631\u064a\u0628\u064a\u0629'),
        field_2: today, field_3: clock, field_4: '', type: 'lecture', day: 1,
        DoctorName: ui('Demo doctor', '\u062f. \u062a\u062c\u0631\u064a\u0628\u0629'), DoctorId: 'DEMO', expected: ids },
      { Id: 'DEMO-0', field_1: ui('Demo lecture (yesterday)', '\u0645\u062d\u0627\u0636\u0631\u0629 \u062a\u062c\u0631\u064a\u0628\u064a\u0629 (\u0623\u0645\u0633)'),
        field_2: yesterday, field_3: '10:00', field_4: '11:30', type: 'lecture', day: 1,
        DoctorName: ui('Demo doctor', '\u062f. \u062a\u062c\u0631\u064a\u0628\u0629'), DoctorId: 'DEMO', expected: ids }
    ];
    var mk = function (sid, date, from, to, at) {
      var out = [];
      for (var i = from; i < to; i++) {
        out.push({ SessionStudentKey: sid + '_' + ids[i], field_1: ids[i], field_2: NAMES[i],
          field_3: at, Date: date });
      }
      return out;
    };
    var attendance = mk('DEMO-1', today, 0, 7, clock).concat(mk('DEMO-0', yesterday, 0, 10, '10:05'));
    return { sessions: sessions, students: students, attendance: attendance, rosters: [] };
  }

  function startDemo() {
    try {
      var data = demoSeed();
      localStorage.setItem(DEMO_FLAG, '1');
      localStorage.setItem(DEMO_BACK, String(localStorage.getItem('att.profile') || ''));
      localStorage.setItem('att.db.v1.' + DEMO_ID, JSON.stringify(data));
      localStorage.setItem('att.me.v1.' + DEMO_ID, JSON.stringify({
        id: 'DEMO', name: ui('Demo doctor', '\u062f. \u062a\u062c\u0631\u064a\u0628\u0629'),
        verified: true, role: 'Admin', admin: true, anyAdmin: true,
        status: 'Active', at: Date.now(), demo: true
      }));
      localStorage.setItem('att.cloud.v1.' + DEMO_ID, JSON.stringify({
        url: '', key: '', connected: false, lastSync: 0, lastError: '', keyError: false, students: 0
      }));
      localStorage.setItem('att.profile', DEMO_ID);
    } catch (e) {
      toast(ui('The browser refused to store the trial', '\u0627\u0644\u0645\u062a\u0635\u0641\u062d \u0631\u0641\u0636 \u064a\u062d\u0641\u0637 \u0627\u0644\u062a\u062c\u0631\u0628\u0629'), 'err');
      return;
    }
    location.reload();
  }

  function exitDemo() {
    try {
      ['att.db.v1.', 'att.me.v1.', 'att.cloud.v1.', 'att.settings.v1.', 'att.queue.v1.',
        'att.audit.v1.', 'att.imports.v1.', 'att.rosters.v1.', 'att.messages.v1.',
        'att.groups.v1.', 'att.cancelled.v1.', 'att.lastroster.v1.', 'att.doctor.'].forEach(function (pre) {
        localStorage.removeItem(pre + DEMO_ID);
      });
      var back = String(localStorage.getItem(DEMO_BACK) || '');
      if (back && back !== DEMO_ID) localStorage.setItem('att.profile', back);
      else localStorage.removeItem('att.profile');
      localStorage.removeItem(DEMO_FLAG);
      localStorage.removeItem(DEMO_BACK);
    } catch (e) { }
    location.reload();
  }

  /* The trial says so on every screen it is in, and carries the way out. */
  function mountDemoBar() {
    /* It is built once at boot, so a language change would leave it in the old
       one: it is taken down and built again instead. */
    var old = document.getElementById('demoBar');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var bar = document.createElement('div');
    bar.className = 'demobar';
    bar.id = 'demoBar';
    bar.setAttribute('role', 'status');
    bar.innerHTML = '<span class="demobar-text">' +
      '<b>' + esc(ui('Trial mode', '\u0648\u0636\u0639 \u062a\u062c\u0631\u0628\u0629')) + '</b>' +
      '<span>' + esc(ui('Sample data on this device only.',
        '\u0628\u064a\u0627\u0646\u0627\u062a \u0648\u0647\u0645\u064a\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u062f\u0647 \u0628\u0633.')) + '</span></span>' +
      '<button class="demobar-exit" id="demoExit" type="button">' +
      esc(ui('Leave the trial', '\u062e\u0631\u0648\u062c \u0645\u0646 \u0627\u0644\u062a\u062c\u0631\u0628\u0629')) + '</button>';
    document.body.appendChild(bar);
    document.body.classList.add('has-demo');
    var b = document.getElementById('demoExit');
    if (b) b.addEventListener('click', exitDemo);
  }

  function renderSignIn() {
    if (requireId() && signin.view !== 'name') signin.view = 'id';
    var idView = signin.view === 'id';
    var note = signin.note || (!cloudOn()
      ? 'Google Sheets is not connected on this device, so a Doctor ID cannot be checked here.'
      : '');
    var required = requireId();
    var body = idView
      ? '<label for="dId">DOCTOR ID</label>' +
        '<div class="srow">' +
          '<input id="dId" type="text" autocomplete="off" spellcheck="false" placeholder="Your Doctor ID" value="' + esc(signin.id || '') + '">' +
          '<button class="sscan" id="dScan" type="button" aria-label="Scan my ID">' + ICON_SCAN + '</button>' +
        '</div>' +
        (signin.error ? '<p class="serr">' + esc(signin.error) + '</p>' : '') +
        '<button class="sgo" id="dGo" type="button"' + (signin.busy ? ' disabled' : '') + '>' +
          (signin.busy ? 'Checking\u2026' : 'Sign in') + '</button>' +
        (required ? '' : '<button class="slink" id="dManual" type="button">Enter my name manually</button>')
      : '<label for="dName">YOUR NAME</label>' +
        '<input id="dName" type="text" autocomplete="off" placeholder="e.g. Dr. Mona Hassan" value="' + esc(signin.name || '') + '">' +
        (signin.error ? '<p class="serr">' + esc(signin.error) + '</p>' : '') +
        '<button class="sgo" id="dNameGo" type="button">Continue</button>' +
        '<button class="slink" id="dBack" type="button">Back to Doctor ID</button>';

    app.innerHTML =
      '<main class="screen signin">' +
        '<div class="sbrand">' + uniMarkup('slogo') + '</div>' +
        signInProduct() +
        '<div class="smain">' +
          '<div class="sroles">' +
            '<span class="srole is-on" aria-current="page">' +
              esc(ui('SigmaSpot \u2014 doctor', '\u0633\u064a\u062c\u0645\u0627 \u0633\u0628\u0648\u062a \u2014 \u062f\u0643\u062a\u0648\u0631')) + '</span>' +
            '<a class="srole" href="student/">' +
              esc(ui('SigmaSpot \u2014 student', '\u0633\u064a\u062c\u0645\u0627 \u0633\u0628\u0648\u062a \u2014 \u0637\u0627\u0644\u0628')) + '</a>' +
          '</div>' +
          '<h1>' + (idView ? 'Doctor sign-in' : 'Your name') + '</h1>' +
          '<p class="ssub">' + (idView
            ? 'Type the Doctor ID from the Doctors tab of your sheet, or scan the code on your card.'
            : 'No Doctor ID was used, so this device is marked as not verified.') + '</p>' +
          '<div class="scard">' + body + '</div>' +
          (note ? '<p class="snote">' + esc(note) + '</p>' : '') +
          '<button class="sconnect" id="dConnect" type="button">' +
            (cloudOn() ? 'Connection' : 'Connect Google Sheets') + '</button>' +
          (PROFILE.demo || demoOn() ? '' :
            '<button class="sdemo" id="dDemo" type="button">' +
            esc(ui('Try it with sample data', '\u062c\u0631\u0651\u0628 \u0627\u0644\u062a\u0637\u0628\u064a\u0642 \u0628\u0628\u064a\u0627\u0646\u0627\u062a \u0648\u0647\u0645\u064a\u0629')) +
            '</button>' +
            '<p class="sdemonote">' + esc(ui('No sheet and no key: twelve invented students and a demo lecture on this device only.',
              '\u0645\u0641\u064a\u0634 \u0634\u064a\u062a \u0648\u0645\u0641\u064a\u0634 \u0645\u0641\u062a\u0627\u062d: 12 \u0637\u0627\u0644\u0628 \u0648\u0645\u062d\u0627\u0636\u0631\u0629 \u062a\u062c\u0631\u064a\u0628\u064a\u0629 \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u062f\u0647 \u0628\u0633.')) + '</p>') +
          keyErrorCard() +
        '</div>' +
      '</main>';

    var demoBtn = document.getElementById('dDemo');
    if (demoBtn) demoBtn.addEventListener('click', startDemo);
    var connectBtn = document.getElementById('dConnect');
    if (connectBtn) connectBtn.addEventListener('click', function () {
      conn.error = '';
      conn.note = '';
      conn.url = null;
      conn.key = null;
      go({ name: 'connect' });
    });
    bindFixKey();

    if (signin.view === 'name') {
      var nameEl = document.getElementById('dName');
      var nameGo = document.getElementById('dNameGo');
      nameGo.addEventListener('click', function () {
        var name = String(nameEl.value || '').trim();
        if (!name) { signin.error = 'Enter your name'; return renderSignIn(); }
        meSet({ id: '', name: name, verified: false, at: Date.now() });
        signin = { view: 'id', busy: false, error: '', note: '', id: '', name: '' };
        go({ name: 'home' });
      });
      nameEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); nameGo.click(); } });
      document.getElementById('dBack').addEventListener('click', function () {
        signin.view = 'id';
        signin.error = '';
        renderSignIn();
      });
      setTimeout(function () { nameEl.focus(); }, 60);
      return;
    }

    var idEl = document.getElementById('dId');
    var goBtn = document.getElementById('dGo');

    function signedIn(doctor) {
      meSet({
        id: doctor.id, name: doctor.name, verified: true,
        role: doctor.role || '', admin: !!doctor.admin,
        live: !!doctor.live,
        title: doctor.title || '',
        department: doctor.department || '',
        colleagues: doctor.colleagues || [],
        colleagueNames: doctor.colleagueNames || [],
        status: doctor.status || 'Active', statusNote: doctor.statusNote || '',
        anyAdmin: doctor.anyAdmin, legacy: !!doctor.legacy, at: Date.now()
      });
      signin = { view: 'id', busy: false, error: '', note: '', id: '', name: '' };
      go({ name: 'home' });
      toast('Signed in as ' + doctor.name, 'ok');
    }

    function submit() {
      if (signin.busy) return;
      var id = String(idEl.value || '').trim();
      signin.id = id;
      if (!id) { signin.error = 'Enter your Doctor ID'; return renderSignIn(); }
      signin.busy = true;
      signin.error = '';
      signin.note = '';
      renderSignIn();
      doctorSignIn(id).then(function (r) {
        signin.busy = false;
        /* A student row belongs to SigmaSpot's own registration page. The
           doctor's app does not sign it in. */
        if (r.ok && r.doctor && String(r.doctor.role || '') === 'Student') {
          signin.error = ui('This is a student account. Students register from the student page, not from this app.',
                            'الحساب ده حساب طالب. الطالب بيسجل من صفحة الطالب، مش من التطبيق ده.');
          return renderSignIn();
        }
        if (r.ok) { signedIn(r.doctor); return; }
        /* A Web App still on the old script asks for a PIN the app no longer
           has. It says so plainly instead of pretending the ID is wrong. */
        if (r.code === 'PIN_REQUIRED' || r.code === 'NO_PIN' || r.code === 'BAD_PIN') {
          signin.error = 'This Web App still asks for a PIN. Deploy the new Code.gs from the app repository, then sign in again.';
          return renderSignIn();
        }
        if ((r.code === 'NO_DOCTORS' || r.code === 'UNSUPPORTED' || r.code === 'OFFLINE') && requireId()) {
          signin.error = r.code === 'OFFLINE'
            ? (cloudOn()
              ? 'A Doctor ID is required. The sheet could not be reached; try again when you are online.'
              : 'A Doctor ID is required. Connect Google Sheets first.')
            : (r.code === 'NO_DOCTORS'
              ? 'A Doctor ID is required, and the Doctors tab of the sheet is empty. Ask the admin to add your Doctor ID.'
              : 'A Doctor ID is required, but this Web App has no Doctors tab yet. Deploy the new Code.gs.');
          return renderSignIn();
        }
        if (r.code === 'NO_DOCTORS' || r.code === 'UNSUPPORTED' || r.code === 'OFFLINE') {
          signin.view = 'name';
          signin.error = '';
          signin.name = '';
          signin.note = r.code === 'OFFLINE'
            ? (cloudOn()
              ? 'The sheet could not be reached, so a Doctor ID cannot be checked. Your name is saved as not verified.'
              : 'Google Sheets is not connected, so a Doctor ID cannot be checked. Your name is saved as not verified.')
            : (r.code === 'NO_DOCTORS'
              ? 'The Doctors tab of the sheet is empty, so a Doctor ID cannot be checked. Your name is saved as not verified.'
              : 'This Web App has no Doctors tab yet, so a Doctor ID cannot be checked. Your name is saved as not verified.');
          return renderSignIn();
        }
        signin.error = r.code === 'NO_DOCTOR' ? 'Doctor ID not found' : (r.error || 'Could not sign in');
        renderSignIn();
      });
    }

    goBtn.addEventListener('click', submit);
    idEl.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); submit(); } });
    var manualBtn = document.getElementById('dManual');
    if (manualBtn) manualBtn.addEventListener('click', function () {
      signin.view = 'name';
      signin.error = '';
      signin.name = '';
      renderSignIn();
    });
    document.getElementById('dScan').addEventListener('click', function () {
      openScanner(null, {
        title: 'Scan my ID',
        hint: 'Point the camera at the QR code on your card',
        manualLabel: 'Type the Doctor ID instead',
        manualTarget: 'dId',
        pick: doctorIdFromCode,
        continuous: false,
        unknownMsg: 'That code does not hold a Doctor ID. Type it instead.',
        onCode: function (id) {
          var f = document.getElementById('dId');
          signin.id = id;
          if (f) { f.value = id; f.focus(); }
          toast('Scanned ' + id, 'ok');
        }
      });
    });
    setTimeout(function () { if (!signin.busy) idEl.focus(); }, 60);
  }

  /* ---------------- router ---------------- */
  /* One profile per university: which one this device is showing. */
  function renderIdentity() {
    /* Belt and braces: the route above already refuses, and this makes the
       screen impossible to draw even if something calls it directly. */
    if (!CAN_SWITCH) return renderSettings();
    /* Every institution this build carries, the one showing now marked. Tapping
       another switches the app to it: its own name, its own sheet, and its own
       lectures and students on this phone. */
    var rows = PROFILE_ORDER.map(function (id) {
      var p = PROFILES[id] || {};
      var on = id === PROFILE_ID;
      /* The faculty row leads with both marks: the faculty's badge and the
         university's crest beside it, one lockup rather than two pictures. A
         profile with no badge keeps its wide logo; one with neither keeps its
         initials. */
      var lead;
      if (p.badgeLogo) {
        lead = '<span class="idlock">' + badgeImg(p, 'lgfac') + crestImg(p) + '</span>';
      } else if (p.logo) {
        lead = '<span class="idlogo">' + themedLogo(p, '', '') + '</span>';
      } else {
        lead = '<span class="chip">' + esc((p.short || p.name || '?').slice(0, 2).toUpperCase()) + '</span>';
      }
      return '<li><button class="rowcard" data-pick="' + esc(id) + '" type="button">' + lead +
        '<div class="txt"><h2>' + esc(facultyName(p) || id) + roleLine(p) + '</h2>' +
        '<p>' + (on ? 'Showing now' : 'Tap to switch') + '</p></div>' +
        (on ? '<span class="tick">' + ICON_TICK + '</span>' : ICON_CHEV) + '</button></li>';
    }).join('');

    /* A row that opens another build rather than switching this one: the same
       card, with the role line saying which institution it is and a line under
       it saying what it opens. It is a plain link, so the browser's back
       returns to this screen. */
    var linkRows = (BRAND.links || []).map(function (l) {
      var lead = l.badgeLogo
        ? '<span class="idlock">' + badgeImg(l, 'lgfac') + crestImg(l) + '</span>'
        : '<span class="chip">' + esc((l.short || l.nameEn || '?').slice(0, 2).toUpperCase()) + '</span>';
      return '<li><a class="rowcard linkrow" href="' + esc(l.href) + '">' + lead +
        '<div class="txt"><h2>' + esc(nameIn(l.facultyAr, l.facultyEn)) + roleLine(l) + '</h2>' +
        '<p>' + esc(nameIn(l.subAr, l.subEn)) + '</p></div>' + ICON_CHEV + '</a></li>';
    }).join('');

    app.innerHTML =
      '<main class="screen sheets identity">' +
        '<div class="topbar">' +
          /* Back from here goes home, not to the sheets list: this screen is
             reached from Settings, and leaving it used to drop the doctor into
             «كشوف الحضور» instead of the home page he came from. */
          '<a class="back" data-nav="home" href="#" aria-label="Back">' + ICON_BACK + '</a>' +
          '<div class="head-text"><h1>Institutions</h1><p>Name and logo per university</p></div>' +
        '</div>' +
        '<ul class="list">' + rows + linkRows +
          /* The note lives inside the list, so it sits right under the rows
             instead of floating at the foot of the page. */
          '<li class="idhelp-li"><section class="idhelp">' +
            '<h2>' + esc(ui('How institutions work', 'الجهات بتشتغل إزاي')) + '</h2>' +
            '<ul>' +
              '<li>' + esc(ui('Each institution keeps its own lectures, students and imported sheets on this phone.', 'كل جهة بتحتفظ بمحاضراتها وطلبتها وكشوفها المستوردة على الموبايل ده لوحدها.')) + '</li>' +
              '<li>' + esc(ui('Switching shows that institution\u2019s records only.', 'التبديل بيوريك سجلات الجهة اللي تختارها بس.')) + '</li>' +
              '<li>' + esc(ui('Nothing moves from one institution to another.', 'ومفيش أي سجل بينتقل من جهة لجهة.')) + '</li>' +
              '<li>' + esc(ui('Only institutions set up for this app appear here.', 'الجهات المتظبطة على التطبيق ده بس هي اللي بتظهر هنا.')) + '</li>' +
            '</ul>' +
          '</section></li>' +
        '</ul>' +
      '</main>';

    [].forEach.call(app.querySelectorAll('[data-pick]'), function (b) {
      b.addEventListener('click', function () {
        if (!CAN_SWITCH) return;
        var id = b.getAttribute('data-pick');
        if (id === PROFILE_ID) { go({ name: 'home' }); return; }
        try { localStorage.setItem('att.profile', id); } catch (e) { }
        window.location.reload();
      });
    });
  }


  /* The three shortcuts — the bell, the language and the theme — on every
     screen that carries a header. Home builds them into its own row; every
     other screen gets them here, so the order and the size never drift. */
  function mountTopActions() {
    var bar = document.querySelector('.screen > .topbar');
    if (!bar || bar.querySelector('.top-actions')) return;
    var box = document.createElement('div');
    box.className = 'top-actions';
    box.innerHTML = languageBtn() + themeBtn() + msgBell();
    bar.appendChild(box);
    var lg = box.querySelector('#langToggle');
    if (lg) lg.addEventListener('click', function () {
      changeLanguage(I18N.lang() === 'ar' ? 'en' : 'ar', function () { go(route); }, 'langToggle', lg);
    });
    var th = box.querySelector('#themeToggle');
    if (th) th.addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      I18N.setTheme(dark ? 'light' : 'dark');
      go(route);
    });
  }

  function go(r) {
    var out = routeGo(r);
    syncNav();
    mountTopActions();
    return out;
  }
  function routeGo(r) {
    route = r;
    if (r.name === 'live') { var s = sessionById(r.id); if (s) return renderLive(s); }
    if (r.name === 'sheet') { var s2 = sessionById(r.id); if (s2) return renderSheet(s2); }
    if (r.name === 'sheets') return renderSheets();
    if (r.name === 'archive') return renderArchive();
    if (r.name === 'rosters') return renderRosters();
    if (r.name === 'roster') return renderRoster(r.id);
    if (r.name === 'report') return renderReport();
    if (r.name === 'day') return renderDayReports();
    if (r.name === 'accredit') return renderAccredit();
    if (r.name === 'packs') return renderPacks();
    if (r.name === 'admin') {
      if (!canReport()) {
        toast('Merging sheets is for an Admin or a Supervisor', 'err');
        return renderSheets();
      }
      return renderAdmin();
    }
    if (r.name === 'cancels') return renderCancelRequests();
    if (r.name === 'identity') return CAN_SWITCH ? renderIdentity() : renderSettings();
    if (r.name === 'connect') {
      /* Before sign-in anyone may connect: that is how a phone reaches the
         sheet at all. Once signed in, the connection is the Admin's. */
      if (db.me && !canConnect()) {
        toast(ui('Only an Admin can change the connection', 'تغيير الاتصال للأدمن بس'), 'err');
        return renderSettings();
      }
      return renderConnect();
    }
    if (r.name === 'students') {
      if (!isAdmin()) {
        toast('Students are managed by the admin doctor', 'err');
        return renderSheets();
      }
      return renderStudents();
    }
    if (r.name === 'delall') {
      if (!isAdmin()) {
        toast('Students are managed by the admin doctor', 'err');
        return renderSheets();
      }
      return renderDeleteAll();
    }
    if (r.name === 'now') {
      if (!canSeeNow()) {
        toast('Live lectures are not switched on for your ID. Ask an admin.', 'err');
        return renderHome();
      }
      return renderNow();
    }
    if (r.name === 'messages') return renderMessages();
    if (r.name === 'compose') return renderCompose();
    if (r.name === 'settings') {
      if (!db.me) {
        toast('Sign in first', 'err');
        return renderSignIn();
      }
      return renderSettings();
    }
    if (r.name === 'signin') return renderSignIn();
    if (r.name === 'help') {
      /* The doctor's copy of the student page's three sections. */
      if (r.id === 'guide') return renderGuide();
      return renderHelp(r.id);
    }
    if (r.name === 'groups') return renderGroups();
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

  /* A newer build landed: offer one tap to reload instead of leaving the old
     screen up. The fetch handler is network-first, so the files themselves are
     already fresh; this only replaces the screen that is showing. */
  function showUpdateBar() {
    if (document.getElementById('updateBar')) return;
    var bar = document.createElement('button');
    bar.id = 'updateBar';
    bar.type = 'button';
    bar.className = 'update-bar';
    bar.textContent = I18N.t('New version \u00b7 tap to update');
    bar.addEventListener('click', function () { window.location.reload(); });
    document.body.appendChild(bar);
  }

  function watchUpdates() {
    if (!('serviceWorker' in navigator)) return;
    var hadController = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.addEventListener('message', function (e) {
      if (e.data && e.data.type === 'NEW_VERSION' && hadController) showUpdateBar();
    });
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (hadController) showUpdateBar();
    });
    navigator.serviceWorker.getRegistration().then(function (reg) {
      if (!reg) return;
      if (reg.waiting && hadController) showUpdateBar();
      reg.addEventListener('updatefound', function () {
        var w = reg.installing;
        if (!w) return;
        w.addEventListener('statechange', function () {
          if (w.state === 'installed' && hadController) showUpdateBar();
        });
      });
    }).catch(function () { });
  }

  /* The door: a device is in only when it has a doctor, and, while the switch
     is on, that doctor was checked against the sheet. */
  function entryRoute() {
    var inApp = db.me && (!requireId() || meVerified());
    return inApp ? { name: 'home' } : { name: 'signin' };
  }

  /* A faculty link may carry its Sheet key in the fragment:
     /nursing/#key=XXXX . A fragment never travels to the server and is not sent
     as a referrer, so it is the right place for it; it is read once here and
     then removed from the address bar so it does not sit in the doctor's
     history or get copied by accident. */
  function keyFromHash() {
    var h = String(location.hash || '').replace(/^#/, '');
    if (!h) return null;
    var out = {};
    h.split('&').forEach(function (pair) {
      var i = pair.indexOf('=');
      if (i < 1) return;
      try {
        out[decodeURIComponent(pair.slice(0, i))] = decodeURIComponent(pair.slice(i + 1));
      } catch (e) { }
    });
    return out.key ? out : null;
  }

  function stripHash() {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { }
  }

  function applyKeyFragment() {
    var f = keyFromHash();
    if (!f) return Promise.resolve(false);
    stripHash();
    /* A link made for another faculty is refused before anything is sent. */
    if (f.f && String(f.f) !== PROFILE_ID) {
      toast('That link is for another faculty. Ask your admin for this faculty\u2019s link.', 'err');
      return Promise.resolve(false);
    }
    var url = cloud.cfg.url || sheetExec();
    var k = String(f.key || '').trim();
    if (!url || !k) {
      toast('This build has no sheet link yet. Ask your admin.', 'err');
      return Promise.resolve(false);
    }
    return connectSheet(url, k).then(function () {
      /* A doctor who scanned a code goes straight to the door: the connection
         screen was a step he never asked for, and pressing back there looked
         like the link had not worked. */
      if (!cloud.cfg.keyError) go(entryRoute());
      return true;
    }, function (e) {
      /* A key from another faculty is not a wrong password to keep trying: it
         is the wrong faculty, and the doctor needs to hear exactly that. */
      var msg = (e && e.code === 'BAD_KEY')
        ? 'That key is not for ' + facultyName() + '. Ask your admin for this faculty\u2019s link.'
        : ((e && e.message) || 'Could not connect with that link');
      toast(msg, 'err');
      return false;
    });
  }

  /* ---------------- wide screens ----------------
     A phone-shaped app on a desktop leaves most of the window empty. From
     1024px the sections move into a side rail and the content uses the rest.
     The rail is created once and lives outside #app, so every re-render keeps
     it; every style for it sits inside one media query, so a phone is untouched. */
  var dnav = null;
  var ICON_NAV_HOME = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 10.4 12 4l8 6.4V20a1 1 0 0 1-1 1h-4.6v-6H9.6v6H5a1 1 0 0 1-1-1z"/></g></svg>';
  var ICON_NAV_STUDENTS = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8.4" r="3.2"/><path d="M3.6 19.4c.5-3 2.8-4.8 5.4-4.8s4.9 1.8 5.4 4.8"/><path d="M16.4 6.4a2.6 2.6 0 0 1 0 5.2M18 19.4c-.2-1.6-.7-2.9-1.6-3.8 2 .3 3.5 1.7 4 3.8z"/></g></svg>';
  var ICON_NAV_REPORT = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 19.5h15"/><path d="M7 19.5v-6.2M12 19.5V7.4M17 19.5v-9"/></g></svg>';
  var ICON_NAV_GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3.1"/><path d="M12 3.4v2.2M12 18.4v2.2M4.9 7.9l1.9 1.1M17.2 15l1.9 1.1M4.9 16.1l1.9-1.1M17.2 9l1.9-1.1"/></g></svg>';
  var ICON_NAV_ACCREDIT = '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.6h7.4L19 8.2V20a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4.6a1 1 0 0 1 1-1z"/><path d="M14 3.8V8h4.2"/><path d="m9.4 14.4 1.9 1.9 3.6-3.9"/></g></svg>';

  function navItems() {
    var out = [
      { r: 'home', label: ui('Home', 'الرئيسية'), icon: ICON_NAV_HOME },
      { r: 'sheets', label: ui('Lectures', 'المحاضرات'), icon: ICON_DOC }
    ];
    if (isAdmin()) out.push({ r: 'students', label: ui('Students', 'الطلبة'), icon: ICON_NAV_STUDENTS });
    out.push({ r: 'report', label: ui('Term report', 'تقرير الترم'), icon: ICON_NAV_REPORT });
    out.push({ r: 'accredit', label: ui('Accreditation', 'الاعتماد'), icon: ICON_NAV_ACCREDIT });
    out.push({ r: 'settings', label: ui('Settings', 'الإعدادات'), icon: ICON_NAV_GEAR });
    return out;
  }
  function syncNav() {
    if (!dnav) return;
    var here = route && route.name ? route.name : 'home';
    dnav.innerHTML =
      '<div class="dnav-mark">' + instMarkup() + '</div>' +
      '<ul>' + navItems().map(function (it) {
        var on = here === it.r || (it.r === 'sheets' && (here === 'sheet' || here === 'live'));
        return '<li><a href="#" data-nav="' + it.r + '" class="dnavitem' + (on ? ' on' : '') + '">' +
          it.icon + '<span>' + esc(it.label) + '</span></a></li>';
      }).join('') + '</ul>' +
      '<div class="dnav-foot">' +
        '<b>' + esc((db.me && db.me.name) || ui('Not signed in', 'مش مسجّل')) + '</b>' +
        '<span>' + esc(roleOf() || '') + '</span>' +
      '</div>';
  }

  function boot() {
    dnav = document.createElement('nav');
    dnav.id = 'dnav';
    dnav.setAttribute('aria-label', ui('Sections', 'الأقسام'));
    document.body.insertBefore(dnav, app);
    if (demoOn()) mountDemoBar();

    fitWidth();
    window.addEventListener('resize', fitWidth);
    window.addEventListener('orientationchange', fitWidth);
    applyTheme();
    watchUpdates();
    migrateLegacy();
    scrubStoredPins();
    appSetLoad();
    try { db.doctor = localStorage.getItem(LS_DOCTOR) || ''; } catch (e) { }
    app.innerHTML = '<main class="screen home"><p style="padding:40px;font:16px system-ui;color:var(--secondary-readable)">Loading…</p></main>';
    loadAll().then(function () {
      db.me = meGet();
      /* A device that already carried a doctor's name keeps working: it becomes
         a not-verified identity instead of being sent back to the door. */
      if (!db.me && String(db.doctor || '').trim()) {
        meSet({ id: '', name: String(db.doctor).trim(), verified: false, at: Date.now() });
      }
      if (db.me && entryRoute().name === 'signin') {
        signin.note = 'A Doctor ID is required on this sheet. Sign in with yours.';
      }
      go(entryRoute());
      cloudInit();
      applyKeyFragment();
      /* A link tapped while the app is already open only changes the fragment,
         so the same reader runs on hashchange too. */
      window.addEventListener('hashchange', function () { applyKeyFragment(); });
    }).catch(function (e) {
      app.innerHTML = '<main class="screen home"><div style="padding:32px;font:15px system-ui;color:var(--red)">' +
        'Could not read the attendance data.<br><br>' + esc(e.message) + '</div></main>';
    });
  }

  boot();
})();
