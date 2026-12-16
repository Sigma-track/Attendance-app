/* ---------------------------------------------------------------------------
   The doctor's registration screen for the new institution.

   It is its own page, on the same server actions as the student's page, so the
   SigmaTrack app and the existing nursing build are not touched at all: no tab,
   no nav row, no home tile, no code of theirs.

   What it does: turn self registration on or off, open a window for a lecture,
   watch the names arrive with the count, close early, and draw ten students at
   random to check in person, shown large.
   --------------------------------------------------------------------------- */
(function () {
  var B = window.REG_BRAND || window.STUDENT_BRAND || {};
  var LS_KEY = 'reg.key.v1';
  var LS_DOC = 'reg.doc.v1';
  var LS_LANG = 'att.lang.v1';
  var LS_THEME = 'att.theme.v1';
  var LS_API = 'reg.api.v1';
  var LS_COURSE = 'reg.course.v1';
  var LS_TYPE = 'reg.type.v1';

  function lsGet(k, d) {
    var v;
    try { v = localStorage.getItem(k); } catch (e) { return d; }
    if (v == null) return d;
    try { return JSON.parse(v); } catch (e) { return v; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  /* The app's own keys, read and written raw, so a language or theme set here
     is the one the app uses on the same phone. */
  function rawGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lang() { return rawGet(LS_LANG, 'ar') === 'en' ? 'en' : 'ar'; }
  function themePref() { var t = rawGet(LS_THEME, 'auto'); return (t === 'light' || t === 'dark') ? t : 'auto'; }
  function api() { return String(lsGet(LS_API, '') || B.api || '').trim(); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* every word this screen says, in both languages */
  var S = {
    title: ['شاشة التسجيل', 'Registration'],
    sub: ['سجّل حضور الطلبة من موبايلهم', 'Students register from their own phones'],
    setupTitle: ['التوصيل مرة واحدة', 'Connect once'],
    setupNote: ['اكتب مفتاح التطبيق من الشيت (Settings ← AppKey) ورقمك، والصفحة تفتكرهم على الموبايل ده.',
      'Type the App Key from the sheet (Settings \u2192 AppKey) and your Doctor ID once; this phone remembers them.'],
    key: ['مفتاح التطبيق', 'App Key'],
    doc: ['رقمك', 'Doctor ID'],
    go: ['متابعة', 'Continue'],
    needKey: ['اكتب مفتاح التطبيق', 'Type the App Key'],
    needDoc: ['اكتب رقمك', 'Type your Doctor ID'],
    badKey: ['المفتاح مش مظبوط. راجع الإعدادات في الشيت.', 'That key is wrong. Check the sheet\u2019s Settings tab.'],
    switchOn: ['التسجيل الذاتي شغّال', 'Self registration is on'],
    switchOff: ['التسجيل الذاتي مقفول', 'Self registration is off'],
    switchNoteOn: ['الطالب بيكتب رقمه واسمه مرة واحدة، وبعدها بيضغط «أنا هنا» في وقت المحاضرة.',
      'A student types his ID and name once, then presses \u201cI am here\u201d during the window.'],
    switchNoteOff: ['مقفول: صفحة الطالب مش بترد، ومفيش أسماء بتوصل.', 'Off: the student page answers nothing and no name can arrive.'],
    adminOnly: ['فتح أو قفل التسجيل الذاتي للإدمن بس.', 'Only an Admin can turn this on or off.'],
    openTitle: ['افتح التسجيل لمحاضرة', 'Open registration for a lecture'],
    course: ['اسم المحاضرة', 'Lecture name'],
    coursePh: ['مثال: Community Health Nursing', 'e.g. Community Health Nursing'],
    type: ['النوع', 'Type'],
    minutes: ['يفضل مفتوح', 'Stays open'],
    min: ['دقيقة', 'min'],
    hall: ['حدّد القاعة من موقعي', 'Use my location as the hall'],
    needHall: ['لازم تحدّد القاعة من موقعك عشان تفتح التسجيل.', 'Turn on the hall from your location to open registration.'],
    noGeo: ['مش قادرين ناخد موقعك. اسمح للمتصفح بالموقع وحاول تاني.', 'We could not read your location. Allow location in the browser and try again.'],
    hallNote: ['الضغط جوه ١٢٠ متر يتأكد؛ بره أو من غير موقع بيتسجل وميتعلّمش كمؤكد.',
      'A tap inside 120 m is confirmed; outside it, or with no location, it is kept and marked unconfirmed.'],
    open: ['افتح التسجيل', 'Open registration'],
    opening: ['بيفتح…', 'Opening…'],
    openOk: ['التسجيل مفتوح', 'Registration is open'],
    refresh: ['تحديث', 'Refresh'],
    closeNow: ['اقفل دلوقتي', 'Close now'],
    closed: ['اتقفل', 'Closed'],
    draw: ['اسحب ١٠ طلاب', 'Draw 10 students'],
    openState: ['مفتوح', 'Open'],
    closedState: ['مقفول', 'Closed'],
    chipOpen: ['التسجيل مفتوح', 'Registration open'],
    chipClosed: ['التسجيل مقفول', 'Registration closed'],
    chipLeft: ['يفضل', 'left'],
    stage1: ['التسجيل', 'Registration'],
    stage2: ['التأكيد', 'Confirmation'],
    stage3: ['التصحيح', 'Correction'],
    stage2Open: ['افتح التأكيد', 'Open confirmation'],
    stage2Close: ['اقفل التأكيد', 'Close confirmation'],
    stage2Note: ['نافذة تانية، الطالب بيضغط فيها تاني عشان يتأكد.', 'A second window; the student taps again to confirm.'],
    stage3Open: ['افتح التصحيح', 'Open correction'],
    stage3Note: ['انت اللي بتحدد: كان موجود، ولا مش متأكد.', 'You decide: he was there, or you are not sure.'],
    corrPresent: ['كان موجود', 'He was there'],
    corrUnsure: ['غير متأكد', 'Not sure'],
    corrDone: ['اتحدد', 'Set'],
    corrEmpty: ['مفيش طلبة في المحاضرة دي لسه.', 'No students on this lecture yet.'],
    corrRemain: ['لسه', 'left'],
    stRegistered: ['سجّلوا', 'Registered'],
    stConfirmed: ['أكدوا', 'Confirmed'],
    stRefused: ['مرفوض', 'Refused'],
    stNotConf: ['مش مؤكدين', 'Not confirmed'],
    stAbsent: ['غايب', 'Absent'],
    noNetShort: ['الشيت مش بيرد', 'The sheet is not answering'],
    registered: ['سجّل', 'registered'],
    confirmed: ['مؤكد', 'confirmed'],
    unconfirmed: ['غير مؤكد', 'not confirmed'],
    refused: ['مرفوض', 'refused'],
    late: ['متأخر', 'late'],
    drawn: ['مختار', 'drawn'],
    spot: ['تأكيد عشوائي', 'Spot check'],
    of: ['من', 'of'],
    next: ['التالي', 'Next'],
    prev: ['السابق', 'Back'],
    done: ['خلصت', 'Done'],
    nobody: ['مفيش حد سجّل لسه.', 'Nobody has registered yet.'],
    noDraw: ['مفيش حد تسحب منه لسه.', 'Nobody to draw yet.'],
    hallLabel: ['قاعة', 'hall'],
    noHall: ['من غير قاعة', 'no hall check'],
    m: ['متر', 'm'],
    reading: ['بيقرا الحالة…', 'Reading the state\u2026'],
    noNet: ['الشيت مش بيرد. جرّب تاني.', 'The sheet is not answering. Try again.'],
    changeKey: ['تغيير المفتاح', 'Change the key'],
    confirm: ['تأكيد التسجيل', 'Confirm registration'],
    confirmBusy: ['بيأكد…', 'Confirming…'],
    confirmAt: ['اتأكد', 'Confirmed'],
    presentAdded: ['حاضر في Attendance', 'present in Attendance'],
    confirmNone: ['مفيش حد جديد ينزل', 'Nobody new to record'],
    confirmFirst: ['اقفل التسجيل الأول، بعدين أكّد.', 'Close the registration first, then confirm.'],
    outside: ['مش في النطاق', 'not in range'],
    review: ['محتاج مراجعة', 'Needs review'],
    sentLater: ['اترفع بعدين', 'uploaded later'],
    offlineNote: ['التسجيل اللي الطالب بيعمله من غير نت بيوصل لوحده لما النت يرجع، ووقت الضغط هو اللي بيتحسب. اللي من غير موقع بيتحفظ ومحتاج مراجعة.',
      'A registration a student takes with no network arrives on its own when the network is back, counted by the tap time. One with no location is kept and needs a look.'],
    outRadius: ['بره النطاق', 'outside the radius'],
    noPlace: ['من غير موقع', 'no location'],
    leftOutNote: ['اللي مش في النطاق مش هينزل حضور.', 'The ones not in range are left out of attendance.'],
    leftOutCount: ['اتسابوا بره النطاق', 'left out, not in range'],
    rDevice: ['طالب تاني على نفس الموبايل', 'another student on this phone'],
    rAfter: ['بعد ما الوقت خلص', 'after the window closed'],
    rNoLoc: ['من غير موقع', 'no location from the phone'],
    rFar: ['بره القاعة', 'outside the hall'],
    rClock: ['ساعة الموبايل مش مظبوطة', 'phone clock is off']
  };
  function t(k) { var p = S[k]; return p ? (lang() === 'ar' ? p[0] : p[1]) : k; }

  var TYPES = [
    { v: 'lecture', ar: 'محاضرة', en: 'Lecture' },
    { v: 'section', ar: 'سكشن', en: 'Section' },
    { v: 'lab', ar: 'معمل', en: 'Lab' },
    { v: 'practical', ar: 'عملي', en: 'Practical' }
  ];
  function typeLabel(v) {
    for (var i = 0; i < TYPES.length; i++) if (TYPES[i].v === v) return lang() === 'ar' ? TYPES[i].ar : TYPES[i].en;
    return v || '';
  }

  var st = {
    key: String(lsGet(LS_KEY, '') || B.keySeed || '').trim(),
    doc: String(lsGet(LS_DOC, '') || '').trim(),
    api: api(),
    data: null,
    err: '',
    busy: '',
    minutes: 15,
    hall: true,
    course: String(lsGet(LS_COURSE, '') || ''),
    names: [],
    stage: null,
    type: String(lsGet(LS_TYPE, 'lecture') || 'lecture'),
    formKey: '',
    formDoc: '',
    formErr: '',
    spot: null,
    spotIdx: 0,
    msg: '',
    done: null,
    timer: null,
    tick: null
  };

  /* ---------------- talking to the sheet ---------------- */
  function call(action, extra) {
    var u = api();
    if (!u) return Promise.reject(new Error('no api'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    var q = 'action=' + encodeURIComponent(action) + '&key=' + encodeURIComponent(st.key) + '&id=' + encodeURIComponent(st.doc);
    if (extra) {
      Object.keys(extra).forEach(function (k) {
        if (extra[k] == null || extra[k] === '') return;
        q += '&' + k + '=' + encodeURIComponent(extra[k]);
      });
    }
    return fetch(u + join + q, { method: 'GET', cache: 'no-store' })
      .then(function (r) { return r.text(); })
      .then(function (txt) {
        var j = null;
        try { j = JSON.parse(String(txt).replace(/^\)\]\}'\s*/, '')); } catch (e) { j = null; }
        if (!j) throw new Error('bad answer');
        if (j.ok === false) {
          var err = new Error(j.error || 'refused');
          err.code = j.code || '';
          throw err;
        }
        return j;
      });
  }

  function pull(quiet) {
    if (!st.key || !st.doc) { render(); return; }
    call('regstate').then(function (j) {
      st.err = '';
      st.data = j;
      /* The names he opened before live in the sheet, so they come with the
         state; a server that does not know them yet simply has none. */
      return call('coursenames').then(function (n) {
        st.names = ((n && n.names) || []).map(function (x) { return String((x && x.name) || x || ''); }).filter(Boolean);
      }, function () { }).then(function () {
        var win = regWindow();
        if (!win) { st.stage = null; return null; }
        return call('lecturestate', { lecture: win.window.key }).then(function (j) {
          st.stage = j;
        }, function () { st.stage = null; });
      });
    }).then(function () {
      render();
    }, function (e) {
      st.err = e.code === 'BAD_KEY' ? t('badKey') : (e.message || t('noNet'));
      if (!quiet) render();
      else render();
    });
  }

  /* ---------------- pieces ---------------- */
  function hm(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var h = d.getHours(), m = d.getMinutes();
    var ap = lang() === 'ar' ? (h >= 12 ? 'م' : 'ص') : (h >= 12 ? 'PM' : 'AM');
    h = h % 12; if (h === 0) h = 12;
    return h + ':' + (m < 10 ? '0' : '') + m + ' ' + ap;
  }
  function dayOf(iso) {
    var d = new Date(iso + 'T00:00:00');
    if (isNaN(d.getTime())) return iso || '';
    var months = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
    var en = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return d.getDate() + ' ' + (lang() === 'ar' ? months : en)[d.getMonth()];
  }
  function left(closesAt) {
    var ms = Date.parse(closesAt) - Date.now();
    if (!(ms > 0)) return t('closedState');
    var s = Math.round(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function mark(status) {
    if (status === 'confirmed') return { cls: 'ok', label: t('confirmed') };
    if (status === 'unconfirmed') return { cls: 'warn', label: t('unconfirmed') };
    return { cls: 'bad', label: t('refused') };
  }
  function reason(note) {
    var n = String(note || '');
    if (/device already used/.test(n)) return t('rDevice');
    if (/after close/.test(n)) return t('rAfter');
    if (/no location/.test(n)) return t('rNoLoc');
    if (/distance/.test(n)) return t('rFar');
    if (/clock/.test(n)) return t('rClock');
    return '';
  }

  function header() {
    var ar = lang() === 'ar';
    return '<div class="rg-head">' +
      /* The crest alone, no plate, the same artwork in both themes. */
      '<img class="rg-crest" src="' + esc(B.badge || '../../assets/sigmatrack-badge.png') + '" alt="">' +
      '<div class="rg-names"><b>' + esc(ar ? (B.nameAr || '') : (B.nameEn || '')) + '</b>' +
        ((ar ? (B.universityAr || '') : (B.universityEn || ''))
          ? '<span>' + esc(ar ? B.universityAr : B.universityEn) + '</span>' : '') + '</div>' +
      '<div class="rg-sw">' +
        '<button type="button" id="swLang" aria-label="Language">' + (ar ? 'EN' : 'ع') + '</button>' +
        '<button type="button" id="swTheme" aria-label="Theme">' + icon() + '</button>' +
      '</div></div>';
  }
  function icon() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M5.4 18.6l1.6-1.6M17 7l1.6-1.6"/></g></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z"/></g></svg>';
  }

  function setupScreen() {
    return '<div class="rg-card">' +
      '<h1>' + esc(t('setupTitle')) + '</h1>' +
      '<p>' + esc(t('setupNote')) + '</p>' +
      '<label class="rg-label" for="rgKey">' + esc(t('key')) + '</label>' +
      '<input id="rgKey" type="text" autocomplete="off" autocapitalize="characters" spellcheck="false" value="' + esc(st.formKey) + '">' +
      '<label class="rg-label" for="rgDoc">' + esc(t('doc')) + '</label>' +
      '<input id="rgDoc" type="text" autocomplete="off" spellcheck="false" value="' + esc(st.formDoc) + '">' +
      (st.formErr ? '<p class="rg-bad">' + esc(st.formErr) + '</p>' : '') +
      '<button class="rg-btn" type="button" id="rgGo">' + esc(t('go')) + '</button>' +
      '</div>';
  }

  function switchCard() {
    var on = !!(st.data && st.data.enabled);
    var admin = !!(st.data && st.data.isAdmin);
    return '<div class="rg-card">' +
      '<div class="rg-row">' +
        '<div class="rg-rowtext"><b>' + esc(on ? t('switchOn') : t('switchOff')) + '</b>' +
        '<span>' + esc(on ? t('switchNoteOn') : t('switchNoteOff')) + '</span></div>' +
        '<button class="rg-switch' + (on ? ' on' : '') + '" id="rgSwitch" type="button" role="switch" aria-checked="' + (on ? 'true' : 'false') + '"' + (admin ? '' : ' disabled') + '><i></i></button>' +
      '</div>' +
      (admin ? '' : '<p class="rg-note">' + esc(t('adminOnly')) + '</p>') +
      '</div>';
  }

  /* The lecture the three cards belong to: the newest registration window. */
  /* True while any window of this lecture is open, which is when the screen
     earns a faster beat. */
  function windowOpenNow() {
    var list = ((st.data && st.data.windows) || []);
    var now = Date.now();
    for (var i = 0; i < list.length; i++) {
      var w = list[i].window || {};
      var a = Date.parse(w.opensAt), b = Date.parse(w.closesAt);
      if (w.open && !(b && b < now)) return true;
      if (a && b && a <= now && now <= b) return true;
    }
    return false;
  }
  function regWindow() {
    var list = ((st.data && st.data.windows) || []).filter(function (w) { return (w.window.stage || 'register') === 'register'; });
    list.sort(function (a, b) { return (Date.parse(b.window.opensAt) || 0) - (Date.parse(a.window.opensAt) || 0); });
    return list[0] || null;
  }
  function confWindow(regKey) {
    var list = ((st.data && st.data.windows) || []).filter(function (w) {
      return (w.window.stage || '') === 'confirm' && w.window.lecture === regKey;
    });
    list.sort(function (a, b) { return (Date.parse(b.window.opensAt) || 0) - (Date.parse(a.window.opensAt) || 0); });
    return list[0] || null;
  }
  function stageRow(n, title, note, buttonHtml, on) {
    return '<div class="rg-stage' + (on ? ' on' : '') + '">' +
      '<span class="rg-num2">' + n + '</span>' +
      '<div class="rg-stxt"><b>' + esc(title) + '</b><span>' + esc(note) + '</span></div>' +
      buttonHtml + '</div>';
  }
  /* The three stages of one lecture, in the order the lecture runs: the
     student taps in the first, taps again in the second, and the third is the
     doctor's own decision. Stacked, because they are a sequence with two
     different actors, not a choice between three buttons. */
  function stageCards() {
    var reg = regWindow();
    if (!reg) return '';
    var conf = confWindow(reg.window.key);
    var stg = st.stage || { counts: {} };
    var c = stg.counts || {};
    var regOpen = !!reg.window.open;
    var confOpen = !!(conf && conf.window.open);
    var out = '<div class="rg-card">' +
      '<p class="rg-label">' + esc(reg.window.course || '') + '</p>';
    out += stageRow(1, t('stage1'),
      (regOpen ? t('openState') : t('closedState')) + ' · ' + (c.registered || 0) + ' ' + t('stRegistered') + ' · ' + (c.refused || 0) + ' ' + t('stRefused'),
      '<button class="rg-btn' + (regOpen ? ' ghost' : '') + '" type="button" data-close="' + esc(reg.window.key) + '"' + (regOpen ? '' : ' disabled') + '>' +
      esc(regOpen ? t('closeNow') : t('closedState')) + '</button>', regOpen);
    out += stageRow(2, t('stage2'),
      (confOpen ? t('openState') : (conf ? t('closedState') : t('stage2Note'))),
      confOpen
        ? '<button class="rg-btn ghost" type="button" data-close="' + esc(conf.window.key) + '">' + esc(t('stage2Close')) + '</button>'
        : '<button class="rg-btn" type="button" id="rgOpenConfirm">' + esc(t('stage2Open')) + '</button>', confOpen);
    var remain = (c.notConfirmed || 0);
    out += stageRow(3, t('stage3'),
      t('stage3Note') + (remain ? ' · ' + remain + ' ' + t('corrRemain') : ''),
      '<button class="rg-btn ghost" type="button" id="rgOpenCorr">' + esc(t('stage3Open')) + '</button>', false);
    out += '</div>';
    out += corrCard(stg);
    return out;
  }
  function corrCard(stg) {
    if (!st.corr) return '';
    var list = (stg.students || []);
    var rows = list.map(function (x) {
      var mark = { corrected: t('corrPresent'), unsure: t('corrUnsure'), confirmed: t('stConfirmed'), 'not-confirmed': t('stNotConf'), registered: t('stRegistered'), review: t('review'), absent: t('stAbsent') }[x.state] || x.state;
      return '<li class="rg-wrow"><div class="rg-who"><b dir="auto">' + esc(x.name || x.id) + '</b><span>' + esc(x.id) + ' · ' + esc(mark) + '</span></div>' +
        '<button class="rg-mini' + (x.state === 'corrected' ? ' on' : '') + '" type="button" data-corr="' + esc(x.id) + '" data-state="present">' + esc(t('corrPresent')) + '</button>' +
        '<button class="rg-mini' + (x.state === 'unsure' ? ' on' : '') + '" type="button" data-corr="' + esc(x.id) + '" data-state="unsure">' + esc(t('corrUnsure')) + '</button>' +
        '</li>';
    }).join('') || '<li class="rg-empty">' + esc(t('corrEmpty')) + '</li>';
    return '<div class="rg-card rg-live"><div class="rg-livehead"><b>' + esc(t('stage3')) + '</b></div><ul class="rg-rows">' + rows + '</ul></div>';
  }

  function openCard() {
    var recent = [];
    ((st.data && st.data.windows) || []).forEach(function (w) {
      var c = w.window.course;
      if (c && recent.indexOf(c) < 0) recent.push(c);
    });
    return '<div class="rg-card">' +
      '<h1>' + esc(t('openTitle')) + '</h1>' +
      '<label class="rg-label" for="rgCourse">' + esc(t('course')) + '</label>' +
      '<input id="rgCourse" type="text" autocomplete="off" placeholder="' + esc(t('coursePh')) + '" value="' + esc(st.course) + '">' +
      /* The names he opened before, most recent first, as taps in one row that
         scrolls sideways, so the list never pushes the Open button off the
         screen however many names it holds. */
      (st.names.length
        ? '<div class="rg-names">' + st.names.slice(0, 6).map(function (c) {
            return '<button class="rg-name' + (String(st.course || '').trim() === c ? ' on' : '') + '" type="button" dir="auto" data-name="' + esc(c) + '">' + esc(c) + '</button>';
          }).join('') + '</div>'
        : '') +
      '<label class="rg-label" for="rgType">' + esc(t('type')) + '</label>' +
      '<select id="rgType">' + TYPES.map(function (x) {
        return '<option value="' + x.v + '"' + (st.type === x.v ? ' selected' : '') + '>' + esc(lang() === 'ar' ? x.ar : x.en) + '</option>';
      }).join('') + '</select>' +
      '<p class="rg-label">' + esc(t('minutes')) + '</p>' +
      '<div class="rg-chips">' + [10, 15, 20, 30].map(function (m) {
        return '<button class="rg-chip' + (st.minutes === m ? ' on' : '') + '" type="button" data-min="' + m + '">' + m + ' ' + esc(t('min')) + '</button>';
      }).join('') + '</div>' +
      '<div class="rg-row rg-hallrow">' +
        '<div class="rg-rowtext"><b>' + esc(t('hall')) + '</b><span>' + esc(t('hallNote')) + '</span></div>' +
        '<button class="rg-switch' + (st.hall ? ' on' : '') + '" id="rgHall" type="button" role="switch" aria-checked="' + (st.hall ? 'true' : 'false') + '"><i></i></button>' +
      '</div>' +
      (st.hall ? '' : '<p class="rg-note rg-why">' + esc(t('needHall')) + '</p>') +
      '<button class="rg-btn" type="button" id="rgOpen"' + ((st.busy === 'open' || !st.hall) ? ' disabled' : '') + '>' +
        esc(st.busy === 'open' ? t('opening') : t('open')) + '</button>' +
      '</div>';
  }

  /* The light that says whether students can check in right now: green only
     while the server says this window is open, red while it is closed. The time
     left rides inside it, so the answer is read at a glance. */
  function statusChip(win) {
    var on = !!win.open;
    var tail = on
      ? ' · ' + (lang() === 'ar' ? t('chipLeft') + ' ' : '') +
        '<b id="rgLeft" data-closes="' + esc(win.closesAt) + '">' + esc(left(win.closesAt)) + '</b>' +
        (lang() === 'ar' ? '' : ' ' + t('chipLeft'))
      : '';
    return '<span class="srstat ' + (on ? 'on' : 'off') + '"><i class="srlight" aria-hidden="true"></i>' +
      '<span class="srlbl">' + esc(on ? t('chipOpen') : t('chipClosed')) + '</span>' + tail + '</span>';
  }

  function windowCard(w) {
    var win = w.window, counts = w.counts;
    var rows = w.rows.map(function (r) {
      var mk = mark(r.status);
      /* A row with no place at all is not "outside the radius": nothing was
         measured. It is kept and it waits for the doctor, so it says so. */
      if (r.status === 'unconfirmed') mk = { cls: 'warn', label: (r.noPlace ? t('review') : t('outRadius')) };
      var bits = [esc(r.id)];
      if (r.at) bits.push(esc(hm(r.at)));
      if (r.distance != null) bits.push(r.distance + ' ' + esc(t('m')));
      var why = reason(r.note);
      /* A tap taken in a hall with no signal is written when it lands, so the
         row can say the two times are far apart and that the tap time is the
         one that counts. */
      var gap = (r.received && r.at) ? (Date.parse(r.received) - Date.parse(r.at)) : 0;
      var sentLater = gap > 120000;
      return '<li class="rg-wrow ' + mk.cls + '">' +
        '<span class="rg-dot ' + mk.cls + '"></span>' +
        '<div class="rg-who"><b>' + esc(r.name || r.id) + (r.drawn ? '<i class="rg-drawn">' + esc(t('drawn')) + '</i>' : '') + '</b>' +
        '<span>' + bits.join(' · ') + (why ? ' · ' + esc(why) : '') + '</span></div>' +
        '<span class="rg-mark ' + mk.cls + '">' + esc(mk.label) + '</span>' +
        (sentLater ? '<span class="rg-mark">' + esc(t('sentLater')) + '</span>' : '') +
        (r.late ? '<span class="rg-mark warn">' + esc(t('late')) + '</span>' : '') +
        '</li>';
    }).join('') || '<li class="rg-empty">' + esc(t('nobody')) + '</li>';

    return '<div class="rg-card rg-live">' +
      '<div class="rg-livehead"><b dir="auto">' + esc(win.course || '') + (win.type ? ' · ' + esc(typeLabel(win.type)) : '') + '</b></div>' +
      '<p class="rg-note">' + statusChip(win) + ' ' +
        esc(dayOf(win.date)) + ' · ' + esc(hm(win.opensAt)) + ' → ' + esc(hm(win.closesAt)) +
        ' · ' + esc(win.hall ? t('hallLabel') : t('noHall')) + '</p>' +
      '<div class="rg-counts">' +
        '<div class="rg-num"><b>' + counts.total + '</b><span>' + esc(t('registered')) + '</span></div>' +
        '<div class="rg-num ok"><b>' + counts.confirmed + '</b><span>' + esc(t('confirmed')) + '</span></div>' +
        '<div class="rg-num warn"><b>' + counts.unconfirmed + '</b><span>' + esc(t('review')) + '</span></div>' +
        '<div class="rg-num bad"><b>' + counts.refused + '</b><span>' + esc(t('refused')) + '</span></div>' +
      '</div>' +
      (win.confirmedAt
        ? '<p class="rg-note rg-oknote">' + esc(t('confirmAt')) + ' · ' + (win.added || 0) + ' ' + esc(t('presentAdded')) +
          (win.leftOut ? ' · ' + win.leftOut + ' ' + esc(t('leftOutCount')) : '') +
          ' · ' + esc(hm(win.confirmedAt)) + (win.confirmedBy ? ' · ' + esc(win.confirmedBy) : '') + '</p>'
        : (counts.unconfirmed ? '<p class="rg-note">' + esc(t('leftOutNote')) + '</p>' : '')) +
      '<p class="rg-note">' + esc(t('offlineNote')) + '</p>' +
      (w.spots && w.spots.length
        ? '<p class="rg-label">' + esc(t('spot')) + ' · ' + w.spots.length + '</p><div class="rg-chips">' +
          w.spots.map(function (p) { return '<span class="rg-chip">' + esc(p.name || p.id) + '</span>'; }).join('') + '</div>'
        : '') +
      '<ul class="rg-list">' + rows + '</ul>' +
      '<div class="rg-acts">' +
        (win.open ? '<button class="rg-btn" type="button" data-close="' + esc(win.key) + '">' + esc(t('closeNow')) + '</button>' : '') +
        (!win.open && counts.total && !win.confirmedAt
          ? '<button class="rg-btn" type="button" data-confirm="' + esc(win.key) + '">' + esc(t('confirm')) + '</button>' : '') +
        '<button class="rg-btn" type="button" data-draw="' + esc(win.key) + '"' + (counts.total ? '' : ' disabled') + '>' + esc(t('draw')) + '</button>' +
        '<button class="rg-btn ghost" type="button" id="rgRefresh">' + esc(t('refresh')) + '</button>' +
      '</div></div>';
  }

  function spotCard() {
    var sp = st.spot;
    if (!sp || !sp.students || !sp.students.length) return '';
    var i = Math.min(st.spotIdx, sp.students.length - 1);
    var one = sp.students[i];
    return '<div class="rg-spot" role="dialog" aria-label="' + esc(t('spot')) + '">' +
      '<p class="rg-spotcount">' + (i + 1) + ' ' + esc(t('of')) + ' ' + sp.students.length + '</p>' +
      '<p class="rg-spotname">' + esc(one.name || one.id) + '</p>' +
      '<p class="rg-spotid">' + esc(one.id) + ' · ' + esc(mark(one.status).label) + '</p>' +
      '<div class="rg-spotacts">' +
        '<button class="rg-btn ghost" type="button" id="rgPrev"' + (i === 0 ? ' disabled' : '') + '>' + esc(t('prev')) + '</button>' +
        '<button class="rg-btn" type="button" id="rgNext">' + esc(i + 1 < sp.students.length ? t('next') : t('done')) + '</button>' +
      '</div></div>';
  }

  /* The same light the doctor's app shows, so the two screens never disagree:
     green only while the server says a window is open, red when it says the
     switch is off or nothing is open, grey while it has not answered. */
  function stateChip() {
    if (st.err && !st.data) return '<span class="srstat wait"><i class="srlight"></i><span class="srlbl">' + esc(t('noNetShort')) + '</span></span>';
    if (!st.data) return '<span class="srstat wait"><i class="srlight"></i><span class="srlbl">' + esc(t('reading')) + '</span></span>';
    if (!st.data.enabled) return '<span class="srstat off"><i class="srlight"></i><span class="srlbl">' + esc(t('switchOff')) + '</span></span>';
    var live = (st.data.windows || []).filter(function (w) { return w.window.open; });
    if (!live.length) return '<span class="srstat off"><i class="srlight"></i><span class="srlbl">' + esc(t('chipClosed')) + '</span></span>';
    return '<span class="srstat on"><i class="srlight"></i><span class="srlbl">' + esc(t('chipOpen')) + '</span>' +
      (live[0].window.course ? '<span class="srcourse"> · ' + esc(live[0].window.course) + '</span>' : '') + '</span>';
  }

  function render() {
    var ar = lang() === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    applyTheme();
    var app = document.getElementById('app');
    var body;
    if (!st.key || !st.doc) {
      body = setupScreen();
    } else {
      body = '<p class="rg-state">' + stateChip() + '</p>' +
        (st.done === 0
          ? '<p class="rg-note rg-oknote">' + esc(t('confirmNone')) + '</p>'
          : (st.msg ? '<p class="rg-note rg-oknote">' + esc(st.msg) + '</p>' : '')) +
        (st.data ? switchCard() + (st.data.enabled ? stageCards() + openCard() : '') + (st.data.windows || []).map(windowCard).join('') : '') +
        (st.err && !st.data ? '<div class="rg-card"><p class="rg-note">' + esc(st.err) + '</p>' +
          '<button class="rg-btn" type="button" id="rgRefresh">' + esc(t('refresh')) + '</button></div>' : '') +
        '<button class="rg-change" type="button" id="rgChange">' + esc(t('changeKey')) + '</button>';
    }
    app.innerHTML = header() + body + spotCard();
    bind();
  }

  function bind() {
    var l = document.getElementById('swLang');
    if (l) l.addEventListener('click', function () { rawSet(LS_LANG, lang() === 'ar' ? 'en' : 'ar'); render(); });
    var th = document.getElementById('swTheme');
    if (th) th.addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      rawSet(LS_THEME, dark ? 'light' : 'dark');
      render();
    });

    var goBtn = document.getElementById('rgGo');
    if (goBtn) goBtn.addEventListener('click', function () {
      var k = String((document.getElementById('rgKey') || {}).value || '').trim();
      var d = String((document.getElementById('rgDoc') || {}).value || '').trim();
      st.formKey = k; st.formDoc = d;
      if (!k) { st.formErr = t('needKey'); return render(); }
      if (!d) { st.formErr = t('needDoc'); return render(); }
      st.formErr = '';
      st.key = k; st.doc = d;
      lsSet(LS_KEY, k); lsSet(LS_DOC, d);
      render();
      pull();
    });

    var ch = document.getElementById('rgChange');
    if (ch) ch.addEventListener('click', function () {
      st.formKey = st.key; st.formDoc = st.doc;
      st.key = ''; st.doc = '';
      lsSet(LS_KEY, ''); lsSet(LS_DOC, '');
      render();
    });

    var sw = document.getElementById('rgSwitch');
    if (sw) sw.addEventListener('click', function () {
      var on = !!(st.data && st.data.enabled);
      sw.disabled = true;
      call('studentconfig', { on: on ? 'off' : 'on' }).then(function (j) {
        if (st.data) st.data.enabled = !!j.enabled;
        pull();
      }, function (e) { sw.disabled = false; st.err = e.message || t('noNet'); render(); });
    });

    var course = document.getElementById('rgCourse');
    if (course) course.addEventListener('input', function () { st.course = course.value; });
    [].forEach.call(document.querySelectorAll('[data-name]'), function (b) {
      b.addEventListener('click', function () {
        st.course = b.getAttribute('data-name') || '';
        lsSet(LS_COURSE, st.course);
        render();
      });
    });
    var type = document.getElementById('rgType');
    if (type) type.addEventListener('change', function () { st.type = type.value; lsSet(LS_TYPE, st.type); });
    [].forEach.call(document.querySelectorAll('[data-min]'), function (b) {
      b.addEventListener('click', function () { st.minutes = Number(b.getAttribute('data-min')); render(); });
    });
    var hall = document.getElementById('rgHall');
    if (hall) hall.addEventListener('click', function () { st.hall = !st.hall; render(); });
    var oc = document.getElementById('rgOpenConfirm');
    if (oc) oc.addEventListener('click', function () {
      var reg = regWindow();
      if (!reg) return;
      oc.disabled = true;
      /* The confirmation round carries the same hall as the lecture it belongs
         to, so a tap in it is judged by the same radius. */
      var nowMs = Date.now();
      var payload = {
        stage: 'confirm',
        lecture: reg.window.key,
        course: reg.window.course,
        type: reg.window.type,
        day: reg.window.day || '',
        date: reg.window.date,
        opensAt: new Date(nowMs).toISOString(),
        closesAt: new Date(nowMs + st.minutes * 60000).toISOString(),
        hall: 'yes',
        radius: 120
      };
      var go = function (pos) {
        if (pos) { payload.lat = pos.lat; payload.lng = pos.lng; }
        call('openwindow', { data: JSON.stringify(payload) }).then(function () { pull(); },
          function (e) { oc.disabled = false; st.err = e.code === 'NO_PLACE' ? t('noGeo') : (e.message || t('noNet')); render(); });
      };
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(function (pos) { go({ lat: pos.coords.latitude, lng: pos.coords.longitude }); },
          function () { go(null); }, { enableHighAccuracy: true, timeout: 8000 });
      } else { go(null); }
    });
    var cor = document.getElementById('rgOpenCorr');
    if (cor) cor.addEventListener('click', function () { st.corr = !st.corr; render(); });
    [].forEach.call(document.querySelectorAll('[data-corr]'), function (b) {
      b.addEventListener('click', function () {
        var reg = regWindow();
        if (!reg) return;
        b.disabled = true;
        call('correct', { lecture: reg.window.key, student: b.getAttribute('data-corr'), state: b.getAttribute('data-state') })
          .then(function () { pull(); }, function (e) { b.disabled = false; st.err = e.message || t('noNet'); render(); });
      });
    });
    var openBtn = document.getElementById('rgOpen');
    if (openBtn) openBtn.addEventListener('click', openWindow);
    var refresh = document.getElementById('rgRefresh');
    if (refresh) refresh.addEventListener('click', function () { pull(); });
    [].forEach.call(document.querySelectorAll('[data-close]'), function (b) {
      b.addEventListener('click', function () {
        b.disabled = true;
        call('closewindow', { window: b.getAttribute('data-close') }).then(function () { pull(); },
          function (e) { b.disabled = false; st.err = e.message || t('noNet'); render(); });
      });
    });
    [].forEach.call(document.querySelectorAll('[data-confirm]'), function (b) {
      b.addEventListener('click', function () {
        b.disabled = true;
        b.textContent = t('confirmBusy');
        call('confirmreg', { window: b.getAttribute('data-confirm') }).then(function (j) {
          st.done = Number(j.added) || 0;
          st.msg = '';
          pull();
        }, function (e) {
          b.disabled = false;
          st.done = null;
          st.msg = e.code === 'STILL_OPEN' ? t('confirmFirst') : (e.message || t('noNet'));
          render();
        });
      });
    });
    [].forEach.call(document.querySelectorAll('[data-draw]'), function (b) {
      b.addEventListener('click', function () {
        b.disabled = true;
        call('spotdraw', { data: JSON.stringify({ window: b.getAttribute('data-draw'), n: 10 }) }).then(function (j) {
          if (!j.count) { st.spot = null; render(); return; }
          st.spot = j; st.spotIdx = 0;
          pull();
        }, function (e) { b.disabled = false; st.err = e.message || t('noNet'); render(); });
      });
    });
    var next = document.getElementById('rgNext');
    if (next) next.addEventListener('click', function () {
      if (st.spot && st.spotIdx + 1 < st.spot.students.length) { st.spotIdx++; render(); }
      else { st.spot = null; render(); }
    });
    var prev = document.getElementById('rgPrev');
    if (prev) prev.addEventListener('click', function () { if (st.spotIdx > 0) { st.spotIdx--; render(); } });

    if (st.tick) { clearInterval(st.tick); st.tick = null; }
    var leftEl = document.getElementById('rgLeft');
    if (leftEl) {
      var closes = leftEl.getAttribute('data-closes');
      st.tick = setInterval(function () {
        var el = document.getElementById('rgLeft');
        if (!el) { clearInterval(st.tick); st.tick = null; return; }
        el.textContent = left(closes);
      }, 1000);
    }
    if (st.timer) { clearInterval(st.timer); st.timer = null; }
    /* How often the screen asks for the names. While a window is open the
       doctor is watching students tap, so it asks every 3 seconds and a name
       lands in front of him in about a second and a half instead of up to
       twelve; when nothing is open there is nothing to watch, so it falls back
       to the slow beat and leaves the network alone. */
    if (st.key && st.doc) {
      var beat = windowOpenNow() ? 3000 : 12000;
      st.timer = setInterval(function () {
        if (document.hidden) return;
        pull(true);
      }, beat);
      /* Coming back to the tab is the moment he looks at it: ask at once
         rather than wait for the next beat. */
      if (!st.onShow) {
        st.onShow = function () { if (!document.hidden && st.key && st.doc) pull(true); };
        document.addEventListener('visibilitychange', st.onShow);
      }
    }
  }

  function openWindow() {
    /* The hall is compulsory: without it there is no radius, and every tap
       would count. */
    if (!st.hall) { st.err = t('needHall'); render(); return; }
    var course = String(st.course || '').trim();
    if (!course) {
      var el = document.getElementById('rgCourse');
      if (el) el.focus();
      return;
    }
    lsSet(LS_COURSE, course);
    st.busy = 'open';
    render();
    var nowMs = Date.now();
    var send = function (pos) {
      var payload = {
        course: course,
        type: st.type,
        day: '',
        date: new Date().toISOString().slice(0, 10),
        opensAt: new Date(nowMs).toISOString(),
        closesAt: new Date(nowMs + st.minutes * 60000).toISOString(),
        hall: st.hall ? 'yes' : 'no',
        radius: 120
      };
      if (st.hall && pos) { payload.lat = pos.lat; payload.lng = pos.lng; }
      call('openwindow', { data: JSON.stringify(payload) }).then(function () {
        st.busy = '';
        pull();
      }, function (e) {
        st.busy = '';
        st.err = e.code === 'NO_PLACE' ? t('noGeo') : (e.message || t('noNet'));
        render();
      });
    };
    if (!st.hall || !navigator.geolocation) { send(null); return; }
    var done = false;
    var finish = function (p) { if (done) return; done = true; send(p); };
    setTimeout(function () { finish(null); }, 8000);
    navigator.geolocation.getCurrentPosition(function (p) {
      finish({ lat: p.coords.latitude, lng: p.coords.longitude });
    }, function () { finish(null); }, { enableHighAccuracy: true, timeout: 7000, maximumAge: 60000 });
  }

  function applyTheme() {
    var pref = themePref();
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }

  render();
  if (st.key && st.doc) pull();
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(function () { });
  }
})();
