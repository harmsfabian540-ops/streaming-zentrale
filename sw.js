/* Sorgt dafür, dass die App auch ohne Netz startet. TMDB- und Wikidata-Antworten
   (und damit der Schlüssel) werden hier nie gespeichert, nur App-Dateien und Poster. */
const APP = 'sz-app-4', BILDER = 'sz-bilder-1';
const DATEIEN = ['./', 'index.html', 'style.css', 'links.js', 'app.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(APP).then(c => c.addAll(DATEIEN.map(d => new Request(d, { cache: 'reload' }))))); self.skipWaiting(); });
self.addEventListener('activate', e => e.waitUntil(caches.keys()
  .then(ks => Promise.all(ks.filter(k => k.startsWith('sz-') && k !== APP && k !== BILDER).map(k => caches.delete(k))))
  .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.hostname === 'image.tmdb.org') {
    e.respondWith(caches.open(BILDER).then(async c => {
      const alt = await c.match(e.request);
      if (alt) return alt;
      const neu = await fetch(e.request);
      if (neu.ok || neu.type === 'opaque') {
        e.waitUntil(c.put(e.request, neu.clone()).then(() => c.keys()).then(k => k.length > 250 ? Promise.all(k.slice(0, 50).map(x => c.delete(x))) : 0).catch(() => {}));
      }
      return neu;
    }));
  } else if (u.origin === location.origin && u.href.startsWith(self.registration.scope)) {
    // Erst das Netz (damit Updates ankommen), sonst die gespeicherte Fassung.
    e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(APP).then(c => c.put(e.request, k))); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || (e.request.mode === 'navigate' ? caches.match('index.html') : Response.error()))));
  }
});
