// ui.js — Piezas de interfaz que usan todas las pantallas.
//
// 1. ACCIONES: en vez de poner un "addEventListener" a cada botón, los
//    botones llevan data-accion="nombre". Un solo listener en todo el
//    documento busca esa acción en el objeto `acciones` y la ejecuta.
//    Cada archivo registra las suyas con registrarAcciones({...}).
// 2. HOJA: una ventana que sube desde abajo (formularios, detalles).
// 3. PANTALLA COMPLETA: para los juegos de calma y el reto de pensamientos.
// 4. AVISO: un mensajito que aparece y se va solo.

const acciones = {};

export function registrarAcciones(nuevas) {
    Object.assign(acciones, nuevas);
}

document.addEventListener("click", (e) => {
    const el = e.target.closest("[data-accion]");
    if (!el) return;
    const fn = acciones[el.dataset.accion];
    if (fn) {
        e.preventDefault();
        fn(el, e);
    } else {
        console.warn("Acción sin registrar:", el.dataset.accion);
    }
});

// ---------- Hoja inferior ----------
let alCerrarHoja = null;

export function abrirHoja(html, { alCerrar } = {}) {
    cerrarHoja();
    const fondo = document.createElement("div");
    fondo.className = "hoja-fondo";
    fondo.innerHTML = `<div class="hoja" role="dialog" aria-modal="true">
        <button class="hoja-cerrar" data-accion="cerrar-hoja" aria-label="Cerrar">✕</button>
        <div class="hoja-contenido">${html}</div>
    </div>`;
    // Tocar fuera de la hoja la cierra.
    fondo.addEventListener("click", (e) => {
        if (e.target === fondo) cerrarHoja();
    });
    document.body.appendChild(fondo);
    alCerrarHoja = alCerrar || null;
    requestAnimationFrame(() => fondo.classList.add("abierta"));
    return fondo.querySelector(".hoja-contenido");
}

export function cerrarHoja() {
    const fondo = document.querySelector(".hoja-fondo");
    if (!fondo) return;
    fondo.classList.remove("abierta");
    setTimeout(() => fondo.remove(), 250);
    const fn = alCerrarHoja;
    alCerrarHoja = null;
    if (fn) fn();
}

// ---------- Pantalla completa ----------
let alCerrarCompleta = null;

export function abrirCompleta(html, { clase = "", alCerrar } = {}) {
    cerrarCompleta();
    const capa = document.createElement("div");
    capa.className = "completa " + clase;
    capa.innerHTML = `<button class="completa-cerrar" data-accion="cerrar-completa" aria-label="Cerrar">✕</button>
        <div class="completa-contenido">${html}</div>`;
    document.body.appendChild(capa);
    document.body.classList.add("sin-scroll");
    alCerrarCompleta = alCerrar || null;
    requestAnimationFrame(() => capa.classList.add("abierta"));
    return capa.querySelector(".completa-contenido");
}

export function cerrarCompleta() {
    // :not(.cerrando): la que se está yendo sigue en la página 250 ms; no hay que tomarla de nuevo.
    const capa = document.querySelector(".completa:not(.cerrando)");
    if (!capa) return;
    const fn = alCerrarCompleta;
    alCerrarCompleta = null;
    if (fn) fn(); // ej: detener temporizadores de un juego
    const despues = trasCerrar;
    trasCerrar = null;
    capa.classList.add("cerrando");
    capa.classList.remove("abierta");
    document.body.classList.remove("sin-scroll");
    setTimeout(() => capa.remove(), 250);
    if (despues) setTimeout(despues, 300);
}

// Algo que hacer cuando se cierre la pantalla completa que está abierta ahora
// (ej: preguntar si la herramienta ayudó). Se usa una sola vez.
let trasCerrar = null;
export function despuesDeCerrar(fn) {
    trasCerrar = fn;
}

registrarAcciones({
    "cerrar-hoja": () => cerrarHoja(),
    "cerrar-completa": () => cerrarCompleta(),
});

// ---------- Aviso ----------
export function aviso(texto) {
    document.querySelector(".aviso")?.remove();
    const el = document.createElement("div");
    el.className = "aviso";
    el.textContent = texto;
    document.body.appendChild(el);
    requestAnimationFrame(() => el.classList.add("visible"));
    setTimeout(() => {
        el.classList.remove("visible");
        setTimeout(() => el.remove(), 300);
    }, 2600);
}

// Gotas que caen sobre la planta cuando la riegas.
export function animarRiego(puntos) {
    const caja = document.querySelector(".jardin-planta");
    if (!caja || puntos <= 0) return;
    for (let i = 0; i < 3 + puntos; i++) {
        const g = document.createElement("span");
        g.className = "gota";
        g.style.left = 35 + Math.random() * 30 + "%";
        g.style.animationDelay = i * 0.12 + "s";
        caja.appendChild(g);
        setTimeout(() => g.remove(), 1600);
    }
}
