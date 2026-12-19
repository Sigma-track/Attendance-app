/* Build the two products.

   Source of truth:
     app.js app.css product.css i18n.js jsQR.js xlsx.mini.min.js
     fonts/ assets/ icons fonts   (shared, at the root)
     draft/attendance-app-2026-12/index.html   (the app's page)
     products/<id>/brand.config.js   (that product's identity and palette)

   Output:
     products/<id>/   a complete, self-contained copy of the app for that
                      product: the shared files, the product's own config, a
                      manifest named after it, and an sw.js whose cache belongs
                      to it alone. SigmaSpot also carries the student page.

   Usage:
     node tools/build-products.mjs            write both product folders
     node tools/build-products.mjs --check    fail if the committed folders
                                              differ from a fresh build

   Expected drift: --check reports 11 files across the two products (app.js,
   i18n.js, product.css and sw.js in each, plus SigmaSpot's student page). Both
   folders were last built before later work on the shared engine, so the code
   at the root is newer than the copy. The difference is real and expected, not
   a broken build: rebuilding would change the app a doctor is using, so it is
   a decision to take on purpose, not a side effect of running this script.
*/
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const OUT = path.join(ROOT, 'products');

/* product.css is not shared: each product folder carries its own as source, the
   way it carries its own brand.config.js, so a product's own rules (SigmaSpot's
   arrival line and one-line link) are never overwritten by the base stylesheet. */
