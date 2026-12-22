// Garde l'application utilisable sans réseau. Avec du réseau, la dernière version est toujours prise.
// Le préfixe évite de toucher aux caches des autres applications du même compte GitHub Pages.
const CACHE = 'gamebook-v9';
const FICHIERS = ['./', 'index.html', 'manifest.webmanifest', 'css/style.css', 'js/app.js', 'js/donnees.js', 'js/statistiques.js',
  'js/jeux/index.js', 'js/jeux/skyjo.js', 'js/jeux/uno.js', 'js/jeux/tarot.js', 'js/jeux/yams.js',
  'js/jeux/victoires.js', 'js/jeux/bataille-navale.js', 'js/jeux/tic-tac-toe.js', 'js/jeux/monopoly.js', 'js/jeux/trivial-pursuit.js',
  'js/jeux/dames.js', 'js/jeux/dominos.js', 'js/jeux/echecs.js', 'js/jeux/perso.js',
  'icones/icone-180.png', 'icones/icone-512.png'];

self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FICHIERS.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('gamebook-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    const garde = await cache.match(e.request, { ignoreSearch: true });
    const reseau = fetch(e.request.url, { cache: 'no-cache' }).then(r => { if (r.ok) e.waitUntil(cache.put(e.request, r.clone())); return r; });
    if (!garde) return reseau;
    // Réseau absent ou trop lent : on sert la copie gardée.
    return Promise.race([reseau.catch(() => garde), new Promise(ok => setTimeout(ok, 2500, garde))]);
  })());
});
