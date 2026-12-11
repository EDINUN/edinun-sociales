# CLAUDE.md — juego-9 "Estudios Sociales · Libros 4, 7, 8, 9 y 10"

## Project

Carpeta autocontenida del repo `edinun-sociales`. Juego **multi-LIBRO**: el Home tiene
**dos niveles** (Libro → Tema), como `juego-6`, `juego-11` y `juego-12`. Guía **Domi**,
por el ciclo del elenco (`memory/orden-personajes.md`: 9 mod 4 = 1), **no por temática**.

> ⚠ **Título PROVISIONAL: "Estudios Sociales · Libros 4, 7, 8, 9 y 10"**, puesto para
> poder registrar el juego en el landing. Cuando la autora fije el definitivo hay que
> cambiarlo en 3 sitios: hero de `screens.jsx`, `<title>` de **ambos** HTML y el array
> `GAMES` del landing.

### Estructura que fijó la autora (2026-12-09)

| Libro | Temas | Gradiente (por POSICIÓN) | Estado |
|---|:--:|---|---|
| **Libro 4** | 1 | 1º naranja | ✅ hecho · 10 ⭐ |
| **Libro 7** | 1 | 2º amarillo | ✅ hecho · 10 ⭐ |
| **Libro 8** | 2 | 3º azul | ✅ hecho · 10 ⭐ cada uno |
| **Libro 9** | 3 | 4º violeta | ⏳ faltan las páginas |
| **Libro 10** | 2 | 5º **verde** | ⏳ faltan las páginas |

> ⚠ **El 5º gradiente (verde) es nuevo.** El estándar solo definía cuatro posiciones
> porque ningún juego había tenido cinco libros. Sigue el mismo criterio que los otros
> cuatro: va por POSICIÓN, nunca por temática.

| Libro · Tema | id | Edad | Estado |
|---|---|:--:|---|
| **4 · 3. El bienestar general: trabajo de las autoridades** (D.C.D. CS.2.2.12 / CS.2.3.11) | `l4-t3` | **8** | ✅ 3 rondas · 10 ⭐ |
| **7 · 2. Crecimiento de la población del Ecuador** (D.C.D. CS.3.2.16) | `l7-t2` | **11** | ✅ 3 rondas · 10 ⭐ |
| **8 · 4. Ecuador: recursos naturales y economía** (D.C.D. CS.4.2.9) | `l8-t1` | **12** | ✅ 3 rondas · 10 ⭐ |
| **8 · 5. Ecuador: industria y economía** (D.C.D. CS.4.2.11) | `l8-t5` | **12** | ✅ 3 rondas · 10 ⭐ |

### ⚠ ESTOS LIBROS YA ESTÁN JUGADOS EN OTROS JUEGOS

Los cinco libros de aquí tienen temas repartidos en otros dos juegos. **Antes de
empezar un tema nuevo en juego-9, comprobar que no esté jugado allí** y, si lo está,
avisar a la autora antes de duplicarlo.

| Libro | Ya jugado en | Qué tema |
|---|---|---|
| 4 | juego-11 | T2 "Ecuador y América" |
| 7 | juego-12 | T1 a T5 — **los cinco**; lo que entre aquí tiene que ser otra cosa |
| 8 | juego-11 y juego-13 | T4 "Las Américas y su geografía" (está en los dos) |
| 9 | juego-11 | T1 "Proyectos de integración" y T2 "Revoluciones independentistas" |
| 10 | juego-11 | T2 "Fronteras", T3 "Estados nacionales", T4 "Dictaduras" |

## Running / bundle

HTML estático (React 18 + Babel Standalone desde unpkg). Sin build ni tests.

⚠ **`bundle.js` NO arma `game-screens.jsx`**: solo mete los cinco `.jsx` en los HTML.
`game-screens.jsx` se concatena de `.planning/piezas/`. Si editas una pieza y llamas
solo a `bundle.js`, empaquetas la versión vieja. Usa siempre:

```bash
bash .planning/armar.sh        # concatena las piezas Y re-empaqueta
```

El orden de las piezas (lo fija `armar.sh`):

```
cabecera · helpers · rondas-l4t3 · mapa-ec · rondas-l7t2 · rondas-l8t1 ·
rondas-l8t5 · orquestador · despacho · resultados
```

Invariantes del bundle: ningún `.jsx` con `</scr`+`ipt>` literal **ni en un comentario**;
reescribe desde `<script type="text/babel">` hasta `</html>`; los dos HTML quedan
idénticos byte a byte.

## Arquitectura

Motor heredado del `juego-11` (mismo chrome EDINUN), con el prefijo `J9`/`j9`:

- **`orquestador.jsx`** — `J9Game({app,setApp,go,rounds})`: HUD, personaje/bocadillo,
  columna de acciones, overlay, modales. **La nota siempre sobre 10**: suma el `max:`
  de cada ronda (CRUDO) y escala; una partida perfecta da 10 exacto.
- **`despacho.jsx`** — `J9_ROUNDS_POR_TEMA`, el mapa id-de-tema → arreglo de rondas.
  Al estrenar un tema se añade aquí y se enciende su libro en `screens.jsx`.
