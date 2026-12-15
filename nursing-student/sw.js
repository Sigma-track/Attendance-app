/* One shell for this institution's two pages: the student's page and the
   doctor's registration screen.

   Network first, like the rest of the product: every load asks for the newest
   file with a short budget and falls back to the cached copy, so a page opens
   in a hall with no signal and an update still lands on the next reload. Only
   this institution's own cache is ever deleted. */
var CACHE = 'attendance-nursing-student-v11';
var SHELL = [
  './', './index.html', './app.css', './brand.config.js', './manifest.json', './apple-touch-icon.png', './icon-192.png', './icon-512.png', './icon-maskable-512.png',
  './student/', './student/index.html', './student/student.css', './student/student.js', './student/manifest.json',
  './reg/', './reg/index.html', './reg/reg.css', './reg/reg.js',
  '../fonts/el-messiri.css',
  '../fonts/el-messiri/arabic-400.woff2',
  '../fonts/el-messiri/arabic-600.woff2',
  '../fonts/el-messiri/arabic-700.woff2',
  '../assets/faculty-badge.png',
  '../assets/university-mark.png',
  '../assets/university-mark-dark.png',
];
var BUDGET = 3500;
var FAMILY = 'attendance-nursing-student-';

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      return (k === CACHE || k.indexOf(FAMILY) !== 0) ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

function networkFirst(req) {
  return new Promise(function (resolve) {
    var done = false;
    var finish = function (r) { if (!done) { done = true; resolve(r); } };
    var timer = setTimeout(function () {
      caches.match(req).then(function (hit) { if (hit) finish(hit); });
    }, BUDGET);
    fetch(req).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { });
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

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* The sheet's answers are never cached: a registration must reach the server
     or wait in the page's own queue. */
  if (url.pathname.indexOf('/api') === 0 || url.search.indexOf('action=') >= 0) return;
  e.respondWith(networkFirst(req));
});
