# juego-11 — Estudios Sociales · Libros 4, 8, 9 y 10

> Design-doc. Se escribe ANTES de construir y se aprueba por rondas.
> Estado: **Libro 4 · Tema 2 aprobado por la autora (2026-12-01)**, las tres
> rondas con boceto ASCII visto y aceptado una por una.

## 1. Qué es

Juego **multi-LIBRO** con Home de **dos niveles** (Libro → Tema), como `juego-6`
y `juego-12`. Cuatro libros, **7 actividades en total**.

| Libro | Temas | Gradiente (por POSICIÓN) | Edad | Estado |
|---|:--:|---|:--:|---|
| **Libro 4** | 1 | 1º naranja | **8** | 🟡 en construcción |
| **Libro 8** | 1 | 2º amarillo | **12** | ✅ construido · ver `.planning/l8t4-design.md` |
| **Libro 9** | 2 | 3º azul | **13** | ⏳ sin material |
| **Libro 10** | 3 | 4º violeta | 14 (por confirmar) | ⏳ sin material |

**Guía: Sisa** — 11 mod 4 = 3 en el ciclo del elenco
(`memory/orden-personajes.md`). No se elige por temática.

⚠ **El juego se sale del rango del repo.** Lo más alto hasta ahora eran los 11
años del libro 7. Aquí conviven **8 años (libro 4)** con **12, 13 y 14**. Cada
tema lleva su propio registro visual: el libro 4 puede ser ilustrado y de piezas
grandes; los libros 8-10 pedirán menos color y más texto, fuente y dato que se
lee. No uniformar a ciegas.

## 2. La regla que manda: verbos

La autora lo pidió explícitamente: **los juegos del mismo libro deben ser
diferentes.**

| Libro | Rondas | Verbos que deben ser distintos entre sí |
|---|:--:|---|
| 4 | 3 | 3 |
| 8 | 3 | 3 |
| 9 | 6 | **los 6** |
| 10 | 9 | **los 9** |

Entre libros distintos **sí** se puede reutilizar una mano con otro contenido.
El libro 10 era el exigente y **ya está cerrado**: sus nueve manos son distintas
entre sí. Las tres del Tema 3 hubo que inventarlas (colgar · estirar una banda de
años · intercambiar dos fichas tocándolas), y se propusieron en boceto antes de construir.

### Inventario de verbos (se rellena al diseñar cada tema)

| Libro · Tema | R1 | R2 | R3 |
|---|---|---|---|
| **4 · T2** | deslizar una línea hasta su sitio | trazar una ruta continua | encajar piezas |
| **8 · T4** | colocar rótulos sobre un mapa | volcar una balanza | buscar con una lupa |
| **9 · T1** | estampar un sello | componer una sigla | pintar tocando |
| **9 · T2** | mover palancas | ordenar en el tiempo | tirar de un bloque |
| **10 · T1** | girar una llave | empujar dos mitades hasta que se encuentran | pintar zonas del mapa con un pincel |
| **10 · T2** | apilar bloques | entregar un trozo de territorio | tender un cable |
| **10 · T3** | colgar una ficha de un gancho | estirar una banda sobre una regla de años | intercambiar dos fichas de dominó tocándolas |

✅ **Las 18 manos están cerradas (2026-12-09)** y la del Libro 8 · T3 dice ahora
"buscar con una lupa": "estirar hasta una magnitud" era la ronda de las burbujas,
que la autora retiró el 2026-12-01.

---

# Libro 4 · Tema 2 — "Ecuador y América"

**Fuente:** libro pp. 114-119 + cuaderno pp. 103-104.
**D.C.D.:** CS.2.2.17 · CS.2.2.18 · CS.2.2.19. **Edad: 8.**
**id del tema:** `l4-t2` · **catLabel:** `Libro 4 · Ecuador y América`

## Lo que el libro da (todo textual, nada inventado)

- **p. 114** — Ecuador en el **hemisferio occidental** (meridiano de Greenwich,
  acuerdo internacional **desde 1884**, sirve para determinar las horas).
  Atravesado por la **Línea Equinoccial o paralelo 0**: una **parte pequeña** del
  territorio en el hemisferio **Norte** y **la mayor parte** en el **Sur**.
  El dibujo trae **seis líneas**: Línea Equinoccial · Meridiano de Greenwich ·
  Trópico de Cáncer · Trópico de Capricornio · Círculo polar ártico · Círculo
  polar antártico. Y las franjas de clima.
- **p. 115** — América es el **segundo continente más grande, después de Asia**.
  Ecuador en la **zona tórrida**, **costa noroccidental** de América del Sur.
  **La cordillera de los Andes atraviesa de NORTE A SUR:** Venezuela, Colombia,
  Ecuador, Perú, Bolivia, Chile, Argentina (**7, en ese orden**).
  **Cuenca del Amazonas**, compartida por: Venezuela, Colombia, Ecuador, Perú,
  Bolivia, Brasil, Guyana, Surinam (**8**).
  **Páramo** en Colombia, Ecuador, Perú y Venezuela (**4**) — el frailejón.
  Mi experiencia: 75 % agua / 25 % tierra · seis continentes, cinco océanos ·
  **la cuarta parte del agua dulce del planeta está en América del Sur**.
