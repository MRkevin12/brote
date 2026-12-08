// sonido.js — Sonidos suaves hechos con código (Web Audio), sin archivos.
//
// Un "oscilador" genera una onda (un tono puro). Le damos una frecuencia
// (qué tan agudo) y bajamos su volumen poco a poco para que suene como
// una gota o una campanita, no como un pitido.

import { datos } from "./datos.js";

let ctx = null;

function audio() {
    // El navegador solo deja crear el audio después de que tocas la pantalla.
    if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
    }
    if (ctx.state === "suspended") ctx.resume();
    return ctx;
}

// Un tono que se apaga solo.
function tono(frecuencia, duracion = 0.4, volumen = 0.15, tipo = "sine", retraso = 0) {
    if (!datos().sonido) return;
    const a = audio();
    if (!a) return;
    const inicio = a.currentTime + retraso;
    const osc = a.createOscillator();
    const vol = a.createGain();
    osc.type = tipo;
    osc.frequency.setValueAtTime(frecuencia, inicio);
    vol.gain.setValueAtTime(0, inicio);
    vol.gain.linearRampToValueAtTime(volumen, inicio + 0.015);
    vol.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);
    osc.connect(vol).connect(a.destination);
    osc.start(inicio);
    osc.stop(inicio + duracion + 0.05);
}

// Escala pentatónica: cualquier combinación de estas notas suena bien junta.
const PENTATONICA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5];

export function gota() {
    tono(880, 0.25, 0.12);
    tono(1320, 0.2, 0.06, "sine", 0.06);
}

export function burbuja() {
    const f = PENTATONICA[Math.floor(Math.random() * PENTATONICA.length)];
    tono(f, 0.3, 0.12);
    tono(f * 1.5, 0.18, 0.04, "sine", 0.03);
}

export function campana() {
    tono(659.25, 1.2, 0.1);
    tono(987.77, 1.4, 0.07, "sine", 0.12);
    tono(1318.5, 1.6, 0.05, "sine", 0.24);
}

export function toque() {
    tono(660, 0.12, 0.06);
}

// Para la respiración: un tono grave al inhalar y otro al exhalar.
export function respiro(subiendo) {
    tono(subiendo ? 392 : 329.63, 1.2, 0.05);
}

// Una nota de la escala pentatónica (para dibujar con luz).
export function nota() {
    const f = PENTATONICA[Math.floor(Math.random() * PENTATONICA.length)];
    tono(f / 2, 0.9, 0.05);
}

// Vibración corta (en Android; el iPhone no la permite desde la web).
export function vibrar(ms = 15) {
    if (navigator.vibrate) navigator.vibrate(ms);
}

// ---------- Ruido ----------
// Un "buffer" con valores al azar. El blanco suena a "shhh" (lluvia);
// el marrón (cada valor sigue al anterior) suena grave, como el mar de lejos.
const buffers = {};
function bufferRuido(a, tipo) {
    if (buffers[tipo]) return buffers[tipo];
    const largo = a.sampleRate * 4;
    const buf = a.createBuffer(1, largo, a.sampleRate);
    const d = buf.getChannelData(0);
    let ultimo = 0;
    for (let i = 0; i < largo; i++) {
        const b = Math.random() * 2 - 1;
        if (tipo === "marron") {
            ultimo = (ultimo + 0.02 * b) / 1.02;
            d[i] = ultimo * 3.5;
        } else {
            d[i] = b;
        }
    }
    buffers[tipo] = buf;
    return buf;
}

// Un golpe corto de ruido filtrado (pop, crack...).
function ruidoCorto(dur, frec, vol, filtro = "bandpass", q = 1, destino = null) {
    if (!destino && !datos().sonido) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const src = a.createBufferSource();
    src.buffer = bufferRuido(a, "blanco");
    const f = a.createBiquadFilter();
    f.type = filtro;
    f.frequency.value = frec;
    f.Q.value = q;
    const g = a.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f).connect(g).connect(destino || a.destination);
    src.start(t, Math.random() * 3);
    src.stop(t + dur + 0.05);
}

