/* ---------------------------------------------------------------------------
   The student page.

   One job: the student taps «أنا هنا» while the doctor's lecture is open for
   registration. No code, no scan. The tap is taken on the phone with its own
   time and place, and it is judged by those two, never by the moment it
   reaches the server.

   The page works with no connection. A tap taken in a hall with no signal is
   kept on the phone and sent by itself when the signal comes back, and the
   student is shown that it is saved and waiting, not that something failed.
   The lecture he can tap for is the one the server last said was open, kept on
   the phone with the server's clock, so the countdown he reads is the real one
   even with no network. The server still decides: inside the window or not by
   the tap time, inside the hall or not by the tap's own place, and whether this
   phone already registered someone else in the same lecture. A tap with no
   place at all is kept and marked for the doctor to look at.

   Nothing secret lives here: the two actions this page calls need no App Key,
   and no answer from the server carries a roster or another student's name.
   --------------------------------------------------------------------------- */
(function () {
  var B = window.STUDENT_BRAND || {};
  var LS_ME = 'st.me.v1';
  var LS_DEV = 'st.device.v1';
  var LS_Q = 'st.queue.v1';
  var LS_WIN = 'st.windows.v1';
  var LS_WINAT = 'st.windowsAt.v1';
  var LS_SKEW = 'st.skew.v1';
  var LS_NAMES = 'st.names.v1';
  var LS_LAST = 'st.last.v1';
  var LS_LANG = 'att.lang.v1';
  var LS_THEME = 'att.theme.v1';
  var API_OVERRIDE = 'st.api.v1';

  /* A saved window list older than this is history, not a lecture. Half a day
     is longer than any lecture and shorter than "last week". */
  var CACHE_MAX = 12 * 3600 * 1000;
  /* A skew measured longer ago than this is not trusted: the phone's clock may
     have been set since. */
  var SKEW_MAX = 24 * 3600 * 1000;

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
  /* The names this phone has already checked against the list. A student who
     registered before sees his own name with no connection; a phone that has
     never been online shows none, and the roster names him when the tap
     uploads. Nothing else about the list is kept here. */
  function cachedName(id) {
    var m = lsGet(LS_NAMES, {});
    if (!m || typeof m !== 'object') return '';
    return String(m[String(id || '').toLowerCase()] || '');
  }
  function rememberName(id, name) {
    if (!id || !name) return;
    var m = lsGet(LS_NAMES, {});
    if (!m || typeof m !== 'object') m = {};
    m[String(id).toLowerCase()] = String(name);
    var keys = Object.keys(m);
    for (var i = 0; i < keys.length - 40; i++) delete m[keys[i]];
    lsSet(LS_NAMES, m);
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
    confirmTitle: ['تأكيد', 'Confirmation'],
    confirmBtn: ['أكدت حضوري', 'I am still here'],
    confirmHint: ['اضغط تاني عشان تتأكد إنك موجود', 'Tap again to confirm you are here'],
    checking: ['بنتأكد من رقمك…', 'Checking your number…'],
    whoAsk: ['انت', 'Are you'],
    whoYes: ['أيوه، أنا', 'Yes, that is me'],
    notOnList: ['الرقم ده مش في القايمة، راجع رقمك', 'That number is not on the list, check it'],
    onlyId: ['اكتب رقمك، والاسم بييجي من القايمة.', 'Type your number; the name comes from the list.'],
    hereHint: ['اضغط وأنت في القاعة', 'Tap while you are in the hall'],
    noWindow: ['مفيش محاضرة مفتوحة دلوقتي.', 'No lecture is open right now.'],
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
    noPlaceLine: ['اتسجل من غير موقع، والدكتور هيراجعه. لو تقدر تفتح الموقع وتضغط تاني، يبقى أحسن.', 'saved with no location; the doctor will review it. If you can turn location on and tap again, that is better.'],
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
    day: ['اليوم', 'Day'],
    /* the offline mode */
    savedTitle: ['اتسجل على موبايلك', 'Saved on your phone'],
    savedWait: ['مستني الرفع', 'waiting to upload'],
    savedWaitHint: ['هيترفع لوحده أول ما النت يرجع. سيب الصفحة مفتوحة أو ارجع لها.', 'It uploads by itself as soon as the network is back. Leave this page open or come back to it.'],
    savedPlace: ['الموقع اتسجل مع وقت الضغط', 'the place was saved with the tap time'],
    savedNoPlace: ['من غير موقع — الدكتور هيراجعه', 'no location; the doctor will review it'],
    uploadNow: ['ارفع دلوقتي', 'Upload now'],
    uploading: ['بيرفع…', 'Uploading…'],
    offlineOpen: ['التسجيل مفتوح · من غير نت', 'Registration open · no network'],
    offlineHint: ['اضغط وأنت في القاعة. بيتحفظ على موبايلك ويتحسب بوقت الضغط.', 'Tap while you are in the hall. It is saved on your phone and counted by the tap time.'],
    offlineNone: ['مفيش نت، ومفيش محاضرة محفوظة على الموبايل ده.', 'No network, and no lecture saved on this phone.'],
    offlineNoneHint: ['افتح الصفحة مرة والنت شغال قبل المحاضرة، وبعد كده هتشتغل من غير نت.', 'Open this page once with the network on before the lecture; after that it works with no network.'],
    cachedName: ['الاسم محفوظ على الموبايل من آخر مرة', 'name saved on this phone from last time'],
    nameLater: ['من غير نت: الاسم بيتأكد من القايمة وقت الرفع.', 'No network: the name is checked against the list when it uploads.'],
    already: ['انت متسجل في المحاضرة دي، والتسجيل مستني الرفع.', 'You are registered in this lecture; it is waiting to upload.'],
    alreadySent: ['انت متسجل بالفعل في المحاضرة دي.', 'You are already registered in this lecture.'],
    /* the student's own instructions: what the page does, and what to do when
       it refuses. Five lines, no more: a student reads this in the hall. */
    guideLink: ['إزاي أسجّل حضوري؟', 'How do I register?'],
    guideHide: ['تمام، فهمت', 'Got it'],
    guideTitle: ['إزاي أسجّل حضوري', 'How to register'],
    g1: ['افتح اللينك اللي الأدمن بعته لك، واكتب رقمك. الاسم بييجي من قايمة الطلبة، مش بتكتبه.',
      'Open the link the admin sent you and type your number. The name comes from the students list; you do not type it.'],
    g2: ['لازم تكون جوه القاعة. لو إنت بره النطاق، الضغط مش هيتحسب حضور.',
      'You have to be inside the hall. Outside the radius the tap does not count as attendance.'],
    g3: ['اضغط «أنا هنا» وأنت جوه القاعة. وقت الضغط ومكانه بيتسجلوا مع بعض.',
      'Press “I am here” while you are inside the hall. The tap time and place are saved together.'],
    g4: ['لو النت مقطوع، الضغط بيتحفظ على موبايلك وبيترفع لوحده أول ما النت يرجع.',
      'With no network the tap is saved on your phone and uploads by itself as soon as the network comes back.'],
    g5: ['رقمك مش موجود أو الاسم غلط؟ كلّم الأدمن. إنت مش بتقدر تعدّل القايمة من هنا.',
      'Your number is missing or the name is wrong? Ask the admin. You cannot change the list from here.']
  };
  function t(k) { var p = S[k]; if (!p) return k; return lang() === 'ar' ? p[0] : p[1]; }

  /* ---------- state ---------- */
  function loadSkew() {
    var s = lsGet(LS_SKEW, null);
    if (!s || typeof s !== 'object') return 0;
    var at = Number(s.at || 0), v = Number(s.ms || 0);
    if (!at || !isFinite(v) || Date.now() - at > SKEW_MAX) return 0;
    return v;
  }
  var state = {
    me: lsGet(LS_ME, null),
    windows: lsGet(LS_WIN, []),
    /* True only after the server answered in this visit. A window saved on the
       phone is used when the server cannot be reached, and the page says so:
       the cached copy is the last thing the server said, not a guess. */
    fresh: false,
    /* Whether the server has been asked in this visit and did not answer. Until
       it has, a page that thinks it is online waits for it, exactly as before;
       the saved list is for a page that knows it has no connection. */
    tried: false,
    /* The connection, as this page has last seen it. */
    net: true,
    chosen: '',
    busy: false,
    fetching: false,
    last: lsGet(LS_LAST, null),
    clockWarn: false,
    skew: loadSkew(),
    retryAt: 0,
    tries: 0,
    sending: false,
    queueMsg: '',
    formId: '',
    formName: '',
    who: { id: '', name: '', state: '', timer: null },
    formErr: ''
  };
  state.net = (typeof navigator === 'undefined' || navigator.onLine !== false);

  function queue() { var q = lsGet(LS_Q, []); return Array.isArray(q) ? q : []; }
  function setQueue(q) { lsSet(LS_Q, q); }
  function queuedFor(sessionKey, studentId) {
    var q = queue();
    for (var i = 0; i < q.length; i++) {
      if (String(q[i].sessionKey) === String(sessionKey) && String(q[i].studentId) === String(studentId)) return q[i];
    }
    return null;
  }

  /* ---------- time ---------- */
  function parseAt(v) { var n = Date.parse(v); return isNaN(n) ? 0 : n; }
  /* The server's clock, kept from the last answer. The window is the server's
     window, so the countdown a student reads with no connection is measured on
     the same clock the server will judge him by. */
  function serverNow() { return Date.now() - (Number(state.skew) || 0); }
  function mmss(ms) {
    if (ms < 0) ms = 0;
    var s = Math.round(ms / 1000), m = Math.floor(s / 60);
    s = s % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }
  function hm(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  /* The windows this phone may offer right now. With an answer from the server
     they are its own list. A page that knows it has no connection falls back to
     the list the server last gave, and only while that list is still worth
     trusting; every window is then judged on the server's clock, so a lecture
     whose time has passed is not offered. A page that has not asked yet shows
     nothing as open, exactly as before. */
  function cachedOk() {
    var at = Number(lsGet(LS_WINAT, 0)) || 0;
    return !!at && (Date.now() - at) <= CACHE_MAX;
  }
  function usableWindows() {
    if (state.fresh) return state.windows || [];
    if (!cachedOk()) return [];
    if (state.net && !state.tried) return [];
    return state.windows || [];
  }
  function liveWindow() {
    var now = serverNow(), out = [];
    usableWindows().forEach(function (w) {
      if (parseAt(w.opensAt) <= now && parseAt(w.closesAt) > now) out.push(w);
    });
    return out;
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
        state.net = true;
        state.fresh = true;
        if (j.now) {
          var skew = Date.now() - Number(j.now);
          state.skew = skew;
          lsSet(LS_SKEW, { ms: skew, at: Date.now() });
          state.clockWarn = Math.abs(skew) > 120000;
        }
        state.windows = (j.windows || []).map(function (w) {
          return {
            key: String(w.key), course: w.course || '', type: w.type || '',
            day: w.day || '', date: w.date || '',
            opensAt: w.opensAt || '', closesAt: w.closesAt || '',
            hall: !!w.hall, level: w.level || '', group: w.group || '',
            stage: w.stage || 'register'
          };
        });
        lsSet(LS_WIN, state.windows);
        lsSet(LS_WINAT, Date.now());
        return state.windows;
      }, function (e) {
        state.net = false;
        state.tried = true;
        /* No answer means no new claim. The page goes back to the list the
           server gave last time, judged on the server's clock, and says the
           lecture list could not be read now. */
        state.fresh = false;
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
  /* One tap at a time, oldest first, and it stays in the queue until the server
     answers it. A network failure only moves the next try back; it never drops
     a tap. A refusal is the server's own decision on that tap, so it leaves the
     queue and is shown as it is. */
  var flushing = false;
  function backoff() {
    state.net = false;
    state.tries = (Number(state.tries) || 0) + 1;
    var wait = Math.min(60000, 5000 * Math.pow(2, state.tries - 1));
    state.retryAt = Date.now() + wait;
  }
  function flush(force) {
    if (flushing) return;
    var q = queue();
    if (!q.length) { state.queueMsg = ''; render(); return; }
    if (!apiUrl()) { state.net = false; render(); return; }
    if (typeof navigator !== 'undefined' && navigator.onLine === false) { state.net = false; render(); return; }
    if (!force && Date.now() < state.retryAt) { render(); return; }
    flushing = true;
    state.sending = true;
    var rec = q[0];
    send(rec).then(function (j) {
      flushing = false;
      state.sending = false;
      if (j && j.ok) {
        state.net = true;
        state.tries = 0;
        state.retryAt = 0;
        state.queueMsg = '';
        state.last = {
          at: Date.now(), status: j.status || 'unconfirmed', late: !!j.late,
          distance: (j.distance == null ? null : j.distance), noPlace: !!j.noPlace,
          sessionKey: rec.sessionKey, studentId: rec.studentId,
          course: rec.course || '', name: (j.name || rec.name || '')
        };
        lsSet(LS_LAST, state.last);
        setQueue(queue().filter(function (x) { return x.id !== rec.id; }));
        render();
        flush();
        return;
      }
      var code = (j && j.code) || '';
      if (code === 'NETWORK' || code === '') { backoff(); render(); return; }
      /* A real refusal is final: it leaves the queue and is shown as it is. */
      state.net = true;
      state.tries = 0;
      state.retryAt = 0;
      state.last = {
        at: Date.now(), refused: code, message: (j && j.error) || '',
        sessionKey: rec.sessionKey, studentId: rec.studentId,
        course: rec.course || '', name: rec.name || ''
      };
      lsSet(LS_LAST, state.last);
      setQueue(queue().filter(function (x) { return x.id !== rec.id; }));
      render();
      flush();
    }, function () {
      flushing = false;
      state.sending = false;
      backoff();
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
    var me = state.me || {};
    var sid = String(me.id || '');
    if (!sid) return;
    /* One tap per student per lecture. A second one is the same registration,
       so it is not queued again: the page says it is already saved. */
    if (queuedFor(w.key, sid)) { state.queueMsg = 'already'; render(); return; }
    var last = state.last;
    if (last && !last.refused && last.sessionKey === w.key && String(last.studentId || '') === sid) {
      state.queueMsg = 'alreadySent'; render(); return;
    }
    state.busy = true;
    state.queueMsg = '';
    render();
    position().then(function (pos) {
      /* The tap's own moment and the tap's own place, both written here, before
         anything is sent. `tapAt` is on the server's clock when this phone has
         heard from it, so a phone whose clock is wrong still hands over the
         time the tap really happened; `deviceAt` keeps what the phone said. */
      var rec = {
        id: 't-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7),
        sessionKey: w.key,
        course: w.course || '',
        type: w.type || '',
        studentId: sid,
        name: String(me.name || ''),
        deviceId: deviceId(),
        tapAt: new Date(serverNow()).toISOString(),
        deviceAt: new Date().toISOString(),
        skewMs: state.skew || 0,
        lat: pos ? pos.lat : null,
        lng: pos ? pos.lng : null,
        accuracy: pos ? pos.accuracy : null,
        noPlace: !pos,
        queuedAt: Date.now()
      };
      var q = queue();
      q.push(rec);
      setQueue(q);
      state.busy = false;
      render();
      flush(true);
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
      /* The crest alone, on the page background: no plate behind it, in either
         theme. It is the same artwork the app header uses, so the mark never
         changes shape between the app and this page. */
      '<span class="st-mark"><img src="' + esc(B.badge || '../../assets/sigmatrack-badge.png') + '" alt=""></span>' +
      '<span class="st-names"><b>' + esc(ar ? (B.nameAr || '') : (B.nameEn || '')) + '</b>' +
        ((ar ? (B.universityAr || '') : (B.universityEn || ''))
          ? '<span>' + esc(ar ? B.universityAr : B.universityEn) + '</span>' : '') + '</span>' +
      '<span class="st-sw">' +
        '<button type="button" id="swLang" aria-label="Language">' + (ar ? 'EN' : 'ع') + '</button>' +
        '<button type="button" id="swTheme" aria-label="Theme">' + THEME_ICON() + '</button>' +
      '</span></div>';
  }
  /* The number is the identity; the name is never typed. The page asks the
     server as he types, shows the name the sheet holds, and lets him say yes.
     A number that is not on the roster never gets past this card.

     With no connection the number cannot be checked now, so it is taken as
     typed: the roster is the judge when the tap uploads, and the name comes
     from there. A number this phone checked before shows its name from the
     phone's own small note of it. */
  function identity() {
    var w = state.who;
    var line = '';
    if (w.state === 'busy') line = '<p class="st-note">' + esc(t('checking')) + '</p>';
    else if (w.state === 'found') line = '<div class="st-who"><b dir="auto">' + esc(t('whoAsk') + ' ' + w.name + (lang() === 'ar' ? '؟' : '?')) + '</b>' +
      '<button class="st-choice on" type="button" id="stWhoYes">' + esc(t('whoYes')) + '</button></div>';
    else if (w.state === 'none') line = '<p class="st-bad">' + esc(t('notOnList')) + '</p>';
    else if (w.state === 'offline') line = '<div class="st-who">' +
      (w.name ? '<b dir="auto">' + esc(t('whoAsk') + ' ' + w.name + (lang() === 'ar' ? '؟' : '?')) + '</b>' : '') +
      '<button class="st-choice on" type="button" id="stWhoYes">' + esc(w.name ? t('whoYes') : t('save')) + '</button></div>' +
      '<p class="st-note">' + esc(w.name ? t('cachedName') : t('nameLater')) + '</p>';
    return '<div class="st-card">' +
      '<h1>' + esc(t('title')) + '</h1>' +
      '<p>' + esc(t('onlyId')) + '</p>' +
      '<label class="st-label" for="stId">' + esc(t('id')) + '</label>' +
      '<input id="stId" type="text" inputmode="numeric" autocomplete="off" placeholder="' + esc(t('idPh')) + '" value="' + esc(state.formId) + '">' +
      line +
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
    else if (r.noPlace) bits.push(t('noPlaceLine'));
    else bits.push(t('unconfirmedLine'));
    if (r.distance != null) bits.push(t('distance') + ': ' + Math.round(r.distance) + ' ' + t('meter'));
    if (r.late) bits.push(t('lateLine'));
    return '<div class="st-card"><div class="st-result ' + (ok ? 'ok' : 'warn') + '"><span class="st-dot"></span><div>' +
      '<b>' + esc(ok ? t('sentOk') : t('sentUnconfirmed')) + '</b>' +
      '<span>' + esc(bits.join(' · ')) + '</span></div></div></div>';
  }
  /* The tap that is saved on the phone and not yet answered by the server. It
     reads as a registration that is done, with the upload still to come, and it
     carries its own way to try again now. */
  function pendingCard() {
    var me = state.me || {};
    var q = queue();
    if (!q.length || !me.id) return '';
    var mine = null;
    for (var i = q.length - 1; i >= 0; i--) {
      if (String(q[i].studentId) === String(me.id)) { mine = q[i]; break; }
    }
    if (!mine) return '';
    var sub = '';
    if (mine.course) sub = mine.course;
    if (mine.tapAt) sub += (sub ? ' · ' : '') + hm(mine.tapAt);
    return '<div class="st-card st-pending"><div class="st-result wait"><span class="st-dot"></span><div>' +
      '<b>' + esc(t('savedWait')) + '</b>' +
      '<span>' + esc(sub) + '</span></div></div>' +
      '<p class="st-note">' + esc(mine.lat == null ? t('savedNoPlace') : t('savedPlace')) + '</p>' +
      '<p class="st-note">' + esc(t('savedWaitHint')) + '</p>' +
      '<button class="st-btn ghost" type="button" id="stNow"' + (state.sending ? ' disabled' : '') + '>' +
      esc(state.sending ? t('uploading') : t('uploadNow')) + '</button></div>';
  }
  function queueStrip() {
    var n = queue().length;
    if (!n) return '';
    return '<div class="st-queue"><span class="st-qdot"></span><span><b>' + n + '</b> ' + esc(n === 1 ? t('tapsWaiting') : t('tapsWaitingPl')) +
      (!state.net ? ' · ' + esc(t('offline')) : '') + '</span></div>';
  }
  function mainCard() {
    var open = liveWindow();
    var w = chosenWindow();
    var offline = !state.net;
    var me = state.me || {};
    var choices = '';
    if (open.length > 1) {
      choices = '<div class="st-choices">' + open.map(function (x) {
        var lab = (x.course || '') + (x.type ? ' · ' + x.type : '') + (x.day ? ' · ' + t('day') + ' ' + x.day : '');
        return '<button type="button" class="st-choice' + (w && w.key === x.key ? ' on' : '') + '" data-win="' + esc(x.key) + '">' + esc(lab) + '</button>';
      }).join('') + '</div>';
    }
    var confirmStage = !!(w && w.stage === 'confirm');
    var line;
    if (w) {
      line = '<div class="st-open stack"><b dir="auto">' + esc((w.course || '') + (w.type ? ' · ' + w.type : '')) + '</b>' +
        (confirmStage ? '<span class="st-stage">' + esc(t('confirmTitle')) + '</span>' : '') +
        '<span id="stClock">' + esc(t('closesIn')) + ' ' + mmss(parseAt(w.closesAt) - serverNow()) + '</span></div>';
    } else if (offline) {
      line = '<p>' + esc(t('offlineNone')) + '</p><p class="st-note">' + esc(t('offlineNoneHint')) + '</p>';
    } else {
      line = '<p>' + esc(t('noWindow')) + '</p><p class="st-note">' + esc(t('noWindowHint')) + '</p>';
    }
    /* The big button is the answer for this lecture: once the tap is saved it
       says so and stops taking a second one, so the student is never left
       wondering whether the press counted. */
    var pending = w ? queuedFor(w.key, me.id) : null;
    var label = confirmStage ? t('confirmBtn') : t('here');
    var hint = confirmStage ? t('confirmHint') : (offline && w ? t('offlineHint') : t('hereHint'));
    if (pending) { label = t('savedTitle'); hint = t('savedWait'); }
    return '<div class="st-card">' + line + choices +
      (offline && w ? '<p class="st-off"><i></i>' + esc(t('offlineOpen')) + '</p>' : '') +
      '<button class="st-here' + (pending ? ' saved' : '') + '" type="button" id="stHere"' + (w && !state.busy && !pending ? '' : ' disabled') + '>' +
        esc(label) + '<small>' + esc(hint) + '</small></button>' +
      (state.queueMsg === 'already' ? '<p class="st-note">' + esc(t('already')) + '</p>' : '') +
      (state.queueMsg === 'alreadySent' ? '<p class="st-note">' + esc(t('alreadySent')) + '</p>' : '') +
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

  /* The foot: the platform's own lockup, the artwork the doctor's page and the
     other products end on. The same two files, the same height (104 mockup
     pixels, exactly what .product-foot draws in the app), the same centring:
     the navy artwork on a light page, the white one on the dark. It used to be
     a line of text naming the institution and the platform; the institution is
     in the header, and the foot is the platform's signature. */
  function footLine() {
    return '<p class="st-foot">' +
      '<img class="st-lock st-lock--light" src="../assets/sigmatrack-logo.png" alt="SigmaTrack">' +
      '<img class="st-lock st-lock--dark" src="../assets/sigmatrack-full-dark.png" alt="" aria-hidden="true">' +
      '</p>';
  }
  /* The guide sits under the card, closed until the student asks for it. */
  function guideCard() {
    if (!state.guide) {
      return '<p class="st-guide"><button type="button" id="stGuide">' + esc(t('guideLink')) + '</button></p>';
    }
    var steps = ['g1', 'g2', 'g3', 'g4', 'g5'];
    return '<div class="st-card st-gcard">' +
      '<p class="st-gtitle">' + esc(t('guideTitle')) + '</p>' +
      '<ol class="st-glist">' + steps.map(function (k) { return '<li>' + esc(t(k)) + '</li>'; }).join('') + '</ol>' +
      '<button type="button" class="st-choice" id="stGuideOff">' + esc(t('guideHide')) + '</button>' +
      '</div>';
  }
  function bindGuide() {
    var on = document.getElementById('stGuide');
    if (on) on.addEventListener('click', function () { state.guide = true; render(); });
    var off = document.getElementById('stGuideOff');
    if (off) off.addEventListener('click', function () { state.guide = false; render(); });
  }

  function render() {
    var ar = lang() === 'ar';
    document.documentElement.lang = ar ? 'ar' : 'en';
    document.documentElement.dir = ar ? 'rtl' : 'ltr';
    /* The product this page belongs to, on the root, so a build that carries
       it is dressed as that product and one stylesheet serves both. */
    if (B.capture) document.documentElement.setAttribute('data-product', B.capture);
    var app = el('app');
    if (!state.me) {
      app.innerHTML = head() + identity() + footLine();
      bindForm();
      return;
    }
    app.innerHTML = head() + queueStrip() + mainCard() + pendingCard() + resultCard() + footCard() + guideCard() + footLine();
    bindMain();
    bindGuide();
  }

  function bindForm() {
    var inp = el('stId');
    if (!inp) return;
    var ask = function () {
      var id = String(inp.value || '').trim();
      state.formId = id;
      if (state.who.timer) { clearTimeout(state.who.timer); state.who.timer = null; }
      if (id.length < 4) { state.who = { id: id, name: '', state: '', timer: null }; return; }
      /* With no connection there is nobody to ask: the number is taken as
         typed, and the roster names him when the tap uploads. */
      if (!state.net) {
        state.who = { id: id, name: cachedName(id), state: 'offline', timer: null };
        render();
        return;
      }
      state.who = { id: id, name: '', state: 'busy', timer: null };
      render();
      state.who.timer = setTimeout(function () {
        var live = chosenWindow();
        var body = { studentId: id };
        if (live) body.sessionKey = live.key;
        var u = apiUrl(), join = u.indexOf('?') < 0 ? '?' : '&';
        fetch(u + join + 'action=student_who&data=' + encodeURIComponent(JSON.stringify(body)), { method: 'GET', cache: 'no-store' })
          .then(function (r) { return r.json(); })
          .then(function (j) {
            if (j && j.ok) {
              var nm = String(j.name || '');
              rememberName(id, nm);
              state.who = { id: id, name: nm, state: 'found', timer: null };
            } else {
              state.who = { id: id, name: '', state: 'none', timer: null };
            }
            render();
          }, function () {
            state.net = false;
            state.who = { id: id, name: cachedName(id), state: 'offline', timer: null };
            render();
          });
      }, 450);
    };
    inp.addEventListener('input', ask);
    inp.addEventListener('blur', ask);
    inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); ask(); } });
    var yes = el('stWhoYes');
    if (yes) yes.addEventListener('click', function () {
      if (state.who.state !== 'found' && state.who.state !== 'offline') return;
      state.me = { id: state.who.id, name: state.who.name };
      lsSet(LS_ME, state.me);
      state.formErr = '';
      render();
      refresh();
    });
    bindSwitches();
  }
  function bindMain() {
    var here = el('stHere');
    if (here) here.addEventListener('click', tap);
    var now = el('stNow');
    if (now) now.addEventListener('click', function () { flush(true); });
    var ch = el('stChange');
    if (ch) ch.addEventListener('click', function () {
      state.me = null; lsSet(LS_ME, null); state.last = null; lsSet(LS_LAST, null);
      state.queueMsg = '';
      render();
    });
    [].forEach.call(document.querySelectorAll('[data-win]'), function (b) {
      b.addEventListener('click', function () {
        state.chosen = b.getAttribute('data-win');
        state.queueMsg = '';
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
     slow beat while anything is waiting, with a widening gap after a failure so
     a server that is down is not hammered by every phone in the hall */
  window.addEventListener('online', function () {
    state.net = true;
    state.retryAt = 0;
    state.tries = 0;
    flush(true);
    refresh();
  });
  window.addEventListener('offline', function () { state.net = false; render(); });
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible') { flush(); if (state.me) refresh(); }
  });
  setInterval(function () {
    if (queue().length && Date.now() >= state.retryAt) flush();
    var w = chosenWindow();
    var c = el('stClock');
    if (w && c) c.textContent = t('closesIn') + ' ' + mmss(parseAt(w.closesAt) - serverNow());
  }, 5000);
  setInterval(function () { if (state.me) refresh(); }, 60000);

  /* the page itself opens offline, on its own cache */
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('../sw.js', { scope: '../' }).catch(function () { });
  }
})();
