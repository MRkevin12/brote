// patrones.js — Lo que tus registros dicen de ti, calculado aquí mismo.
//
// Todo se calcula en el teléfono con lo que guardaste en el check-in
// (ánimo, energía, sueño, emociones, hábitos). Nada se envía a ningún lado.
// También arma el «resumen para tu terapeuta»: un texto que TÚ decides si copias
// o compartes.

import { datos, hoy, sumarDias, esc } from "./datos.js";
import { abrirHoja, aviso } from "./ui.js";
import { lasQueMasAyudan } from "./sos.js";

const NOMBRE_ANIMO = ["", "muy mal", "mal", "regular", "bien", "muy bien"];
const CARA = ["", "😣", "😕", "😐", "🙂", "😄"];
const MINIMO = 5; // con menos días que esto, los patrones serían puro azar

// Los días con ánimo registrado entre dos fechas (incluidas), ordenados.
function diasConAnimo(desde, hasta) {
    return Object.entries(datos().registro)
        .filter(([f, r]) => r.animo && f >= desde && f <= hasta)
        .sort(([a], [b]) => (a < b ? -1 : 1))
        .map(([fecha, r]) => ({ fecha, ...r }));
}

const promedio = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const uno = (n) => n.toFixed(1).replace(".", ",");

// Ánimo promedio agrupado por un campo (sueño, energía…).
function porGrupo(dias, campo, valores) {
    return valores
        .map(([v, nombre]) => {
            const ds = dias.filter((d) => d[campo] === v);
            return { v, nombre, n: ds.length, prom: promedio(ds.map((d) => d.animo)) };
        })
        .filter((g) => g.n >= 2);
}

// Frases de hallazgo. Cada una solo aparece si hay datos suficientes y la diferencia se nota.
function hallazgos(dias) {
    const h = [];
    const general = promedio(dias.map((d) => d.animo));

    const sueno = porGrupo(dias, "sueno", [["bien", "dormiste bien"], ["regular", "dormiste regular"], ["mal", "dormiste mal"]]);
    if (sueno.length >= 2) {
        const mejor = sueno.reduce((a, b) => (b.prom > a.prom ? b : a));
        const peor = sueno.reduce((a, b) => (b.prom < a.prom ? b : a));
        if (mejor.prom - peor.prom >= 0.5) {
            h.push({ ico: "😴", t: `Los días que ${mejor.nombre}, tu ánimo fue ${uno(mejor.prom)} de 5; cuando ${peor.nombre}, ${uno(peor.prom)}.` +
                (mejor.v === "bien" ? " Dormir parece ayudarte mucho." : "") });
        }
    }

    const energia = porGrupo(dias, "energia", [["alta", "tu energía era alta"], ["media", "tu energía era media"], ["baja", "tu energía era baja"]]);
    if (energia.length >= 2) {
        const mejor = energia.reduce((a, b) => (b.prom > a.prom ? b : a));
        const peor = energia.reduce((a, b) => (b.prom < a.prom ? b : a));
        if (mejor.prom - peor.prom >= 0.5) {
            h.push({ ico: "⚡", t: `Cuando ${mejor.nombre}, tu ánimo promedio fue ${uno(mejor.prom)}; cuando ${peor.nombre}, ${uno(peor.prom)}.` });
        }
    }

    // Emociones: la más frecuente, y la que más baja el ánimo.
    const conteo = {};
    for (const d of dias) for (const e of d.emociones || []) {
        if (!conteo[e]) conteo[e] = [];
        conteo[e].push(d.animo);
    }
    const emos = Object.entries(conteo).map(([e, xs]) => ({ e, n: xs.length, prom: promedio(xs) }));
    if (emos.length) {
        const frecuente = emos.reduce((a, b) => (b.n > a.n ? b : a));
        h.push({ ico: "💭", t: `La emoción que más marcaste fue «${frecuente.e}» (${frecuente.n} ${frecuente.n === 1 ? "día" : "días"}).` });
        const pesada = emos.filter((x) => x.n >= 2).sort((a, b) => a.prom - b.prom)[0];
        if (pesada && general - pesada.prom >= 0.6) {
            h.push({ ico: "🌧️", t: `Los días con «${pesada.e}» tu ánimo bajó a ${uno(pesada.prom)} (tu promedio es ${uno(general)}). Es una buena pista de qué cuidar.` });
        }
    }

    // Hábitos: con cuál te sentiste mejor.
    const habs = datos().habitos.map((hab) => {
        const con = dias.filter((d) => (d.habitos || []).includes(hab.id));
        const sin = dias.filter((d) => !(d.habitos || []).includes(hab.id));
        return { hab, n: con.length, dif: con.length >= 2 && sin.length >= 2 ? promedio(con.map((d) => d.animo)) - promedio(sin.map((d) => d.animo)) : 0 };
    }).filter((x) => x.dif >= 0.5).sort((a, b) => b.dif - a.dif);
    if (habs[0]) {
        h.push({ ico: habs[0].hab.icono, t: `Los días que marcaste «${habs[0].hab.nombre}», tu ánimo fue ${uno(habs[0].dif)} puntos más alto.` });
    }

    // Día de la semana (necesita más datos para no inventar).
    if (dias.length >= 14) {
        const nombres = ["domingos", "lunes", "martes", "miércoles", "jueves", "viernes", "sábados"];
        const porDia = nombres.map((nombre, i) => {
            const xs = dias.filter((d) => new Date(d.fecha + "T12:00:00").getDay() === i).map((d) => d.animo);
            return { nombre, n: xs.length, prom: promedio(xs) };
        }).filter((x) => x.n >= 2);
        if (porDia.length >= 3) {
            const mejor = porDia.reduce((a, b) => (b.prom > a.prom ? b : a));
            const peor = porDia.reduce((a, b) => (b.prom < a.prom ? b : a));
            if (mejor.prom - peor.prom >= 0.7) {
                h.push({ ico: "📅", t: `Tus ${mejor.nombre} suelen ser mejores (${uno(mejor.prom)}) y los ${peor.nombre} más pesados (${uno(peor.prom)}).` });
            }
        }
    }
    return h;
}

