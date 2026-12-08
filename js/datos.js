// datos.js — Guarda y lee todo en el teléfono (localStorage).
//
// Toda la app vive en UN objeto JSON guardado bajo la clave "brote".
// No hay servidor ni cuentas: los datos nunca salen del teléfono
// (salvo que tú exportes una copia de seguridad).

const CLAVE = "brote";

// ---------- Fechas ----------
// Usamos fechas como texto "AAAA-MM-DD" (ej: "2026-12-07"). Son fáciles de
// guardar, comparar y usar como clave de un objeto.

export function fechaISO(d) {
    const a = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const dia = String(d.getDate()).padStart(2, "0");
    return `${a}-${m}-${dia}`;
}

export function hoy() {
    return fechaISO(new Date());
}

// Cuántos días hay de la fecha A a la fecha B (B - A).
// Usamos las 12:00 para que el cambio de horario no mueva el día.
export function diasEntre(isoA, isoB) {
    const a = new Date(isoA + "T12:00:00");
    const b = new Date(isoB + "T12:00:00");
    return Math.round((b - a) / 86400000);
}

export function sumarDias(iso, n) {
    const d = new Date(iso + "T12:00:00");
    d.setDate(d.getDate() + n);
    return fechaISO(d);
}

// ---------- Estado inicial ----------
// Los hábitos con que empieza la app. Son "suaves": no hay rachas que romper.
const HABITOS_INICIALES = [
    { id: "agua", nombre: "Tomar agua", icono: "💧" },
    { id: "caminar", nombre: "Salir a caminar", icono: "🚶" },
    { id: "dormir", nombre: "Dormir bien", icono: "😴" },
    { id: "hablar", nombre: "Hablar con alguien", icono: "💬" },
    { id: "aire", nombre: "Tomar aire o sol", icono: "🌤️" },
    { id: "pantalla", nombre: "Un rato sin pantallas", icono: "📵" },
];

function estadoInicial() {
    return {
        version: 1,
        iniciado: false,        // ¿ya pasó la bienvenida?
        nombrePlanta: "Brote",
        pais: "",               // para las líneas de ayuda del kit de crisis
        sonido: true,
        creado: hoy(),
        agua: 0,                // puntos de cuidado: hacen crecer la planta (nunca bajan)
        ultimoCuidado: null,    // última fecha en que hiciste algo por ti
        // Un registro por día. Ej: registro["2026-12-07"] = { animo: 4, ... }
        registro: {},
        habitos: HABITOS_INICIALES.map((h) => ({ ...h })),
        pensamientos: [],       // los pensamientos que ya trabajaste
        diario: [],             // { id, fecha, hora, animo, texto }
        ayuda: [],              // { fecha, herr, emocion, resultado: "mejor"|"igual"|"peor" } — Teo aprende de esto
        programa: null,         // { id, empezado, hechos: [fechas] } — el programa de 7 días en curso
        programasTerminados: [], // ids
        libro: { leidas: [], ultima: null, pagina: 0 }, // sección Superación
        kit: {                  // kit de crisis: lo llenas tú
            razones: [],
            personas: [],       // { nombre, tel }
            calma: [],
        },
    };
}

// ---------- Cargar y guardar ----------
let estado = cargar();

function cargar() {
    try {
        const texto = localStorage.getItem(CLAVE);
        if (!texto) return estadoInicial();
        // Mezclamos con el estado inicial: si en una versión nueva agregamos
        // un campo, las partidas viejas lo reciben con su valor por defecto.
        const guardado = JSON.parse(texto);
        const base = estadoInicial();
        return {
            ...base, ...guardado,
            kit: { ...base.kit, ...(guardado.kit || {}) },
            libro: { ...base.libro, ...(guardado.libro || {}) },
        };
    } catch (e) {
        console.error("No se pudo leer lo guardado", e);
        return estadoInicial();
    }
}

export function guardar() {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
}

// Para leer el estado desde otros archivos: `import { datos } from "./datos.js"`
// y luego `datos().agua`. Es una función para que siempre devuelva el actual.
export function datos() {
    return estado;
}

// El registro de un día. Si no existe, lo crea vacío.
export function dia(fecha = hoy()) {
    if (!estado.registro[fecha]) {
        estado.registro[fecha] = {
            animo: null,        // 1 (muy mal) a 5 (muy bien)
            energia: null,      // "baja" | "media" | "alta"
            sueno: null,        // "mal" | "regular" | "bien"
            emociones: [],
            nota: "",
            gratitud: [],
            habitos: [],        // ids de los hábitos hechos ese día
            calma: 0,           // cuántas actividades de calma hiciste
            acciones: [],       // lista de cuidados (para el límite diario)
        };
    }
    return estado.registro[fecha];
}

// ¿Ese día tiene algo registrado? (sin crearlo)
export function diaSiExiste(fecha) {
    return estado.registro[fecha] || null;
}

// ---------- Cuidar la planta ----------
// Cada cosa que haces por ti le da agua a la planta. Para que tenga sentido
// (y no se "farmee"), cada tipo de cuidado tiene un máximo por día.
const LIMITE_DIARIO = {
    checkin: 1,
    gratitud: 3,
    habito: 6,
    calma: 4,
    pensamiento: 2,
    kit: 1,
    diario: 1,
    programa: 1,
    libro: 2,
};
const PUNTOS = {
    diario: 2,
    programa: 3,
    libro: 1,
    checkin: 2,
    gratitud: 1,
    habito: 1,
    calma: 2,
    pensamiento: 3,
    kit: 1,
};

// Devuelve cuánta agua sumó (0 si ya llegaste al límite de hoy).
export function cuidar(tipo) {
    const d = dia();
    const hechasHoy = d.acciones.filter((a) => a === tipo).length;
    estado.ultimoCuidado = hoy();
    if (hechasHoy >= (LIMITE_DIARIO[tipo] ?? 1)) {
        guardar();
        return 0;
    }
    d.acciones.push(tipo);
    const puntos = PUNTOS[tipo] ?? 1;
    estado.agua += puntos;
    guardar();
    return puntos;
}

// ---------- Copia de seguridad ----------
export function exportarTexto() {
    return JSON.stringify(estado, null, 2);
}

export function importarTexto(texto) {
    const nuevo = JSON.parse(texto); // si el archivo está mal, esto lanza un error
    if (typeof nuevo !== "object" || !nuevo.registro) {
        throw new Error("El archivo no parece una copia de Brote");
    }
    localStorage.setItem(CLAVE, JSON.stringify(nuevo));
    estado = cargar();
}

export function borrarTodo() {
    localStorage.removeItem(CLAVE);
    estado = estadoInicial();
}

// Un id corto y único para hábitos, pensamientos, etc.
export function nuevoId() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// Escapa texto del usuario antes de meterlo en HTML (evita que "<b>" se
// interprete como etiqueta). ¡Úsalo siempre con texto que escribió alguien!
export function esc(texto) {
    return String(texto ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}