const SHARED = ['app.js', 'app.css', 'i18n.js', 'jsQR.js',
  'xlsx.mini.min.js', 'inter-var.woff2', 'sigmatrack-logo.png',
  'sigmatrack-logo-v2.png', 'sigmatrack-logo-v2-clean.png', 'sigmatrack-lockup-dark.png',
  'sigmatrack-lockup-navy.png', 'sigmatrack-mark.png',
  /* Another institution's crest. A product is SigmaTrack's own identity, so it
     never ships it; the institution puts its name in its own build. */
  'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
/* The maskable icon is the product's own, not the root's: it is the one the
   phone draws the app's shape from, and the products carry theirs. */
const DIRS = ['fonts', 'assets'];

/* The app's page lives in the archive now: the root opens the hub. The archived
   copy carries a <base> so it reads this folder's engine from the root, and it
   registers no service worker so it can never answer for a live page. A product
   folder is a real installed app, so it ships the page without the <base>, with
   the manifest link and the service worker registration back in place. */
/* The page every product ships. It used to be read from a draft product
   folder that no longer exists, which made the build fail before it wrote
   anything. The template is the product page itself: the archive's <base>,
   its manifest note and its "no service worker" note are put back in, and the
   build takes them out again per product. */
const PAGE = path.join(ROOT, 'tools', 'app-page.html');
const ARCHIVE_BASE = '<base href="../../">\n';
const ARCHIVE_MANIFEST = '<!-- archived: the manifest points at the live root, so this page does not install -->';
const BUILD_MANIFEST = '<link rel="manifest" href="manifest.json">';
const ARCHIVE_SW = `/* Archived copy: it reads the live engine at the root through <base>, and
   registers no service worker, so it can never answer for a live page. */`;
const BUILD_SW = `if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1')) {
  window.addEventListener('load', function () {
    navigator.serviceWorker.register('./sw.js').catch(function () {});
  });
}`;

function appPage() {
  let html = fs.readFileSync(PAGE, 'utf8');
  /* Fail loudly if the archived page stops looking like this: a build that
     quietly shipped a page with no manifest or no service worker would be a
     broken app that still passes every other check. */
  for (const [marker, what] of [[ARCHIVE_BASE, '<base>'], [ARCHIVE_MANIFEST, 'manifest placeholder'], [ARCHIVE_SW, 'service worker placeholder']]) {
    if (html.indexOf(marker) < 0) throw new Error('the archived page has no ' + what + ': ' + PAGE);
  }
  return html
    .replace(ARCHIVE_BASE, '')
    .replace(ARCHIVE_MANIFEST, BUILD_MANIFEST)
    .replace(ARCHIVE_SW, BUILD_SW);
}

const PRODUCTS = [
  { id: 'sigmacard', name: 'SigmaCard', desc: 'Attendance by card' },
  { id: 'sigmaspot', name: 'SigmaSpot', desc: 'Attendance by place', student: true }
];

/* GitHub Pages serves these files with a ten-minute cache and the names never
   change, so a phone that opened the app before a release keeps the old engine
   and the old stylesheet. Each file the page loads carries the build's version
   in its address, so a new build is a new address and the phone asks for it. */
const STAMPED = ['app.css', 'product.css', 'app.js', 'i18n.js', 'brand.config.js',
  'jsQR.js', 'xlsx.mini.min.js', 'student.js', 'student.css', '../app.css', '../brand.config.js'];

function stampAssets(html, ver) {
  let out = html;
  for (const f of STAMPED) out = out.split('"' + f + '"').join('"' + f + '?v=' + ver + '"');
  return out;
}

function copyFile(from, to) {
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(from, to);
}
function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const a = path.join(from, name), b = path.join(to, name);
    if (fs.statSync(a).isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

function manifestFor(p) {
  return JSON.stringify({
    /* The installed name is the app's, not the product's: Ali chose
       "Sigma Track" and a doctor's home screen keeps it, so a phone that has
       the app installed sees the same name after an update. */
    name: 'Sigma Track',
    short_name: 'Sigma Track',
    description: p.name + ' - ' + p.desc + ', by SigmaTrack.',
    id: './',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    /* The app's own chrome colours, the same ones its manifest carries: a
       product is the app, not a second palette. */
    background_color: '#FFFFFF',
    theme_color: '#1F4E5F',
    lang: 'en',
    dir: 'ltr',
    categories: ['education', 'productivity'],
    icons: [
      { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: './icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }, null, 2) + '\n';
}

/* Bumped when a product's own files change, so a phone holding the old
   cache is told to fetch the new screen. */
const CACHE_VERSION = { sigmacard: 9, sigmaspot: 20 };

function swFor(p) {
  const shell = ['./index.html', './app.css', './product.css', './app.js', './brand.config.js',
    './i18n.js', './jsQR.js', './xlsx.mini.min.js', './manifest.json', './inter-var.woff2',
    './fonts/el-messiri.css',
    './fonts/el-messiri/arabic-400.woff2', './fonts/el-messiri/arabic-500.woff2',
    './fonts/el-messiri/arabic-600.woff2', './fonts/el-messiri/arabic-700.woff2',
    './assets/sigmatrack-full-dark.png', './assets/sigmatrack-badge.png', './assets/sigmatrack-badge-dark.png',
    './sigmatrack-logo.png', './icon-192.png', './icon-512.png'];
  if (p.student) {
    shell.push('./student/', './student/index.html', './student/student.js', './student/student.css',
      './student/manifest.json');
  }
  return '/* ' + p.name + ' - offline shell. Network first, so an update lands on the\n' +
    '   next reload and the app still opens with no connection. */\n' +
    'var CACHE = \'attendance-' + p.id + '-v' + (CACHE_VERSION[p.id] || 1) + '\';\n' +
    'var SHELL = ' + JSON.stringify(shell, null, 2).replace(/\n/g, '\n') + ';\n' +
    'var BUDGET = 3500;\n' +
    'var CACHE_FAMILY = CACHE.replace(/(-v\\d+|-v\\d+$)/, \'-\');\n\n' +
    'self.addEventListener(\'install\', function (e) {\n' +
    '  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(SHELL); })\n' +
    '    .then(function () { return self.skipWaiting(); }));\n' +
    '});\n\n' +
    'self.addEventListener(\'activate\', function (e) {\n' +
    '  e.waitUntil(caches.keys().then(function (ks) {\n' +
    '    return Promise.all(ks.map(function (k) {\n' +
    '      return (k === CACHE || k.indexOf(CACHE_FAMILY) !== 0) ? null : caches.delete(k);\n' +
    '    }));\n' +
    '  }).then(function () { return self.clients.claim(); }));\n' +
    '});\n\n' +
    'self.addEventListener(\'fetch\', function (e) {\n' +
    '  var req = e.request;\n' +
    '  if (req.method !== \'GET\') return;\n' +
    '  var url = new URL(req.url);\n' +
    '  if (url.origin !== self.location.origin) return;\n' +
    '  if (url.search.indexOf(\'action=\') >= 0) return;\n' +
    '  /* A page is fetched past the browser cache: a ten-minute-old page would\n' +
    '     ask for the previous build\'s files and the update would never show. */\n' +
    '  var ask = req.mode === \'navigate\' ? new Request(req.url, { cache: \'no-store\', credentials: \'same-origin\' }) : req;\n' +
    '  e.respondWith(new Promise(function (resolve) {\n' +
    '    var done = false;\n' +
    '    var finish = function (r) { if (!done) { done = true; resolve(r); } };\n' +
    '    var timer = setTimeout(function () { caches.match(req, { ignoreSearch: true }).then(function (h) { if (h) finish(h); }); }, BUDGET);\n' +
    '    fetch(ask).then(function (res) {\n' +
    '      clearTimeout(timer);\n' +
    '      if (res && res.ok) { var copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, copy); }).catch(function () { }); }\n' +
    '      finish(res);\n' +
    '    }).catch(function () {\n' +
    '      clearTimeout(timer);\n' +
    '      caches.match(req, { ignoreSearch: true }).then(function (h) { finish(h || new Response(\'Offline\', { status: 504 })); });\n' +
    '    });\n' +
    '  }));\n' +
    '});\n';
}

/* The student page is written for the faculty folder, two levels down; in a
   product build it sits one level down, so its paths move up one. */
/* SigmaSpot's student page has its own source: its tap is answered on the phone
   and uploads in waves, which the shared student page does not do, and its name
   is the product's. The source keeps the shared, root-relative paths; the build
   rewrites them for the product folder, the same way it does for the app page. */
function studentFor(dir, ver) {
  const from = path.join(ROOT, 'tools', 'student-spot');
  const to = path.join(dir, 'student');
  copyDir(from, to);
  /* The source page is `page.html`, not `index.html`: a source folder with an
     index page is a page of its own on the published site, and it was serving a
     broken copy of this screen to anyone who found the address. The build gives
     it the name the product needs. */
  const src = path.join(to, 'page.html');
  if (fs.existsSync(src)) fs.renameSync(src, path.join(to, 'index.html'));
  ['index.html', 'student.js', 'student.css', 'manifest.json'].forEach(function (f) {
    const p = path.join(to, f);
    if (!fs.existsSync(p)) return;
    if (f === 'index.html' && ver) fs.writeFileSync(p, stampAssets(fs.readFileSync(p, 'utf8'), ver));
    let s = fs.readFileSync(p, 'utf8');
    s = s.split('../../fonts/').join('../fonts/').split('../../assets/').join('../assets/');
    fs.writeFileSync(p, s);
  });
}

function build(targetRoot) {
  for (const p of PRODUCTS) {
    const dir = path.join(targetRoot, p.id);
    fs.mkdirSync(dir, { recursive: true });
    for (const f of SHARED) {
      /* SigmaSpot's engine has its own source: the hall screen carries the
         arrival line, the close guard and its own counters, which the shared
         engine does not. Copying the shared one over it is what erased that
         work before. */
      const from = (p.id === 'sigmaspot' && f === 'app.js')
        ? path.join(ROOT, 'tools', 'sigmaspot-app', 'app.js')
        : path.join(ROOT, f);
      if (fs.existsSync(from)) copyFile(from, path.join(dir, f));
    }
    /* The tab and the installed name carry the product, not the platform, so
       a doctor with both apps open can tell which one is which before the
       app has even booted. */
    let html = appPage();
    for (const [from, to, what] of [
      ['<title>SigmaTrack</title>', '<title>Sigma Track</title>', 'title'],
      ['name="apple-mobile-web-app-title" content="SigmaTrack"',
        'name="apple-mobile-web-app-title" content="Sigma Track"', 'install name']]) {
      if (html.indexOf(from) < 0) throw new Error('the app page has no ' + what + ' to rename for ' + p.id);
      html = html.replace(from, to);
    }
    html = stampAssets(html, CACHE_VERSION[p.id] || 1);
    fs.writeFileSync(path.join(dir, 'index.html'), html);
    /* The product's own config is source, not output: it is carried as it
       stands, so the built folder is complete on its own. */
    copyFile(path.join(OUT, p.id, 'brand.config.js'), path.join(dir, 'brand.config.js'));
    for (const d of DIRS) {
      if (fs.existsSync(path.join(ROOT, d))) copyDir(path.join(ROOT, d), path.join(dir, d));
    }
    fs.writeFileSync(path.join(dir, 'manifest.json'), manifestFor(p));
    fs.writeFileSync(path.join(dir, 'sw.js'), swFor(p));
    if (p.student) studentFor(dir, CACHE_VERSION[p.id] || 1);
  }
}

function snapshot(dir) {
  const out = {};
  (function walk(d, rel) {
    for (const name of fs.readdirSync(d).sort()) {
      const a = path.join(d, name), r = rel ? rel + '/' + name : name;
      if (fs.statSync(a).isDirectory()) walk(a, r);
      else out[r] = fs.readFileSync(a);
    }
  })(dir, '');
  return out;
}

if (process.argv.includes('--check')) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'products-'));
  build(tmp);
  let bad = 0;
  for (const p of PRODUCTS) {
    const a = snapshot(path.join(tmp, p.id));
    const b = fs.existsSync(path.join(OUT, p.id)) ? snapshot(path.join(OUT, p.id)) : {};
    /* Only the files the build produces are compared: a product folder may
       carry a hand-written file beside them, and that is not drift. */
    for (const n of Object.keys(a)) {
      if (!b[n] || !a[n].equals(b[n])) { console.log('differs: ' + p.id + '/' + n); bad++; }
    }
  }
  fs.rmSync(tmp, { recursive: true, force: true });
  if (bad) { console.log(bad + ' file(s) differ; run node tools/build-products.mjs'); process.exit(1); }
  console.log('ok     the product builds are in step with the shared code');
} else {
  build(OUT);
  for (const p of PRODUCTS) {
    const files = Object.keys(snapshot(path.join(OUT, p.id))).length;
    console.log('built  ' + p.id + '  ' + files + ' files' + (p.student ? '  (with the student page)' : ''));
  }
}