// Línea de los últimos 30 días: un punto por día con check-in.
function grafico(desde, dias) {
    const ancho = 300, alto = 110, pad = 12;
    const x = (f) => pad + ((ancho - pad * 2) * (new Date(f + "T12:00:00") - new Date(desde + "T12:00:00"))) / (29 * 86400000);
    const y = (a) => alto - pad - ((alto - pad * 2) * (a - 1)) / 4;
    const lineas = [1, 2, 3, 4, 5].map((a) => `<line x1="${pad}" x2="${ancho - pad}" y1="${y(a)}" y2="${y(a)}" class="pt-guia"/>`).join("");
    const camino = dias.map((d, i) => `${i ? "L" : "M"}${x(d.fecha).toFixed(1)},${y(d.animo).toFixed(1)}`).join(" ");
    const puntos = dias.map((d) => `<circle cx="${x(d.fecha).toFixed(1)}" cy="${y(d.animo).toFixed(1)}" r="4" class="pun-svg n${d.animo}"/>`).join("");
    return `<svg class="pt-grafico" viewBox="0 0 ${ancho} ${alto}" role="img" aria-label="Tu ánimo en los últimos 30 días">
        ${lineas}<path d="${camino}" class="pt-linea"/>${puntos}</svg>
        <div class="pt-ejes suave pequeno"><span>hace 30 días</span><span>hoy</span></div>`;
}

