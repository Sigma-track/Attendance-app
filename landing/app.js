/* SigmaTrack landing page — language switch, scroll reveals, counters, nav.
   No dependencies. Arabic is the source: every translatable node keeps its
   Arabic markup and only English is swapped in on top of it. */
(function () {
  'use strict';

  var EN = {
    'skip': 'Skip to content',

    'nav.problem': 'The problem',
    'nav.how': 'How it works',
    'nav.features': 'Features',
    'nav.before': 'Before & after',
    'nav.plan': 'Rollout',
    'nav.cta': 'Request a demo',
    'nav.lang': '\u0639',

    'hero.eyebrow': 'Lecture attendance \u2014 SigmaTrack',
    'hero.h1a': 'Attendance recorded',
    'hero.h1b': 'with one scan',
    'hero.h1c': 'in a second.',
    'hero.lead': 'One app on the doctor\u2019s phone and one card per student. A student passes the card in front of the camera, attendance is recorded with the name, the ID and the time, the record lands in the institution\u2019s own Google Sheet, and the report is ready to print.',
    'hero.cta1': 'Request a demo',
    'hero.cta2': 'See the app',
    'hero.chip1': 'Works with no internet in the hall',
    'hero.chip2': 'No student phones, no accounts',
    'hero.chip3': 'Data in the institution\u2019s own sheet',
    'hero.alt': 'SigmaTrack home screen: today\u2019s lectures and present against the roster',

    'fc1.label': 'present',
    'fc1.note': '92% of the roster',
    'fc2.title': 'Checked in',
    'fc2.sub': 'Nada Sherif \u00b7 10:23 AM',
    'fc3.text': 'Offline',

    'stat.1': 'steps from signature to first lecture',
    'stat.2': 'reports ready to print',
    'stat.3': 'minutes of training for the admin and doctors',
    'stat.3u': 'minutes',
    'stat.4': 'demo on a direct link, nothing to install',
    'stat.4u': 'minutes',

    'problem.eyebrow': 'The problem',
    'problem.h2': 'Paper attendance eats lecture time and leaves a record nobody can defend.',
    'problem.lead': 'In a hall of 150 to 200 students, every lecture starts with a roll call or a signature sheet passed down the rows. The cost is lecture time, an unreliable record, and a heavy administrative load at the end of term.',
    'p1.h': 'Lecture time',
    'p1.p': 'Roll call or a passing sheet takes minutes at the start of every lecture, and the hall waits.',
    'p2.h': 'A signature is not proof',
    'p2.p': 'A student signs for a friend. Sheets get lost or damaged, and nothing can be checked afterwards.',
    'p3.h': 'Attendance is not tied to a lecture',
    'p3.p': 'The record is a pile of sheets, not rows tied to a lecture, a roster and a student.',
    'p4.h': 'Absence is counted by hand',
    'p4.p': 'At the end of term someone adds up and divides. Hours of work, human error, and percentages open to dispute.',
    'p5.h': 'No evidence for accreditation',
    'p5.p': 'A reviewer asks for a lecture log and documented attendance per course and level, not estimates.',
    'p6.h': 'The record is not the institution\u2019s',
    'p6.p': 'If a phone is lost or a doctor leaves, whatever was on that device leaves with it.',
    'problem.note': 'The cost is not only minutes. It is disputes over percentages, a rush at the end of term, and a record that is not ready when accreditation comes.',

    'how.eyebrow': 'How it works',
    'how.h2': 'Four steps from setup to a finished report.',
    'how.lead': 'The whole system turns on two things: the student\u2019s card and the doctor\u2019s phone. Nothing is installed in the hall, and no student needs an account.',
    's1.h': 'Set up once',
    's1.p': 'The institution opens a Google Sheet, we install the system\u2019s script on it, and we produce QR cards for the students from the list of names and IDs.',
    's2.h': 'The doctor signs in with an ID',
    's2.p': 'The app reads the ID from the Doctors tab, keeps the name and the role on the phone, and goes straight to the lectures next time.',
    's3.h': 'The lecture starts',
    's3.p': 'The doctor picks the roster (course, level, group) and starts. Students pass their cards in front of the camera, and each check-in is confirmed by sound and vibration.',
    's4.h': 'The lecture ends',
    's4.p': 'Check-ins sync to the institution\u2019s sheet, and the report comes from the app or the sheet, ready to print or export.',

    'feat.eyebrow': 'Features',
    'feat.h2': 'See the app itself, not a description of it.',
    'feat.lead': 'These screens are from the current app: a running lecture, today\u2019s home screen, and the accreditation report.',

    'f1.k': 'Recording',
    'f1.h': 'The card in front of the camera, and the record writes itself',
    'f1.p': 'The doctor presses nothing. The code is read as soon as it appears, the check-in is confirmed by sound and vibration, and the counter goes up in front of him.',
    'f1.l1': 'Automatic scanning with no shutter button, and a code has to be read more than once before it registers.',
    'f1.l2': 'A different tone when the student is already recorded, so nobody is counted twice in one lecture.',
    'f1.l3': 'Manual entry by university ID for a student without a card, under the same rules.',
    'f1.l4': 'A student who is not on the lecture\u2019s roster is refused on screen.',
    'f1.l5': 'A live counter and a list with names, IDs and the time of each check-in.',
    'f1.l6': 'Full operation with no internet; check-ins queue and sync by themselves when the network returns.',
    'f1.cap': 'A running lecture: 22 present of 24 on the roster, with the time of each check-in.',
    'f1.alt': 'Running lecture screen: the counter and the list of check-in times',

    'f2.k': 'Lectures and rosters',
    'f2.h': 'Every lecture is tied to its roster, and every roster has its own count',
    'f2.p': 'The percentage divides by the roster, not by who showed up. A lecture with 24 on the roster and 22 present is 92%, not 100%.',
    'f2.l1': 'Start and end, and an ended lecture becomes read-only.',
    'f2.l2': 'Session types: lecture, section, lab and practical, each numbered, and a number already recorded cannot be recorded again.',
    'f2.l3': 'Cancel a lecture with a written reason; a cancelled lecture never enters a percentage.',
    'f2.l4': 'Rosters by course, level and group.',
    'f2.l5': 'Delete and restore, with every delete recorded in the audit trail.',
    'f2.cap': 'Home: today\u2019s lectures, present against the roster, and the day\u2019s total in one line.',
    'f2.alt': 'Home screen: today\u2019s lectures and the day\u2019s total',

    'f3.k': 'Reports',
    'f3.h': 'Percentages and absence come out of the record, not out of someone\u2019s evening',
    'f3.p': 'A cancelled lecture and a lecture that was never recorded each get their own line and stay out of the denominator, so no student is shown absent from a lecture that did not take place.',
    'f3.l1': 'Term report: recorded against expected for every roster.',
    'f3.l2': 'Accreditation report: attendance per level and course, in counts and percentages, on one page ready to print.',
    'f3.l3': 'Six printable reports, including the audit trail and students approaching the absence limit.',
    'f3.l4': 'Excel and PDF export from the app, and every row of the sheet available from the sheet itself.',
    'f3.l5': 'An audit trail that says who deleted, who changed, and when.',
    'f3.cap': 'The accreditation report: attendance per level and course, expected and recorded, in one document.',
    'f3.alt': 'Accreditation report screen: attendance per level and course',

    'c1': 'No internet',
    'c2': 'No app for the student',
    'c3': 'App key for the sheet',
    'c4': 'Roles and permissions',
    'c5': 'Arabic and English',
    'c6': 'Dark theme',
    'c7': 'Excel and PDF export',
    'c8': 'Full audit trail',

    'ba.eyebrow': 'Before & after',
    'ba.h2': 'What changes from the first term.',
    'ba.tag.before': 'Before',
    'ba.tag.after': 'After',
    'ba.1.b': 'Roll call or a signature sheet at the start of every lecture',
    'ba.1.a': 'Attendance recorded as students walk in, and the lecture starts on time',
    'ba.2.b': 'A signature that may belong to someone else',
    'ba.2.a': 'Card, ID and time, and no student counted twice',
    'ba.3.b': 'Absence percentages added up by hand at the end of term',
    'ba.3.a': 'A percentage per lecture, per roster and per student, as it happens',
    'ba.4.b': 'Collecting papers for the accreditation file',
    'ba.4.a': 'An accreditation report ready to print, and Excel files for the committee',
    'ba.5.b': 'A record sitting on individual devices, lost with the device',
    'ba.5.a': 'The record in the institution\u2019s sheet, exportable at any time',
    'ba.note': 'The result: a doctor who starts on time, and an administration holding an attendance record and absence percentages it can print and hand to any committee, with no extra work.',

    'plan.eyebrow': 'Rollout',
    'plan.h2': 'From signature to first lecture: one week.',
    'plan.lead': 'We start with one faculty and one term. If the numbers hold, the remaining faculties follow the same model: a sheet, a key and cards for each.',
    't1.h': 'Setup',
    't1.t': '1\u20133 days',
    't1.p': 'The institution\u2019s sheet, the system\u2019s script installed on it, the app key, and the Doctors tab with roles.',
    't2.h': 'Cards',
    't2.t': '2\u20133 days',
    't2.p': 'A QR card file for the students from the name and ID list, ready for the institution to print.',
    't3.h': 'Training',
    't3.t': '90 minutes',
    't3.p': 'One session for the admin and the doctors: start a lecture, scan, correct, report.',
    't4.h': 'Trial',
    't4.t': 'One term',
    't4.p': 'One faculty, weekly follow-up, and a review after the first four weeks.',
    't5.h': 'Rollout',
    't5.t': 'Per plan',
    't5.p': 'The remaining faculties on the same model: a sheet, a key and cards for each, and each faculty keeps its own data.',
    'sp1.h': 'What we do',
    'sp1.1': 'Set up the sheet, the script and the app connection',
    'sp1.2': 'Produce the QR card file for the students',
    'sp1.3': 'Train the admin and the doctors',
    'sp1.4': 'A short guide for the doctor before the first lecture',
    'sp1.5': 'Follow up and support through the trial',
    'sp2.h': 'What the institution provides',
    'sp2.1': 'A Google account for the institution (Workspace or Gmail)',
    'sp2.2': 'A phone with a camera for each doctor',
    'sp2.3': 'The student list with IDs and levels',
    'sp2.4': 'A printer for the student cards',
    'sp2.5': 'A named admin with clear authority',

    'cta.eyebrow': 'Request a demo',
    'cta.h2': 'A 15-minute demo on a direct link, with nothing to install at the institution.',
    'cta.lead': 'We walk through a full lecture and a report on sample data. If it fits, a written trial for one faculty and one term, and the decision after that. No financial commitment before the trial.',
    'cta.mail': 'Email SigmaTrack',
    'cta.copy': 'Copy the address',
    'cta.or': 'Or write to us at',

    'footer.tag': 'Attendance management and analytics for lectures \u2014 one app on the doctor\u2019s phone, one card per student.',
    'footer.fine': 'Pricing and trial terms are agreed in the proposal. This page is an introduction and commits to nothing.',
    'footer.copy': '\u00a9 2026 SigmaTrack. All rights reserved.',
    'footer.top': 'Back to top'
  };

  var COPY_LABEL = { ar: '\u062a\u0645 \u0627\u0644\u0646\u0633\u062e', en: 'Copied' };
  var TITLES = {
    ar: '\u0633\u064a\u062c\u0645\u0627 \u062a\u0631\u0627\u0643 \u2014 \u0646\u0638\u0627\u0645 \u062d\u0636\u0648\u0631 \u0627\u0644\u0645\u062d\u0627\u0636\u0631\u0627\u062a \u0628\u0645\u0633\u062d \u0627\u0644\u0643\u0648\u062f',
    en: 'SigmaTrack \u2014 lecture attendance by QR card'
  };
  var SUBJECT = {
    ar: '\u0637\u0644\u0628 \u0639\u0631\u0636 \u2014 \u0633\u064a\u062c\u0645\u0627 \u062a\u0631\u0627\u0643',
    en: 'Demo request \u2014 SigmaTrack'
  };
  var MAIL = 'sigmatrack.app@gmail.com';

  var html = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---- capture the Arabic source text once ---- */
  var textNodes = Array.prototype.slice.call(document.querySelectorAll('[data-t]'));
  textNodes.forEach(function (el) { el.setAttribute('data-ar', el.innerHTML); });

  var altNodes = Array.prototype.slice.call(document.querySelectorAll('[data-t-alt]'));
  altNodes.forEach(function (el) { el.setAttribute('data-ar-alt', el.getAttribute('alt') || ''); });

  var shots = Array.prototype.slice.call(document.querySelectorAll('img[data-ar-src]'));

  var langBtn = document.getElementById('langBtn');
  var langLabel = langBtn ? langBtn.querySelector('[data-t]') : null;
  var mailBtn = document.getElementById('mailBtn');
  var desc = document.querySelector('meta[name="description"]');

  var current = 'ar';

  function applyTexts(lang) {
    textNodes.forEach(function (el) {
      var key = el.getAttribute('data-t');
      if (lang === 'en' && EN[key]) {
        el.innerHTML = EN[key];
      } else {
        el.innerHTML = el.getAttribute('data-ar');
      }
    });
    altNodes.forEach(function (el) {
      var key = el.getAttribute('data-t-alt');
      el.setAttribute('alt', lang === 'en' && EN[key] ? EN[key] : el.getAttribute('data-ar-alt'));
    });
    shots.forEach(function (img) {
      var next = lang === 'en' ? img.getAttribute('data-en-src') : img.getAttribute('data-ar-src');
      if (next && img.getAttribute('src') !== next) img.setAttribute('src', next);
    });
  }

  function setLang(lang, remember) {
    current = lang;
    html.setAttribute('lang', lang);
    html.setAttribute('dir', lang === 'ar' ? 'rtl' : 'ltr');
    applyTexts(lang);

    document.title = TITLES[lang];
    if (desc) {
      desc.setAttribute('content', lang === 'en'
        ? 'SigmaTrack: lecture attendance that runs from the doctor\u2019s phone. A QR card per student, a check-in in a second, the record in the institution\u2019s own Google Sheet, and reports ready to print.'
        : 'سيجما تراك: نظام حضور للمحاضرات بيشتغل من تليفون الدكتور. كارت QR لكل طالب، التسجيل في ثانية، والسجل في شيت جوجل بتاع المؤسسة، وتقارير جاهزة للطباعة.');
    }
    if (langBtn) {
      langBtn.setAttribute('aria-label', lang === 'ar' ? 'Switch to English' : 'التبديل إلى العربية');
    }
    if (mailBtn) {
      mailBtn.setAttribute('href', 'mailto:' + MAIL + '?subject=' + encodeURIComponent(SUBJECT[lang]));
    }
    if (remember) {
      try { localStorage.setItem('st-lang', lang); } catch (e) {}
    }
  }

  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setLang(current === 'ar' ? 'en' : 'ar', true);
    });
  }

  var saved = null;
  try { saved = localStorage.getItem('st-lang'); } catch (e) {}
  setLang(saved === 'en' ? 'en' : 'ar', false);

  /* ---- reveal on scroll ---- */
  var revealables = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
  if (reduce || !('IntersectionObserver' in window)) {
    revealables.forEach(function (el) { el.classList.add('in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    revealables.forEach(function (el) { io.observe(el); });
  }

  /* ---- counters ---- */
  var nums = Array.prototype.slice.call(document.querySelectorAll('.num'));
  function settle(el) {
    el.textContent = el.getAttribute('data-count');
  }
  function animate(el) {
    var target = parseInt(el.getAttribute('data-count'), 10) || 0;
    if (reduce) { el.textContent = target; return; }
    var start = null, dur = 1200;
    function frame(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(frame);
      else el.textContent = target;
    }
    requestAnimationFrame(frame);
  }
  if ('IntersectionObserver' in window) {
    var numIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animate(entry.target);
          numIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.6 });
    nums.forEach(function (el) { el.textContent = '0'; numIO.observe(el); });
    window.addEventListener('load', function () {
      nums.forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.top < window.innerHeight && r.bottom > 0) { animate(el); numIO.unobserve(el); }
      });
    });
  } else {
    nums.forEach(settle);
  }

  /* ---- nav state + progress ---- */
  var nav = document.getElementById('nav');
  var progress = document.getElementById('progress');
  var ticking = false;

  function onScroll() {
    var y = window.pageYOffset || document.documentElement.scrollTop;
    if (nav) nav.classList.toggle('is-scrolled', y > 20);
    if (progress) {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      progress.style.width = (h > 0 ? Math.min(100, (y / h) * 100) : 0) + '%';
    }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  /* ---- mobile menu ---- */
  var burger = document.getElementById('burger');
  var navLinks = document.getElementById('navLinks');
  if (burger && navLinks) {
    var closeMenu = function () {
      navLinks.classList.remove('open');
      burger.setAttribute('aria-expanded', 'false');
    };
    burger.addEventListener('click', function () {
      var open = navLinks.classList.toggle('open');
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    navLinks.addEventListener('click', function (e) {
      if (e.target.closest('a')) closeMenu();
    });
    document.addEventListener('click', function (e) {
      if (!navLinks.classList.contains('open')) return;
      if (!navLinks.contains(e.target) && !burger.contains(e.target)) closeMenu();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeMenu();
    });
  }

  /* ---- copy the email address ---- */
  var copyBtn = document.getElementById('copyBtn');
  if (copyBtn) {
    var copyLabel = copyBtn.querySelector('[data-t]');
    var resetTimer = null;
    var showCopied = function () {
      if (!copyLabel) return;
      copyLabel.textContent = COPY_LABEL[current] || COPY_LABEL.ar;
      clearTimeout(resetTimer);
      resetTimer = setTimeout(function () {
        copyLabel.innerHTML = current === 'en'
          ? (EN['cta.copy'] || '')
          : copyLabel.getAttribute('data-ar');
      }, 1900);
    };
    copyBtn.addEventListener('click', function () {
      var email = copyBtn.getAttribute('data-email') || MAIL;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(email).then(showCopied, showCopied);
      } else {
        var ta = document.createElement('textarea');
        ta.value = email;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand('copy'); } catch (e) {}
        document.body.removeChild(ta);
        showCopied();
      }
    });
  }
})();

