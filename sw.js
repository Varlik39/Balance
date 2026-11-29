// Версія кешу. Свої файли завжди перевіряються на сервері (no-cache), тож оновлення доходять одразу.
const CACHE = "balance-v3";
const FILES = ["./", "./index.html", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
// Спочатку мережа (з перевіркою свіжості), якщо інтернету нема, береться копія з кешу.
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const same = new URL(e.request.url).origin === location.origin;
  const req = same ? new Request(e.request.url, { cache: "no-cache" }) : e.request;
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok && same) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(e.request.url, copy));
        }
        return res;
      })
      .catch(() => caches.match(e.request.url).then((hit) => hit || caches.match("./index.html")))
  );
});
