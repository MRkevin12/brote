// guia.js — Teo, la guía de Brote: habla en voz alta y acompaña con técnicas de psicología.
//
// IMPORTANTE (por qué Teo NO es "un psicólogo"):
//   - Es una guía con textos escritos de antemano, basados en técnicas conocidas
//     (validar la emoción, normalizar la ansiedad, defusión, activación conductual,
//     autocompasión). No diagnostica ni trata, y no reemplaza a un profesional.
//   - No usa IA en línea ni envía nada a internet: la app es pública y funciona sin conexión.
//   - Si la persona dice que se siente muy mal, Teo la dirige a ayuda real (kit de crisis).
//
// La voz usa speechSynthesis (la voz del propio teléfono o navegador, sin internet ni archivos).
// Si el dispositivo no tiene voz, Teo escribe lo mismo en pantalla.

import { datos, guardar, cuidar, hoy } from "./datos.js";
import { abrirCompleta, cerrarCompleta, aviso } from "./ui.js";
import { diasSinCuidar, etapa, nombreEtapa } from "./jardin.js";

// ---------- Mensajes de ánimo ----------
// Realistas, sin "todo pasa por algo" ni positividad forzada.
const MENSAJES = [
    "No tienes que sentirte listo para empezar. Empieza pequeño, y las ganas suelen llegar caminando contigo.",
    "Un mal día no borra todo lo que has avanzado. Sigues siendo la misma persona que se ha esforzado.",
    "Descansar no es rendirse. Es parte del camino.",
    "Háblate como le hablarías a alguien a quien quieres mucho.",
    "Hoy basta con hacer una cosa pequeña, y hacerla con cariño.",
    "Lo que sientes ahora es real, pero no es permanente.",
    "Pedir ayuda no te hace débil. Te hace una persona que se cuida.",
    "No vas atrasado. Cada persona tiene su propio ritmo, y el tuyo también vale.",
    "Has superado el cien por ciento de tus días difíciles hasta hoy. Eso dice mucho de ti.",
    "No tienes que controlar cada pensamiento. Solo elegir cuál es tu próximo paso.",
    "El progreso no es una línea recta. Los días de retroceso también forman parte del avance.",
    "Respira. En este momento solo tienes que estar aquí.",
    "Mereces el mismo cuidado que les das a los demás.",
    "Cuando no puedas con todo, quédate con lo siguiente: el siguiente minuto, el siguiente respiro.",
    "Ser amable contigo no es ser flojo. Es la base para poder seguir.",
    "Tus emociones no son un problema que arreglar. Son información que merece ser escuchada.",
    "Hoy no tiene que ser perfecto para ser valioso.",
    "Cada vez que vuelves a cuidarte, aunque hayas faltado varios días, estás construyendo confianza contigo.",
    "Lo difícil de hoy no decide cómo termina tu historia.",
    "Está bien tener días lentos. Las plantas también crecen en silencio.",
    "Tu valor no depende de lo que logres hoy.",
    "Dar un paso pequeño sigue siendo avanzar.",
    "No necesitas tener todas las respuestas hoy. Solo la próxima pequeña acción.",
    "Estás haciendo más de lo que crees, y lo estás haciendo con lo que tienes.",
];

