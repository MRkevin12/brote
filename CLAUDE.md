# Brote — notas del proyecto

PWA de salud mental en español, hecha con HTML, CSS y JS puro (módulos ES, sin framework ni servidor).
Una planta crece cuando la persona se cuida. Incluye herramientas para usar en el momento de ansiedad o de pensamientos intrusivos.
Inspirada en Vida RPG (`../agenda`): mismo tema visual y misma forma de actualizarse.

- Publicada en: https://mrkevin12.github.io/brote/
- Repo (público): https://github.com/MRkevin12/brote — rama `main`, cuenta MRkevin12.
- Versión actual: **13** (`brote-v13`).

## Reglas que no se rompen

- **No tocar Vida RPG** (`../agenda`): ni su código, ni su Worker, ni su clave de localStorage. Aquí solo se copió el estilo.
- **Repo público:** nada privado dentro (datos personales, correos, claves). Los datos de la persona viven solo en su teléfono.
- **Salud mental primero:** sin rachas que se rompen, sin culpa. La planta nunca muere ni se encoge; si pasan días, solo se pone con sed o dormida y recibe con cariño. Los puntos de cuidado tienen tope diario (`LIMITE_DIARIO` en `datos.js`).
- Lo que se escribe en las herramientas de soltar (`soltar`, `romper`, `vaciar`) **no se guarda**. Lo único que se guarda a propósito es el cajón de preocupaciones, el check-in, los pensamientos revisados, el diario, las respuestas de «¿te ayudó?» (`ayuda`), el avance de programas y del libro, y el kit.
- El resumen para el terapeuta **nunca se envía solo**: la persona lo copia o lo comparte si quiere.
- Todo texto del usuario se pinta con `textContent` o `esc()`; nunca se mete crudo en `innerHTML`.
- Antes de publicar algo nuevo hacia afuera, avisar. Subir versiones de Brote a su propio repo ya está acordado.

## Estructura

```
index.html            esqueleto: #app, botón #sos (🆘 Ahora), nav #tabs
manifest.json         nombre, iconos, colores oscuros (#0b0816)
sw.js                 service worker: caché versionada brote-vN, funciona sin internet
css/estilos.css       todo el aspecto (tema oscuro morado de Vida RPG, fuente DotGothic16)
js/app.js             pestañas: Hoy, Calma, Crecer (programas/diario/patrones/pensar), Superación, Kit, Ajustes
                      + check-in + respirar + 5-4-3-2-1
js/datos.js           localStorage (clave "brote"), cuidar(), exportar/importar, esc(), nuevoId()
js/jardin.js          etapas de la planta y su dibujo en SVG; momento() del día cambia el cielo
                      (amanecer, día, atardecer, noche), suelo con pasto, rocío por la mañana
js/ui.js              acciones data-accion, hoja inferior, pantalla completa, aviso, riego
js/sonido.js          Web Audio sintetizado: tonos, pop, crack; exporta audio() y bufferRuido() (blanco, rosa, marrón)
js/ambientes.js       sonidos de calma: 9 recetas sintetizadas, mezcla de 2, volumen, temporizador,
                      pantalla oscura para dormir, escenas animadas
js/sos.js             menú «Ahora», catálogo GRUPOS, abrirHerramienta(), elige por mí,
                      soltar / burbujas que suben / tareas; «¿te ayudó?», favorita(), lasQueMasAyudan()
js/guia.js            Teo, la guía: guion, avatar SVG, mensajes de ánimo, recuerda lo que ayudó
js/voz.js             speechSynthesis: elegirVoz, hablarFrase, leer(texto, {alFrase}) frase por frase
js/patrones.js        patrones de ánimo (calculados en el teléfono) y resumen para el terapeuta
js/diario.js          diario libre con fecha y ánimo
js/programas.js       PROGRAMAS de 7 días (ansiedad, dormir, ser amable contigo); lecciones con voz
js/libro.js           «Superación»: HISTORIAS reales en forma de libro, para leer o escuchar
js/herramientas.js    respiracion() genérica, suspiro, plástico, romper, luz, tensa, mariposa
js/herramientas-mas.js  cajón, vaciar, frases, sacudir, mandala, pausa478
js/actualizacion.js   aviso «Actualizar» (compara caché brote-vN con VERSION_APP)
js/version.js         VERSION_APP
```

