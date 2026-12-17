// Service worker sederhana: halaman selalu ambil versi terbaru dari internet (cadangan dari cache),
// file narasi audio disimpan agar cepat. Data skor, video privat, dan Supabase tidak pernah di-cache.
const C = "icare-v3";
self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(["./", "./manifest.webmanifest", "./icon-192.png", "./icon-512.png"]).catch(() => {}))); });
self.addEventListener("activate", e => { e.waitUntil((async () => { for (const k of await caches.keys()) if (k !== C) await caches.delete(k); await self.clients.claim(); })()); });
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  if (u.pathname.includes("/audio/")) {
    e.respondWith(caches.open(C).then(async c => { const hit = await c.match(e.request); if (hit) return hit; const r = await fetch(e.request); if (r.ok && r.status === 200) c.put(e.request, r.clone()); return r; }));
    return;
  }
  const nav = e.request.mode === "navigate";
  // halaman selalu dicek ulang ke server (lewati cache browser GitHub Pages 10 menit)
  e.respondWith(fetch(nav ? new Request(e.request.url, { cache: "no-cache", credentials: "same-origin" }) : e.request).then(r => { if (r.ok && (e.request.mode === "navigate" || /\.(png|webmanifest)$/.test(u.pathname))) { const cp = r.clone(); caches.open(C).then(c => c.put(e.request.mode === "navigate" ? "./" : e.request, cp)); } return r; }).catch(() => caches.match(e.request.mode === "navigate" ? "./" : e.request)));
});
