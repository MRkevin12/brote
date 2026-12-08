// jardin.js — La planta: cuánto creció, cómo se siente y cómo se dibuja.
//
// Reglas importantes (por salud mental):
//   - La planta NUNCA se muere ni se encoge. El agua que juntaste no se pierde.
//   - Si pasas días sin venir, se pone con sed o dormida, y al volver te
//     recibe con cariño, sin reproches.

import { datos, hoy, diasEntre } from "./datos.js";

// Agua necesaria para llegar a cada etapa.
const ETAPAS = [
    { desde: 0, nombre: "Semilla" },
    { desde: 3, nombre: "Brote" },
    { desde: 8, nombre: "Plantita" },
    { desde: 16, nombre: "Planta joven" },
    { desde: 28, nombre: "Planta fuerte" },
    { desde: 45, nombre: "Primer botón" },
    { desde: 70, nombre: "En flor" },
    { desde: 100, nombre: "Floreciendo" },
    { desde: 140, nombre: "Jardín en flor" },
];

export function etapa(agua = datos().agua) {
    let n = 0;
    ETAPAS.forEach((e, i) => {
        if (agua >= e.desde) n = i;
    });
    return n;
}

export function nombreEtapa(n) {
    return ETAPAS[n].nombre;
}

// Progreso (0 a 1) hacia la próxima etapa, y cuánta agua falta.
export function progreso(agua = datos().agua) {
    const n = etapa(agua);
    if (n === ETAPAS.length - 1) return { fraccion: 1, falta: 0, ultima: true };
    const desde = ETAPAS[n].desde;
    const hasta = ETAPAS[n + 1].desde;
    return { fraccion: (agua - desde) / (hasta - desde), falta: hasta - agua, ultima: false };
}

// ¿Cuántos días sin cuidarte? (0 si es la primera vez)
export function diasSinCuidar() {
    const u = datos().ultimoCuidado;
    if (!u) return 0;
    return Math.max(0, diasEntre(u, hoy()));
}

// "contenta" | "sed" | "dormida"
export function humor() {
    const d = diasSinCuidar();
    if (d <= 1) return "contenta";
    if (d <= 4) return "sed";
    return "dormida";
}

// Lo que dice la planta en la pantalla Hoy.
export function mensaje() {
    const nombre = datos().nombrePlanta;
    const h = humor();
    const reg = datos().registro[hoy()];
    if (h === "dormida") return `Te extrañé. Qué bueno verte de nuevo 🌙 No importa cuánto tiempo pasó: aquí sigo.`;
    if (h === "sed") return `¡Hola! Estaba esperándote. Un poquito de agua y quedo como nueva 💧`;
    if (!datos().ultimoCuidado) return `Hola, soy ${nombre}. Crezco cuando te cuidas. ¿Empezamos contándome cómo estás?`;
    if (!reg || !reg.animo) return "¿Cómo estás hoy? Me gusta saber de ti.";
    if (reg.animo <= 2) return "Hoy es un día pesado. Está bien ir despacio. Estoy contigo 🌱";
    if (reg.animo === 3) return "Un día normal también cuenta. Gracias por pasar.";
    return "¡Me alegra verte bien hoy! ☀️";
}

// ---------- Dibujo (SVG) ----------
// La planta se dibuja con formas simples. Mientras más etapa, más alta,
// más hojas y, al final, flores. El "humor" la inclina y le baja el color.
// Los degradados (<defs>) le dan volumen; el halo, las estrellas y las
// luciérnagas son la "escena" nocturna, como el resto de la app.

const COLORES = {
    contenta: { claro: "#86e0a0", hoja: "#4fbf78", oscura: "#2f8f5b", tallo: "#3fa868", aura: "#34d399" },
    sed: { claro: "#c9df8f", hoja: "#9cbf5f", oscura: "#6f8f3f", tallo: "#88a856", aura: "#fbbf24" },
    dormida: { claro: "#b3c4b8", hoja: "#8ea597", oscura: "#5f7468", tallo: "#7b9184", aura: "#8b5cf6" },
};

