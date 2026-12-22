// Tiene una copia della pagina sul telefono: in fiera la rete spesso non c'è. Con la rete, la copia si aggiorna da sola.
const COPIA = "stand-1", FILE = ["./", "stile.css", "pagina.js", "stand.js", "fonts/outfit-400.woff2", "fonts/outfit-600.woff2", "fonts/outfit-700.woff2"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(COPIA).then((c) => c.addAll(FILE)).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(COPIA).then(async (c) => {
    const mia = await c.match(e.request, { ignoreSearch: true }), rete = fetch(e.request).then((r) => { if (r.ok && mia) c.put(e.request.url.split("?")[0], r.clone()); return r; });
    if (!mia) return rete; rete.catch(() => {}); return mia;
  }));
});