- **`helpers.jsx`** — anti-repetición FIFO en `localStorage` (`j9PickIdx` / `j9Commit`).
  ⚠ **Cap:** para 1 ítem de un banco de N, `cap = N − 1`. Para un subconjunto de K,
  **nunca** un cap que deje exactamente K libres: el reparto se vuelve fijo.
- **`resultados.jsx`** — `ResultsScreen` y el reporte imprimible (`N / 10`).

Contrato de una ronda: `({ onSolve, verifyRef, say, onClear, listo, onAccion })`, y
`verifyRef.current = verificar`. ⚠ **`onClear` recibe un OBJETO `{puede, fn}`**, nunca
una función suelta: React trataría la función como un actualizador de estado y la
ejecutaría en cada render, sin avisar.

⚠ **`onAccion({label, puede, fn})` es el botón PROPIO de una ronda**, y sale en el
sitio de BORRAR, con los demás botones. Lo estrenó el Libro 8 · Tema 4 el 2026-12-11,
porque la autora quiso el DISPARAR de la cámara **en la columna** y no suelto bajo la
mecánica. Mientras una ronda pone `onAccion`, **BORRAR no se dibuja**: si esa ronda
necesita además deshacer, tiene que ofrecerlo dentro de su propio tablero. Una ronda
que no lo llama se comporta exactamente como antes.

Carril de la ronda: **470 × 462** (`top:60, bottom:18, left:215, right:215`) sobre el
lienzo lógico 900×540.

## Libro 4 · Tema 3 — "El bienestar general: trabajo de las autoridades"

8 años · D.C.D. CS.2.2.12 y CS.2.3.11 · libro pp. 62-65 · cuaderno pp. 57-60.
Las tres mecánicas las aprobó la autora una por una viendo bocetos ASCII (2026-12-09).

| Ronda | Mano | De dónde sale | ⭐ |
|---|---|---|:--:|
| **R1 Arreglar el pueblo** | **arrastrar** la obra al sitio que la pide | las 7 funciones del prefecto, p. 65 | 4 |
| **R2 Las ventanas del pueblo** | **abrir** tocando y **elegir** | los problemas y sus definiciones, pp. 63-64 | 3 |
| **R3 La rueda del Consejo** | **girar** hasta quien le toca | art. 252 (p. 64) y art. 263 (p. 65) | 3 |

4 + 3 + 3 = **10 crudas**, así que la partida perfecta da 10 ⭐ clavadas.

### Decisiones que no hay que volver a abrir

- **La mortalidad queda FUERA de la R2.** Es uno de los seis problemas del libro, pero
  como "ventanita del pueblo" para un niño de 8 chirría. Si alguna vez se quiere
  dentro, basta añadirla a `J9_L4T3_PROBLEMAS`.
- **El Vice prefecto está en la rueda pero NUNCA es la respuesta.** El libro solo dice
  que forma parte del Consejo Provincial; no le da función propia. Inventarle una
  ("reemplaza al prefecto") sería conocimiento general, no de estas cuatro páginas.
- **El acta de la R3 está siempre en pantalla.** Un niño de 8 no tiene por qué saberse
  qué hace un Consejo Provincial: la ronda se resuelve leyendo lo que se ve. Si se
  quita el acta, la ronda queda rota (regla 18 de la skill), no "difícil".
  La autora preguntó el 2026-12-09 si quitarla; se le dijo que no, y por qué, pero su
  instinto apuntaba a algo real: el acta larga **calcaba las palabras de la tarea**
  ("atiende las emergencias" / "Ayudar cuando hay una emergencia"), así que el juego
  era cazar la palabra repetida. Se **acortó y se reescribió**, y se comprobaron
  las seis tareas una por una contra el acta nueva. ⚠ Si se vuelve a tocar el acta o
  el banco de tareas, repetir esa comprobación: una tarea sin respaldo en el acta
  deja la ronda sin solución.
- **El "pueblo" de la R1 no es un mapa**: es un dibujo esquemático en SVG, sin
  pretensión geográfica, así que no le aplica la regla de Natural Earth.
- **Lo que se reescribe es el rótulo, no el dato.** Los textos de la R1 y las
  definiciones de la R2 están en palabras de 8 años, pero no dicen nada que el libro
  no diga.

### Las ilustraciones (10 en total)

**R3 — `assets/hito-*.jpg`** (5, 1:1, generadas por la autora el 2026-12-11): cacao,
banano, el pozo de Ancón, el petróleo de los setenta y el posextractivismo. Van de
**fondo de la tarjeta** del tramo, con un **velo oscuro encima** — sin el velo, el pie de
la tarjeta no se lee sobre el dibujo. También salen como miniatura en las fichas de la
bodega. Llegaron a 1024×1024 (4 MB las cinco) y se redujeron a **512** (364 KB).

⚠ La de **posextractivismo** es la delicada: es una idea, no una foto. Se encargó con las
palabras del libro —*"no supone abandonar del todo las actividades extractivas sino abrir
otras posibilidades"*— y por eso el pozo sigue ahí, pequeño, con el valle lleno de
cultivos, invernadero, paneles y caserío. **No inventa una tesis que el libro no tenga.**

### Las ilustraciones de la R2

