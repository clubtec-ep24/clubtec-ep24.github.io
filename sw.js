// Guarda el juego en el celular para que funcione sin internet.
const CACHE = "club-ep24:" + self.registration.scope;
const BASE = ["./", "index.html", "manifest.json", "icono-192.png", "icono-512.png"];
const EXTRA = ["logo.png", "imagen.png"]; // opcionales
self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(BASE);
    await Promise.all(EXTRA.map(f => c.add(f).catch(() => {})));
  }).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
// Primero internet (así llegan las correcciones); sin conexión usa la copia guardada.
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET" || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      if (r.ok) { const copia = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copia)); }
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
