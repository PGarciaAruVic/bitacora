/* Service worker de la app de entreno de Andrea: la app queda guardada en el móvil y abre sin conexión.
   VERSION cambia con cada publicación (node entreno/tests/sellar.js); al cambiar, el móvil descarga la app nueva. */
const VERSION = "d98568463a23";
const PREFIJO = "entreno-andrea-";
const CACHE = PREFIJO + VERSION;
const ARCHIVOS = [
  "./", "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png",
  "../app.css", "../tema-pastel.css", "../motor.js", "../graficos.js", "../temas.js", "../app.js", "../vistas-entreno.js", "../vistas-resto.js", "../planes/andrea.js",
  "../fonts/barlow-latin-400-normal.woff2", "../fonts/barlow-latin-500-normal.woff2", "../fonts/barlow-latin-600-normal.woff2",
  "../fonts/barlow-condensed-latin-500-normal.woff2", "../fonts/barlow-condensed-latin-600-normal.woff2", "../fonts/barlow-condensed-latin-700-normal.woff2",
  "../fonts/dm-serif-display-latin-400-normal.woff2", "../fonts/dm-serif-display-latin-400-italic.woff2", "../fonts/nunito-latin-500-normal.woff2", "../fonts/nunito-latin-600-normal.woff2", "../fonts/nunito-latin-700-normal.woff2", "../fonts/nunito-latin-800-normal.woff2",
  "../img/pastel/cg.jpg", "../img/pastel/fin.jpg", "../img/pastel/gf.jpg", "../img/pastel/gf2.jpg", "../img/pastel/libre.jpg", "../img/pastel/plan.jpg", "../img/pastel/portada.jpg", "../img/pastel/ts.jpg"
];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith(PREFIJO) && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
/* primero lo guardado en el móvil; lo que falte se pide a la red y se guarda */
self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(CACHE).then((c) => c.match(req, { ignoreSearch: true })
    .then((r) => r || (req.mode === "navigate" ? c.match("./") : undefined))
    .then((r) => r || fetch(req).then((resp) => { if (resp.ok) c.put(req, resp.clone()); return resp; }))));
});
