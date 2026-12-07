/* Prompt Engineer — mobile service worker (offline support) */
const CACHE = 'pe-mobile-9c8e7d61';
const ASSETS = [
  './',
  './index.html',
  './mobile.css',
  './ui.js',
  './lottie.min.js',
  './skills.js',
  './commands.js',
  './bests.js',
  './anim.js',
  './i18n.js',
  './core.js',
  './icons.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './prompt-engineer-icon.png'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      Promise.all(ASSETS.map(a => c.add(new Request(a, { cache: 'reload' })).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  /* the page shell is always fetched fresh, cache is only the offline fallback */
  if (url.origin === location.origin) {
    const isShell = req.mode === 'navigate' ||
      (req.headers.get('accept') || '').includes('text/html');
    if (isShell) {
      e.respondWith(
        fetch(req).then(res => {
          if (res && res.status === 200 && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
          }
          return res;
        }).catch(() => caches.match(req, { ignoreSearch: true }))
      );
      return;
    }

    /* assets: matched on the full URL, ?v= included. index.html (always fresh)
       names the version it needs, so after an update an old cached script can
       never run next to the new core.js. The query-less precache is only the
       offline fallback. */
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        if (res && res.status === 200 && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => caches.match(req, { ignoreSearch: true })))
    );
    return;
  }

  /* fonts/CDN: cache first, fall back to network.
     respondWith() rejects a null response, so the offline path has to return a
     real Response -- Response.error() is the documented placeholder. */
  e.respondWith(
    caches.match(req).then(hit => hit || fetch(req).catch(() => Response.error()))
  );
});
