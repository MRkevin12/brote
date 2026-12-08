// libro.js — «Superación»: un libro de historias reales de personas que
// salieron adelante frente a la adversidad. Se puede leer o escuchar.
//
// Reglas del contenido:
//   - Solo personas reales y hechos bien documentados en biografías públicas.
//   - Sin citas textuales inventadas: lo que dijeron se cuenta con otras palabras.
//   - La última página («Lo que nos deja») es una reflexión de Brote, no de la persona.
//
// Para agregar una historia: un objeto más en HISTORIAS (id, nombre, tema, color, ico, paginas, deja).

import { datos, guardar, cuidar, esc } from "./datos.js";
import { abrirCompleta, cerrarCompleta, animarRiego } from "./ui.js";
import { hayVoz, leer, partir } from "./voz.js";
import * as sonido from "./sonido.js";

export const HISTORIAS = [
    {
        id: "malala", nombre: "Malala Yousafzai", tema: "La voz que no pudieron callar", ico: "📚", color: "#7c3aed",
        lugar: "Pakistán · 1997",
        paginas: [
            "Malala nació en el valle de Swat, en Pakistán. Su padre dirigía una escuela, y ella creció amando aprender. Cuando tenía unos once años, los talibanes tomaron el control de su región y empezaron a prohibir que las niñas fueran a la escuela.",
            "Malala no se quedó callada. Con un nombre falso, escribió un diario para la BBC contando cómo era vivir con miedo y sin poder estudiar. Después empezó a hablar en público: decía que todas las niñas tenían derecho a la educación.",
            "En octubre de 2012, cuando tenía quince años, un hombre subió al autobús escolar en el que iba y le disparó en la cabeza. Sobrevivió de milagro. La llevaron a un hospital en Inglaterra, donde pasó meses recuperándose y aprendiendo a moverse otra vez.",
            "Lejos de rendirse, siguió adelante con más fuerza. Al cumplir dieciséis años habló ante las Naciones Unidas. En 2014 recibió el Premio Nobel de la Paz: con diecisiete años, fue la persona más joven en recibirlo. Más tarde se graduó en la Universidad de Oxford, y su fundación sigue ayudando a millones de niñas a estudiar.",
        ],
        deja: "El miedo no desapareció de la vida de Malala; aprendió a avanzar con él. A veces el valor no es no tener miedo, sino seguir haciendo lo que te importa mientras lo sientes.",
    },
    {
        id: "mandela", nombre: "Nelson Mandela", tema: "27 años sin perder la esperanza", ico: "🕊️", color: "#0891b2",
        lugar: "Sudáfrica · 1918",
        paginas: [
            "Nelson Mandela creció en Sudáfrica en tiempos del apartheid, un sistema que separaba a las personas por el color de su piel y les quitaba derechos a la mayoría negra. Estudió derecho y dedicó su vida a luchar contra esa injusticia.",
            "En 1962 fue arrestado, y en 1964 lo condenaron a cadena perpetua. Pasó dieciocho años en la prisión de la isla Robben, en una celda diminuta, haciendo trabajos forzados en una cantera de cal. El brillo de la piedra blanca le dañó los ojos para siempre.",
            "Aun así, no dejó que la prisión lo vaciara por dentro. Siguió estudiando, ayudaba a otros presos a aprender y mantuvo su disciplina día tras día. Pasaron veintisiete años en total hasta que, en febrero de 1990, salió libre.",
            "Al salir, en lugar de buscar venganza, trabajó por la reconciliación de su país. En 1993 recibió el Premio Nobel de la Paz, y en 1994 se convirtió en el primer presidente de Sudáfrica elegido en elecciones con voto para todos.",
        ],
        deja: "Mandela no controló cuántos años estuvo preso, pero sí cómo vivió esos años. Cuando algo no depende de ti, todavía puedes elegir qué haces con lo que sí depende de ti.",
    },
    {
        id: "keller", nombre: "Helen Keller", tema: "Una palabra que lo cambió todo", ico: "✋", color: "#d97706",
        lugar: "Estados Unidos · 1880",
        paginas: [
            "Helen Keller nació en Alabama. Cuando tenía apenas diecinueve meses, una enfermedad la dejó sorda y ciega. Creció sin poder ver ni oír, y sin una forma de comunicarse. Se sentía tan frustrada que a menudo estallaba en rabietas.",
            "Cuando Helen tenía casi siete años llegó a su casa una maestra, Anne Sullivan. Anne le deletreaba palabras con los dedos en la palma de la mano, pero al principio Helen no entendía que esos movimientos significaban algo.",
            "Un día, junto a una bomba de agua, Anne le puso una mano bajo el chorro frío y en la otra le deletreó «agua». De pronto Helen entendió: ¡todo tenía un nombre! Ese mismo día quiso aprender muchas palabras más. Se le abrió el mundo.",
            "Helen aprendió a leer en braille, a escribir y hasta a hablar. En 1904 se graduó de la universidad: fue la primera persona sordociega en conseguir un título universitario. Escribió libros, recorrió el mundo y dedicó su vida a defender los derechos de las personas con discapacidad.",
        ],
        deja: "Helen no lo logró sola: Anne fue clave. Pedir y aceptar ayuda no es debilidad. Muchas veces, el primer paso para salir adelante es dejar que alguien camine a tu lado.",
    },
    {
        id: "frida", nombre: "Frida Kahlo", tema: "Pintar desde la cama", ico: "🎨", color: "#db2777",
        lugar: "México · 1907",
        paginas: [
            "Frida Kahlo nació en Coyoacán, en Ciudad de México. A los seis años tuvo poliomielitis, que le dejó una pierna más delgada que la otra. Algunos niños se burlaban de ella, pero Frida era curiosa, inteligente y soñaba con estudiar medicina.",
            "A los dieciocho años, el autobús en el que viajaba chocó con un tranvía. Frida sufrió fracturas en la columna, la pelvis y una pierna. Pasó meses en cama, enyesada, sin saber si volvería a caminar.",
            "Para no aburrirse, empezó a pintar. Su madre le mandó hacer un caballete especial para usar acostada y le puso un espejo en el techo de la cama. Así, mirándose a sí misma, Frida pintó sus primeros autorretratos.",
            "El dolor la acompañó toda la vida, con muchas operaciones. Aun así se convirtió en una de las pintoras más importantes del mundo. En 1953, cuando se inauguró su primera exposición individual en México, los médicos le pidieron reposo, así que llegó en ambulancia y la llevaron a la galería en su propia cama.",
        ],
        deja: "Frida no esperó a estar bien para crear: convirtió lo que vivía en arte. No hace falta que el dolor se vaya para hacer algo con sentido; a veces se puede hacer algo con él.",
    },
    {
        id: "frankl", nombre: "Viktor Frankl", tema: "Encontrar un sentido", ico: "🕯️", color: "#475569",
        lugar: "Austria · 1905",
        paginas: [
            "Viktor Frankl era un médico psiquiatra de Viena que ayudaba a personas con depresión. En 1942, durante la Segunda Guerra Mundial, los nazis lo deportaron junto a su familia por ser judío.",
            "Pasó casi tres años en campos de concentración, entre ellos Auschwitz y Dachau. Allí perdió casi todo: su padre, su madre, su hermano y su esposa murieron en los campos. Le quitaron su nombre, su ropa y hasta el manuscrito del libro que estaba escribiendo.",
            "En medio de ese horror, Frankl notó algo: quienes tenían algo por lo que vivir, como reencontrar a alguien querido o terminar una obra, resistían con más fuerza. Él se aferró a la idea de volver a escribir su libro y a los recuerdos de su esposa.",
            "Fue liberado en 1945. Al año siguiente escribió, en pocos días, «El hombre en busca de sentido», que ha vendido millones de ejemplares en todo el mundo. Volvió a trabajar como médico, enseñó durante décadas y creó la logoterapia, una forma de terapia centrada en buscar el sentido de la vida.",
        ],
        deja: "Frankl enseñó que, incluso cuando no podemos cambiar lo que pasa, podemos buscar un para qué. Una razón, una persona o una tarea pendiente pueden sostenernos en los días más oscuros.",
    },
    {
        id: "hawking", nombre: "Stephen Hawking", tema: "Una mente sin límites", ico: "🌌", color: "#1d4ed8",
        lugar: "Inglaterra · 1942",
        paginas: [
            "Stephen Hawking estudiaba física en la Universidad de Cambridge cuando empezó a tropezar y a notar torpeza en sus manos. En 1963, con veintiún años, le diagnosticaron una enfermedad de las neuronas motoras, que poco a poco paraliza los músculos.",
            "Los médicos le dijeron que quizás le quedaban dos años de vida. Al principio cayó en una tristeza profunda. Pero la enfermedad avanzó más lento de lo esperado, y Stephen decidió seguir investigando mientras pudiera.",
            "Con los años perdió la capacidad de caminar y de mover casi todo el cuerpo. En 1985, tras una neumonía, perdió también la voz. Desde entonces habló con una computadora que convertía en voz las palabras que elegía con pequeños movimientos.",
            "Aun así se convirtió en uno de los científicos más famosos del mundo. Estudió los agujeros negros y el origen del universo, y su libro «Breve historia del tiempo» lo leyeron millones de personas. Vivió hasta los setenta y seis años, más de cincuenta años después de aquel diagnóstico.",
        ],
        deja: "Hawking no pudo elegir su enfermedad, pero sí dónde poner su atención. Cuando algo nos limita, todavía queda espacio para lo que sí podemos hacer, y ese espacio puede ser enorme.",
    },
    {
        id: "wilma", nombre: "Wilma Rudolph", tema: "De un aparato ortopédico al oro olímpico", ico: "🏃‍♀️", color: "#059669",
        lugar: "Estados Unidos · 1940",
        paginas: [
            "Wilma Rudolph nació antes de tiempo, en una familia humilde de Tennessee con muchísimos hermanos. De niña enfermó muchas veces, y a los cuatro años tuvo poliomielitis, que le debilitó la pierna izquierda. Los médicos dudaban de que pudiera volver a caminar con normalidad.",
            "Durante años usó un aparato ortopédico de metal en la pierna. Su madre la llevaba en autobús, una vez por semana, a un hospital que quedaba a unos ochenta kilómetros. En casa, su familia le masajeaba la pierna todos los días.",
            "Con paciencia y mucho esfuerzo, hacia los doce años Wilma pudo caminar sin el aparato. Empezó a jugar baloncesto y a correr, y descubrió que era rapidísima. Con dieciséis años ya ganó una medalla de bronce en los Juegos Olímpicos de 1956.",
            "En los Juegos Olímpicos de Roma, en 1960, ganó tres medallas de oro: en 100 metros, en 200 metros y en el relevo. Fue la primera mujer de Estados Unidos en ganar tres oros de atletismo en unos mismos Juegos. Después se dedicó a enseñar y a ayudar a jóvenes deportistas.",
        ],
        deja: "Wilma avanzó a fuerza de pasos pequeños repetidos durante años, con su familia al lado. Los grandes cambios casi nunca llegan de golpe: se construyen día a día, aunque cada día parezca poco.",
    },
    {
        id: "beethoven", nombre: "Ludwig van Beethoven", tema: "La música que no pudo oír", ico: "🎼", color: "#b45309",
        lugar: "Alemania · 1770",
        paginas: [
            "Beethoven fue uno de los compositores más grandes de la historia. Pero cuando tenía poco menos de treinta años, empezó a perder el oído. Para un músico era lo peor que podía imaginar.",
            "Se aisló de la gente por vergüenza y pasó por una desesperación muy profunda. En 1802 escribió una carta a sus hermanos, que nunca envió, contando cuánto sufría. Allí dijo que lo único que lo había sostenido era la música que todavía quería crear.",
            "Y siguió componiendo. A medida que su sordera avanzaba, escribía la música imaginándola por dentro. En sus últimos años ya casi no podía oír nada, y para conversar la gente le escribía en cuadernos.",
            "En 1824 se estrenó en Viena su Novena Sinfonía, con el famoso «Himno a la alegría». Cuentan los testigos que, al terminar, Beethoven no oía el aplauso, y una de las cantantes lo giró para que viera al público de pie celebrando. Hoy esa obra se escucha en todo el mundo.",
        ],
        deja: "En su peor momento, Beethoven se agarró a lo que todavía le importaba. Cuando todo pesa, buscar una sola cosa que valga la pena puede ser suficiente para dar el siguiente paso. Y si el peso es demasiado, contarlo a alguien también es un paso.",
    },
    {
        id: "biles", nombre: "Simone Biles", tema: "Cuidar la mente también es ganar", ico: "🤸‍♀️", color: "#e11d48",
        lugar: "Estados Unidos · 1997",
        paginas: [
            "Simone Biles tuvo una infancia difícil. Su madre luchaba contra las adicciones y no podía cuidarla, así que de pequeña pasó por hogares de acogida. Luego sus abuelos la adoptaron y le dieron un hogar estable.",
            "A los seis años descubrió la gimnasia y resultó ser un talento enorme. Con los años se convirtió en una de las mejores gimnastas de la historia, con saltos tan difíciles que algunos llevan su nombre.",
            "En los Juegos Olímpicos de Tokio, celebrados en 2021, todo el mundo esperaba que ganara todo. Pero en plena competencia sintió que su mente y su cuerpo no estaban conectados: en el aire perdía la noción de dónde estaba. Decidió retirarse de varias pruebas para proteger su salud. Muchos la criticaron; muchos más la apoyaron.",
            "Se tomó su tiempo, fue a terapia y habló abiertamente de salud mental. Tres años después, en los Juegos de París 2024, volvió y ganó tres medallas de oro y una de plata. Demostró que parar a tiempo también puede ser parte del camino.",
        ],
        deja: "Simone eligió cuidarse aunque el mundo esperara otra cosa. Pedir una pausa, decir «no puedo ahora» o buscar ayuda no es rendirse: a veces es justo lo que te permite volver.",
    },
    {
        id: "phelps", nombre: "Michael Phelps", tema: "El campeón que pidió ayuda", ico: "🏊‍♂️", color: "#0284c7",
        lugar: "Estados Unidos · 1985",
        paginas: [
            "De niño, a Michael Phelps le diagnosticaron trastorno por déficit de atención. Le costaba quedarse quieto, y algunos maestros dudaban de él. En la piscina, en cambio, encontró un lugar donde toda esa energía tenía sentido.",
            "Se convirtió en el deportista con más medallas olímpicas de la historia: veintiocho en total, veintitrés de ellas de oro. Desde afuera parecía tenerlo todo.",
            "Pero por dentro, después de cada competencia, caía en una depresión profunda. En 2014 llegó a su punto más bajo: pasó días encerrado en su cuarto, sin ganas de vivir. Entonces hizo lo más valiente de su carrera: pidió ayuda y entró a un centro de tratamiento.",
            "Allí aprendió a hablar de lo que sentía, algo que había evitado toda su vida. Desde entonces cuenta su historia en público y apoya proyectos de salud mental, para que otras personas sepan que no están solas y que pedir ayuda funciona.",
        ],
        deja: "Incluso alguien que parece invencible puede estar sufriendo por dentro. Hablar de lo que sientes no te hace menos fuerte. Si estás en un momento muy oscuro, busca a alguien hoy: una persona de confianza o una línea de ayuda.",
    },
];