export function mensajeDelDia() {
    let h = 0;
    for (const c of hoy()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return MENSAJES[h % MENSAJES.length];
}

function dosAlAzar() {
    const i = Math.floor(Math.random() * MENSAJES.length);
    let j = i;
    while (j === i) j = Math.floor(Math.random() * MENSAJES.length);
    return [MENSAJES[i], MENSAJES[j]];
}

function saludo() {
    const h = new Date().getHours();
    return h >= 5 && h < 12 ? "Buenos días" : h >= 12 && h < 20 ? "Buenas tardes" : "Buenas noches";
}

// ---------- Voz ----------
export const hayVoz = () => "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;

let voces = [];
function cargarVoces() {
    voces = (window.speechSynthesis.getVoices() || []).filter((v) => /^es/i.test(v.lang));
}
if (hayVoz()) {
    cargarVoces();
    // Muchos navegadores cargan las voces un momento después de abrir la página.
    window.speechSynthesis.addEventListener?.("voiceschanged", cargarVoces);
}

export const vozActiva = () => hayVoz() && datos().guiaHabla !== false;

// Prefiere español latino y voces "naturales"; la persona puede cambiarla.
function elegirVoz() {
    const guardada = voces.find((v) => v.name === datos().guiaVozNombre);
    if (guardada) return guardada;
    const puntos = (v) =>
        (/es-(MX|US|419|AR|CO|CL|PE)/i.test(v.lang) ? 3 : /es-ES/i.test(v.lang) ? 2 : 1) +
        (/natural|neural|online|google|paulina|m[oó]nica|sabina|helena/i.test(v.name) ? 2 : 0);
    return [...voces].sort((a, b) => puntos(b) - puntos(a))[0] || null;
}

// Frases cortas: algunos navegadores cortan las muy largas a mitad.
const partir = (t) => t.match(/[^.!?…]+[.!?…]*/g)?.map((s) => s.trim()).filter(Boolean) || [t];

function hablarFrase(texto) {
    return new Promise((resolve) => {
        const u = new SpeechSynthesisUtterance(texto);
        const v = elegirVoz();
        if (v) { u.voice = v; u.lang = v.lang; } else u.lang = "es-MX";
        u.rate = datos().guiaRitmo || 0.92;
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

// ---------- Dibujo de Teo ----------
let cuenta = 0;
export function dibujarTeo() {
    const id = ++cuenta;
    return `<svg class="teo-svg" viewBox="0 0 200 224" role="img" aria-label="Teo, tu guía">
        <defs>
            <radialGradient id="tAura-${id}"><stop offset="0" stop-color="#34d399" stop-opacity=".35"/><stop offset="1" stop-color="#8b5cf6" stop-opacity="0"/></radialGradient>
            <linearGradient id="tPiel-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde6cf"/><stop offset="1" stop-color="#f0b995"/></linearGradient>
            <linearGradient id="tSaco-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c6cf6"/><stop offset="1" stop-color="#4437b3"/></linearGradient>
            <linearGradient id="tPelo-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6a4531"/><stop offset="1" stop-color="#2e1c13"/></linearGradient>
        </defs>
        <circle class="aura" cx="100" cy="112" r="96" fill="url(#tAura-${id})"/>
        <g class="teo-cuerpo">
            <path d="M26 226 Q28 160 100 154 Q172 160 174 226 Z" fill="url(#tSaco-${id})"/>
            <path d="M80 156 L100 190 L120 156 Z" fill="#f5f3ff"/>
            <path d="M100 168 L100 226" stroke="#2f2680" stroke-width="2" opacity=".45"/>
            <rect x="87" y="134" width="26" height="28" rx="11" fill="url(#tPiel-${id})"/>
            <ellipse cx="51" cy="102" rx="7" ry="10" fill="#e9a982"/>
            <ellipse cx="149" cy="102" rx="7" ry="10" fill="#e9a982"/>
            <ellipse cx="100" cy="98" rx="49" ry="55" fill="url(#tPiel-${id})"/>
            <path d="M50 94 Q44 38 100 36 Q156 38 150 94 Q142 64 100 62 Q58 64 50 94 Z" fill="url(#tPelo-${id})"/>
            <path d="M100 40 C 98 28, 100 20, 105 13" stroke="#34d399" stroke-width="3" fill="none" stroke-linecap="round"/>
            <path d="M104 22 C 112 17, 121 19, 126 26 C 117 31, 108 30, 104 22 Z" fill="#4fbf78"/>
            <path d="M102 27 C 94 21, 86 22, 82 28 C 90 33, 98 32, 102 27 Z" fill="#86e0a0"/>
            <path class="ceja" d="M66 79 Q78 72 90 78 M110 78 Q122 72 134 79" stroke="#3a2418" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            <g class="ojos">
                <ellipse cx="78" cy="96" rx="5.2" ry="6.4" fill="#2b1810"/><ellipse cx="122" cy="96" rx="5.2" ry="6.4" fill="#2b1810"/>
                <circle cx="79.8" cy="93.6" r="1.8" fill="#fff"/><circle cx="123.8" cy="93.6" r="1.8" fill="#fff"/>
            </g>
            <g stroke="#3b2f94" stroke-width="2.4" fill="rgba(165,243,252,.13)">
                <circle cx="78" cy="96" r="16.5"/><circle cx="122" cy="96" r="16.5"/>
                <path d="M94 93 Q100 89 106 93" fill="none"/><path d="M62 93 L52 89 M138 93 L148 89" fill="none"/>
            </g>
            <path d="M68 86 Q74 82 82 83" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".35"/>
            <ellipse cx="66" cy="119" rx="7.5" ry="4.2" fill="#fb7185" opacity=".3"/>
            <ellipse cx="134" cy="119" rx="7.5" ry="4.2" fill="#fb7185" opacity=".3"/>
            <path d="M100 101 Q95 113 101 115" stroke="#c98b66" stroke-width="2" fill="none" stroke-linecap="round"/>
            <path class="boca-cerrada" d="M85 124 Q100 138 115 124" stroke="#8a3b2e" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            <ellipse class="boca-abierta" cx="100" cy="129" rx="9.5" ry="7.5" fill="#7a2a22"/>
        </g>
    </svg>`;
}

// ---------- Guion de la conversación ----------
// Cada opción: { t: texto, nodo } | { t, herr: "id de herramienta" } | { t, cerrar: true }
const ESTADO = [
    { t: "😰 Ansioso o acelerado", nodo: "ansioso" },
    { t: "😔 Triste o decaído", nodo: "triste" },
    { t: "🌊 Abrumado, con demasiado encima", nodo: "abrumado" },
    { t: "🪫 Sin ganas ni energía", nodo: "sinanimo" },
    { t: "😠 Enojado o con rabia", nodo: "enojo" },
    { t: "🙂 Estoy bien, quiero motivación", nodo: "bien" },
    { t: "🆘 Me siento muy mal", nodo: "crisis" },
];

function nodos() {
    const reg = datos().registro?.[hoy()];
    const personal = [];
    if (diasSinCuidar() > 4) personal.push("Hace unos días que no nos vemos. Qué bueno que volviste, y sin reproches.");
    else if (reg?.animo && reg.animo <= 2) personal.push("Vi que hoy marcaste un día pesado. Gracias por venir de todos modos.");

    return {
        inicio: {
            dice: [
                `${saludo()}. Soy Teo, tu guía en Brote.`,
                "No vengo a juzgarte ni a arreglarte. Estoy aquí para acompañarte un rato y darte una mano con lo que necesites.",
                ...personal,
                "Cuéntame, ¿cómo te sientes ahora mismo?",
            ],
            opciones: ESTADO,
        },
        estado: { dice: ["Cuéntame, ¿cómo te sientes ahora mismo?"], opciones: ESTADO },
        dia: {
            dice: [`${saludo()}. Te traigo tu mensaje de hoy.`, mensajeDelDia(), "Si quieres, cuéntame cómo estás y vemos qué te puede ayudar."],
            opciones: [
                { t: "Contarte cómo estoy", nodo: "estado" },
                { t: "🔁 Otro mensaje de ánimo", nodo: "animo" },
                { t: "Por ahora, gracias", nodo: "cierre" },
            ],
        },
        ansioso: {
            dice: [
                "Gracias por decírmelo. La ansiedad es muy incómoda, y aun así no es peligrosa: es tu cuerpo activando una alarma de más.",
                "Esa sensación sube, llega a un punto alto y baja sola, aunque ahora no lo parezca. No tienes que pelear con ella.",
                "Lo primero que le ayuda al cuerpo es exhalar largo. ¿Qué te gustaría probar?",
            ],
            opciones: [
                { t: "😮‍💨 Suspiro doble", herr: "suspiro" },
                { t: "👀 Volver al presente (5-4-3-2-1)", herr: "cinco" },
                { t: "🍃 Un pensamiento que no se va", herr: "soltar" },
                { t: "Mejor, unas palabras de ánimo", nodo: "animo" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        triste: {
            dice: [
                "Lamento que estés así. Gracias por no quedártelo adentro.",
                "La tristeza no es debilidad. Suele ser una señal de que algo te importa o te duele, y no hace falta arreglarla hoy.",
                "A veces ayuda hacer algo muy pequeño, no para sentirte feliz sino para acompañarte: tomar agua, abrir una ventana, dar cinco pasos.",
            ],
            opciones: [
                { t: "💬 Una frase para sostenerme", herr: "frases" },
                { t: "🌧️ Sonidos de calma", herr: "sonidos" },
                { t: "🌸 Colorear un mandala", herr: "mandala" },
                { t: "Mejor, unas palabras de ánimo", nodo: "animo" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        abrumado: {
            dice: [
                "Cuando todo parece demasiado, la mente junta todo en una sola montaña.",
                "Vamos a hacerla más pequeña. No tienes que resolverlo todo: solo elegir lo siguiente.",
                "Primero sacarlo de la cabeza ayuda mucho. Después escogemos una sola cosa que puedas hacer en cinco minutos.",
            ],
            opciones: [
                { t: "📝 Vaciar la mente", herr: "vaciar" },
                { t: "🗂️ Guardar una preocupación para después", herr: "cajon" },
                { t: "Quiero elegir mi primer paso", nodo: "paso" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        paso: {
            dice: [
                "Piensa en eso que te pesa. Ahora hazlo diminuto: ¿cuál sería la primera acción de dos minutos?",
                "Por ejemplo: abrir el documento, escribir una sola línea, mandar un mensaje corto. Empezar ya es ganar.",
                "Cuando lo tengas, hazlo antes de pensar demasiado. Yo me quedo aquí.",
            ],
            opciones: [{ t: "Ya sé cuál es", nodo: "cierre" }, { t: "← Volver", nodo: "estado" }],
        },
        sinanimo: {
            dice: [
                "Cuando no hay energía, exigirse más casi nunca ayuda. Primero, un poco de cariño.",
                "La psicología tiene un truco: la acción suele ir antes que las ganas. No esperes sentirte motivado; haz algo diminuto, dos minutos, y las ganas a veces llegan después.",
                "Escoge algo de dos minutos: lavarte la cara, abrir la cortina, caminar hasta la puerta.",
            ],
            opciones: [
                { t: "🐶 Sacudir el cuerpo", herr: "sacudir" },
                { t: "💪 Tensar y soltar", herr: "tensa" },
                { t: "Mejor, unas palabras de ánimo", nodo: "animo" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        enojo: {
            dice: [
                "Gracias por reconocerlo. El enojo casi siempre protege algo: un límite, una injusticia o el cansancio.",
                "Antes de decidir qué hacer con él, déjalo bajar un poco. El cuerpo se calienta rápido y piensa peor cuando está así.",
            ],
            opciones: [
                { t: "💥 Romper la preocupación", herr: "romper" },
                { t: "💪 Tensar y soltar", herr: "tensa" },
                { t: "🫧 Plástico de burbujas", herr: "plastico" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        bien: {
            dice: [
                "Me alegra mucho. Cuando estás bien también vale la pena notarlo: así tu mente aprende que esos momentos existen.",
                "Piensa en una cosa que hoy salió bien, aunque sea pequeña. Dila en voz alta o en tu cabeza.",
            ],
            opciones: [
                { t: "💬 Quiero una dosis de ánimo", nodo: "animo" },
                { t: "Por ahora, gracias", nodo: "cierre" },
            ],
        },
        crisis: {
            dice: [
                "Gracias por decírmelo. Me importa lo que sientes y no quiero que lo pases solo.",
                "Si estás pensando en hacerte daño o sientes que no puedes más, busca ayuda ahora: llama a la línea de emergencias de tu país o acude a la persona más cercana. No tienes que estar bien para pedir ayuda.",
                "Yo solo soy una guía dentro de una app, y no puedo reemplazar a una persona.",
            ],
            opciones: [
                { t: "📍 Abrir mi kit de crisis", herr: "kit" },
                { t: "😮‍💨 Respirar un momento conmigo", herr: "suspiro" },
                { t: "← Volver", nodo: "estado" },
            ],
        },
        animo: () => {
            const [a, b] = dosAlAzar();
            const dice = ["Escucha esto con calma.", a, b];
            if (datos().agua > 0) {
                dice.push(`Y mira lo que ya hiciste: ${datos().nombrePlanta} está en la etapa ${nombreEtapa(etapa()).toLowerCase()}, y creció porque tú te cuidaste.`);
            }
            return {
                dice,
                opciones: [{ t: "🔁 Otro mensaje de ánimo", nodo: "animo" }, { t: "Gracias, Teo", nodo: "cierre" }],
            };
        },
        cierre: {
            dice: [
                "Estoy orgulloso de que vinieras y te dieras este momento.",
                "Recuerda: no tienes que ser perfecto, solo seguir intentando con cariño.",
                "Aquí estaré cuando quieras volver.",
            ],
            opciones: [{ t: "Cerrar", cerrar: true }, { t: "Hablar de nuevo", nodo: "estado" }],
        },
    };
}

// ---------- Pantalla ----------
export function abrirGuia(acc, nodoInicial = "inicio") {
    let turno = 0;          // sube cada vez que cambia lo que Teo dice; así las frases viejas se detienen
    let saltar = false;
    let esperaT = 0;
    let esperaRes = null;
    let cierreDado = false;
    let opcionesActuales = [];

    const caja = abrirCompleta(`
        <div class="guia">
            <div class="guia-av" id="g-av">${dibujarTeo()}</div>
            <p class="guia-nombre">Teo · tu guía</p>
            <div class="guia-burbuja" id="g-bur" aria-live="polite"></div>
            <div class="guia-ops" id="g-ops"></div>
            <div class="guia-pie">
                ${hayVoz()
                    ? `<button class="chip" id="g-voz"></button><button class="chip" id="g-cambiar">🎙️ Cambiar voz</button>`
                    : `<p class="suave pequeno">Este navegador no tiene voz: Teo escribe lo que diría.</p>`}
            </div>
            <p class="suave pequeno guia-aviso">Teo es una guía con técnicas de psicología. No es un psicólogo ni reemplaza a uno.</p>
        </div>`, {
        clase: "modo-calma",
        alCerrar: () => { turno++; parar(); acc.refrescar(); },
    });
    const $av = caja.querySelector("#g-av");
    const $bur = caja.querySelector("#g-bur");
    const $ops = caja.querySelector("#g-ops");
    const $voz = caja.querySelector("#g-voz");

    function parar() {
        if (hayVoz()) window.speechSynthesis.cancel();
        clearTimeout(esperaT);
        if (esperaRes) esperaRes();
    }
    const esperar = (ms) => new Promise((r) => { esperaRes = r; esperaT = setTimeout(r, ms); });

    async function linea(texto, mi) {
        saltar = false;
        $bur.textContent = texto;
        $bur.classList.remove("nueva");
        void $bur.offsetWidth;
        $bur.classList.add("nueva");
        $av.classList.add("habla");
        if (vozActiva()) {
            for (const frase of partir(texto)) {
                if (saltar || mi !== turno) break;
                await hablarFrase(frase);
            }
        } else {
            await esperar(Math.max(1600, texto.length * 55));
        }
        $av.classList.remove("habla");
        if (mi === turno && !saltar) await esperar(350);
    }

    async function decir(lineas, opciones) {
        const mi = ++turno;
        const habiaVoz = hayVoz() && (window.speechSynthesis.speaking || window.speechSynthesis.pending);
        parar();
        $ops.innerHTML = "";
        opcionesActuales = [];
        // Tras cancelar, algunos navegadores ignoran un speak() inmediato.
        if (habiaVoz) await esperar(130);
        for (const l of lineas) {
            if (mi !== turno) return;
            await linea(l, mi);
        }
        if (mi !== turno) return;
        opcionesActuales = opciones;
        $ops.innerHTML = opciones.map((o, i) => `<button class="guia-op" data-i="${i}">${o.t}</button>`).join("");
    }

    function ir(nombre) {
        const n = nodos()[nombre];
        const def = typeof n === "function" ? n() : n;
        if (nombre === "cierre" && !cierreDado) {
            cierreDado = true;
            cuidar("calma");
        }
        decir(def.dice, def.opciones);
    }

    $ops.addEventListener("click", (e) => {
        const b = e.target.closest("[data-i]");
        const o = b && opcionesActuales[b.dataset.i];
        if (!o) return;
        if (o.cerrar) {
            cerrarCompleta();
            return;
        }
        if (o.herr) {
            cerrarCompleta();
            setTimeout(() => acc.herramienta(o.herr), 320);
            return;
        }
        ir(o.nodo);
    });

    // Tocar a Teo o su globo salta a la siguiente frase.
    const saltarFrase = () => {
        saltar = true;
        if (hayVoz()) window.speechSynthesis.cancel();
        clearTimeout(esperaT);
        if (esperaRes) esperaRes();
    };
    $bur.addEventListener("click", saltarFrase);
    $av.addEventListener("click", saltarFrase);

    if ($voz) {
        const pintarVoz = () => { $voz.textContent = `🔊 Voz: ${vozActiva() ? "sí" : "no"}`; };
        pintarVoz();
        $voz.addEventListener("click", () => {
            datos().guiaHabla = !vozActiva();
            guardar();
            if (!vozActiva()) saltarFrase();
            pintarVoz();
        });
        caja.querySelector("#g-cambiar").addEventListener("click", async () => {
            if (!voces.length) {
                aviso("Este dispositivo no tiene voces en español");
                return;
            }
            const actual = elegirVoz();
            const i = (voces.findIndex((v) => v.name === actual?.name) + 1) % voces.length;
            datos().guiaVozNombre = voces[i].name;
            datos().guiaHabla = true;
            guardar();
            pintarVoz();
            aviso(`Voz: ${voces[i].name}`);
            saltarFrase();
            window.speechSynthesis.cancel();
            await esperar(130);
            $av.classList.add("habla");
            await hablarFrase("Hola, así sueno ahora.");
            $av.classList.remove("habla");
        });
    }

    ir(nodoInicial);
}
