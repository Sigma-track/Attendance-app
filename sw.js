/* Attendance Sheet - offline shell.
   Caches the app files so it opens with no connection. Data never leaves the device. */
var CACHE = 'attendance-shell-v7';
var SHELL = ['./index.html', './app.css', './app.js', './brand.config.js', './jsQR.js', './bue-logo.png', './sigmatrack-logo.png', './mark.svg', './inter-var.woff2', './icon-192.png', './icon-512.png', './manifest.json'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.map(function (k) { return k === CACHE ? null : caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var u = new URL(req.url);
  if (u.origin !== self.location.origin) return;
  e.respondWith(caches.match(req).then(function (hit) {
    if (hit) return hit;
    return caches.match('./index.html');
  }));
});