Cinco cuadradas (1:1), en `assets/prob-*.jpg`, generadas por la autora el 2026-12-09.
Llenan la ventana entera (a 86 px se perdía el detalle) y el nombre va en una banda
encima.

⚠ **La primera entrega de ANALFABETISMO era un duplicado** de la de concentración
urbana (mismo sha1). La autora mandó la buena el mismo día. Lección: **comprobar los
hashes y MIRAR las imágenes**, no fiarse del nombre del archivo.

El respaldo de emoji sigue ahí: si falta un `.jpg`, esa ventana sale con su emoji y
no se rompe nada.

⚠ Pesan ~650 KB cada una (1024×1024). Se ven a 214×140. Si alguna vez molesta la
descarga, reducirlas a ~400 px de lado es puro ahorro, pero no es urgente.

## Libro 7 · Tema 2 — "Crecimiento de la población del Ecuador"

**11 años · `id: l7-t2` · D.C.D. CS.3.2.16 · libro pp. 79-82 · cuaderno pp. 71-74.**
Único tema del Libro 7. Detalle completo en [`.planning/l7t2-design.md`](.planning/l7t2-design.md).

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | La torre del censo | estirar la barra | 8 censos → 4 | 4 |
| R2 | El mapa de la población | tocar la provincia y darle su franja | 24 provincias → 2 | 2 |
| R3 | Las causas del 2022 | ordenar arrastrando al puesto | 9 causas → 4 | 4 |

4 + 2 + 4 = **10 crudas**: una partida perfecta da 10 ⭐ clavadas, sin escalar.

⚠ **«Agresiones (homicidios)» salió del banco** el 2026-12-10, a pedido de la autora:
quedan **nueve** causas. Es una omisión, no un dato cambiado.

Las nueve llevan **ilustración** (`assets/causa-*.jpg`, 1:1, icono plano sobre blanco).
Si falta un `.jpg`, esa ficha sale solo con su texto y no se rompe nada.
Están a **256 × 256** (se redujeron el 2026-12-10 desde las 2048 que entregó la
autora): ~81 KB las nueve juntas, y se ven a 40 px. Las originales NO están en el
repo; si alguna vez se necesitan a tamaño grande, hay que pedírselas otra vez.

⚠ **Las 24 cifras del mapa están comprobadas contra el propio libro**: con ellas
Guayas da 25,9 %, Pichincha 18,2 % y Manabí 9,4 %, los números que la p. 80
escribe con letras. Si alguien toca una cifra, `e2e-l7t2.js` lo canta.

⚠ El mapa sale de **Natural Earth** vía `.planning/gen-mapa-ec.js`. Esa capa trae
**Napo y Tungurahua con los nombres intercambiados** y el generador lo corrige:
no deshacerlo.

⚠ De estas páginas solo hay **tres bancos** (los 8 censos, las 24 provincias y las
10 causas). El resto del tema son datos únicos, que dan rondas de una sola
respuesta: la autora las rechazó por falta de variedad.

## Libro 8 · Tema 4 — "Ecuador: recursos naturales y economía"

**12 años · `id: l8-t1` · D.C.D. CS.4.2.9 · libro pp. 116-118 · cuaderno pp. 80-81.**
Primero de los dos del Libro 8. Las tres mecánicas las aprobó la autora una por una
viendo bocetos ASCII (2026-12-11).

⚠ **La clave es `l8-t1`, no `l8-t4`.** En el juego-11 ya existe un `l8-t4` con OTRO
contenido ("Las Américas y su geografía", pp. 94-98, D.C.D. CS.4.2.7/4.2.8), y en el
juego-13 también. No chocan —son juegos distintos y temas distintos—, pero no conviene
repetir el nombre de la clave. **Dicho sea de paso: las dos páginas dicen "TEMA 4" del
mismo libro con contenidos diferentes.** No afecta a nada de aquí, pero si la autora
alguna vez cruza los dos juegos, conviene que lo sepa.

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | Perfora el subsuelo | **mantener pulsada** la zona hasta que baja el taladro | 4 yacimientos → 3 | 3 |
| R2 | La cámara del naturalista | **encuadrar** con el visor y **disparar** | 5 tipos → 3 | 3 |

⚠ Las dos primeras rondas se **rehicieron el 2026-12-11** después de que la autora las
jugara. Lo que cambió está en «Lo que la autora corrigió jugando», más abajo.
| R3 | El muelle de Guayaquil | **colocar** el hito en su tramo de la línea | 5 hitos → 3 | 3 |

3 + 3 + 3 = **9 crudas**; el motor escala y una partida perfecta da **10 ⭐**.

### Decisiones que no hay que volver a abrir

- **Renovable / no renovable NO es ninguna mecánica, a propósito.** Es el corazón del
  tema, pero con dos opciones acertar a ciegas vale la mitad, y la autora tiene dicho
  que "divertido ≠ clasificar". Sale **solo como consecuencia**: al verificar la R2,
  cada polaroid dice si ese recurso se repone o no.
- **La R1 enseña DÓNDE y la R2 enseña CUÁNTO.** Las cifras del libro están todas en las
  polaroids de la R2; la R1 no muestra ninguna. Si se le pone a la R1 la ficha con el
  dato, el dato nombra la provincia y regala la respuesta.
