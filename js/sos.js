// sos.js — «Ahora»: herramientas para usar EN el momento de ansiedad
// o cuando un pensamiento invade la mente.
//
// Ideas detrás de cada una (técnicas reales de terapia):
//   - Soltar: "defusión cognitiva". Ver el pensamiento como algo que pasa,
//     no como un hecho. Por eso se escribe como "Estoy notando el
//     pensamiento de que…" y se ve irse flotando. NO se guarda en ningún lado.
//   - Burbujas y tareas: "distracción activa". Cuando la mente da vueltas,
//     darle algo concreto que hacer corta el ciclo.
//
// Recibe `acc` desde app.js: { respirar, cinco, kit, refrescar }.
// (Así este archivo no necesita importar app.js, que lo importa a él.)

import { cuidar } from "./datos.js";
import { abrirHoja, cerrarHoja, abrirCompleta, cerrarCompleta, aviso } from "./ui.js";
import * as sonido from "./sonido.js";

const TAREAS = [
    "Cuenta hacia atrás de 7 en 7, empezando en 100.",
    "Nombra un animal por cada letra del abecedario, empezando por la A.",
    "Busca a tu alrededor 5 cosas de color azul.",
    "Describe tu cuarto con todo detalle, como si se lo contaras a alguien que no lo ve.",
    "Di en voz alta tu nombre, dónde estás y qué día es hoy.",
    "Aprieta los puños fuerte durante 5 segundos y suéltalos. Hazlo 3 veces.",
    "Moja tus muñecas o tu cara con agua fría y siente la temperatura.",
    "Piensa en tu canción favorita y recuerda su primera estrofa completa.",
    "Nombra 10 comidas que empiecen con la letra C.",
    "Camina despacio por la habitación y siente cada paso en el suelo.",
    "Dibuja un cuadrado en el aire con el dedo, muy lento, 4 veces.",
    "Cuenta cuántas cosas rojas ves desde donde estás.",
];

// ---------- Menú ----------
export function abrirAhora(acc) {
    const caja = abrirHoja(`
        <h2>Estoy aquí contigo</h2>
        <p class="suave">Lo que sientes va a pasar. No tienes que resolver nada ahora: elige lo que se sienta mejor.</p>

        <button class="tarjeta opcion" data-ahora="soltar">
            <h3>🍃 Soltar un pensamiento</h3>
            <p class="suave">Escríbelo y míralo irse flotando. No se guarda.</p>
        </button>
        <button class="tarjeta opcion" data-ahora="burbujas">
            <h3>🫧 Revienta burbujas</h3>
            <p class="suave">30 segundos para llevar la mente a otra cosa.</p>
        </button>
        <button class="tarjeta opcion" data-ahora="tareas">
            <h3>🧩 Dale otra tarea a tu mente</h3>
            <p class="suave">Retos pequeños que cortan los pensamientos que dan vueltas.</p>
        </button>
        <div class="fila-botones">
            <button class="btn suave-btn" data-ahora="respirar">🌬️ Respirar</button>
            <button class="btn suave-btn" data-ahora="cinco">👀 5-4-3-2-1</button>
        </div>
        <button class="btn suave-btn grande" data-ahora="kit">🆘 Es muy fuerte: ir al kit de crisis</button>
    `);

    caja.addEventListener("click", (e) => {
        const b = e.target.closest("[data-ahora]");
        if (!b) return;
        const que = b.dataset.ahora;
        cerrarHoja();
        if (que === "soltar") soltar(acc);
        if (que === "burbujas") burbujas(acc);
        if (que === "tareas") tareas(acc);
        if (que === "respirar") acc.respirar();
        if (que === "cinco") acc.cinco();
        if (que === "kit") acc.kit();
    });
}

