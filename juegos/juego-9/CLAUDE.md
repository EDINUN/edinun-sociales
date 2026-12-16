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
| **Libro 9** | 3 | 4º violeta | ✅ 3 de 3 · 10 ⭐ cada uno |
| **Libro 10** | 2 | 5º **verde** | ✅ los dos temas · 10 ⭐ cada uno |

> ⚠ **El 5º gradiente (verde) es nuevo.** El estándar solo definía cuatro posiciones
> porque ningún juego había tenido cinco libros. Sigue el mismo criterio que los otros
> cuatro: va por POSICIÓN, nunca por temática.

| Libro · Tema | id | Edad | Estado |
|---|---|:--:|---|
| **4 · 3. El bienestar general: trabajo de las autoridades** (D.C.D. CS.2.2.12 / CS.2.3.11) | `l4-t3` | **8** | ✅ 3 rondas · 10 ⭐ |
| **7 · 2. Crecimiento de la población del Ecuador** (D.C.D. CS.3.2.16) | `l7-t2` | **11** | ✅ 3 rondas · 10 ⭐ |
| **8 · 4. Ecuador: recursos naturales y economía** (D.C.D. CS.4.2.9) | `l8-t1` | **12** | ✅ 3 rondas · 10 ⭐ |
| **8 · 5. Ecuador: industria y economía** (D.C.D. CS.4.2.11) | `l8-t5` | **12** | ✅ 3 rondas · 10 ⭐ |
| **9 · 1. La participación del Estado en la economía** (D.C.D. CS.4.2.15) | `l9-t1` | **13** | ✅ 3 rondas · 10 ⭐ |
| **9 · 2. Ecuador: problemas económicos y alternativas** (D.C.D. CS.4.2.16) | `l9-t2` | **13** | 🟡 3 rondas · 10 ⭐ · la R1 sin variedad hasta tener las cifras |
| **9 · 3. La salud en Ecuador: realidad y necesidades** (D.C.D. CS.4.2.19) | `l9-t3` | **13** | ✅ 3 rondas · 10 ⭐ |
| **10 · 8. Estado y gobierno** (D.C.D. CS.4.3.21) | `l10-t8` | **14** | ✅ 3 rondas · 10 ⭐ |
| **10 · 2. Países desarrollados y en vías de desarrollo** (D.C.D. CS.4.1.59) | `l10-t2` | **14** | ✅ 3 rondas · 10 ⭐ |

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
rondas-l8t5 · rondas-l9t1 · rondas-l9t2 · rondas-l9t3 · rondas-l10t8 ·
orquestador · despacho · resultados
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


## Libro 9 · Tema 1 — "La participación del Estado en la economía y la sociedad"

**13 años · `id: l9-t1` · D.C.D. CS.4.2.15 · libro pp. 22-23 · cuaderno p. 14.**
Primero de los tres del Libro 9. Las mecánicas las eligió la autora sobre bocetos ASCII
(2026-12-11): la R1 entre tres opciones y la R3 entre dos.

> ⚠ **EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA «TEMA 6». NO SE TOCA.** Lo fijó la autora:
> *"este va a ser el primer tema del libro 9; en el texto físico se ve que es otro tema,
> eso debes ignorarlo"*. Va en el **primer botón** del Libro 9, su clave es `l9-t1` y el
> número del libro **no aparece en ninguna parte de la pantalla**. Quien abra el libro y
> lo "corrija" está deshaciendo una decisión suya, no un error.

No choca con el juego-11, que del Libro 9 tiene las revoluciones independentistas y la
Gran Colombia.

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | El obrador del valor agregado | **pulsar en orden**: qué se hace primero y qué después | 4 productos → 1 | 2 |
| R2 | El presupuesto del Estado | **repartir** con + y − una bolsa que no da para todo | 7 sectores no prioritarios → 3 | 3 |
| R3 | La balanza del artículo 283 | **colgar** y la balanza se inclina | 4 por brazo → 1 de cada | 3 |

2 + 3 + 3 = **8 crudas**; el motor escala y una partida perfecta da **10 ⭐**.

### Decisiones que no hay que volver a abrir

- **Los nueve objetivos del art. 284 NO son una ronda de elegir.** Es lo más llamativo de
  la p. 23, pero elegir 3 de 9 es el quiz disfrazado que la autora tiene prohibido. El
  art. 284 entra por el valor agregado (R1), que es uno de sus objetivos.
- **El cuaderno (p. 14) no da ninguna ronda.** Sus cuatro ejercicios son todos de
  respuesta abierta: no hay respuesta que corregir, así que no se juega.
- **Los 10 fondos de la R2 son regla de juego, no presupuesto.** El libro no da ni una
  cifra y aquí no se inventa ninguna: las fichas no llevan ni cantidad ni moneda. Lo que
  sí es del libro es **quiénes** son los prioritarios (art. 286: Salud, Educación y
  Justicia), y la regla va escrita en la banda ámbar, no hay que adivinarla.
- **Los sectores no prioritarios no son "malos"**: simplemente el art. 286 no los nombra.
  Al verificar dicen "no prioritario", en gris, sin ✗.
- **En la R3 se juegan TRES cosas, una de cada sitio, y es a propósito.** Así la balanza
  queda recta en cuanto los tres sitios tienen algo, **se haya acertado o no**. Si solo
  se nivelase con la respuesta buena sería un veredicto antes de ¡VERIFICAR!, que está
  prohibido. La inclinación dice "te falta repartir", nunca "has acertado".
- **TRES opciones por brazo en la R3, no dos.** Con dos y cap 1 el turno queda forzado y
  salían **siempre los mismos dos tableros** alternándose; la sonda de variedad lo cantó
  (2 repartos distintos en 14 tiradas). Con tres son 12.
- **Los productos de la R1 son ejemplos corrientes, no datos del libro.** Por eso la
  ronda **no afirma ni un precio ni una cifra** de ninguno: lo que enseña es el glosario
  de la p. 23 (valor agregado = lo que se le suma a un producto al modificarlo).

### ⚠ Parecido con el Libro 8 · Tema 5

Aquel también habla de materias primas y máquinas. **Se avisó a la autora antes de
construir.** Lo que los separa es la mano: allí se **traza un cable** de una cosa a otra;
aquí se le **hacen cosas a un mismo producto** y se ve cambiar. Si aun así se le hace
repetido, lo que se cambia es esta R1, no el tema del Libro 8.

### Por qué la foto cambia mientras juegas

**Dos** pasos de cada producto lo **transforman** y tres solo lo **mueven o lo guardan**. La
foto avanza con los que transforman; con los otros el producto se queda igual, y ahí está
la lección: se descubre con la mano, no se lee en un cartel.

⚠ Eso **no** es juzgar antes de ¡VERIFICAR!: la foto cambia porque el producto cambia,
que es un **estado**, no un veredicto. Nada se pinta de verde ni de rojo hasta verificar,
y toda máquina pulsada se puede despulsar (desde la máquina o desde su ficha, con la ✕).

⚠ **Dos pasos de valor y TRES fotos por producto: van atados.** Empezó con tres pasos de
valor y solo tres fotos, así que el último estado repetía la foto del anterior con otro
rótulo — la foto decía una cosa y el texto otra. Si alguna vez se le añade un tercer paso
de valor a un producto, hay que añadirle **también su cuarta foto**.

### Tres defectos que solo salieron MIRANDO (2026-12-14)