// Una hoja apuntando a la derecha, desde (0,0), con la punta un poco hacia arriba.
const HOJA = "M0 0 C 6 -13, 24 -16, 38 -3 C 27 8, 9 10, 0 0 Z";

// Cada dibujo usa ids propios para sus degradados, por si hay dos en pantalla.
let dibujo = 0;

function hoja(x, y, angulo, escala, lado, relleno, vena, rocio = false) {
    // lado = 1 (derecha) o -1 (izquierda)
    // Borde fino más oscuro, vena central, venitas a los lados y un brillo: se ve como una hoja de verdad.
    return `<g transform="translate(${x} ${y}) scale(${lado} 1) rotate(${angulo}) scale(${escala})">
        <path d="${HOJA}" fill="${relleno}" stroke="${vena}" stroke-width=".7" stroke-opacity=".55"/>
        <path d="M3 -0.5 Q 18 -4 33 -3" stroke="${vena}" stroke-width="1.3" fill="none" stroke-linecap="round" opacity=".7"/>
        <path d="M12 -2.4 l5 -6 M20 -3.4 l5 -5.5 M14 -2.2 l5 5 M22 -3 l4.5 4.2" stroke="${vena}" stroke-width=".7" fill="none" stroke-linecap="round" opacity=".45"/>
        <path d="M8 -6 Q 16 -10 24 -9" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".25"/>
        ${rocio ? `<circle cx="26" cy="-5" r="2.2" fill="#e0f2fe" opacity=".85"/><circle cx="25.4" cy="-5.7" r=".7" fill="#fff"/>` : ""}
    </g>`;
}

// ¿Qué momento del día es? La escena del jardín sigue la hora real.
export function momento(h = new Date().getHours()) {
    if (h >= 5 && h < 8) return "amanecer";
    if (h >= 8 && h < 17) return "dia";
    if (h >= 17 && h < 20) return "atardecer";
    return "noche";
}

function flor(x, y, r, color, id) {
    let petalos = "";
    for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2;
        const px = (x + Math.cos(a) * r).toFixed(1);
        const py = (y + Math.sin(a) * r).toFixed(1);
        petalos += `<ellipse cx="${px}" cy="${py}" rx="${(r * 0.62).toFixed(1)}" ry="${(r * 0.9).toFixed(1)}"
            transform="rotate(${(a * 180) / Math.PI + 90} ${px} ${py})" fill="${color}"/>`;
    }
    const gid = `brillo-${id}-${color.slice(1)}`;
    return `<g class="flor">
        <radialGradient id="${gid}"><stop offset="0" stop-color="${color}" stop-opacity=".9"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
        <circle cx="${x}" cy="${y}" r="${r * 2.2}" fill="url(#${gid})" opacity=".55"/>
        ${petalos}
        <circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#fbbf24"/>
        <circle cx="${x - r * 0.15}" cy="${y - r * 0.18}" r="${r * 0.2}" fill="#fff6c7"/>
    </g>`;
}

function cara(h) {
    // La cara va en la maceta.
    const tinta = "#4a2a1f";
    if (h === "dormida") {
        return `<path d="M80 205 q5 4 10 0 M110 205 q5 4 10 0" stroke="${tinta}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <ellipse cx="100" cy="216" rx="3" ry="2" fill="${tinta}"/>
            <text x="150" y="150" class="zzz" font-size="16" fill="#c4b5fd">z</text>
            <text x="160" y="134" class="zzz z2" font-size="12" fill="#c4b5fd">z</text>`;
    }
    if (h === "sed") {
        return `<circle cx="85" cy="205" r="3.4" fill="${tinta}"/><circle cx="115" cy="205" r="3.4" fill="${tinta}"/>
            <circle cx="86" cy="204" r="1" fill="#fff"/><circle cx="116" cy="204" r="1" fill="#fff"/>
            <path d="M94 218 q6 -3 12 0" stroke="${tinta}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <path d="M127 196 q3.5 5.5 0 9 q-3.5 -3.5 0 -9z" fill="#7dd3fc"/>`;
    }
    return `<path d="M80 206 q5 -6 10 0 M110 206 q5 -6 10 0" stroke="${tinta}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M93 213 q7 7 14 0" stroke="${tinta}" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="76" cy="214" rx="5.5" ry="3" fill="#fb7185" opacity=".5"/>
        <ellipse cx="124" cy="214" rx="5.5" ry="3" fill="#fb7185" opacity=".5"/>`;
}