- **p. 116** — Fauna: murciélagos, alpacas, tapires, vicuñas, jaguares, osos
  hormigueros · aves colibrí, cóndor, ñandú, guacamayo · reptiles iguanas,
  caimanes, boas, anacondas. Clima **templado** en general, **tropical** cerca de
  la línea equinoccial. En los Andes la temperatura **baja al subir**: valles
  tropical, zonas intermedias subtropical, cumbres muy frío.
  **América del Norte:** Canadá, Estados Unidos, México. Idiomas inglés, francés,
  español y lenguas nativas. En Canadá **más de 200 grupos étnicos originarios**.
  Glosario: clima templado (>10 °C en meses cálidos, entre −3 y −18 en los fríos,
  cuatro estaciones) · clima tropical (entre los trópicos, >18 °C todo el año).
- **p. 117** — **América Central y el Caribe:** Guatemala, Belice, Honduras,
  El Salvador, Nicaragua, Costa Rica, Panamá. Región **montañosa**, clima
  tropical, la civilización **maya**. Caribe: Haití, República Dominicana, Cuba,
  Puerto Rico, Jamaica, Las Bahamas.
  **América del Sur:** Argentina, Bolivia, Brasil, Chile, Colombia, Ecuador,
  Guyana, Guayana Francesa, Paraguay, Perú, Surinam, Uruguay, Venezuela (**13**).
  Atravesado N-S por los Andes y E-O por la línea equinoccial.
- **pp. 118-119** — mapa físico y mapa político de América. Ejercicios: el país
  más grande · dónde está el Ecuador · capital **Tegucigalpa** (Honduras) · el
  país al sur de EE. UU. (**México**) · el que limita con **nueve de los doce**
  países continentales de Sudamérica (**Brasil**).
- **cuaderno 103** — hemisferio **occidental**; la línea es **Línea Equinoccial,
  Ecuador o paralelo 0**. Marcar el paralelo cero y el meridiano de Greenwich.
  **"Aplico": recortar el continente americano y pegarlo en el mapamundi.**
- **cuaderno 104** — países parecidos al Ecuador por los Andes, el Pacífico y la
  Amazonía: **Perú, Venezuela, Colombia**. Subcontinente de cada país:
  Cuba → Las Antillas · Estados Unidos → América del Norte · Ecuador → América
  del Sur · El Salvador → América Central.

## Fuera a propósito

- **La foto de la reunión de la p. 117**: son **personas reales**. No se usa ni
  se genera.
- **Simón Bolívar y las instituciones** (CAN, OEA, ALADI) de la p. 104: es
  trabajo grupal de respuesta abierta.
- **La fauna y el glosario de climas**: dan para preguntas, no para manos.

## Mapas

**Todos desde datos reales** (Natural Earth → paths SVG), igual que juego-12 y
juego-14. **Nunca dibujar un mapa a ojo ni generarlo como imagen.**

---

## R1 · «La Mitad del Mundo» — *deslizar una línea hasta su sitio*

El globo llega con **las franjas de clima ya pintadas** (polar · templada ·
tórrida), como el dibujo de la p. 114, pero **sin rótulos**. Abajo aparece una
línea con su nombre; el chico la **sube o la baja** hasta donde va. Mientras la
mueve, el globo se tiñe en vivo marcando hemisferio norte / sur.

- **Se resuelve mirando:** la Línea Equinoccial va en el centro de la franja
  tórrida, y esa franja está dibujada. No hace falta recordar nada (regla 18).
- La respuesta es **CUÁNTO, no CUÁL**: no hay opciones.
- **Al verificar** la línea salta a su sitio en dorado, se enciende el rótulo y
  el Ecuador se ilumina enseñando lo del libro: **una parte pequeña al norte y
  la mayor parte al sur**.
- **Variedad:** cada partida pide **2 de las 5 líneas horizontales** del dibujo de la
  p. 114 → **10 combinaciones**, ninguna inventada.
- ⚠ **CAMBIO RESPECTO DE LO APROBADO — avisado a la autora:** el **meridiano de
  Greenwich ya no es arrastrable**. En un globo con América de frente cae a **0,97
  del radio**, pegado al borde del disco, donde un meridiano se dibuja casi recto y
  mover un píxel vale muchos grados: o es imposible de afinar o se acierta sin
  querer. Llevarlo a su propio globo girado obligaba a cambiar de tablero a mitad de
  ronda y dejaba al Ecuador de canto, sin revelado. **Va dibujado y rotulado, fijo,
  bajando por la derecha** — que es como lo dibuja la p. 114.
- **Sin imágenes:** el globo va en SVG/CSS porque hay que **partirlo por la
  línea** en vivo; una imagen generada no se puede teñir por hemisferios.

