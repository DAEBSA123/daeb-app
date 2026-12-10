/* DAEB Energy service worker: offline support */
const VERSION = "daeb-v13";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./logo.png",
  "./icons/apple-touch-icon.png",
  "./icons/favicon-32.png",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./icons/maskable-192.png",
  "./icons/maskable-512.png",
  "./img/ex/ep01g1.jpg",
  "./img/ex/ep01g3.jpg",
  "./img/ex/ep02g1.jpg",
  "./img/ex/ep02g2.jpg",
  "./img/ex/ep02g3.jpg",
  "./img/ex/ep02g4.jpg",
  "./img/ex/ep02g5.jpg",
  "./img/construction.jpg",
  "./img/datacenter.jpg",
  "./img/dc-charger.jpg",
  "./img/design.jpg",
  "./img/ev-hero.jpg",
  "./img/ev-parking.jpg",
  "./img/golf.jpg",
  "./img/highmast.jpg",
  "./img/housing.jpg",
  "./img/hvac.jpg",
  "./img/interior.jpg",
  "./img/linear.jpg",
  "./img/lowcurrent.jpg",
  "./img/nursecall.jpg",
  "./img/pv-carport.jpg",
  "./img/pv-roof.jpg",
  "./img/pv-roof2.jpg",
  "./img/site.jpg",
  "./img/solar-traffic.jpg",
  "./img/street.jpg",
  "./img/trade.jpg",
];
self.addEventListener("install", e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", e => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Pages: network first so updates show, cache as fallback offline
  if (req.mode === "navigate") {
    e.respondWith(fetch(req.url, {cache: "no-store"}).then(r => { const copy = r.clone(); caches.open(VERSION).then(c => c.put("./index.html", copy)); return r; })
      .catch(() => caches.match("./index.html")));
    return;
  }
  // Own files and Google Fonts: cache first, then refresh in background
  if (url.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) {
    e.respondWith(caches.match(req).then(hit => {
      const net = fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) { const copy = r.clone(); caches.open(VERSION).then(c => c.put(req, copy)); } return r; }).catch(() => hit);
      return hit || net;
    }));
  }
});