// El cielo detrás de la planta según la hora: estrellas y luna de noche,
// sol y nubes de día, sol bajo al amanecer y al atardecer.
// Luciérnagas (noche) o polen brillando (día) solo si la planta está contenta.
function escena(n, h, m, id) {
    let cielo = "";
    const estrellas = (cuantas) => [[22, 40, 1.4], [176, 30, 1.1], [160, 88, 1.6], [34, 110, 1], [186, 140, 1.2], [14, 170, 1.1], [60, 18, 0.9]]
        .slice(0, cuantas)
        .map(([x, y, r], i) => `<circle class="titila" style="animation-delay:${(i * 0.7).toFixed(1)}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`)
        .join("");
    // El grupo de afuera se anima con CSS; el de adentro guarda la posición (si fuera el mismo, CSS la pisaría).
    const nube = (x, y, e, clase) => `<g class="nube-svg ${clase}"><g transform="translate(${x} ${y}) scale(${e})" opacity=".55">
        <ellipse cx="0" cy="0" rx="16" ry="7" fill="#fff"/><ellipse cx="-9" cy="2" rx="10" ry="6" fill="#fff"/>
        <ellipse cx="10" cy="2" rx="11" ry="6" fill="#fff"/><ellipse cx="2" cy="-5" rx="9" ry="7" fill="#fff"/></g></g>`;

    if (m === "noche") {
        cielo = estrellas(7) + `<circle class="luna-svg" cx="164" cy="34" r="11" fill="#fef3c7" mask="url(#luna-${id})"/>`;
    } else if (m === "dia") {
        cielo = `<circle cx="34" cy="34" r="30" fill="url(#sol-${id})" class="sol-halo"/><circle cx="34" cy="34" r="11" fill="#fef9c3"/>`
            + nube(150, 40, 1, "n1") + nube(60, 92, 0.7, "n2");
    } else {
        // amanecer y atardecer: sol bajo, grande y cálido
        const x = m === "amanecer" ? 36 : 166;
        cielo = `<circle cx="${x}" cy="150" r="46" fill="url(#sol-${id})" class="sol-halo"/><circle cx="${x}" cy="150" r="15" fill="#fed7aa" opacity=".9"/>`
            + (m === "atardecer" ? estrellas(3) : "") + nube(m === "amanecer" ? 140 : 60, 56, 0.8, "n1");
    }

    let luces = "";
    if (h === "contenta" && n >= 2) {
        const cuantas = Math.min(2 + Math.floor(n / 2), 6);
        const sitios = [[58, 120], [146, 96], [70, 64], [134, 140], [44, 84], [158, 60]];
        const deNoche = m === "noche" || m === "atardecer";
        for (let i = 0; i < cuantas; i++) {
            const [x, y] = sitios[i];
            luces += deNoche
                ? `<circle class="luciernaga" style="animation-delay:${(i * 0.9).toFixed(1)}s" cx="${x}" cy="${y}" r="2.2" fill="#fde68a"/>`
                : `<circle class="polen" style="animation-delay:${(i * 1.1).toFixed(1)}s" cx="${x}" cy="${y}" r="1.4" fill="#fff7d6"/>`;
        }
    }
    return cielo + luces;
}

