// app.js — Las pantallas de Brote y cómo se conectan.
//
// Cada pantalla es una función que devuelve HTML (vistaHoy, vistaCalma...).
// render() la pone en la página. Los botones usan data-accion, y esas
// acciones se registran al final de este archivo con registrarAcciones().

import {
    datos, guardar, dia, hoy, sumarDias, cuidar,
    exportarTexto, importarTexto, borrarTodo, esc, nuevoId,
} from "./datos.js";
import { dibujarPlanta, etapa, nombreEtapa, progreso, mensaje } from "./jardin.js";
import {
    registrarAcciones, abrirHoja, cerrarHoja, abrirCompleta, cerrarCompleta,
    aviso, animarRiego,
} from "./ui.js";
import * as sonido from "./sonido.js";
import { registrarServiceWorker, textoVersion } from "./actualizacion.js";
import { abrirAhora } from "./sos.js";

const TABS = [
    { id: "hoy", nombre: "Hoy", icono: "🌱" },
    { id: "calma", nombre: "Calma", icono: "🫧" },
    { id: "pensar", nombre: "Pensar", icono: "🧭" },
    { id: "kit", nombre: "Kit", icono: "🆘" },
    { id: "ajustes", nombre: "Ajustes", icono: "⚙️" },
];

const CARAS = [
    { n: 1, e: "😣", t: "muy mal" },
    { n: 2, e: "😕", t: "mal" },
    { n: 3, e: "😐", t: "regular" },
    { n: 4, e: "🙂", t: "bien" },
    { n: 5, e: "😄", t: "muy bien" },
];
const EMOCIONES = ["ansiedad", "tristeza", "enojo", "estrés", "cansancio", "calma", "alegría", "soledad"];
const ENERGIA = [["baja", "Baja"], ["media", "Media"], ["alta", "Alta"]];
const SUENO = [["mal", "Mal"], ["regular", "Regular"], ["bien", "Bien"]];

const PASOS_CINCO = [
    [5, "cosas que puedes ver"],
    [4, "cosas que puedes tocar"],
    [3, "sonidos que puedes oír"],
    [2, "cosas que puedes oler"],
    [1, "cosa que puedes saborear o agradecer"],
];

let pantalla = "hoy";
const $app = document.getElementById("app");
const $tabs = document.getElementById("tabs");
const $sos = document.getElementById("sos");

// ---------- Mostrar ----------
function render() {
    $sos.hidden = !datos().iniciado;   // el botón «Ahora» solo aparece después de la bienvenida
    if (!datos().iniciado) {
        $tabs.innerHTML = "";
        $app.innerHTML = vistaBienvenida();
        return;
    }
    $tabs.innerHTML = TABS.map((t) =>
        `<button class="tab ${t.id === pantalla ? "activa" : ""}" data-accion="ir" data-id="${t.id}">
            <span>${t.icono}</span>${t.nombre}
        </button>`).join("");
    const vistas = { hoy: vistaHoy, calma: vistaCalma, pensar: vistaPensar, kit: vistaKit, ajustes: vistaAjustes };
    $app.innerHTML = vistas[pantalla]();
}

function ir(id) {
    pantalla = id;
    render();
    window.scrollTo(0, 0);
}

function fechaBonita() {
    return new Date().toLocaleDateString("es", { weekday: "long", day: "numeric", month: "long" });
}

// ---------- Bienvenida ----------
function vistaBienvenida() {
    return `<section class="bienvenida">
        <div class="jardin-planta">${dibujarPlanta(0, "contenta")}</div>
        <h1>Hola, soy Brote 🌱</h1>
        <p>Un lugar tranquilo para cuidarte un poquito cada día. Aquí no hay castigos ni rachas que romper:
        si faltas, me quedo esperando sin reproches.</p>
        <label>¿Cómo le ponemos a la planta?
            <input id="bie-nombre" value="Brote" maxlength="20">
        </label>
        <button class="btn grande" data-accion="empezar">Empezar</button>
        <p class="suave pequeno">Todo se guarda en este teléfono. Brote no reemplaza la ayuda de un profesional.</p>
    </section>`;
}

