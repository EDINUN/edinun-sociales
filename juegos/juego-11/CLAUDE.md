# CLAUDE.md — juego-11 "Estudios Sociales · Libros 4, 8, 9 y 10"

## Project

Carpeta autocontenida del repo `edinun-sociales`. Juego **multi-LIBRO**: el Home tiene
**dos niveles** (Libro → Tema), como `juego-6` y `juego-12`. Guía **Sisa**, por el ciclo
del elenco (`memory/orden-personajes.md`: 11 mod 4 = 3), **no por temática**.

> ⚠️ **Título PROVISIONAL: "Estudios Sociales · Libros 4, 8, 9 y 10"**, puesto para poder
> registrar el juego en el landing. Cuando la autora fije el definitivo hay que cambiarlo
> en 3 sitios: hero de `screens.jsx`, `<title>` de **ambos** HTML y el array `GAMES` del
> landing.

### Estructura que fijó la autora

| Libro | Temas | Gradiente (por POSICIÓN) | Edad | Estado |
|---|:--:|---|:--:|---|
| **Libro 4** | 1 | 1º naranja | **8** | ✅ 3 rondas · 12 ⭐ |
| **Libro 8** | 1 | 2º amarillo | **12** | ✅ 3 rondas · 9 ⭐ |
| **Libro 9** | 2 | 3º azul | **13** | ✅ los dos temas · 9 ⭐ y 11 ⭐ |
| **Libro 10** | 3 | 4º violeta | **14** | ✅ los tres temas · 10 ⭐ cada uno |

| Libro · Tema | id | Edad | Estado |
|---|---|:--:|---|
| **4 · 2. Ecuador y América** (D.C.D. CS.2.2.17 / 18 / 19) | `l4-t2` | **8** | ✅ 3 rondas · 12 ⭐ |
| **8 · 4. Las Américas y su geografía** (D.C.D. CS.4.2.7 / 4.2.8) | `l8-t4` | **12** | ✅ 3 rondas · 9 ⭐ |
| **9 · 2. Proyectos de integración en América** (D.C.D. CS.4.1.38) | `l9-t1` | **13** | ✅ 3 rondas · 9 ⭐ |
| **9 · 1. El sentido de las revoluciones independentistas de América Latina** (D.C.D. CS.4.1.35) | `l9-t2` | **13** | ✅ 3 rondas · 11 ⭐ |
| **10 · Tema 1 del juego · Tema 3 del libro: Estados nacionales latinoamericanos** (D.C.D. CS.4.1.42) | `l10-t1` | **14** | ✅ 3 rondas · 10 ⭐ |
| **10 · Tema 2 del juego · Tema 2 del libro: Fronteras en América Latina** (D.C.D. CS.4.1.44) | `l10-t2` | **14** | ✅ 3 rondas · 10 ⭐ |
| **10 · Tema 3 del juego · Tema 4 del libro: Dictaduras en Latinoamérica** (D.C.D. CS.4.1.56) | `l10-t3` | **14** | ✅ 3 rondas · 10 ⭐ |

✅ **El orden del Libro 10 lo fijó la autora el 2026-12-08:** *"este es el tema 2 y punto,
debe aparecer en el segundo botón del libro 10"*. **"Fronteras en América Latina" va en el
segundo botón** y no se reordena por página ni por código de destreza. Queda zanjado: no
volver a abrir el debate de las unidades.

Dato de contexto, por si vuelve a salir: "Estados nacionales" se rotula **TEMA 3** (p. 21,
CS.4.1.42) y "Fronteras", **TEMA 2** (p. 45, CS.4.1.44).

⚠ **Los libros sin material salen APAGADOS** (`temas: []` en `screens.jsx`): nunca un
botón que lleva a una pantalla vacía. Al llegar su contenido se rellena su array y se
implementa la mecánica.

✅ **El Libro 10 ESTRENÓ su segundo tema el 2026-12-08**, y con él los cinco QA del
Tema 1 (`e2e-l10t1.js`, `espacios-l10t1.js`, `huecos-l10t1.js`, `variedad-l10t1.js` y
`humo-l10t1.js`) pasaron a elegir el tema antes de ENTRAR, que es justo lo que avisa el
párrafo de abajo.

⚠ **Cuando un libro estrene su SEGUNDO tema**, al entrar habrá que elegir uno: con más de
un tema `openLibro` no preselecciona y ENTRAR queda apagado. **Hay que revisar entonces
todos los scripts de QA de sus temas anteriores**, que entraban directos. Es el tropiezo
que se repitió dos veces en juego-12.

⚠ **ESTE JUEGO SE SALE DEL RANGO DE EDAD DEL REPO.** Lo más alto hasta ahora eran los 11
años del Libro 7. Aquí conviven **8 años (Libro 4)** con **12, 13 y 14**. Cada tema lleva
su propio registro visual; **no uniformar a ciegas**.

### ⚠ La regla que manda: los juegos del mismo libro deben ser DIFERENTES

La pidió la autora explícitamente al empezar el juego.

| Libro | Rondas | Verbos que deben ser distintos entre sí |
|---|:--:|---|
| 4 | 3 | 3 |
| 8 | 3 | 3 |
| 9 | 6 | **los 6** |
| 10 | 9 | **los 9** |

Entre libros distintos **sí** se puede reutilizar un gesto con otro contenido. El Libro 10
es el exigente: es probable que en su tercer tema haya que **inventar** una mecánica en
vez de reciclar — se propone en boceto ASCII y se espera el OK antes de construir.

**Inventario de verbos** (mantenerlo al día; está también en el design-doc):

| Libro · Tema | R1 | R2 | R3 |
|---|---|---|---|
| **4 · T2** | deslizar una línea | trazar una ruta continua | encajar piezas |
| **8 · T4** | colocar rótulos sobre un mapa | volcar una balanza | buscar con una lupa |
| **9 · T1** | estampar un sello | componer una sigla | pintar tocando |
| **9 · T2** | mover palancas | ordenar en el tiempo | tirar de un bloque |
| **10 · T1** | girar una llave | empujar dos mitades hasta que se encuentran | pintar zonas del mapa con un pincel |
| **10 · T2** | apilar bloques | entregar un trozo de territorio | tender un cable |
| **10 · T3** | colgar una ficha de un gancho | estirar una banda sobre una regla de años | intercambiar dos fichas de dominó tocándolas |

✅ **LOS NUEVE VERBOS DEL LIBRO 10 ESTÁN CERRADOS** (2026-12-09) y son distintos
entre sí. Si algún día se añade un cuarto tema a este libro, hay que inventar tres
manos más: ninguna de estas nueve vale.

> ✅ **EL CHOQUE DEL LIBRO 9 SE RESOLVIÓ el 2026-12-04.** La R1 del Tema 2 arrastra
> una palanca y la R1 del Tema 1 arrastraba un año por una barra: **era la misma mano**.
> Se arregló por el otro lado: la R1 del Tema 1 pasó a **estampar un sello** en uno de
> tres pergaminos ("Los tres documentos"), que no repite a nadie. La barra del tiempo
> desapareció con ella, así que las palancas del Tema 2 se quedan como están.
> La R3 sí se corrigió a tiempo: tocaba para marcar, que es el gesto de la R3 del
> Tema 1, y pasó a **tirar del bloque arrastrándolo**.

Diseño: `.planning/juego-11-design.md`. Audiencia: `memory/audiencia_por_juego.md`.
Preferencias del usuario: `USER.md`.

## Running / bundle

HTML estático (React 18 + Babel Standalone desde unpkg). Sin build ni tests. Tras editar
cualquier `.jsx`, re-empaquetar (concatena los 5 `.jsx` en ambos HTML, idénticos):

```bash
node .planning/bundle.js
```
Invariantes del bundle: ningún `.jsx` con `</scr` + `ipt>` literal **ni siquiera en un
comentario**; reescribe desde `<script type="text/babel">` hasta `</html>`.

⚠ **`game-screens.jsx` se ARMA A PARTIR DE PIEZAS** que viven en `.planning/piezas/`
(`cabecera` + `helpers` + las rondas + `orquestador` + `despacho` +
`resultados`). Editar la pieza y volver a concatenar:

```bash
P=.planning/piezas
cat $P/cabecera.jsx <(echo) $P/helpers.jsx <(echo) \
    $P/rondas-l4t2.jsx <(echo) $P/rondas-l8t4.jsx <(echo) \
    $P/rondas-l9t1.jsx <(echo) $P/rondas-l9t2.jsx <(echo) \
    $P/rondas-l10t1.jsx <(echo) $P/rondas-l10t2.jsx <(echo) \
    $P/rondas-l10t3.jsx <(echo) \
    $P/orquestador.jsx <(echo) $P/despacho.jsx <(echo) \
    $P/resultados.jsx > game-screens.jsx
node .planning/bundle.js
```

⚠ **Cada tema trae su pieza de rondas.** Los **mapas generados YA NO se concatenan**
aquí: desde el 2026-12-02 `bundle.js` los emite en su propio `<script data-mapas="1">`
ANTES del bloque de Babel (`MAPA_FILES` en el bundle). Si se añade un mapa nuevo, va a
esa lista, no a este `cat`.

## Mapas — SIEMPRE de datos reales

