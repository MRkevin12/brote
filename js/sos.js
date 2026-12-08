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

import { cuidar, datos, guardar, hoy } from "./datos.js";
import { abrirHoja, cerrarHoja, abrirCompleta, cerrarCompleta, aviso, despuesDeCerrar } from "./ui.js";
import * as sonido from "./sonido.js";
import { romper, plastico, luz, tensa, mariposa, suspiro } from "./herramientas.js";
import { sonidos } from "./ambientes.js";
import { cajon, vaciar, frases, sacudir, mandala, pausa478 } from "./herramientas-mas.js";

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

// ---------- Catálogo de herramientas ----------
// Agrupadas por lo que estás sintiendo, para elegir rápido sin pensar mucho.
const GRUPOS = [
    {
        titulo: "No sabes por dónde empezar", color: "mente", items: [
            ["guia", "🗣️", "Habla con Teo", "Tu guía, con voz"],
            ["elige", "🎲", "Elige por mí", "El azar decide, tú pruebas"],
        ],
    },
    {
        titulo: "Si un pensamiento no se va", color: "mente", items: [
            ["soltar", "🍃", "Soltar un pensamiento", "Míralo irse flotando"],
            ["romper", "💥", "Rompe la preocupación", "Escríbela y hazla pedazos"],
            ["tareas", "🧩", "Otra tarea a tu mente", "Retos que cortan el ciclo"],
            ["cajon", "🗂️", "Cajón de preocupaciones", "Guárdala y mírala después"],
            ["vaciar", "📝", "Vaciar la mente", "2 minutos de escribir sin filtro"],
            ["frases", "💬", "Frases para sostenerte", "Una frase para leer despacio"],
        ],
    },
    {
        titulo: "Si necesitas descargar tensión", color: "tension", items: [
            ["plastico", "🫧", "Plástico de burbujas", "Revienta todas las que quieras"],
            ["luz", "✨", "Dibuja con luz", "Garabatea; todo se desvanece"],
            ["burbujas", "🎈", "Burbujas que suben", "30 s de atención en otra cosa"],
            ["tensa", "💪", "Tensa y suelta", "Afloja el cuerpo por partes"],
            ["sacudir", "🐶", "Sacude la tensión", "Deja que el cuerpo se mueva"],
            ["mandala", "🌸", "Mandala para colorear", "Pinta sin forma correcta"],
        ],
    },
    {
        titulo: "Si el cuerpo está acelerado", color: "cuerpo", items: [
            ["suspiro", "😮‍💨", "Suspiro doble", "Lo más rápido para bajar"],
            ["respirar", "🌬️", "Respirar 4-4-6", "Sigue el círculo"],
            ["mariposa", "🦋", "Abrazo de mariposa", "Golpecitos que calman"],
            ["cinco", "👀", "5-4-3-2-1", "Vuelve al presente"],
            ["pausa478", "🌙", "Pausa 4-7-8", "Exhala largo para bajar"],
            ["sonidos", "🌧️", "Sonidos de calma", "9 sonidos para mezclar"],
        ],
    },
];

// Las tarjetas de herramientas (se usan en «Ahora» y en la pestaña Calma).
export function menuHerramientas() {
    return GRUPOS.map((g) => `
        <h3 class="grupo-tit">${g.titulo}</h3>
        <div class="herr-grid">
            ${g.items.map(([id, ico, nombre, desc]) => `
                <button class="herr herr-${g.color}" data-accion="herr" data-id="${id}">
                    <span class="herr-ico">${ico}</span>
                    <b>${nombre}</b>
                    <small>${desc}</small>
                </button>`).join("")}
        </div>`).join("");
}

export function nombreHerramienta(id) {
    return GRUPOS.flatMap((g) => g.items).find((x) => x[0] === id)?.[2] || id;
}

// emocion: cómo se sentía la persona al abrirla (viene de Teo; puede ser null).
export function abrirHerramienta(id, acc, emocion = null) {
    const mapa = {
        soltar, burbujas, tareas,
        romper, plastico, luz, tensa, mariposa, sonidos, suspiro,
        cajon, vaciar, frases, sacudir, mandala, pausa478, elige,
        guia: (a) => a.guia(),
        respirar: () => acc.respirar(),
        cinco: () => acc.cinco(),
        kit: () => acc.kit(),
    };
    if (!mapa[id]) return;
    mapa[id](acc);
    // Al cerrar la herramienta, preguntamos con calma si ayudó (no en las que no son ejercicios).
    if (!["kit", "elige", "guia"].includes(id)) {
        const inicio = Date.now();
        despuesDeCerrar(() => preguntarAyuda(id, emocion, inicio));
    }
}

