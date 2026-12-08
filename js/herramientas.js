// herramientas.js — Más formas de soltar estrés.
//
//   - respiracion(): guía de respiración con círculo (4-4-6 y suspiro doble).
//   - plastico():  plástico de burbujas para reventar.
//   - romper():    escribes la preocupación y la haces pedazos.
//   - luz():       dibujar con luz en espejo; todo se desvanece solo.
//   - tensa():     relajación muscular progresiva (tensar y soltar).
//   - mariposa():  abrazo de mariposa (golpecitos alternados izquierda/derecha).
//   - sonidos():   lluvia, mar o ruido marrón.
//
// Todas terminan dándole agua a la planta con cuidar("calma").

import { cuidar } from "./datos.js";
import { abrirCompleta, cerrarCompleta, aviso } from "./ui.js";
import * as sonido from "./sonido.js";

const azar = (min, max) => min + Math.random() * (max - min);

function botonListo(caja, selector) {
    const b = caja.querySelector(selector);
    if (!b) return;
    b.hidden = false;
    b.addEventListener("click", () => cerrarCompleta());
}

// ---------- Respiración guiada ----------
// fases: [{ texto, seg, escala, sonido: "sube" | "baja" | null }]
export function respiracion({ titulo, ayuda = "", fases, ciclos, alCerrar }) {
    let fase = 0;
    let ciclo = 0;
    let timer = null;

    const caja = abrirCompleta(`
        <div class="respira">
            <h2>${titulo}</h2>
            ${ayuda ? `<p class="suave pequeno">${ayuda}</p>` : ""}
            <div class="respira-zona">
                <span class="anillo"></span><span class="anillo a2"></span>
                <div class="respira-circulo"></div>
            </div>
            <p class="respira-texto"></p>
            <p class="suave respira-ciclo"></p>
            <button class="btn grande" id="r-listo" hidden>Listo</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearTimeout(timer); if (alCerrar) alCerrar(); },
    });
    const $circ = caja.querySelector(".respira-circulo");
    const $txt = caja.querySelector(".respira-texto");
    const $ciclo = caja.querySelector(".respira-ciclo");

    const paso = () => {
        if (ciclo >= ciclos) {
            $txt.textContent = "Muy bien. Así se cuida una mente 🌿";
            $ciclo.textContent = "";
            $circ.style.transitionDuration = "2s";
            $circ.style.transform = "scale(0.8)";
            cuidar("calma");
            sonido.campana();
            botonListo(caja, "#r-listo");
            return;
        }
        const f = fases[fase];
        $txt.textContent = f.texto;
        $ciclo.textContent = `Ciclo ${ciclo + 1} de ${ciclos}`;
        $circ.style.transitionDuration = f.seg + "s";
        $circ.style.transform = `scale(${f.escala})`;
        if (f.sonido === "sube") sonido.respiro(true);
        if (f.sonido === "baja") sonido.respiro(false);
        timer = setTimeout(() => {
            fase++;
            if (fase === fases.length) {
                fase = 0;
                ciclo++;
            }
            paso();
        }, f.seg * 1000);
    };
    // Un instante para que el círculo arranque chico y se vea crecer.
    timer = setTimeout(paso, 300);
}

export function suspiro(acc) {
    respiracion({
        titulo: "Suspiro doble",
        ayuda: "Dos inhalaciones por la nariz y una exhalación larga por la boca. Es la forma más rápida de bajar las revoluciones.",
        fases: [
            { texto: "Inhala por la nariz", seg: 2, escala: 0.85, sonido: "sube" },
            { texto: "Un poquito más de aire", seg: 1.2, escala: 1 },
            { texto: "Suéltalo todo por la boca, lento", seg: 6, escala: 0.5, sonido: "baja" },
        ],
        ciclos: 5,
        alCerrar: acc.refrescar,
    });
}

// ---------- Plástico de burbujas ----------
export function plastico(acc) {
    const TOTAL = 35;
    let rotas = 0;
    let hojas = 0;
    let premiado = false;
    let timer = null;

    const caja = abrirCompleta(`
        <div class="plastico-juego">
            <h2>Plástico de burbujas</h2>
            <p class="suave" id="pl-info"></p>
            <div class="plastico" id="pl"></div>
            <div class="fila-botones">
                <button class="btn suave-btn" id="pl-nueva">Hoja nueva</button>
                <button class="btn" id="pl-listo">Listo</button>
            </div>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearTimeout(timer); acc.refrescar(); },
    });
    const $pl = caja.querySelector("#pl");
    const $info = caja.querySelector("#pl-info");

    const info = () => {
        $info.textContent = hojas
            ? `${rotas} de ${TOTAL} · hojas completas: ${hojas}`
            : `${rotas} de ${TOTAL}. Sin prisa, una por una.`;
    };
    const llenar = () => {
        rotas = 0;
        $pl.innerHTML = Array.from({ length: TOTAL }, () => `<span class="pb"></span>`).join("");
        info();
    };

    $pl.addEventListener("pointerdown", (e) => {
        const b = e.target.closest(".pb");
        if (!b || b.classList.contains("rota")) return;
        b.classList.add("rota");
        rotas++;
        sonido.pop();
        sonido.vibrar(8);
        if (rotas === TOTAL) {
            hojas++;
            if (!premiado) {
                premiado = true;
                cuidar("calma");
            }
            sonido.campana();
            $info.textContent = "¡Hoja completa! 🫧";
            timer = setTimeout(llenar, 1100);
            return;
        }
        info();
    });
    caja.querySelector("#pl-nueva").addEventListener("click", () => { sonido.toque(); llenar(); });
    caja.querySelector("#pl-listo").addEventListener("click", () => {
        if (!premiado && rotas >= 10) cuidar("calma");
        cerrarCompleta();
    });
    llenar();
}

