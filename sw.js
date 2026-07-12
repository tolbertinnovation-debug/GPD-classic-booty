/* GPD Classic Booty — service worker (offline-first app shell) */
const CACHE = "gpd-classic-v1";
const SHELL = [
  "index.html", "shop.html", "product.html", "cart.html", "checkout.html",
  "account.html", "wishlist.html", "compare.html", "about.html", "contact.html",
  "faq.html", "blog.html", "blog-post.html", "careers.html", "lookbook.html",
  "privacy.html", "terms.html", "shipping-policy.html", "returns.html",
  "assets/css/style.css", "assets/css/admin.css",
  "assets/js/data.js", "assets/js/app.js", "assets/js/home.js", "assets/js/shop.js",
  "assets/js/product.js", "assets/js/cart.js", "assets/js/checkout.js",
  "assets/js/account.js", "assets/js/admin.js",
  "assets/img/logo.svg", "assets/img/favicon.svg", "assets/img/icon-512.svg",
  "manifest.webmanifest"
];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* Network-first for HTML (fresh content), cache-first for assets */
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  if (req.mode === "navigate" || (req.headers.get("accept") || "").includes("text/html")) {
    e.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }).catch(() => caches.match(req).then(r => r || caches.match("index.html")))
    );
  } else {
    e.respondWith(
      caches.match(req).then(hit => hit || fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put(req, copy));
        return res;
      }))
    );
  }
});