// ---------- Vista ----------
export function vistaPatrones() {
    const desde = sumarDias(hoy(), -29);
    const mes = diasConAnimo(desde, hoy());
    const todos = diasConAnimo("0000-00-00", hoy());
    const ayudan = lasQueMasAyudan(3);

    const bloqueAyuda = ayudan.length
        ? `<section class="tarjeta">
            <h3>Lo que más te ayuda</h3>
            <p class="suave pequeno">Según lo que contestaste después de usar las herramientas.</p>
            <ul class="lista">${ayudan.map((a) => `<li>🌟 ${esc(a.nombre)} <span class="suave">· te sentiste mejor ${a.mejor} ${a.mejor === 1 ? "vez" : "veces"}</span></li>`).join("")}</ul>
        </section>`
        : "";

    if (todos.length < MINIMO) {
        return `
        <section class="tarjeta">
            <h3>Tus patrones</h3>
            <p class="suave">Cuando tengas ${MINIMO} días con check-in, aquí verás qué cosas se relacionan con cómo te sientes
            (sueño, energía, emociones, hábitos). Llevas ${todos.length}.</p>
            <div class="barra"><div style="width:${Math.round((todos.length / MINIMO) * 100)}%"></div></div>
            <p class="suave pequeno">Todo se calcula en tu teléfono. Nadie más lo ve.</p>
        </section>
        ${bloqueAyuda}
        <button class="btn suave-btn grande" data-accion="resumen">📄 Resumen para mi terapeuta</button>`;
    }

    const prom = promedio(mes.map((d) => d.animo));
    const lista = hallazgos(todos);
    return `
    <section class="tarjeta">
        <h3>Tu ánimo, últimos 30 días</h3>
        ${mes.length ? grafico(desde, mes) : `<p class="suave">No hay check-ins este mes.</p>`}
        ${prom ? `<p class="suave">Promedio: ${CARA[Math.round(prom)]} ${uno(prom)} de 5 · ${mes.length} ${mes.length === 1 ? "día" : "días"} registrados</p>` : ""}
    </section>

    <section class="tarjeta">
        <h3>Lo que noto en tus registros</h3>
        ${lista.length
            ? `<ul class="pt-lista">${lista.map((x) => `<li><span>${x.ico}</span><p>${esc(x.t)}</p></li>`).join("")}</ul>`
            : `<p class="suave">Todavía no se ve un patrón claro. Con más días aparecerán.</p>`}
        <p class="suave pequeno">Son pistas, no diagnósticos: que dos cosas pasen juntas no significa que una cause la otra.
        Todo se calcula en tu teléfono.</p>
    </section>
    ${bloqueAyuda}
    <button class="btn suave-btn grande" data-accion="resumen">📄 Resumen para mi terapeuta</button>`;
}