Patrones útiles:
- Botones con `data-accion="nombre"`; se registran con `registrarAcciones({...})` en `ui.js`/`app.js`.
- Una herramienta nueva = una función `(acc) => {...}` que abre `abrirCompleta(...)`, y se agrega al arreglo `GRUPOS` y al `mapa` de `abrirHerramienta()` en `sos.js`. Aparece sola en 🆘 Ahora y en la pestaña Calma. Cada una termina con `cuidar("calma")`.
- `acc` trae `{ respirar, cinco, kit, refrescar, guia, herramienta(id, emocion) }` desde `app.js` (evita importar `app.js` en círculo).
  `acc.herramienta` también acepta `"pensar"` y `"diario"` (los usan los programas).
- `despuesDeCerrar(fn)` en `ui.js`: corre `fn` una vez cuando se cierra la pantalla completa actual
  (así se pregunta «¿te ayudó?» al salir de una herramienta usada 20 s o más).
- Campos nuevos en `datos.js` se agregan en `estadoInicial()`; si son objetos, mezclarlos también en `cargar()` (como `kit` y `libro`).

## Cómo correrlo

- Local: `python -m http.server 8080` dentro de esta carpeta, abrir http://localhost:8080/ (los módulos ES no funcionan con `file://`).
- Teléfono en la misma Wi-Fi: http://IP-del-PC:8080 (no verificado).
- Instalar en el teléfono: abrir la URL de Pages en el navegador → Compartir → Agregar a la pantalla de inicio.

## Cada vez que se publique un cambio

1. Subir `VERSION_APP` en `js/version.js` **y** `VERSION` en `sw.js` (deben coincidir: 6 → `"brote-v6"`).
2. Si se agregó un archivo, sumarlo a `ARCHIVOS` en `sw.js`.
3. `node --check` a los `.js`, y probar en un navegador (hay un skill `browser-automation`).
4. Commit + `git push origin main`. Mensajes de commit terminan con la línea `Co-Authored-By: Claude Haiku 5.5 <noreply@anthropic.com>`.
5. GitHub Pages tarda en servir el cambio: su caché dura 10 min (`max-age=600`), y `sw.js` puede seguir mostrando la versión anterior un rato. El aviso «Actualizar» en el teléfono aparece cuando `sw.js` ya se actualizó.

## Lo que ya existe

- **Al abrir:** pantalla de entrada de ~2 s (se salta tocando).
- **Hoy:** planta con cielo según la hora, check-in (ánimo, energía, sueño, emociones, nota), semana, hábitos suaves, gratitud.
- **🆘 Ahora / Calma** (3 grupos + «elige por mí»):
  - Pensamientos: soltar, romper la preocupación, otra tarea a tu mente, cajón de preocupaciones, vaciar la mente, frases.
  - Tensión: plástico de burbujas, dibuja con luz, burbujas que suben, tensa y suelta, sacude la tensión, mandala.
  - Cuerpo: suspiro doble, respirar 4-4-6, pausa 4-7-8, abrazo de mariposa, 5-4-3-2-1, sonidos de calma.
- **Crecer:** programas de 7 días, diario, patrones de ánimo + resumen para el terapeuta, reto de pensamientos (5 preguntas).
- **Superación:** estantería de 10 libros (Malala, Mandela, Helen Keller, Frida Kahlo, Viktor Frankl, Stephen Hawking,
  Wilma Rudolph, Beethoven, Simone Biles, Michael Phelps). Páginas que se pasan con ▶ o deslizando, «Escuchar» lee y
  resalta frase por frase y pasa sola de página, marcador «Seguir leyendo».
- **Kit:** personas de confianza, razones, lo que calma.
- **Ajustes:** nombre de planta, sonidos, copia de seguridad JSON, versión y buscar actualización, borrar todo.

## Pendiente / ideas