## R2 · «Baja por los Andes» — *trazar una ruta continua*

Mapa real de América del Sur con **la cordillera dibujada como cresta** por todo
el oeste y **los países rotulados** (decisión de la autora: con nombre, como el
mapa de la p. 118). El chico apoya el dedo en el país de arriba y **baja sin
levantarlo**, pisando cada país que cruza la cordillera.

- Cada país pisado se enciende en **ámbar** con su número de orden — ámbar porque
  es *lo que pusiste tú*, nunca un veredicto.
- **BORRAR quita el último país, uno a uno.** Nunca se vacía de golpe (regla 19).
- **Nada verde ni rojo antes de ¡VERIFICAR!** (regla 20).
- **Al verificar**, la cordillera correcta se traza en dorado encima y los países
  acertados se ponen verdes; los que se saltó parpadean en ámbar con "TE FALTÓ".
- **Se resuelve mirando:** las montañas están pintadas; se sigue el relieve.
- **Variedad:** el orden es del libro y no se toca. Varía el **tramo**
  (Venezuela→Bolivia, Colombia→Chile, los siete enteros…): los tramos seguidos de 4,
  5, 6 y 7 países → **10 recorridos**, todos verdaderos. (En el boceto dije 18: la
  cuenta real de un encadenado de siete es 4+3+2+1 = 10.) Los **no-Andes** (Brasil, Guyana,
  Surinam, Guayana Francesa, Paraguay, Uruguay) están siempre, así que no se
  acierta por descarte.
- **⭐ una por país del tramo** (4 a 7).
- **Respaldo:** tocar los países en orden hace lo mismo que arrastrar.

## R3 · «Arma América» — *encajar piezas*

Del "Aplico" del cuaderno p. 103. Arriba el **mapamundi con un hueco donde va
América**; abajo las piezas: **América del Norte**, **América Central y el
Caribe**, **América del Sur**, más **1-2 piezas intrusas** (África, Australia,
Groenlandia) que no entran en ninguna parte. Imán suave al acercarse; al encajar
**se enciende el nombre** de la parte.

- **Segunda tanda, la misma mano:** después bajan **tres tarjetas de países** que
  van sobre la parte a la que pertenecen (cuaderno p. 104 ej. 3). Es **una sola
  jugada** —el tablero se completa y se verifica una vez—, no dos actividades
  (regla 8).
- **Todo se puede quitar:** tocar una pieza puesta la devuelve; BORRAR saca la
  última.
- **Variedad:** tres piezas son siempre tres piezas — **es el punto flojo y está
  avisado**. Lo resuelven las tarjetas: el libro nombra **más de veinte países**
  repartidos entre los tres bloques y cada partida saca tres. Sin ellas la ronda
  se repite sola a la tercera partida. **La autora eligió CON tarjetas.**
- **Formas reales** (Natural Earth).

### Imágenes de la R3 (las genera la autora — prompts entregados 2026-12-01)

Cada parte se rellena con **su paisaje**, recortado por la forma del continente.
**Paisajes, sin personas.** Van como **fondo CSS**, nunca como `<img>`
sobredimensionado (regla 24). El juego arranca con **siluetas** y las imágenes
entran encima sin tocar la mecánica.

1. `l4t2-norte.jpg` — **16:9** — `horizontal image, 16:9 aspect ratio. Wide northern
   landscape: a vast evergreen pine forest beside a great wide river, snowy
   mountains far on the horizon, cold clear blue sky, soft daylight, rich natural
   colors, illustrated children's book style, no people, no text, no letters, no
   numbers`
2. `l4t2-central.jpg` — **16:9** — `horizontal image, 16:9 aspect ratio. Tropical
   coastal landscape: green volcanic mountains meeting a turquoise Caribbean sea,
   small palm-covered islands scattered offshore, warm sunny light, rich natural
   colors, illustrated children's book style, no people, no text, no letters, no
   numbers`
3. `l4t2-sur.jpg` — **3:4** — `vertical image, 3:4 aspect ratio. Tall snow-capped
   Andes mountain range on one side and dense green Amazon rainforest with a wide
   winding river on the other, bright daylight, rich natural colors, illustrated
   children's book style, no people, no text, no letters, no numbers`

Sin marcas (dan error en el generador) y sin texto. Respaldo: silueta de color
plano si la imagen falta.

---

## Riesgos anotados

| Riesgo | Cómo se ataca |
|---|---|
| **R3 con poca variedad** | tarjetas de países de un banco de 20+ (ya decidido) |
| **R1 con un solo dibujo** | 2 de las 5 líneas de la p. 114 → 10 combinaciones |
| **R2 con un solo orden** | tramos de la misma cordillera → 10 recorridos |
| **Mezcla de edades 8 ↔ 14** en un mismo juego | registro visual por tema, no global |
| Mapas | Natural Earth, nunca a ojo ni generados |
| Personas reales | no se dibujan ni se generan caras (foto p. 117 descartada) |
