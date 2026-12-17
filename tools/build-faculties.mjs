/* Build one folder per faculty from the shared codebase.

   Source of truth:
     app.js app.css i18n.js sw.js fonts/ assets/ ...              (shared)
     draft/attendance-app-2026-12/index.html                      (the app page)
     faculties/<id>/brand.config.js                               (per faculty)
     faculties/<id>/assets/                                       (per faculty)

   Output:
     <id>/  a complete, self-contained copy of the app for that faculty:
            the shared files, that faculty's config, its assets, a manifest
            named after it, and an sw.js whose cache name belongs to it alone.

   Usage:
     node tools/build-faculties.mjs            write every faculty folder
     node tools/build-faculties.mjs --check    build to a temp folder and fail
                                               if the committed folders differ

   Expected drift: --check reports nursing on app.js, index.html and sw.js. That
   copy was last built before the product identity work, so the shared code at
   the root is newer than the copy. The difference is real and expected, not a
   broken build: rebuilding nursing would change the app doctors use, so it is
   a decision to take on purpose, not a side effect of running this script.
*/
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import crypto from 'node:crypto';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const FAC = path.join(ROOT, 'faculties');
/* nursing-student/ is the new institution: the student's page and the doctor's
   registration screen, with their own cache and their own manifest. It is its
   own thing, so no faculty build carries a copy of it. */
const SKIP = new Set(['.git', 'faculties', 'tools', 'nursing-student', 'sigma-student', 'nursing', 'node_modules', '.github', '.vscode',
  /* the site around the app, not the app: the company page, the archived page
     it reads, the landing page and the two product pages. A faculty build is
     the app alone, so none of these belong in it. */
  'company', 'draft', 'landing', 'products', 'product.css', 'brand', 'docs']);
/* Written per faculty, never copied from the root. */
const GENERATED = new Set(['brand.config.js', 'sw.js', 'manifest.json', 'index.html']);
/* Root files this app does not load: other brands' artwork, the maskable icon
   (a faculty build draws its own), the sheet script and the repo readme. A
   faculty build ships what it uses, so its offline cache carries no other
   institution's artwork. */
const UNUSED = ['sigmatrack-logo-v2.png', 'sigmatrack-logo-v2-clean.png',
  'sigmatrack-lockup-dark.png', 'sigmatrack-lockup-navy.png', 'sigmatrack-mark.png',
  'icon-maskable-512.png', 'Code.gs', 'README.md',
  /* the hub's own files: the list of systems, and its styles and script */
  'systems.config.js', 'hub.css', 'hub.js'];

function facultyIds() {
  if (!fs.existsSync(FAC)) return [];
  return fs.readdirSync(FAC).filter(function (d) {
    return fs.statSync(path.join(FAC, d)).isDirectory();
  }).sort();
}

function loadBrand(file) {
  const src = fs.readFileSync(file, 'utf8');
  const win = {};
  /* The config assigns window.BRAND; give it a window and read it back. */
  new Function('window', src)(win);
  if (!win.BRAND || !win.BRAND.profiles) throw new Error('no BRAND in ' + file);
  return win.BRAND;
}

/* The app's page lives in the archive now: the root opens the company page.
   The archived copy carries a <base> so it reads this folder's engine from the
   root, and it registers no service worker so it can never answer for a live
   page. A faculty build sits beside the engine and is a real installed app, so
   it ships the page without the <base>, with the manifest link and the service
   worker registration back in place. */
const PAGE = path.join(ROOT, 'products', 'sigmadraft', 'index.html');
const ARCHIVE_BASE = '<base href="../../">\n';
const ARCHIVE_MANIFEST = '<!-- archived: the manifest points at the live root, so this page does not install -->';
const BUILD_MANIFEST = '<link rel="manifest" href="manifest.json">';
const ARCHIVE_SW = `/* Archived copy: it reads the live engine at the root through <base>, and
   registers no service worker, so it can never answer for a live page. */`;
/* product.css dresses the product pages (SigmaCard, SigmaSpot). A faculty
   build is the app alone and does not ship it, so the link comes out with it
   rather than staying in the page as a request for a file that is not there. */