// ---------- Rompe la preocupación ----------
export function romper(acc) {
    let timer = null;
    const caja = abrirCompleta(`
        <div class="romper">
            <h2>Rompe la preocupación</h2>
            <p class="suave">Escribe lo que te está agobiando. Después vas a romperlo en pedazos. No se guarda.</p>
            <textarea id="ro-texto" placeholder="Ej: el examen de mañana"></textarea>
            <button class="btn grande" id="ro-ir">Escribirlo en papel 📄</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearTimeout(timer); acc.refrescar(); },
    });

    caja.querySelector("#ro-ir").addEventListener("click", () => {
        const texto = caja.querySelector("#ro-texto").value.trim();
        if (!texto) {
            aviso("Escribe algo, aunque sea una palabra");
            return;
        }
        caja.innerHTML = `
            <div class="romper">
                <p class="suave" id="ro-info">Toca el papel con fuerza para romperlo 💥</p>
                <div class="ro-zona" id="ro-zona">
                    <div class="ro-papel" id="ro-papel">
                        <span class="ro-texto"></span>
                        <svg class="ro-grietas" viewBox="0 0 100 100" preserveAspectRatio="none"></svg>
                    </div>
                </div>
                <p class="ro-final" hidden></p>
                <button class="btn grande" id="ro-listo" hidden>Listo</button>
            </div>`;
        // textContent: nada de lo que escribas se interpreta como código.
        caja.querySelector(".ro-texto").textContent = texto;
        prepararGolpes();
    });

    function prepararGolpes() {
        const $zona = caja.querySelector("#ro-zona");
        const $papel = caja.querySelector("#ro-papel");
        const $grietas = $papel.querySelector(".ro-grietas");
        const $info = caja.querySelector("#ro-info");
        const GOLPES = 5;
        let golpes = 0;

        $papel.addEventListener("pointerdown", (e) => {
            if (golpes >= GOLPES) return;
            golpes++;
            const r = $papel.getBoundingClientRect();
            let x = ((e.clientX - r.left) / r.width) * 100;
            let y = ((e.clientY - r.top) / r.height) * 100;
            // Una grieta que sale desde donde tocaste, en zigzag.
            for (let k = 0; k < 2; k++) {
                let px = x;
                let py = y;
                let ang = azar(0, Math.PI * 2);
                let puntos = `${px.toFixed(1)},${py.toFixed(1)}`;
                for (let i = 0; i < 6; i++) {
                    ang += azar(-0.7, 0.7);
                    px += Math.cos(ang) * azar(6, 14);
                    py += Math.sin(ang) * azar(6, 14);
                    puntos += ` ${px.toFixed(1)},${py.toFixed(1)}`;
                }
                $grietas.insertAdjacentHTML("beforeend",
                    `<polyline points="${puntos}" fill="none" stroke="#3a2f55" stroke-width="2.2" vector-effect="non-scaling-stroke" stroke-linejoin="round"/>`);
            }
            // Reinicia la sacudida.
            $papel.classList.remove("sacude");
            void $papel.offsetWidth;
            $papel.classList.add("sacude");
            sonido.crack();
            sonido.vibrar(25);
            $info.textContent = golpes < GOLPES ? `Otra vez… (${GOLPES - golpes})` : "";
            if (golpes >= GOLPES) estallar($zona, $papel);
        });
    }

    function estallar($zona, $papel) {
        const COL = 4;
        const FIL = 4;
        // Puntos de una malla con las uniones movidas al azar: así los trozos son irregulares.
        const v = [];
        for (let f = 0; f <= FIL; f++) {
            v.push([]);
            for (let c = 0; c <= COL; c++) {
                const borde = f === 0 || c === 0 || f === FIL || c === COL;
                v[f].push([
                    (c / COL) * 100 + (borde ? 0 : azar(-8, 8)),
                    (f / FIL) * 100 + (borde ? 0 : azar(-8, 8)),
                ]);
            }
        }
        // Los trozos van en una capa fija sobre toda la pantalla, así pueden caer
        // fuera de la caja sin crear barras de scroll.
        const r = $papel.getBoundingClientRect();
        const pos = { left: r.left, top: r.top, w: r.width, h: r.height };
        const capa = document.createElement("div");
        capa.className = "ro-capa";
        document.body.appendChild(capa);
        const trozos = [];
        for (let f = 0; f < FIL; f++) {
            for (let c = 0; c < COL; c++) {
                const a = v[f][c], b = v[f][c + 1], d = v[f + 1][c], e = v[f + 1][c + 1];
                // Cada casilla se parte en dos triángulos.
                trozos.push([a, b, e], [a, e, d]);
            }
        }
        trozos.forEach((tri) => {
            const t = $papel.cloneNode(true);
            t.removeAttribute("id");
            t.classList.remove("sacude");
            t.classList.add("ro-trozo");
            const cx = (tri[0][0] + tri[1][0] + tri[2][0]) / 3;
            const cy = (tri[0][1] + tri[1][1] + tri[2][1]) / 3;
            Object.assign(t.style, {
                left: pos.left + "px", top: pos.top + "px", width: pos.w + "px", height: pos.h + "px",
                clipPath: `polygon(${tri.map(([x, y]) => `${x.toFixed(1)}% ${y.toFixed(1)}%`).join(",")})`,
                animationDelay: azar(0, 0.08).toFixed(2) + "s",
            });
            t.style.setProperty("--dx", ((cx - 50) * 3.2 + azar(-40, 40)).toFixed(0) + "px");
            t.style.setProperty("--dy", ((cy - 50) * 2 + azar(220, 380)).toFixed(0) + "px");
            t.style.setProperty("--r", azar(-160, 160).toFixed(0) + "deg");
            capa.appendChild(t);
        });
        $papel.style.visibility = "hidden";
        sonido.romper();
        sonido.vibrar(60);

        setTimeout(() => capa.remove(), 1500);
        timer = setTimeout(() => {
            const $final = caja.querySelector(".ro-final");
            if (!$final) return;
            $final.hidden = false;
            $final.textContent = "Hecha pedazos. La preocupación puede volver, pero no manda sobre ti: ya sabes romperla.";
            cuidar("calma");
            sonido.campana();
            botonListo(caja, "#ro-listo");
        }, 1500);
    }
}

// ---------- Dibuja con luz ----------
export function luz(acc) {
    let raf = 0;
    let premio = null;
    let espejo = true;
    let tono = azar(0, 360);
    let ultimoTrazo = 0;
    const trazos = new Map(); // un dedo = un trazo (sirve con varios dedos a la vez)

    const caja = abrirCompleta(`
        <div class="luz">
            <h2>Dibuja con luz</h2>
            <p class="suave pequeno">Garabatea lo que quieras. Nada se guarda: todo se desvanece solo.</p>
            <canvas class="luz-lienzo" id="lz"></canvas>
            <div class="fila-botones">
                <button class="btn suave-btn" id="lz-espejo">✦ Espejo: sí</button>
                <button class="btn suave-btn" id="lz-borrar">Limpiar</button>
            </div>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { cancelAnimationFrame(raf); clearTimeout(premio); acc.refrescar(); },
    });
    const lienzo = caja.querySelector("#lz");
    const c = lienzo.getContext("2d");
    let ancho = 0;
    let alto = 0;

    const medir = () => {
        const r = lienzo.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        ancho = r.width;
        alto = r.height;
        lienzo.width = Math.round(r.width * dpr);
        lienzo.height = Math.round(r.height * dpr);
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    requestAnimationFrame(medir);

    const segmento = (x0, y0, x1, y1) => {
        c.save();
        c.globalCompositeOperation = "lighter";
        c.lineCap = "round";
        c.lineWidth = 4;
        c.strokeStyle = `hsla(${tono}, 90%, 62%, 0.85)`;
        c.shadowColor = `hsl(${tono}, 95%, 60%)`;
        c.shadowBlur = 14;
        const linea = () => { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
        if (!espejo) {
            linea();
        } else {
            // Caleidoscopio: 6 copias giradas y su reflejo, alrededor del centro.
            const cx = ancho / 2;
            const cy = alto / 2;
            x0 -= cx; y0 -= cy; x1 -= cx; y1 -= cy;
            c.translate(cx, cy);
            for (let k = 0; k < 6; k++) {
                c.rotate(Math.PI / 3);
                linea();
                c.save();
                c.scale(1, -1);
                linea();
                c.restore();
            }
        }
        c.restore();
    };

    const punto = (e) => {
        const r = lienzo.getBoundingClientRect();
        return [e.clientX - r.left, e.clientY - r.top];
    };
    lienzo.addEventListener("pointerdown", (e) => {
        lienzo.setPointerCapture(e.pointerId);
        trazos.set(e.pointerId, punto(e));
        sonido.nota();
        if (!premio) premio = setTimeout(() => cuidar("calma"), 25000);
    });
    lienzo.addEventListener("pointermove", (e) => {
        const antes = trazos.get(e.pointerId);
        if (!antes) return;
        const ahora = punto(e);
        segmento(antes[0], antes[1], ahora[0], ahora[1]);
        trazos.set(e.pointerId, ahora);
        ultimoTrazo = performance.now();
    });
    const soltarDedo = (e) => trazos.delete(e.pointerId);
    lienzo.addEventListener("pointerup", soltarDedo);
    lienzo.addEventListener("pointercancel", soltarDedo);

    // Cada cuadro borra un poquito: así lo dibujado se apaga despacio.
    const cuadro = () => {
        tono = (tono + 0.5) % 360;
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        if (performance.now() - ultimoTrazo > 6000 && !trazos.size) {
            c.clearRect(0, 0, lienzo.width, lienzo.height);
        } else {
            c.globalCompositeOperation = "destination-out";
            c.fillStyle = "rgba(0, 0, 0, 0.06)";
            c.fillRect(0, 0, lienzo.width, lienzo.height);
        }
        c.restore();
        raf = requestAnimationFrame(cuadro);
    };
    raf = requestAnimationFrame(cuadro);

    caja.querySelector("#lz-espejo").addEventListener("click", (e) => {
        espejo = !espejo;
        e.currentTarget.textContent = `✦ Espejo: ${espejo ? "sí" : "no"}`;
        sonido.toque();
    });
    caja.querySelector("#lz-borrar").addEventListener("click", () => {
        c.save();
        c.setTransform(1, 0, 0, 1, 0, 0);
        c.clearRect(0, 0, lienzo.width, lienzo.height);
        c.restore();
    });
}

// ---------- Tensa y suelta ----------
const PARTES = [
    ["✊", "las manos", "Aprieta los puños con fuerza."],
    ["💪", "los brazos", "Dobla los brazos y aprieta los músculos."],
    ["🤷", "los hombros", "Súbelos hacia las orejas, bien arriba."],
    ["😖", "la cara", "Arruga la frente, cierra fuerte los ojos y aprieta la boca."],
    ["🫁", "la barriga", "Aprieta el abdomen, como si fueras a recibir un empujón."],
    ["🦵", "las piernas", "Estíralas y aprieta los muslos."],
    ["🦶", "los pies", "Encoge los dedos de los pies, muy fuerte."],
];

export function tensa(acc) {
    const TENSAR = 5;
    const SOLTAR = 8;
    let parte = 0;
    let resto = 0;
    let fase = "tensa";
    let reloj = null;

    const caja = abrirCompleta(`
        <div class="tensa">
            <p class="suave" id="te-prog"></p>
            <div class="tensa-bola" id="te-bola"><span id="te-ico"></span></div>
            <h2 id="te-tit"></h2>
            <p class="suave" id="te-ayuda"></p>
            <p class="tensa-cuenta" id="te-cuenta"></p>
            <button class="btn grande" id="te-listo" hidden>Listo</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearInterval(reloj); acc.refrescar(); },
    });
    const $ = (id) => caja.querySelector("#" + id);

    const mostrar = () => {
        const [ico, nombre, instr] = PARTES[parte];
        $("te-prog").textContent = `${parte + 1} de ${PARTES.length}`;
        $("te-ico").textContent = ico;
        $("te-bola").className = "tensa-bola " + fase;
        if (fase === "tensa") {
            $("te-tit").textContent = `Tensa ${nombre}`;
            $("te-ayuda").textContent = instr;
        } else {
            $("te-tit").textContent = "Suelta…";
            $("te-ayuda").textContent = `Deja ${nombre} flojos y nota la diferencia. Respira.`;
        }
        $("te-cuenta").textContent = resto;
    };

    const empezar = (nuevaFase) => {
        fase = nuevaFase;
        resto = fase === "tensa" ? TENSAR : SOLTAR;
        if (fase === "tensa") sonido.respiro(true);
        else sonido.respiro(false);
        mostrar();
    };

    empezar("tensa");
    reloj = setInterval(() => {
        resto--;
        if (resto > 0) {
            $("te-cuenta").textContent = resto;
            return;
        }
        if (fase === "tensa") return empezar("suelta");
        parte++;
        if (parte < PARTES.length) return empezar("tensa");
        clearInterval(reloj);
        $("te-bola").className = "tensa-bola suelta";
        $("te-ico").textContent = "🌿";
        $("te-prog").textContent = "";
        $("te-tit").textContent = "Todo tu cuerpo, suelto";
        $("te-ayuda").textContent = "Quédate un momento así. Así se siente la calma en el cuerpo.";
        $("te-cuenta").textContent = "";
        cuidar("calma");
        sonido.campana();
        botonListo(caja, "#te-listo");
    }, 1000);
}

// ---------- Abrazo de mariposa ----------
export function mariposa(acc) {
    const DURACION = 60;
    let izquierda = true;
    let golpe = null;
    let reloj = null;
    let resto = DURACION;

    const caja = abrirCompleta(`
        <div class="mariposa-juego">
            <h2>Abrazo de mariposa</h2>
            <p class="suave">Cruza los brazos sobre el pecho, con las manos en los hombros.
            Da un golpecito suave con la mano del lado que se ilumina.</p>
            <div class="mariposa">
                <div class="ala izq" id="mp-izq"></div>
                <div class="mariposa-cuerpo">🦋</div>
                <div class="ala der" id="mp-der"></div>
            </div>
            <p class="suave" id="mp-info"></p>
            <button class="btn grande" id="mp-listo" hidden>Listo</button>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { clearInterval(golpe); clearInterval(reloj); acc.refrescar(); },
    });
    const $izq = caja.querySelector("#mp-izq");
    const $der = caja.querySelector("#mp-der");
    const $info = caja.querySelector("#mp-info");

    const latir = () => {
        const ala = izquierda ? $izq : $der;
        ala.classList.remove("late");
        void ala.offsetWidth;
        ala.classList.add("late");
        sonido.lado(izquierda);
        sonido.vibrar(10);
        izquierda = !izquierda;
    };
    $info.textContent = `${resto} s`;
    latir();
    golpe = setInterval(latir, 800);
    reloj = setInterval(() => {
        resto--;
        if (resto > 0) {
            $info.textContent = `${resto} s`;
            return;
        }
        clearInterval(golpe);
        clearInterval(reloj);
        $info.textContent = "Para un momento. ¿Cómo se siente tu cuerpo ahora?";
        cuidar("calma");
        sonido.campana();
        botonListo(caja, "#mp-listo");
    }, 1000);
}