// ---------- Soltar un pensamiento ----------
function soltar(acc) {
    let timer = null;
    const caja = abrirCompleta(`
        <div class="soltar">
            <h2>Suelta el pensamiento</h2>
            <p class="suave">Escríbelo tal como viene. No se guarda: es solo para dejarlo ir.</p>
            <textarea id="s-texto" placeholder="Ej: todo va a salir mal"></textarea>
            <button class="btn grande" id="s-ir">Dejarlo ir 🍃</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearTimeout(timer); acc.refrescar(); },
    });

    caja.querySelector("#s-ir").addEventListener("click", () => {
        const texto = caja.querySelector("#s-texto").value.trim();
        if (!texto) {
            aviso("Escribe lo que estás pensando, aunque sea corto");
            return;
        }
        // Cambiamos la pantalla por la escena del pensamiento flotando.
        // El texto va con textContent (no en el HTML) para que nada que escribas se interprete como código.
        caja.innerHTML = `
            <div class="soltar">
                <p class="suave">Estoy notando el pensamiento de que…</p>
                <div class="flota-hoja"><div class="flota-papel"></div></div>
                <p class="soltar-final" hidden></p>
                <button class="btn grande" id="s-cerrar" hidden>Listo</button>
            </div>`;
        caja.querySelector(".flota-papel").textContent = texto;
        sonido.respiro(false);

        timer = setTimeout(() => {
            const $final = caja.querySelector(".soltar-final");
            const $cerrar = caja.querySelector("#s-cerrar");
            if (!$final || !$cerrar) return;
            $final.hidden = false;
            $final.textContent = "Se fue flotando. Un pensamiento no es un hecho: viene, pasa, y tú sigues aquí.";
            $cerrar.hidden = false;
            $cerrar.addEventListener("click", () => cerrarCompleta());
            cuidar("calma");
            sonido.campana();
        }, 9000);
    });
}

// ---------- Revienta burbujas ----------
function burbujas(acc) {
    let puntos = 0;
    let resto = 30;
    let crear = null;
    let reloj = null;
    let termino = false;

    const caja = abrirCompleta(`
        <div class="burbujas-juego">
            <h2>Revienta burbujas</h2>
            <p class="suave" id="b-info"></p>
            <div class="burbujas-campo" id="b-campo"></div>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearInterval(crear); clearInterval(reloj); acc.refrescar(); },
    });
    const $campo = caja.querySelector("#b-campo");
    const $info = caja.querySelector("#b-info");

    const actualizar = () => {
        $info.textContent = termino
            ? `Reventaste ${puntos}. Tu mente estuvo aquí, en las burbujas 🫧`
            : `${resto} s · ${puntos} reventadas`;
    };

    const nueva = () => {
        const tam = 46 + Math.random() * 40;
        const b = document.createElement("div");
        b.className = "burbuja";
        b.style.width = b.style.height = tam + "px";
        b.style.left = 4 + Math.random() * 80 + "%";
        b.style.animationDuration = 6 + Math.random() * 3 + "s";
        b.style.setProperty("--vaiven", (Math.random() * 60 - 30) + "px");
        b.innerHTML = `<div class="bola"></div>`;
        b.addEventListener("animationend", () => b.remove());
        $campo.appendChild(b);
    };

    const fin = () => {
        termino = true;
        clearInterval(crear);
        clearInterval(reloj);
        $campo.innerHTML = `<button class="btn grande" id="b-listo">Listo</button>`;
        $campo.querySelector("#b-listo").addEventListener("click", () => cerrarCompleta());
        cuidar("calma");
        sonido.campana();
        actualizar();
    };

    // pointerdown responde al instante al tocar, sin esperar a soltar el dedo.
    $campo.addEventListener("pointerdown", (e) => {
        const b = e.target.closest(".burbuja");
        if (!b || b.dataset.rota) return;
        b.dataset.rota = "1";
        b.classList.add("pop");
        puntos++;
        sonido.burbuja();
        actualizar();
        setTimeout(() => b.remove(), 200);
    });

    actualizar();
    nueva();
    crear = setInterval(nueva, 650);
    reloj = setInterval(() => {
        resto--;
        if (resto <= 0) fin();
        else actualizar();
    }, 1000);
}

// ---------- Dale otra tarea a tu mente ----------
function tareas(acc) {
    let i = Math.floor(Math.random() * TAREAS.length);
    const caja = abrirCompleta(`
        <div class="tareas">
            <h2>Dale otra tarea a tu mente</h2>
            <p class="suave">Cuando la mente da vueltas, ocuparla con algo concreto corta el ciclo. Hazlo en voz alta o mentalmente.</p>
            <div class="tarea-carta" id="t-texto"></div>
            <div class="fila-botones">
                <button class="btn suave-btn" id="t-otra">Otra</button>
                <button class="btn" id="t-listo">Ya la hice</button>
            </div>
        </div>`, { clase: "modo-calma", alCerrar: () => acc.refrescar() });

    const $texto = caja.querySelector("#t-texto");
    const mostrar = () => { $texto.textContent = TAREAS[i]; };
    mostrar();

    caja.querySelector("#t-otra").addEventListener("click", () => {
        // Una tarea distinta de la anterior.
        let n = i;
        while (n === i) n = Math.floor(Math.random() * TAREAS.length);
        i = n;
        sonido.toque();
        mostrar();
    });
    caja.querySelector("#t-listo").addEventListener("click", () => {
        cuidar("calma");
        sonido.campana();
        aviso("Bien hecho 🌱");
        cerrarCompleta();
    });
}
