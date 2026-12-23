/* BharatFlow Societies — PWA service worker
   Pages: network-first (fresh deploys always win). Hashed assets: cache-first. */
const CACHE = "bf-societies-v1";

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))),
    ).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        return cached || caches.match(new URL("./", self.location.href));
      }),
    );
    return;
  }

  const isAsset = /\/assets\//.test(url.pathname) || ["script", "style", "image", "font"].includes(request.destination);
  if (isAsset) {
    event.respondWith(
      caches.match(request).then((cached) =>
        cached ||
        fetch(request).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return res;
        }),
      ),
    );
  }
});
