/* سيجما تراك — offline shell for the page that lists the systems.
   Network first: every load asks the server for the newest files and falls back
   to the cached copy when there is no connection, so an update lands on the next
   open and the page still opens offline from the home screen.
   It caches nothing outside this page's own files: the systems under
   products/ have their own service workers and their own caches. */
var CACHE = 'st-hub-v1';
var SHELL = [
  './',
  './index.html',
  './hub.css?v=2',
  './hub.js?v=4',
  './systems.config.js?v=4',
  './brand/fonts/el-messiri.css',
  './brand/inter.css',
  './brand/badge-192.png',
  './icon-512.png'
];
var BUDGET = 3500;

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    /* One missing file must not fail the whole install: add them one by one. */
    return Promise.all(SHELL.map(function (u) {
      return c.add(u).catch(function () { });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) {
      return (k === CACHE || k.indexOf('st-hub-') !== 0) ? null : caches.delete(k);
    }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  /* A page is fetched past the browser cache, so a ten-minute-old page never
     asks for the previous build's files. */
  var ask = req.mode === 'navigate' ? new Request(req.url, { cache: 'no-store', credentials: 'same-origin' }) : req;
  e.respondWith(new Promise(function (resolve) {
    var done = false;
    var finish = function (r) { if (!done) { done = true; resolve(r); } };
    var timer = setTimeout(function () {
      caches.match(req, { ignoreSearch: true }).then(function (h) { if (h) finish(h); });
    }, BUDGET);
    fetch(ask).then(function (res) {
      clearTimeout(timer);
      if (res && res.ok) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { });
      }
      finish(res);
    }).catch(function () {
      clearTimeout(timer);
      caches.match(req, { ignoreSearch: true }).then(function (h) {
        finish(h || caches.match('./index.html').then(function (i) { return i || new Response('Offline', { status: 504 }); }));
      });
    });
  }));
});