**Nunca dibujar un mapa a ojo ni generarlo como imagen.** Todo lo que se pinta sale de
**Natural Earth** (dominio público) y lo genera `.planning/gen-mapas.js`:

```bash
node .planning/gen-mapas.js <ne_50m_admin_0_countries.geojson> <ne_10m_geography_regions_polys.geojson>
```

Escribe `.planning/mapas-generados.js`, que es una pieza más de `game-screens.jsx`.
`.planning/ver-mapas.js` los dibuja en un PNG para mirarlos antes de construir encima.

Lo que produce:

- **R1** — globo **ortográfico** (radio 150) en dos centros. Un paralelo de latitud φ cae
  en la recta horizontal `y = R − R·sin φ`, que es justo el dibujo de la p. 114.
- **R2** — **América del Sur** (240×341) con los **13 países** que nombra el libro. ⚠ La
  **Guayana Francesa no es un país en Natural Earth**: es la parte 9 del multipolígono de
  Francia, y hay que sacarla por caja (si no, entran también Guadalupe y Martinica). Sin
  ella queda un agujero de océano. La **cordillera** sale del polígono `ANDES`
  (featurecla `Range/mtn`) de `ne_10m_geography_regions_polys`.
- **R3** — **mapamundi AMPLIADO Y RECORTADO** a la ventana 170°O–5°O / 83°N–56°S (330×278).
  ⚠ Con el mundo entero a lo ancho del carril, **América Central medía 38 px**: imposible
  de agarrar para un chico de 8 años. Si se vuelve a tocar `ESC`, hay que **volver a medir
  a mano** `J11_SA_FUERA` (los rótulos que van fuera del país): son píxeles, no
  proporciones.

### ⚠ Al revelar, SOLO habla lo que necesita explicación (vale para todo el juego)

Lo pidió la autora el 2026-12-09, primero en el Libro 10 · Tema 2 y después *"revisa
las otras rondas por si tienen lo mismo"*. El criterio es uno y vale para cualquier
ronda nueva:

| Lo que hizo el chico | Qué se ve al verificar |
|---|---|
| Acertó **haciendo algo** | **✓**, y nada más |
| Se equivocó haciendo algo | **✗** en rojo (y, si hace falta, por qué) |
| **Le faltó** hacer algo | **✗** en **ÁMBAR** + **«te faltó»** |
| Acertó **no haciendo nada** | **nada**: ni ✓, ni verde, ni palabras, **ni color en la pieza** |

⚠ La última fila es la que estaba mal en tres sitios. Un ✓ verde sobre algo que el
chico **nunca tocó** lo lee como *"bien hecho"* y no lo es: no hizo nada. Y en el
Libro 9 · Tema 1 era peor todavía — lo acertado y **lo olvidado** se pintaban del
mismo verde, así que no había forma de saber qué le faltó.

⚠ **Y eso incluye el COLOR de la pieza, no solo su rótulo.** La autora volvió sobre
la R2 el mismo día: *"los países que se quedan en el mapa no deberían pintarse de
verde"*. Un territorio que siguió siendo mexicano se pinta ahora **como el resto de
México** — que es justo lo que significa. El verde y el rojo quedan para lo que ella
movió o dejó de mover.

Arreglado en: **L10T2 R1** (bandeja), **L10T2 R2** (mapa y panel), **L9T1 R3** (pintar
la Gran Colombia: el verde es solo de lo que pintó, y lo que faltó va rojo **a rayas**
con «te faltó», para no confundirlo con lo que pintó de más) y **L9T2 R3** (el muro:
el bloque que hacía bien en quedarse ya no lleva borde verde).

⚠ **No es lo mismo que el revelado del Libro 8 · Tema 4**, donde la ficha ganadora sale
verde con ✓ aunque el chico eligiera la otra: ahí **sí eligió**, y ese ✓ es el revelado
que ella misma pidió el 2026-12-01. Se lo planteé y decidió dejarlo.

⚠ **El ámbar no es un adorno: olvidarse no es equivocarse.** El rojo es de lo que el
chico **hizo y estaba mal**; lo que **no llegó a hacer** va en ámbar. Primero se hizo en
rojo y la autora mandó unificarlo el 2026-12-09 — *"unifica el te faltó en ámbar en
todos"* — porque los juegos **6, 10 y 12** ya lo distinguían así. Tono: relleno
`#f2c260`, borde `#c98a1e`, tinta `#4a3608`.

Lo comprueban `revelado-l9t1.js` (R3), `muro-l9t2.js` y `destino-l10t2.js`, las tres
probadas en rojo contra el código anterior.

### El mapa del Libro 8 · Tema 4 — `.planning/gen-mapas-l8.js`

```bash
node .planning/gen-mapas-l8.js <carpeta-con-los-geojson>
node .planning/comprobar-pines-l8.js    # ¿cada chincheta cae sobre su accidente?
```

El mapa de la **R3 (la lupa)** lo genera otro script, porque necesita los países SUELTOS:

```bash
node .planning/gen-mapa-lupa-l8.js <ne_50m_admin_0_countries.geojson>
```

Escribe `.planning/mapa-lupa-l8-generado.js` con `J11_L8_LUPA = {w,h,resto,paises,cajas,anclas}`:
los diez países de la tabla de la p. 97 por separado y el resto de América como contexto.
El **ancla** de cada país (donde va su marca) se saca muestreando su INTERIOR con un
trazado de rayo — el centro de la caja de EE. UU. cae en Canadá por culpa de Alaska.

Escribe `.planning/mapas-l8-generados.js`. Necesita cinco capas de Natural Earth en una
misma carpeta: `ne_50m_admin_0_countries`, `ne_50m_rivers_lake_centerlines`,
`ne_50m_lakes`, `ne_10m_geography_regions_polys` y
`ne_50m_geography_regions_elevation_points`.

- **América entera** en equirectangular, ventana 168°O–32°O / 80°N–58°S, lienzo 430×436.
  ⚠ El techo está en **80°N y no en 74**: con 74 el rótulo del **océano Ártico se salía
  del mapa** por arriba.
- ⚠ **Las 18 chinchetas NO se colocan a ojo** (regla 22). Lagos, cumbres y aguas van a su
  punto; **cordilleras y ríos van al punto más despejado de su PROPIA forma**. El centro
  no sirve: la media de los vértices de los **Andes caía a 11 px del Aconcagua**, que está
  EN los Andes, y las dos chinchetas se pisaban. Y para una mancha tampoco valen sus
  vértices, que están en el BORDE: la **Patagonia** quedaba justo sobre la línea. Por eso
  el interior se **muestrea con una rejilla** y se comprueba con trazado de rayo.
- ⚠ **`comprobar-pines-l8.js` es la prueba de que están bien**, y no mirar un PNG: le
  pregunta al navegador con `isPointInFill` / `isPointInStroke` si cada punto cae dentro
  de su forma, sobre el río, en tierra (cumbres) o en mar abierto (océanos).
- ⚠ **El generador también calcula qué parejas NO pueden coincidir** en una partida, y lo
  hace midiendo la **huella de la pastilla** (92 px de ancho y dos rótulos de alto, por el
  revelado), no la distancia entre los puntos. Medir los puntos dejó pasar **Sierra Madre
  sobre el Misisipi** y el **Orinoco sobre el Atlántico**: el generador decía "ninguna a
  menos de 46 px" y `espacios-l8t4.js` los encontró igual. La lista viaja en el propio
  mapa generado (`choques`) y la ronda la respeta sola.
- ⚠ Fuera del banco: el **lago de Maracaibo**, que Natural Earth no trae como lago (lo
  considera entrante de mar). En su sitio va el **Superior**, que también nombra la p. 94.
  Y el **Tajumulco**, que no está en ninguna capa a esta escala, va con su coordenada
  publicada — que es un dato, no una estimación sobre el dibujo.