// ---------- Sonidos de calma ----------
const AMBIENTES = [
    ["lluvia", "🌧️ Lluvia"],
    ["mar", "🌊 Mar"],
    ["marron", "🌫️ Ruido suave"],
];

function escena(tipo) {
    if (tipo === "lluvia") {
        let gotas = "";
        for (let i = 0; i < 46; i++) {
            gotas += `<i style="left:${azar(0, 100).toFixed(1)}%;animation-delay:-${azar(0, 1).toFixed(2)}s;animation-duration:${azar(0.6, 1.1).toFixed(2)}s;opacity:${azar(0.3, 0.8).toFixed(2)}"></i>`;
        }
        return `<div class="esc-lluvia">${gotas}</div>`;
    }
    if (tipo === "mar") {
        // Cada capa llega hasta abajo; la de atrás es más alta y más lenta.
        const ola = (color, dur, alto) => `<svg class="ola" style="animation-duration:${dur}s;height:${alto}%" viewBox="0 0 800 100" preserveAspectRatio="none">
            <path d="M0 12 Q 100 -4 200 12 T 400 12 T 600 12 T 800 12 V100 H0 Z" fill="${color}"/></svg>`;
        return `<div class="esc-mar"><div class="luna"></div>${ola("rgba(34,211,238,.25)", 11, 62)}${ola("rgba(139,92,246,.4)", 8, 46)}${ola("rgba(59,130,246,.6)", 6, 30)}</div>`;
    }
    if (tipo === "marron") return `<div class="esc-orbe"><div class="orbe"></div></div>`;
    return `<div class="esc-vacia"><p class="suave">Elige un sonido 👇</p></div>`;
}

