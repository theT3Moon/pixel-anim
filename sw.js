/* PIXEL·ANIM — service worker
   Stratégie : précache de la coquille à l'installation, puis
   stale-while-revalidate (réponse immédiate depuis le cache, mise à jour
   réseau en arrière-plan). Incrémenter VERSION à chaque déploiement. */
const VERSION = 'pixelanim-v1.0.0';
const SHELL = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-32.png', './icons/icon-192.png', './icons/icon-512.png',
  './icons/maskable-192.png', './icons/maskable-512.png', './icons/apple-touch-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;           // aucune ressource externe
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // Navigations : toujours servir la coquille (index.html), y compris hors ligne.
    const key = req.mode === 'navigate' ? './index.html' : req;
    const cached = await cache.match(key, { ignoreSearch: req.mode === 'navigate' });
    const network = fetch(req).then(res => {
      if (res && res.ok && res.type === 'basic') cache.put(key, res.clone());
      return res;
    }).catch(() => null);
    if (cached) { e.waitUntil(network); return cached; }
    const res = await network;
    return res || new Response('Hors ligne', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
  })());
});
