const CACHE_NAME = "arabicflow-cache-v3";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./characters.html",
  "./characters.js",
  "./viewer.html",
  "./script.js",
  "./style.css",
  "./search.html",
  "./search.js",
  "./quiz.html",
  "./quiz.js",
  "./contact.html",
  "./contact.js",
  "./stories.html",
  "./stories.js",
  "./dialect.html",
  "./storyViewer.html",
  "./storyViewer.js",
  "./keyboard.html",
  "./keyboard.js",
  "./sentence.html",
  "./sentence.js",
  "./manifest.json",
  "./data.json",
  "./icon.svg",
  "./icon-192.png",
  "./icon-512.png",
  "./flute.mp3"
];

// ===== INSTALL EVENT =====
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[Service Worker] Pre-caching offline assets");
      // Cache files individually to avoid failure of caching everything if one file fails
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) => {
          return cache.add(url).catch((err) => {
            console.warn(`[Service Worker] Failed to cache: ${url}`, err);
          });
        })
      );
    })
  );
  self.skipWaiting();
});

// ===== ACTIVATE EVENT =====
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log("[Service Worker] Removing old cache", key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// ===== FETCH EVENT (Stale-While-Revalidate) =====
self.addEventListener("fetch", (event) => {
  // Only handle HTTP/HTTPS protocols (avoid chrome-extension:// or file://)
  if (!event.request.url.startsWith(self.location.origin)) {
    return;
  }

  // Handle music file caching specifically if needed, or default stale-while-revalidate
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch new version in background to update cache (Stale-While-Revalidate)
        fetch(event.request)
          .then((networkResponse) => {
            if (networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => {
                cache.put(event.request, networkResponse);
              });
            }
          })
          .catch(() => {
            // Ignore background fetch errors (e.g. offline)
          });
        return cachedResponse;
      }

      // If not in cache, fallback to network
      return fetch(event.request)
        .then((networkResponse) => {
          if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== "basic") {
            return networkResponse;
          }
          // Clone network response to save in cache
          const responseToCache = networkResponse.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });
          return networkResponse;
        })
        .catch((err) => {
          console.warn("[Service Worker] Fetch failed offline", err);
          // If offline and request is an HTML page, we could return a fallback offline page,
          // but since all pages are pre-cached, stale-while-revalidate has us covered.
        });
    })
  );
});
