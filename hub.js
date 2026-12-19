/* The hub at the site root: the three systems, the language, the theme, and
   the clean-up of the old app's service worker. The list itself lives in
   systems.config.js, so a new system is one entry there and nothing here. */
(function () {
  var S = window.ST_SYSTEMS;
  var html = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };

  var TEXT = {
    ar: {
      eyebrow: 'سيجما تراك',
      h1: 'الأنظمة',
      lead: 'سيجما تراك نظام لإدارة حضور المحاضرات، وأنظمته سيجما كارد وسيجما سبوت. اختر ما تريد فتحه.',
      ctaHub: 'افتح التعريف',
      ctaSys: 'افتح النظام',
      foot: 'السجل في حساب المؤسسة. تفتح هذه الصفحة على كل الأنظمة، ولما تتسلّم مؤسسة نظامها تأخذ رابط نظامها وحده.',
      themeDark: 'الوضع الليلي',
      themeLight: 'الوضع النهاري',
      langAria: 'Switch to English',
      title: 'Sigma Track',
      desc: 'سيجما تراك نظام لإدارة حضور المحاضرات. أنظمته سيجما كارد وسيجما سبوت.'
    },
    en: {
      eyebrow: 'SigmaTrack',
      h1: 'The systems',
      lead: 'SigmaTrack is a lecture attendance system, and its systems are SigmaCard and SigmaSpot. Open the one you want.',
      ctaHub: 'Open the introduction',
      ctaSys: 'Open the system',
      foot: 'The record stays in the institution’s account. This page opens every system; an institution is given the link to its own system only.',
      themeDark: 'Dark mode',
      themeLight: 'Light mode',
      langAria: 'التبديل إلى العربية',
      title: 'Sigma Track',
      desc: 'SigmaTrack is a lecture attendance system. Its systems are SigmaCard and SigmaSpot.'
    }
  };

  function lang() { return html.getAttribute('lang') === 'en' ? 'en' : 'ar'; }
  function T(k) { return TEXT[lang()][k] || TEXT.ar[k] || ''; }
  function pick(obj) { return obj[lang()] || obj.ar; }

  var arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  /* ---------------- the cards ---------------- */
  function renderCards() {
    var box = $('cards');
    if (!box || !S || !S.items) return;
    var items = S.items.slice().sort(function (a, b) {
      return (b.hub ? 1 : 0) - (a.hub ? 1 : 0);
    });
    box.innerHTML = items.map(function (s) {
      var d = pick(s);
      if (s.hub) {
        return '<a class="card card--hub" href="' + s.path + '">' +
          '<span class="hub-body">' +
            '<span class="card-tag">' + d.tag + '</span>' +
            '<h2>' + d.name + '</h2>' +
            '<span class="card-body">' + d.body + '</span>' +
            '<span class="card-cta">' + T('ctaHub') + arrow + '</span>' +
          '</span></a>';
      }
      if (s.entries && s.entries.length) {
        /* A system with two pages cannot be one link: the card keeps its shape
           and carries one named way in for each page. */
        return '<div class="card card--sys card--split">' +
          '<span class="card-main">' +
            '<span class="card-tag">' + d.tag + '</span>' +
            '<h2>' + d.name + '</h2>' +
          '</span>' +
          '<span class="card-entries">' +
            s.entries.map(function (e) {
              return '<a class="card-entry" href="' + e.path + '">' +
                '<span>' + (e[lang()] || e.ar) + '</span>' + arrow + '</a>';
            }).join('') +
          '</span></div>';
      }
      if (s.follow) {
        /* The follow-up products sit under the two main cards, smaller: the
           same card, one line of name, and the way in. */
        return '<a class="card card--sys card--follow" href="' + s.path + '">' +
          '<span class="card-tag">' + d.tag + '</span>' +
          '<h2>' + d.name + '</h2>' +
          '<span class="card-arrow">' + arrow + '</span></a>';
      }
      return '<a class="card card--sys" href="' + s.path + '">' +
        '<span class="card-main">' +
          '<span class="card-tag">' + d.tag + '</span>' +
          '<h2>' + d.name + '</h2>' +
        '</span>' +
        '<span class="card-arrow">' + arrow + '</span></a>';
    }).join('');
  }

  /* ---------------- theme ---------------- */
  var themeBtn = $('themeBtn');
  function applyTheme(t, remember) {
    html.setAttribute('data-theme', t);
    if (themeBtn) {
      themeBtn.setAttribute('aria-pressed', t === 'dark' ? 'true' : 'false');
      themeBtn.setAttribute('aria-label', t === 'dark' ? T('themeLight') : T('themeDark'));
    }
    if (remember) { try { localStorage.setItem('st-hub-theme', t); } catch (e) {} }
  }
  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      applyTheme(html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark', true);
    });
  }

  /* ---------------- language ---------------- */
  function applyTexts() {
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var el = nodes[i];
      var v = T(el.getAttribute('data-i18n'));
      if (v) el.textContent = v;
    }
    document.title = T('title');
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute('content', T('desc'));
    var lb = $('langBtn');
    if (lb) { lb.textContent = lang() === 'en' ? 'ع' : 'EN'; lb.setAttribute('aria-label', T('langAria')); }
    applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  }

  function setLang(l, remember) {
    html.setAttribute('lang', l);
    html.setAttribute('dir', l === 'ar' ? 'rtl' : 'ltr');
    applyTexts();
    renderCards();
    if (remember) { try { localStorage.setItem('st-hub-lang', l); } catch (e) {} }
  }

  var langBtn = $('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () { setLang(lang() === 'en' ? 'ar' : 'en', true); });
  }

  applyTheme(html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light', false);
  setLang(lang(), false);

  /* ---------------- the old app's leftovers ----------------
     A device that opened the app before this page was the hub still carries its
     service worker and its cached shell. Clear both, so nothing here is served
     from that cache and the archived page can never answer for a live one. */
  try {
    if ('serviceWorker' in navigator && navigator.serviceWorker.getRegistrations) {
      navigator.serviceWorker.getRegistrations().then(function (rs) {
        return Promise.all(rs.map(function (r) { return r.unregister(); }));
      }).catch(function () {});
    }
    if (window.caches && caches.keys) {
      caches.keys().then(function (ks) {
        return Promise.all(ks.filter(function (k) { return k.indexOf('attendance-shell') === 0; })
          .map(function (k) { return caches.delete(k); }));
      }).catch(function () {});
    }
  } catch (e) {}
})();
