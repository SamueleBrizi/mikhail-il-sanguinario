/* sw.js — service worker dell'app: il gioco funziona anche offline e si aggiorna da solo.
   A ogni nuova versione (js/version.js) scarica tutti i file in una cache nuova; l'app mostra
   "Aggiornamento pronto" e al tocco passa alla versione nuova. */
// VERSION deve essere uguale a quella in js/version.js (le allinea tools/bump.py): cambiando questa riga
// il telefono capisce che c'è un aggiornamento.
const VERSION = '2.3.2';
const CACHE = 'mikhail-' + VERSION;
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'fonts/pirata-one-latin-400-normal.woff2', 'fonts/pixelify-sans-latin-400-normal.woff2', 'fonts/pixelify-sans-latin-600-normal.woff2', 'fonts/pixelify-sans-latin-700-normal.woff2', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/version.js', 'js/pwa.js', 'js/core.js', 'js/save.js', 'js/audio.js', 'js/input.js', 'js/crew.js', 'js/enemies.js', 'js/ships.js', 'js/navy.js', 'js/shipyard.js',
  'js/levels.js', 'js/levels2.js', 'js/story.js', 'js/story2.js', 'js/chapters.js', 'js/art-portrait.js', 'js/art-top.js', 'js/art-world.js', 'js/art-ships.js',
  'js/gen.js', 'js/fx.js', 'js/ai.js', 'js/field.js', 'js/goals.js', 'js/sea.js', 'js/cine.js', 'js/hud.js', 'js/ui.js', 'js/covo.js', 'js/game.js'];

self.addEventListener('install', (e) => {
  // cache: 'reload' evita di prendere copie vecchie dalla cache HTTP del browser
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('mikhail-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('message', (e) => { if (e.data === 'update') self.skipWaiting(); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // caratteri di Google: rete se c'è, altrimenti la copia salvata
  if (url.host.includes('fonts.g')) {
    e.respondWith(caches.open('mikhail-fonts').then((c) => fetch(req).then((r) => { c.put(req, r.clone()); return r; }).catch(() => c.match(req))));
    return;
  }
  if (url.origin !== location.origin) return;
  e.respondWith(caches.match(req, { ignoreSearch: true }).then((r) => r || fetch(req)));
});