// Suelo: un montículo de tierra con pasto alrededor de la maceta.
function suelo(id) {
    let pasto = "";
    const matas = [[18, 10], [34, 14], [48, 9], [152, 12], [166, 15], [182, 9]];
    for (const [x, alto] of matas) {
        for (let i = -2; i <= 2; i++) {
            const punta = x + i * 3 + i * 1.5;
            pasto += `<path d="M${x + i * 2.2} 233 Q ${x + i * 2.6} ${233 - alto * 0.5} ${punta} ${233 - alto + Math.abs(i) * 2}" stroke="url(#pasto-${id})" stroke-width="2" fill="none" stroke-linecap="round"/>`;
        }
    }
    return `<ellipse cx="100" cy="236" rx="98" ry="9" fill="url(#tierra-${id})"/>${pasto}`;
}

export function dibujarPlanta(n = etapa(), h = humor(), m = momento()) {
    const id = ++dibujo;
    const c = COLORES[h];
    const inclinacion = h === "contenta" ? 0 : h === "sed" ? 7 : 12;
    const caidaHojas = h === "contenta" ? 0 : h === "sed" ? 22 : 38;
    const base = 176; // donde empieza el tallo (la tierra)

    const defs = `<defs>
        <radialGradient id="aura-${id}"><stop offset="0" stop-color="${c.aura}" stop-opacity=".38"/><stop offset="1" stop-color="${c.aura}" stop-opacity="0"/></radialGradient>
        <linearGradient id="hojaA-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.claro}"/><stop offset="1" stop-color="${c.hoja}"/></linearGradient>
        <linearGradient id="hojaB-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c.hoja}"/><stop offset="1" stop-color="${c.oscura}"/></linearGradient>
        <linearGradient id="maceta-${id}" x1="0" x2="1"><stop offset="0" stop-color="#b4553a"/><stop offset=".35" stop-color="#e98a62"/><stop offset=".6" stop-color="#d9714c"/><stop offset="1" stop-color="#9c4430"/></linearGradient>
        <linearGradient id="borde-${id}" x1="0" x2="1"><stop offset="0" stop-color="#c8664a"/><stop offset=".35" stop-color="#f5a37f"/><stop offset="1" stop-color="#b4553a"/></linearGradient>
        <radialGradient id="semilla-${id}" cx=".35" cy=".35"><stop offset="0" stop-color="#d4a373"/><stop offset="1" stop-color="#7c5236"/></radialGradient>
        <radialGradient id="sol-${id}"><stop offset="0" stop-color="${m === "dia" ? "#fef08a" : "#fdba74"}" stop-opacity=".85"/><stop offset="1" stop-color="${m === "dia" ? "#fef08a" : "#fb7185"}" stop-opacity="0"/></radialGradient>
        <radialGradient id="tierra-${id}" cy=".2"><stop offset="0" stop-color="#3d2a1e"/><stop offset=".7" stop-color="#1f1510"/><stop offset="1" stop-color="#1f1510" stop-opacity="0"/></radialGradient>
        <linearGradient id="pasto-${id}" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${c.oscura}"/><stop offset="1" stop-color="${c.claro}"/></linearGradient>
        <mask id="luna-${id}"><circle cx="164" cy="34" r="11" fill="#fff"/><circle cx="169" cy="30" r="10" fill="#000"/></mask>
    </defs>`;

    let planta = "";
    if (n === 0) {
        // Semilla asomando en la tierra, con un brotecito.
        planta = `<ellipse cx="100" cy="${base - 3}" rx="10" ry="7" fill="url(#semilla-${id})"/>
            <path d="M100 ${base - 9} q1 -9 8 -11" stroke="${c.tallo}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
            ${hoja(107, base - 20, -30, 0.32, 1, `url(#hojaA-${id})`, c.oscura)}`;
    } else {
        const alturas = [0, 26, 44, 62, 78, 92, 104, 116, 128];
        const alto = alturas[n];
        const tope = base - alto;
        const grosor = 3 + n * 0.45;
        const curva = `M100 ${base} C 96 ${base - alto * 0.4}, 104 ${base - alto * 0.7}, 100 ${tope}`;
        // Tallo: una línea oscura y encima una más clara y fina (da volumen).
        planta += `<path d="${curva}" stroke="${c.oscura}" stroke-width="${grosor + 1.5}" fill="none" stroke-linecap="round"/>
            <path d="${curva}" stroke="${c.tallo}" stroke-width="${grosor}" fill="none" stroke-linecap="round"/>
            <path d="${curva}" stroke="${c.claro}" stroke-width="${Math.max(1, grosor * 0.3)}" fill="none" stroke-linecap="round" opacity=".5" transform="translate(-1 0)"/>`;

        // Ramitas de las flores de los lados (van antes que las hojas, quedan detrás).
        if (n >= 7) planta += `<path d="M100 ${base - alto * 0.6} q -18 -8 -26 -26" stroke="${c.tallo}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
        if (n >= 8) planta += `<path d="M100 ${base - alto * 0.45} q 20 -6 28 -24" stroke="${c.tallo}" stroke-width="3" fill="none" stroke-linecap="round"/>`;

        // Hojas en pares alternados.
        const cantidad = [0, 2, 2, 4, 4, 6, 6, 8, 8][n];
        const escala = 0.55 + n * 0.07;
        for (let i = 0; i < cantidad; i++) {
            const t = cantidad === 2 ? 0.92 : 0.25 + (0.65 * i) / (cantidad - 1);
            const y = base - alto * t;
            const lado = i % 2 === 0 ? 1 : -1;
            const ang = -28 + caidaHojas + (cantidad === 2 ? -10 : 0);
            const relleno = i % 4 < 2 ? `url(#hojaA-${id})` : `url(#hojaB-${id})`;
            const rocio = m === "amanecer" && (i === 0 || i === 3); // gotitas de rocío por la mañana
            planta += hoja(100, y, ang, escala * (1 - t * 0.25), lado, relleno, c.oscura, rocio);
        }

        // Botón y flores.
        if (n === 5) {
            planta += `<ellipse cx="100" cy="${tope - 7}" rx="7" ry="10" fill="#f472b6"/>
                <ellipse cx="98" cy="${tope - 10}" rx="2.2" ry="4" fill="#fff" opacity=".35"/>
                <path d="M92 ${tope} q8 -8 16 0" fill="${c.hoja}"/>`;
        }
        if (n >= 6) planta += flor(100, tope - 6, 8 + (n - 6) * 1.5, "#f9a8d4", id);
        if (n >= 7) planta += flor(74, base - alto * 0.6 - 28, 6, "#c4b5fd", id);
        if (n >= 8) planta += flor(128, base - alto * 0.45 - 26, 6, "#7dd3fc", id);
    }

    return `<svg viewBox="0 0 200 240" class="planta-svg" role="img" aria-label="Tu planta, etapa ${nombreEtapa(n)}">
        ${defs}
        <circle cx="100" cy="${n === 0 ? 160 : 176 - [0, 26, 44, 62, 78, 92, 104, 116, 128][n] * 0.55}" r="${70 + n * 4}" fill="url(#aura-${id})" class="aura"/>
        ${escena(n, h, m, id)}
        ${suelo(id)}
        <ellipse cx="100" cy="233" rx="48" ry="4.5" fill="#000" opacity=".45"/>
        <g transform="rotate(${inclinacion} 100 ${base})">
            <g class="mecer">${planta}</g>
        </g>
        <path d="M62 182 L138 182 L130 230 Q100 237 70 230 Z" fill="url(#maceta-${id})"/>
        <path d="M66 190 L134 190" stroke="#7a2e1f" stroke-width="2" opacity=".35"/>
        <path d="M80 222 L84 186" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".12"/>
        <rect x="54" y="169" width="92" height="17" rx="5" fill="url(#borde-${id})"/>
        <rect x="58" y="171" width="84" height="3" rx="1.5" fill="#fff" opacity=".22"/>
        <ellipse cx="100" cy="172" rx="40" ry="4" fill="#3b2418"/>
        <circle cx="86" cy="171.5" r="1" fill="#6b4630"/><circle cx="112" cy="172" r="1.2" fill="#6b4630"/>
        ${cara(h)}
    </svg>`;
}
