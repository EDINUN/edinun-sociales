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
| **Libro 7** | 1 | 2º amarillo | ⏳ faltan las páginas |
| **Libro 8** | 2 | 3º azul | ⏳ faltan las páginas |
| **Libro 9** | 3 | 4º violeta | ⏳ faltan las páginas |
| **Libro 10** | 2 | 5º **verde** | ⏳ faltan las páginas |

> ⚠ **El 5º gradiente (verde) es nuevo.** El estándar solo definía cuatro posiciones
> porque ningún juego había tenido cinco libros. Sigue el mismo criterio que los otros
> cuatro: va por POSICIÓN, nunca por temática.

| Libro · Tema | id | Edad | Estado |
|---|---|:--:|---|
| **4 · 3. El bienestar general: trabajo de las autoridades** (D.C.D. CS.2.2.12 / CS.2.3.11) | `l4-t3` | **8** | ✅ 3 rondas · 10 ⭐ |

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
cabecera · helpers · rondas-l4t3 · mapa-ec · rondas-l7t2 · orquestador · despacho · resultados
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

Contrato de una ronda: `({ onSolve, verifyRef, say, onClear, listo })`, y
`verifyRef.current = verificar`. ⚠ **`onClear` recibe un OBJETO `{puede, fn}`**, nunca
una función suelta: React trataría la función como un actualizador de estado y la
ejecutaría en cada render, sin avisar.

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

## QA

```bash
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
