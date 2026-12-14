/* ---------------------------------------------------------------------------
   The student page.

   One job: the student taps «أنا هنا» while the doctor's lecture is open for
   registration. No code, no scan. The tap is taken on the phone with its own
   time and place, kept there if there is no connection, and sent when the
   connection comes back. The server decides: inside the window or not, inside
   the hall or not, and whether this phone already registered someone else in
   the same lecture.

   Nothing secret lives here: the two actions this page calls need no App Key,
   and no answer from the server carries a roster or another student's name.
   --------------------------------------------------------------------------- */
(function () {
  var B = window.STUDENT_BRAND || {};
  var LS_ME = 'st.me.v1';
  var LS_DEV = 'st.device.v1';
  var LS_Q = 'st.queue.v1';
  var LS_WIN = 'st.windows.v1';
  var LS_LAST = 'st.last.v1';
  var LS_LANG = 'att.lang.v1';
  var LS_THEME = 'att.theme.v1';
  var API_OVERRIDE = 'st.api.v1';

  /* ---------- small helpers ---------- */
  function lsGet(k, d) {
    var v;
    try { v = localStorage.getItem(k); } catch (e) { return d; }
    if (v == null) return d;
    try { return JSON.parse(v); } catch (e) { return v; }
  }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }
  /* Language and theme are the app's own keys, and the app stores them as plain
     strings. They are read and written the same way here, so one device keeps
     one setting and neither build fights the other. */
  function rawGet(k, d) { try { var v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } }
  function rawSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { } }
  function lang() { return rawGet(LS_LANG, 'ar') === 'en' ? 'en' : 'ar'; }
  function theme() { var t = rawGet(LS_THEME, 'auto'); return (t === 'light' || t === 'dark') ? t : 'auto'; }
  function api() {
    var o = lsGet(API_OVERRIDE, '');
    return String(o || B.api || '').trim();
  }
  function deviceId() {
    var d = lsGet(LS_DEV, '');
    if (d) return d;
    var r = '';
    try {
      if (window.crypto && crypto.randomUUID) r = crypto.randomUUID();
    } catch (e) { }
    if (!r) r = 'd-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10);
    lsSet(LS_DEV, r);
    return r;
  }

  /* Every word the page says, in both languages. */
  var S = {
    title: ['تسجيل الحضور', 'Attendance'],
    id: ['رقم الطالب', 'Student ID'],
    name: ['الاسم', 'Your name'],
    idPh: ['اكتب رقمك', 'Type your ID'],
    namePh: ['اكتب اسمك', 'Type your name'],
    save: ['متابعة', 'Continue'],
    needId: ['اكتب رقم الطالب', 'Type your student ID'],
    needName: ['اكتب اسمك', 'Type your name'],
    here: ['أنا هنا', 'I am here'],
    hereHint: ['اضغط وأنت في القاعة', 'Tap while you are in the hall'],
    noWindow: ['مفيش محاضرة مفتوحة للتسجيل دلوقتي.', 'No lecture is open for registration right now.'],
    openIn: ['التسجيل يفتح بعد', 'registration opens in'],
    noWindowHint: ['لو الدكتور فتح التسجيل، اسحب الصفحة تحت عشان تتحدث.', 'If the doctor has opened it, pull the page down to refresh.'],
    openNow: ['التسجيل مفتوح', 'Registration open'],
    closesIn: ['يقفل بعد', 'closes in'],
    waiting: ['مستنية النت', 'waiting for the network'],
    tapsWaiting: ['تسجيل مستني يتبعت', 'tap waiting to send'],
    tapsWaitingPl: ['تسجيلات مستنية تتبعت', 'taps waiting to send'],
    sentOk: ['تم تسجيل حضورك', 'You are registered'],
    sentUnconfirmed: ['تم التسجيل، من غير تأكيد المكان', 'Registered, place not confirmed'],
    confirmedLine: ['جوه نطاق القاعة', 'inside the hall'],
    unconfirmedLine: ['إنت مش جوه نطاق القاعة، فمش هيتحسب حضور. اقرب من القاعة واضغط تاني.', 'you are not inside the hall radius, so it does not count as attendance. move closer and press again.'],
    lateLine: ['وصل بعد قفل التسجيل، واتحسب بوقت الضغط', 'arrived after the window closed; counted by the tap time'],
    distance: ['المسافة من القاعة', 'distance from the hall'],
    meter: ['متر', 'm'],
    refused: ['التسجيل مرفوض', 'Registration refused'],
    rDevice: ['الموبايل ده سجّل طالب تاني في المحاضرة دي. استخدم موبايلك.', 'This phone already registered another student in this lecture. Use your own phone.'],
    rWindow: ['الوقت خلص. الضغط كان بعد قفل التسجيل.', 'The window was closed when you tapped.'],
    rClosed: ['التسجيل مقفول.', 'Registration is closed.'],
    rUnknown: ['الرقم ده مش في قايمة الطلبة. راجع رقمك.', 'That ID is not on the students list. Check it.'],
    rDup: ['انت متسجل بالفعل في المحاضرة دي.', 'You are already registered in this lecture.'],
    rOff: ['التسجيل الذاتي مش متاح دلوقتي.', 'Self registration is not available right now.'],
    rOther: ['حصلت مشكلة، جرّب تاني.', 'Something went wrong, try again.'],
    clockWarn: ['ساعة الموبايل مش مظبوطة. صحّح الوقت.', 'Your phone clock is off. Fix the time.'],
    who: ['انت مسجل باسم', 'Registered as'],
    change: ['تغيير', 'Change'],
    refresh: ['تحديث', 'Refresh'],
    offline: ['مفيش نت. الضغط اتحفظ على الموبايل.', 'No connection. The tap is saved on your phone.'],
    sending: ['بيتبعت…', 'Sending…'],
    place: ['مكان', 'Place'],
    day: ['اليوم', 'Day']
  };
  function t(k) { var p = S[k]; if (!p) return k; return lang() === 'ar' ? p[0] : p[1]; }

  /* ---------- state ---------- */
  var state = {
    me: lsGet(LS_ME, null),
    windows: lsGet(LS_WIN, []),
    chosen: '',
    busy: false,
    fetching: false,
    last: lsGet(LS_LAST, null),
    offline: false,
    clockWarn: false,
    skew: 0,
    formId: '',
    formName: '',
    formErr: ''
  };

  function queue() { var q = lsGet(LS_Q, []); return Array.isArray(q) ? q : []; }
  function setQueue(q) { lsSet(LS_Q, q); }

  /* ---------- time ---------- */
  function parseAt(v) { var n = Date.parse(v); return isNaN(n) ? 0 : n; }
  function mmss(ms) {
    if (ms < 0) ms = 0;
    var s = Math.round(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function liveWindow() {
    var now = Date.now(), out = [];
    state.windows.forEach(function (w) {
      if (parseAt(w.opensAt) <= now && parseAt(w.closesAt) > now) out.push(w);
    });
    return out;
  }
  /* A window that has not opened yet, so the page can say when instead of
     pretending there is nothing. */
  function nextWindow() {
    var now = Date.now(), best = null;
    state.windows.forEach(function (w) {
      var o = parseAt(w.opensAt);
      if (o > now && parseAt(w.closesAt) > now && (!best || o < parseAt(best.opensAt))) best = w;
    });
    return best;
  }
  function chosenWindow() {
    var open = liveWindow();
    if (!open.length) return null;
    for (var i = 0; i < open.length; i++) if (open[i].key === state.chosen) return open[i];
    return open[0];
  }

  /* ---------- the server ---------- */
  function apiUrl() { return api(); }
  function getOpen() {
    var u = apiUrl();
    if (!u) return Promise.reject(new Error('no api'));
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return fetch(u + join + 'action=student_open&t=' + Date.now(), { method: 'GET', cache: 'no-store' })
      .then(function (r) { return r.json(); })
      .then(function (j) {
        if (!j || !j.ok) throw new Error((j && j.error) || 'bad answer');
        state.offline = false;
        if (j.now) {
          var skew = Date.now() - Number(j.now);
          state.skew = skew;
          state.clockWarn = Math.abs(skew) > 120000;
        }
        state.windows = (j.windows || []).map(function (w) {
          return {
            key: String(w.key), course: w.course || '', type: w.type || '',
            day: w.day || '', date: w.date || '',
            opensAt: w.opensAt || '', closesAt: w.closesAt || '',
            hall: !!w.hall, level: w.level || '', group: w.group || ''
          };
        });
        lsSet(LS_WIN, state.windows);
        return state.windows;
      }, function (e) {
        state.offline = true;
        throw e;
      });
  }
  function send(rec) {
    var u = apiUrl();
    if (!u) return Promise.reject(new Error('no api'));
    var payload = { action: 'student_checkin' };
    for (var k in rec) if (Object.prototype.hasOwnProperty.call(rec, k)) payload[k] = rec[k];
    var body = JSON.stringify(payload);
    var join = u.indexOf('?') < 0 ? '?' : '&';
    return fetch(u, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body })
      .then(function (r) { return r.json(); })
      .catch(function () {
        return fetch(u + join + 'action=student_checkin&data=' + encodeURIComponent(body), { method: 'GET' })
          .then(function (r) { return r.json(); });
      });
  }

  /* ---------- flushing the taps taken offline ---------- */
  var flushing = false;
  function flush() {
    if (flushing) return;
    var q = queue();
    if (!q.length) { render(); return; }
    if (!apiUrl() || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
      state.offline = true;
      render();
      return;
    }
    flushing = true;
    var rec = q[0];
    send(rec).then(function (j) {
      flushing = false;
      if (j && j.ok) {
        state.last = {
          at: Date.now(), status: j.status || 'unconfirmed', late: !!j.late,
          distance: (j.distance == null ? null : j.distance), sessionKey: rec.sessionKey,
          course: rec.course || '', name: rec.name || ''
        };
        lsSet(LS_LAST, state.last);
        setQueue(queue().filter(function (x) { return x.id !== rec.id; }));
        render();
        flush();
        return;
      }
      var code = (j && j.code) || '';
      if (code === 'NETWORK' || code === '') { state.offline = true; render(); return; }
      /* A real refusal is final: it leaves the queue and is shown as it is. */
      state.last = { at: Date.now(), refused: code, message: (j && j.error) || '' };
      lsSet(LS_LAST, state.last);
      setQueue(queue().filter(function (x) { return x.id !== rec.id; }));
      render();
      flush();
    }, function () {
      flushing = false;
      state.offline = true;
      render();
    });
  }

  /* ---------- taking the tap ---------- */
  function position() {
    return new Promise(function (resolve) {
      if (!navigator.geolocation) return resolve(null);
      var done = false;
      var finish = function (v) { if (!done) { done = true; resolve(v); } };
      setTimeout(function () { finish(null); }, 8000);
      navigator.geolocation.getCurrentPosition(function (p) {
        finish({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy || 0) });
      }, function () { finish(null); }, { enableHighAccuracy: true, timeout: 7000, maximumAge: 30000 });
    });
  }
  function tap() {
    if (state.busy) return;
    var w = chosenWindow();
    if (!w) return;
    state.busy = true;
    render();
    position().then(function (pos) {
      var rec = {
        id: 't-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        sessionKey: w.key,
        course: w.course || '',
        studentId: String(state.me.id || ''),
        name: String(state.me.name || ''),
        deviceId: deviceId(),
        tapAt: new Date().toISOString(),
        skewMs: state.skew || 0,
        lat: pos ? pos.lat : null,
        lng: pos ? pos.lng : null,
        accuracy: pos ? pos.accuracy : null
      };
      var q = queue();
      q.push(rec);
      setQueue(q);
      state.busy = false;
      render();
      flush();
    });
  }

  /* ---------- screens ---------- */
  function el(id) { return document.getElementById(id); }
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  /* the same sun and moon the doctor app draws, so the two look like one product */
  function THEME_ICON() {
    var dark = document.documentElement.getAttribute('data-theme') === 'dark';
    return dark
      ? '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4l1.6 1.6M17 17l1.6 1.6M5.4 18.6l1.6-1.6M17 7l1.6-1.6"/></g></svg>'
      : '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20.4 14.6A8.6 8.6 0 0 1 9.4 3.6a8.6 8.6 0 1 0 11 11Z"/></g></svg>';
  }
  function head() {
    var ar = lang() === 'ar';
    return '<div class="st-head">' +
      '<span class="st-mark">' +
        '<img class="st-mark-light" src="' + esc(B.badgeTile || B.badge || '') + '" alt="">' +
        '<img class="st-mark-dark" src="' + esc(B.badgeTileDark || B.badgeTile || B.badge || '') + '" alt="">' +
      '</span>' +
      '<span class="st-names"><b>' + esc(ar ? (B.nameAr || '') : (B.nameEn || '')) + '</b>' +
        '<span>' + esc(ar ? (B.universityAr || '') : (B.universityEn || '')) + '</span></span>' +
      '<span class="st-sw">' +
        '<button type="button" id="swLang" aria-label="Language">' + (ar ? 'EN' : 'ع') + '</button>' +
        '<button type="button" id="swTheme" aria-label="Theme">' + THEME_ICON() + '</button>' +
      '</span></div>';
  }
  function identity() {
    return '<div class="st-card">' +
      '<h1>' + esc(t('title')) + '</h1>' +
      '<p>' + (lang() === 'ar' ? 'أول مرة بس: اكتب رقمك واسمك، والصفحة تفتكرهم بعد كده.' : 'First time only: type your ID and name, and the page remembers them.') + '</p>' +
      '<label class="st-label" for="stId">' + esc(t('id')) + '</label>' +
      '<input id="stId" type="text" inputmode="numeric" autocomplete="off" placeholder="' + esc(t('idPh')) + '" value="' + esc(state.formId) + '">' +
      '<label class="st-label" for="stName">' + esc(t('name')) + '</label>' +
      '<input id="stName" type="text" autocomplete="off" placeholder="' + esc(t('namePh')) + '" value="' + esc(state.formName) + '">' +
      (state.formErr ? '<p style="color:var(--red)">' + esc(state.formErr) + '</p>' : '') +
      '<button class="st-btn" type="button" id="stSave">' + esc(t('save')) + '</button>' +
      '</div>';
  }
  function resultCard() {
    var r = state.last;
    if (!r) return '';
    if (r.refused) {
      var key = { DEVICE_USED: 'rDevice', OUT_OF_WINDOW: 'rWindow', CLOSED: 'rClosed', UNKNOWN_STUDENT: 'rUnknown', DUPLICATE: 'rDup', DISABLED: 'rOff' }[r.refused] || 'rOther';
      return '<div class="st-card"><div class="st-result bad"><span class="st-dot"></span><div>' +
        '<b>' + esc(t('refused')) + '</b><span>' + esc(t(key)) + '</span></div></div></div>';
    }
    var ok = r.status === 'confirmed';
    var bits = [];
    if (ok) bits.push(t('confirmedLine'));
    else bits.push(t('unconfirmedLine'));
    if (r.distance != null) bits.push(t('distance') + ': ' + Math.round(r.distance) + ' ' + t('meter'));
    if (r.late) bits.push(t('lateLine'));
    return '<div class="st-card"><div class="st-result ' + (ok ? 'ok' : 'warn') + '"><span class="st-dot"></span><div>' +
      '<b>' + esc(ok ? t('sentOk') : t('sentUnconfirmed')) + '</b>' +
      '<span>' + esc(bits.join(' · ')) + '</span></div></div></div>';
  }
  function queueStrip() {
    var n = queue().length;
    if (!n) return '';
    return '<div class="st-queue"><span class="st-qdot"></span><span><b>' + n + '</b> ' + esc(n === 1 ? t('tapsWaiting') : t('tapsWaitingPl')) +
      (state.offline ? ' · ' + esc(t('offline')) : '') + '</span></div>';
  }
  function mainCard() {
    var open = liveWindow();
    var w = chosenWindow();
    var choices = '';
    if (open.length > 1) {
      choices = '<div class="st-choices">' + open.map(function (x) {
        var lab = (x.course || '') + (x.type ? ' · ' + x.type : '') + (x.day ? ' · ' + t('day') + ' ' + x.day : '');
        return '<button type="button" class="st-choice' + (w && w.key === x.key ? ' on' : '') + '" data-win="' + esc(x.key) + '">' + esc(lab) + '</button>';
      }).join('') + '</div>';
    }
    var line = w
      ? '<div class="st-open stack"><b dir="auto">' + esc((w.course || '') + (w.type ? ' · ' + w.type : '')) + '</b>' +
        '<span id="stClock">' + esc(t('closesIn')) + ' ' + mmss(parseAt(w.closesAt) - Date.now()) + '</span></div>'
      : (function () {
          var nx = nextWindow();
          if (nx) return '<div class="st-open stack"><b dir="auto">' + esc((nx.course || '') + (nx.type ? ' · ' + nx.type : '')) + '</b>' +
            '<span>' + esc(t('openIn')) + ' ' + mmss(parseAt(nx.opensAt) - Date.now()) + '</span></div>' +
            '<p class="st-note">' + esc(t('noWindowHint')) + '</p>';
          return '<p>' + esc(t('noWindow')) + '</p><p class="st-note">' + esc(t('noWindowHint')) + '</p>';
        })();
    return '<div class="st-card">' + line + choices +
      '<button class="st-here" type="button" id="stHere"' + (w && !state.busy ? '' : ' disabled') + '>' +
        esc(t('here')) + '<small>' + esc(t('hereHint')) + '</small></button>' +
      (state.clockWarn ? '<p class="st-warn">' + esc(t('clockWarn')) + '</p>' : '') +
      '</div>';
  }
  function footCard() {
    var me = state.me;
    return '<div class="st-card">' +
      '<div class="st-open"><b>' + esc(t('who')) + ' ' + esc(me.name) + '</b>' +
        '<button type="button" class="st-choice" id="stChange">' + esc(t('change')) + '</button></div>' +
      '<p class="st-note">' + esc(t('id')) + ': ' + esc(me.id) + '</p>' +
      '</div>';
  }

  function render() {
    var ar = lang() === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    var app = el('app');
    if (!state.me) {
      app.innerHTML = head() + identity() + '<p class="st-foot">' + esc((ar ? B.nameAr : B.nameEn) || '') + ' · SigmaTrack</p>';
      bindForm();
      return;
    }
    app.innerHTML = head() + queueStrip() + mainCard() + resultCard() + footCard() +
      '<p class="st-foot">' + esc((ar ? B.nameAr : B.nameEn) || '') + ' · SigmaTrack</p>';
    bindMain();
  }

  function bindForm() {
    var save = el('stSave');
    if (save) save.addEventListener('click', function () {
      var id = String((el('stId') || {}).value || '').trim();
      var nm = String((el('stName') || {}).value || '').trim();
      state.formId = id; state.formName = nm;
      if (!id) { state.formErr = t('needId'); return render(); }
      if (!nm) { state.formErr = t('needName'); return render(); }
      state.formErr = '';
      state.me = { id: id, name: nm };
      lsSet(LS_ME, state.me);
      render();
      refresh();
    });
    [el('stId'), el('stName')].forEach(function (inp) {
      if (!inp) return;
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); if (el('stSave')) el('stSave').click(); } });
    });
    bindSwitches();
  }
  function bindMain() {
    var here = el('stHere');
    if (here) here.addEventListener('click', tap);
    var ch = el('stChange');
    if (ch) ch.addEventListener('click', function () {
      state.me = null; lsSet(LS_ME, null); state.last = null; lsSet(LS_LAST, null);
      render();
    });
    [].forEach.call(document.querySelectorAll('[data-win]'), function (b) {
      b.addEventListener('click', function () {
        state.chosen = b.getAttribute('data-win');
        render();
      });
    });
    bindSwitches();
  }
  function bindSwitches() {
    var l = el('swLang');
    if (l) l.addEventListener('click', function () {
      rawSet(LS_LANG, lang() === 'ar' ? 'en' : 'ar');
      render();
    });
    var th = el('swTheme');
    if (th) th.addEventListener('click', function () {
      var dark = document.documentElement.getAttribute('data-theme') === 'dark';
      rawSet(LS_THEME, dark ? 'light' : 'dark');
      applyTheme();
      render();
    });
  }

  /* ---------- boot ---------- */
  function applyTheme() {
    var pref = theme();
    var dark = pref === 'dark' || (pref === 'auto' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
  }
  function refresh() {
    if (!state.me) return;
    if (state.fetching) return;
    state.fetching = true;
    getOpen().then(function () {
      state.fetching = false;
      render();
    }, function () {
      state.fetching = false;
      render();
    });
  }

  applyTheme();
  render();
  if (state.me) refresh();
  flush();

  /* the queue drains itself: on reconnect, when the page is shown, and on a
     slow beat while anything is waiting */
  window.addEventListener('online', function () { state.offline = false; flush(); refresh(); });
  window.addEventListener('offline', function () { state.offline = true; render(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { flush(); if (state.me) refresh(); }
  });
  setInterval(function () {
    if (queue().length) flush();
    var w = chosenWindow();
    var c = el('stClock');
    if (w && c) c.textContent = t('closesIn') + ' ' + mmss(parseAt(w.closesAt) - Date.now());
  }, 5000);
  setInterval(function () { if (state.me) refresh(); }, 60000);

  /* the page itself opens offline, on its own cache */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(function () { });
  }
})();