const historia = (id) => HISTORIAS.find((h) => h.id === id);
const libro = () => datos().libro;

// ---------- La estantería ----------
export function vistaLibro() {
    const L = libro();
    const seguir = L.ultima && historia(L.ultima) && !L.leidas.includes(L.ultima) ? historia(L.ultima) : null;
    return `
    <header class="cab"><h1>Superación</h1>
        <p class="suave">Historias reales de personas que salieron adelante cuando todo parecía en contra.
        Léelas o escúchalas, a tu ritmo.</p></header>

    ${seguir ? `<button class="tarjeta libro-seguir" data-accion="libro-abrir" data-id="${seguir.id}" data-seguir="1">
        <span class="libro-seguir-ico">🔖</span>
        <span><b>Seguir leyendo</b><small class="suave">${esc(seguir.nombre)} · página ${L.pagina}</small></span>
    </button>` : ""}

    <section class="estante">
        ${HISTORIAS.map((h) => `
        <button class="libro-tapa ${L.leidas.includes(h.id) ? "leido" : ""}" style="--tapa:${h.color}"
            data-accion="libro-abrir" data-id="${h.id}" aria-label="${esc(h.nombre)}: ${esc(h.tema)}">
            <span class="tapa-lomo"></span>
            <span class="tapa-ico">${h.ico}</span>
            <b class="tapa-nombre">${esc(h.nombre)}</b>
            <small class="tapa-tema">${esc(h.tema)}</small>
            ${L.leidas.includes(h.id) ? `<span class="tapa-leido">✓ leído</span>` : ""}
        </button>`).join("")}
    </section>
    <p class="suave pequeno centro">Resumidas de biografías públicas, con palabras sencillas.
    La última página de cada historia es una reflexión de Brote.</p>`;
}

