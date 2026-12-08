// actualizacion.js — Service worker y aviso «Hay una versión nueva · Actualizar».
//
// Cómo funciona:
//   1. Al abrir la app registramos sw.js. Si publicaste una versión nueva, el
//      navegador la descarga por detrás y la guarda en una caché "brote-vN".
//   2. Comparamos ese N con VERSION_APP (el código que está corriendo ahora).
//      Si N es mayor, mostramos el banner. NO recargamos solos: así no te
//      interrumpimos si estás a mitad de un ejercicio.
//   3. Al tocar «Actualizar» se recarga la página y carga el código nuevo.

import { VERSION_APP } from "./version.js";
import { registrarAcciones } from "./ui.js";

let registroSW = null;

// El banner se crea aquí, no hace falta tocar index.html.
function banner() {
    let el = document.getElementById("actualizacion");
    if (!el) {
        el = document.createElement("div");
        el.id = "actualizacion";
        el.className = "actualizacion";
        el.setAttribute("role", "status");
        el.hidden = true;
        el.innerHTML = `<span>🌱 Hay una versión nueva de Brote</span>
            <button data-accion="actualizar-app">Actualizar</button>`;
        document.body.appendChild(el);
    }
    return el;
}

function mostrarBanner() {
    banner().hidden = false;
}

// ¿La caché guardada es de una versión más nueva que el código que corre?
export function revisarVersionNueva() {
    if (!("caches" in window)) return;
    caches.keys().then((nombres) => {
        const guardada = Math.max(0, ...nombres.map((n) => Number(n.match(/^brote-v(\d+)$/)?.[1]) || 0));
        if (guardada > VERSION_APP) mostrarBanner();
    }).catch(() => {});
}

export function registrarServiceWorker() {
    if (!("serviceWorker" in navigator)) return;
    const yaInstalada = Boolean(navigator.serviceWorker.controller);

    navigator.serviceWorker.register("./sw.js")
        .then((registro) => {
            registroSW = registro;
            registro.addEventListener("updatefound", () => {
                registro.installing?.addEventListener("statechange", revisarVersionNueva);
            });
            revisarVersionNueva();
        })
        .catch(() => { /* sin service worker la app igual funciona con internet */ });

    // Un service worker nuevo tomó el control: la página sigue con el código viejo.
    navigator.serviceWorker.addEventListener("controllerchange", () => {
        if (yaInstalada) mostrarBanner();
    });

    // En el celular las apps casi no se recargan, solo se "despiertan":
    // cada vez que vuelves a verla, buscamos si hay versión nueva.
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") buscarActualizacion();
    });
}

export function buscarActualizacion() {
    revisarVersionNueva();
    if (registroSW && navigator.onLine) {
        registroSW.update().then(() => setTimeout(revisarVersionNueva, 4000)).catch(() => {});
    }
}

// Para mostrar en Ajustes qué versión está corriendo y qué hay guardado.
export function textoVersion() {
    return `Versión instalada: v${VERSION_APP}`;
}

registrarAcciones({
    "actualizar-app": () => location.reload(),
    "buscar-actualizacion": () => {
        buscarActualizacion();
        const el = document.getElementById("ajs-version-estado");
        if (el) el.textContent = "Buscando… si hay una versión nueva, verás el aviso arriba.";
    },
});