// ---------- Hoy ----------
function semana() {
    const letras = ["D", "L", "M", "M", "J", "V", "S"];
    let html = `<div class="semana">`;
    for (let i = 6; i >= 0; i--) {
        const f = sumarDias(hoy(), -i);
        const animo = datos().registro[f]?.animo || 0;
        const letra = letras[new Date(f + "T12:00:00").getDay()];
        html += `<div class="dia ${i === 0 ? "hoy" : ""}"><span class="pun n${animo}"></span><small>${letra}</small></div>`;
    }
    return html + `</div>`;
}

function vistaHoy() {
    const d = dia();
    const p = progreso();
    const habitos = datos().habitos.map((h) => {
        const hecho = d.habitos.includes(h.id);
        return `<button class="habito ${hecho ? "hecho" : ""}" data-accion="habito" data-id="${h.id}">
            <span class="habito-icono">${h.icono}</span>
            <span>${esc(h.nombre)}</span>
            <span class="check">${hecho ? "✓" : ""}</span>
        </button>`;
    }).join("");

    const animoHoy = d.animo
        ? `<button class="tarjeta" data-accion="checkin">Hoy te sientes ${CARAS[d.animo - 1].e} ${CARAS[d.animo - 1].t} · cambiar</button>`
        : `<button class="btn grande" data-accion="checkin">¿Cómo estás hoy?</button>`;

    return `
    <header class="cab"><h1>Hola 🌿</h1><p class="suave">${fechaBonita()}</p></header>

    <section class="tarjeta jardin">
        <div class="jardin-planta">${dibujarPlanta()}</div>
        <h2>${esc(datos().nombrePlanta)} · ${nombreEtapa(etapa())}</h2>
        <p class="mensaje">${mensaje()}</p>
        <div class="barra"><div style="width:${Math.round(p.fraccion * 100)}%"></div></div>
        <p class="suave pequeno">${p.ultima
            ? "Florecida del todo. Gracias por cuidarte."
            : `Faltan ${p.falta} puntos de cuidado para la siguiente etapa`}</p>
    </section>

    ${animoHoy}

    <section class="tarjeta">
        <h3>Tu semana</h3>
        ${semana()}
    </section>

    <section class="tarjeta">
        <h3>Pequeños cuidados</h3>
        <div class="habitos">${habitos}</div>
        <button class="btn suave-btn" data-accion="agradecer">+ Algo que agradezco</button>
        ${d.gratitud.length
            ? `<ul class="lista">${d.gratitud.map((g) => `<li>🤍 ${esc(g)}</li>`).join("")}</ul>`
            : ""}
    </section>

    <section class="tarjeta">
        <h3>Un respiro</h3>
        <div class="fila-botones">
            <button class="btn" data-accion="ir" data-id="calma">Respirar</button>
            <button class="btn" data-accion="ir" data-id="pensar">Revisar un pensamiento</button>
        </div>
    </section>`;
}

