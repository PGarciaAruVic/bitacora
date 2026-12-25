/* Próximo Kyu sin conexión. Lo escribe web.py: no lo cambies a mano. */
const C = 'kyu-2e60b3d3e8', P = 'kyu-pose-1', A = ["./", "./manifest.webmanifest", "./icono-32.png", "./icono-180.png", "./icono-192.png", "./icono-512.png", "./qr.svg", "./LICENCIAS.txt"];
addEventListener('install', (e) => e.waitUntil(caches.open(C).then((c) => c.addAll(A.map((u) => new Request(u, { cache: 'reload' })))).then(() => skipWaiting())));
// solo se borran las versiones viejas de esta app: en el mismo dominio hay otras
addEventListener('activate', (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x.startsWith('kyu-') && x !== C && x !== P).map((x) => caches.delete(x)))).then(() => clients.claim())));
addEventListener('fetch', (e) => {
  const u = new URL(e.request.url), base = new URL('./', location).pathname; if (e.request.method !== 'GET' || u.origin !== location.origin || !u.pathname.startsWith(base)) return;
  if (u.pathname.startsWith(base + 'pose/')) return e.respondWith(caches.open(P).then((c) => c.match(u.href).then((r) => r || fetch(e.request).then((q) => { if (q.status === 200) c.put(u.href, q.clone()).catch(() => {}); return q; }))));
  e.respondWith(caches.open(C).then(async (c) => (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' && [base, base + 'index.html'].includes(u.pathname) && (await c.match('./'))) || fetch(e.request)));
});