La autora pidió llenar el carril (*"encima del enunciado hay mucho espacio… así puedes
hacer más grandes las respuestas"*). Las tres rondas usaban **334 · 311 · 336** de 462.
Ahora **442 · 423 · 420**: la foto del producto pasó de 190×152 a 282×224, las máquinas
de 62 a 88 px de alto, las tarjetas del presupuesto de 104 a 160, y los platos de la
balanza de 128×62 a 150×82.

⚠ Se agrandaron **las tres**, no solo la que ella enseñó: si crece una sola, el tablero
salta de tamaño al cambiar de ronda.

Y al revisar las capturas una a una aparecieron tres cosas que el e2e daba por buenas:

- **El revelado de la R1 era inalcanzable a medias.** El botón de pasar de producto se
  apagaba al verificar, así que veías el resultado de un producto y el del otro **no
  existía para ti**. Ahora el botón sigue vivo, y además la ronda **se abre por el
  producto que está mal**, que es el que necesita explicación.
- **La balanza no parecía una balanza**: los platos no colgaban de nada, eran tres cajas
  sueltas. Ahora cuelgan de **cuerdas** que nacen del punto del brazo que tienen encima
  (x = 75 y x = 377 de los 452). El brazo gira sobre su centro (x = 226), así que a
  151 px del eje baja **2,65 px por grado**; el plato usa ese mismo 2,65 y por eso la
  cuerda mide siempre lo mismo. Si se mueven los platos, hay que rehacer esa cuenta.
- **Al verificar la R3 quedaba una barra vacía y muda** donde estaba la bandeja. La
  bandeja ahora desaparece — no tiene nada que decir — y **la balanza usa su sitio**: la
  columna se alarga y el plato del ESTADO baja. ⚠ El primer intento fue solo hacer más
  alta la caja de la balanza: eso **engaña al medidor** y deja el hueco igual de vacío.

`e2e-l9t1.js` vigila desde ahora que **ninguna ronda encoja más de 40 px al revelar**.
Probado en rojo contra el código anterior: cantaba **78 px** en la R3.

### Lo que la autora corrigió JUGANDO (2026-12-14)

Las sondas estaban todas en verde. Las tres cosas que vio eran reales.

- **«No todo son máquinas, así que ese bocadillo estaría mal.»** Tenía razón, y no era
  un detalle de redacción: ENSACAR, APILAR y LLEVAR **no son máquinas**, y son justo la
  mitad del ejercicio. El bocadillo nombraba media ronda. Ahora dice *"Pulsa lo que
  CAMBIA el producto. Mira cómo se transforma."*
- **«No entiendo por qué hay el botón que dice LECHE; si hacemos solo el cacao, entonces
  la ronda es solo del cacao.»** La R1 repartía **dos** productos y obligaba a ir y
  volver. Ahora es **UNO** (banco 4 → 1, cap 3) y **vuelve BORRAR** a la columna, porque
  la ronda ya no necesita botón propio. Sigue valiendo **2 ⭐**: una por cada paso que de
  verdad transforma. ⚠ Pulsar alguno de los que solo mueven o guardan deja la ronda en
  **0**: pulsarlo todo no puede valer lo mismo que distinguir.
- **«Si me dice que es prioritario, ¿cuántos puntos debería haber?»** La regla tenía
  respuesta, pero el tablero **no la enseñaba en ninguna parte**. Ahora, mientras juegas,
  bajo la banda se lee contra qué número compites (*"ahora el más alto de los demás es
  Turismo, con 2"*), y al verificar cada prioritario dice el porqué **con números**:
  *"✗ tiene 1 y Turismo tiene 2"*, o *"✗ se quedó en cero"*. La banda pasó a decirlo en
  afirmativo: *"tienen que quedar con más que cualquier otro"*.
- **«En la ronda 3 no entiendo de qué se trata, no está clara.»** Esa no estaba poco
  clara: **estaba rota**. El tablero ponía SOCIEDAD · ESTADO · MERCADO y **ninguna
  definición**, así que colocar las fichas exigía saberse el tema de antes (regla 18).
  Cada plato lleva ahora su `que`, en palabras del chico: *las personas y sus familias* ·
  *lo que es de todos* · *donde se compra y se vende*. ⚠ Eso no es adorno: si alguien lo
  quita, la ronda vuelve a no tener solución visible.


Y jugándolo otra vez, tres más el mismo día:

- **«Aquí no me muestra cuál es la respuesta correcta.»** Cierto: la R1 marcaba en rojo
  lo que pulsó de más, pero **la respuesta no estaba escrita en ninguna parte**. Ahora la
  dice **el propio obrador**: los dos pasos que añaden valor se encienden en **verde** y
  lo dicen (*"añade valor"*), el que pulsó y no transformaba sale en **rojo** (*"no lo
  cambia"*), y lo que ni pulsó ni transformaba **se queda callado**, que no necesita
  explicación.
- **El marcador en vivo de la R2 duró una partida.** Lo aprobó sobre el boceto y lo
  rechazó en cuanto lo vio en pantalla: *"¿por qué sale ese mensaje que dice ahora el más
  alto de los demás es Deporte, con 1? Eso no debería ir"*. **Fuera.** La pregunta que lo
  motivó la contesta el revelado, que sí nombra el número y el rival. ⚠ No volver a
  ponerlo: un contador que va cambiando mientras juegas parece un veredicto.
- **El enunciado de la R3 no se entendía**: *"¿quién es cada uno en la economía? khe? No
  entiendo nada"*. Era una pregunta de libro, no de juego. Ahora dice **«¿A cuál de los
  tres pertenece cada cosa?»**, que es exactamente el gesto que se pide y se apoya en los
  tres platos, que ya están rotulados.


### La R1 es un PROCESO EN ORDEN (2026-12-14, rehecha)

La autora la jugó y dijo *"estoy un poco perdida en esa ronda"*. Se le ofreció cambiarla
de mecánica y respondió que **el tablero le gusta**; lo que no funcionaba era qué se pide:
*"debería ser algo así como que cuál es el primer paso o qué se hace luego… y solo me debe
dejar elegir la cantidad necesaria"*.

Así que **ya no es marcar lo que transforma: es decir en qué ORDEN se hace**.

- **Dos huecos** (`J9_L9T1_HUECOS_R1`), **1.º** y **2.º**, y **ni uno más**. Con los dos
  llenos, los otros botones **se apagan**. Antes se podían pulsar los cinco, que es lo que
  ella cortó.
- El orden bueno es el de los pasos de valor **tal como están escritos en el banco**, que
  es el mismo de las tres fotos. ⚠ Se guarda en `orden` **antes** de barajar los botones:
  si se baraja primero, el orden bueno se pierde.
- Una ⭐ por hueco con el paso que le toca **en su sitio**: siguen siendo 2.
- Al revelar, cada hueco escribe la respuesta: *"✗ aquí va ASERRAR"*. Un hueco vacío la
  escribe en **ámbar**, sin ✗.
- Enunciado: **«¿Cuál es el primer paso y cuál viene después?»**. Bocadillo: *"Pulsa el
  paso que va primero y luego el siguiente."*

⚠ `e2e-l9t1.js` comprueba que **no deje elegir más de dos**. Probado en rojo subiendo
`J9_L9T1_HUECOS_R1` a 3: canta.


### Tres más, jugando (2026-12-14)

- **La R2 no enseñaba la respuesta.** Decía *"✗ se quedó en cero"* —el porqué— pero nunca
  **qué había que hacer**. Como no hay una sola respuesta buena (hay muchas que cumplen la
  regla), al verificar **la banda ámbar escribe un reparto que sí vale**: *"Así sí: 3 a
  Salud, 3 a Educación, 3 a Justicia y 1 para otro"*. ⚠ Ese reparto **se calcula** de
  `J9_L9T1_FONDOS` y del número de prioritarios: si cambia la bolsa, el ejemplo cambia
  solo. No teclearlo a mano.
- **La R3 repetía las mismas opciones al recargar.** Con **tres** por brazo y cap 1
  quedaban dos candidatos, y las mismas fichas volvían enseguida. Ahora son **cuatro** por
  brazo (`Las comunidades`, `Los parques públicos`, `Los bancos`) con **cap 2**: una ficha
  no puede volver hasta tres partidas después. La sonda de variedad pasó de **11 a 13**
  repartos distintos en 14 tiradas.
- **La bandeja vacía era una barra fea.** Seguía midiendo 452 px con su borde de rayas
  para decir cuatro palabras. Ahora, al vaciarse, se queda en una **pastilla ámbar
  pequeña**, sin caja. ⚠ Lo que no se hizo es callarla: el aviso de que ya se puede
  verificar sigue ahí (regla "el hueco que se vacía no se queda mudo").

### 🐛 La R2 corregía con OTRA regla que la que enseña (2026-12-14)

Lo cazó la autora jugando: puso **2 a cada prioritario y 2 a Carreteras** y las tres
tarjetas dijeron **«✓ prioritario»**. *"Aquí se debe mostrar cuáles de las opciones que
coloqué son correctas, cuáles incorrectas, además cuáles faltaban, porque eso como me
muestra está mal."*

Y estaba mal de verdad, no era cosa del revelado: la banda dice **«más que cualquier
otro»** y el código comprobaba **`>= maxOtros`**. Empatar no es más. La regla escrita en
pantalla y la que corrige el juego tienen que ser **la misma** — si no, el chico cumple lo
que lee y el juego le dice que no, o al revés.

- `bienDe` es ahora **estricto** (`> maxOtros`).
- El prioritario que empata lo dice con sus palabras: **«✗ empata con Carreteras, con 2»**,
  además de los dos casos que ya había («se quedó en cero» / «tiene 1 y Turismo tiene 2»).
- **El no prioritario que se pasó también habla**, que es la otra mitad de lo que ella
  pedía: **«✗ se llevó 2, igual que Educación»** (o *más que*), y lleva marco rojo. El que
  se quedó por debajo sigue diciendo solo «no prioritario», en gris y sin ✗: llevarse
  fondos no es el error, llevarse tanto como un prioritario sí.

⚠ El reparto de ejemplo de la banda (3·3·3 + 1) **cumple la regla estricta**, así que no
hubo que tocarlo. Si alguna vez cambia `J9_L9T1_FONDOS`, comprobar que el ejemplo siga
cumpliéndola: ahora el juego no perdona los empates.

### La foto de la R1 no se adelanta al orden (2026-12-14)

*"Si no coloco en el orden correcto, las imágenes tampoco deberían pasar, ¿no crees?"*.
Tenía razón: `nValor` contaba **cuántos pasos de valor** había puestos, sin mirar el
orden, así que ARMAR antes que ASERRAR daba la **silla terminada**. Ahora se cuenta el
**tramo inicial que coincide** con `prod.orden`: con el primer paso mal, la madera se
queda cruda.

⚠ Eso **no** es juzgar antes de ¡VERIFICAR!: no hay verde ni rojo, es el producto, que no
ha cambiado — no se puede armar lo que aún no se ha aserrado.

⚠ Lo vigila `e2e-l9t1.js` (bloque «LA FOTO DE LA R1»): mide `data-estado`, no un color.
Probado **en rojo** con el conteo anterior: cantaba *"la foto avanza con el orden malo
(1, 2)"*.

### El revelado de la R2 gritaba (2026-12-14)

El arreglo anterior dejó **seis tarjetas en rojo** con un mensaje largo cada una:
*"esto se me hace tan confuso, todo en rojo y tantos mensajes, está horrible"*. Y era
verdad: seis carteles decían **el mismo fallo** seis veces.

Un fallo, una voz:

- **Solo los tres prioritarios** llevan marco rojo, y hablan **corto**: *"✗ se quedó en
  cero"* o *"✗ necesitaba más"*. El reparto que sí vale lo dice **la banda**, arriba, una
  sola vez — por eso la tarjeta no repite números ni nombra rivales.
- **El que se llevó de más** lo dice en **ámbar**, sin ✗, sin pastilla y sin marco:
  *"se llevó tanto como Justicia"*. Es contexto, no otro error.
- El que se quedó por debajo sigue en gris: *"no prioritario"*.

⚠ La corrección **sigue siendo estricta** (`> maxOtros`): lo que se bajó es el volumen,
no la regla.

### La variedad, medida y ampliada (2026-12-14)

La autora pidió **garantías**, no promesas. Medido en **40 recargas seguidas**, el tema
daba **4 · 4 · 24** ejercicios distintos: la R3 iba sobrada y las otras dos no — al quinto
repaso el chico ya las había visto todas.

Dos cosas salieron de esa medición:

- 🐛 **La R1 salía SIEMPRE en el mismo orden**: leche → madera → algodón → cacao, en
  rueda. El cap era 3 sobre un banco de 4, así que quedaba **un solo candidato** y el
  turno era adivinable. Con **cap 2** quedan dos y deja de serlo. ⚠ La regla de
  `memory/` («1 ítem de un banco de N → cap = N−1») garantiza que no se repita el
  anterior, pero con bancos **pequeños** convierte el sorteo en una rueda fija: con
  N = 4, cap 2 cumple las dos cosas.
- **La R2 pasó de 4 a 23 repartos distintos en 40 tiradas.** El banco de no prioritarios
  creció de 4 a **7** con **Ambiente 🌳, Vivienda 🏠 y Transporte 🚌**, y el cap pasó de
  1 a **3** (deja 4 candidatos; nunca exactamente los 3 que se reparten, que volvería el
  trío fijo). ⚠ Son invención del juego, como Deporte o Turismo: el libro no los nombra.
  **La autora los aprobó antes de escribirlos**, porque son texto visible nuevo.

⚠ **La R1 sigue topada en 4**, y es material, no código: cada producto nuevo son **tres
ilustraciones** (crudo, a medias, terminado). Quedan propuestos caña → azúcar,
trigo → pan y cuero → zapatos. No decir que la R1 tiene variedad mientras sean cuatro.

### Las ilustraciones (12)

`assets/va-<producto>-<1|2|3>.jpg`, cuadradas (1:1), generadas por la autora el
2026-12-11: cacao, madera, leche y algodón, en tres estados cada uno. Si falta un
`.jpg`, ese producto sale con su **emoji** y no se rompe nada; el e2e las avisa aparte
de las 404 de verdad.

Llegaron a **1024×1024** (14,4 MB las doce) y se redujeron a **512×512** con
[`.planning/reducir-va.ps1`](.planning/reducir-va.ps1): **705 KB las doce juntas**. Los
originales **no están en el repo**: si alguna vez se necesitan grandes, hay que pedirlos
otra vez.

Las doce se comprobaron por **sha1** (las doce distintas) **y se miraron una por una**,
que es la lección que dejó el duplicado de analfabetismo del Libro 4. Las tres de cada
producto están además **en orden**: cruda, a medio transformar y terminada — si se
cruzan dos, el juego no falla pero enseña una secuencia falsa.

## Libro 9 · Tema 2 — "Ecuador: problemas económicos y alternativas de solución"

**13 años · `id: l9-t2` · D.C.D. CS.4.2.16 · libro pp. 41-42 · cuaderno p. 23.**
Segundo de los tres del Libro 9. Las tres mecánicas las eligió la autora una a una
viendo bocetos ASCII (2026-12-11). Detalle completo en
[`.planning/l9t2-design.md`](.planning/l9t2-design.md).

> ⚠ **EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA «TEMA 4». NO SE TOCA.** Lo fijó la autora:
> *"este va a ser el segundo tema del libro 9; en el texto físico se ve que es otro tema,
> eso debes ignorar"*. Va en el **segundo botón** del Libro 9 y su clave es `l9-t2`. Es la
> misma situación del Tema 1, que impreso dice «TEMA 6».

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | El barrio que se apaga | **tocar** casas hasta dejar apagadas las que tocan | 1 año (deberían ser 15) | 3 |
| R2 | La cadena de Corea del Sur | **reordenar** metiendo la ficha en medio | 5 eslabones → 4 | 3 |
| R3 | El interruptor de la mentira | **tocar la palabra** marcada y se da la vuelta | 9 frases → 2 falsas + 2 ciertas | 4 |

3 + 3 + 4 = **10 crudas**: una partida perfecta da 10 ⭐ clavadas, sin escalar.

⚠ **Ninguna mano se repite con el Tema 1 del mismo libro**, que se queda con *pulsar las
máquinas*, *repartir con + y −* y *colgar en la balanza*. La autora precisó la regla el
2026-12-11: *"no importa si en el libro 9 se repiten mecánicas de libros anteriores con
que en el mismo libro no se repitan"*. Por eso *reordenar*, que ya está en el Libro 8 ·
Tema 5, aquí es legal — y se le avisó antes de que lo eligiera, aviso que ella descartó.

### La R1 se rehizo: de las agujas al barrio (2026-12-14)

La primera R1 eran **tres agujas** que se deslizaban sobre un eje de 0 a 100. La autora la
jugó y la corto en seco: *"este juego está bien aburrido, además sobra mucho espacio en la
parte de abajo"*. Las dos cosas eran la misma: un gesto seco que ademas solo usaba
**366 de 462** del carril.

Se le enseñaron tres bocetos y eligio **el barrio que se apaga**. Tres barrios —NACIONAL,
URBANO, RURAL— de **diez casas** cada uno; se tocan las casas para apagarles la luz hasta
dejar apagadas las que dice la frase. Ahora usa **397 de 462**, y el contraste entre la
ciudad (2 de 10) y el campo (7 de 10) **se ve de un golpe**, que es justo lo que enseña la
pagina.

⚠ **Una casa = 10 %, redondeando a la casa mas cercana**: 37,3 % → 4, 23,0 % → 2,
67,9 % → 7. Redondear no es inventar un dato — el porcentaje de verdad esta en la banda
ambar y vuelve a salir en el revelado—, pero la regla **tiene que estar escrita en la
pantalla**, y lo esta: *"Cada barrio tiene 10 casas: una casa es el 10 %"*.

⚠ **Al fallar no basta con decir el numero.** El primer intento solo ponia *"✗ eran 4 de
10"* y las casas no decian nada: el numero no es una respuesta en el idioma de la
mecanica. Ahora una **barra verde** abarca por debajo las casas que tenian que estar
apagadas, y encima se sigue viendo lo que hizo el chico. El barrio acertado **no lleva
barra**: solo habla lo que necesita explicacion.

⚠ **El marcador y el revelado comparten sitio** (arriba a la derecha de cada barrio), asi
el barrio mide lo mismo antes y despues de ¡VERIFICAR!.

⚠ **Tocar ya es la mano de la R1 del Tema 1** de este mismo libro (pulsar las maquinas).
Se le dijo a la autora al proponerselo y eligio esta igual. Lo que las separa es que alli
se le hacen cosas a UN producto y aqui se **cuenta gente**. Si alguna vez le suena
repetido, lo que se cambia es esta.

### Tres cosas que la autora cazó MIRANDO la R1 (2026-12-14)

Las sondas estaban todas en verde. Las tres eran reales.

- **«¿Dónde quedan los signos de pregunta de ese enunciado?»** El enunciado era una
  pregunta escrita sin signos (*"Cuántas de cada diez familias eran pobres en 2023"*).
  Ya le había pasado antes en otro juego: una pregunta sin signos **le suena a frase a
  medias**. Ahora lleva sus dos, en pantalla y en el reporte.
- **«El texto que está en amarillo casi no se logra leer.»** La banda iba en
  `#f7d87a` sobre `rgba(215,154,43,0.18)` — es decir, **ámbar translúcido sobre el verde
  del juego**: el fondo se colaba por detrás de las letras. Ahora el relleno es **sólido**
  (`#2a1d06`) con el borde ámbar de siempre y la letra en `#ffe9ae`. ⚠ Misma lección que
  el revelado: **ámbar translúcido sobre este fondo no se lee**. El tamaño **no** se tocó,
  para no mover la altura de la ronda.
- **«No tengo claro para nada cómo es eso de jugar: pongo de varias maneras y siempre me
  sale mal.»** Y la ronda estaba **rota de verdad** (regla 18), no poco clara: la banda
  habla en **porcentajes** (37,3 %) y el tablero contaba en **casas**, y en ninguna parte
  de la pantalla se veía a cuánto equivalía lo que llevaba apagado. Había que hacer la
  regla de tres de cabeza. Ahora el marcador de cada barrio dice **las dos unidades**:
  *"3 de 10 apagadas · 30 %"*, así se compara directamente con la frase.
  ⚠ Eso **no** es juzgar antes de ¡VERIFICAR!: es su propio estado, siempre en ámbar,
  y no cambia de color al coincidir — un marcador que se pone verde sí cantaría la
  respuesta.
  El bocadillo dice el gesto entero, **nombra el redondeo** y **no promete exactitud**,
  porque nunca la hay: *"Redondea: apaga las casas hasta el % más parecido."*
  ⚠ Lo de **redondea** lo pidió ella expresamente (*"en algún lado … debe mencionar
  esto de redondear"*) después de rechazar tres formas de quitar el redondeo: lo que
  molestaba no era redondear, era **que nadie lo dijera**. Va en el bocadillo porque es
  un CÓMO, no un QUÉ.

⚠ Y en la R2 se cayó *"las demás se apartan"* del bocadillo, a pedido suyo: era la
**consecuencia** del gesto, no el gesto. Queda *"Arrastra una ficha al sitio donde va."*

### ⛔ LA R1 ESTÁ A MEDIAS: FALTAN LAS CIFRAS DEL GRÁFICO

El gráfico del cuaderno p. 23 trae **quince años** (dic-09 … dic-23) con sus tres series,
y el banco de la R1 deberían ser esos quince: cada partida sortearía uno. **Hay uno solo**
(2023), porque es el único cuyas cifras constan escritas con letra en el propio cuaderno:
**37,3 %** nacional, **23,0 %** urbana, **67,9 %** rural. Las otras catorce están en el
gráfico, pero en la captura que mandó la autora no se leen con seguridad, y **no se
inventa ni una cifra** en material escolar (regla 10).

✅ **LA AUTORA LO DA POR BUENO ASÍ (2026-12-16).** Se le explicó qué significa —esa
ronda sale igual todas las partidas— y respondió *"así está bien, tranqui"*. **No volver
a sacárselo como pendiente.** Si algún día aparecen las cifras, se añaden filas a
`J9_L9T2_ANOS` y la variedad se enciende sola; hasta entonces, no es un defecto abierto.

**Mientras haya un solo año, la R1 no tiene variedad**: sale siempre el mismo ejercicio.
Esto **no lo arregla ninguna mecánica** — se le dijo a la autora al cambiar las agujas por
el barrio.
En cuanto lleguen las cifras se añaden filas a `J9_L9T2_ANOS` y el sorteo —que ya está
escrito— se enciende solo; además hay que meter la R1 en `variedad-l9t2.js`, que hoy mide
solo la R2 y la R3.

### Decisiones que no hay que volver a abrir

- **Los 12 indicadores NO son una ronda de clasificar.** Repartirlos en sus cuatro
  dimensiones es el "pon cada cosa en su grupo" que la autora rechaza en bloque. El tema
  entra por la R1, que es donde el gráfico los mide.
- **La R1 se resuelve leyendo la pantalla**: la frase del cuaderno, con sus tres cifras,
  está en la banda ámbar, y la regla de las diez casas también. El trabajo es pasar cada
  cifra a casas, no recordar nada (regla 18).
- **Las frases falsas de la R3 no inventan datos**: son la misma frase del libro con lo
  que dice puesto del revés, que es exactamente lo que hace el ejercicio 2 del cuaderno
  con sus dos primeras afirmaciones.
- **La R3 no es un verdadero/falso.** No hay que tocar las buenas: dejar una frase
  intacta cuenta como respuesta, y si estaba bien **se acierta sin hacer nada** y sin
  premio visible (ni ✓ ni color), porque solo habla lo que necesita explicación.
- **Fuera a propósito:** las fotos de personas de las páginas, y los ejercicios 1 y 4 del
  cuaderno, que son de respuesta abierta y no tienen respuesta que corregir.

### El cartel llena el carril

La R3 salió midiendo **268 de 462** y dejaba 168 px de vacío debajo: un tablero medio
vacío la autora ya lo ha rechazado otras veces. Las frases tienen ahora altura mínima
(**70 jugando, 54 al revisar**), de modo que al revelar las dos que ganan explicación
crecen y las otras ceden lo suyo: la ronda mide casi lo mismo antes y después. Las tres
quedaron en **366 · 390 · 394**.

### Tres cosas que solo salieron JUGANDO (2026-12-14)

- **La ficha de la R2 no se movia.** *"como es que arrastro y la ficha no se arrastra
  no entiendo"*. Y era verdad: se apartaban las demas y la que llevaba el dedo se
  quedaba clavada en su sitio, con un borde celeste y nada mas. Ahora la ficha **sigue
  al dedo** (`dedo`, en px logicos: hay que dividir por la escala del lienzo) y **sin
  transicion**, que es lo que la pega a la mano; las que se apartan si la llevan.
- **El navegador SELECCIONABA EL TEXTO** en las tres rondas, y arrastraba su fantasma
  por encima de las demas frases (se veian dos textos encimados). Arreglado con
  `preventDefault()` al bajar el dedo y `userSelect: "none"` en el carril de cada ronda.
  ⚠ Si se añade una ronda a este tema, las dos cosas van con ella.
- **La bandera 🇪🇨 salia como el texto "EC"**: Windows no dibuja las banderas de dos
  letras. *"que es eso que dice EC NACIONAL se escucha super feo"*. Es un mapa 🗺️.
  ⚠ **Nada de banderas de dos letras en un rotulo**, en ningun juego.

⚠ El e2e no veia ninguna de las dos primeras: comprobaba **el resultado** del arrastre,
no el arrastre. Lo vigila desde ahora [`.planning/gestos-l9t2.js`](.planning/gestos-l9t2.js),
probado en rojo contra el codigo anterior (cantaba **0 px recorridos**).

### ⚰ HISTORIA — la R3 se tachaba APLASTANDO (2026-12-14, SUSTITUIDA)

> Esto describe la version **anterior** de la R3, que ya no existe: hoy se toca la
> palabra marcada (ver «El interruptor de la mentira»). Se deja escrito por la leccion
> del final, que sigue valiendo para cualquier cambio de mano.

*"aqui como que no me agrada eso de arrastra el dedo, porque mejor no solo mantenemos
aplastada la opcion para que se tache?"*. Se mantiene aplastada la frase **520 ms**
(`J9_L9T2_APLASTE`) y mientras tanto una **raya ambar crece** de izquierda a derecha por
dentro: se ve cuanto falta, y soltar antes **no tacha nada**, asi un roce no tacha sin
querer. El **toque seco** sigue siendo el deshacer: DESTACHA.

⚠ El ambar no es decoracion: celeste significa *"aqui va a caer"* y aqui no cae nada.

⚠ Al cambiar el gesto se quedo un `onPointerMove={mover}` llamando a una funcion ya
borrada: la R3 **reventaba entera** al entrar. Lo canto el e2e. Si se cambia una mano,
mirar los tres manejadores del contenedor, no solo el de la pieza.

### 🐛 El cartel se salia segun QUE FRASES tocaran (2026-12-14)

Al meter las ilustraciones, el e2e canto una vez *"R3 SE SALE con el revelado puesto"*
y a la siguiente paso. **No era azar del navegador: era el banco.** La altura del cartel
depende de cuales cuatro frases toquen y de cuantas ganan explicacion, y una sola partida
no dice nada: la sonda nueva [`.planning/cartel-l9t2.js`](.planning/cartel-l9t2.js) repite
el peor caso (las dos falsas INTACTAS en ambar y las dos ciertas TACHADAS en rojo, o sea
las cuatro hablando) y encontro **9 de 14 repartos fuera del carril**, hasta 15 px.

El arreglo no toca ni una frase: **gap 10 → 7** entre frases, **acolchado del cartel
10 → 8** y la pastilla de explicacion a **fontSize 9** con `marginTop: 3`. El reparto mas
alto paso de **451** a **430** de 462.

⚠ **La holgura que queda es de 6 px.** Si se alarga un `correcta:` del banco o se añade
una frase, hay que **volver a correr `cartel-l9t2.js`**, no fiarse del e2e: el e2e juega
un solo reparto y este fallo se le escapo trece veces de catorce.

⚠ Las piezas del e2e (entrar, jugarR1..R3, encuadre) viven desde ahora en
[`.planning/e2e-l9t2-partes.js`](.planning/e2e-l9t2-partes.js), que usan las dos sondas:
dos copias se desincronizan, y una copia desincronizada ya hizo fallar el e2e del Libro 8.

### La R3 se rehizo: el INTERRUPTOR DE LA MENTIRA (2026-12-14)

La version anterior se **tachaba** (primero arrastrando, luego aplastando), y la autora la
corto: *"aqui se me hace muy aburrido"*. Tenia razon de fondo, y no era el gesto: tachar
es decir *"esta si, esta no"* — **un verdadero/falso con otro disfraz**, que es justo lo
que esta prohibido. Lo pobre era la pregunta, no la mano.

Se le enseñaron dos opciones de **tipo distinto** y eligio esta: cada frase lleva **una
palabra marcada que se toca y se da la vuelta**. Ya no se juzga la frase, **se arregla**:
hay que encontrar **donde** esta la mentira, no solo olerla, y al terminar las cuatro
frases se leen **ciertas**.

El banco no cambio de contenido: las falsas ya eran *"la misma frase con una palabra
puesta del reves"*, asi que lo unico que se hizo fue **sacar esa palabra a la luz**. Cada
frase se parte en `antes` · `ini` · `despues`, con su `alt`; la palabra buena es `ini` en
las ciertas y `alt` en las falsas.

⚠ **LAS FRASES CIERTAS TAMBIEN LLEVAN PALABRA MARCADA.** Si solo la llevaran las falsas,
la marca cantaria la respuesta. Tocar la de una cierta la **rompe**, y se vuelve a tocar
para dejarla como estaba.

⚠ **La frase callada se queda GRIS, no verde.** Al revelar, la cierta que se dejo intacta
no se pinta: acertar sin hacer nada no se premia. El primer intento la pintaba de verde
— se vio **mirando la captura**, no midiendo.

⚠ **La palabra que iba se enseña EN LA FRASE**, en una pastilla verde al lado de la que
puso (*"unos pocos → toda la poblacion"*), no en el cartelito de abajo. Es la misma
leccion que la barra verde de la R1: el dato suelto en una pastilla no es una respuesta
en el idioma de la mecanica. Por eso la pastilla ya **no repite la palabra**: solo lleva
el porque.

Los cuatro casos del revelado:

| Lo que hizo | Color | Lo que sale |
|---|---|---|
| Arreglo una falsa | verde ✓ | el dato del libro |
| Dejo una falsa sin arreglar | **ambar** ! | *te falto esta* + el dato (olvidarse no es equivocarse) |
| Rompio una cierta | **rojo** ✗ | *esta frase ya estaba bien* |
| Dejo una cierta intacta | — | **callada** |

⚠ Al cambiar la mano cambio el peor caso de altura: antes solo hablaban los fallos y
ahora pueden hablar **las cuatro frases**, asi que el cartel se salia 16 px. Se ajusto el
acolchado y el `gap` **solo al verificar** (padding `7px 10px`, minHeight 50, gap 5), para
no mover nada mientras se juega. **Hay que volver a correr `cartel-l9t2.js`** ante
cualquier cambio del banco.

⚠ `gestos-l9t2.js` cubre los cuatro gestos nuevos, y uno de ellos es una trampa real:
**tocar fuera de la palabra no cambia nada** (si la frase entera fuese el interruptor, un
roce la romperia).

### Las ilustraciones de la R2 (5)

`assets/kr-<id>.jpg`, cuadradas (1:1), a 46 px en la ficha: `kr-guerra`, `kr-educar`,
`kr-formar`, `kr-fabrica`, `kr-potencia`. Las genero la autora el 2026-12-14 con los
prompts de [`.planning/l9t2-prompts-imagenes.md`](.planning/l9t2-prompts-imagenes.md).
Si falta un `.jpg`, esa ficha sale con su **emoji** y no se rompe nada; el e2e las
avisa aparte de las 404 de verdad.

⚠ **Ninguna lleva caras de personas reales** (regla del repo): son escenas de lejos, de
espaldas o con la cabeza agachada, nunca retratos. Las cinco se comprobaron por **sha1**
(las cinco distintas) **y se miraron una por una**, que es la leccion que dejo el
duplicado de analfabetismo del Libro 4.

Llegaron a **1024 y 2048** (12 MB las cinco) y se redujeron a **256 x 256** con
[`.planning/reducir-kr.ps1`](.planning/reducir-kr.ps1): **100 KB las cinco juntas**. Los
originales **no estan en el repo**: si alguna vez se necesitan grandes, hay que pedirlos
otra vez.

⚠ `kr-guerra` es una calle europea en ruinas, no coreana, y `kr-potencia` una ciudad
asiatica generica: ninguna de las dos situa el pais. A 46 px no se nota y lo que cuenta
es el ESTADO (destruido / prospero), pero si alguna vez se regeneran, conviene pedir el
detalle local.

## Libro 9 · Tema 3 — "La salud en Ecuador: realidad y necesidades"

**13 años · `id: l9-t3` · D.C.D. CS.4.2.19 · libro pp. 63-64 · cuaderno p. 43.**
Tercero y último del Libro 9. Las tres mecánicas las eligió la autora una a una viendo
bocetos ASCII (2026-12-14): la R1 entre tres opciones, la mano de la R2 entre dos y la
R3 entre tres.

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | Los hilos del artículo 32 | **arrastrar el hilo** desde el carrete SALUD hasta la tarjeta | 7 atados + 6 señuelos → 4 + 3 | 4 |
| R2 | El pasillo | **tocar el pasillo** para parar al paciente en su puerta | 3 casos por puerta → 1 de cada | 3 |
| R3 | La lupa del inspector | **arrastrar la lupa** hasta el sitio donde se ve la falta | 9 sitios → 6 en el mural, 3 preguntan | 3 |

4 + 3 + 3 = **10 crudas**: una partida perfecta da 10 ⭐ clavadas, sin escalar.

⚠ **Ninguna mano se repite con los otros dos temas del Libro 9**: el T1 se queda con
*pulsar en orden*, *repartir con + y −* y *colgar en la balanza*; el T2 con *tocar casas*,
*reordenar metiendo en medio* y *tocar la palabra marcada*. Aquí son *tirar un hilo*,
*parar a alguien que pasa* y *recorrer con la lupa*.

### Lo que pone el libro y lo que pone el juego

- **Del libro**: los siete ámbitos que el **art. 32** ata a la salud, las tres clases de
  establecimiento del sistema y las necesidades que la página enumera.
- **Lo pone el juego**: los **señuelos** de la R1 (el cine, los conciertos, los
  videojuegos…), los **casos concretos** de pacientes de la R2 y las **pistas** con que la
  rueda pregunta. Son ejemplos corrientes, no datos: **no afirman ninguna cifra**. Se le
  avisó a la autora antes de construir.

### Decisiones que no hay que volver a abrir

- **La R2 se resuelve leyendo la pantalla**: cada sitio lleva escrito lo que atiende
  (*vacunas, controles y recetas* · *operaciones sencillas y camas* · *máquinas y médicos
  expertos*) y el caso del paciente **viaja con él por el pasillo**. Sin eso la ronda
  exige saberse los niveles de antes (regla 18).
- **SE COLOCA TOCANDO EL SITIO DE ARRIBA, y solo ahí. El pasillo es por donde pasa, no
  donde se elige** (la autora, 2026-12-15). Lo vigila el e2e, probado en rojo.
- **El pasillo es una sola caja LISA**, sin tramos ni marcas. Las dos formas se probaron
  con ella el mismo día: de una pieza no se veía qué tramo era de qué sitio, así que se
  partió en tres cajas alineadas con los sitios — y partido dejaba de parecer un pasillo.
  Se le ofrecieron tres maneras de marcar los tramos sin partirlo (el suelo en tres
  trozos, muescas en el borde, o ninguna) y **eligió ninguna**.
- **Lo que enseña dónde se toca es LA MANITO** 👆, en los tres sitios a la vez. ⚠ En uno
  solo se leería *"mételo aquí"*, y encima sería falso. **Se va con el primer paciente
  colocado**, que ya enseñó el gesto. ⚠ Estuvo primero en los tramos del pasillo y
  **estaba mal**: el rótulo del paciente le pasaba por encima al cruzar, el mismo fallo
  que ya tuvieron los emojis de los tramos. Si se quita la manito, la ronda se queda sin
  ninguna pista de dónde tocar.
- **Ni banda de instrucciones ni hueco dibujado en el sitio.** La banda ámbar del caso y
  el arco de la puerta los quitó la autora el 2026-12-15: el arco era un rectángulo con
  dos esquinas redondas y dos rectas, y las fichas con foto se le salían por dentro.
- **Al verificar desaparece el pasillo y los sitios CRECEN lo que suelta**, así la ronda
  mide lo mismo antes y después. Lo mismo **cuando ya no camina nadie**: vacío se quedaba
  un marco de rayas con nada dentro.
- **La ✕ de quitar NO se pega al texto**: va en un botón redondo en la esquina de la
  ficha. Pegada detrás del caso se leía como parte de la frase (*"necesita una receta ✕"*).
- **Lo que está bien lleva su ✓, en las tres rondas**, y sin sermón: el texto largo se lo
  quedan el fallo y el «te faltó». ⚠ No contradice *"acertar sin hacer nada no se premia"*:
  el ✓ es de lo que el chico **colocó** y estaba bien.
- **El enunciado manda y el bocadillo explica el gesto: nada de banda de instrucciones.**
  La R1 llevaba una banda que decía *"Tira 4 hilos desde la salud"* y la autora la quitó
  el 2026-12-15: *"el enunciado dice qué hacer y el bocadillo cómo, es suficiente"*.
  Cuántos hilos quedan lo dice el propio carrete (*1 de 4 hilos*). ⚠ Las bandas que
  **quedan** en el juego llevan **datos** (el caso del paciente, las cifras, la regla del
  reparto), nunca instrucciones.
- **El LABORATORIO de la R3 está bien, a propósito.** Si los seis cuadros estuvieran
  rotos, mirar no serviría: bastaría con descartar. Cada partida lleva siempre un sitio sano.
- **Lo que se LEE en cada cuadro es la escena, no el nombre de la falla.** Si el cuadro
  dijera "faltan medicinas", la ronda sería cazar la palabra repetida (la lección del acta
  del Libro 4).
- **La lupa descansa en el CRUCE de los pasillos entre cuadros.** Soltándola donde cayó
  tapaba el rótulo del sitio recién elegido; en el cruce solo pisa esquinas vacías.
- **Un cuadro puede ser las dos cosas**: el sitio bueno de un cartel y el equivocado de
  otro. Manda ser bueno, y el fallo lo cuenta el cartel, que sabe de qué pregunta habla.
  ⚠ Con un `indexOf` por cuadro, el fallo salía pintado de **verde**.

### 🐛 El aviso heredaba la última zancada (2026-12-15)

*"Mira el ya puedes verificar, debería estar en el centro; así como sale está súper
feo."* Y no estaba centrado: salía **35 px a la izquierda**, exactamente en los dos
intentos (en flujo y con `absolute` a los cuatro lados), que es lo que delató la causa.

**React REAPROVECHABA el nodo del que caminaba.** El andarín y el aviso eran dos `<div>`
hermanos en la misma posición del árbol, así que React no creaba uno nuevo: reusaba el
mismo elemento — **con el `transform` que el rAF le había puesto a mano**. El aviso
heredaba la última zancada del paciente.

Se arregla con **`key` distinta** en cada uno (`key="andarin"` / `key="aviso"`): nodo
nuevo y limpio. ⚠ Regla para cualquier ronda que mueva un nodo fuera de React: **lo que
venga después en ese hueco necesita su propia `key`**, o arrastra el estilo del anterior.

### Lo que la autora corrigió mirando la R2 (2026-12-15)

- **El paciente anda DESPACIO y sin pararse**: 15 segundos de punta a punta. De corrido
  en 7 s la foto no daba tiempo a mirarla; se probó **a tramos, parándose dos segundos**, y
  lo cortó en el acto (*"no me gusta que se detenga tanto tiempo"*). ⚠ Ya se probaron las
  tres velocidades: la buena es lenta y continua.
- **La foto no se sale del pasillo**: antes avanzaba hasta el borde y se cortaba, por eso
  "las esquinas de un lado salían cuadradas". Ahora para en el centro de cada tramo.
- **Fuera el monigote 🧍** que iba al lado de la foto, y **fuera "Ya están los tres
  dentro"**: el aviso de que ya se puede verificar lo da el pasillo, y repetirlo arriba
  sobra. La banda se queda muda **guardando su hueco**, para que el tablero no salte.
- **Los iconos de los tramos solo se dibujan mientras camina alguien**: con el pasillo
  vacío quedaban detrás del aviso.
- **Los nueve textos se reescribieron** (*"se rompió el brazo y que se quede"* y *"un
  médico de esa sola cosa"* le sonaban feos). ⚠ Al reescribirlos hay que mantener que cada
  caso **case con el rótulo de su puerta**, o la ronda se queda sin solución a la vista.

### 🐛 El paseo iba a TIRONES por un Math.round (2026-12-15)

*"Las opciones que se mueven tienen algo que no les deja continuar fluido, se van
deteniendo; es mínimo pero no se ve bien."* Y era real, aunque parezca imposible con un
bucle de `requestAnimationFrame` a 60 cuadros por segundo.

**La causa:** el paseo avanza **~12 px lógicos por segundo** (186 px en 15 s) y el bucle
escribía `translateX(Math.round(x))`. Redondeando a entero, el nodo se queda **quieto
80 ms** y luego pega un salto de 1 px lógico — ~2 px de pantalla a 1920. Un tirar-y-parar
constante.

Se quita el redondeo (`toFixed(2)`) y se usa `translate3d`, que además le da capa propia.

⚠ **Ni un `Math.round` en un nodo que se mueve despacio.** Con 200 px/s el redondeo no se
nota; con 12 px/s es un tic-tac. Lo vigila [`.planning/fluidez-l9t3.js`](.planning/fluidez-l9t3.js),
que graba la x real **cuadro a cuadro** y cuenta en cuántos no se movió. Calibrada en rojo:

| | cuadros quietos | saltos > 0,9 px |
|---|---|---|
| con el `Math.round` | **79,5 %** | 31 |
| sin él | **0 %** | 0 |

### ⚰ HISTORIA — la R3 era una RUEDA (2026-12-15, SUSTITUIDA)

Se giraba un disco hasta dejar la aguja en la respuesta. La autora la cortó: *"me da
vibras de que esta ronda está muy aburrida"*. Tenía razón de fondo y no era el adorno:
una ruleta es **elegir una de seis**, el quiz disfrazado que está prohibido. Eligió la
lupa sobre dos bocetos, avisada de que el visor se parece a la cámara del Libro 8.

Se deja escrito lo que costó, porque vale para cualquier cosa que gire:

- **`atan2` devuelve −180..180**: al cruzar media vuelta el giro pegaba un salto de 360°.
  Hay que **acumular deltas normalizados**, no el ángulo absoluto.
- **La caja de un cuadrado girado 60° crece un 37 %**, así que la ronda se salía del
  carril una partida de cada tres.
- Y la **sonda** tenía su propio bug: medía el radio con la caja del elemento **ya
  girado**, y el ratón se salía del disco. Un fallo del juego y un fallo de la sonda a la
  vez se leen como "falla a ratos".

### Lo que la autora corrigió mirando la R1 y la R3 (2026-12-15)

- **El enunciado de la R1 ya no dice «ata»** (*"no me gusta esa palabra"*): es
  **«¿Con qué otros derechos va unida la salud?»**. El dato no cambia — el art. 32 ata la
  salud a esos siete ámbitos —, cambia cómo se dice.
- **Los tres carteles de la R3 son de PAPEL**, claros y con la letra oscura, frente a los
  cuadros del mural, que son oscuros. Con los dos en oscuro ella no distinguía lo que se
  **pide** de donde se **busca**.
- **La lupa está atada al mural**: no sube a los carteles ni se sale de lado. Sin acotar,
  se podía soltar sobre un cartel, que no es un sitio del hospital.
- **Los cuadros bajaron de 152 a 138 px y la letra subió** (nombre 9,5 → 11, escena
  9 → 10; en los carteles 9,5 → 11,5). ⚠ Al encoger el mural la ronda se quedó en 408 de
  462 y hubo que devolverle el alto a los carteles: **la ronda no puede encoger** respecto
  de las otras dos.
- **«Esa agenda en blanco» (CONSULTAS) no se refería a nada** y era lenguaje de oficina.
  Ahora: *"La puerta del doctor del corazón lleva días cerrada"*. ⚠ Sigue **sin nombrar la
  falla**: si el cuadro dijera "especialistas", la ronda sería cazar la palabra repetida.
- **Los bocadillos, los tres reescritos**, y siempre por lo mismo: decían el QUÉ, que es
  del enunciado. *"Toca la puerta…"* (no hay ninguna puerta en pantalla) → **«Toca el
  lugar que lo puede atender»**; *"Lleva la lupa al sitio donde se nota el problema…"* →
  **«Arrastra la lupa y suéltala en el sitio que elijas»**.

### QA del tema

Las tres rondas usan **431 · 434 · 428** de 462, y la variedad, medida en **40 recargas**,
da **40 · 19 · 30** ejercicios distintos, sin repetir nunca el anterior.

⚠ La **R2 tiene techo 27** (3 casos × 3 sitios) y por eso es la más corta. Para subirlo
hace falta **un caso nuevo por sitio, y cada caso es una ilustración nueva**: no decir que
la R2 tiene variedad de sobra.

### Las ilustraciones de la R2 (9)

`assets/pac-<caso>.jpg`, cuadradas (1:1), a 36-42 px en la ficha del paciente y en el que
camina por el pasillo. Los prompts están en
[`.planning/l9t3-prompts-imagenes.md`](.planning/l9t3-prompts-imagenes.md). Las generó la
autora el 2026-12-15 (*"sería mejor generar imágenes para cada tipo de paciente"*). Si
falta un `.jpg`, esa ficha cae a su **emoji** y no se rompe nada; el e2e avisa aparte de
las 404 de verdad.

⚠ **Ninguna lleva cara de persona**: son primeros planos de un brazo, de una cuna, de una
máquina o de un objeto. Las nueve se comprobaron por **sha1** (las nueve distintas) **y se
miraron una por una**, que es la lección que dejó el duplicado de analfabetismo del Libro 4.

⚠ `pac-receta.jpg` trae el frasco rotulado **en inglés** ("COUGH SYRUP") y la receta con
garabatos en inglés. A 42 px no se lee nada, por eso se deja; si alguna vez se regenera,
pedirlo sin texto.

Llegaron a **~1,7 MB cada una** (15 MB las nueve) y se redujeron a **256 × 256** con
[`.planning/reducir-pac.ps1`](.planning/reducir-pac.ps1): **107 KB las nueve juntas**. Los
originales **no están en el repo**: si alguna vez se necesitan grandes, hay que pedirlos
otra vez.

⚠ **El monigote 🧍 se quitó** el 2026-12-15 (*"que solo se muestre la imagen"*): por el
pasillo camina la foto con el texto del caso al lado, y dentro del sitio la foto va
arriba, a todo el ancho, con el texto debajo. Lo alta que sale depende de **cuántos
pacientes** haya en ese sitio (104 · 70 · 44 px), para que tres quepan sin que crezca.

## Libro 10 · Tema 8 — "Estado y gobierno"

**14 años · `id: l10-t8` · D.C.D. CS.4.3.21 · libro pp. 111-112 · cuaderno pp. 87-88.**
Primero de los dos del Libro 10. Las tres mecánicas las eligió la autora una a una
viendo bocetos ASCII (2026-12-16): *"a"* para la R1, *"la opción B también me gusta"*
para la R2 y *"dale con el despacho de los sellos"* para la R3.

> ⚠ **EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA «TEMA 8» Y SE QUEDA ASÍ**, pero va en el
> **primer botón** del Libro 10 y su clave es `l10-t8`. El número del libro no aparece
> en pantalla. No choca con el juego-11, que del Libro 10 tiene Fronteras, Estados
> nacionales y Dictaduras.

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | La mesa del Estado | **arrastrar el tablón** hasta la pata que le toca | 4 elementos → los 4 | 4 |
| R2 | El relevo | **empujar la ficha** arriba (se queda) o abajo (se va) | 6 + 5 → 3 + 3 | 3 |
| R3 | El despacho de los cinco sellos | **apretar el sello** sobre el documento | 5 funciones → 2 | 2 |

4 + 3 + 2 = **9 crudas**; el motor escala y una partida perfecta da **10 ⭐**.
⚠ **La R2 reparte SEIS fichas y vale 3**: una estrella por cada dos aciertos.
⚠ **La R3 reparte DOS documentos y vale 2**: una estrella por documento.

⚠ **Las tres manos son nuevas en TODO el juego.** Lo ya gastado: arrastrar a un sitio,
tocar y elegir, girar, estirar, ordenar, trazar un cable, sacar de la mesa, repartir
con + y −, colgar en la balanza, parar al que pasa y recorrer con la lupa.

### Lo que pone el libro y lo que pone el juego

**Todo el contenido es del libro.** Las definiciones de la R1 son las cuatro del
cuaderno p. 87 **tal cual**, y los documentos de la R3 son las descripciones literales
de las cinco funciones (libro p. 111 / cuaderno act. 2). Lo del juego es el envoltorio:
la mesa, la cinta y el despacho.

⚠ **Las fichas de la R2 llevan escrita en pantalla la palabra que las decide**
(*anual: se elabora cada año*, *nombradas por este gobierno*). Sin esa línea la ronda se
resolvería adivinando: el libro dice que el gobierno es pasajero, pero no va cosa por
cosa (regla 18).

### Decisiones que no hay que volver a abrir

- **Las cuatro patas de la R1 se reparten SIEMPRE** (son cuatro elementos y cuatro
  patas): la variedad está en el **orden**, y `j9L10T8R1Build` guarda la firma del
  reparto anterior para no repetirlo. Medido: 38 de 40 recargas distintas.
- **DOS documentos en la R3, no tres** (la autora, 2026-12-16). Su techo son **10
  parejas** (todas las de 5 funciones). No decir que tiene variedad de sobra.
- **El sello se queda A LA VISTA 850 ms antes de que entre el siguiente expediente**
  (`J9_L10T8_POSADO`). ⚠ Por eso el documento abierto es **estado** (`activo`) y no se
  deduce de los sellos puestos: dedujéndolo, el papel cambiaba en el mismo instante del
  sello y el chico nunca veía el suyo caer. Lo pidió la autora: *"cuando selecciono que
  se vaya el sello a donde dice aquí va el sello y pase al siguiente documento"*.
- **La tinta del sello es ÁMBAR, no roja.** Un sello rojo antes de ¡VERIFICAR! se lee
  como *"esto está mal"*, y nada puede juzgar antes de verificar.
- **LA PATA ES ESTRECHA (60 px) Y EL TEXTO SE QUEDA EN EL TABLÓN.** La primera versión
  metía la definición entera dentro de la pata, así que la pata medía 103 y cuatro patas
  de 103 ocupan la fila completa: la mesa parecía una barra con cuatro cajas debajo. La
  autora lo cortó (*"no parece mesa"*). Ahora la pata solo lleva **el nombre**, hay
  **voladizo** del mesón a los lados, **suelo** que no gira con la mesa, y la definición
  se lee en el tablón.
- **EL TABLÓN COLOCADO NO SE VA DE LA BANDEJA**: se queda en ámbar con la pastilla de a
  qué pata fue (*→ POBLACIÓN*). Antes desaparecía y la mitad de abajo quedaba en ranuras
  vacías — *"cuando ya ubico los tablones queda abajo todo vacío y feo"*. Así la bandeja
  mide **siempre lo mismo y llena**, y además se puede repasar lo elegido.
- **Al verificar NO se estira nada.** Hubo una versión en que la bandeja desaparecía y
  las patas crecían hasta 314: la autora la rechazó (*"cuando se verifica se extienden
  las patas hasta abajo, esto peor, está más feo"*). El revelado va en la pata (✓ / ✗) y
  en el tablón (*✓ POBLACIÓN* / *✗ iba en TERRITORIO*).
- **El mesón es NOGAL OSCURO y los tablones PINO CLARO.** Iban del mismo color y no se
  distinguían (*"el color del mesón no me agrada, hazlo diferente al de los tablones"*).
- **La COLUMNA entera (113 px) recibe el tablón, no la pata visible (60 px)**: apuntar a
  60 px es incómodo. La pata que se ve es solo el dibujo.
- **UN TABLÓN COLOCADO SE PUEDE LLEVAR A OTRA PATA**, y si esa está ocupada **las dos se
  intercambian** — lo mismo que el Libro 4 · Tema 3. Lo pidió la autora el 2026-12-16
  (*"si quiero arrastrar entre patas luego de que lo coloqué se debe poder"*). Soltarlo
  fuera de la mesa lo deja sin colocar. ⚠ Lo vigila `e2e-l10t8.js` yendo y volviendo
  (así la partida perfecta queda como estaba), **calibrado en rojo**: con el gesto
  desactivado canta *"arrastrar de pata a pata NO intercambia"*.
- **La pastilla del tablón colocado va en ÁMBAR SÓLIDO** (`#d79a2b`, letra oscura) y dice
  *EN POBLACIÓN*. Translúcida sobre el pino claro no se notaba cuál ya estaba puesto.
- **El botón de sacar NO va en la pata**: en 60 px de ancho era diminuto y feo (*"esas ✕
  que tenemos en las patas están bien feas"*). Va en la bandeja, al lado de la pastilla,
  donde hay sitio para que sea un botón de verdad. ⚠ Tocar el tablón entero ya **no**
  lo saca: se quitaba sin querer al intentar leerlo.
- **Las franjas de la R2 llevan SEIS ranuras cada una**, llenas o no. Vacías eran dos
  cajones enormes con un rótulo flotando en medio. Las ranuras son además lo que se
  enciende en **celeste** mientras el dedo apunta.
- **La cinta vacía se queda en una banda fina (30 px) y las franjas se reparten lo que
  suelta**: un rectángulo grande y vacío en medio se ve feo, y el tablero mide igual.
  Mientras se juega, vacía dice *"ya puedes verificar"* en ámbar — el hueco que se vacía
  no se queda mudo.
- **Fuera a propósito:** las fotos del libro (banderas de la ONU y el Palacio de
  Carondelet: edificios y personas reales), el QR, la encuesta del cuaderno p. 88, la
  Actividad IA y la coevaluación — todas de respuesta abierta.

### ⚠ El bundle pasó de 500 KB y Babel avisa por consola

Al entrar el Tema 8, el `<script babel>` cruzó los 500 KB y Babel escribe
`[BABEL] Note: The code generator has deoptimised the styling…`. **No rompe nada** —es
un aviso de rendimiento del compilador en el navegador—, pero las sondas lo contaban
como error de consola y ponían en rojo **los seis temas**, no solo el nuevo. Está
filtrado en los `e2e-*.js`. ⚠ Si algún día el juego va lento al abrir, este aviso es el
sitio por donde empezar a mirar.

### 🐛 La escala del arrastre se calculaba con 452, no con 470

El contenedor de una ronda ocupa **el carril entero (470)**, no el ancho de sus bloques
(452). Las dos rondas de arrastre dividían por 452 al pasar de píxeles de pantalla a
lógicos, así que **el tablón en la mano iba un 4 % desviado** del dedo. Hay una constante
`J9_L10T8_CARRIL = 470` para que no vuelva a confundirse.

### Tres defectos que solo salieron MIRANDO las capturas

Las sondas estaban en verde en los tres casos:

- **La bandeja de la R1 era media pantalla de cajas vacías** que decían *"tablón
  colocado"*. Dos intentos más tarde (ranuras mudas, y la bandeja desapareciendo al
  verificar) la autora siguió sin darlo por bueno: lo que funcionó fue **dejar el tablón
  dentro de la bandeja** con su pastilla de destino.
- **La cuarta ficha de la R2 se salía cortada** de la franja: con 146 × 64 no caben dos
  filas. Pasaron a **140 × 52, tres por fila**, que es lo que hace falta para que las
  seis quepan en un solo lado.
- **El sellero de la R3 se partía 2 + 2 + 1**: tres sellos de 146 suman 454 sobre 452 y
  el flex los bajaba de fila. Con **142** caben los tres.
- Y uno más, al empujar: **la ficha se cortaba al salir de la cinta**, que recorta por
  dentro. La cinta pasa a `overflow: visible` mientras dura el arrastre.

### 🐛 La mesa se quedaba CHUECA con los cuatro tablones puestos (2026-12-16)

La autora pidió que la mesa **se enderece en cuanto están los cuatro tablones**, acierte
o no, y que solo vuelva a vencerse al ¡VERIFICAR! si alguno está mal calzado. Se escribió
`giro = calzadas === 4 ? 0 : -1.4` … y la mesa siguió torcida: *"ya puse las opciones y
aún aparece chueco"*.

**La causa:** la mesa lleva además la animación `j9l10t8Coja`, y **una animación CSS gana
al `transform` en línea**. El ángulo estaba bien calculado y no pintaba nada. Ahora la
animación se apaga también cuando `calzadas === 4`, y la transición la lleva a recto.

⚠ **Si se vuelve a tocar el giro de la mesa, apagar antes la animación.** Un ángulo
correcto no se ve si hay un `animation` encima.

⚠ Enderezarse **no es un veredicto**: dice *"ya no falta ninguno"*, no *"están bien"*.

⚠ Lo vigila `e2e-l10t8.js` midiendo el **transform real** del `[data-qa=mesa]`, no la
variable — ese era justo el fallo. Calibrado en rojo con la animación siempre puesta:
cantaba **−1,38°**; el umbral es 0,2°.

### QA del tema

Las tres rondas usan **426 · 408 · 395** de 462, y la variedad, medida en **40
recargas**, da **39 · 35 · 9** ejercicios distintos, sin repetir nunca el anterior.

### Ilustraciones: ninguna, y es a propósito

Las tres rondas son de **madera, papel y tinta**: lo que hay que leer son frases del
libro, y una imagen al lado competiría con el texto. La autora ofreció generarlas
(2026-12-16) y se le dijo que no hacían falta.

## QA

```bash
node .planning/e2e-l10t2.js         # Libro 10 T2: 10/10, fallada, inicial/jugado/revelado caben
node .planning/variedad-l10t2.js    # Libro 10 T2: recargar no repite el ejercicio anterior
node .planning/fotos-l10t2.js       # Libro 10 T2: nueve capturas para MIRARLAS
node .planning/e2e-l10t8.js         # Libro 10 T8: 10/10, fallada, encuadre, revelado, no encoge
node .planning/variedad-l10t8.js    # Libro 10 T8: recargar no repite el ejercicio anterior
node .planning/fotos-l10t8.js       # Libro 10 T8: capturas de las tres rondas, para MIRARLAS
node .planning/e2e-l9t3.js          # Libro 9 T3: 10/10, fallada, encuadre, revelado, no encoge
node .planning/variedad-l9t3.js     # Libro 9 T3: recargar no repite el ejercicio anterior (40 tiradas)
node .planning/fluidez-l9t3.js      # Libro 9 T3 R2: el paseo no va a tirones
node .planning/e2e-l9t2.js          # Libro 9 T2: 10/10, fallada, revelado visible, no encoge
node .planning/variedad-l9t2.js     # Libro 9 T2: R2 y R3 no repiten el ejercicio anterior
node .planning/cartel-l9t2.js       # Libro 9 T2 R3: el revelado cabe con CUALQUIER reparto
node .planning/gestos-l9t2.js       # Libro 9 T2: la ficha sigue al dedo y aplastar tacha
node .planning/e2e-l9t1.js          # Libro 9 T1: 10/10, fallada, nada verde antes de verificar
node .planning/variedad-l9t1.js     # Libro 9 T1: recargar no repite el ejercicio anterior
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

⚠ **Las sondas miden sobre el DOM real**, en píxeles lógicos del lienzo 900×540, no
sobre capturas.

⚠ **`page.screenshot` SÍ funciona en esta máquina** (comprobado el 2026-12-14 con las
nueve capturas del Libro 9 · Tema 1). La nota antigua decía lo contrario. Las sondas no
capturan porque no lo necesitan, pero **mirar las capturas encuentra cosas que ninguna
medida encuentra**: los tres defectos del Tema 1 salieron así, con el e2e en verde.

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

## El cartel de resultado dura 2 s (2026-12-16)

*"Siento que la pantalla en donde sale ups se está demorando mucho."* Se midió: no se
había alargado nada — esos tiempos están igual desde que nació el juego-9. Lo que pasa es
que **las 21 rondas del juego son `lento: true`**, y en modo lento el cartel duraba 2,8 s
acertando y 3,0 s fallando.

Ahora **el cartel dura 2 s** en las rondas lentas, acierte o falle.

| | Hasta que sale el cartel | Cartel | Total |
|---|:--:|:--:|:--:|
| ¡EXCELENTE! | 1,2 s | **2,0 s** | 3,2 s |
| ¡UPS! | 2,6 s | **2,0 s** | 4,6 s |

⚠ **Lo de ANTES del cartel no se tocó, a propósito.** Esos 2,6 s son el rato en que se
mira el revelado — la barra verde de la R1 del T2, la palabra que iba de su R3, el ✓ de
cada sitio del T3 —, que es lo que la ronda tiene que explicar. Si alguna vez vuelve a
parecer largo, ahí es donde hay que mirar, no en el cartel.

⚠ Vive en `orquestador.jsx`, así que vale para **los siete temas**: no se puede bajar
solo en uno sin que el juego cambie de ritmo a mitad de partida.

## Invariantes EDINUN que manda este juego

- Fallar **no baja** el progreso ya ganado.
- **Nada de verde ni rojo antes de ¡VERIFICAR!**: ámbar = "esto puse yo",
  celeste = "aquí va a caer". Todo lo colocado se puede quitar.
- **Enunciado = QUÉ · Bocadillo = CÓMO.** Nunca al revés.
- **El bocadillo no cambia durante la partida** (nada de `say()` con texto).
- **Nada de texto debajo del ejercicio.**
- Salir y reiniciar, siempre con modal.
- Sin jerga: las cosas se llaman como las llama el chico.

## Libro 10 · Tema 2 — "Países desarrollados y en vías de desarrollo"

**14 años · `id: l10-t2` · D.C.D. CS.4.1.59 · libro pp. 146-148 · cuaderno pp. 113-114.**
Segundo de los dos del Libro 10 (el primero, `l10-t8` "Estado y gobierno", lo hizo una
sesión paralela el mismo día). Las tres mecánicas se le enseñaron a la autora como
bocetos ASCII el 2026-12-16 y respondió **«me gustan todas»**, así que las tres se
quedaron, una por cada bloque del tema y **en el orden del libro**.

| # | Ronda | Mano | Banco → reparte | ⭐ |
|---|---|---|---|---|
| R1 | La grúa del despegue | **apilar** la etapa en su piso | 10 parejas de pisos regalados → 1 | 3 |
| R2 | Las dos caras de la moneda | **tocar** un rasgo y **tocar** su contrario | 8 pares → 3 | 3 |
| R3 | La ruta del cargamento | **conducir la grúa** y soltar sobre el muelle | 8 cargamentos → 3 | 3 |

3 + 3 + 3 = **9 crudas**; el motor escala y una partida perfecta da **10 ⭐**.

### ⚠ EL CHOQUE DE MANOS CON EL TEMA 1 (la R3 ya se cambió; la R1 NO)

La regla del juego es que **dentro de un libro no se repite una sola mano**, y el Tema 1
se estaba construyendo a la vez en otra sesión, así que no se pudo comprobar antes.
Comprobado al terminar, **chocan**:

| | Tema 1 (`l10-t8`) | Tema 2 (`l10-t2`) |
|---|---|---|
| R1 | meter el tablón a presión en la pata | **apilar la etapa en el piso** |
| R2 | empujar arriba / abajo | tocar un rasgo y su contrario |
| R3 | estampar el sello | conducir la grúa y soltar |

Desnudas, *meter el tablón*, *apilar la etapa* y *lanzar la caja* eran **la misma mano**:
agarrar una pieza y soltarla en un sitio.

✅ **La R3 se cambió el 2026-12-16, a eleccion de la autora.** Ya no se transporta la
caja: **se conduce la grúa**. El cargamento cuelga de un cable, el carro corre por un
raíl sobre los muelles y al soltar la caja CAE en el que tenga debajo. El respaldo a
toques (tocar el muelle lleva la grúa hasta él) sigue ahí. Con eso, dentro de este tema
las tres manos son distintas.

⚠ **LO QUE SIGUE ABIERTO: la R1 de los dos temas.** *Meter el tablón en la pata* y
*apilar la etapa en el piso* se siguen pareciendo. La autora decidió cambiar solo la R3;
si alguna vez le suena repetido al jugar los dos temas seguidos, **lo que se cambia es
esta R1**, no el contenido — como se hizo con la R2 y con la R3.

### Decisiones que no hay que volver a abrir

- **La semiperiferia SE VE pero nunca es la respuesta.** El libro dice que los
  semiperiféricos "exportan bienes, herramientas y materiales al centro, mientras
  importan bienes manufacturados de la periferia", y leída al pie de la letra esa frase
  es confusa (lo normal sería al revés). Antes que jugar una ruta dudosa o corregir al
  libro, se juega solo periferia ↔ centro. Su muelle lo dice: *"Aquí no atraca ningún
  cargamento"*. Mismo criterio que el Vice prefecto del Libro 4.
- **El gráfico de consumo de la p. 148 (×1,4 · ×1,9 · ×2,5 · ×4,1) NO se usa**: no dice
  qué compara exactamente, así que rotularlo sería inventarlo (regla 10).
- **El ejercicio 1 del cuaderno queda fuera**: es un test de a/b/c/d/e.
- **La R2 no es clasificar en dos columnas**, que es lo que la autora rechaza en bloque:
  pregunta por el **contrario exacto**, y hay rasgos de la misma columna como señuelo.
- **La cara que enseña cada moneda se sortea.** Si arriba fuese siempre la de
  "Desarrollados", se resolvería buscando lo negativo, sin leer.
- **Los ocho cargamentos los pone el juego**, no el libro, y **no afirman ninguna cifra**.
  Cada caja dice lo que es (*"troncos recién cortados"*, *"coche salido de la cadena de
  montaje"*) y cada muelle lo que el libro dice de él: se resuelve leyendo (regla 18).
- **Las tres cajas de la R3 nunca van todas al mismo muelle**: si no, se sueltan las tres
  en el mismo sitio sin leer ninguna.

### Lo que salió MIRANDO, con las sondas en verde

Las medidas daban todo correcto mientras pasaba esto:

- **El enunciado tapaba el bloque RONDA en la R1.** El contenido sumaba 511 px en un
  carril de 462 y el flex lo desbordaba por arriba. Se arregló pasando la ciudad de
  panel propio (102 px) a **fondo CSS de la torre** (0 px de alto). ⚠ Misma lección que
  el mapa del juego-14: una imagen que solo ambienta va de fondo, no en un `<img>`.
- **Las definiciones del libro se cortaban con puntos suspensivos**, y la ronda se
  resuelve leyéndolas. Ahora van en dos líneas en el piso y en tres en la bandeja.

### ⚠ Las dos lagunas que tenía la sonda (valen para cualquier tema)

`e2e-l10t2.js` medía el encuadre **solo con la ronda jugada**, y así no veía ni esto:

1. **El estado INICIAL**, con la bandeja llena, que es más alto: la R2 se salía **18 px**
   y la R3 **88 px** nada más entrar.
2. **El revelado**, que al repartirse otra vez crecía: la R2 llegaba a **467 de 462**.

Las dos comprobaciones están ahora en la sonda y **las dos se probaron en rojo** antes de
darlas por buenas. Si se añade un tema, que las lleve: medir solo el estado de en medio
deja pasar los dos que la autora caza a ojo.

### La variedad, medida

En 14 recargas (`variedad-l10t2.js`): **10 · 14 · 14** repartos distintos, sin repetir
nunca el anterior.

⚠ La R1 empezó dando **5 de 14** porque sorteaba los dos pisos regalados por separado.
Ahora sortea **la pareja entera** de un banco con las diez combinaciones (cap 9) y da las
diez. Con bancos pequeños, sortear elemento a elemento convierte el reparto en una rueda.

### Las ilustraciones (13)

- **R1 — `assets/dev-1..5.jpg`** (16:9): el **mismo valle desde el mismo sitio** en las
  cinco etapas, de aldea agraria a ciudad de consumo. Van de fondo de la torre con un
  velo oscuro encima. A **640 × 360**.
- **R3 — `assets/carg-*.jpg`** (1:1): café, cacao, cobre y madera (materias primas) y
  tractor, brazo robot, automóvil y aparatos (ya fabricados). A **256 × 256**.

Las generó la autora el 2026-12-16. Llegaron a 34 MB y se redujeron a **477 KB** con
[`.planning/reducir-l10t2.ps1`](.planning/reducir-l10t2.ps1). Los originales **no están
en el repo**. Las trece se comprobaron por **sha1** (las trece distintas) **y se miraron
una por una**; ninguna lleva cara de persona ni marca comercial. Si falta un `.jpg`, esa
ficha sale sin imagen y no se rompe nada; el e2e avisa de las 404.
