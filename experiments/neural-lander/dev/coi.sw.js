// Cross-origin isolation for static hosting (GitHub Pages can't set headers).
// Multi-threaded wasm needs SharedArrayBuffer, which needs COOP + COEP on the page.
// This worker adds them to navigations in its folder. "credentialless" keeps CDN
// and Hugging Face downloads working without them sending CORP headers.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("fetch", (e) => {
  const r = e.request;
  if (r.mode !== "navigate") return;
  e.respondWith(
    fetch(r).then((res) => {
      if (res.status === 0) return res;
      const h = new Headers(res.headers);
      h.set("Cross-Origin-Opener-Policy", "same-origin");
      h.set("Cross-Origin-Embedder-Policy", "credentialless");
      return new Response(res.body, { status: res.status, statusText: res.statusText, headers: h });
    }),
  );
});
