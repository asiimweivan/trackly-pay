/* Trackly service worker: keeps the app installable, opens the app shell when the network is slow, and shows push reminders. */
var V = "tk-v1";
try {
  importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js", "https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
  firebase.initializeApp({
    apiKey: "AIzaSyCTbyoiG6gz6uwqTacgnMdeCK8qeMULpZo",
    authDomain: "trackly-b6c53.firebaseapp.com",
    projectId: "trackly-b6c53",
    storageBucket: "trackly-b6c53.firebasestorage.app",
    messagingSenderId: "690943599734",
    appId: "1:690943599734:web:74d7d5c5b53222c16bab57"
  });
  firebase.messaging();
} catch (err) { /* push is optional; the app still works without it */ }
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (cs) {
    for (var i = 0; i < cs.length; i++) {
      if (cs[i].url.indexOf("/app/") >= 0 && "focus" in cs[i]) return cs[i].focus();
    }
    return clients.openWindow("/app/");
  }));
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