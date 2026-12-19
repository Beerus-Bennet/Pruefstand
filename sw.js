/* Prüfstand – Service Worker (Aufbau wie bei Uni-Kon.net)
   Hält die komplette Website inkl. aller Tests offline bereit.
   Bei jeder neuen Version APP_VERSION erhöhen (gleicher Wert wie in index.html).
   LIB_CACHE nur erhöhen, wenn sich Dateien in vendor/ ändern – dann werden sie neu geladen.
   Die Dateien der Tests kommen automatisch aus tests/tests.js. */
importScripts('./tests/tests.js');
const APP_VERSION = '1.5.3';
const APP_CACHE = 'pruefstand-app-' + APP_VERSION;
const LIB_CACHE = 'pruefstand-lib-1';
const KEEP = [APP_CACHE, LIB_CACHE];
const TESTS = self.TESTS || [];

// Pflicht: ohne diese Dateien startet die Website nicht offline
const APP_FILES = [
  './', './index.html', './manifest.json', './config.js', './tests/tests.js',
  './icons/favicon.svg', './icons/favicon-32.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-512.png', './icons/apple-touch-icon.png',
  './start/start.css', './start/start.js', './zugang/zugang.css', './zugang/zugang.js'
];
// Dateien der Tests und Vorschaubilder der Bereiche (hell und dunkel)
for (const t of TESTS) for (const f of (t.files || [])) if (!APP_FILES.includes('./' + f)) APP_FILES.push('./' + f);   // gemeinsame Dateien nur einmal
for (const id of ['uebersicht', ...TESTS.map(t => t.id)]) for (const th of ['light', 'dark']) APP_FILES.push(`./start/shots/${id}-${th}.webp`, `./start/shots/${id}-${th}-blur.webp`);

const FONT_FILES = [];
for (const w of [400, 500, 600, 700]) for (const s of ['latin', 'latin-ext']) FONT_FILES.push(`./vendor/fonts/inter-${s}-${w}-normal.woff2`);
const LIB_FILES = ['./vendor/three/three.min.js', './vendor/three/LICENSE.txt', './vendor/fonts/LICENSE-Inter.txt', ...FONT_FILES];

const abs = u => new URL(u, self.registration.scope).href;
const fresh = u => new Request(abs(u), { cache: 'reload' });

async function addMissing(cacheName, files){
  const cache = await caches.open(cacheName);
  await Promise.all(files.map(async u => {
    if (await cache.match(abs(u))) return;
    const resp = await fetch(fresh(u));
    if (!resp.ok) throw new Error('Datei fehlt: ' + u + ' (' + resp.status + ')');
    await cache.put(abs(u), resp);
  }));
}
async function hasAll(cacheName, files){
  if (!(await caches.has(cacheName))) return false;     // nicht anlegen, nur prüfen
  const cache = await caches.open(cacheName);
  for (const u of files) if (!(await cache.match(abs(u)))) return false;
  return true;
}
async function status(){
  const [app, lib] = await Promise.all([hasAll(APP_CACHE, APP_FILES), hasAll(LIB_CACHE, LIB_FILES)]);
  return { type: 'status', version: APP_VERSION, offline: app && lib };
}
async function broadcast(){
  const msg = await status();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage(msg);
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const app = await caches.open(APP_CACHE);
    await app.addAll(APP_FILES.map(fresh));
    await addMissing(LIB_CACHE, LIB_FILES);
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('pruefstand') && !KEEP.includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
    await broadcast();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'status') event.waitUntil((async () => { if (event.source) event.source.postMessage(await status()); })());
});

function timeout(ms){ return new Promise(resolve => setTimeout(() => resolve(null), ms)); }

// Seite, Manifest, Konfiguration und Testverzeichnis: zuerst aus dem Netz (Updates kommen sofort an),
// bei schlechtem Netz nach 4 s oder offline aus dem Speicher
function networkFirst(event, isNav){
  const url = new URL(event.request.url);
  url.hash = '';
  const net = fetch(new Request(url.href, { cache: 'no-cache', credentials: 'same-origin' })).then(resp => {
    if (resp && resp.ok && resp.type === 'basic') {
      const copy = resp.clone();
      return caches.open(APP_CACHE).then(c => c.put(url.href, copy)).catch(() => {}).then(() => resp);
    }
    return resp;
  });
  event.waitUntil(net.catch(() => {}));
  const cached = async () => (await caches.match(url.href, { cacheName: APP_CACHE, ignoreSearch: true })) ||
    (isNav ? caches.match(abs('./index.html'), { cacheName: APP_CACHE }) : null);
  return (async () => {
    try {
      const first = await Promise.race([net, timeout(4000)]);
      if (first) return first;
      return (await cached()) || await net;
    } catch (e) {
      const c = await cached();
      if (c) return c;
      if (isNav) return new Response('<!doctype html><meta charset="utf-8"><title>Offline</title><p style="font-family:sans-serif;padding:24px">Die Website ist gerade nicht erreichbar. Bitte einmal mit Internetverbindung öffnen.</p>', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
      return Response.error();
    }
  })();
}

// Tests, Bibliotheken, Schriften, Symbole: aus dem Speicher, sonst laden und merken
async function cacheFirst(req){
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const resp = await fetch(req);
  if (resp && resp.ok && resp.type === 'basic') {
    const cache = await caches.open(new URL(req.url).pathname.includes('/vendor/') ? LIB_CACHE : APP_CACHE);
    cache.put(req, resp.clone());
  }
  return resp;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/admin/') || url.pathname.includes('/creator/')) return;   // Admin und Creator-Dashboard immer frisch aus dem Netz
  if (req.headers.has('range')) return;
  const isNav = req.mode === 'navigate';
  if (isNav || /(\/|\.html|\/manifest\.json|\/config\.js|\/tests\/tests\.js)$/.test(url.pathname)) event.respondWith(networkFirst(event, isNav));
  else event.respondWith(cacheFirst(req));
});
