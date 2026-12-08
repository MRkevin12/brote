// programas.js — Programas de 7 días: una lección corta y una práctica al día.
//
// Sin castigo: si un día no entras, el programa te espera donde lo dejaste.
// Solo se abre una lección nueva por día (para que dé tiempo de practicarla),
// pero nunca se pierde lo avanzado. Las lecciones se pueden escuchar.
//
// Los contenidos son técnicas conocidas de terapia cognitivo-conductual,
// higiene del sueño y autocompasión, explicadas en palabras simples.

import { datos, guardar, hoy, cuidar, esc } from "./datos.js";
import { abrirCompleta, cerrarCompleta, aviso, animarRiego } from "./ui.js";
import { hayVoz, leer } from "./voz.js";
import * as sonido from "./sonido.js";

export const PROGRAMAS = [
    {
        id: "ansiedad", ico: "🌬️", nombre: "Calmar la ansiedad", desc: "Entender la ansiedad y tener herramientas para bajarla.",
        dias: [
            {
                t: "Qué es la ansiedad",
                l: "La ansiedad es la alarma de tu cuerpo. Sirve para protegerte de peligros, pero a veces suena aunque no haya un peligro real. El corazón acelerado, la respiración corta y la tensión son esa alarma funcionando. Es incómoda, pero no es peligrosa, y siempre baja sola con el tiempo.",
                p: "Cuando sientas ansiedad hoy, dite: «Esto es mi alarma. Es incómoda, pero va a pasar». Fíjate cuántos minutos tarda en bajar.",
                herr: null,
            },
            {
                t: "El freno está en tu respiración",
                l: "Cuando sueltas el aire despacio, el cuerpo activa su sistema de calma. Por eso la clave no es respirar hondo, sino exhalar más largo de lo que inhalas. Con un par de minutos alcanza para notar la diferencia.",
                p: "Haz una vez la respiración 4-4-6. Hazla aunque estés tranquilo: practicar en calma hace que funcione mejor cuando la necesites.",
                herr: "respirar",
            },
            {
                t: "Volver al presente",
                l: "La ansiedad casi siempre vive en el futuro: «¿y si pasa esto?». Los sentidos, en cambio, solo funcionan en el ahora. Cuando prestas atención a lo que ves, tocas y oyes, la mente vuelve al presente y la alarma pierde fuerza.",
                p: "Haz el ejercicio 5-4-3-2-1 en algún momento del día.",
                herr: "cinco",
            },
            {
                t: "Un pensamiento no es un hecho",
                l: "La mente ansiosa produce pensamientos como «todo va a salir mal». Parecen verdades, pero son solo ideas. Un truco es agregar delante: «Estoy notando el pensamiento de que…». Así lo miras desde afuera en lugar de quedarte atrapado adentro.",
                p: "Elige un pensamiento que se repita y suéltalo con la herramienta «Soltar un pensamiento».",
                herr: "soltar",
            },
            {
                t: "La hora de preocuparse",
                l: "Pelear contra una preocupación la hace más fuerte. Lo que sí ayuda es posponerla: darle una cita. Anotas la preocupación y le dices «te atiendo a las 6». Muchas veces, cuando llega la hora, ya no se siente tan urgente.",
                p: "Guarda una preocupación en el cajón y elige una hora del día para mirarla, solo 10 minutos.",
                herr: "cajon",
            },
            {
                t: "Afloja el cuerpo",
                l: "La mente y el cuerpo se hablan en las dos direcciones. Si el cuerpo está tenso, la mente cree que hay peligro. Tensar un músculo unos segundos y luego soltarlo le enseña al cuerpo cómo se siente la calma.",
                p: "Haz «Tensa y suelta» de pies a cabeza.",
                herr: "tensa",
            },
            {
                t: "Tu plan para los días difíciles",
                l: "Ya conoces varias herramientas. Ahora la idea es tenerlas a mano antes de necesitarlas. Piensa qué te sirvió más esta semana y en qué momento la usarías. La ansiedad no desaparece para siempre, pero tú ya sabes qué hacer cuando llega.",
                p: "Escribe en tu kit de crisis, en «Lo que me calma», las dos herramientas que más te sirvieron.",
                herr: "kit",
            },
        ],
    },
    {
        id: "dormir", ico: "🌙", nombre: "Dormir mejor", desc: "Pequeños cambios para descansar de verdad.",
        dias: [
            {
                t: "El reloj de tu cuerpo",
                l: "Tu cuerpo tiene un reloj interno que se guía por la luz y por los horarios. Cuando te acuestas y te levantas a horas muy distintas, el reloj se confunde. Lo que más lo ordena es levantarte a la misma hora todos los días, incluso el fin de semana.",
                p: "Elige una hora para levantarte esta semana y trata de mantenerla.",
                herr: null,
            },
            {
                t: "Luz de mañana, oscuridad de noche",
                l: "La luz del sol en la mañana le dice a tu cuerpo «es de día», y eso ayuda a que en la noche tenga sueño. Las pantallas brillantes de noche hacen lo contrario: le dicen al cerebro que todavía es de día.",
                p: "Hoy toma unos minutos de luz natural por la mañana, y deja el teléfono un rato antes de dormir.",
                herr: null,
            },
            {
                t: "La cama es para dormir",
                l: "Si pasas mucho tiempo en la cama despierto, preocupándote o con el teléfono, el cerebro aprende que la cama es un lugar para estar alerta. Si no te duermes en unos 20 minutos, es mejor levantarte, hacer algo tranquilo con poca luz y volver cuando tengas sueño.",
                p: "Esta noche, si no te duermes, prueba levantarte un rato en lugar de dar vueltas.",
                herr: null,
            },
            {
                t: "Cerrar el día",
                l: "Muchas veces no dormimos porque la mente sigue trabajando. Un ritual corto antes de dormir le avisa al cuerpo que el día terminó: bajar la luz, una ducha tibia, escribir lo pendiente para mañana, respirar despacio.",
                p: "Antes de dormir, vacía la mente escribiendo dos minutos.",
                herr: "vaciar",
            },
            {
                t: "Cafeína y cenas",
                l: "La cafeína puede seguir haciendo efecto muchas horas después de tomarla. El café, el té negro, el mate y algunas bebidas energéticas o gaseosas la tienen. Una cena muy pesada justo antes de acostarte también puede dificultar el sueño.",
                p: "Hoy evita la cafeína después del mediodía y fíjate si notas algún cambio.",
                herr: null,
            },
            {
                t: "Respirar para dormir",
                l: "Una exhalación larga activa el sistema de calma del cuerpo. La respiración 4-7-8 es una forma sencilla de hacerlo ya acostado: inhalas en 4, sostienes en 7 y sueltas el aire en 8. No tiene que salir perfecta.",
                p: "Haz la pausa 4-7-8 en la cama, antes de dormir.",
                herr: "pausa478",
            },
            {
                t: "Ser amable con tus noches",
                l: "Preocuparse por no dormir hace más difícil dormir. Una mala noche no arruina el día siguiente tanto como creemos. Lo que importa es lo que haces la mayoría de los días, no cada noche por separado.",
                p: "Elige qué cambio de esta semana quieres mantener. Si quieres, prueba un sonido de calma para dormir.",
                herr: "sonidos",
            },
        ],
    },
    {
        id: "amable", ico: "💜", nombre: "Ser amable contigo", desc: "Hablarte con el mismo cariño que a alguien que quieres.",
        dias: [
            {
                t: "La voz que te habla",
                l: "Todos tenemos una voz interna que comenta lo que hacemos. A veces es muy dura: «qué tonto», «nunca haces nada bien». Esa voz no dice la verdad; es una costumbre aprendida. Y las costumbres se pueden cambiar.",
                p: "Hoy, solo nota cuándo te hablas con dureza. No tienes que cambiarlo todavía, solo darte cuenta.",
                herr: null,
            },
            {
                t: "¿Qué le dirías a un amigo?",
                l: "Si un buen amigo te contara que se equivocó, probablemente no lo insultarías. Le dirías algo como «es normal, le pasa a cualquiera». Ser amable contigo es darte ese mismo trato.",
                p: "Revisa un pensamiento duro y escribe qué le dirías a un amigo que pensara eso.",
                herr: "pensar",
            },
            {
                t: "No eres el único",
                l: "Cuando sufrimos, sentimos que somos los únicos a los que les pasa. Pero equivocarse, sentirse solo o no poder con todo es parte de ser humano. Recordarlo no quita el dolor, pero quita la soledad.",
                p: "Cuando algo te salga mal hoy, dite: «Esto le pasa a mucha gente. No estoy solo en esto».",
                herr: null,
            },
            {
                t: "Un gesto de cuidado",
                l: "El cuerpo responde al contacto cálido, incluso al tuyo. Ponerte una mano en el pecho o darte un abrazo puede ayudar a calmarte. Puede parecer raro al principio; con la práctica se siente natural.",
                p: "Haz el abrazo de mariposa un minuto.",
                herr: "mariposa",
            },
            {
                t: "Lo que sí hiciste",
                l: "La mente tiende a fijarse en lo que falta y olvida lo que ya hiciste. Anotar pequeñas cosas buenas entrena a la atención a ver el cuadro completo, no solo los errores.",
                p: "Anota hoy algo que agradezcas, o algo que hiciste bien aunque sea pequeño.",
                herr: null,
            },
            {
                t: "Frases que sostienen",
                l: "En los momentos difíciles ayuda tener frases preparadas que te traten con cariño. No tienen que ser grandes promesas, solo cosas verdaderas: «Estoy haciendo lo que puedo», «Esto es difícil, y está bien que me cueste».",
                p: "Lee las frases para sostenerte y quédate con la que más te llegue.",
                herr: "frases",
            },
            {
                t: "Una carta para ti",
                l: "Ser amable contigo no significa no querer mejorar. Al revés: las personas que se tratan con cariño se levantan más rápido después de caer, porque no gastan energía castigándose.",
                p: "Escribe en tu diario una carta corta para ti, como si la escribiera alguien que te quiere mucho.",
                herr: "diario",
            },
        ],
    },
];

