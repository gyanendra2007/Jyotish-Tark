/* Jyotish Tark app: the only job is a friendly page when a page is opened without internet.
   Nothing else is stored or answered from here, so a visitor never sees an old version of the site. */
var C = "jt-off-1";
self.addEventListener("install", function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.add(new Request("/offline.html", { cache: "reload" })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.filter(function (x) { return x.indexOf("jt-off-") === 0 && x !== C; }).map(function (x) { return caches.delete(x); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate" || e.request.method !== "GET") return;
  e.respondWith(fetch(e.request).catch(function () { return caches.match("/offline.html").then(function (r) { return r || Response.error(); }); }));
});