**Sonidos (hecho en v6).** Al usuario le gustaron mucho los sonidos. Hay 9 ambientes en `ambientes.js`:
lluvia, tormenta (con relámpago antes del trueno), mar, viento, chimenea, bosque con pájaros, noche con grillos,
cuenco tibetano y ruido suave. Se mezclan hasta dos con volumen propio, hay temporizador (15/30/60 min, baja
despacio los últimos 30 s), Wake Lock para que la pantalla no se apague y una pantalla negra para dormir.
- Decisión: **sintetizados con código**, no archivos (funcionan sin internet, no pesan, sin licencias).
  Si algún día suenan poco reales, la alternativa es archivos de audio con licencia libre metidos en `ARCHIVOS` de `sw.js`.
- Para agregar un sonido: una receta en `RECETAS`, una fila en `AMBIENTES` y su caso en `escena()`.
- Sin verificar: cómo suenan en un teléfono, y si en iPhone siguen con la pantalla bloqueada (probablemente no).

**Teo, la guía con voz (hecho en v7).** Personaje animado (parpadea, respira, mueve la boca al hablar) que
habla con la voz del propio teléfono (speechSynthesis; se puede cambiar de voz y de velocidad, o apagarla).
Está en la tarjeta de «Hoy», en el menú 🆘 Ahora y en Calma. Tiene mensaje del día, conversación por opciones
(ansioso, triste, abrumado, sin ganas, enojo, bien, muy mal) y ofrece herramientas según cómo se sienta la persona.
- **Decisión importante:** es una *guía*, NO un «psicólogo». Textos escritos de antemano con técnicas conocidas
  (validar, normalizar, defusión, activación conductual, autocompasión). Sin IA en línea: el repo es público,
  no hay dónde guardar claves y la app debe funcionar sin internet. Debe decir siempre que no reemplaza a un profesional.
- La opción «Me siento muy mal» manda a ayuda real y al kit de crisis. No quitar ni suavizar ese camino.
- Para hablar de más temas: agregar un nodo en `nodos()` de guia.js y una opción en `ESTADO`.
- Sin verificar: cómo suena la voz en el teléfono (cambia mucho entre iPhone y Android); lip-sync es solo una animación, no sigue las sílabas.
- **Hecho en v8:** al cerrar una herramienta usada ≥20 s se pregunta «¿Cómo te sientes ahora?» (mejor/igual/peor).
  Si con una emoción algo ayudó, Teo lo menciona y lo pone primero («⭐ Lo que te ayudó»). Nunca en «muy mal».
- Idea futura: charlas de varios días.

**Visual (hecho en v6):** pantalla de entrada con brote que crece y saludo según la hora, aurora de fondo,
contenido que entra suave al cambiar de pestaña, cielo del jardín según la hora real, tarjetas más redondeadas.
Todo respeta «Reducir movimiento» del teléfono.

**Hecho en v8** (ideas sacadas de Daylio, Sanvello, Finch, Youper): patrones de ánimo (aparecen con 5 días de
check-in; son pistas, no diagnósticos), diario libre, programas de 7 días (una lección nueva por día calendario;
si no entras, te espera), resumen semanal/mensual para el terapeuta, y la sección Superación.
- Historias de Superación: solo hechos de biografías públicas, **sin citas textuales inventadas**; la última página
  («Lo que nos deja») es reflexión de Brote y lo dice. Para agregar una: un objeto en `HISTORIAS` de libro.js.

**Siguen pendientes:** bloqueo con PIN, recordatorio diario suave. Todo gratis; no se piensa poner paywall.

**Ideas anteriores sin construir:** calendario de ánimo, historia por etapas de la planta, logros, decoración de la planta, modo «día difícil».

## Sin verificar

- No se ha probado en un teléfono real: sonidos, vibración (el iPhone no vibra desde la web) ni la instalación.
- En iPhone los sonidos no suenan con el modo silencio activado.
- Al terminar la versión 5, el aviso «Actualizar» en el celular aún no se había confirmado.
- Leer en voz alta el libro y las lecciones en un teléfono real (en el navegador de prueba sí funcionó, incluido el resaltado).
- Las líneas de ayuda del kit todavía no tienen números reales: falta saber el país (`pais` en datos.js). No inventarlos.
