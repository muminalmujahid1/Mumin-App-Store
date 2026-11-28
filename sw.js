const CACHE = "mumin-app-store-v4";

const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./assets/mumin-app-store-logo.jpg",
  "./assets/icon-192.png",
  "./assets/icon-512.png"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE).then(async cache => {
      await Promise.all(
        FILES.map(async file => {
          try {
            await cache.add(new Request(file, { cache: "reload" }));
          } catch (error) {
            console.warn("Cache skipped:", file, error);
          }
        })
      );
    })
  );

  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys
          .filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      )
    )
  );

  self.clients.claim();
});

// Network first: show the newest version, use the saved copy only when offline
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;

  // The API and other websites are not handled here
  if (new URL(event.request.url).origin !== self.location.origin) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {
        if (response.ok && !event.request.url.includes("admin")) {
          const copy = response.clone();
          event.waitUntil(
            caches.open(CACHE).then(cache => cache.put(event.request, copy))
          );
        }
        return response;
      })
      .catch(async () =>
        (await caches.match(event.request)) || Response.error()
      )
  );
});
