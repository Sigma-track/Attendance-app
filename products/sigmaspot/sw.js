/* SigmaSpot - offline shell. Network first, so an update lands on the
   next reload and the app still opens with no connection. */
var CACHE = 'attendance-sigmaspot-v21';
var SHELL = [
  "./index.html",
  "./app.css",
  "./product.css",
  "./app.js",
  "./brand.config.js",
  "./i18n.js",
  "./jsQR.js",
  "./xlsx.mini.min.js",
  "./manifest.json",
  "./inter-var.woff2",
  "./fonts/el-messiri.css",
  "./fonts/el-messiri/arabic-400.woff2",
  "./fonts/el-messiri/arabic-500.woff2",
  "./fonts/el-messiri/arabic-600.woff2",
  "./fonts/el-messiri/arabic-700.woff2",
  "./assets/sigmatrack-full-dark.png",
  "./assets/sigmatrack-badge.png",
  "./assets/sigmatrack-badge-dark.png",
  "./sigmatrack-logo.png",
  "./icon-192.png",
  "./icon-512.png",
  "./student/",
  "./student/index.html",
  "./student/student.js",
  "./student/student.css",
  "./student/manifest.json"
];
var BUDGET = 3500;
var CACHE_FAMILY = CACHE.replace(/(-v\d+|-v\d+$)/, '-');

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })
    .then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      return (k === CACHE || k.indexOf(CACHE_FAMILY) !== 0) ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.search.indexOf('action=') >= 0) return;
  /* A page is fetched past the browser cache: a ten-minute-old page would
     ask for the previous build's files and the update would never show. */
  var ask = req.mode === 'navigate' ? new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }) : req;
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var finish = function (r) { if (!done) { done = true; resolve(r); } };
    var timer = setTimeout(function () { caches.match(req, { ignoreSearch: true }).then(function (h) { if (h) finish(h); }); }, BUDGET);
    fetch(ask).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { }); }
      finish(res);
    }).catch(function () {
      clearTimeout(timer);
      caches.match(req, { ignoreSearch: true }).then(function (h) { finish(h || new Response('Offline', { status: 504 })); });
    });
  }));
});
