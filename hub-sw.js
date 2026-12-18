/* سيجما تراك - offline shell for the page that lists the systems. Network
   first, so an update lands on the next reload and the page still opens with no
   connection. Same worker as the products', with this page's own files. */
var CACHE = 'st-hub-v3';
var SHELL = [
  "./index.html",
  "./hub.css?v=2",
  "./hub.js?v=5",
  "./systems.config.js?v=4",
  "./manifest.json",
  "./brand/fonts/el-messiri.css",
  "./brand/inter.css",
  "./icon-192.png",
  "./icon-512.png",
  "./icon-maskable-512.png",
  "./brand/lockup-light.png",
  "./brand/lockup-dark.png"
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