// ---------- Resumen para el terapeuta ----------
function textoResumen(diasAtras, incluirNotas) {
    const hasta = hoy();
    const desde = sumarDias(hasta, -(diasAtras - 1));
    const d = diasConAnimo(desde, hasta);
    const fechaLarga = (f) => new Date(f + "T12:00:00").toLocaleDateString("es", { day: "numeric", month: "long" });
    const l = [];
    l.push(`Resumen de Brote · ${fechaLarga(desde)} al ${fechaLarga(hasta)}`);
    l.push("");
    if (!d.length) {
        l.push("No hay check-ins en este periodo.");
    } else {
        const prom = promedio(d.map((x) => x.animo));
        l.push(`Días con registro: ${d.length} de ${diasAtras}`);
        l.push(`Ánimo promedio: ${uno(prom)} de 5 (${NOMBRE_ANIMO[Math.round(prom)]})`);
        const dist = [5, 4, 3, 2, 1].map((n) => `${NOMBRE_ANIMO[n]}: ${d.filter((x) => x.animo === n).length}`).join(" · ");
        l.push(`Cómo se repartió: ${dist}`);
        const cuenta = (campo, vals) => vals.map((v) => `${v}: ${d.filter((x) => x[campo] === v).length}`).join(" · ");
        if (d.some((x) => x.sueno)) l.push(`Sueño — ${cuenta("sueno", ["bien", "regular", "mal"])}`);
        if (d.some((x) => x.energia)) l.push(`Energía — ${cuenta("energia", ["alta", "media", "baja"])}`);
        const emos = {};
        for (const x of d) for (const e of x.emociones || []) emos[e] = (emos[e] || 0) + 1;
        const top = Object.entries(emos).sort((a, b) => b[1] - a[1]).slice(0, 5);
        if (top.length) l.push(`Emociones más frecuentes: ${top.map(([e, n]) => `${e} (${n})`).join(", ")}`);
        const peor = d.reduce((a, b) => (b.animo < a.animo ? b : a));
        const mejor = d.reduce((a, b) => (b.animo > a.animo ? b : a));
        l.push(`Día más difícil: ${fechaLarga(peor.fecha)} · Día mejor: ${fechaLarga(mejor.fecha)}`);
        const h = hallazgos(d);
        if (h.length) {
            l.push("");
            l.push("Lo que se nota en los registros:");
            for (const x of h) l.push(`- ${x.t}`);
        }
    }

    const ayuda = (datos().ayuda || []).filter((a) => a.fecha >= desde);
    if (ayuda.length) {
        l.push("");
        l.push(`Herramientas de calma usadas y evaluadas: ${ayuda.length}`);
        const ayudan = lasQueMasAyudan(3);
        if (ayudan.length) l.push(`Las que más ayudaron: ${ayudan.map((a) => a.nombre).join(", ")}`);
    }
    const pens = datos().pensamientos.filter((p) => p.fecha >= desde);
    if (pens.length) l.push(`Pensamientos revisados: ${pens.length}`);

    if (incluirNotas) {
        const notas = d.filter((x) => x.nota);
        const diario = (datos().diario || []).filter((e) => e.fecha >= desde);
        if (notas.length || diario.length) {
            l.push("");
            l.push("Notas:");
            for (const x of notas) l.push(`- ${fechaLarga(x.fecha)}: ${x.nota}`);
            for (const e of diario) l.push(`- ${fechaLarga(e.fecha)} (diario): ${e.texto}`);
        }
    }
    l.push("");
    l.push("Registrado por mí en la app Brote. No es un diagnóstico.");
    return l.join("\n");
}

export function abrirResumen() {
    let dias = 7;
    let notas = false;
    const caja = abrirHoja(`
        <h2>Resumen para tu terapeuta</h2>
        <p class="suave">Un texto con lo que registraste, para llevarlo a consulta. No se envía solo:
        tú decides si lo copias o lo compartes, y con quién.</p>
        <div class="chips ancho">
            <button class="chip sel" data-dias="7">Última semana</button>
            <button class="chip" data-dias="30">Último mes</button>
        </div>
        <label class="fila">Incluir mis notas y el diario
            <input type="checkbox" id="res-notas">
        </label>
        <textarea id="res-texto" class="res-texto" readonly></textarea>
        <div class="fila-botones">
            <button class="btn" id="res-copiar">Copiar</button>
            ${navigator.share ? `<button class="btn suave-btn" id="res-compartir">Compartir…</button>` : ""}
        </div>`);
    const $t = caja.querySelector("#res-texto");
    const pintar = () => { $t.value = textoResumen(dias, notas); };
    pintar();

    caja.addEventListener("click", (e) => {
        const b = e.target.closest("[data-dias]");
        if (!b) return;
        dias = Number(b.dataset.dias);
        caja.querySelectorAll("[data-dias]").forEach((x) => x.classList.toggle("sel", x === b));
        pintar();
    });
    caja.querySelector("#res-notas").addEventListener("change", (e) => {
        notas = e.target.checked;
        pintar();
    });
    caja.querySelector("#res-copiar").addEventListener("click", async () => {
        try {
            await navigator.clipboard.writeText($t.value);
            aviso("Copiado. Pégalo donde quieras 📋");
        } catch {
            $t.select();
            aviso("Selecciona el texto y cópialo");
        }
    });
    caja.querySelector("#res-compartir")?.addEventListener("click", () => {
        navigator.share({ title: "Mi resumen de Brote", text: $t.value }).catch(() => {});
    });
}