// Hoja para registrar cómo estás. Guarda la selección en `sel` y solo al final escribe en el día.
function checkin() {
    const d = dia();
    const sel = {
        animo: d.animo, energia: d.energia, sueno: d.sueno, emociones: [...d.emociones],
    };
    const caja = abrirHoja(`
        <h2>¿Cómo estás?</h2>
        <div class="caras">
            ${CARAS.map((c) => `<button class="cara ${sel.animo === c.n ? "sel" : ""}" data-g="animo" data-v="${c.n}" aria-label="${c.t}">${c.e}</button>`).join("")}
        </div>

        <label>Energía</label>
        <div class="chips ancho">
            ${ENERGIA.map(([v, t]) => `<button class="chip ${sel.energia === v ? "sel" : ""}" data-g="energia" data-v="${v}">${t}</button>`).join("")}
        </div>

        <label>¿Cómo dormiste?</label>
        <div class="chips ancho">
            ${SUENO.map(([v, t]) => `<button class="chip ${sel.sueno === v ? "sel" : ""}" data-g="sueno" data-v="${v}">${t}</button>`).join("")}
        </div>

        <label>¿Qué sientes? (puedes elegir varias)</label>
        <div class="chips">
            ${EMOCIONES.map((e) => `<button class="chip ${sel.emociones.includes(e) ? "sel" : ""}" data-g="emo" data-v="${e}">${e}</button>`).join("")}
        </div>

        <label>Algo más, si quieres contarlo</label>
        <textarea id="nota" placeholder="Lo que sea, sin revisarlo">${esc(d.nota)}</textarea>

        <button class="btn grande" id="checkin-guardar">Guardar</button>
    `);

    caja.addEventListener("click", (e) => {
        const b = e.target.closest("[data-g]");
        if (!b) return;
        const g = b.dataset.g;
        const v = b.dataset.v;
        if (g === "emo") {
            // Las emociones se pueden elegir varias: se suman o se quitan.
            const i = sel.emociones.indexOf(v);
            if (i >= 0) sel.emociones.splice(i, 1);
            else sel.emociones.push(v);
            b.classList.toggle("sel");
            return;
        }
        // Las demás opciones: solo una a la vez.
        sel[g] = g === "animo" ? Number(v) : v;
        caja.querySelectorAll(`[data-g="${g}"]`).forEach((x) => x.classList.toggle("sel", x === b));
    });

    caja.querySelector("#checkin-guardar").addEventListener("click", () => {
        if (!sel.animo) {
            aviso("Elige primero cómo te sientes");
            return;
        }
        const r = dia();
        r.animo = sel.animo;
        r.energia = sel.energia;
        r.sueno = sel.sueno;
        r.emociones = sel.emociones;
        r.nota = caja.querySelector("#nota").value.trim();
        guardar();
        const pts = cuidar("checkin");
        sonido.gota();
        cerrarHoja();
        render();
        animarRiego(pts);
        aviso(pts ? `Gracias por contarme 🌱 +${pts} de agua` : "Guardado. Gracias por contarme 🌱");
    });
}

// ---------- Calma ----------
function vistaCalma() {
    return `
    <header class="cab"><h1>Calma</h1>
        <p class="suave">Dos ejercicios cortos. Puedes hacerlos cuantas veces quieras.</p></header>
    <button class="tarjeta opcion" data-accion="respirar">
        <h3>Respiración 4-4-6</h3>
        <p class="suave">Sigue el círculo: inhala, sostén y exhala despacio. Cuatro ciclos.</p>
    </button>
    <button class="tarjeta opcion" data-accion="cinco">
        <h3>Técnica 5-4-3-2-1</h3>
        <p class="suave">Para cuando la mente va muy rápido. Nombra lo que notas a tu alrededor.</p>
    </button>`;
}

