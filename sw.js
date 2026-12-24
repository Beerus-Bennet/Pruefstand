/* Prüfstand – Service Worker (Aufbau wie bei Uni-Kon.net)
   Hält die komplette Website inkl. aller Tests offline bereit.
   Bei jeder neuen Version APP_VERSION erhöhen (gleicher Wert wie in index.html) und UPDATE_NOTES anpassen:
   Spieler sehen dann einen Update-Hinweis und laden das Update mit einem Tipp herunter (wie bei einem Spiel).
   Die Website selbst (index.html, Tests) kommt immer aus dem Speicher der eigenen Version, damit nie alte
   und neue Dateien gemischt werden. Nur manifest.json und config.js kommen zuerst aus dem Netz.
   LIB_CACHE nur erhöhen, wenn sich Dateien in vendor/ ändern – dann werden sie neu geladen.
   Die Dateien der Tests kommen automatisch aus tests/tests.js. */
importScripts('./tests/tests.js');
const APP_VERSION = '1.5.9';
// Kurz und spielerfreundlich: was ist neu? (wird im Update-Hinweis gezeigt, höchstens 3–4 Punkte)
const UPDATE_NOTES = [
  'Reaktionstest: Nach jeder Aktion siehst du groß „Richtig“ oder „Falsch“.',
  'Auf Android-Handys vibriert es dazu – abschaltbar in den Einstellungen.'
];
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

// Alle Dateien dieser Version laden und dabei den Fortschritt melden (Dateien und Megabyte)
let downloading = null;
async function tell(msg){
  for (const c of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage(msg);
}
function download(report){
  if (downloading) return downloading;
  downloading = (async () => {
    const [app, lib] = await Promise.all([caches.open(APP_CACHE), caches.open(LIB_CACHE)]);
    const jobs = [...APP_FILES.map(u => [app, u, true]), ...LIB_FILES.map(u => [lib, u, false])];
    const total = jobs.length;
    let done = 0, bytes = 0, next = 0, lastReport = 0;
    const step = (force) => {
      if (!report) return;
      const now = Date.now();
      if (force || now - lastReport > 120) { lastReport = now; report({ done, total, bytes }); }
    };
    step(true);
    async function worker(){
      while (next < jobs.length) {
        const [cache, u, always] = jobs[next++];
        if (!always && await cache.match(abs(u))) { done++; step(); continue; }   // Bibliotheken nur, wenn sie fehlen
        const resp = await fetch(fresh(u));
        if (!resp.ok) throw new Error('Datei fehlt: ' + u + ' (' + resp.status + ')');
        const blob = await resp.clone().blob();
        await cache.put(abs(u), resp);
        bytes += blob.size; done++; step();
      }
    }
    await Promise.all(Array.from({ length: 6 }, worker));
    step(true);
  })();
  downloading.catch(() => { downloading = null; });   // nach einem Fehler darf es erneut versucht werden
  return downloading;
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    // Erste Installation: alles sofort laden und loslegen.
    // Update: nur bereitstellen. Der Spieler tippt im Update-Hinweis auf „Jetzt aktualisieren“, dann wird geladen.
    if (!self.registration.active) { await download(); await self.skipWaiting(); }
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    // Falls diese Version ohne Tipp aktiv wurde (z. B. alle Fenster geschlossen), fehlende Dateien jetzt nachladen
    if (!(await hasAll(APP_CACHE, APP_FILES) && await hasAll(LIB_CACHE, LIB_FILES))) { try { await download(); } catch (e) { /* später online */ } }
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('pruefstand') && !KEEP.includes(k)).map(k => caches.delete(k)));
    await self.clients.claim();
    await broadcast();
  })());
});

self.addEventListener('message', event => {
  const data = event.data || {};
  if (data.type === 'status') event.waitUntil((async () => { if (event.source) event.source.postMessage(await status()); })());
  if (data.type === 'update-info' && event.source) event.source.postMessage({ type: 'update-info', version: APP_VERSION, notes: UPDATE_NOTES, files: APP_FILES.length + LIB_FILES.length });
  // „Jetzt aktualisieren“ im Update-Hinweis: herunterladen, dann diese Version starten (die Seite lädt danach neu)
  if (data.type === 'update-start') event.waitUntil((async () => {
    try {
      await download(p => tell(Object.assign({ type: 'update-progress', version: APP_VERSION }, p)));
      await tell({ type: 'update-ready', version: APP_VERSION });
      await self.skipWaiting();
    } catch (e) {
      await tell({ type: 'update-error', version: APP_VERSION, message: String((e && e.message) || e) });
    }
  })());
});

function timeout(ms){ return new Promise(resolve => setTimeout(() => resolve(null), ms)); }

// Manifest und Konfiguration: zuerst aus dem Netz, bei schlechtem Netz nach 4 s oder offline aus dem Speicher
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

// Die Seite selbst und das Testverzeichnis: aus dem Speicher dieser Version (neue Versionen kommen über den
// Update-Hinweis). Fehlt die Datei dort, aus dem Netz wie bisher.
async function appShell(event, isNav){
  const url = new URL(event.request.url);
  url.hash = '';
  const cache = await caches.open(APP_CACHE);
  let hit = await cache.match(url.href, { ignoreSearch: true });
  if (!hit && isNav && /\/(index\.html)?$/.test(url.pathname)) hit = await cache.match(abs('./index.html'));
  return hit || networkFirst(event, isNav);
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
  if (/(\/manifest\.json|\/config\.js)$/.test(url.pathname)) event.respondWith(networkFirst(event, false));
  else if (isNav || /(\/|\.html|\/tests\/tests\.js)$/.test(url.pathname)) event.respondWith(appShell(event, isNav));
  else event.respondWith(cacheFirst(req));
});