const programa = (id) => PROGRAMAS.find((p) => p.id === id);

// En qué día va el programa y si la lección de hoy ya está disponible.
function estado() {
    const p = datos().programa;
    if (!p || !programa(p.id)) return null;
    const prog = programa(p.id);
    const hechos = p.hechos || [];
    const n = hechos.length;
    const terminado = n >= prog.dias.length;
    const hechoHoy = hechos.includes(hoy());
    return { p, prog, n, terminado, hechoHoy, disponible: !terminado && !hechoHoy };
}

// Tarjeta chica para «Hoy».
export function tarjetaPrograma() {
    const e = estado();
    if (!e || e.terminado) return "";
    const dia = e.prog.dias[e.n];
    return `<button class="tarjeta programa-mini" data-accion="programa-leccion">
        <span class="programa-ico">${e.prog.ico}</span>
        <span><b>${esc(e.prog.nombre)} · día ${e.disponible ? e.n + 1 : e.n} de 7${e.disponible ? "" : " ✓"}</b>
        <small class="suave">${e.disponible ? esc(dia.t) : "Hecho por hoy. Mañana sigue 🌱"}</small></span>
    </button>`;
}

export function vistaProgramas() {
    const e = estado();
    const hechos = datos().programasTerminados || [];
    let actual = "";
    if (e) {
        const puntos = e.prog.dias.map((_, i) => `<span class="prog-punto ${i < e.n ? "hecho" : i === e.n && e.disponible ? "hoy" : ""}"></span>`).join("");
        actual = `
        <section class="tarjeta programa-actual">
            <h3>${e.prog.ico} ${esc(e.prog.nombre)}</h3>
            <div class="prog-puntos">${puntos}</div>
            ${e.terminado
                ? `<p>¡Terminaste los 7 días! 🌸 Puedes repasar las lecciones cuando quieras o empezar otro programa.</p>
                   <button class="btn suave-btn" data-accion="programa-repasar">Repasar lecciones</button>`
                : e.disponible
                    ? `<p class="suave">Día ${e.n + 1}: ${esc(e.prog.dias[e.n].t)}</p>
                       <button class="btn grande" data-accion="programa-leccion">Abrir la lección de hoy</button>`
                    : `<p class="suave">Ya hiciste la lección de hoy. La siguiente se abre mañana; si no entras, te espera aquí sin problema.</p>
                       <button class="btn suave-btn" data-accion="programa-repasar">Repasar lecciones</button>`}
            <button class="btn-texto" data-accion="programa-dejar">Dejar este programa</button>
        </section>`;
    }
    const lista = PROGRAMAS.filter((p) => !e || p.id !== e.p.id).map((p) => `
        <button class="tarjeta programa-op" data-accion="programa-empezar" data-id="${p.id}">
            <span class="programa-ico">${p.ico}</span>
            <span><b>${esc(p.nombre)}</b>${hechos.includes(p.id) ? " ✓" : ""}<small class="suave">${esc(p.desc)} · 7 días</small></span>
        </button>`).join("");
    return `
    ${actual}
    <section>
        <h3 class="grupo-tit">${e ? "Otros programas" : "Elige un programa"}</h3>
        <p class="suave pequeno">Una lección corta y una práctica al día. Si un día no puedes, no pasa nada: el programa te espera.</p>
        ${lista}
    </section>`;
}