- **"Oro, plata y cobre" tiene TRES zonas buenas** (Zamora, Azuay y Bolívar) y las tres
  cuentan: el libro nombra siete provincias con proyectos mineros, no una. Dar por mala
  Bolívar porque yo esperaba Zamora sería castigar una respuesta que el libro avala.
- **El "corte del subsuelo" de la R1 no es un mapa**: es un perfil esquemático
  Costa-Sierra-Oriente, como el "pueblo" del Libro 4. No sitúa nada en el territorio,
  así que no le aplica la regla de Natural Earth.
- **Las cinco cajas de la escena de la R2 son disjuntas.** Si se solapasen, habría
  disparos con dos respuestas buenas. Al mover el dibujo, revisar las cajas.
- **El posextractivismo no lleva fecha en el libro**, así que su tramo es "HOY", que es
  como lo escribe el recuadro de la p. 118. No se le inventa un año.

### Lo que la autora corrigió jugando (2026-12-11)

Jugó la versión recién hecha y cazó tres cosas. Las tres eran reales.

- **«El bocadillo es muy largo y ni me explica cómo jugar.»** Los tres bocadillos eran
  frases largas que se partían en cuatro renglones dentro de los 188 px del globo, y
  encima gastaban espacio en *borrar*, que no es el gesto principal. Ahora cada línea
  **cabe entera** y dice el gesto: *"Pulsa una provincia / y no sueltes hasta / que baje
  el taladro."* Lo de borrar salió del texto y se resolvió **dentro de la ficha**, con
  una ✕ al lado de la provincia puesta.
- **«Los espacios de las provincias están muy desperdiciados.»** Tenía toda la razón: yo
  ponía los yacimientos arriba del todo y los pozos pegados abajo, y en medio quedaba un
  rectángulo negro enorme. El arreglo no fue encoger la franja, fue **darle sentido a la
  altura**: ahora la franja es el subsuelo de verdad, con cinco capas de roca, vetas y
  piedras, cada yacimiento **enterrado a su profundidad** y el taladro **bajando por el
  agujero** mientras se mantiene pulsado. El hueco se llenó con lo que la ronda
  significa, no con relleno.
- **«¿No crees que sería bueno usar imágenes generadas, no así como las pones?»** (por la
  escena de la R2). También tenía razón: mi escena era SVG dibujado a mano y el guacamayo
  era una mancha roja. Se le ofrecieron dos salidas —generar **un paisaje ancho 16:9** y
  ajustarle encima las zonas tocables, o montar un **mural** con las cinco que ya había
  generado— y **eligió el mural**, para no generar nada más.

Y al volver a jugarla, tres más sobre la misma R2:

- **«No entiendo el bocadillo, eso de *sobre la foto buena* suena horrible.»** Cierto, y
  además estaba mal de raíz: *qué* hay que buscar es trabajo del **enunciado**, no del
  bocadillo. El bocadillo quedó en dos líneas de puro gesto: *"Arrastra el visor / y
  pulsa DISPARAR."*
- **DISPARAR se fue a la columna de botones**, en el sitio de BORRAR, que es donde ella
  espera los botones. Para eso se añadió `onAccion` al contrato de ronda. **BORRAR
  desapareció de esta ronda** y para cambiar una foto **se vuelve a tocar la foto** del
  carrete, que es justo lo que ella propuso; la polaroid tomada lleva una ✕ para que se
  vea.
- **El «Busca: …» no se notaba.** Iba en letra pequeña al lado del botón. Ahora es un
  **cartel propio**, del ancho del mural, con el emoji y el nombre en mayúsculas.

Y una tercera, ya sobre la R3, que le pareció **aburrida**:

- Preguntó si no sería mejor **añadir imágenes**. Se le contestó que sí, pero que las
  imágenes la pondrían bonita y **no eran lo que la hacía aburrida**: eso eran la
  **bodega vacía** —un rectángulo de 110 px que, en cuanto colocabas los tres hitos, solo
  decía "Ya puedes verificar"— y que fuese la única ronda del tema **sin nada que mirar**.
  Se hicieron las tres cosas: las cinco ilustraciones, **la bodega encoge a una barra**
  cuando se vacía (y la línea del tiempo se queda con el alto que suelta), y la línea
  **tiene por fin un hilo** que une los puntos; antes eran tres puntos sueltos.
- ⚠ Se le dijo también lo que las imágenes **no** arreglan: la mano sigue siendo
  *arrastrar a un hueco*, la más común del repo, y eso ya se le advirtió cuando eligió la
  mecánica. Si vuelve a saberle a poco, lo que hay que cambiar es la mano, no el adorno —
  quedan apuntadas la **tijera que corta el pastel** y el **cazador de datos falsos**.

⚠ **Por qué la escena no era una imagen desde el principio**: la escena tiene que ser
tocable por zonas, y una imagen generada no dice dónde quedó cada cosa. El mural lo
resuelve porque **cada cuadro es una zona**: el recorte lo decido yo, no el generador.

### El mural de la R2 se baraja (2026-12-11)

*"aqui crees que cada vez que recarguen las imagenes cambien de posiciones, hazlo"*. Tenia
razon: con el rio siempre a la izquierda, a la segunda partida ya no se mira la foto, se
recuerda el sitio.

