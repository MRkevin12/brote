// herramientas-mas.js — Más formas de soltar estrés y liberar pensamientos.
//
//   - cajon():    guardar una preocupación para revisarla después (aplazar la preocupación).
//   - vaciar():   escribir todo lo que da vueltas durante 2 minutos, sin revisarlo.
//   - frases():   frases cortas para sostenerte, para leer despacio.
//   - sacudir():  dejar que el cuerpo se sacuda, como un perrito que sale del agua.
//   - mandala():  colorear un mandala; ocupa la mente sin exigir nada.
//   - pausa478(): respiración 4-7-8 (exhalar largo calma el cuerpo).
//
// Todas, menos vaciar y frases que no guardan nada, le dan agua a la planta con cuidar("calma").

import { datos, guardar, cuidar, esc, nuevoId, hoy } from "./datos.js";
import { abrirCompleta, cerrarCompleta, aviso } from "./ui.js";
import * as sonido from "./sonido.js";
import { respiracion } from "./herramientas.js";

// ---------- Cajón de preocupaciones ----------
// Aplazar: la preocupación se escribe y se guarda aquí, para mirarla más tarde.
export function cajon(acc) {
    const caja = abrirCompleta(`
        <div class="cajon">
            <h2>Cajón de preocupaciones</h2>
            <p class="suave">Si una preocupación llega en mal momento, guárdala aquí. Después la miras con calma, en el momento que elijas.</p>
            <textarea id="cj-texto" placeholder="Ej: tengo que llamar al banco"></textarea>
            <button class="btn grande" id="cj-guardar">Guardarla en el cajón 🗂️</button>
            <h3 class="cajon-tit">Guardadas</h3>
            <ul class="lista" id="cj-lista"></ul>
        </div>`, { clase: "modo-calma", alCerrar: () => acc.refrescar() });

    const $lista = caja.querySelector("#cj-lista");
    const pintar = () => {
        const items = datos().preocupaciones || [];
        $lista.innerHTML = items.length
            ? items.map((p) => `<li><span>${esc(p.texto)}</span>
                <button class="btn suave-btn mini" data-revisada="${p.id}">Ya pasó</button></li>`).join("")
            : `<p class="suave pequeno">Nada guardado por ahora.</p>`;
    };
    pintar();

    caja.querySelector("#cj-guardar").addEventListener("click", () => {
        const $t = caja.querySelector("#cj-texto");
        const texto = $t.value.trim();
        if (!texto) {
            aviso("Escribe la preocupación primero");
            return;
        }
        const d = datos();
        d.preocupaciones = d.preocupaciones || [];
        d.preocupaciones.push({ id: nuevoId(), fecha: hoy(), texto });
        guardar();
        cuidar("calma");
        sonido.gota();
        $t.value = "";
        aviso("Guardada. Ya no tienes que cargarla ahora 🗂️");
        pintar();
    });

    $lista.addEventListener("click", (e) => {
        const b = e.target.closest("[data-revisada]");
        if (!b) return;
        const d = datos();
        d.preocupaciones = (d.preocupaciones || []).filter((p) => p.id !== b.dataset.revisada);
        guardar();
        pintar();
    });
}

