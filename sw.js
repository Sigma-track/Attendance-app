/* Attendance Sheet - offline shell.
   Network first: every load asks the server for the newest files (3.5 s budget)
   and falls back to the cached copy when there is no connection, so an update
   lands on the next reload and the app still opens offline.
   Attendance data stays on the device unless the doctor connects a Google
   Sheets Web App link on the Cloud sync screen; only then are students and
   check-ins sent to that link. */
var CACHE = 'attendance-shell-v84';
var SHELL = ['./index.html', './app.css',
  './fonts/el-messiri.css',
  './fonts/el-messiri/arabic-400.woff2',
  './fonts/el-messiri/arabic-500.woff2',
  './fonts/el-messiri/arabic-600.woff2',
  './fonts/el-messiri/arabic-700.woff2', './app.js', './brand.config.js', './i18n.js', './sigmatrack-mark.png',
  './sigmatrack-logo-v2.png',
  './sigmatrack-logo-v2-clean.png', './assets/sigmatrack-full-dark.png', './assets/faculty-badge.png',
  './assets/sigmatrack-badge.png', './assets/sigmatrack-badge-dark.png', './assets/university-mark.png',
  './assets/university-mark-dark.png',
  './sigmatrack-lockup-dark.png', './sigmatrack-lockup-navy.png', './jsQR.js', './xlsx.mini.min.js', './bue-logo.png', './sigmatrack-logo.png', './mark.svg', './inter-var.woff2', './icon-192.png', './icon-512.png', './manifest.json'];
var BUDGET = 3500;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});

/* Every faculty link lives on the same origin, and caches are shared across
   all of them. Only caches that belong to this app are ours to delete: wiping
   another app's cache would break its offline copy the next time it is opened.
   CACHE is `attendance-<id>-vNN`, so its own family is the same name without
   the version. */
/* Both names exist: `attendance-shell-v74` and a faculty's
   `attendance-nursing-3159a448`, so the family is the name without either the
   version number or the hash. Without the hash case a faculty kept every old
   cache it ever made. */
var CACHE_FAMILY = CACHE.replace(/(-v\d+|-[0-9a-f]{8})$/, '-');

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      return (k === CACHE || k.indexOf(CACHE_FAMILY) !== 0) ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); })
    .then(function () { return self.clients.matchAll({ type: 'window' }); })
    .then(function (cs) { cs.forEach(function (c) { c.postMessage({ type: 'NEW_VERSION' }); }); }));
});

self.addEventListener('message', function (e) {
  if (e.data && e.data.type === 'SKIP_WAITING') self.skipWaiting();
});

function networkFirst(req) {
  return new Promise(function (resolve) {
    var done = false;
    function finish(r) { if (!done) { done = true; resolve(r); } }
    var timer = setTimeout(function () {
      caches.match(req).then(function (hit) { if (hit) finish(hit); });
    }, BUDGET);
    fetch(req).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok && res.type === 'basic') {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () {});
      }
      finish(res);
    }).catch(function () {
      clearTimeout(timer);
      caches.match(req).then(function (hit) {
        finish(hit || new Response('Offline', { status: 504, headers: { 'Content-Type': 'text/plain; charset=utf-8' } }));
      });
    });
  });
}

/* This app owns the files in its own folder and in its own fonts/ and
   assets/. A faculty build lives in a subfolder with its own service worker,
   and this one must never answer for it: no caching its files here, and no
   serving this app's copy of a page it asked for. */
var SCOPE_PATH = new URL(self.registration.scope).pathname;
function ownPath(path) {
  if (path.indexOf(SCOPE_PATH) !== 0) return false;
  var rest = path.slice(SCOPE_PATH.length);
  if (rest.indexOf('/') < 0) return true;
  return /^(fonts|assets)\//.test(rest);
}

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  if (!ownPath(u.pathname)) return;
  e.respondWith(networkFirst(req));
});