Los cinco **huecos** del mural viven ahora en `J9_L8T1_HUECOS`, aparte de los tipos, y
`j9L8T1R2Build` los baraja. El reparto vive en `datos.mural`.

⚠ **Nadie puede volver a dar por fija una posicion.** El disparo acierta mirando
`datos.mural`, no una caja del tipo; el e2e dejo de llevar las coordenadas copiadas y lee
el `[data-qa=panel][data-tipo=…]` real de la pantalla. Si alguien vuelve a escribir una
coordenada a mano, el juego parecera funcionar y fallara solo cuando el barajado la mueva.

`.planning/mural-l8t1.js` (puerto 8985) lo comprueba: 20 partidas, cada tipo tiene que
haber pasado por **los cinco** huecos.

### Tres colores en el revelado, no uno (2026-12-11)

*"lo que dice estaba en la foto del bosque deberia estar en rojo porque lo que elegi es
incorrecto, ¿no crees?"*. Lo tenia mal en las **tres** rondas: el revelado salia siempre
en verde, acertases o no, asi que un fallo se leia como un acierto.

Cada ronda distingue ahora **tres** casos, no dos:

| Lo que hizo el chico | Color | Lo que sale |
|---|---|---|
| Acerto | verde | ✓ y nada mas |
| Lo puso donde no era | **rojo** | una sola pastilla roja: ✗ y donde iba de verdad |
| No lo intento | **ambar** | solo donde iba |

El ambar no es un adorno: olvidarse no es equivocarse, igual que en los juegos 6, 10 y 12.

⚠ Si se añade otra ronda al tema, los tres casos van juntos. El de "no lo intento" es el
que se olvida, porque jugando nunca lo ves si siempre completas el tablero.

### 🐛 El revelado invisible de la R3 (2026-12-11)

Lo cazó la autora jugando: *"aquí no se puede ver cuáles son las opciones correctas, ¿qué
sucede?"*. La pastilla verde **estaba en el DOM**, con su texto correcto, `opacity: 1`,
tamaño normal y **sin solaparse con nada**… y era invisible.

**La causa:** al poner la ilustración de fondo de la tarjeta, le di `position: relative` al
título y al pie para que quedaran por encima, **y me olvidé del revelado**. En una misma
capa, CSS pinta lo **posicionado** encima de lo **estático**, por abajo que esté en el
HTML: el revelado seguía en `static` y la imagen y su velo, que son `absolute`, se
pintaban sobre él.

**Regla para la próxima:** si una tarjeta lleva fondo absoluto, **todo** lo que va encima
—título, pie, ✓, revelado— necesita `position: relative`. Es fácil arreglar tres de
cuatro y no notarlo.

**Lo que falló de verdad fue el QA**, y por partida doble:

1. El e2e medía encuadre, solapes y nota, pero **nunca comprobó que el revelado se VEA**.
2. El primer intento de sonda usó `document.elementFromPoint`, y **no sirve para esto**:
   ignora lo que lleva `pointer-events: none`, que es justo lo que lleva el fondo. Daba
   verde contra el código roto.

`e2e-l8t1.js` mira ahora el **orden de pintado**: un `[data-qa=revelado]` o
`[data-qa=bien]` en `static` con un `absolute` que lo pise se da por invisible. Se probó
**en rojo** devolviendo el fallo a propósito (cantó los tres revelados de la R3) antes de
darla por buena. Cubre las tres rondas, no solo la que falló.

### ⚠ El Libro 8 se construyó en DOS sesiones a la vez

El Tema 5 ("Industria y economía", `l8-t5`) lo hizo una sesión paralela el mismo día.
Se comprobaron las manos de los dos temas y **no chocan**: taladrar · encuadrar y
disparar · colocar en la línea del tiempo, contra trazar un cable · sacar de la mesa ·
reordenar la cadena. Seis manos distintas en el libro.

⚠ **Las dos últimas del Tema 5 se rehicieron el 2026-12-11** justamente por esto: eran
*tocar una pieza y luego su hueco*, la misma mano entre ellas y casi la del Tema 4. La
autora lo cortó en seco: *"se supone que ya te dije que no se podía repetir las mecánicas
entre los temas de un mismo libro; si son de otro libro puede tener la misma mecánica"*.

⚠ **Al pasar el Libro 8 de uno a dos temas, el Home dejó de auto-elegir el tema** y las
sondas que entraban con solo pulsar "Libro 8" se quedaron con ENTRAR apagado. `e2e-l8t1.js`
y `variedad-l8t1.js` ya pulsan "Recursos naturales". Si se añade un tema a un libro que
tenía uno solo, revisar las sondas de ese libro.

### Variedad: el banco de la R1 es corto, y está avisado

El libro solo dice **dónde** de cuatro cosas (petróleo, gas, carbón y minerales), así
que la R1 sortea **cuál se queda fuera** (1 de 4 → cap 3) y da exactamente **4 tríos**,
que se van turnando sin repetir nunca el anterior. Es lo máximo que dan estas páginas;
para alargarlo haría falta más material. Las R2 y R3 sí van sobradas: 9 y 8 repartos
distintos en 12 tiradas.

