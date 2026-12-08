// diario.js — Un diario libre: escribes lo que quieras, con la fecha y cómo te sientes.
//
// Se guarda solo en el teléfono (datos().diario). A diferencia de «Vaciar la mente»,
// esto SÍ se guarda, porque es para releerlo. Se puede borrar cada entrada.

import { datos, guardar, hoy, cuidar, esc, nuevoId } from "./datos.js";
import { abrirHoja, cerrarHoja, aviso, animarRiego } from "./ui.js";

const CARAS = ["", "😣", "😕", "😐", "🙂", "😄"];
const IDEAS = [
    "¿Qué pasó hoy que quieras recordar?",
    "¿Qué te preocupa, y qué parte de eso depende de ti?",
    "¿Qué te hizo sonreír, aunque sea un poco?",
    "¿Qué necesitas en este momento?",
    "Escríbete como le escribirías a un buen amigo.",
    "¿Qué hiciste hoy que fue difícil, aunque nadie lo viera?",
    "Si este día fuera un clima, ¿cuál sería y por qué?",
];

function fechaBonita(f) {
    return new Date(f + "T12:00:00").toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
}

export function vistaDiario() {
    const entradas = (datos().diario || []).slice().reverse();
    const idea = IDEAS[new Date().getDate() % IDEAS.length];
    return `
    <section class="tarjeta diario-nuevo">
        <h3>Tu diario</h3>
        <p class="suave">Escribe lo que quieras, sin revisarlo. Se queda solo en tu teléfono.</p>
        <p class="diario-idea">💡 ${esc(idea)}</p>
        <button class="btn grande" data-accion="diario-nuevo">Escribir hoy</button>
    </section>
    ${entradas.length
        ? entradas.map((e) => `
        <article class="tarjeta diario-entrada m${e.animo || 0}">
            <header>
                <span class="diario-cara">${CARAS[e.animo] || "📝"}</span>
                <small class="suave">${esc(fechaBonita(e.fecha))}${e.hora ? " · " + esc(e.hora) : ""}</small>
                <button class="quitar" data-accion="diario-borrar" data-id="${esc(e.id)}" aria-label="Borrar">✕</button>
            </header>
            <p class="diario-texto">${esc(e.texto)}</p>
        </article>`).join("")
        : `<p class="suave centro">Aquí aparecerán tus páginas.</p>`}`;
}

export function diarioNuevo(refrescar) {
    let animo = 0;
    const idea = IDEAS[Math.floor(Math.random() * IDEAS.length)];
    const caja = abrirHoja(`
        <h2>Querido diario…</h2>
        <p class="suave">${fechaBonita(hoy())}</p>
        <label>¿Cómo te sientes? (opcional)</label>
        <div class="caras">
            ${[1, 2, 3, 4, 5].map((n) => `<button class="cara" data-a="${n}">${CARAS[n]}</button>`).join("")}
        </div>
        <textarea id="dia-texto" class="diario-area" placeholder="${esc(idea)}"></textarea>
        <button class="btn grande" id="dia-guardar">Guardar</button>`);

    caja.addEventListener("click", (e) => {
        const b = e.target.closest("[data-a]");
        if (!b) return;
        const n = Number(b.dataset.a);
        animo = animo === n ? 0 : n;
        caja.querySelectorAll("[data-a]").forEach((x) => x.classList.toggle("sel", Number(x.dataset.a) === animo));
    });
    caja.querySelector("#dia-guardar").addEventListener("click", () => {
        const texto = caja.querySelector("#dia-texto").value.trim();
        if (!texto) {
            aviso("Escribe algo, aunque sea una línea");
            return;
        }
        const ahora = new Date();
        datos().diario.push({
            id: nuevoId(), fecha: hoy(),
            hora: ahora.toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
            animo, texto,
        });
        guardar();
        const pts = cuidar("diario");
        cerrarHoja();
        refrescar();
        animarRiego(pts);
        aviso("Guardado en tu diario 📓");
    });
}

export function diarioBorrar(id, refrescar) {
    if (!confirm("¿Borrar esta página del diario?")) return;
    const d = datos();
    d.diario = d.diario.filter((e) => e.id !== id);
    guardar();
    refrescar();
}