// ---------- Vaciar la mente (2 minutos) ----------
export function vaciar(acc) {
    const DURACION = 120;
    let resto = DURACION;
    let reloj = null;
    let hecho = false;

    const caja = abrirCompleta(`
        <div class="vaciar">
            <h2>Vaciar la mente</h2>
            <p class="suave">Escribe todo lo que te da vueltas, sin ordenarlo ni revisarlo. Tienes 2 minutos. Nada se guarda.</p>
            <p class="tensa-cuenta" id="vc-cuenta"></p>
            <textarea id="vc-texto" placeholder="Lo que sea…"></textarea>
            <button class="btn grande" id="vc-fin">Ya la vacié</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearInterval(reloj); acc.refrescar(); },
    });
    const $cuenta = caja.querySelector("#vc-cuenta");

    const pintar = () => {
        const m = Math.floor(resto / 60);
        const s = String(resto % 60).padStart(2, "0");
        $cuenta.textContent = `${m}:${s}`;
    };
    const terminar = () => {
        if (hecho) return;
        hecho = true;
        clearInterval(reloj);
        cuidar("calma");
        sonido.campana();
    };

    caja.querySelector("#vc-fin").addEventListener("click", () => {
        terminar();
        cerrarCompleta();
    });
    pintar();
    reloj = setInterval(() => {
        resto--;
        if (resto > 0) {
            pintar();
            return;
        }
        resto = 0;
        pintar();
        terminar();
        aviso("Tiempo. Respira un momento antes de seguir 🌿");
    }, 1000);
}

// ---------- Frases para sostenerte ----------
const FRASES = [
    "Esto es ansiedad. Es incómoda, pero no es peligrosa.",
    "No tengo que resolverlo todo ahora. Solo este momento.",
    "Un pensamiento es una idea, no una orden.",
    "Puedo sentir esto y seguir adelante.",
    "Ya pasé por momentos así antes, y pasaron.",
    "Un paso pequeño también cuenta.",
    "Estoy aquí, en este lugar, en este momento.",
    "No necesito sentirme bien para estar bien.",
];

export function frases(acc) {
    let i = Math.floor(Math.random() * FRASES.length);
    const caja = abrirCompleta(`
        <div class="frases">
            <h2>Frases para sostenerte</h2>
            <p class="suave">Léela despacio, una o dos veces. Si no te convence, toca otra.</p>
            <button class="frase-carta" id="fr-carta"></button>
            <div class="fila-botones">
                <button class="btn suave-btn" id="fr-otra">Otra</button>
                <button class="btn" id="fr-listo">Me quedo con esta</button>
            </div>
        </div>`, { clase: "modo-calma", alCerrar: () => acc.refrescar() });

    const $carta = caja.querySelector("#fr-carta");
    const mostrar = () => { $carta.textContent = FRASES[i]; };
    const otra = () => {
        let n = i;
        while (n === i) n = Math.floor(Math.random() * FRASES.length);
        i = n;
        sonido.toque();
        mostrar();
    };
    mostrar();
    $carta.addEventListener("click", otra);
    caja.querySelector("#fr-otra").addEventListener("click", otra);
    caja.querySelector("#fr-listo").addEventListener("click", () => {
        cuidar("calma");
        cerrarCompleta();
    });
}

// ---------- Sacudir el cuerpo ----------
export function sacudir(acc) {
    const FRASES_MOVER = [
        "Sacude las manos…",
        "Ahora los brazos…",
        "Los hombros, sin pensar…",
        "Las piernas, dando saltitos…",
        "Todo el cuerpo, como un perrito que sale del agua…",
    ];
    const DURACION = 25;
    let resto = DURACION;
    let reloj = null;

    const caja = abrirCompleta(`
        <div class="sacudir">
            <h2>Sacude la tensión</h2>
            <p class="suave">Deja que el cuerpo se mueva solo, como un perrito que sale del agua. No tiene que verse bien.</p>
            <div class="sacu-fig" id="sa-fig">🐶</div>
            <p class="sacu-frase" id="sa-frase"></p>
            <p class="suave pequeno" id="sa-cuenta"></p>
            <button class="btn grande" id="sa-listo" hidden>Listo</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearInterval(reloj); acc.refrescar(); },
    });
    const $fig = caja.querySelector("#sa-fig");
    const $frase = caja.querySelector("#sa-frase");
    const $cuenta = caja.querySelector("#sa-cuenta");

    const pintar = () => {
        $frase.textContent = FRASES_MOVER[Math.floor((DURACION - resto) / 5) % FRASES_MOVER.length];
        $cuenta.textContent = `${resto} s`;
    };
    pintar();
    sonido.vibrar(20);
    reloj = setInterval(() => {
        resto--;
        if (resto > 0) {
            pintar();
            return;
        }
        clearInterval(reloj);
        $fig.classList.add("quieto");
        $frase.textContent = "Para. Siente cómo queda el cuerpo ahora.";
        $cuenta.textContent = "";
        cuidar("calma");
        sonido.campana();
        const b = caja.querySelector("#sa-listo");
        b.hidden = false;
        b.addEventListener("click", () => cerrarCompleta());
    }, 1000);
}

