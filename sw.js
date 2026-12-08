// sw.js — Service worker: hace que Brote funcione SIN INTERNET.
//
// La primera vez (con internet) guarda una copia de los archivos en el teléfono.
// Después responde con esa copia, y si hay internet la actualiza por detrás.
//
// IMPORTANTE: cada vez que publiques cambios, sube VERSION (brote-v2, brote-v3…).
// Si agregas archivos nuevos, súmalos también a ARCHIVOS.

const VERSION = "brote-v11";   // debe coincidir con VERSION_APP de js/version.js (11 → "brote-v11")

const ARCHIVOS = [
    "./",
    "./index.html",
    "./css/estilos.css",
    "./fuentes/dotgothic16.woff2",
    "./manifest.json",
    "./js/app.js",
    "./js/datos.js",
    "./js/jardin.js",
    "./js/ui.js",
    "./js/sonido.js",
    "./js/version.js",
    "./js/sos.js",
    "./js/herramientas.js",
    "./js/herramientas-mas.js",
    "./js/ambientes.js",
    "./js/guia.js",
    "./js/voz.js",
    "./js/patrones.js",
    "./js/diario.js",
    "./js/programas.js",
    "./js/libro.js",
    "./js/actualizacion.js",
    "./iconos/icono-192.png",
    "./iconos/icono-512.png",
    "./iconos/icono-maskable-512.png",
];

self.addEventListener("install", (e) => {
    // cache: "reload" = pedir siempre a internet, sin usar la caché del navegador.
    e.waitUntil(caches.open(VERSION).then((c) =>
        c.addAll(ARCHIVOS.map((url) => new Request(url, { cache: "reload" })))));
    self.skipWaiting();
});

self.addEventListener("activate", (e) => {
    // Borra las versiones viejas de la copia.
    e.waitUntil(
        caches.keys()
            .then((nombres) => Promise.all(nombres.filter((n) => n.startsWith("brote-v") && n !== VERSION).map((n) => caches.delete(n))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener("fetch", (e) => {
    if (e.request.method !== "GET") return;
    e.respondWith((async () => {
        const c = await caches.open(VERSION);
        const guardado = await c.match(e.request);
        // Pedimos la versión nueva por detrás, para la próxima vez.
        const red = fetch(e.request, { cache: "no-cache" })
            .then((r) => {
                if (r.ok) c.put(e.request, r.clone());
                return r;
            })
            .catch(() => null);
        if (guardado) return guardado;
        return (await red) || new Response("Sin conexión", { status: 503 });
    })());
});
