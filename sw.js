
const CACHE = "camping-car-travel-v4";

const FILES = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg"
];

// INSTALLATION
self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

// SUPPRESSION DES ANCIENS CACHES
self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key =>
          key !== CACHE &&
          (
            key.startsWith("camping-car-travel-") ||
            key.startsWith("voyage-danemark-")
          )
        ).map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

// CHARGEMENT EN LIGNE ET HORS CONNEXION
self.addEventListener("fetch", event => {

  if (event.request.method !== "GET") return;

  const url = new URL(event.request.url);

  if (url.origin !== self.location.origin) return;

  if (!url.href.startsWith(self.registration.scope)) return;

  event.respondWith(
    fetch(event.request)
      .then(response => {

        if (response.ok) {
          const copy = response.clone();

          event.waitUntil(
            caches.open(CACHE)
              .then(cache => cache.put(event.request, copy))
          );
        }

        return response;
      })
      .catch(async () => {

        const cached = await caches.match(event.request);

        if (cached) return cached;

        if (event.request.mode === "navigate") {
          const page = await caches.match("./index.html");
          if (page) return page;
        }

        return new Response("Connexion indisponible", {
          status: 503
        });
      })
  );
});