// ---------- Mandala para colorear ----------
const PALETA = ["#f9a8d4", "#c4b5fd", "#7dd3fc", "#86efac", "#fde68a", "#fb7185"];
const CENTRO = 100;

const punto = (r, a) => `${(CENTRO + r * Math.cos(a)).toFixed(1)} ${(CENTRO + r * Math.sin(a)).toFixed(1)}`;

// Un trozo en forma de gajo entre dos radios y dos ángulos.
function gajo(r1, r2, a1, a2) {
    return `M${punto(r2, a1)} A${r2} ${r2} 0 0 1 ${punto(r2, a2)} L${punto(r1, a2)} A${r1} ${r1} 0 0 0 ${punto(r1, a1)} Z`;
}

function dibujoMandala() {
    const piezas = [`M${CENTRO - 26} ${CENTRO} a26 26 0 1 0 52 0 a26 26 0 1 0 -52 0`];
    for (const [r1, r2] of [[26, 58], [58, 92]]) {
        for (let k = 0; k < 8; k++) {
            const a1 = (k * Math.PI) / 4 - Math.PI / 2;
            piezas.push(gajo(r1, r2, a1, a1 + Math.PI / 4));
        }
    }
    return `<svg viewBox="0 0 200 200" class="mandala-svg" role="img" aria-label="Mandala para colorear">
        ${piezas.map((d, i) => `<path data-i="${i}" d="${d}" fill="rgba(196,181,253,.07)" stroke="#8b7bc4" stroke-width="1.3" stroke-linejoin="round"/>`).join("")}
    </svg>`;
}

export function mandala(acc) {
    let color = PALETA[0];
    let pintadas = 0;
    let premiada = false;

    const caja = abrirCompleta(`
        <div class="mandala">
            <h2>Mandala para colorear</h2>
            <p class="suave pequeno">Elige un color y toca las piezas. No hay forma correcta: solo colorea.</p>
            <div class="swatches">
                ${PALETA.map((c, i) => `<button class="swatch ${i === 0 ? "sel" : ""}" data-c="${c}" style="background:${c}" aria-label="Color"></button>`).join("")}
            </div>
            ${dibujoMandala()}
            <div class="fila-botones">
                <button class="btn suave-btn" id="md-borrar">Borrar</button>
                <button class="btn" id="md-listo">Listo</button>
            </div>
        </div>`, { clase: "modo-calma", alCerrar: () => acc.refrescar() });

    caja.addEventListener("click", (e) => {
        const s = e.target.closest("[data-c]");
        if (s) {
            color = s.dataset.c;
            caja.querySelectorAll(".swatch").forEach((x) => x.classList.toggle("sel", x === s));
            sonido.toque();
            return;
        }
        const p = e.target.closest("path[data-i]");
        if (!p) return;
        if (!p.dataset.color) pintadas++;
        p.dataset.color = color;
        p.setAttribute("fill", color);
        p.setAttribute("fill-opacity", ".75");
        sonido.toque();
    });

    caja.querySelector("#md-borrar").addEventListener("click", () => {
        caja.querySelectorAll("path[data-i]").forEach((p) => {
            delete p.dataset.color;
            p.setAttribute("fill", "rgba(196,181,253,.07)");
            p.removeAttribute("fill-opacity");
        });
        pintadas = 0;
    });

    caja.querySelector("#md-listo").addEventListener("click", () => {
        if (!premiada && pintadas >= 6) {
            premiada = true;
            cuidar("calma");
        }
        cerrarCompleta();
    });
}

// ---------- Pausa 4-7-8 ----------
export function pausa478(acc) {
    respiracion({
        titulo: "Pausa 4-7-8",
        ayuda: "Inhala 4, sostén 7, exhala 8. Exhalar largo le avisa al cuerpo que puede bajar la guardia.",
        fases: [
            { texto: "Inhala por la nariz", seg: 4, escala: 1, sonido: "sube" },
            { texto: "Sostén el aire", seg: 7, escala: 1 },
            { texto: "Exhala por la boca, muy despacio", seg: 8, escala: 0.5, sonido: "baja" },
        ],
        ciclos: 4,
        alCerrar: () => acc.refrescar(),
    });
}
