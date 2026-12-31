// Rede primeiro, cache como reserva: quem já abriu o site consegue virar o ano mesmo se a internet cair.
const CACHE = 'virada-3';
const BASE = [
  './', 'css/estilo.css', 'manifest.webmanifest', 'icones/icone.svg',
  'js/app.js', 'js/calcadao.js', 'js/cenas.js', 'js/classicos.js', 'js/convite.js', 'js/guardar.js', 'js/musicas.js', 'js/palco.js', 'js/playlist.js', 'js/sua.js', 'js/tempo.js', 'js/tocadores.js',
  'js/som/achar-drop.js', 'js/som/baterias.js', 'js/som/compor.js', 'js/som/mesa.js', 'js/som/operario.js', 'js/som/segunda-mare.js',
];

self.addEventListener('install', (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  const nosso = u.origin === location.origin;
  const fonte = u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com';
  if (e.request.method !== 'GET' || (!nosso && !fonte)) return; // hora certa e YouTube passam direto
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const guardado = () => c.match(e.request, { ignoreSearch: e.request.mode === 'navigate' });
    if (fonte) { const g = await guardado(); if (g) return g; }
    try {
      const corte = new AbortController();
      const prazo = setTimeout(() => corte.abort(), 5000);
      const r = await fetch(e.request, { signal: corte.signal });
      clearTimeout(prazo);
      if (r.ok || r.type === 'opaque') c.put(e.request.mode === 'navigate' ? './' : e.request, r.clone());
      return r;
    } catch (erro) {
      const g = (await guardado()) ?? (e.request.mode === 'navigate' ? await c.match('./') : null);
      if (g) return g;
      throw erro;
    }
  })());
});
