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

const COLORES = {
    contenta: { hoja: "#5fa86b", hojaOscura: "#4a8f57", tallo: "#4f9a5c" },
    sed: { hoja: "#8fb06a", hojaOscura: "#7a9a58", tallo: "#7fa15e" },
    dormida: { hoja: "#93a88a", hojaOscura: "#7f9476", tallo: "#869b7e" },
};

// Una hoja apuntando a la derecha, desde (0,0).
const HOJA = "M0 0 C 8 -11, 26 -11, 34 0 C 26 9, 8 9, 0 0 Z";

function hoja(x, y, angulo, escala, lado, color, vena) {
    // lado = 1 (derecha) o -1 (izquierda)
    return `<g transform="translate(${x} ${y}) scale(${lado} 1) rotate(${angulo}) scale(${escala})">
        <path d="${HOJA}" fill="${color}"/>
        <path d="M2 0 L 28 0" stroke="${vena}" stroke-width="1.2" stroke-linecap="round" opacity=".55"/>
    </g>`;
}

function flor(x, y, r, color = "#f2a7b5") {
    let petalos = "";
    for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
        petalos += `<circle cx="${(x + Math.cos(a) * r).toFixed(1)}" cy="${(y + Math.sin(a) * r).toFixed(1)}" r="${r * 0.85}" fill="${color}"/>`;
    }
    return `<g class="flor">${petalos}<circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="#f7d774"/></g>`;
}

function cara(h) {
    // La cara va en la maceta.
    if (h === "dormida") {
        return `<path d="M80 204 q5 4 10 0 M110 204 q5 4 10 0" stroke="#5b4033" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <ellipse cx="100" cy="216" rx="3" ry="2" fill="#5b4033"/>
            <text x="150" y="150" class="zzz" font-size="16" fill="#8a7fb3">z</text>
            <text x="160" y="134" class="zzz z2" font-size="12" fill="#8a7fb3">z</text>`;
    }
    if (h === "sed") {
        return `<circle cx="85" cy="204" r="3.2" fill="#5b4033"/><circle cx="115" cy="204" r="3.2" fill="#5b4033"/>
            <path d="M94 217 q6 -3 12 0" stroke="#5b4033" stroke-width="2.4" fill="none" stroke-linecap="round"/>
            <path d="M126 196 q3 5 0 8 q-3 -3 0 -8z" fill="#7cc6e8"/>`;
    }
    return `<path d="M80 205 q5 -6 10 0 M110 205 q5 -6 10 0" stroke="#5b4033" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <path d="M93 213 q7 7 14 0" stroke="#5b4033" stroke-width="2.4" fill="none" stroke-linecap="round"/>
        <ellipse cx="76" cy="213" rx="5" ry="3" fill="#f0a3a3" opacity=".6"/>
        <ellipse cx="124" cy="213" rx="5" ry="3" fill="#f0a3a3" opacity=".6"/>`;
}

export function dibujarPlanta(n = etapa(), h = humor()) {
    const c = COLORES[h];
    const inclinacion = h === "contenta" ? 0 : h === "sed" ? 7 : 12;
    const caidaHojas = h === "contenta" ? 0 : h === "sed" ? 22 : 38;
    const base = 176; // donde empieza el tallo (la tierra)

    let planta = "";
    if (n === 0) {
        // Semilla asomando en la tierra.
        planta = `<ellipse cx="100" cy="${base - 2}" rx="9" ry="6" fill="#9a7452"/>
            <path d="M100 ${base - 7} q2 -7 7 -8" stroke="${c.tallo}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    } else {
        const alturas = [0, 26, 44, 62, 78, 92, 104, 116, 128];
        const alto = alturas[n];
        const tope = base - alto;
        // Tallo con una curva suave.
        planta += `<path d="M100 ${base} C 96 ${base - alto * 0.4}, 104 ${base - alto * 0.7}, 100 ${tope}"
            stroke="${c.tallo}" stroke-width="${3 + n * 0.45}" fill="none" stroke-linecap="round"/>`;

        // Hojas en pares alternados.
        const cantidad = [0, 2, 2, 4, 4, 6, 6, 8, 8][n];
        const escala = 0.55 + n * 0.07;
        for (let i = 0; i < cantidad; i++) {
            const t = cantidad === 2 ? 0.92 : 0.25 + (0.65 * i) / (cantidad - 1);
            const y = base - alto * t;
            const lado = i % 2 === 0 ? 1 : -1;
            const ang = -28 + caidaHojas + (cantidad === 2 ? -10 : 0);
            const col = i % 4 < 2 ? c.hoja : c.hojaOscura;
            planta += hoja(100, y, ang, escala * (1 - t * 0.25), lado, col, c.hojaOscura);
        }

        // Botón y flores.
        if (n === 5) {
            planta += `<ellipse cx="100" cy="${tope - 6}" rx="7" ry="10" fill="#e98fa3"/>
                <path d="M93 ${tope} q7 -6 14 0" fill="${c.hoja}"/>`;
        }
        if (n >= 6) planta += flor(100, tope - 6, 8 + (n - 6) * 1.5);
        if (n >= 7) {
            planta += `<path d="M100 ${base - alto * 0.6} q -18 -8 -26 -26" stroke="${c.tallo}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
            planta += flor(74, base - alto * 0.6 - 28, 6, "#c9b6f2");
        }
        if (n >= 8) {
            planta += `<path d="M100 ${base - alto * 0.45} q 20 -6 28 -24" stroke="${c.tallo}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
            planta += flor(128, base - alto * 0.45 - 26, 6, "#9fd3f0");
        }
    }

    return `<svg viewBox="0 0 200 240" class="planta-svg" role="img" aria-label="Tu planta, etapa ${nombreEtapa(n)}">
        <ellipse cx="100" cy="234" rx="58" ry="6" fill="#000" opacity=".08"/>
        <g transform="rotate(${inclinacion} 100 ${base})">
            <g class="mecer">${planta}</g>
        </g>
        <path d="M62 182 L138 182 L130 232 Q100 238 70 232 Z" fill="#e0916b"/>
        <rect x="54" y="170" width="92" height="16" rx="7" fill="#eaa37f"/>
        <ellipse cx="100" cy="172" rx="40" ry="4" fill="#7a5a43"/>
        ${cara(h)}
    </svg>`;
}