// ---------- El lector ----------
// Página 0 = portada; 1..n = la historia; n+1 = «Lo que nos deja».
export function abrirLibro(id, seguir = false, refrescar = null) {
    const h = historia(id);
    if (!h) return;
    const total = h.paginas.length + 2;
    let pag = seguir ? Math.min(libro().pagina || 0, total - 1) : 0;
    let lector = null;
    let escuchando = false;
    let terminado = false;

    const caja = abrirCompleta(`
        <div class="lector">
            <div class="libro-abierto" style="--tapa:${h.color}">
                <article class="pagina" id="lb-pag" aria-live="polite"></article>
            </div>
            <div class="lector-barra">
                <button class="btn suave-btn" id="lb-ant" aria-label="Página anterior">◀</button>
                ${hayVoz() ? `<button class="btn" id="lb-oir">🔊 Escuchar</button>` : ""}
                <button class="btn suave-btn" id="lb-sig" aria-label="Página siguiente">▶</button>
            </div>
        </div>`, {
        clase: "modo-libro",
        alCerrar: () => { lector?.parar(); refrescar?.(); },
    });
    const $pag = caja.querySelector("#lb-pag");
    const $ant = caja.querySelector("#lb-ant");
    const $sig = caja.querySelector("#lb-sig");
    const $oir = caja.querySelector("#lb-oir");

    // El texto de cada página: en frases, para resaltar la que se está leyendo.
    const textoDe = (p) => {
        if (p === 0) return `${h.nombre}. ${h.tema}.`;
        if (p <= h.paginas.length) return h.paginas[p - 1];
        return `Lo que nos deja. ${h.deja}`;
    };
    const frases = (t) => partir(t).map((f, i) => `<span class="frase" data-f="${i}">${esc(f)}</span>`).join(" ");

    const pintar = (dir = 0) => {
        let html;
        if (pag === 0) {
            html = `<div class="portada">
                <span class="portada-ico">${h.ico}</span>
                <h2>${esc(h.nombre)}</h2>
                <p class="portada-tema">${esc(h.tema)}</p>
                <small class="suave">${esc(h.lugar)}</small>
                <p class="portada-ayuda suave">Toca ▶ para pasar la página</p>
            </div>`;
        } else if (pag <= h.paginas.length) {
            html = `<p class="pagina-texto">${frases(textoDe(pag))}</p>`;
        } else {
            html = `<div class="pagina-final">
                <h3>Lo que nos deja</h3>
                <p class="pagina-texto">${frases(h.deja)}</p>
                <p class="suave pequeno">Reflexión de Brote, no una cita de ${esc(h.nombre)}.</p>
                <button class="btn grande" id="lb-fin">Cerrar el libro</button>
            </div>`;
        }
        $pag.innerHTML = `${pag > 0 && pag <= h.paginas.length ? `<small class="pagina-cab">${esc(h.nombre)}</small>` : ""}
            ${html}<small class="pagina-num">${pag > 0 ? `${pag} / ${total - 1}` : ""}</small>`;
        if (dir) {
            $pag.classList.remove("pasa-izq", "pasa-der");
            void $pag.offsetWidth;
            $pag.classList.add(dir > 0 ? "pasa-izq" : "pasa-der");
        }
        $ant.disabled = pag === 0;
        $sig.disabled = pag >= total - 1;
        $pag.querySelector("#lb-fin")?.addEventListener("click", () => cerrarCompleta());

        libro().ultima = h.id;
        libro().pagina = pag;
        guardar();
        if (pag === total - 1) terminar();
    };

    const terminar = () => {
        if (terminado) return;
        terminado = true;
        const L = libro();
        const nueva = !L.leidas.includes(h.id);
        if (nueva) L.leidas.push(h.id);
        guardar();
        const pts = cuidar("libro");
        if (nueva) sonido.campana();
        if (pts) setTimeout(() => animarRiego(pts), 400);
    };

    const ir = (d) => {
        const n = pag + d;
        if (n < 0 || n > total - 1) return;
        pag = n;
        sonido.toque();
        pintar(d);
        if (escuchando) leerPagina();
    };

    // Escuchar: lee la página resaltando la frase, y pasa sola a la siguiente.
    const leerPagina = () => {
        lector?.parar();
        lector = leer(textoDe(pag), {
            alFrase: (i) => {
                // En la portada y en la última página el texto leído tiene una frase de más al principio.
                const corr = pag === total - 1 ? i - 1 : i;
                $pag.querySelectorAll(".frase").forEach((s) => s.classList.toggle("leyendo", Number(s.dataset.f) === corr && pag !== 0));
            },
            alTerminar: () => {
                $pag.querySelectorAll(".frase.leyendo").forEach((s) => s.classList.remove("leyendo"));
                if (!escuchando) return;
                if (pag < total - 1) ir(1);
                else pararEscucha();
            },
        });
    };
    const pararEscucha = () => {
        escuchando = false;
        lector?.parar();
        lector = null;
        $pag.querySelectorAll(".frase.leyendo").forEach((s) => s.classList.remove("leyendo"));
        if ($oir) $oir.textContent = "🔊 Escuchar";
    };

    $ant.addEventListener("click", () => ir(-1));
    $sig.addEventListener("click", () => ir(1));
    $oir?.addEventListener("click", () => {
        if (escuchando) {
            pararEscucha();
            return;
        }
        escuchando = true;
        $oir.textContent = "⏸ Pausa";
        leerPagina();
    });

    // Deslizar con el dedo para pasar la página.
    let x0 = null;
    $pag.addEventListener("pointerdown", (e) => { x0 = e.clientX; });
    $pag.addEventListener("pointerup", (e) => {
        if (x0 === null) return;
        const dx = e.clientX - x0;
        x0 = null;
        if (Math.abs(dx) > 50) ir(dx < 0 ? 1 : -1);
    });

    pintar();
}
