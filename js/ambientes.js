// ambientes.js — Sonidos de calma.
//
// 9 ambientes hechos con código (Web Audio), mezcla de hasta dos a la vez
// con volumen propio, temporizador de apagado y pantalla oscura para dormir.
//
// Por qué con código y no con archivos de audio: funcionan sin internet,
// no pesan nada y no hay licencias que revisar. Cada ambiente es una
// "receta" de capas:
//   - una base de ruido filtrado (el "shhh" de la lluvia, el rumor del mar...),
//   - ondas lentas (LFO) que la mueven para que respire y no suene a máquina,
//   - eventos sueltos al azar: gotas, chispas, pájaros, grillos, truenos.

import { audio, bufferRuido } from "./sonido.js";
import { cuidar } from "./datos.js";
import { abrirCompleta, aviso } from "./ui.js";

const az = (min, max) => min + Math.random() * (max - min);

export const AMBIENTES = [
    ["lluvia", "🌧️", "Lluvia"],
    ["tormenta", "⛈️", "Tormenta"],
    ["mar", "🌊", "Mar"],
    ["viento", "🍃", "Viento"],
    ["fuego", "🔥", "Chimenea"],
    ["bosque", "🌳", "Bosque"],
    ["grillos", "🦗", "Noche"],
    ["cuenco", "🔔", "Cuenco"],
    ["marron", "🌫️", "Ruido suave"],
];

// =====================================================================
// Motor de sonido
// =====================================================================

// Todo pasa por un compresor suave: así dos sonidos juntos no saturan.
let maestro = null;
function salidaMaestra(a) {
    if (!maestro) {
        maestro = a.createDynamicsCompressor();
        maestro.threshold.value = -14;
        maestro.knee.value = 12;
        maestro.ratio.value = 4;
        maestro.attack.value = 0.01;
        maestro.release.value = 0.4;
        maestro.connect(a.destination);
    }
    return maestro;
}

// Ubica un sonido a la izquierda (-1) o a la derecha (1).
function paneo(a, destino, valor) {
    if (!a.createStereoPanner || !valor) return destino;
    const p = a.createStereoPanner();
    p.pan.value = valor;
    p.connect(destino);
    return p;
}

// Ruido en bucle y filtrado: la base de casi todos los ambientes.
function capaRuido(a, destino, k, { tipo = "blanco", filtro = "lowpass", frec = 1000, q = 0.7, vol = 0.3, velocidad = 1 }) {
    const src = a.createBufferSource();
    src.buffer = bufferRuido(a, tipo);
    src.loop = true;
    src.loopStart = 0.05; // en bufferRuido el final está fundido con este punto: el bucle no hace "clic"
    src.loopEnd = src.buffer.duration;
    src.playbackRate.value = velocidad;
    const f = a.createBiquadFilter();
    f.type = filtro;
    f.frequency.value = frec;
    f.Q.value = q;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f).connect(g).connect(destino);
    src.start(0, az(0.1, 5));
    k.fuente(src);
    return { f, g };
}

// Una onda muy lenta que mueve uno o más parámetros: destinos = [[parametro, cuanto], ...]
function lfo(a, k, frec, destinos) {
    const o = a.createOscillator();
    o.frequency.value = frec;
    for (const [parametro, cuanto] of destinos) {
        const g = a.createGain();
        g.gain.value = cuanto;
        o.connect(g).connect(parametro);
    }
    o.start(a.currentTime + az(0, 1));
    k.fuente(o);
}

// Un golpe corto de ruido: gota, chispa, crujido, hoja.
function golpe(a, destino, { t = a.currentTime, dur = 0.03, frec = 3000, q = 2, filtro = "bandpass", vol = 0.1, pan = 0, tipo = "blanco" }) {
    const src = a.createBufferSource();
    src.buffer = bufferRuido(a, tipo);
    const f = a.createBiquadFilter();
    f.type = filtro;
    f.frequency.value = frec;
    f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.004, dur / 4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(paneo(a, destino, pan));
    src.start(t, az(0, 5));
    src.stop(t + dur + 0.05);
}