export function sonidos(acc) {
    let parar = null;
    let actual = null;
    let segundos = 0;
    let reloj = null;
    let premiado = false;

    const caja = abrirCompleta(`
        <div class="ambiente">
            <h2>Sonidos de calma</h2>
            <p class="suave pequeno">Elige uno, cierra los ojos y escucha. En iPhone, quita el modo silencio.</p>
            <div class="escena" id="am-escena">${escena(null)}</div>
            <div class="chips ancho" id="am-chips">
                ${AMBIENTES.map(([id, t]) => `<button class="chip" data-am="${id}">${t}</button>`).join("")}
            </div>
            <p class="suave pequeno" id="am-tiempo"></p>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { if (parar) parar(); clearInterval(reloj); acc.refrescar(); },
    });
    const $escena = caja.querySelector("#am-escena");
    const $tiempo = caja.querySelector("#am-tiempo");

    caja.querySelector("#am-chips").addEventListener("click", (e) => {
        const b = e.target.closest("[data-am]");
        if (!b) return;
        if (parar) parar();
        parar = null;
        const tipo = b.dataset.am === actual ? null : b.dataset.am; // tocar el mismo lo apaga
        actual = tipo;
        caja.querySelectorAll("[data-am]").forEach((x) => x.classList.toggle("sel", x.dataset.am === tipo));
        $escena.innerHTML = escena(tipo);
        if (tipo) parar = sonido.ambiente(tipo);
    });

    reloj = setInterval(() => {
        if (!actual) return;
        segundos++;
        const m = Math.floor(segundos / 60);
        const s = String(segundos % 60).padStart(2, "0");
        $tiempo.textContent = `Escuchando ${m}:${s}`;
        if (!premiado && segundos >= 60) {
            premiado = true;
            cuidar("calma");
            aviso("Un minuto de calma. Tu planta lo agradece 💧");
        }
    }, 1000);
}
