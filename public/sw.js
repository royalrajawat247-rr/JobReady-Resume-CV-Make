const CACHE = "jr-v18-20270102";
const FILES = [
  "/",
  "/index.html",
  "/samples.js",
  "/jobready-utils.js",
  "/photo3d-icon.js",
  "/manifest.json",
  "/favicon.ico",
  "/icons/icon-192x192.png",
  "/icons/icon-512x512.png",
  "/icons/icon-maskable-192x192.png",
  "/icons/icon-maskable-512x512.png",
  "/icons/apple-touch-icon.png",
  "/icons/splash-emblem.png"
];

self.addEventListener("install", e => {
  e.waitUntil(
    caches.open(CACHE)
      .then(c => c.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k.startsWith("jr-") && k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Network-first strategy for navigation / same-origin static assets
self.addEventListener("fetch", e => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    url.origin !== location.origin ||
    url.pathname.startsWith("/api/") ||
    url.pathname.startsWith("/.well-known/") ||
    url.pathname.includes("adsterra") ||
    url.hostname.includes("adsterra") ||
    url.hostname === "bauval.org" ||
    url.hostname.endsWith(".bauval.org")
  ) {
    return;
  }
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, copy));
        }
        return res;
      })
      .catch(() =>
        caches.match(e.request).then(r => {
          if (r) return r;
          if (e.request.mode === "navigate") return caches.match("/index.html");
          return undefined;
        })
      )
  );
});