⚠ **`page.screenshot` NO FUNCIONA en la máquina de la autora** (falla con *"Unable to
capture screenshot"* hasta en una página vacía), así que `ver-mapas-l8.js` no sirve de
nada ahí y los QA del Libro 8 **no toman capturas**: todo se mide sobre el DOM, que para
esto es más fiable.

## Arquitectura (game-screens.jsx)

`GameScreen` despacha por `app.currentCategory` (el id del tema) y monta **`J11Game`**,
el orquestador único que comparten todos los temas: recibe el arreglo de rondas por prop
y saca de él el nº de rondas. Chrome EDINUN estándar: HUD (logo 64 + ⏱ + ⭐), bloque
**Ronda en `top: 52`** (este juego **no** lleva pastillas de tema), personaje/bocadillo,
columna de acciones con `¡VERIFICAR!` vía `verifyRef` + estado `busy`, overlay
`¡EXCELENTE!/¡UPS!`, modales y reporte imprimible.

**Carril de la ronda: 470×462** (`top:60, bottom:18, left:215, right:215`).
⚠ A la derecha solo hay **47 px** de aire antes de la columna de botones, y a la izquierda
el nombre de la guía llega hasta **x=228**. Por eso el pie de cada ronda mide **410, no
452**: a 452 pisaba el nombre de Sisa, y lo cazó `espacios-l4t2.js`.

### Libro 4 · Tema 2 — `L4T2_ROUNDS` (3 rondas, 3 verbos)

Material: libro pp. 114-119 + cuaderno pp. 103-104. **⭐ 2 + 4 + 6 = 12.**

- **R1 `L4T2R1Globo` — DESLIZAR una línea hasta su sitio + ¡VERIFICAR!.** El globo llega
  con las **franjas de clima pintadas** (como la p. 114) pero **sin rótulos**, y dos
  líneas caen fuera de sitio. La respuesta es **CUÁNTO, no CUÁL**: no hay opciones.
  Margen de acierto **9 px** (~3,5° en el ecuador). **+1 ⭐ por línea.**
  - ⚠ **Se resuelve mirando** (regla 18): cada línea es el borde de una franja pintada.
  - ⚠ **EL MERIDIANO DE GREENWICH NO ES ARRASTRABLE**, y es un cambio respecto del boceto
    que aprobó la autora. En un globo con América de frente cae a **0,97 del radio**,
    donde un píxel vale muchos grados: o es imposible de afinar o se acierta sin querer.
    Ponerlo en su propio globo girado obligaba a cambiar de tablero a mitad de ronda y
    dejaba al Ecuador de canto, sin revelado. **Va dibujado y rotulado, fijo**, bajando
    por la derecha — que es como lo dibuja la p. 114. **Se le avisó a la autora.**
  - ⚠ Los **hemisferios solo se tiñen si la Equinoccial está en juego**: es SU línea la
    que parte el mundo, no las otras.
  - Al verificar se enciende el **Ecuador**: una parte pequeña al norte y la mayor parte
    al sur, textual de la p. 114.
  - **Variedad: 2 de 5 líneas → 10 ejercicios.** Cap 2 sobre banco de 5.

- **R2 `L4T2R2Andes` — TRAZAR una ruta continua + ¡VERIFICAR!.** Mapa real de América del
  Sur con la cordillera encima; el dedo baja sin levantarse pisando cada país.
  - ⚠ **El orden es el del libro (p. 115) y NO se toca**: Venezuela, Colombia, Ecuador,
    Perú, Bolivia, Chile, Argentina. Inventar otro orden sería inventar geografía. **La
    variedad viene del TRAMO**: todos los tramos seguidos de 4 a 7 países → **10
    recorridos**, todos ciertos.
  - ⚠ **La ronda vale 4 ⭐ sea cual sea el largo del tramo**, repartidas entre sus países
    (`round(4 · aciertos / largo)`): si no, una partida de 7 valdría casi el doble que una
    de 4 y el tema no sumaría siempre lo mismo.
  - ⚠ **Si el dedo no cae justo encima de un país se coge el más cercano a 13 px.** Hace
    falta **por el Ecuador**: en un mapa de toda Sudamérica es diminuto —que es justo lo
    que enseña el libro— y el respaldo de *tocar* fallaba en el país del que trata el
    juego. Lo cazó el e2e: la partida "perfecta" daba 9 ⭐ en vez de 12.
  - Ámbar mientras se juega; **BORRAR quita el último país, uno a uno**.

- **R3 `L4T2R3Puzzle` — ENCAJAR piezas + ¡VERIFICAR!.** Del "Aplico" del cuaderno p. 103.
  Tres partes de América + **una intrusa** no americana, y después **tres tarjetas de
  países** a la parte donde viven (cuaderno p. 104, ej. 3). **Una sola jugada**: el
  tablero se completa y se verifica una vez. **+1 ⭐ por elemento: 3 + 3 = 6.**
  - ⚠ **Las piezas llevan BORDE DE PAPEL RECORTADO** (trazo crema de 8). Además del aire
    del recortable del cuaderno, es lo que **une las veinte islas del Caribe en UNA pieza
    agarrable**: sin él, América Central salía como confeti.
  - ⚠ **Cada pieza de la bandeja se escala a la MISMA ALTURA**, no con un factor común:
    con factor fijo Nueva Zelanda salía de 10 px y la intrusa dejaba de ser una decisión.
  - ⚠ **GROENLANDIA NO ES UNA PIEZA**: va pintada en el fondo, como en el mapa de la
    p. 119. Ponerla de intrusa castigaría a quien tiene buen instinto geográfico.
  - ⚠ **Para saber sobre qué parte se suelta una tarjeta se mira la FORMA, no la caja**
    (`elementFromPoint`): la caja de América del Norte se traga el istmo, y por cajas una
    tarjeta soltada en Centroamérica se iba a Norteamérica. Y cada parte puesta lleva una
    **zona de agarre ancha con su misma forma**, porque soltar en el mar entre dos islas
    del Caribe no acertaba nada.
  - ⚠ **Variedad:** tres piezas son siempre tres piezas — **es el punto flojo y está
    avisado**. Lo salvan las tarjetas: el libro nombra **29 países** repartidos entre las
    tres partes y cada partida saca tres (una por parte), por 3 intrusas posibles.
  - 🖼️ **Las tres imágenes YA ESTÁN** (`assets/l4t2-norte.jpg` 16:9 · `l4t2-central.jpg`
    16:9 · `l4t2-sur.jpg` 3:4), generadas por la autora el 2026-12-01. **El juego
    funciona sin ellas** (color plano), así que si alguna falta no se rompe nada.
  - ⚠ **El paisaje se encuadra en LA CAJA DE LA PIEZA, no en el tablero entero.**
    Estirado sobre el tablero, a América Central —que mide 62 px de los 330 del mapa—
    le tocaba una tira del 19 % de su imagen: un parche de color, no un paisaje.
  - ⚠ **Optimizadas** con `.planning/optimizar-l4t2.js`: llegaron a ~1300 px y 2,82 MB
    entre las tres, y la pieza mayor se ve a 230 px lógicos. Quedaron en **208 KB**.
    El script respeta la proporción de cada una y **nunca pisa un respaldo existente**.

### ⚠ La peor nota del tema NO es 0, es 3

Para poder pulsar ¡VERIFICAR! en la R3 hay que haber encajado las tres partes, y eso ya
vale 3 ⭐. Una pieza no se puede "fallar", solo no ponerla — y sin ponerlas no se cierra
la ronda. Mismo caso que la R3 del Libro 6 · Tema 3 de juego-12, cuyo suelo es 1.

### Libro 8 · Tema 4 — `L8T4_ROUNDS` (3 rondas, 3 verbos)

Material: libro pp. 94-98 + cuaderno pp. 63-65. **⭐ 3 + 3 + 3 = 9.** **Edad 12**, así que
el registro es otro que el del Libro 4: **menos color y más dato que se lee**. Las tres
rondas se resuelven **leyendo lo que hay en pantalla**, no recordando.

- **R1 `L8T4R1Mapa` — COLOCAR rótulos sobre un mapa + ¡VERIFICAR!.** Mapa de América con
  el **relieve sombreado y los ríos trazados**, seis chinchetas vacías y seis rótulos en
  la bandeja. **+1 ⭐ por cada DOS rótulos acertados** (6 → 3 ⭐).
  - ⚠ **Se resuelve mirando** (regla 18): el relieve y los ríos están pintados a propósito
    —son la pista—, así que la chincheta de un río cae sobre un río y la de una cordillera
    sobre una cresta. Si alguien los quita, la ronda queda rota.
  - ⚠ **Todo se puede quitar** (regla 19): tocar una chincheta ocupada devuelve su rótulo
    **a la mano**, resaltado, listo para soltarlo en otra; **BORRAR saca el último, uno a
    uno**. Hay respaldo táctil: rótulo en la mano + toque en la chincheta.
  - ⚠ **Ámbar mientras se juega; verde/rojo solo al verificar** (regla 20). Al revelar, la
    correcta **grita** en verde bajo la chincheta sin borrar lo que puso el chico, que
    sigue encima (regla 33).
  - ⚠ **El reparto respeta `J11_L8_MAPA.choques`**: las parejas cuyas pastillas se pisan
    nunca salen juntas. El conjunto se arma **entero y se vuelve a tirar** si alguna pareja
    choca — eligiendo de uno en uno se llega a callejones sin salida con 18 parejas
    prohibidas.
  - ⚠ **Variedad:** uno de cada grupo (relieve · ríos · lagos · cumbres · aguas) + un
    sexto. **Cap del FIFO = banco del grupo − 1**, nunca = banco.
  - ⚠ **El mapa mide 330 px de alto** (`J11_L8_MAPA_H`). La cuenta del peor caso
    —bandeja de dos filas— es `116 + MAPA ≤ 462`. Si se toca el enunciado o la bandeja,
    rehacerla y volver a pasar `espacios-l8t4.js` en el estado *"R1 sin colocar"*, que
    es el más alto.
  - ⚠ **Las tres rondas del Libro 8 NO llevan pie.** Yo había puesto una línea bajo la
    mecánica explicando el revelado (*"En verde, el nombre que iba en cada chincheta"*) y
    la autora la mandó quitar el 2026-12-01: no la pidió nadie (regla 30). El revelado se
    explica solo, en el propio dibujo.
  - ⚠ **La bandeja vacía avisa**: al colocar el último rótulo, en el hueco que dejan
    aparece *"Ya están todos. Pulsa ¡VERIFICAR!"*. Lo pidió la autora el 2026-12-01; es
    un AVISO, no una corrección — no dice si están bien puestos.
  - ⚠ **Un rótulo YA PUESTO se vuelve a arrastrar** y salta de una chincheta a otra sin
    pasar por la bandeja (lo pidió la autora el 2026-12-01). Un **toque seco** sobre la
    chincheta (bajar y subir sin mover, umbral de 7 px) lo devuelve a la bandeja: sin ese
    umbral la chincheta de origen queda bajo el dedo al soltar y se lo traga otra vez.
    Lo comprueba `mover-rotulos-l8t4.js`.

- **R2 `L8T4R2Balanzas` — VOLCAR una balanza + ¡VERIFICAR!.** Tres balanzas con dos fichas
  de datos cada una; se inclina hacia el que gana. **Una sola jugada**: se completan las
  tres y se verifica una vez (regla 8). **+1 ⭐ por balanza.**
  - ⚠ **Se resuelve leyendo**: la cifra está en la ficha, no hay que saberla.
  - ⚠ **Hay un duelo de sentido invertido**: en *mortalidad infantil más BAJA* gana el
    número menor. El rótulo lo dice con todas las letras, y esa rama hay que probarla a
    propósito (regla 13), no esperar a que salga por azar.
  - ⚠ **Al revelar, los dos lados tienen que distinguirse de lejos** (2026-12-01): el que
    gana va en **verde sólido** con letra oscura y un **✓** delante del nombre, el fallado
    en **rojo sólido** con **✗**, y el lado que no entra en juego se apaga al 40 %. Con
    colores translúcidos sobre el fondo verde del juego los dos lados se veían casi
    iguales. ⚠ El ✓/✗ va **en la misma línea del nombre**: como sello suelto pisaba el
    rótulo del récord y, metido en la esquina, el nombre del país.
  - ⚠ **El lado ganador se sortea** en cada partida: no está siempre a la izquierda.
  - Volver a tocar el lado elegido devuelve la balanza a recta (regla 19). Esta ronda no
    acumula nada, así que **no pide botón BORRAR**.

- **R3 `L8T4R3Lupa` — BUSCAR con una lupa + ¡VERIFICAR!.** El mapa de América está
  **mudo**; se arrastra una lupa y solo lo que queda debajo se destapa (país + habitantes,
  tabla de la p. 97). Tres pistas con una cifra; hay que barrer hasta dar con cada país y
  soltar la lupa ahí. **Una sola jugada.** **+1 ⭐ por pista.**
  - ⚠ **Sustituye a "Infla la burbuja"** (2026-12-01). La autora la encontró aburrida y
    tenía razón: estirar una burbuja hasta una cifra es, para las manos, lo mismo que
    inclinar la balanza de la R2 — mirar dos números y comparar. La ronda retirada se
    guarda en `.planning/piezas/_retirado-burbujas-l8t4.jsx` (NO se concatena).
  - ⚠ **No repite a la R1 aunque las dos usen mapa**: en la R1 TRAES un nombre y lo
    COLOCAS; aquí no traes nada, lo BUSCAS, y el dato está escondido hasta que la lupa
    pasa por encima. Si alguien añade rótulos fijos al mapa, mata la ronda.
  - ⚠ **Están TODOS los países de América, no solo los diez de la tabla.** El que la
    p. 97 no publica se destapa con **su nombre y sin cifra** (ninguna se inventa,
    regla 10) — y así se ve de un vistazo que no puede ser el de la pista. La autora se
    atascó con la primera versión: *"no puedo seleccionar Ecuador"*, porque el resto del
    continente iba pintado de una sola pieza.
  - ⚠ **Guatemala se destapa pero NUNCA se pide**: a esta escala mide 10 px y acertarla
    sería puntería, no geografía. Por eso el banco de pistas tiene 9 países, no 10.
  - ⚠ **Quién está bajo la lupa lo decide el propio trazado del país**
    (`isPointInFill`), no la caja: la de EE. UU. abarca Alaska y la de Chile, media
    Argentina. La caja solo es respaldo si el navegador no trae `isPointInFill`.
  - ⚠ **Si el punto cae en varios, gana el MÁS PEQUEÑO.** El trazado aligerado de un
    país grande se come al vecino chico por el borde: así la lupa decía *"Perú"* estando
    sobre Ecuador. Un país pequeño nunca se traga al grande, así que el desempate por
    tamaño siempre acierta. Lo comprueba `lupa-destapa-l8t4.js` **país por país**.
  - ⚠ **A un país pequeño se le aligera menos el contorno**: con una tolerancia fija se
    esfumaban Belice, El Salvador, Jamaica, Puerto Rico, Bahamas y Trinidad.
  - ⚠ **El mapa pesa 38 KB y va inline en los dos HTML.** Los diez países de la tabla van
    finos y el resto de América, basto (`TOL` vs `TOL_RESTO` en el generador). Si se
    pasa de ~45 KB, el HTML cruza los 500 KB y Babel escupe un aviso en consola que el
    humo cuenta como error.


### Libro 10 · Tema 1 — `L10T1_ROUNDS` (3 rondas, 3 verbos)

Material: libro **pp. 21-22** + cuaderno **p. 11**. D.C.D. **CS.4.1.42**. **Edad 14**, la
más alta del repo. **⭐ 4 + 3 + 3 = 10**, así que una partida perfecta da 10 sin que el
motor tenga que escalar nada.

⚠ **En el juego es el PRIMER tema del Libro 10 y así lo quiso la autora (2026-12-08):
abre el libro, es el primer botón.** El id es `l10-t1` aunque en el libro se rotule
Tema 3: se numera por el orden en que
se construye, igual que `l9-t1`.

- **R1 `L10T1R1Cerrojos` — GIRAR UNA LLAVE + ¡VERIFICAR!.** Cuatro cerrojos en la puerta
  de la república nueva. La llave arranca **recta** (sin decidir), se gira a la izquierda
  si eso siguió igual que en la colonia y a la derecha si la independencia lo cambió.
  **+1 ⭐ por cerrojo.**
  - ⚠ **La llave arranca RECTA a propósito.** Si arrancara cerrada, no decidir nada ya
    acertaría la mitad. `listo` apaga ¡VERIFICAR! hasta que las cuatro estén giradas.
  - ⚠ **Un toque seco CICLA** (recta → siguió igual → cambió → recta) y un **arrastre**
    la lleva al lado donde se suelta. El umbral de 7 px para distinguirlos es el mismo
    que usa el Libro 8. **BORRAR** deja las cuatro rectas otra vez.
  - ⚠ **El banco de los que SIGUIERON IGUAL tiene 5 y el de los que CAMBIARON, 4**, que
    es la proporción que cuenta el libro. Cada partida saca **dos de cada uno**: si saliera
    siempre la misma mezcla, se acertaría de memoria. **60 ejercicios posibles.**
  - ⚠ Al revelar, el fallado enseña **dónde iba la llave** con un contorno verde a
    trazos, sin borrar la que puso el chico.

- **R2 `L10T1R2Raices` — EMPUJAR DOS MITADES HASTA QUE SE ENCUENTRAN + ¡VERIFICAR!.**
  El sincretismo de la p. 22 como **una máscara partida en dos**: se empuja una mitad
  precolombina desde la izquierda y una católica desde la derecha hasta el marco del
  centro; al juntarse, la máscara entera pasa al estante de «lo que nació».
  **Una sola jugada**; **+1 ⭐ por máscara.**
  - ⚠ **TERCERA VERSIÓN de esta ronda, y las dos anteriores las tumbó la autora el
    mismo día (2026-12-08).** Primero *fundir* (soltar una pieza encima de otra): «no
    me agrada eso de poner encima, no lo tengo claro». Después *unir con líneas*, que
    lo pidió ella y yo construí sin avisar — hasta que lo cazó: **tirar de un borne
    hasta el otro YA ES la R3 del Tema 2** de este mismo libro. La regla «mecánicas
    distintas dentro del mismo libro» hay que aplicarla **también cuando la mecánica
    la pide ella**: el inventario de verbos lo llevo yo, no ella.
  - ⚠ **El empuje va en X solamente** y, si pasa de medio camino, **aterriza solo** con
    `element.animate()` (la transición CSS no arranca con React). Si no llega, vuelve.
  - ⚠ **Mientras se juega, la máscara del estante solo dice las dos raíces que lleva
    dentro.** El nombre de lo que nació —que es dato del libro— aparece **al
    verificar**: así no se inventa un resultado para una unión que el libro no describe.
  - ⚠ **Tocar una máscara del estante la parte en dos** y **tocar una mitad que está en
    el marco la devuelve** a su banco (regla 19); BORRAR deshace lo último.
  - ⚠ **Variedad CORTA y avisada**: el libro solo da **cuatro** fusiones (las iglesias de
    Quito, la celebración de difuntos, el Inti Raymi y el mestizaje) y cada partida saca
    tres. No se puede estirar sin inventar.
  - 🖼️ **Cuatro fotos 1:1** (`l10t1-sol.jpg` · `l10t1-retablo.jpg` · `l10t1-luna.jpg` ·
    `l10t1-difuntos.jpg`), generadas por la autora el 2026-12-08 y optimizadas a 360×360
    con `.planning/optimizar-l10t1.js` (3,52 MB → **129 KB**). Los originales quedan en
    `.originales-fotos/juego-11/`, fuera de git. **El juego funciona sin ellas.**
  - ⚠ **Llena 424 de los 462 del carril** y 462 de los 470 de ancho: banco 148 + marco
    148 + banco 148 con huecos de 9. Medido con `huecos-l10t1.js`.

- **R3 `L10T1R3Cantaro` — PINTAR ZONAS DEL MAPA + ¡VERIFICAR!.** Se arrastra un **pincel**
  cargado con un nombre sobre el mapa de América y el color **inunda la zona** donde cae.
  (El pincel sustituyó al bote el 2026-12-08, a petición de la autora: un pincel dice solo
  que lo que se hace es pintar. El nombre interno `L10T1R3Cantaro` se quedó como estaba.)
  **La ronda vale 3 ⭐** pida dos regiones o tres (se reparten, como el tramo de los Andes
  del Libro 4), y **lo vertido de más resta**.
  - ⚠ **SUSTITUYE AL LAZO** que la autora había aprobado en boceto (2026-12-08). El lazo
    elástico era **una sola decisión disfrazada de tres**: México, Centro y Sur están los
    tres al sur de Estados Unidos, así que parar el borde de arriba en la frontera
    acertaba la ronda entera de un gesto — y ese gesto es la mano de la R1 del Libro 4.
    Se le explicó y lo cambió ella.
  - ⚠ **El mapa es REAL**: sale de `J11_L8_LUPA` (Natural Earth, el mismo de la lupa del
    Libro 8). No se genera nada nuevo.
  - ⚠ **Las Antillas y Groenlandia van pintadas en el fondo y NO se pueden verter**: el
    libro no las nombra en la definición de Bilbao, así que meterlas en un bando sería
    inventar. Mismo criterio que Groenlandia en la R3 del Libro 4.
  - ⚠ **Variedad: solo DOS ejercicios**, los dos textuales — verter *América Latina*
    (México + Centro + Sur) o verter *la América anglosajona* (EE. UU. + Canadá). Es poco
    y está avisado; el libro no da más donde elegir.

### ⚠ Lo que queda fuera del Tema 1 del Libro 10

- **Las fotos del Inti Raymi y de la calle (p. 22)**: son **personas reales**.
- **El óleo de la plaza y el mapa antiguo de la p. 21**: imágenes del libro con derechos;
  el mapa que usa el juego sale de Natural Earth.
- **El cuestionario Sí/No y la opción múltiple del cuaderno (p. 11)**: es un quiz tal cual.

### Libro 10 · Tema 2 — `L10T2_ROUNDS` (3 rondas, 3 verbos)

Material: libro pp. 45-46 + cuaderno pp. 30-31 (D.C.D. CS.4.1.44). **Edad 14.**
**⭐ 3 + 4 + 3 = 10 JUSTAS**: es el primer tema del repo que no necesita que el motor
escale nada, porque sus rondas ya suman 10.

⚠ **LA GRAN COLOMBIA NO SE TOCA AQUÍ.** El **Libro 9 · Tema 1** ya la cuenta entera
(1819 Angostura · 1822 Quito · 1830 la ruptura, "Los tres documentos"). Este tema se
queda con lo que es suyo: **la raíz colonial de las fronteras y las cuatro guerras**.

- **R1 `L10T2R1Piramide` — APILAR bloques + ¡VERIFICAR!.** Del cuaderno p. 30, ej. 1.
  Tres pisos: la CORONA viene puesta, dos huecos anchos de VIRREINATOS y cuatro
  estrechos de REALES AUDIENCIAS. **+3 ⭐ repartidas entre los 6 bloques**
  (`round(3 · aciertos / 6)`).
  - ⚠ **El hueco dice el NIVEL, no el nombre**: la decisión es de qué piso es cada uno.
  - ⚠ **Se resuelve leyendo** (regla 18): la cita de arriba nombra los dos virreinatos
    y las seis audiencias, **y nombra aparte los países de 1825**, que son los
    INTRUSOS. Sin esa segunda frase los intrusos serían adivinanza, no lectura.
  - ⚠ **Un piso no acepta bloques hasta que el de abajo está lleno.** Es lo que cuenta
    el tema: las audiencias sostienen y Lima manda.
  - ✅ **EL REVELADO, 2026-12-09.** La autora preguntó *"¿seguro estás correcto
    sobre las opciones que están mal?"*. El marcado **sí** era correcto, pero la
    pantalla no le daba con qué comprobarlo. Ahora cada hueco fallado enseña
    **debajo, en verde, el nombre que le tocaba** (`correctoDe(i)`), sin borrar lo
    que puso el niño — se ven los dos. Lo mide `.planning/revelado-l10t2.js`, que
    comprueba el **contenido** (que el nombre revelado sea del nivel del hueco),
    no que el cartel exista; probado rompiéndolo a propósito → 4 fallos.
  - ⚠ **El cartel de la bandeja MENTÍA.** Decía *"lo que queda abajo son países de
    1825"* siempre, aunque el niño hubiera metido esos países dentro de la pirámide
    y abajo no quedara ninguno. Ahora la bandeja **enseña lo que de verdad quedó**,
    marcado uno a uno (✓ el que hacía bien en quedarse fuera, ✗ el que debía subir),
    y el cartel solo sale si quedó algún país.
  - ⚠ **Al revelar, la ronda crece**: huecos a 52 px y un piso de aire menos. Con 58
    llegaba a **460 de 462**, a 1 px del carril. Medido ahora: 446.
  - ⚠ **Dejar los intrusos en la bandeja ES la respuesta correcta**; no hay hueco para
    ellos y ponerlos cuesta el bloque.
  - ⚠ Solo las **seis audiencias que nombra el cuaderno**. El texto dice que fueron
    *siete*, pero solo publica seis: la séptima no se inventa (regla 10).
  - ✅ **LO PIDIÓ LA AUTORA el 2026-12-08**, mirando la ronda: once bloques para ocho
    huecos era *"mucho para arrastrar"*. Cada partida enseña **4 de las 6 audiencias
    y 2 de las 5 naciones** → **8 bloques, 6 huecos**. El banco entero sigue en el
    código: cambió cuánto se enseña de golpe, no cuánto hay — y la variedad entre
    partidas SUBE. Los cap de anti-repetición son **1 y 2** a propósito (un cap que
    deje el banco con exactamente k ítems vuelve el reparto el complemento del anterior).
  - ⚠ Al quitar la fila, la ronda se quedó **56 px más baja** que la R2 y la R3. Los
    bloques subieron a 44 px y el aire entre pisos a 10/12 para que las tres vuelvan a
    **arrancar a la misma altura** (regla 34). Medido: 432 · 433 · 434.

- ✅ **LA LECTURA DE LA R1 SE QUEDA** (preguntado y respondido el 2026-12-08). Sin
  ella, "Cuzco", "La Plata" y "Panamá" son ciudades sueltas y los intrusos son
  adivinanza: esa cita **es** el enunciado real de la ronda (regla 18).

- **R2 `L10T2R2Territorios` — ENTREGAR un trozo de territorio + ¡VERIFICAR!.** De la
  Guerra México-estadounidense (p. 46). Se arrastra cada territorio desde el mapa hasta
  el panel de ESTADOS UNIDOS. **+4 ⭐ repartidas entre los 6 territorios**
  (`round(4 · aciertos / 6)`); cuenta igual mover el cedido que dejar quieto el que no.
  - ✅ **LECTURA CORTA, LO ELIGIÓ LA AUTORA el 2026-12-08.** La cita completa del
    libro nombraba *"California, Arizona, Nuevo México, Nevada, Utah"*: era la lista
    exacta de piezas a arrastrar, así que la ronda se resolvía copiando el texto en
    vez de mirando el mapa. Queda el contexto, se va la lista. Lo que cayó con ella
    (Colorado, Kansas, Wyoming, Oklahoma) no tenía pieza, y la compensación no se
    juega. ⚠ **Asumido a sabiendas:** ahora *cuáles* fueron lo da el libro (p. 46),
    no la pantalla — es la frontera de la regla 18 y se cruzó con permiso.
  - ⚠ **Relleno SÓLIDO, no translúcido** (lo pidió la autora: *"no se nota mucho"*).
    Con `rgba(...,0.55)` el verde del juego se veía por debajo y la pieza jugable
    quedaba del mismo caqui que el mapa de fondo.
  - ⚠ **El ANCHO manda, no el alto.** Al acortar la cita sobró altura, pero el carril
    mide 470 y mapa + panel ya iban en 454: el mapa solo pudo crecer un **3 %**
    (`MW/MH`) sin distorsión ni invadir los botones. El resto se repartió como aire.
  - ⚠ **El mapa sale de Natural Earth, capa admin-1** (`.planning/gen-mapa-l10t2.js`),
    ni un borde dibujado a ojo. Los estados de **México solo existen en la capa de
    10m**, así que los dos lados salen de la MISMA capa o quedan rendijas entre
    vecinos.
  - ⚠ **Solo los CINCO que el libro nombra enteros** (California, Arizona, Nuevo
    México, Nevada, Utah). Colorado, Kansas, Wyoming y Oklahoma quedan fuera porque el
    libro dice *"una PARTE de"*, y **Texas** también: se anexó **antes** del tratado.
  - ⚠ **Los que se quedan son estados mexicanos de verdad** (Sonora, Chihuahua…), no
    estados de EE. UU. apagados.
  - ⚠ **El punto de agarre de cada pieza es su ANCLA**, muestreada del interior con
    trazado de rayo: el centro de la caja de Baja California cae en el mar.
  - ⚠ **La cita va SIN AÑO a propósito**: la p. 46 escribe *"en 1846"* en la frase del
    tratado y *"1846-1848"* en el título de la guerra. No se copia la contradicción ni
    se corrige inventando una fecha — se cita la parte que no la lleva. **Está avisado
    a la autora.**

- ⚠ **R3: el canal entre columnas ES la ronda.** Con `IZQ 198 + DER 206` los dos
  bornes no estaban cerca, estaban **solapados** (izq 203-219, der 213-229): no
  quedaba sitio donde dibujar el cable y la unión parecía un botón doble. La autora
  lo cazó el 2026-12-08. Ahora `IZQ 172 + DER 180` dejan **46 px** limpios. Si se
  tocan esos números, volver a medir con `.planning/canal-l10t2.js`.

- **R3 `L10T2R3Cables` — TENDER un cable + ¡VERIFICAR!.** Cada guerra con lo que le
  cambió al mapa, textual de la p. 46. **+1 ⭐ por cable: 3.**
  - ⚠ **La mano es de DOS extremos**, no recoger y soltar: por eso no repite a las
    otras dos rondas del tema aunque las tres se arrastren.
  - ⚠ **Tirar de un borne enchufado desenchufa su cable** y lo deja en la mano
    (regla 19). Un borne, un cable.
  - ⚠ Al revelar, el cable fallado va en rojo y **el que iba se pinta en verde
    discontinuo** (regla 33).
  - ⚠ **El componente del borne vive FUERA de la ronda** (`J11L10R3Borne`, a nivel
    de módulo), y su callback de `ref` es fijo por borne. Definido *dentro* del
    componente, React lo tomaba por un tipo distinto en cada render y
    **desmontaba y volvía a montar los seis bornes en cada `pointermove`**: eso
    era el *"está super lenta, es como que tiene un lag"* que reportó la autora
    el 2026-12-09. Si alguien vuelve a meterlo dentro, el lag vuelve.
  - ⚠ **El arrastre se pinta una vez por cuadro** (`requestAnimationFrame`): el
    ratón manda hasta 120 eventos por segundo y cada uno medía cuatro
    rectángulos y repintaba la ronda entera.
  - ⚠ Lo comprueba `.planning/arrastre-l10t2.js`, que mira que los nodos del DOM
    de los bornes **sean los mismos** tras 40 movimientos. Probada en rojo
    contra el código anterior: *6 de 6 bornes se remontaron*.

### ⚠ La R2 dice ADÓNDE IBA cada territorio, no solo si se acertó

Lo pidió la autora el 2026-12-09, con la R2 ya verificada delante: *"no tengo muy
claro entonces qué sería correcto y qué sería incorrecto"*. El color decía si había
acertado, pero no **qué había que hacer** con cada territorio: un rojo en el mapa se
podía leer igual como *"este no se cedió"* que como *"te faltó entregarlo"*.

Primero se probó con la frase contando **la historia** («iba a EE. UU.» / «se
quedaba») y **siguió sin quedarle claro**, porque eso dice lo que pasó, no lo que
hizo ella. Lo propuso ella misma: *"lo que arrastro, que ahí se muestre si es
correcto o no, y si me faltó alguno, que se muestre que me faltó de seleccionar"*.

Así que la línea habla de **su jugada** (`J11_L10_VEREDICTO`, un solo sitio para las
frases). Y lo afinó en la pasada siguiente: *"qué es eso de bien dejado, está bien
feo; lo que dice bien entregado solo quiero que tenga un visto y ya, y los que me
faltan que diga te faltó y con una x; además los que se quedan en el mapa deberían
quedarse ahí sin ningún visto ni nada"*. Queda así:

| Lo que hizo | Dónde acaba | Qué se ve |
|---|---|---|
| Entregó uno cedido | panel | **✓** y nada más |
| Entregó uno que no se cedía | panel | **✗** + «no se cedía» |
| Dejó uno cedido | panel (viaja) | **✗** + «te faltó» |
| Dejó uno que no se cedía | mapa | **el nombre solo**, sin símbolo ni frase |

⚠ **Solo habla lo que necesita explicación.** `J11_L10_VEREDICTO` devuelve **cadena
vacía** en los dos casos que no la necesitan, y con cadena vacía no se pinta ni la
línea ni el hueco que ocupaba. El acierto lo dice el ✓.

⚠ **El símbolo va por ACIERTO, no por si el territorio se cedió.** Iba por `esCedido`
y por eso un cedido que faltaba salía con **✓** junto a «te faltó entregarlo» — la
autora lo vio en pantalla el 2026-12-09. Lo caza la sonda.

Y al verificar, **los cedidos que se quedaron en el mapa VIAJAN al panel** con su ✗
(`enElPanel()`). Queda: **panel = lo que salió de México y lo que debía salir**,
**mapa = lo que se quedó**. ⚠ Se le advirtió que así **se pierde de vista dónde los
había dejado ella** (regla 12) y lo eligió igual. ⚠ El marcador **no** usa esto:
sigue contando con `estaEntregado`.

⚠ **La lectura sigue corta, por decisión suya.** Se le dijo el 2026-12-09 que sin los
nombres (*California, Arizona, Nuevo México, Nevada y Utah*) la ronda **no se resuelve
con lo que se ve** (regla 18): hay que traer el tema sabido. Respondió que la dejaba
corta. Si alguien vuelve a plantearlo, esto es lo que hay detrás.

⚠ **Tres cosas que se midieron y hay que volver a medir si se toca:**
- El `dy` de la segunda línea es **11.5** y el rótulo sube 6: con 10 las cajas de
  las dos líneas **del mismo rótulo** se tocaban y `espacios-l10t2.js` lo cantaba.
- El panel tiene **alto fijo** y recorta: la ficha se encoge con `PANEL_FICHA` según
  cuántas haya. Entregando las seis cortaba **54 px ya antes de este cambio** (113
  con él) y nadie lo había visto, porque las sondas solo entregaban los cedidos.
- Lo comprueba `.planning/destino-l10t2.js`, que juega MEZCLADO (algún cedido
  dejado en el mapa y algún no-cedido entregado), comprueba **en qué lado aparece
  cada uno** tras el viaje, y mide los dos extremos del panel: `TODOS=1` entrega los
  seis y `NADA=1` entrega solo uno equivocado (con cero no deja verificar).
  Probada en rojo invirtiendo la frase: 6 fallos.

### ⚠ En la bandeja de la R1, el país que sobra no se marca

Lo pidió la autora el 2026-12-09, viendo un **✓ verde sobre «México»** en la bandeja:
*"no entiendo por qué México está en verde"*, y luego *"el país que no va en ningún
lugar solo déjalo ahí sin marcar ni colorear"*. Ese ✓ premiaba algo que **ella no
había hecho**: nunca tocó México, se quedó en la bandeja solo. Es el mismo criterio
que la R2: **solo habla lo que necesita explicación**.

- País que sobra (`nivel === "fuera"`) → **el nombre solo**, apagado, sin símbolo ni
  color. El cartel de abajo sigue explicando por qué está ahí, y sigue saliendo solo
  si de verdad quedó alguno.
- Pieza de la pirámide que sobra → **✗ en rojo**: esa sí faltaba por colocar.

Lo comprueba `revelado-l10t2.js`, que además acepta `PAIS=1`: sin ese modo el reparto
mete los dos intrusos dentro de la pirámide y **la bandeja nunca llega a tener un
país**, así que la comprobación no corría. Probada en rojo devolviendo el ✓ verde.

⚠ Ese mismo modo destapó una suposición vieja de la sonda: daba por hecho que **todos**
los huecos estaban mal. Un hueco acertado **no revela nada**, y hace bien.

### ⚠ El orden NO cuenta, pero el revelado sí es por casilla

Lo preguntó la autora el 2026-12-09 mirando la R1: *"¿aquí depende el orden en que
se coloquen las opciones?"*. **No**: `verificar()` compara `nivelCorrecto(puesto[i])`
con `nivelDe(i)` — solo mira el **piso**. Los dos virreinatos arriba en cualquier
orden valen igual, y las cuatro audiencias abajo también.

Pero el **revelado** sí se escribe casilla por casilla, y repartía los nombres por
índice. Si el chico acertaba una audiencia en una casilla que no era la de su
índice, la casilla de al lado revelaba en verde **ese mismo nombre que ya estaba
bien puesto**. Ahora `correctoDe(i)` reparte solo **los que faltan**. Lo comprueba
`.planning/arrastre-l10t2.js` con cinco repartos; probada en rojo contra el código
anterior (los cinco repartos fallaban).

### ⚠ El suelo de la R2 no es 0, es 1

Los dos territorios que México conservó **arrancan ya del lado mexicano**, así que
quien no mueva nada acierta esos dos (2 de 6 ≈ 1 ⭐). Mismo caso que la R3 del Libro 4,
cuyo suelo es 3. No es un error del reparto: está medido y es la consecuencia de que
"dejarlo quieto" sea una respuesta válida.

### ⚠ Bancos cortos, avisado

La R1 tiene **5 países de 1825** para sacar 3 intrusos y la R3, **5 guerras** para
sacar 3 parejas. `variedad-l10t2.js` mide 8 repartos distintos en 14 recargas para
cada una (la R2 da 14 de 14).

⚠ **ESTO NO ES UN PENDIENTE: ES EL TECHO.** La autora confirmó el 2026-12-08 que las
pp. 45-46 y el cuaderno 30-31 son **todo el material que hay** de este tema. No pedir más
ni inventar ítems para engordar los bancos (regla 10).
⚠ El tope del FIFO nunca puede dejar el banco justo: si al descartar los recientes
quedan EXACTAMENTE los k que hacen falta, sale siempre el complemento del anterior y
el juego alterna entre dos grupos fijos.

### Libro 10 · Tema 3 — `L10T3_ROUNDS` (3 rondas, 3 verbos)

Material: libro **pp. 125-129** + cuaderno **p. 101**. D.C.D. **CS.4.1.56**. **Edad 14.**
**⭐ 4 + 3 + 3 = 10 JUSTAS**, como el Tema 2: el motor no tiene que escalar nada.

⚠ **En el libro se rotula TEMA 4** ("Dictaduras en Latinoamérica"); en el juego es el
**tercer botón** del Libro 10 porque es el tercero que se construyó. Mismo criterio que
`l10-t1` (Tema 3 del libro) y que `l9-t1`.

⚠ **EL CUADERNO SE EQUIVOCA Y AQUÍ SE CORRIGE.** El ejercicio 1 de la p. 101 une
**"João Goulart → Brasil"**, pero Goulart es el presidente **derrocado** en 1964, no el
dictador: el propio libro (p. 128) dice que quien tomó el control fue **Humberto Castelo
Branco**. El juego usa Castelo Branco. **Se le avisó a la autora el 2026-12-09 ANTES de
construir y lo aprobó.** Si alguien "arregla" esto para que cuadre con el cuaderno, está
enseñando algo que el libro desmiente dos páginas después.

⚠ **EL TEMA ES DURO** — desapariciones, torturas, asesinatos. Las tres manos son de
**archivo, calendario y cadena de causas**: se guarda, se fecha y se razona. Ninguna
"juega" con la represión, y las frases son del libro, sin detalle gratuito.

- **R1 `L10T3R1Archivo` — COLGAR una ficha de un gancho + ¡VERIFICAR!.** Cuatro ganchos
  con el nombre de un país y cuatro fichas con el nombre de un dictador. **+1 ⭐ por
  ficha bien colgada.**
  - ⚠ **NO SE UNE CON LÍNEAS**, aunque el cuaderno lo plantee con flechas: tender una
    línea de un punto a otro **YA es la R3 del Tema 2** de este mismo libro.
  - ⚠ **Todo se descuelga**: un toque seco sobre la ficha colgada la devuelve a la
    bandeja (umbral de 7 px, el mismo que el resto del juego); BORRAR las quita todas.
  - ⚠ La ficha **aterriza** con `element.animate()` desde donde la soltó el dedo.
  - ⚠ Al revelar, el gancho fallado enseña **debajo, en verde, quién iba ahí**, sin
    borrar lo que colgó el niño — se ven los dos (regla 33).
  - **Variedad: 4 de un banco de 6 → 15 repartos.** Cap 1, **nunca 2**: con cap 2 sobre
    un banco de 6 para sacar 4 saldría siempre el complemento del reparto anterior.

- **R2 `L10T3R2Bandas` — ESTIRAR una banda sobre una regla de años + ¡VERIFICAR!.**
  Una regla de 1950 a 2000 y tres dictaduras; se coge cada banda por un tirador y se
  estira hasta el año. **+1 ⭐ por banda** (hay que acertar **los dos** extremos).
  - ⚠ **NO HAY OPCIONES QUE ELEGIR**: la respuesta es **CUÁNTO, no CUÁL**, igual que la
    R1 del Libro 4. Es lo contrario de un test. **Margen de ±1 año** en cada extremo.
  - ⚠ **ARGENTINA NO ENTRA, a propósito**: la p. 125 da el golpe (1976) pero del final
    solo dice *"finalmente cedió el poder"*, sin año. No se inventa (regla 10). Las
    cinco que sí están tienen **las dos fechas escritas**: Chile 1973-1990, Paraguay
    1954-1989, Uruguay 1973-1985, Brasil 1964-1984, Ecuador 1972-1979.
  - ⚠ **Las tres bandas arrancan en el MISMO trozo (1974-1978)**. Un arranque distinto
    por banda sería una pista, y ni 1974 ni 1978 son respuesta de ninguna.
  - ⚠ **El año sale del rect REAL de la regla**, no de píxeles de maquetación: el lienzo
    va escalado con `transform: scale()`.
  - ⚠ `listo` apaga ¡VERIFICAR! hasta que **las tres se han movido**: si no, se podría
    verificar con los tres trozos de arranque puestos.
  - ⚠ Al revelar, la banda de verdad se pinta **encima, en verde discontinuo**, con sus
    dos años — así se ve en qué se pasó, no solo que falló.
  - ⚠ **LOS DOS AÑOS VAN FUERA DE LA BANDA, UNO A CADA LADO.** Lo cazó la autora el
    2026-12-09 con Ecuador (1972-1979): siete años miden 50 px, los dos números iban
    DENTRO y se leía **«19721979»**. Fuera, el hueco entre ellos es el ancho de la banda
    MÁS el suyo propio, así que no pueden pisarse ni con una banda de un solo año.
  - ⚠ **LA REGLA NO EMPIEZA EN EL BORDE**: 1950 cae al **9 %** y 2000 al **91 %**
    (`J11_L10T3_MARGEN_REGLA`). Ese margen es lo que deja sitio a la etiqueta de los
    extremos. Probé antes a **voltear** la etiqueta cerca del borde y
    `etiquetas-l10t3.js` cantó el caso que faltaba: en 1998-1999 las dos se volteaban
    al mismo lado y se pisaban 28 px. ⚠ **La cuenta año↔píxel está en `j11T3Pct` y los
    cuatro QA usan la misma** (`xEnRegla`): cuando la cambié sin tocarlos, el e2e de
    la partida perfecta bajó a **8 / 10**.

- **R3 `L10T3R3Domino` — INTERCAMBIAR DOS FICHAS TOCÁNDOLAS + ¡VERIFICAR!.** Las seis
  causas de la p. 125 están de pie como fichas de dominó; tres vienen en su sitio y tres
  llegan barajadas. **Se toca una ficha y se toca otra, y cambian de sitio.**
  **+1 ⭐ por ficha en su sitio.**
  - ⚠ **SEGUNDA VERSIÓN. La primera la tumbó la autora el 2026-12-09** mirando la
    captura: *"es lo mismo de arrastrar así como la 1"*. La había bautizado
    *"enganchar un eslabón"* y la defendí como mano nueva, pero los dedos hacían lo
    mismo que en la R1 — coger de una bandeja y soltar en un hueco. **El fallo fue mío
    otra vez, y por lo mismo que en el Tema 1: el nombre del verbo no es el verbo.**
    **AQUÍ NO SE ARRASTRA NADA**; si alguien vuelve a meter una bandeja, el choque vuelve.
  - ⚠ **NO ES UNA LÍNEA DE TIEMPO** (que es la R2 del Libro 9 · Tema 2): aquí no se
    ordena por fecha sino por **causa**, y allí se ordena **arrastrando** — otro libro
    y otra mano.
  - ⚠ **Las tres barajadas llegan SIN NINGUNA ACERTADA**: el reparto aplica un
    *desarreglo* (una de las dos rotaciones de tres), no una mezcla al azar. Barajando
    sin más, a veces se regalaba una ficha ya puesta.
  - ⚠ `listo` apaga ¡VERIFICAR! hasta que **se ha hecho algún cambio**. Como el
    reparto no trae ninguna acertada y un solo cambio deja exactamente una bien, **el
    suelo de la ronda es 1 ⭐, no 0** — igual que la R2 del Tema 2. Está medido.
  - ⚠ **LA CASCADA CAE HACIA ATRÁS (`rotateX`), NO DE LADO.** La volqué primero con un
    `rotate()` de 5°: en una ficha de 404 px eso mueve las esquinas 17 px, más que el
    hueco de 7 entre filas, y `espacios-l10t3.js` cantó **cinco solapes**. Girando sobre
    el eje X la ficha solo puede menguar de alto, así que no puede pisar a su vecina.
  - ⚠ **EL ENUNCIADO DICE QUE HAY QUE ORDENAR.** Decía *"Una cosa llevó a la
    siguiente: así llegaron las dictaduras"* — un **hecho**, no una tarea — y la autora
    lo cazó el 2026-12-09: *"aquí debería aclarar sobre poner en orden"*. Ahora:
    **"Ordena las causas: cada una llevó a la siguiente."** Enunciado = QUÉ,
    bocadillo = CÓMO. `humo-l10t3.js` comprueba el texto exacto de los tres.
  - ⚠ **TOCAR UNA FICHA CLAVADA NO PUEDE SER UN SILENCIO.** La autora se atascó aquí
    el 2026-12-09: *"no me deja tocar las dos fichas, no sé qué pasa"*. Había elegido
    una suelta y luego tocaba una de las fijas, que no respondía nada. Ahora la fija
    **se sacude** (aviso, no corrección), lleva **un clavo dibujado en el lomo** en vez
    de los dos puntos del dominó, va más apagada, y el bocadillo dice **"fichas
    claras"**. Si alguien vuelve a igualar el aspecto de las dos, el atasco vuelve.
  - **Variedad: 3 libres de las posiciones 1-5 → 10 repartos.**

### ⚠ Dos sondas que hacen falta además de `espacios`

- `espacios-l10t3.js` **falla la R2 a propósito** (+4 años en los tres tiradores). Con
  la banda acertada el **revelado no se dibuja**, que es justo donde salió el solape.
- `etiquetas-l10t3.js` prueba el **caso peor que el niño puede fabricar**: una banda de
  **un solo año** en cinco puntos de la regla, más el revelado de las tres. Probada en
  rojo contra el código anterior: 3 fallos de 15.

### ⚠ Las tres rondas miden casi lo mismo (regla 34)

Medido con `huecos-l10t3.js` y `espacios-l10t3.js` en tres viewports:
**R1 408 · R2 411 · R3 389** de los 462 del carril (R3 revelada, 425), y **452 de 470**
de ancho las tres. **Las bandejas del fondo miden 410, no 452**: a 452 pisaban el nombre
de Sisa, que llega hasta x=228. Cero solapes en los nueve estados.

### ⚠ Lo que queda fuera del Tema 3 del Libro 10

- **TODAS las fotos de las pp. 125-129**: son **personas reales** (Videla, Pinochet,
  Allende, Bordaberry, Stroessner, Rodríguez Lara, Somoza, Romero, Garzón y las Madres
  de Plaza de Mayo). Ni se usan ni se generan caras. Los **nombres sí** se usan.
- **La opción múltiple del cuaderno (p. 101, ej. 2)**: es un quiz tal cual.
- **"Mi experiencia con Arte"** (Isabel Allende, p. 127): es lectura, no mano.
- **Centroamérica (p. 129)**: nombra figuras y víctimas, pero sin las dos fechas que
  pide la R2 ni pares limpios para la R1. Queda disponible si hiciera falta ampliar.

## Fuera del juego, a propósito

- **La foto de la reunión de la p. 117**: son **personas reales**. Ni se usa ni se genera.
  En este juego **no se dibuja ninguna cara de persona real**.
- **Simón Bolívar y las instituciones** (CAN, OEA, ALADI) de la p. 104: trabajo grupal de
  respuesta abierta.
- **La fauna y el glosario de climas** (p. 116): dan para preguntas, no para manos.

## QA

```bash
node .planning/e2e-l4t2.js        # partida perfecta (12 ⭐) y fallada; 0 errores
node .planning/espacios-l4t2.js   # solapes sobre el DOM real, 27 estados × 3 viewports
node .planning/variedad-l4t2.js   # ¿se repite el ejercicio al recargar?
node .planning/humo.js            # arranque rápido

node .planning/e2e-l8t4.js            # partida perfecta (9 ⭐) y fallada; 0 errores
node .planning/espacios-l8t4.js       # solapes, 9 estados × 3 viewports + las pastillas del mapa
node .planning/variedad-l8t4.js       # ¿se repite el ejercicio al recargar?
node .planning/comprobar-pines-l8.js  # ¿cada chincheta cae sobre su accidente?
node .planning/mover-rotulos-l8t4.js  # poner · mover entre chinchetas · quitar con un toque
node .planning/pastillas-dentro-l8t4.js # ninguna pastilla se sale del mapa (los 18 rótulos)
node .planning/lupa-destapa-l8t4.js   # la lupa destapa el país que toca en los diez
node .planning/humo-l8t4.js           # arranque rápido

node .planning/e2e-l9t1.js        # Tema 2 (claves l9-t1): perfecta (9 ⭐) y fallada
node .planning/espacios-l9t1.js   # solapes, 9 estados × 3 viewports
node .planning/aire-l9t1.js       # ¿reparte el aire arriba y abajo por igual?
node .planning/sello-l9t1.js      # R1: poner · mover de pergamino a pergamino · quitar
node .planning/apuntado-l9t1.js   # R1 avisa al sellar · R2 enciende en celeste el hueco
node .planning/revelado-l9t1.js   # R1 ✓CORRECTO · R2 nada colgando abajo · R3 ✗ en rojo
node .planning/mover-palabras-l9t1.js # R2: poner · mover · quitar · soltar la levantada
node .planning/sigla-cabe-l9t1.js # R2: las tres siglas caben sin pisar RONDA
node .planning/variedad-l9t1.js   # ¿se repite el ejercicio al recargar?
node .planning/humo-l9t1.js       # arranque rápido

node .planning/e2e-l9t2.js        # partida perfecta (11 ⭐) y fallada; 0 errores
node .planning/espacios-l9t2.js   # solapes, 9 estados × 3 viewports
node .planning/humo-l9t2.js       # arranque rápido
node .planning/e2e-l10t1.js       # partida perfecta (10 ⭐) y fallada; 0 errores
node .planning/espacios-l10t1.js  # solapes, 9 estados × 3 viewports
node .planning/huecos-l10t1.js    # ¿llena cada ronda el carril de 470×462?
node .planning/variedad-l10t1.js  # ¿se repite el ejercicio al recargar?
node .planning/humo-l10t1.js      # arranque rápido
node .planning/optimizar-l10t1.js <carpeta-de-respaldo>   # reescala las 4 fotos de la R2

node .planning/e2e-l10t2.js       # Libro 10 · Tema 2: perfecta (10 ⭐) y fallada (0 ⭐)
node .planning/espacios-l10t2.js  # aire del carril y solapes, 9 estados × 3 viewports
node .planning/anclas-l10t2.js    # ¿cada rótulo cae dentro de su territorio y sin pisar a otro?
node .planning/variedad-l10t2.js  # ¿se repite el ejercicio al recargar?
node .planning/humo-l10t2.js      # arranque rápido

node .planning/e2e-l10t3.js       # Libro 10 · Tema 3: perfecta (10 ⭐) y fallada (0 ⭐)
node .planning/espacios-l10t3.js  # aire del carril y solapes, 9 estados × 3 viewports
node .planning/huecos-l10t3.js    # ¿llena cada ronda el carril de 470×462?
node .planning/etiquetas-l10t3.js # R2: ¿se pisan los dos años de una banda corta?
node .planning/variedad-l10t3.js  # ¿se repite el ejercicio al recargar?
node .planning/humo-l10t3.js      # arranque rápido

node ../_PLANTILLA/.planning/format-lint.js juego-11
node ../_PLANTILLA/.planning/qa-visual.js juego-11
```

⚠ `variedad-l4t2.js` y `variedad-l8t4.js` usan **un solo contexto de navegador** para las
N recargas: si se abre uno nuevo cada vez, el `localStorage` arranca vacío y el
anti-repetición **parece** funcionar cuando no lo está haciendo.

⚠ **`espacios-l8t4.js` hace DOS pasadas, y la segunda es la que importa.** El medidor
general se salta todo lo que vive dentro de un `<svg>`, y las pastillas con el nombre del
accidente son SVG: sin la segunda pasada, decir *"nada superpuesto"* dejaría fuera justo
lo que más riesgo tiene de pisarse (reglas 25 y 26). Así salieron **Sierra Madre sobre el
Misisipi** y el **Orinoco sobre el Atlántico**.

⚠ **Nada de capturas en el QA del Libro 8**: en esta máquina `page.screenshot` falla con
*"Unable to capture screenshot"* incluso en una página vacía. Todo se mide sobre el DOM.

## Contador de visitas

`counter.php` (idéntico en todos los juegos) cuenta visitas globales; cae a `localStorage`
si el servidor no ejecuta PHP. No personalizar. `visits.txt` está gitignoreado — borrarlo
antes de subir a producción.

## El cartel de resultado dura 2 s (2026-12-16)

Lo pidió la autora: *"siento que la pantalla en donde sale ups se está demorando mucho"*.
En las rondas marcadas `lento: true` el cartel (¡EXCELENTE! / ¡UPS!) duraba **2,8 s**
acertando y **3,0 s** fallando; ahora dura **2 s** en los dos casos.

| | Hasta que sale el cartel | Cartel | Total |
|---|:--:|:--:|:--:|
| ¡EXCELENTE! | 1,2 s | **2,0 s** | 3,2 s |
| ¡UPS! | 2,6 s | **2,0 s** | 4,6 s |

⚠ **Lo de ANTES del cartel NO se tocó, a propósito.** Esos 2,6 s son el rato en que se
mira el revelado, que es lo que la ronda tiene que explicar. Si vuelve a parecer largo,
ahí es donde hay que mirar, no en el cartel.

⚠ Se aplicó a la vez en **juego-9, juego-11 y juego-12**, que son los tres que tienen
rondas lentas. Los demás juegos del repo ya enseñaban el cartel **1,0-1,4 s**: bajarlos
"a 2 s" los haría MÁS lentos, así que se quedaron como estaban.