// Plástico de burbujas.
export function pop() {
    ruidoCorto(0.05, 2200 + Math.random() * 800, 0.45, "bandpass", 2);
    tono(260 + Math.random() * 120, 0.07, 0.07, "triangle");
}

// El papel se agrieta.
export function crack() {
    ruidoCorto(0.16, 1800, 0.4, "highpass", 0.7);
    tono(120, 0.18, 0.1, "triangle");
}

// El papel se rompe en pedazos.
export function romper() {
    ruidoCorto(0.8, 1200, 0.5, "highpass", 0.5);
    ruidoCorto(0.45, 3200, 0.3, "bandpass", 1);
    tono(70, 0.5, 0.2);
}

// Un golpecito a la izquierda o a la derecha (abrazo de mariposa).
export function lado(izquierda) {
    if (!datos().sonido) return;
    const a = audio();
    if (!a) return;
    const t = a.currentTime;
    const osc = a.createOscillator();
    const g = a.createGain();
    osc.frequency.value = izquierda ? 440 : 523.25;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(0.09, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
    let nodo = osc.connect(g);
    if (a.createStereoPanner) {
        const p = a.createStereoPanner();
        p.pan.value = izquierda ? -0.9 : 0.9;
        nodo = nodo.connect(p);
    }
    nodo.connect(a.destination);
    osc.start(t);
    osc.stop(t + 0.4);
}

// Sonido de fondo continuo: "lluvia", "mar" o "marron".
// Suena aunque los sonidos suaves estén apagados (lo eliges tú a propósito).
// Devuelve una función para apagarlo despacio.
export function ambiente(tipo) {
    const a = audio();
    if (!a) return () => {};
    const t = a.currentTime;
    const salida = a.createGain();
    salida.gain.setValueAtTime(0, t);
    salida.gain.linearRampToValueAtTime(1, t + 2);
    salida.connect(a.destination);

    const fuentes = [];
    const src = a.createBufferSource();
    src.buffer = bufferRuido(a, tipo === "lluvia" ? "blanco" : "marron");
    src.loop = true;
    const f = a.createBiquadFilter();
    const g = a.createGain();

    if (tipo === "lluvia") {
        f.type = "bandpass";
        f.frequency.value = 1400;
        f.Q.value = 0.35;
        g.gain.value = 0.22;
    } else if (tipo === "mar") {
        // Una onda muy lenta (LFO) sube y baja el volumen y el brillo: las olas.
        f.type = "lowpass";
        f.frequency.value = 650;
        g.gain.value = 0.35;
        const lfo = a.createOscillator();
        lfo.frequency.value = 0.09;
        const prof = a.createGain();
        prof.gain.value = 0.3;
        lfo.connect(prof).connect(g.gain);
        const profF = a.createGain();
        profF.gain.value = 350;
        lfo.connect(profF).connect(f.frequency);
        lfo.start();
        fuentes.push(lfo);
    } else {
        f.type = "lowpass";
        f.frequency.value = 480;
        g.gain.value = 0.45;
    }
    src.connect(f).connect(g).connect(salida);
    src.start();
    fuentes.push(src);

    // En la lluvia, gotitas sueltas de vez en cuando.
    let gotas = null;
    if (tipo === "lluvia") {
        gotas = setInterval(() => {
            if (Math.random() < 0.6) ruidoCorto(0.03, 2500 + Math.random() * 3500, 0.08, "bandpass", 4, salida);
        }, 140);
    }

    return () => {
        clearInterval(gotas);
        const ahora = a.currentTime;
        salida.gain.cancelScheduledValues(ahora);
        salida.gain.setValueAtTime(salida.gain.value, ahora);
        salida.gain.linearRampToValueAtTime(0, ahora + 0.8);
        setTimeout(() => fuentes.forEach((s) => { try { s.stop(); } catch (e) { /* ya parado */ } }), 900);
    };
}