### Las ilustraciones de la R2

Cinco cuadradas (1:1) en `assets/rec-*.jpg`, generadas por la autora el 2026-12-11.
**Son la escena**: la R2 es un mural de cinco cuadros (uno grande a la izquierda y un
2×2 a la derecha), y el visor se pasea por encima. Vuelven a salir en la polaroid al
verificar, ya con su cifra. Si falta un `.jpg`, ese cuadro cae a su emoji y no se
rompe nada.

⚠ **Las cajas tocables NO llevan separación**: las cinco se tocan entre sí y cubren los
452 × 242 enteros, para que un disparo en la juntura no caiga en tierra de nadie. Los
marcos que se ven llevan 4 px de aire por dentro, que es puro adorno. Si se mueve el
mural, hay que mover **las cajas del `.jsx` y la copia que tiene `e2e-l8t1.js`** — esa
copia desincronizada ya hizo fallar el e2e una vez (y bien que hizo).

⚠ Llegaron a **1024×1024 y ~850 KB cada una** (4,2 MB las cinco) para verse a 40 px de
alto. Se redujeron a **512×512** (~77 KB, 384 KB en total). Los originales **no están
en el repo**: si alguna vez se necesitan grandes, hay que pedírselos otra vez.

⚠ La de **atmosféricos** llegó con el nombre del generador
(`Rain_falling_over_tropical_lands…_b817227a.jpg`) y hubo que renombrarla. Las cinco se
comprobaron por **sha1** (distintas) **y se miraron una por una**, que es la lección que
dejó el duplicado de analfabetismo del Libro 4.

## Libro 8 · Tema 5 — "Ecuador: industria y economía"

**12 años · `id: l8-t5` · D.C.D. CS.4.2.11 · libro pp. 139-140 · cuaderno p. 94.**
Segundo y último del Libro 8. Las tres mecánicas las aprobó la autora una por una
viendo bocetos ASCII (2026-12-11). Detalle completo en
[`.planning/l8t5-design.md`](.planning/l8t5-design.md).

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | La fábrica | **trazar el cable** de la materia prima a su máquina | 12 pares → 4 | 4 |
| R2 | La mesa | **sacar de la mesa** lo que no puso en marcha la industria | 6 fichas → sacar 3 | 3 |
| R3 | La cadena | **reordenar** intercambiando una ficha con otra | 6 eslabones → 4 | 3 |

4 + 3 + 3 = **10 crudas**: una partida perfecta da 10 ⭐ clavadas, sin escalar.

### Decisiones que no hay que volver a abrir

- **NO hay cronología, y es a propósito.** El ejercicio 2 del cuaderno pide ordenar
  seis hechos por fecha y es lo más evidente de estas páginas, pero **la línea del
  tiempo ya es la R3 del Tema 4**, del mismo libro. El contenido histórico entra igual,
  por la puerta de la causalidad (R3), no de las fechas.
- **Los PRODUCTOS son del libro; las MATERIAS PRIMAS las pone el juego.** Estas dos
  páginas nombran lo que se fabrica (azúcar, cerveza, telas, tabaco, muebles, papel y
  cartón, cauchos, alimentos procesados, plásticos, joyas, productos metálicos, bebidas
  no alcohólicas) pero casi nunca de qué sale. "Caña → azúcar", "madera → muebles",
  "algodón → telas" es conocimiento general, y **la autora lo autorizó expresamente el
  2026-12-11**. Si alguna vez se discute un par, lo que hay que defender es la materia
  prima, no el producto.
- **El gráfico de barras de la p. 140 NO se usa.** Los catorce porcentajes se leen
  (32,9 · 15,8 · 8,7 · 8,0 · 7,3 · 6,0 · 5,2 · 4,0 · 3,3 · 2,1 · 1,3 · 0,7 · 0,7 · 0,5)
  pero **las barras no llevan rótulo**: solo un icono dentro de un círculo. Sin saber
  qué mide cada barra no se puede poner ni una cifra. ⚠ Por los iconos (un pez con una
  zanahoria, un hotel, un avión con un camión, un libro abierto, una torre de petróleo)
  **no parece ser de productos industriales** sino del reparto de la gente ocupada por
  rama de actividad; si algún día se recupera, comprobar eso antes de rotular nada.
  La R2 empezó siendo una **balanza** que pesaba dos productos y hubo que cambiarla.
- **La R2 se resuelve leyendo la pantalla**: el hueco dice *el dinero* y la pieza dice
  *las divisas del banano*. No exige saberse el tema de antes (regla 18 de la skill).
  Sus tres rótulos van en palabras del chico — *el dinero*, *quién manda*, *el plan* —,
  nada de "financiamiento" ni "marco institucional".
- **Fuera a propósito:** las dos fotos de personas reales (Galo Plaza Lasso y Guillermo
  Rodríguez Lara), el QR y los enlaces, y los ejercicios 4 y 5 del cuaderno, que son un
  quiz.

### Las manos de la R2 y la R3 (rehechas el 2026-12-11)

La autora eligió las dos viendo bocetos ASCII, una a una, como siempre.

