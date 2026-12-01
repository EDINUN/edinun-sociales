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
| **Libro 8** | 1 | 2º amarillo | 12 (por confirmar) | ⏳ sin material |
| **Libro 9** | 2 | 3º azul | 13 (por confirmar) | ⏳ sin material |
| **Libro 10** | 3 | 4º violeta | 14 (por confirmar) | ⏳ sin material |

| Libro · Tema | id | Edad | Estado |
|---|---|:--:|---|
| **4 · 2. Ecuador y América** (D.C.D. CS.2.2.17 / 18 / 19) | `l4-t2` | **8** | ✅ 3 rondas · 12 ⭐ |

⚠ **Los libros sin material salen APAGADOS** (`temas: []` en `screens.jsx`): nunca un
botón que lleva a una pantalla vacía. Al llegar su contenido se rellena su array y se
implementa la mecánica.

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
(`cabecera` + `helpers` + los mapas generados + las rondas + `orquestador` + `despacho` +
`resultados`). Editar la pieza y volver a concatenar:

```bash
P=.planning/piezas
cat $P/cabecera.jsx <(echo) $P/helpers.jsx <(echo) .planning/mapas-generados.js \
    <(echo) $P/rondas-l4t2.jsx <(echo) $P/orquestador.jsx <(echo) $P/despacho.jsx \
    <(echo) $P/resultados.jsx > game-screens.jsx
node .planning/bundle.js
```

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
  - 🖼️ **Faltan tres imágenes** (`assets/l4t2-norte.jpg` 16:9 · `l4t2-central.jpg` 16:9 ·
    `l4t2-sur.jpg` 3:4). Las genera la autora; prompts entregados el 2026-12-01. **El
    juego funciona sin ellas** (color plano) y entran solas al dejarlas en `assets/`.

### ⚠ La peor nota del tema NO es 0, es 3

Para poder pulsar ¡VERIFICAR! en la R3 hay que haber encajado las tres partes, y eso ya
vale 3 ⭐. Una pieza no se puede "fallar", solo no ponerla — y sin ponerlas no se cierra
la ronda. Mismo caso que la R3 del Libro 6 · Tema 3 de juego-12, cuyo suelo es 1.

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
node ../_PLANTILLA/.planning/format-lint.js juego-11
node ../_PLANTILLA/.planning/qa-visual.js juego-11
```

⚠ `variedad-l4t2.js` usa **un solo contexto de navegador** para las N recargas: si se abre
uno nuevo cada vez, el `localStorage` arranca vacío y el anti-repetición **parece**
funcionar cuando no lo está haciendo.

## Contador de visitas

`counter.php` (idéntico en todos los juegos) cuenta visitas globales; cae a `localStorage`
si el servidor no ejecuta PHP. No personalizar. `visits.txt` está gitignoreado — borrarlo
antes de subir a producción.