function respirar() {
    const FASES = [
        { texto: "Inhala despacio", seg: 4, escala: 1 },
        { texto: "Sostén el aire", seg: 4, escala: 1 },
        { texto: "Exhala suave", seg: 6, escala: 0.55 },
    ];
    let fase = 0;
    let ciclo = 0;
    let timer = null;

    const caja = abrirCompleta(`
        <div class="respira">
            <div class="respira-circulo"></div>
            <p class="respira-texto"></p>
            <p class="suave respira-ciclo"></p>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearTimeout(timer); render(); },
    });
    const $circ = caja.querySelector(".respira-circulo");
    const $txt = caja.querySelector(".respira-texto");
    const $ciclo = caja.querySelector(".respira-ciclo");

    const paso = () => {
        if (ciclo >= 4) {
            $txt.textContent = "Muy bien. Así se cuida una mente 🌿";
            $ciclo.textContent = "";
            $circ.style.transitionDuration = "2s";
            $circ.style.transform = "scale(0.8)";
            cuidar("calma");
            sonido.campana();
            return;
        }
        const f = FASES[fase];
        $txt.textContent = f.texto;
        $ciclo.textContent = `Ciclo ${ciclo + 1} de 4`;
        $circ.style.transitionDuration = f.seg + "s";
        $circ.style.transform = `scale(${f.escala})`;
        if (fase === 0) sonido.respiro(true);
        if (fase === 2) sonido.respiro(false);
        timer = setTimeout(() => {
            fase++;
            if (fase === FASES.length) {
                fase = 0;
                ciclo++;
            }
            paso();
        }, f.seg * 1000);
    };
    paso();
}

function cinco() {
    let paso = 0;
    let hecho = false;
    const caja = abrirCompleta(`
        <div class="cinco">
            <p class="suave" id="cinco-prog"></p>
            <h2 id="cinco-tit"></h2>
            <p class="suave">Nómbralas en voz alta o mentalmente, sin prisa.</p>
            <button class="btn grande" id="cinco-sig">Siguiente</button>
        </div>`, { clase: "modo-calma", alCerrar: () => render() });
    const $prog = caja.querySelector("#cinco-prog");
    const $tit = caja.querySelector("#cinco-tit");
    const $sig = caja.querySelector("#cinco-sig");

    const mostrar = () => {
        if (paso < PASOS_CINCO.length) {
            const [n, texto] = PASOS_CINCO[paso];
            $prog.textContent = `Paso ${paso + 1} de ${PASOS_CINCO.length}`;
            $tit.textContent = `Nombra ${n} ${texto}.`;
            return;
        }
        $prog.textContent = "";
        $tit.textContent = "Lo hiciste. Respira una vez más 🌿";
        $sig.textContent = "Terminar";
        if (!hecho) {
            hecho = true;
            cuidar("calma");
            sonido.campana();
        }
    };

    $sig.addEventListener("click", () => {
        if (paso >= PASOS_CINCO.length) {
            cerrarCompleta();
            return;
        }
        paso++;
        mostrar();
    });
    mostrar();
}

// ---------- Pensar: reto de pensamientos ----------
function vistaPensar() {
    const lista = datos().pensamientos.slice().reverse().map((p) => `
        <article class="tarjeta">
            <p><b>Pensé:</b> ${esc(p.pensamiento)}</p>
            <p><b>Ahora lo veo así:</b> ${esc(p.nuevo)}</p>
            <small class="suave">${esc(p.fecha)}</small>
        </article>`).join("");
    return `
    <header class="cab"><h1>Revisar un pensamiento</h1>
        <p class="suave">Un pensamiento no siempre es un hecho. Vamos a mirarlo de cerca.</p></header>
    <button class="btn grande" data-accion="pensar-nuevo">Escribir uno</button>
    ${lista || `<p class="suave">Aquí aparecerán los pensamientos que revises.</p>`}`;
}

function pensarNuevo() {
    const caja = abrirHoja(`
        <h2>Revisar un pensamiento</h2>
        <label>¿Qué pensamiento te está molestando?
            <textarea id="p1" placeholder="Ej: voy a fallar"></textarea></label>
        <label>¿Qué evidencia tengo a favor de ese pensamiento?
            <textarea id="p2"></textarea></label>
        <label>¿Qué evidencia hay en contra, o qué pasó otras veces?
            <textarea id="p3"></textarea></label>
        <label>¿Qué le diría a un buen amigo que pensara esto?
            <textarea id="p4"></textarea></label>
        <label>Escribe una forma más amable y realista de verlo
            <textarea id="p5"></textarea></label>
        <button class="btn grande" id="pensar-guardar">Guardar</button>`);

    caja.querySelector("#pensar-guardar").addEventListener("click", () => {
        const v = (id) => caja.querySelector("#" + id).value.trim();
        if (!v("p1") || !v("p5")) {
            aviso("Escribe al menos el pensamiento y una forma más amable de verlo");
            return;
        }
        datos().pensamientos.push({
            id: nuevoId(), fecha: hoy(),
            pensamiento: v("p1"), aFavor: v("p2"), enContra: v("p3"), amigo: v("p4"), nuevo: v("p5"),
        });
        guardar();
        const pts = cuidar("pensamiento");
        cerrarHoja();
        render();
        animarRiego(pts);
        aviso("Lo guardaste. Eso también es cuidarte 🌱");
    });
}

// ---------- Kit de crisis ----------
function bloqueKit(campo, titulo, ayuda) {
    const items = datos().kit[campo];
    return `
    <section class="tarjeta">
        <h3>${titulo}</h3>
        <ul class="lista">
            ${items.map((x, i) => `<li><span>${esc(x)}</span>
                <button class="quitar" data-accion="kit-quitar" data-campo="${campo}" data-i="${i}" aria-label="Quitar">✕</button></li>`).join("")}
        </ul>
        <input id="kit-${campo}" placeholder="${ayuda}">
        <button class="btn suave-btn" data-accion="kit-agregar" data-campo="${campo}">Agregar</button>
    </section>`;
}

function vistaKit() {
    const personas = datos().kit.personas;
    return `
    <header class="cab"><h1>Kit de crisis</h1>
        <p class="suave">Si te sientes muy mal, empieza por aquí. Todo lo llenas tú, con calma.</p></header>

    <section class="tarjeta urgente">
        <h3>Si estás en peligro o sientes que no puedes parar</h3>
        <p>Busca ayuda ya: llama a los servicios de emergencia de tu país o acude a la persona más cercana.
        No tienes que pasar por esto a solas.</p>
    </section>

    <section class="tarjeta">
        <h3>Personas de confianza</h3>
        <ul class="lista">
            ${personas.map((p, i) => `<li><a href="tel:${esc(p.tel)}">${esc(p.nombre)}${p.tel ? " · " + esc(p.tel) : ""}</a>
                <button class="quitar" data-accion="kit-quitar" data-campo="personas" data-i="${i}" aria-label="Quitar">✕</button></li>`).join("")}
        </ul>
        <input id="kit-personas-nombre" placeholder="Nombre">
        <input id="kit-personas-tel" placeholder="Teléfono" type="tel">
        <button class="btn suave-btn" data-accion="kit-agregar" data-campo="personas">Agregar persona</button>
    </section>

    ${bloqueKit("razones", "Mis razones para seguir", "Algo que me importa")}
    ${bloqueKit("calma", "Lo que me calma", "Una canción, un lugar, una cosa")}`;
}

// ---------- Ajustes ----------
function vistaAjustes() {
    const d = datos();
    return `
    <header class="cab"><h1>Ajustes</h1></header>

    <section class="tarjeta">
        <label>Nombre de tu planta
            <input id="ajs-nombre" value="${esc(d.nombrePlanta)}" maxlength="20">
        </label>
        <label class="fila">Sonidos suaves
            <input type="checkbox" id="ajs-sonido" ${d.sonido ? "checked" : ""}>
        </label>
        <button class="btn" data-accion="guardar-ajustes">Guardar</button>
    </section>

    <section class="tarjeta">
        <h3>Copia de seguridad</h3>
        <p class="suave">Tus datos solo están en este teléfono. Descarga una copia de vez en cuando.</p>
        <button class="btn suave-btn" data-accion="exportar">Descargar copia</button>
        <button class="btn suave-btn" data-accion="importar">Restaurar copia</button>
    </section>

    <section class="tarjeta">
        <h3>Versión</h3>
        <p class="suave">${textoVersion()}</p>
        <p class="suave pequeno" id="ajs-version-estado"></p>
        <button class="btn suave-btn" data-accion="buscar-actualizacion">Buscar actualización</button>
    </section>

    <section class="tarjeta">
        <h3>Borrar todo</h3>
        <button class="btn peligro" data-accion="borrar">Borrar mis datos</button>
    </section>

    <p class="suave pequeno">Brote es un apoyo, no reemplaza a un profesional de la salud mental.
    Si necesitas ayuda, búscala.</p>`;
}

// ---------- Acciones de los botones ----------
registrarAcciones({
    ir: (el) => ir(el.dataset.id),
    ahora: () => abrirAhora({ respirar, cinco, kit: () => ir("kit"), refrescar: render }),
    empezar: () => {
        const nombre = document.getElementById("bie-nombre").value.trim();
        const d = datos();
        d.nombrePlanta = nombre || "Brote";
        d.iniciado = true;
        guardar();
        pantalla = "hoy";
        render();
        aviso("Bienvenida. Cuéntame cómo estás 🌱");
    },
    checkin: () => checkin(),
    habito: (el) => {
        const d = dia();
        const id = el.dataset.id;
        const i = d.habitos.indexOf(id);
        let pts = 0;
        if (i >= 0) {
            d.habitos.splice(i, 1);
            guardar();
        } else {
            d.habitos.push(id);
            pts = cuidar("habito");
        }
        sonido.toque();
        render();
        animarRiego(pts);
    },
    agradecer: () => {
        const caja = abrirHoja(`
            <h2>Algo que agradezco hoy</h2>
            <p class="suave">Puede ser pequeño: un café, una canción, que alguien contestó.</p>
            <textarea id="grat" placeholder="Hoy agradezco…"></textarea>
            <button class="btn grande" id="grat-guardar">Guardar</button>`);
        caja.querySelector("#grat-guardar").addEventListener("click", () => {
            const t = caja.querySelector("#grat").value.trim();
            if (!t) {
                aviso("Escribe algo, aunque sea pequeño");
                return;
            }
            dia().gratitud.push(t);
            const pts = cuidar("gratitud");
            cerrarHoja();
            render();
            animarRiego(pts);
        });
    },
    respirar: () => respirar(),
    cinco: () => cinco(),
    "pensar-nuevo": () => pensarNuevo(),
    "kit-agregar": (el) => {
        const k = datos().kit;
        const campo = el.dataset.campo;
        if (campo === "personas") {
            const nombre = document.getElementById("kit-personas-nombre").value.trim();
            const tel = document.getElementById("kit-personas-tel").value.trim();
            if (!nombre) return aviso("Escribe un nombre");
            k.personas.push({ nombre, tel });
        } else {
            const valor = document.getElementById("kit-" + campo).value.trim();
            if (!valor) return aviso("Escribe algo primero");
            k[campo].push(valor);
        }
        guardar();
        render();
    },
    "kit-quitar": (el) => {
        datos().kit[el.dataset.campo].splice(Number(el.dataset.i), 1);
        guardar();
        render();
    },
    "guardar-ajustes": () => {
        const d = datos();
        d.nombrePlanta = document.getElementById("ajs-nombre").value.trim() || "Brote";
        d.sonido = document.getElementById("ajs-sonido").checked;
        guardar();
        aviso("Guardado");
        render();
    },
    exportar: () => {
        const url = URL.createObjectURL(new Blob([exportarTexto()], { type: "application/json" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = `brote-${hoy()}.json`;
        a.click();
        URL.revokeObjectURL(url);
    },
    importar: () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "application/json,.json";
        input.onchange = async () => {
            const archivo = input.files[0];
            if (!archivo) return;
            try {
                importarTexto(await archivo.text());
                aviso("Copia restaurada 🌿");
                render();
            } catch (e) {
                aviso("Ese archivo no es una copia de Brote");
            }
        };
        input.click();
    },
    borrar: () => {
        if (!confirm("¿Borrar todo? Esto no se puede deshacer.")) return;
        borrarTodo();
        pantalla = "hoy";
        render();
    },
});

// ---------- Arranque ----------
render();
registrarServiceWorker();
