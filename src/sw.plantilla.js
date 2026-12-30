// Guarda la aplicación completa en el dispositivo. Los datos no pasan por aquí.
const CAJA = 'entrenador-pro-__VERSION__';
const ARCHIVOS = __ARCHIVOS__;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CAJA).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('entrenador-pro-') && x !== CAJA).map((x) => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const u = new URL(e.request.url);
  // Android: «Exportar chat» de WhatsApp enviado a la aplicación instalada. Se lee en el dispositivo y no sale de él.
  if (e.request.method === 'POST' && u.origin === location.origin && u.pathname.endsWith('/compartir')) {
    e.respondWith((async () => {
      const d = await e.request.formData(), f = d.getAll('chat').find((x) => x && x.size), c = await caches.open('compartido');
      await c.put('compartido', new Response(f || String(d.get('texto') || '')));
      return Response.redirect('./#chat', 303);
    })());
    return;
  }
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    // Con conexión, la última versión. Sin ella, o si tarda más de 3 segundos (mala cobertura en el campo), la guardada.
    const guardada = () => caches.match('./', { ignoreVary: true });
    const espera = new Promise((si) => setTimeout(si, 3000)).then(guardada);
    const red = fetch(e.request).catch(guardada);
    e.respondWith(Promise.race([red, espera.then((r) => r || red)]).then((r) => r || red));
    return;
  }
  e.respondWith(caches.match(e.request, { ignoreVary: true }).then((r) => r || fetch(e.request)));
});
