// voz.js — Leer texto en voz alta con la voz del propio teléfono (speechSynthesis).
//
// La usan Teo (guia.js), el libro de Superación (libro.js) y las lecciones de los programas.
// No usa internet ni archivos: si el dispositivo no tiene voz, la app muestra el texto igual.

import { datos } from "./datos.js";

export const hayVoz = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let voces = [];
const esEspanol = (v) => /^es/i.test(v.lang);
function cargarVoces() {
    // Todas las voces del teléfono, las de español primero (luego por idioma y nombre).
    voces = [...(window.speechSynthesis.getVoices() || [])].sort((a, b) =>
        (esEspanol(b) - esEspanol(a)) || a.lang.localeCompare(b.lang) || a.name.localeCompare(b.name));
}
if (hayVoz()) {
    cargarVoces();
    // Muchos navegadores cargan las voces un momento después de abrir la página.
    window.speechSynthesis.addEventListener?.("voiceschanged", cargarVoces);
}

export const listaVoces = () => voces;                       // todas
export const listaVocesEs = () => voces.filter(esEspanol);   // solo español

// Vuelve a leer las voces del teléfono (algunos teléfonos las cargan tarde o tras instalar una nueva).
export function recargarVoces() {
    if (hayVoz()) cargarVoces();
}
export const vozActiva = () => hayVoz() && datos().guiaHabla !== false;

// Nombres de voces masculinas en español latino que traen los teléfonos y computadoras
// (Windows: Raul/Jorge; iPhone: Juan; Android/Google suele usar "es-us" con nombres propios).
// El navegador no dice el sexo de una voz: esto es una pista por nombre.
const MASCULINAS = /\b(raul|raúl|jorge|juan|diego|carlos|pablo|andr[eé]s|miguel|jos[eé]|male)\b/i;

// Prefiere voz masculina de español de México (o latino), luego cualquier masculina,
// luego las «naturales». Si la persona eligió una con «Cambiar voz», esa gana siempre.
export function elegirVoz() {
    const guardada = voces.find((v) => v.name === datos().guiaVozNombre);
    if (guardada) return guardada;
    const latino = (v) => /es-(MX|US|419|AR|CO|CL|PE)/i.test(v.lang);
    const puntos = (v) =>
        (latino(v) ? 4 : /es-ES/i.test(v.lang) ? 1 : 0) +
        (MASCULINAS.test(v.name) ? 5 : 0) +
        (/natural|neural|online|google/i.test(v.name) ? 1 : 0);
    // La automática siempre es en español; si el teléfono no tiene ninguna, se usa la de por defecto.
    return listaVocesEs().sort((a, b) => puntos(b) - puntos(a))[0] || null;
}

// Frases cortas: algunos navegadores cortan las muy largas a mitad.
export const partir = (t) => t.match(/[^.!?…]+[.!?…»"]*/g)?.map((s) => s.trim()).filter(Boolean) || [t];

// Dice una frase. La promesa termina cuando acaba (o si se cancela).
export function hablarFrase(texto, ritmo) {
    return new Promise((resolve) => {
        if (!hayVoz()) { resolve(); return; }
        const u = new SpeechSynthesisUtterance(texto);
        const v = elegirVoz();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-MX";
        u.rate = ritmo || datos().guiaRitmo || 0.92;
        u.pitch = 1;
        let listo = false;
        const fin = () => { if (!listo) { listo = true; resolve(); } };
        u.onend = fin;
        u.onerror = fin;
        window.speechSynthesis.speak(u);
        // Red de seguridad: algunos navegadores nunca avisan que terminaron.
        setTimeout(fin, texto.length * 150 + 3000);
    });
}

export function callar() {
    if (hayVoz()) window.speechSynthesis.cancel();
}

// Lee un texto largo frase por frase. alFrase(i) avisa qué frase va (para resaltarla).
// Devuelve { parar() }. Se usa cuando la persona toca «Escuchar», por eso no mira guiaHabla.
export function leer(texto, { ritmo, alFrase, alTerminar } = {}) {
    callar();
    const frases = partir(texto);
    let vivo = true;
    (async () => {
        // Chrome a veces se queda mudo si se habla justo después de cancel().
        await new Promise((r) => setTimeout(r, 120));
        for (let i = 0; i < frases.length && vivo; i++) {
            alFrase?.(i, frases[i]);
            await hablarFrase(frases[i], ritmo);
        }
        if (vivo) alTerminar?.();
    })();
    return {
        parar() {
            vivo = false;
            callar();
        },
    };
}

export const hablando = () => hayVoz() && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
