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

// Vibración corta (en Android; el iPhone no la permite desde la web).
export function vibrar(ms = 15) {
    if (navigator.vibrate) navigator.vibrate(ms);
}