const PRODUCT_CSS = '<link rel="stylesheet" href="product.css">\n';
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
  for (const [marker, what] of [[ARCHIVE_BASE, '<base>'], [ARCHIVE_MANIFEST, 'manifest placeholder'],
      [ARCHIVE_SW, 'service worker placeholder'], [PRODUCT_CSS, 'product.css link']]) {
    if (html.indexOf(marker) < 0) throw new Error('the archived page has no ' + what + ': ' + PAGE);
  }
  return html
    .replace(ARCHIVE_BASE, '')
    .replace(ARCHIVE_MANIFEST, BUILD_MANIFEST)
    .replace(ARCHIVE_SW, BUILD_SW)
    .replace(PRODUCT_CSS, '');
}

function copyDir(from, to) {
  fs.mkdirSync(to, { recursive: true });
  for (const name of fs.readdirSync(from)) {
    const a = path.join(from, name), b = path.join(to, name);
    const st = fs.statSync(a);
    if (st.isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }
}

/* The cache name is the app family plus a hash of the shared code, so any
   change to the app lands a new cache for every faculty without anyone
   remembering to bump a number, and nothing changes when nothing changed. */
function cacheName(id) {
  const h = crypto.createHash('sha256');
  ['app.js', 'app.css', 'i18n.js', 'sw.js'].forEach(function (f) {
    h.update(fs.readFileSync(path.join(ROOT, f)));
  });
  /* the page as a faculty build ships it, so the <base> and the archive's own
     notes never move a cache name */
  h.update(appPage());
  /* The faculty's own config as well: a new Sheet link, name or badge is a new
     build, and a phone must not keep serving the old one from its cache. */
  h.update(fs.readFileSync(path.join(ROOT, 'faculties', id, 'brand.config.js')));
  return 'attendance-' + id + '-' + h.digest('hex').slice(0, 8);
}

function manifestFor(id, brand, hasMaskable) {
  const p = brand.profiles[brand.active];
  const name = p.facultyEn || p.name || id;
  const shortName = p.shortName || (p.facultyEn || p.name || id).slice(0, 12);
  return {
    id: './',
    name: name + ' \u2014 Attendance',
    short_name: shortName,
    description: name + ' lecture attendance: today\u2019s lectures, live check-in, and attendance sheets.',
    start_url: './index.html',
    scope: './',
    display: 'standalone',
    display_override: ['standalone', 'minimal-ui'],
    orientation: 'portrait',
    background_color: '#FFFFFF',
    theme_color: (brand.colors && brand.colors.ink) || '#1F4E5F',
    /* The app opens in Arabic, so the installed window, its splash screen and
       the install sheet describe an Arabic, right-to-left app. */
    lang: 'ar',
    dir: 'rtl',
    categories: ['education', 'productivity'],
    icons: [
      { src: './icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: './icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' }
    ].concat(hasMaskable
      ? [{ src: './icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }]
      : [])
  };
}

function buildOne(id, outRoot) {
  const dir = path.join(FAC, id);
  const cfgFile = path.join(dir, 'brand.config.js');
  if (!fs.existsSync(cfgFile)) throw new Error('missing ' + cfgFile);
  const brand = loadBrand(cfgFile);
  const out = path.join(outRoot, id);
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  /* everything shared, as it stands at the root */
  for (const name of fs.readdirSync(ROOT)) {
    if (SKIP.has(name) || name.charAt(0) === '.' || GENERATED.has(name)) continue;
    if (UNUSED.indexOf(name) > -1) continue;
    if (facultyIds().indexOf(name) > -1) continue;
    const a = path.join(ROOT, name), b = path.join(out, name);
    if (fs.statSync(a).isDirectory()) copyDir(a, b);
    else fs.copyFileSync(a, b);
  }

  /* this faculty's own files */
  fs.copyFileSync(cfgFile, path.join(out, 'brand.config.js'));
  const assets = path.join(dir, 'assets');
  if (fs.existsSync(assets)) copyDir(assets, path.join(out, 'assets'));

  /* service worker with a cache name of its own */
  const cache = cacheName(id);
  let sw = fs.readFileSync(path.join(ROOT, 'sw.js'), 'utf8')
    .replace(/var CACHE = '[^']*';/, "var CACHE = '" + cache + "';");
  /* The offline shell lists only files this folder actually has. */
  UNUSED.forEach(function (f) {
    sw = sw.split("'./" + f + "', ").join('').split("'./" + f + "',").join('');
  });
  if (sw.indexOf(cache) < 0) throw new Error('cache name not replaced for ' + id);
  fs.writeFileSync(path.join(out, 'sw.js'), sw);

  /* manifest, title, install name */
  const man = manifestFor(id, brand, fs.existsSync(path.join(dir, 'assets', 'icon-maskable-512.png')));
  fs.writeFileSync(path.join(out, 'manifest.json'), JSON.stringify(man, null, 2) + '\n');

  const p = brand.profiles[brand.active];
  let html = appPage();
  html = html.replace(/<title>[^<]*<\/title>/, '<title>' + esc(man.name) + '</title>');
  html = html.replace(/(<meta name="apple-mobile-web-app-title" content=")[^"]*(")/,
    '$1' + esc(man.short_name) + '$2');
  fs.writeFileSync(path.join(out, 'index.html'), html);

  /* The badge doubles as the install icon. A build with no badge artwork keeps
     the SigmaTrack icons it ships, so no institution's mark is ever copied. */
  const badge = p.badgeLogo ? path.join(out, 'assets', path.basename(p.badgeLogo)) : '';
  if (p.badgeLogo && fs.existsSync(path.join(out, p.badgeLogo))) {
    fs.copyFileSync(path.join(out, p.badgeLogo), path.join(out, 'icon-192.png'));
    fs.copyFileSync(path.join(out, p.badgeLogo), path.join(out, 'icon-512.png'));
  } else if (badge && fs.existsSync(badge)) {
    fs.copyFileSync(badge, path.join(out, 'icon-192.png'));
    fs.copyFileSync(badge, path.join(out, 'icon-512.png'));
  }

  /* A faculty that ships its own install icons (opaque, at the exact sizes the
     manifest and iOS ask for, plus the 180px one iOS wants) uses them. The
     badge above is transparent, and iOS fills transparent icon pixels with
     black, so those icons win over it. */
  ['icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'icon-maskable-512.png'].forEach(function (f) {
    const own = path.join(dir, 'assets', f);
    if (!fs.existsSync(own)) return;
    fs.copyFileSync(own, path.join(out, f));
    /* they belong at the top of the build, where the manifest and the meta
       point; the copy under assets/ would be a second, unused weight. */
    const dup = path.join(out, 'assets', f);
    if (fs.existsSync(dup)) fs.rmSync(dup);
  });
  return { id: id, out: out, cache: cache, files: countFiles(out) };
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function countFiles(dir) {
  let n = 0;
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name);
    n += fs.statSync(p).isDirectory() ? countFiles(p) : 1;
  }
  return n;
}

function walk(dir, base, out) {
  for (const name of fs.readdirSync(dir)) {
    const p = path.join(dir, name), rel = path.join(base || '', name);
    const st = fs.statSync(p);
    if (st.isDirectory()) walk(p, rel, out);
    else out[rel] = crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
  }
  return out;
}

function diffTree(a, b) {
  const A = walk(a, '', {}), B = fs.existsSync(b) ? walk(b, '', {}) : {};
  const problems = [];
  Object.keys(A).forEach(function (k) {
    if (!(k in B)) problems.push('missing in ' + b + ': ' + k);
    else if (A[k] !== B[k]) problems.push('differs: ' + k);
  });
  Object.keys(B).forEach(function (k) { if (!(k in A)) problems.push('extra in ' + b + ': ' + k); });
  return problems;
}

const check = process.argv.indexOf('--check') > -1;
const ids = facultyIds();
if (!ids.length) {
  console.log('no faculties/ yet: nothing to build');
  process.exit(0);
}

if (check) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'fac-'));
  let bad = 0;
  ids.forEach(function (id) {
    const r = buildOne(id, tmp);
    const problems = diffTree(r.out, path.join(ROOT, id));
    if (problems.length) {
      bad++;
      console.log('STALE ' + id + ' (' + problems.length + ')');
      problems.slice(0, 8).forEach(function (p) { console.log('  ' + p); });
    } else {
      console.log('ok     ' + id + '  ' + r.files + ' files  cache ' + r.cache);
    }
  });
  fs.rmSync(tmp, { recursive: true, force: true });
  process.exit(bad ? 1 : 0);
}

ids.forEach(function (id) {
  const r = buildOne(id, ROOT);
  console.log('built  ' + id + '  ' + r.files + ' files  cache ' + r.cache);
});