/* ==========================================================================
   Products: SigmaTrack / SigmaCard / SigmaSpot
   Hero copy, feature blocks and app screens switch together, in both
   languages, and the choice is remembered.
   ========================================================================== */
(function () {
  var P = window.ST_PRODUCTS;
  if (!P) return;

  /* The contact form posts here when it is set. Empty = the page hands the
     message to the visitor's own mail app (mailto), which works with no server.
     Put the form endpoint (a Google Apps Script web app /exec URL) in this one
     variable and the form switches to a JSON POST. Nothing else changes. */
  var FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbzj8wT2EGpxBielkTrEX8VYF552_kPD5Ch_CejvAS7OPewfgfo93TMuuYWWsFhah_SI/exec';

  var NAMES = {
    track: { ar: 'سيجما تراك', en: 'SigmaTrack' },
    card:  { ar: 'سيجما كارد', en: 'SigmaCard' },
    spot:  { ar: 'سيجما سبوت', en: 'SigmaSpot' }
  };

  var html = document.documentElement;
  var $ = function (id) { return document.getElementById(id); };
  var btns = Array.prototype.slice.call(document.querySelectorAll('.prod-btn'));
  var heroCopy = document.querySelector('.hero-copy');
  var featList = $('featList');
  var current = 'track';
  var timer = null;

  try {
    var saved = localStorage.getItem('st-product');
    if (saved && P[saved]) current = saved;
  } catch (e) {}

  function lang() { return html.getAttribute('lang') === 'en' ? 'en' : 'ar'; }

  function setText(id, value) {
    var el = $(id);
    if (el && value != null) el.textContent = value;
  }

  function featureBlock(item, i, langCode) {
    var flip = item.img && i % 2 === 1 ? ' feature--flip' : '';
    var media = item.img
      ? '<div class="feature-media"><div class="phone phone--sm"><div class="phone-screen">' +
        '<img class="shot" src="' + item.img + '" alt="' + (item.alt || '') +
        '" width="720" height="1538" loading="lazy" decoding="async"></div></div></div>'
      : '';
    var ticks = (item.bullets || []).map(function (b) {
      return '<li>' + b + '</li>';
    }).join('');
    return '<div class="feature' + (item.img ? '' : ' feature--note') + flip + ' reveal">' +
      media +
      '<div class="feature-copy">' +
        '<span class="feature-kicker">' + item.tag + '</span>' +
        '<h3>' + item.title + '</h3>' +
        '<p>' + item.body + '</p>' +
        (ticks ? '<ul class="ticks">' + ticks + '</ul>' : '') +
        (item.cap ? '<p class="caption">' + item.cap + '</p>' : '') +
      '</div></div>';
  }

  /* ---- company tab, reports section, shared UI strings ---- */
  var coSec = $('company');
  var coBody = $('coBody');
  var repSec = $('reports');
  var repList = $('repList');

  function navLinksAll() {
    return Array.prototype.slice.call(document.querySelectorAll('#navLinks a, .footer-links a')).filter(function (a) {
      var k = a.getAttribute('data-t') || '';
      return k.indexOf('nav.') === 0 && k !== 'nav.cta';
    });
  }

  function paintNav(d) {
    var links = navLinksAll();
    var items = current === 'track' ? d.nav : P.navDefault[lang()];
    if (!items || !items.length || !links.length) return;
    for (var i = 0; i < links.length; i++) {
      var it = items[i % items.length];
      links[i].textContent = it.label;
      links[i].setAttribute('href', it.href);
    }
  }

  function esc(x) {
    return String(x == null ? '' : x).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function coBlock(b) {
    var head = '<div class="co-head"><p class="eyebrow"><span class="eyebrow-dot" aria-hidden="true"></span>' + esc(b.kicker) + '</p>' +
      (b.lead ? '<p class="co-lead">' + esc(b.lead) + '</p>' : '') + '</div>';
    if (b.type === 'duo') {
      return '<div class="co-duo reveal">' + b.items.map(function (it) {
        return '<article class="co-quote" id="' + esc(it.id) + '"><h3>' + esc(it.kicker) + '</h3><p>' + esc(it.body) + '</p></article>';
      }).join('') + '</div>';
    }
    if (b.type === 'goals') {
      return '<div class="co-sec reveal" id="' + esc(b.id) + '">' + head +
        '<div class="co-goals">' + b.items.map(function (it, i) {
          return '<article class="co-goal"><span class="co-num">' + (i + 1) + '</span><b>' + esc(it.t) + '</b><p>' + esc(it.b) + '</p></article>';
        }).join('') + '</div></div>';
    }
    if (b.type === 'tags') {
      return '<div class="co-sec reveal" id="' + esc(b.id) + '">' + head +
        '<ul class="co-tags">' + b.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></div>';
    }
    if (b.type === 'values') {
      return '<div class="co-sec reveal" id="' + esc(b.id) + '">' + head +
        '<div class="co-values">' + b.items.map(function (it) {
          return '<article class="co-value"><b>' + esc(it.t) + '</b><p>' + esc(it.b) + '</p></article>';
        }).join('') + '</div></div>';
    }
    return '';
  }

  function reveal(scope) {
    requestAnimationFrame(function () {
      Array.prototype.forEach.call(scope.querySelectorAll('.reveal'), function (el) { el.classList.add('in'); });
    });
  }

  function paintCompany(d) {
    if (!coSec) return;
    var on = current === 'track' && !!d.company;
    coSec.hidden = !on;
    document.body.classList.toggle('is-company', on);
    if (!coBody) return;
    if (!on) { coBody.innerHTML = ''; return; }
    setText('coH2', d.company.h2);
    setText('coLead', d.company.lead);
    coBody.innerHTML = d.company.blocks.map(coBlock).join('');
    reveal(coSec);
  }

  function paintReports(d) {
    if (!repSec) return;
    var on = current !== 'track' && !!d.reports;
    repSec.hidden = !on;
    if (!on) { if (repList) repList.innerHTML = ''; return; }
    setText('rEyebrow', d.reports.eyebrow);
    setText('rH2', d.reports.h2);
    setText('rLead', d.reports.lead);
    if (repList) {
      repList.innerHTML = d.reports.items.map(function (it, i) { return featureBlock(it, i, lang()); }).join('');
      reveal(repList);
    }
  }

  function paintUI() {
    var U = P.ui[lang()];
    if (!U) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-st]'), function (el) {
      var v = U[el.getAttribute('data-st')];
      if (v != null) el.textContent = v;
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-st-ph]'), function (el) {
      var v = U[el.getAttribute('data-st-ph')];
      if (v != null) el.setAttribute('placeholder', v);
    });
    var note = document.querySelector('.form-note');
    if (note) {
      var nk = FORM_ENDPOINT ? 'form.noteApi' : 'form.note';
      if (U[nk]) note.textContent = U[nk];
    }
    var cta2 = document.querySelector('.hero-cta .btn-outline');
    if (cta2) {
      var co = current === 'track';
      cta2.textContent = co ? U['hero.cta2.co'] : U['hero.cta2.app'];
      cta2.setAttribute('href', co ? '#company' : '#features');
    }
  }

  function paint() {
    var L = lang();
    var d = P[current][L];
    var name = NAMES[current][L];

    setText('pEyebrow', d.eyebrow);
    setText('pH1a', d.h1[0]);
    setText('pH1b', d.h1[1]);
    setText('pH1c', d.h1[2]);
    setText('pLead', d.lead);

    var chips = document.querySelectorAll('.hero-chips .pchip');
    for (var i = 0; i < chips.length; i++) {
      if (d.chips[i] != null) chips[i].textContent = d.chips[i];
    }

    var wrap = document.querySelector('.phone-wrap');
    if (wrap) wrap.classList.toggle('no-fc', current !== 'track');

    var shot = $('pShot');
    if (shot) { shot.setAttribute('src', d.shot); shot.setAttribute('alt', d.shotAlt); }

    setText('fcLabel', d.fc1.label);
    setText('fcNote', d.fc1.note);
    setText('fc2t', d.fc2.title);
    setText('fc2s', d.fc2.sub);
    setText('fc3x', d.fc3);

    setText('fEyebrow', d.feat.eyebrow);
    setText('fH2', d.feat.h2);
    setText('fLead', d.feat.lead);

    if (featList) {
      featList.innerHTML = d.feat.items.map(function (it, idx) {
        return featureBlock(it, idx, L);
      }).join('');
      requestAnimationFrame(function () {
        Array.prototype.forEach.call(featList.querySelectorAll('.reveal'), function (el) {
          el.classList.add('in');
        });
      });
    }

    btns.forEach(function (b) {
      var on = b.getAttribute('data-product') === current;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      var nm = b.querySelector('.prod-name');
      var key = b.getAttribute('data-product');
      if (nm) nm.textContent = NAMES[key][L];
    });
    var sw = document.querySelector('.prod-switch');
    if (sw) sw.setAttribute('aria-label', L === 'en' ? 'Products' : 'المنتجات');

    paintNav(d);
    paintCompany(d);
    paintReports(d);
    paintUI();

    if (html.getAttribute('lang') === 'en') {
      document.title = 'SigmaTrack \u2014 ' + name;
    } else {
      document.title = name + ' \u2014 SigmaTrack';
    }
  }

  function setProduct(id, animate) {
    if (!P[id]) return;
    current = id;
    try { localStorage.setItem('st-product', id); } catch (e) {}

    if (!animate) { paint(); return; }
    [heroCopy, featList].forEach(function (el) {
      if (el) el.classList.add('is-swapping');
    });
    clearTimeout(timer);
    timer = setTimeout(function () {
      paint();
      requestAnimationFrame(function () {
        [heroCopy, featList].forEach(function (el) {
          if (el) el.classList.remove('is-swapping');
        });
      });
    }, 170);
  }

  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-product');
      if (id !== current) setProduct(id, true);
    });
  });

  var langBtn = document.getElementById('langBtn');
  if (langBtn) {
    langBtn.addEventListener('click', function () {
      setTimeout(paint, 0);
    });
  }

  /* ---- contact form: validated, then POSTed to FORM_ENDPOINT or mailed ---- */
  var msgForm = $('msgForm');
  if (msgForm) {
    var fName = $('fName'), fContact = $('fContact'), fMsg = $('fMsg');
    var eName = $('errName'), eContact = $('errContact'), eMsg = $('errMsg');
    var fStatus = $('formStatus');
    var sendBtn = msgForm.querySelector('button[type="submit"]');
    function fieldErr(el, msg) { if (el) el.textContent = msg || ''; }
    function fieldBad(el, bad) { if (el) el.classList.toggle('is-bad', !!bad); }
    function uiText(k) { var U = P.ui[lang()] || P.ui.ar; return U[k] || ''; }
    function say(text, kind) {
      if (!fStatus) return;
      fStatus.className = 'form-status' + (kind ? ' is-' + kind : '');
      fStatus.textContent = text || '';
    }
    function busy(on) {
      if (!sendBtn) return;
      sendBtn.disabled = !!on;
      sendBtn.textContent = on ? uiText('form.sending') : uiText('form.send');
    }
    msgForm.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var name = (fName && fName.value || '').trim();
      var contact = (fContact && fContact.value || '').trim();
      var message = (fMsg && fMsg.value || '').trim();
      var nameBad = name.length < 2;
      var contactBad = !(/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(contact) || contact.replace(/[^0-9]/g, '').length >= 8);
      var msgBad = message.length < 10;
      fieldErr(eName, nameBad ? uiText('err.name') : ''); fieldBad(fName, nameBad);
      fieldErr(eContact, contactBad ? uiText('err.contact') : ''); fieldBad(fContact, contactBad);
      fieldErr(eMsg, msgBad ? uiText('err.message') : ''); fieldBad(fMsg, msgBad);
      say('', '');
      if (nameBad || contactBad || msgBad) {
        var first = nameBad ? fName : (contactBad ? fContact : fMsg);
        if (first && first.focus) first.focus();
        return;
      }
      if (!FORM_ENDPOINT) {
        var subject = uiText('mail.subject').replace('{name}', name);
        var body = uiText('mail.body').replace('{name}', name).replace('{contact}', contact).replace('{message}', message);
        window.location.href = 'mailto:sigmatrack.app@gmail.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        say(uiText('form.sent') + ' ' + uiText('form.sentFallback'), 'ok');
        return;
      }
      var payload = {
        name: name, contact: contact, message: message,
        lang: lang(), product: current, page: 'sigmatrack-landing',
        sentAt: new Date().toISOString()
      };
      var done = false;
      busy(true);
      var timer = setTimeout(function () {
        if (done) return;
        done = true; busy(false); say(uiText('form.fail'), 'err');
      }, 15000);
      fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text().then(function (t) { return t; }, function () { return ''; });
      }).then(function (txt) {
        if (done) return;
        done = true; clearTimeout(timer); busy(false);
        var ok = true;
        if (txt) { try { var j = JSON.parse(txt); if (j && j.ok === false) ok = false; } catch (e) { } }
        if (ok) { say(uiText('form.ok'), 'ok'); if (msgForm.reset) msgForm.reset(); }
        else { say(uiText('form.fail'), 'err'); }
      }).catch(function () {
        if (done) return;
        done = true; clearTimeout(timer); busy(false); say(uiText('form.fail'), 'err');
      });
    });
  }

  paint();
})();
