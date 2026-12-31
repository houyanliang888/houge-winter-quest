const CACHE = "winterquest-v14";
self.addEventListener("install", (e) => { self.skipWaiting(); });
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = await cache.match(e.request);
      if (hit) return hit;
      try {
        const resp = await fetch(e.request);
        if (resp.ok && new URL(e.request.url).origin === self.location.origin) {
          cache.put(e.request, resp.clone());
        }
        return resp;
      } catch (err) {
        return hit || caches.match("./index.html") || Response.error();
      }
    })
  );
});