// Un tono que se desliza de f1 a f2 (pájaros).
function silbo(a, destino, { t, f1, f2, dur, vol, pan = 0 }) {
    const o = a.createOscillator();
    o.frequency.setValueAtTime(f1, t);
    o.frequency.exponentialRampToValueAtTime(f2, t + dur);
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(vol, t + Math.min(0.02, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(paneo(a, destino, pan));
    o.start(t);
    o.stop(t + dur + 0.05);
}

// ---------- Eventos de cada ambiente ----------

function trueno(a, out, k) {
    const cerca = Math.random() < 0.4;
    k.evento("relampago"); // primero se ve la luz y después llega el sonido, como en la vida real
    const t = a.currentTime + (cerca ? az(0.2, 0.6) : az(1, 2.5));
    if (cerca) golpe(a, out, { t, dur: 0.35, frec: 1800, filtro: "highpass", q: 0.5, vol: 0.35 });
    const src = a.createBufferSource();
    src.buffer = bufferRuido(a, "marron");
    src.playbackRate.value = az(0.5, 0.8);
    const f = a.createBiquadFilter();
    f.type = "lowpass";
    f.frequency.setValueAtTime(cerca ? 500 : 260, t);
    f.frequency.exponentialRampToValueAtTime(90, t + 5);
    const g = a.createGain();
    const fuerza = cerca ? 1.1 : 0.7;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(fuerza, t + 0.35);
    g.gain.exponentialRampToValueAtTime(fuerza * 0.45, t + 1.4);
    g.gain.linearRampToValueAtTime(fuerza * 0.65, t + 2.1);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 6);
    src.connect(f).connect(g).connect(out);
    src.start(t, az(0, 3));
    src.stop(t + 6.2);
}

function canto(a, out, p) {
    let t = a.currentTime + 0.02;
    const v = az(0.03, 0.07);
    const estilo = Math.floor(Math.random() * 3);
    if (estilo === 0) {
        // silbido que baja, de 2 a 4 notas
        const n = 2 + Math.floor(Math.random() * 3);
        for (let i = 0; i < n; i++) {
            silbo(a, out, { t, f1: p.base * 1.25, f2: p.base * 0.9, dur: 0.16, vol: v, pan: p.pan });
            t += az(0.22, 0.3);
        }
    } else if (estilo === 1) {
        // trino rápido
        const n = 6 + Math.floor(Math.random() * 8);
        for (let i = 0; i < n; i++) {
            silbo(a, out, { t, f1: p.base * 1.1, f2: p.base * 1.45, dur: 0.045, vol: v * 0.8, pan: p.pan });
            t += 0.07;
        }
    } else {
        // llamada de dos notas
        silbo(a, out, { t, f1: p.base * 0.8, f2: p.base * 1.05, dur: 0.25, vol: v, pan: p.pan });
        silbo(a, out, { t: t + 0.32, f1: p.base * 1.05, f2: p.base * 0.85, dur: 0.3, vol: v, pan: p.pan });
    }
}

// Un "cri-cri": tres pulsos muy rápidos de un tono agudo.
function cri(a, out, { f, pan, vol = 0.025 }) {
    const t = a.currentTime + 0.01;
    const o = a.createOscillator();
    o.frequency.value = f;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < 3; i++) {
        const t0 = t + i * 0.045;
        g.gain.setValueAtTime(0, t0);
        g.gain.linearRampToValueAtTime(vol, t0 + 0.006);
        g.gain.linearRampToValueAtTime(vol * 0.6, t0 + 0.02);
        g.gain.linearRampToValueAtTime(0, t0 + 0.028);
    }
    o.connect(g).connect(paneo(a, out, pan));
    o.start(t);
    o.stop(t + 0.2);
}

