/* Trackly service worker: keeps the app installable and opens the app shell when the network is slow or offline. */
var V = "tk-v1";
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var r = e.request, u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return;
  if (r.mode === "navigate") {
    if (u.pathname !== "/app/" && u.pathname !== "/app") return;
    e.respondWith(fetch(r).then(function (x) {
      var c = x.clone();
      if (x.ok) caches.open(V).then(function (h) { h.put("/app/", c); });
      return x;
    }).catch(function () { return caches.match("/app/"); }));
    return;
  }
  if (/\.(png|webp|jpg|jpeg|svg|woff2?)$/.test(u.pathname)) {
    e.respondWith(caches.match(r).then(function (h) {
      return h || fetch(r).then(function (x) {
        var c = x.clone();
        if (x.ok) caches.open(V).then(function (k) { k.put(r, c); });
        return x;
      });
    }));
  }
});