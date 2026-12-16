/* SigmaTrack company page — language, theme, and the three lists that come
   from company.config.js. No build step, no framework: the file works from a
   plain folder. */
(function () {
  var C = window.ST_COMPANY;
  if (!C) return;

  var html = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var U = function () { return C.ui[lang()] || C.ui.ar; };
  var T = function (k) { var u = U(); return u[k] != null ? u[k] : (C.ui.ar[k] || ''); };

  function lang() { return html.getAttribute('lang') === 'en' ? 'en' : 'ar'; }
  function pick(obj) { return obj[lang()] || obj.ar; }

  /* ---------------- theme ---------------- */
  var themeBtn = $('themeBtn');

  function applyTheme(t, remember) {
    html.setAttribute('data-theme', t);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', t === 'dark' ? T('theme.light') : T('theme.dark'));
    }
    if (remember) { try { localStorage.setItem('st-company-theme', t); } catch (e) {} }
  }

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------------- lists from config ----------------
     The systems come from ../systems.config.js, the same list the hub reads.
     This page is the SigmaTrack entry itself, so it lists the systems under it
     and not itself. */
  function systems() {
    var all = (window.ST_SYSTEMS && window.ST_SYSTEMS.items) || [];
    return all.filter(function (s) { return !s.hub && s.page !== false; });
  }

  /* Where a system's page is. systems.config.js keeps `path` from the site
     root, and this page lives one folder down, so the address is one level up
     plus that path. The old code read `s.href`, a key the config never had, and
     every "open" button led to a 404. */
  function systemHref(s) {
    return '../' + String((s && s.path) || '').replace(/^\.?\//, '');
  }

  function renderSystems() {
    var heroList = $('heroSystems');
    if (heroList) {
      heroList.innerHTML = systems().map(function (s) {
        var d = pick(s);
        return '<li><a class="panel-row" href="' + systemHref(s) + '">' +
          '<span class="panel-name">' + d.name + '</span>' +
          '<span class="panel-tag">' + d.tag + '</span>' +
          '<svg class="panel-arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</a></li>';
      }).join('');
    }

    var box = $('systemsList');
    if (box) {
      box.innerHTML = systems().map(function (s, i) {
        var d = pick(s);
        var pts = d.points.map(function (p) { return '<li><span class="tick" aria-hidden="true">✓</span>' + p + '</li>'; }).join('');
        return '<article class="card sys" style="--d:' + (i * 70) + 'ms">' +
          '<p class="sys-tag">' + d.tag + '</p>' +
          '<h3>' + d.name + '</h3>' +
          '<p class="sys-body">' + d.body + '</p>' +
          '<ul class="ticks">' + pts + '</ul>' +
          '<a class="sys-link" href="' + systemHref(s) + '"><span>' + T('systems.open') + '</span>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</a></article>';
      }).join('');
    }
  }

  function renderGoals() {
    var box = $('goals');
    if (!box) return;
    box.innerHTML = C.goals.map(function (g, i) {
      var d = pick(g);
      return '<li class="goal"><span class="goal-num" aria-hidden="true">' + (i + 1) + '</span>' +
        '<div><h4>' + d.t + '</h4><p>' + d.b + '</p></div></li>';
    }).join('');
  }

  /* ---------------- the documents ----------------
     One card per file: its title, a line about it, its page count, the
     language, and a download that opens in a new tab. A group with no files
     says so in one line instead of showing an empty box. */
  function renderDocs() {
    var box = $('docGroups');
    if (!box) return;
    /* Nothing published yet: one honest line instead of empty groups. */
    if (!C.documents || !C.documents.length) {
      box.innerHTML = '<p class="doc-empty">' + T('docs.updating') + '</p>';
      return;
    }
    box.innerHTML = C.documents.map(function (g) {
      var d = pick(g);
      var head = '<div class="doc-group-head"><h3>' + d.name + '</h3><p>' + d.note + '</p></div>';
      if (!g.items || !g.items.length) {
        return '<section class="doc-group">' + head +
          '<p class="doc-empty">' + T('docs.empty') + '</p></section>';
      }
      var cards = g.items.map(function (it) {
        var t = pick(it);
        var lang = it.lang === 'en' ? T('docs.langEn') : T('docs.langAr');
        return '<article class="doc">' +
          '<div class="doc-body">' +
            '<h4>' + t.title + '</h4>' +
            '<p>' + t.desc + '</p>' +
            '<p class="doc-meta"><span>' + it.pages + ' ' + T('docs.pages') + '</span><span class="doc-dot" aria-hidden="true">·</span><span>' + lang + '</span></p>' +
          '</div>' +
          '<a class="doc-get" href="../docs/' + it.file + '" target="_blank" rel="noopener" download>' +
            '<span>' + T('docs.download') + '</span>' +
            '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v10M8 11l4 4 4-4M5 19h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>' +
          '</a></article>';
      }).join('');
      return '<section class="doc-group">' + head + '<div class="doc-list">' + cards + '</div></section>';
    }).join('');
  }

  function renderFaq() {
    var box = $('faqList');
    if (!box) return;
    box.innerHTML = C.faq.map(function (f, i) {
      var d = pick(f);
      return '<details class="qa"' + (i === 0 ? ' open' : '') + '>' +
        '<summary><span class="qa-q">' + d.q + '</span><span class="qa-sign" aria-hidden="true"></span></summary>' +
        '<p class="qa-a">' + d.a + '</p></details>';
    }).join('');
  }

  /* ---------------- language ---------------- */
  function applyTexts() {
    var dict = U();
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var key = el.getAttribute('data-i18n');
      var val = dict[key] != null ? dict[key] : C.ui.ar[key];
      if (val != null) el.textContent = val;
    }
    document.title = T('title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', T('desc'));
    var langBtn = $('langBtn');
    if (langBtn) langBtn.setAttribute('aria-label', T('lang.aria'));
    var burger = $('burger');
    if (burger) burger.setAttribute('aria-label', T('menu.aria'));
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  }

  function setLang(l, remember) {
    html.setAttribute('lang', l);
    html.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    applyTexts();
    renderSystems();
    renderGoals();
    renderDocs();
    renderFaq();
    if (remember) { try { localStorage.setItem('st-company-lang', l); } catch (e) {} }
  }

  var langBtn = $('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(lang() === 'en' ? 'ar' : 'en', true);
    });
  }

  /* ---------------- nav ---------------- */
  var burger = $('burger');
  var nav = $('nav');
  if (burger && nav) {
    burger.addEventListener('click', function () {
      var open = nav.classList.toggle('is-open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    var links = document.querySelectorAll('#navLinks a');
    for (var k = 0; k < links.length; k++) {
      links[k].addEventListener('click', function () {
        nav.classList.remove('is-open');
        burger.setAttribute('aria-expanded', 'false');
      });
    }
  }

  /* ---------------- copyright year ---------------- */
  var py = $('footYear'); if (py) py.textContent = String(new Date().getFullYear());

  /* ---------------- contact form ---------------- */
  var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzj8wT2EGpxBielkTrEX8VYF552_kPD5Ch_CejvAS7OPewfgfo93TMuuYWWsFhah_SI/exec';
  var form = $('msgForm');
  if (form) {
    var fName = $('fName'), fContact = $('fContact'), fMsg = $('fMsg');
    var eName = $('errName'), eContact = $('errContact'), eMsg = $('errMsg');
    var status = $('formStatus');
    var sendBtn = form.querySelector('button[type="submit"]');

    function say(text, kind) {
      if (!status) return;
      status.className = 'form-status' + (kind ? ' is-' + kind : '');
      status.textContent = text || '';
    }
    function busy(on) {
      if (!sendBtn) return;
      sendBtn.disabled = !!on;
      sendBtn.textContent = on ? T('form.sending') : T('form.send');
    }
    function err(el, msg) { if (el) el.textContent = msg || ''; }
    function bad(el, v) { if (el) el.classList.toggle('is-bad', !!v); }

    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (fName && fName.value || '').trim();
      var contact = (fContact && fContact.value || '').trim();
      var message = (fMsg && fMsg.value || '').trim();
      var nameBad = name.length < 2;
      var contactBad = !(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(contact) || contact.replace(/[^0-9]/g, '').length >= 8);
      var msgBad = message.length < 10;
      err(eName, nameBad ? T('err.name') : ''); bad(fName, nameBad);
      err(eContact, contactBad ? T('err.contact') : ''); bad(fContact, contactBad);
      err(eMsg, msgBad ? T('err.message') : ''); bad(fMsg, msgBad);
      say('', '');
      if (nameBad || contactBad || msgBad) {
        var first = nameBad ? fName : (contactBad ? fContact : fMsg);
        if (first && first.focus) first.focus();
        return;
      }
      var done = false;
      busy(true);
      var timer = setTimeout(function () {
        if (done) return;
        done = true; busy(false); say(T('form.fail'), 'err');
      }, 15000);
      fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          name: name, contact: contact, message: message,
          lang: lang(), product: 'company', page: 'sigmatrack-company',
          sentAt: new Date().toISOString()
        })
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text().then(function (t) { return t; }, function () { return ''; });
      }).then(function (txt) {
        if (done) return;
        done = true; clearTimeout(timer); busy(false);
        var ok = true;
        if (txt) { try { var j = JSON.parse(txt); if (j && j.ok === false) ok = false; } catch (e) {} }
        if (ok) { say(T('form.ok'), 'ok'); if (form.reset) form.reset(); }
        else { say(T('form.fail'), 'err'); }
      }).catch(function () {
        if (done) return;
        done = true; clearTimeout(timer); busy(false); say(T('form.fail'), 'err');
      });
    });
  }

  /* ---------------- first paint ---------------- */
  applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  setLang(lang(), false);

  /* Reveal on scroll, and everything visible when there is no observer. */
  if ('IntersectionObserver' in window && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)) {
    var targets = document.querySelectorAll('.section .card, .goal, .qa, .contact-card, .msg-form');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    for (var n = 0; n < targets.length; n++) { targets[n].classList.add('reveal'); io.observe(targets[n]); }
  }
})();
