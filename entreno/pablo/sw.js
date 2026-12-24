/* Service worker de la app de entreno de Pablo: la app queda guardada en el móvil y abre sin conexión.
   VERSION cambia con cada publicación (node entreno/tests/sellar.js); al cambiar, el móvil descarga la app nueva. */
const VERSION = "9b6b6ee4636e";
const PREFIJO = "entreno-pablo-";
const CACHE = PREFIJO + VERSION;
const ARCHIVOS = [
  "./", "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./icons/apple-touch-icon.png",
  "../app.css", "../tema-winter.css", "../motor.js", "../graficos.js", "../temas.js", "../app.js", "../vistas-entreno.js", "../vistas-resto.js", "../planes/pablo.js",
  "../fonts/barlow-latin-400-normal.woff2", "../fonts/barlow-latin-500-normal.woff2", "../fonts/barlow-latin-600-normal.woff2",
  "../fonts/barlow-condensed-latin-500-normal.woff2", "../fonts/barlow-condensed-latin-600-normal.woff2", "../fonts/barlow-condensed-latin-700-normal.woff2",
  "../fonts/saira-latin-500-normal.woff2", "../fonts/saira-latin-600-normal.woff2",
  "../img/winter/fin.jpg", "../img/winter/legs.jpg", "../img/winter/libre.jpg", "../img/winter/opc.jpg", "../img/winter/plan.jpg", "../img/winter/portada.jpg", "../img/winter/pull.jpg", "../img/winter/push.jpg", "../img/winter/torso.jpg"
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