// ---------- ¿Te ayudó? ----------
// Se guarda en datos().ayuda. Teo lo usa para sugerir lo que te sirvió,
// y la sección de patrones lo muestra. Solo se pregunta si la usaste un rato.
function preguntarAyuda(id, emocion, inicio) {
    if (Date.now() - inicio < 20000) return;
    const caja = abrirHoja(`
        <h2>¿Cómo te sientes ahora?</h2>
        <p class="suave">Comparado con antes de «${nombreHerramienta(id)}». Así Teo aprende qué te sirve.</p>
        <div class="ayuda-ops">
            <button class="btn suave-btn" data-r="mejor">🙂 Mejor</button>
            <button class="btn suave-btn" data-r="igual">😐 Igual</button>
            <button class="btn suave-btn" data-r="peor">🙁 Peor</button>
        </div>
        <button class="btn-texto" data-r="">Prefiero no decir</button>`);
    caja.addEventListener("click", (e) => {
        const b = e.target.closest("[data-r]");
        if (!b) return;
        const r = b.dataset.r;
        if (r) {
            const d = datos();
            d.ayuda = d.ayuda || [];
            d.ayuda.push({ fecha: hoy(), herr: id, emocion, resultado: r });
            guardar();
        }
        cerrarHoja();
        if (r === "mejor") aviso("Qué bueno. Lo voy a recordar 🌱");
        if (r === "peor") aviso("Gracias por decirlo. No todo sirve siempre; puedes probar otra cosa o hablar con Teo 💜");
    });
}

// La herramienta que más veces te hizo sentir mejor con esa emoción (o en general).
export function favorita(emocion) {
    const ayuda = datos().ayuda || [];
    const contar = (lista) => {
        const puntos = {};
        for (const a of lista) {
            if (!puntos[a.herr]) puntos[a.herr] = { id: a.herr, veces: 0, neto: 0 };
            if (a.resultado === "mejor") { puntos[a.herr].veces++; puntos[a.herr].neto++; }
            if (a.resultado === "peor") puntos[a.herr].neto--;
        }
        return Object.values(puntos).filter((p) => p.veces > 0 && p.neto > 0).sort((a, b) => b.neto - a.neto || b.veces - a.veces)[0] || null;
    };
    return contar(ayuda.filter((a) => a.emocion === emocion)) ||
        (() => { const g = contar(ayuda); return g && g.veces >= 2 ? g : null; })();
}

// Las que más ayudan en general (para la sección de patrones).
export function lasQueMasAyudan(n = 3) {
    const puntos = {};
    for (const a of datos().ayuda || []) {
        if (!puntos[a.herr]) puntos[a.herr] = { id: a.herr, mejor: 0, total: 0 };
        puntos[a.herr].total++;
        if (a.resultado === "mejor") puntos[a.herr].mejor++;
    }
    return Object.values(puntos).filter((p) => p.mejor > 0).sort((a, b) => b.mejor - a.mejor).slice(0, n)
        .map((p) => ({ ...p, nombre: nombreHerramienta(p.id) }));
}

// ---------- Elige por mí ----------
// Cuando la mente no decide, el azar propone una herramienta. Se puede pedir otra.
const CANDIDATAS = [
    "soltar", "romper", "vaciar", "cajon", "frases", "plastico", "luz", "tensa",
    "sacudir", "mandala", "mariposa", "suspiro", "pausa478", "sonidos",
];

function elige(acc) {
    const ITEMS = GRUPOS.flatMap((g) => g.items);
    const info = (id) => ITEMS.find((x) => x[0] === id);
    let id = CANDIDATAS[Math.floor(Math.random() * CANDIDATAS.length)];

    const caja = abrirHoja(`
        <h2>Elige por mí</h2>
        <p class="suave">Cuando no sabes por dónde empezar, deja que decida el azar. Si no te gusta, pide otra.</p>
        <div class="elige-carta" id="el-carta"></div>
        <div class="fila-botones">
            <button class="btn suave-btn" id="el-otra">Otra</button>
            <button class="btn" id="el-ir">Probar esta</button>
        </div>`);
    const $carta = caja.querySelector("#el-carta");
    const mostrar = () => {
        const [, ico, nombre, desc] = info(id);
        $carta.innerHTML = `<span class="herr-ico">${ico}</span><b>${nombre}</b><small class="suave">${desc}</small>`;
    };
    mostrar();
    caja.querySelector("#el-otra").addEventListener("click", () => {
        let n = id;
        while (n === id) n = CANDIDATAS[Math.floor(Math.random() * CANDIDATAS.length)];
        id = n;
        sonido.toque();
        mostrar();
    });
    caja.querySelector("#el-ir").addEventListener("click", () => {
        cerrarHoja();
        abrirHerramienta(id, acc);
    });
}

// ---------- Menú «Ahora» ----------
export function abrirAhora() {
    abrirHoja(`
        <h2>Estoy aquí contigo</h2>
        <p class="suave">Lo que sientes va a pasar. No tienes que resolver nada ahora: elige lo que se sienta mejor.</p>
        ${menuHerramientas()}
        <button class="btn suave-btn grande kit-btn" data-accion="herr" data-id="kit">🆘 Es muy fuerte: ir al kit de crisis</button>
    `);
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