export function programaEmpezar(id, refrescar, acc) {
    const e = estado();
    if (e && !e.terminado && e.n > 0 && !confirm(`Vas en el día ${e.n + 1} de «${e.prog.nombre}». ¿Cambiar de programa? Lo avanzado no se guarda.`)) return;
    datos().programa = { id, empezado: hoy(), hechos: [] };
    guardar();
    refrescar();
    programaLeccion(refrescar, acc);
}

export function programaDejar(refrescar) {
    if (!confirm("¿Dejar este programa? Puedes volver a empezarlo cuando quieras.")) return;
    datos().programa = null;
    guardar();
    refrescar();
}

// Abre una lección. Si es la de hoy, al terminar marca el día.
export function programaLeccion(refrescar, acc, indice = null) {
    const e = estado();
    if (!e) return;
    const repaso = indice !== null || !e.disponible;
    let i = indice ?? (e.disponible ? e.n : Math.max(0, e.n - 1));
    let lector = null;

    const caja = abrirCompleta(`<div class="leccion" id="lec"></div>`, {
        clase: "modo-calma modo-leer",
        alCerrar: () => { lector?.parar(); refrescar(); },
    });
    const $lec = caja.querySelector("#lec");

    const pintar = () => {
        const d = e.prog.dias[i];
        const navegar = repaso
            ? `<div class="fila-botones lec-nav">
                <button class="btn suave-btn" id="lec-ant" ${i === 0 ? "disabled" : ""}>◀</button>
                <span class="suave">Día ${i + 1} de 7</span>
                <button class="btn suave-btn" id="lec-sig" ${i >= Math.min(e.n, 7) - 1 ? "disabled" : ""}>▶</button>
               </div>`
            : `<p class="suave">${e.prog.ico} ${esc(e.prog.nombre)} · día ${i + 1} de 7</p>`;
        $lec.innerHTML = `
            ${navegar}
            <h2>${esc(d.t)}</h2>
            <p class="lec-texto" id="lec-texto">${esc(d.l)}</p>
            ${hayVoz() ? `<button class="btn suave-btn" id="lec-oir">🔊 Escuchar</button>` : ""}
            <div class="lec-practica">
                <b>Práctica de hoy</b>
                <p>${esc(d.p)}</p>
                ${d.herr ? `<button class="btn suave-btn" id="lec-herr">Hacerla ahora</button>` : ""}
            </div>
            ${repaso ? `<button class="btn grande" id="lec-cerrar">Cerrar</button>`
                : `<button class="btn grande" id="lec-hecho">Listo, la leí ✓</button>`}`;

        $lec.querySelector("#lec-oir")?.addEventListener("click", (ev) => {
            const b = ev.currentTarget;
            if (lector) {
                lector.parar();
                lector = null;
                b.textContent = "🔊 Escuchar";
                return;
            }
            b.textContent = "⏸ Parar";
            lector = leer(`${d.t}. ${d.l} Práctica de hoy: ${d.p}`, {
                alTerminar: () => { lector = null; b.textContent = "🔊 Escuchar"; },
            });
        });
        $lec.querySelector("#lec-ant")?.addEventListener("click", () => { lector?.parar(); lector = null; i--; pintar(); });
        $lec.querySelector("#lec-sig")?.addEventListener("click", () => { lector?.parar(); lector = null; i++; pintar(); });
        $lec.querySelector("#lec-cerrar")?.addEventListener("click", () => cerrarCompleta());
        $lec.querySelector("#lec-hecho")?.addEventListener("click", () => marcar());
        $lec.querySelector("#lec-herr")?.addEventListener("click", () => {
            if (!repaso) marcar(true);
            cerrarCompleta();
            setTimeout(() => acc?.herramienta(d.herr), 320);
        });
    };

    const marcar = (callado = false) => {
        const p = datos().programa;
        if (!p.hechos.includes(hoy())) p.hechos.push(hoy());
        const fin = p.hechos.length >= e.prog.dias.length;
        if (fin && !datos().programasTerminados.includes(p.id)) datos().programasTerminados.push(p.id);
        guardar();
        const pts = cuidar("programa");
        sonido.campana();
        if (callado) {
            animarRiego(pts);
            return;
        }
        cerrarCompleta();
        setTimeout(() => {
            animarRiego(pts);
            aviso(fin ? "¡Terminaste el programa! 🌸 Qué orgullo." : "Lección hecha 🌱 Mañana sigue la próxima.");
        }, 300);
    };
    pintar();
}

export function programaRepasar(refrescar, acc) {
    const e = estado();
    if (!e) return;
    programaLeccion(refrescar, acc, Math.max(0, Math.min(e.n, 7) - 1));
}
