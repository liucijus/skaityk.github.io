// One service worker for the whole site, so the landing page and every game
// work offline. Bump VERSION whenever any cached file changes so installed
// apps update. When adding a game, list its files here too.
const VERSION = "skaityk-v9";
const FILES = [
  "./",
  "index.html",
  "skaityk.css",
  "zvaigzdes.js",
  "zvaigzdes.css",
  "manifest.webmanifest",
  "icon-192.png",
  "icon-512.png",
  "icon-512-maskable.png",
  "apple-touch-icon.png",

  "misrus/",
  "misrus/index.html",
  "misrus/misrus.js",
  "misrus/manifest.webmanifest",
  "misrus/icon-192.png",
  "misrus/icon-512.png",
  "misrus/icon-512-maskable.png",
  "misrus/apple-touch-icon.png",

  "skiemenys/",
  "skiemenys/index.html",
  "skiemenys/raides.css",
  "skiemenys/skiemenys.css",
  "skiemenys/lt-syllables.js",
  "skiemenys/skiemenys.js",
  "skiemenys/manifest.webmanifest",
  "skiemenys/icon-192.png",
  "skiemenys/icon-512.png",
  "skiemenys/icon-512-maskable.png",
  "skiemenys/apple-touch-icon.png",

  "balses/",
  "balses/index.html",
  "balses/balses.css",
  "balses/balses.js",
  "balses/manifest.webmanifest",
  "balses/icon-192.png",
  "balses/icon-512.png",
  "balses/icon-512-maskable.png",
  "balses/apple-touch-icon.png",

  "paveiksleliai/",
  "paveiksleliai/index.html",
  "paveiksleliai/paveiksleliai.css",
  "paveiksleliai/paveiksleliai.js",
  "paveiksleliai/manifest.webmanifest",
  "paveiksleliai/icon-192.png",
  "paveiksleliai/icon-512.png",
  "paveiksleliai/icon-512-maskable.png",
  "paveiksleliai/apple-touch-icon.png",

  "veiksmai/",
  "veiksmai/index.html",
  "veiksmai/veiksmai.css",
  "veiksmai/lt-actions.js",
  "veiksmai/veiksmai.js",
  "veiksmai/manifest.webmanifest",
  "veiksmai/icon-192.png",
  "veiksmai/icon-512.png",
  "veiksmai/icon-512-maskable.png",
  "veiksmai/apple-touch-icon.png",

  "kas-vyksta/",
  "kas-vyksta/index.html",
  "kas-vyksta/manifest.webmanifest",
  "kas-vyksta/icon-192.png",
  "kas-vyksta/icon-512.png",
  "kas-vyksta/icon-512-maskable.png",
  "kas-vyksta/apple-touch-icon.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("skaityk-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request))
  );
});
