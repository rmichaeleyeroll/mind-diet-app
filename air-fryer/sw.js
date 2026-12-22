// The air fryer app moved to https://rmichaeleyeroll.github.io/mind-air-fryer/.
// This replaces the old service worker: it clears its saved copy and removes itself,
// so phones load the redirect page instead of the old app.
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k.indexOf('airfryer-') === 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.registration.unregister(); }).then(function () {
    return self.clients.matchAll();
  }).then(function (cs) { cs.forEach(function (c) { c.navigate(c.url); }); }));
});
