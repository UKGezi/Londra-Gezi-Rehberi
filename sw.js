// Çevrimdışı çalışma: uygulama dosyalarını telefonda saklar.
// İçeriği güncellediğinde aşağıdaki sürüm numarasını bir artır (v2, v3...).
const CACHE = "gizli-londra-v3";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "apple-touch-icon.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  // Harita karolarını saklama (telefon hafızası dolmasın)
  if (e.request.url.includes("tile.openstreetmap.org")) return;
  // Önce internetten dene (güncel içerik), olmazsa telefondaki kopyayı kullan.
  e.respondWith(
    fetch(e.request)
      .then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
        return res;
      })
      .catch(() => caches.match(e.request).then(r => r || caches.match("index.html")))
  );
});