// Un cuenco tibetano tiene tonos que no son múltiplos exactos del principal,
// y cada uno va en pareja apenas desafinada: eso hace el "uaaa-uaaa" que late.
const PARCIALES = [[1, 0.2, 14], [2.71, 0.08, 9], [5.4, 0.04, 5], [8.9, 0.018, 3]];
function golpeCuenco(a, out, k, f0) {
    k.evento("cuenco");
    const t = a.currentTime + 0.02;
    golpe(a, out, { t, dur: 0.04, frec: 1500, q: 1.5, vol: 0.06 });
    for (const [razon, vol, dur] of PARCIALES) {
        for (const desafino of [-0.6, 0.6]) {
            const o = a.createOscillator();
            o.frequency.value = (f0 + desafino) * razon;
            const g = a.createGain();
            g.gain.setValueAtTime(0, t);
            g.gain.linearRampToValueAtTime(vol / 2, t + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
            o.connect(g).connect(out);
            o.start(t);
            o.stop(t + dur + 0.1);
        }
    }
}

// ---------- Recetas ----------
const RECETAS = {
    lluvia(a, out, k) {
        capaRuido(a, out, k, { tipo: "blanco", filtro: "bandpass", frec: 1400, q: 0.35, vol: 0.22 });
        capaRuido(a, out, k, { tipo: "rosa", filtro: "highpass", frec: 4000, vol: 0.18 });
        k.cada(() => golpe(a, out, { dur: az(0.015, 0.04), frec: az(2500, 6500), q: 4, vol: az(0.04, 0.11), pan: az(-0.8, 0.8) }), 30, 140);
    },
    tormenta(a, out, k) {
        capaRuido(a, out, k, { tipo: "blanco", filtro: "bandpass", frec: 1100, q: 0.3, vol: 0.3 });
        capaRuido(a, out, k, { tipo: "rosa", filtro: "lowpass", frec: 700, vol: 0.35 });
        const viento = capaRuido(a, out, k, { tipo: "rosa", filtro: "bandpass", frec: 400, q: 0.8, vol: 0.15 });
        lfo(a, k, 0.06, [[viento.g.gain, 0.1]]);
        k.cada(() => golpe(a, out, { dur: az(0.015, 0.04), frec: az(2000, 6000), q: 3, vol: az(0.05, 0.12), pan: az(-0.9, 0.9) }), 20, 90);
        k.cada(() => trueno(a, out, k), 9000, 20000, 2500);
    },
    mar(a, out, k) {
        const fondo = capaRuido(a, out, k, { tipo: "marron", filtro: "lowpass", frec: 650, vol: 0.35 });
        const espuma = capaRuido(a, out, k, { tipo: "rosa", filtro: "highpass", frec: 2200, vol: 0.05 });
        // Una sola onda lenta mueve volumen, brillo y espuma juntos: la ola llega y se va.
        lfo(a, k, 0.09, [[fondo.g.gain, 0.3], [fondo.f.frequency, 350], [espuma.g.gain, 0.045]]);
    },
    viento(a, out, k) {
        const v = capaRuido(a, out, k, { tipo: "rosa", filtro: "bandpass", frec: 500, q: 0.9, vol: 0.45 });
        lfo(a, k, 0.07, [[v.f.frequency, 260], [v.g.gain, 0.2]]);
        lfo(a, k, 0.17, [[v.f.frequency, 110]]);
        const silbido = capaRuido(a, out, k, { tipo: "blanco", filtro: "bandpass", frec: 1300, q: 9, vol: 0.05 });
        lfo(a, k, 0.11, [[silbido.f.frequency, 350], [silbido.g.gain, 0.035]]);
        // hojas que se mueven
        k.cada(() => golpe(a, out, { dur: az(0.05, 0.15), frec: az(2500, 5000), q: 1, vol: az(0.01, 0.03), pan: az(-1, 1), tipo: "rosa" }), 80, 400);
    },
    fuego(a, out, k) {
        const base = capaRuido(a, out, k, { tipo: "marron", filtro: "lowpass", frec: 320, vol: 0.4 });
        lfo(a, k, 0.23, [[base.g.gain, 0.08]]);
        const siseo = capaRuido(a, out, k, { tipo: "blanco", filtro: "highpass", frec: 3500, vol: 0.02 });
        lfo(a, k, 0.4, [[siseo.g.gain, 0.012]]);
        // crujidos: ráfagas de 1 a 4 chasquidos
        k.cada(() => {
            const t0 = a.currentTime;
            const n = 1 + Math.floor(Math.random() * 4);
            for (let i = 0; i < n; i++) {
                golpe(a, out, { t: t0 + i * az(0.01, 0.05), dur: az(0.004, 0.02), frec: az(1500, 6000), q: az(1, 4), vol: az(0.08, 0.35), pan: az(-0.4, 0.4) });
            }
        }, 50, 380);
        // de vez en cuando, la leña estalla
        k.cada(() => golpe(a, out, { dur: 0.05, frec: az(600, 1100), q: 2, vol: 0.5, pan: az(-0.3, 0.3) }), 2000, 6000);
    },
    bosque(a, out, k) {
        const hojas = capaRuido(a, out, k, { tipo: "rosa", filtro: "bandpass", frec: 800, q: 0.6, vol: 0.16 });
        lfo(a, k, 0.05, [[hojas.g.gain, 0.08]]);
        // Cada pájaro tiene su lugar y su tono.
        const pajaros = [
            { pan: -0.6, base: az(2400, 3000) },
            { pan: 0.5, base: az(3200, 4000) },
            { pan: 0.1, base: az(4200, 5000) },
        ];
        k.cada(() => canto(a, out, pajaros[Math.floor(Math.random() * pajaros.length)]), 900, 4000, 600);
    },
    grillos(a, out, k) {
        capaRuido(a, out, k, { tipo: "marron", filtro: "lowpass", frec: 250, vol: 0.1 });
        const grillos = [
            { f: az(4300, 4600), pan: -0.5, periodo: az(650, 800) },
            { f: az(4800, 5200), pan: 0.6, periodo: az(800, 1000) },
            { f: az(3900, 4200), pan: 0.1, periodo: az(1000, 1300), vol: 0.012 },
        ];
        // A veces un grillo se calla un momento.
        grillos.forEach((g) => k.cada(() => { if (Math.random() < 0.85) cri(a, out, g); }, g.periodo * 0.95, g.periodo * 1.05, az(0, 800)));
    },
    cuenco(a, out, k) {
        const f0 = [174.6, 196, 220][Math.floor(Math.random() * 3)];
        // Un zumbido muy bajo, como el cuenco que sigue vibrando.
        const o = a.createOscillator();
        o.frequency.value = f0;
        const g = a.createGain();
        g.gain.value = 0.015;
        o.connect(g).connect(out);
        o.start();
        k.fuente(o);
        k.cada(() => golpeCuenco(a, out, k, f0), 11000, 16000, 300);
    },
    marron(a, out, k) {
        capaRuido(a, out, k, { tipo: "marron", filtro: "lowpass", frec: 480, vol: 0.45 });
    },
};

// Enciende un ambiente. Devuelve { volumen(v), parar(segundos) } o null.
// alEvento(nombre) avisa de "relampago" y "cuenco" para animar la escena.
export function crearAmbiente(tipo, { volumen = 0.7, alEvento } = {}) {
    const a = audio();
    if (!a || !RECETAS[tipo]) return null;
    const salida = a.createGain();
    salida.gain.setValueAtTime(0, a.currentTime);
    salida.gain.linearRampToValueAtTime(volumen, a.currentTime + 2.5); // entra despacio
    salida.connect(salidaMaestra(a));

    const fuentes = [];
    const relojes = new Set();
    let vivo = true;
    const k = {
        fuente: (n) => fuentes.push(n),
        // Repite fn cada min-max milisegundos al azar (como en la naturaleza: nada es exacto).
        cada: (fn, min, max, primero = az(0, min)) => {
            const programar = (espera) => {
                const id = setTimeout(() => {
                    relojes.delete(id);
                    if (!vivo) return;
                    fn();
                    programar(az(min, max));
                }, espera);
                relojes.add(id);
            };
            programar(primero);
        },
        evento: (nombre) => { if (alEvento) alEvento(nombre); },
    };
    RECETAS[tipo](a, salida, k);

    return {
        volumen(v) {
            salida.gain.cancelScheduledValues(a.currentTime);
            salida.gain.setTargetAtTime(v, a.currentTime, 0.15);
        },
        parar(segundos = 0.8) {
            vivo = false;
            relojes.forEach(clearTimeout);
            const ahora = a.currentTime;
            salida.gain.cancelScheduledValues(ahora);
            salida.gain.setValueAtTime(salida.gain.value, ahora);
            salida.gain.linearRampToValueAtTime(0, ahora + segundos);
            setTimeout(() => {
                fuentes.forEach((s) => { try { s.stop(); } catch (e) { /* ya estaba parado */ } });
                salida.disconnect();
            }, segundos * 1000 + 150);
        },
    };
}

// =====================================================================
// Escenas animadas (solo CSS y SVG)
// =====================================================================

const pct = (min, max) => az(min, max).toFixed(1);

function gotas(n, min, max) {
    return Array.from({ length: n }, () =>
        `<i style="left:${pct(-5, 105)}%;animation-delay:-${az(0, 1.2).toFixed(2)}s;animation-duration:${az(min, max).toFixed(2)}s;opacity:${az(0.3, 0.85).toFixed(2)}"></i>`).join("");
}

function nubes(n, color) {
    return Array.from({ length: n }, (_, i) =>
        `<div class="nube" style="left:${pct(-20, 80)}%;top:${pct(-8, 14)}%;width:${pct(40, 75)}%;background:${color};animation-delay:-${(i * 7).toFixed(0)}s"></div>`).join("");
}

// Pasto: muchas hojitas en punta, de distinto alto.
function pasto(color, alto = 34, clase = "") {
    let d = "M0 100";
    for (let x = 0; x <= 400; x += 6) d += ` L${x} 100 L${(x + 3 + az(-2, 2)).toFixed(1)} ${(100 - az(alto * 0.4, alto)).toFixed(1)}`;
    return `<svg class="esc-pasto ${clase}" viewBox="0 0 400 100" preserveAspectRatio="none"><path d="${d} L400 100 Z" fill="${color}"/></svg>`;
}

// Pinos de tres pisos.
function pinos(color, n, hMin, hMax, clase) {
    let p = "";
    for (let i = 0; i < n; i++) {
        const x = az(-10, 410);
        const h = az(hMin, hMax);
        for (let j = 0; j < 3; j++) {
            const base = 100 - j * h * 0.27;
            const w = h * (0.5 - j * 0.12);
            p += `<polygon points="${(x - w / 2).toFixed(1)},${base.toFixed(1)} ${x.toFixed(1)},${(base - h * 0.48).toFixed(1)} ${(x + w / 2).toFixed(1)},${base.toFixed(1)}" fill="${color}"/>`;
        }
    }
    return `<svg class="esc-arboles ${clase}" viewBox="0 0 400 100" preserveAspectRatio="none">${p}</svg>`;
}

function estrellas(n) {
    return Array.from({ length: n }, () =>
        `<i class="esc-estrella" style="left:${pct(2, 98)}%;top:${pct(3, 60)}%;animation-delay:-${az(0, 4).toFixed(1)}s"></i>`).join("");
}

function luciernagas(n) {
    return Array.from({ length: n }, () =>
        `<i class="esc-luciernaga" style="left:${pct(5, 95)}%;top:${pct(45, 85)}%;animation-delay:-${az(0, 6).toFixed(1)}s;animation-duration:${az(5, 9).toFixed(1)}s"></i>`).join("");
}

function escena(tipo) {
    switch (tipo) {
        case "lluvia":
            return `<div class="esc esc-lluvia">${nubes(3, "rgba(70,64,120,.55)")}<div class="gotas">${gotas(46, 0.6, 1.1)}</div>${pasto("#120d26", 18)}</div>`;
        case "tormenta":
            return `<div class="esc esc-tormenta"><div class="relampago"></div>${nubes(5, "rgba(30,28,60,.9)")}<div class="gotas inclinadas">${gotas(80, 0.45, 0.8)}</div>${pasto("#0b0818", 22)}</div>`;
        case "mar": {
            const ola = (color, dur, alto) => `<svg class="ola" style="animation-duration:${dur}s;height:${alto}%" viewBox="0 0 800 100" preserveAspectRatio="none">
                <path d="M0 12 Q 100 -4 200 12 T 400 12 T 600 12 T 800 12 V100 H0 Z" fill="${color}"/></svg>`;
            return `<div class="esc esc-mar">${estrellas(12)}<div class="luna"></div><div class="reflejo"></div>${ola("rgba(34,211,238,.25)", 11, 62)}${ola("rgba(139,92,246,.4)", 8, 46)}${ola("rgba(59,130,246,.6)", 6, 30)}</div>`;
        }
        case "viento": {
            const rafagas = Array.from({ length: 9 }, () =>
                `<i class="rafaga" style="top:${pct(8, 70)}%;width:${pct(20, 45)}%;animation-delay:-${az(0, 4).toFixed(1)}s;animation-duration:${az(2.5, 4.5).toFixed(1)}s"></i>`).join("");
            const hojitas = Array.from({ length: 6 }, () =>
                `<i class="hojita" style="top:${pct(15, 70)}%;animation-delay:-${az(0, 6).toFixed(1)}s;animation-duration:${az(4, 7).toFixed(1)}s"></i>`).join("");
            return `<div class="esc esc-viento">${rafagas}${hojitas}${pasto("#1c4a36", 42, "mece")}${pasto("#123526", 26, "mece lento")}</div>`;
        }
        case "fuego": {
            const chispas = Array.from({ length: 14 }, () =>
                `<i class="chispa" style="left:${pct(40, 60)}%;animation-delay:-${az(0, 3).toFixed(1)}s;animation-duration:${az(1.8, 3.2).toFixed(1)}s;--deriva:${az(-40, 40).toFixed(0)}px"></i>`).join("");
            return `<div class="esc esc-fuego"><div class="fuego-brillo"></div>${chispas}
                <div class="fogata">
                    <div class="llama l1"></div><div class="llama l2"></div><div class="llama l3"></div>
                    <div class="llama l4"></div><div class="llama l5"></div>
                    <div class="lena"></div><div class="lena l2"></div>
                </div></div>`;
        }
        case "bosque": {
            const aves = `<svg class="ave" viewBox="0 0 20 8"><path d="M0 6 Q5 0 10 5 Q15 0 20 6" stroke="#0f2e24" stroke-width="1.6" fill="none"/></svg>`;
            return `<div class="esc esc-bosque"><div class="rayos"><i></i><i></i><i></i></div>
                ${pinos("#2a6650", 10, 50, 80, "lejos")}${pinos("#163d30", 7, 70, 100, "cerca")}${aves}${aves.replace('class="ave"', 'class="ave a2"')}</div>`;
        }
        case "grillos":
            return `<div class="esc esc-grillos">${estrellas(28)}<div class="luna-creciente"></div>${luciernagas(9)}${pasto("#0a1a14", 38)}</div>`;
        case "cuenco":
            return `<div class="esc esc-cuenco"><div class="ondas"></div>
                <svg class="cuenco-svg" viewBox="0 0 160 80">
                    <defs><linearGradient id="cuenco-g" x1="0" x2="1">
                        <stop offset="0" stop-color="#7c4a12"/><stop offset=".4" stop-color="#f5c46b"/>
                        <stop offset=".7" stop-color="#c98a2b"/><stop offset="1" stop-color="#6b3d0c"/></linearGradient></defs>
                    <ellipse cx="80" cy="74" rx="62" ry="5" fill="#000" opacity=".4"/>
                    <path d="M14 22 Q 80 120 146 22 Z" fill="url(#cuenco-g)"/>
                    <ellipse cx="80" cy="22" rx="66" ry="9" fill="#e9b35a"/>
                    <ellipse cx="80" cy="23" rx="60" ry="6.5" fill="#5a3410"/>
                </svg></div>`;
        case "marron":
            return `<div class="esc esc-orbe"><div class="orbe"></div></div>`;
        default:
            return `<div class="esc esc-vacia"><p class="suave">Elige uno o dos sonidos 👇</p></div>`;
    }
}

// Lo que pasa en la escena cuando el sonido lo pide.
function efecto($escena, nombre) {
    if (nombre === "relampago") {
        const r = $escena.querySelector(".relampago");
        if (!r) return;
        r.classList.remove("flash");
        void r.offsetWidth;
        r.classList.add("flash");
    }
    if (nombre === "cuenco") {
        const ondas = $escena.querySelector(".ondas");
        if (!ondas) return;
        for (let i = 0; i < 3; i++) {
            const s = document.createElement("span");
            s.className = "onda";
            s.style.animationDelay = i * 0.7 + "s";
            ondas.appendChild(s);
            setTimeout(() => s.remove(), 8000);
        }
    }
}

// =====================================================================
// La pantalla
// =====================================================================

export function sonidos(acc) {
    const activos = new Map(); // tipo → { amb, vol }
    const orden = []; // en qué orden se encendieron (para cambiar el más antiguo)
    let segundos = 0;
    let premiado = false;
    let reloj = null;
    let finTimer = 0;
    let bloqueo = null;
    let $noche = null;

    const caja = abrirCompleta(`
        <div class="ambiente">
            <h2>Sonidos de calma</h2>
            <p class="suave pequeno">Elige hasta dos y mézclalos. En iPhone, quita el modo silencio.</p>
            <div class="escena" id="am-escena">${escena(null)}</div>
            <div class="am-grid" id="am-grid">
                ${AMBIENTES.map(([id, ico, nombre]) => `<button class="am-btn" data-am="${id}"><span>${ico}</span>${nombre}</button>`).join("")}
            </div>
            <div class="am-mezcla" id="am-mezcla"></div>
            <p class="suave pequeno am-etiqueta">Apagar solo en</p>
            <div class="chips ancho" id="am-timer">
                ${[[0, "Nunca"], [15, "15 min"], [30, "30 min"], [60, "1 h"]]
                    .map(([m, t]) => `<button class="chip ${m === 0 ? "sel" : ""}" data-min="${m}">${t}</button>`).join("")}
            </div>
            <p class="suave pequeno" id="am-estado"></p>
            <button class="btn suave-btn grande" id="am-noche">🌙 Pantalla oscura para dormir</button>
            <p class="suave pequeno">Mientras suene, la pantalla no se apaga sola (si tu teléfono lo permite). Si se bloquea, el sonido puede detenerse.</p>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => {
            clearInterval(reloj);
            pararTodo(0.4);
            quitarNoche();
            acc.refrescar();
        },
    });

    const $escena = caja.querySelector("#am-escena");
    const $mezcla = caja.querySelector("#am-mezcla");
    const $estado = caja.querySelector("#am-estado");
    const datosDe = (id) => AMBIENTES.find((x) => x[0] === id);

    const restante = () => (finTimer ? Math.max(0, finTimer - Date.now()) : Infinity);
    const factorTimer = () => Math.min(1, restante() / 30000); // los últimos 30 s baja despacio
    const mmss = (ms) => {
        const s = Math.ceil(ms / 1000);
        return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
    };

    // ----- Mantener la pantalla encendida mientras suena -----
    const pedirBloqueo = async () => {
        if (bloqueo || !("wakeLock" in navigator)) return;
        try {
            bloqueo = await navigator.wakeLock.request("screen");
            bloqueo.addEventListener("release", () => { bloqueo = null; });
        } catch (e) { /* el teléfono no lo permite */ }
    };
    const soltarBloqueo = () => {
        if (bloqueo) bloqueo.release().catch(() => {});
        bloqueo = null;
    };

    const pintar = () => {
        caja.querySelectorAll("[data-am]").forEach((b) => b.classList.toggle("sel", activos.has(b.dataset.am)));
        $mezcla.innerHTML = orden.map((id) => {
            const [, ico, nombre] = datosDe(id);
            return `<label class="am-canal"><span>${ico} ${nombre}</span>
                <input type="range" min="0" max="100" value="${Math.round(activos.get(id).vol * 100)}" data-vol="${id}" aria-label="Volumen de ${nombre}">
            </label>`;
        }).join("");
        // La escena muestra el último sonido elegido.
        const ultimo = orden[orden.length - 1] || "";
        if ($escena.dataset.tipo !== ultimo) {
            $escena.dataset.tipo = ultimo;
            $escena.innerHTML = escena(ultimo || null);
        }
    };

    const actualizarEstado = () => {
        const partes = [];
        if (activos.size) partes.push(`Sonando ${mmss(segundos * 1000)}`);
        if (finTimer) partes.push(`se apaga en ${mmss(restante())}`);
        $estado.textContent = partes.join(" · ") || "Toca un sonido para empezar.";
        if ($noche) {
            $noche.querySelector("p").textContent = finTimer
                ? `Se apaga en ${mmss(restante())}`
                : activos.size ? "" : "Buenas noches 🌙";
        }
    };

    function apagar(id, seg = 0.8) {
        const c = activos.get(id);
        if (!c) return;
        c.amb.parar(seg);
        activos.delete(id);
        orden.splice(orden.indexOf(id), 1);
        if (!activos.size) soltarBloqueo();
        pintar();
    }
    function pararTodo(seg) {
        [...orden].forEach((id) => apagar(id, seg));
    }
    function encender(id) {
        if (activos.has(id)) {
            apagar(id); // tocar uno que suena lo apaga
            actualizarEstado();
            return;
        }
        if (orden.length >= 2) {
            apagar(orden[0]);
            aviso("Máximo dos a la vez: cambié el más antiguo");
        }
        const vol = 0.7;
        const amb = crearAmbiente(id, { volumen: vol * factorTimer(), alEvento: (n) => efecto($escena, n) });
        if (!amb) {
            aviso("Este navegador no permite sonidos");
            return;
        }
        activos.set(id, { amb, vol });
        orden.push(id);
        pedirBloqueo();
        pintar();
        actualizarEstado();
    }
    function quitarNoche() {
        if ($noche) $noche.remove();
        $noche = null;
    }

    caja.querySelector("#am-grid").addEventListener("click", (e) => {
        const b = e.target.closest("[data-am]");
        if (b) encender(b.dataset.am);
    });

    $mezcla.addEventListener("input", (e) => {
        const id = e.target.dataset.vol;
        const c = id && activos.get(id);
        if (!c) return;
        c.vol = e.target.value / 100;
        c.amb.volumen(c.vol * factorTimer());
    });

    caja.querySelector("#am-timer").addEventListener("click", (e) => {
        const b = e.target.closest("[data-min]");
        if (!b) return;
        const minutos = Number(b.dataset.min);
        finTimer = minutos ? Date.now() + minutos * 60000 : 0;
        caja.querySelectorAll("[data-min]").forEach((x) => x.classList.toggle("sel", x === b));
        activos.forEach((c) => c.amb.volumen(c.vol * factorTimer()));
        actualizarEstado();
    });

    caja.querySelector("#am-noche").addEventListener("click", () => {
        if (!activos.size) {
            aviso("Primero elige un sonido");
            return;
        }
        $noche = document.createElement("div");
        $noche.className = "am-noche";
        $noche.innerHTML = `<div class="am-noche-luna"></div><p></p><small>Toca para volver</small>`;
        $noche.addEventListener("click", quitarNoche);
        document.body.appendChild($noche);
        actualizarEstado();
    });

    reloj = setInterval(() => {
        if (activos.size) {
            segundos++;
            if (!premiado && segundos >= 60) {
                premiado = true;
                cuidar("calma");
                aviso("Un minuto de calma. Tu planta lo agradece 💧");
            }
        }
        if (finTimer) {
            const f = factorTimer();
            if (f < 1) activos.forEach((c) => c.amb.volumen(c.vol * f));
            if (restante() <= 0) {
                pararTodo(1.5);
                finTimer = 0;
                caja.querySelectorAll("[data-min]").forEach((x) => x.classList.toggle("sel", x.dataset.min === "0"));
            }
        }
        actualizarEstado();
    }, 1000);

    actualizarEstado();
}