- **R2 · la mesa.** Seis fichas sobre la mesa; se **arrastran fuera** (o se tocan, como
  respaldo) las tres que no pusieron en marcha la industria. La ficha **aterriza** en la
  bandeja con `element.animate()` y la bandeja se enciende en **celeste** mientras el dedo
  está encima. El sitio que queda vacío **se deja a la vista con el icono apagado**: ni la
  mesa se descoloca ni se repite el texto, que ya está abajo en la bandeja.
  Al verificar: sacada y sobraba → **verde ✓**; sacada y hacía falta → **ámbar "hacía
  falta"**; se quedó y sobraba → **rojo ✗**; se quedó y estaba bien → **callado**, porque
  dejarla ahí no fue hacer nada.
- **R3 · la cadena.** Cuatro eslabones de los seis del banco, desordenados; se **arrastra
  una ficha al sitio donde debe ir y las demás se apartan** para abrirle el hueco (o dos
  toques: una queda en la mano y la segunda dice dónde se mete).
  ⚠ **No se intercambian dos fichas**: se mete en medio. Lo pidió la autora el 2026-12-11
  viendo el arrastre (*"las otras dos deberían moverse una hacia arriba y otra hacia abajo
  para que ahí entre"*). Las fichas van en **color sólido**, no en blanco translúcido: así
  no se veían sobre el fondo. Una ⭐ por cada **unión** bien
  hecha: cuatro fichas, tres uniones. Al revelar, la ficha fuera de sitio dice en verde
  **"va Nª"**; la que acertó no dice nada más que su borde.
  ⚠ Se ordena por **causa**, no por fecha, y el orden se razona leyendo las fichas. Que
  además coincida con el orden del libro es inevitable; lo que no se repite es la **mano**
  de la línea del tiempo del Tema 4 (allí se *coloca en un tramo*, aquí se *intercambia*).

### Seis defectos que solo salieron JUGANDO

Las sondas estaban todas en verde cuando aparecieron:

- **Las cuatro tuberías de la R1 se montaban unas sobre otras**: era imposible seguir
  cuál iba a cuál. Hizo falta **dos pasadas**. En la primera cada tubería estrenó su
  **canal** (`j9l8t5Canal`) —y no bastó: el tramo de **entrada** de un cable caía justo
  sobre el de **salida** del de su misma fila. La autora lo volvió a cazar
  (*"se monta encima de la otra... mejor los cables"*). Ahora cada cable lleva además
  **su color** (`J9_L8T5_CABLES`: ninguno es verde, rojo ni celeste), **su desvío** de
  altura dentro de la ficha, una **funda oscura** detrás para que se lea cuál pasa por
  encima y un **enchufe** en cada punta. Si se toca la geometría de la R1, no deshacerlo.
- **Las dos columnas salían alineadas** y la tubería caía **recta**: el ejercicio se
  resolvía mirando la fila. `j9l8t5Desalinear` baraja la columna derecha hasta que
  **ninguna máquina cae en la fila de su materia prima**.
- **El banco de la R2 se encogía** al colocar las piezas y dejaba un hueco muerto
  abajo. Ahora tiene altura fija mientras no se haya verificado.
- **El enunciado estaba pegado al tablero.** `J9_L8T5_CAJA` iba con `paddingTop: 50`
  y `gap: 10`: cincuenta de aire arriba y diez abajo, así que el enunciado se le echó
  encima al juego (regla 34: va **centrado** entre el bloque RONDA y el contenido).
  Ahora son **30 y 30**. Las dos cifras suman lo mismo, de modo que **el tablero no se
  movió**: solo bajó el enunciado. La R2 se pasó 3 px con el cambio y se le ajustaron
  las fichas (60 jugando, 98 al revisar) y la bandeja (76).
- **La ficha de la R3 daba un SALTO al soltarla.** Se animaba hasta el destino y
  **luego** se reordenaba la fila, así que entre las dos cosas apareciía un instante
  donde ya no estaba. Ahora va al revés (**FLIP**): se reordena primero —la fila queda
  definitiva— y en un `useLayoutEffect` se la hace volar desde donde la soltó el dedo
  hasta su sitio, todo en el mismo repintado. Sigue aterrizando y no salta.
  `e2e-l8t5.js` graba la posición de la ficha cuadro a cuadro medio segundo tras soltar
  y canta si entre dos cuadros se mueve más de 25 px. Probado en rojo: con el código
  anterior marcaba saltos de **262 y 393 px**.
- **Y al VERIFICAR volvía a pasar**: la bandeja desaparecía y soltaba 96 px que nadie
  ocupaba (*"al revisarlo queda ese espacio vacío"*). Ahora las fichas de la mesa
  **crecen** justo lo que suelta la bandeja, así que la ronda mide lo mismo antes y
  después. `e2e-l8t5.js` lo vigila en las tres rondas: si una **encoge más de 40 px** al
  revisar, canta. Probado en rojo (marcaba los 96 de la R2).

### Las ilustraciones de la R2

Seis cuadradas (1:1) en `assets/pz-*.jpg`, generadas por la autora el 2026-12-11. Van en
la baldosa de la ficha (40 px jugando, 54 px al revisar) y otra vez, a 30 px, en la
bandeja de fuera. Si falta un `.jpg`, esa ficha sale con su **emoji** de respaldo y no se
rompe nada; el e2e avisa aparte de las que falten. Llegaron a 1024 (1,5 MB las seis) y se
redujeron a **256** (60 KB). Las seis comprobadas por **sha1** (distintas) **y miradas una
por una**.

⚠ **`pz-neolib.jpg` se ve pequeña**: el barco y la fábrica salieron en una franja ancha
y bajita dentro del cuadrado, así que a 40 px queda casi todo blanco. Funciona, pero es
la única de las dieciocho que no llena su baldosa. Si se regenera, pedir la composición
**apilada** (el barco detrás, la fábrica delante) en vez de una al lado de la otra.

### Las ilustraciones de la R1

Doce cuadradas (1:1) en `assets/mp-*.jpg`, generadas por la autora el 2026-12-11. Van
en la ficha de la materia prima, a 54 px. Si falta un `.jpg`, esa ficha sale **solo con
su texto** y no se rompe nada; el e2e avisa aparte de las que falten.

Llegaron a **2048×2048 y ~800 KB cada una** (9,5 MB las doce). Se redujeron a
**256×256** con [`.planning/reducir-mp.ps1`](.planning/reducir-mp.ps1): **80 KB las
doce juntas**. Los originales **no están en el repo**: si alguna vez se necesitan
grandes, hay que pedirlos otra vez.

⚠ **`mp-pescado.jpg` llegó como `mp-pescado..jpg`**, con dos puntos, y hubo que
renombrarla. Las doce se comprobaron por **sha1** (las doce distintas) **y se miraron
una por una**, que es la lección que dejó el duplicado de analfabetismo del Libro 4.


## QA

```bash
node .planning/e2e-l8t5.js          # Libro 8 T5: 10/10, fallada, nada verde antes de verificar
node .planning/variedad-l8t5.js     # Libro 8 T5: recargar no repite el ejercicio anterior
node .planning/e2e-l8t1.js          # Libro 8: 10/10, fallada, encuadre y consola
node .planning/variedad-l8t1.js     # Libro 8: recargar no repite el ejercicio anterior
node .planning/e2e-l4t3.js          # partida perfecta (10/10) + fallada, consola limpia
node .planning/espacios-l4t3.js     # cuánto del carril usa cada ronda + solapes, 9 estados × 3 viewports
node .planning/variedad-l4t3.js     # recargar no repite el ejercicio anterior
node .planning/mover-fichas-l4t3.js # R1: mover una ficha YA COLOCADA a otro cuadro
node ../_PLANTILLA/.planning/format-lint.js juego-9
node ../_PLANTILLA/.planning/qa-visual.js juego-9
```

⚠ **`page.screenshot` falla siempre en la máquina de la autora**, así que ninguna
sonda captura: todas miden sobre el DOM real, en píxeles lógicos del lienzo 900×540.

⚠ El e2e **vigila las 404**: si falta una ilustración, sale en rojo. Es a propósito.

### La ficha colocada se puede mover (2026-12-09)

La autora lo cazó jugando: *"si ya coloco una opción me debe dejar mover luego a otro
cuadro, ahorita no me deja"*. Una ficha puesta solo se podía devolver a la bandeja.
Ahora se agarra del hueco y se lleva a otro; si el destino está ocupado, **las dos se
intercambian**. Tocarla sin moverla la sigue devolviendo (lo distingue un umbral de
6 px entre donde bajó el dedo y donde se soltó), y soltarla fuera de los cuadros
también. `mover-fichas-l4t3.js` cubre los cinco gestos y se probó en ROJO contra el
código anterior (3 ✗) antes de darlo por bueno.

### El revelado de la R1 no flota (2026-12-09)

La correcta salía en una pastilla verde flotando arriba a la derecha del sitio, y
**tapaba el nombre del lugar**. Lo cazó la autora jugando. Ahora el resultado ocupa
**la línea de la descripción**, que después de verificar ya no hace falta: sin
flotantes y sin cambiar la altura de la ronda.

⚠ **La sonda de solapes no lo veía**, y ese es el fallo de fondo. Su filtro de hojas
de texto descartaba todo elemento con hijos, y la pastilla lleva un `<span>` con el
emoji dentro: nunca se comparaba. Ahora cuenta como hoja lo que no tenga **dentro**
otro elemento con texto propio. Probado en rojo: con la pastilla flotando canta los
4 solapes; con el arreglo, limpio.

### Las tres rondas miden casi lo mismo

392 · 408 · 390 de 462. La R3 arrancó en 346 y hubo que agrandarle la rueda: un
tablero medio vacío la autora ya lo ha rechazado otras veces (centrado ≠ lleno).

## Invariantes EDINUN que manda este juego

- Fallar **no baja** el progreso ya ganado.
- **Nada de verde ni rojo antes de ¡VERIFICAR!**: ámbar = "esto puse yo",
  celeste = "aquí va a caer". Todo lo colocado se puede quitar.
- **Enunciado = QUÉ · Bocadillo = CÓMO.** Nunca al revés.
- **El bocadillo no cambia durante la partida** (nada de `say()` con texto).
- **Nada de texto debajo del ejercicio.**
- Salir y reiniciar, siempre con modal.
- Sin jerga: las cosas se llaman como las llama el chico.
