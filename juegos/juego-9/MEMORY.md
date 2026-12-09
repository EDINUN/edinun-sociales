# MEMORY.md — bitácora de juego-9

## 2026-12-09 — Nace el juego

La autora pidió crear juego-9 como hub de **cinco** libros: 4 → 1 tema, 7 → 1,
8 → 2, 9 → 3, 10 → 2. Nueve actividades.

Antes de clonar nada se comprobó que esos cinco libros **ya tienen temas jugados**
en juego-11 (libros 4, 8, 9 y 10) y juego-12 (libro 7, los cinco temas). Se le avisó
y confirmó que juego-9 son **otros** nueve temas. La tabla de lo cogido está en
`CLAUDE.md`.

Motor heredado del juego-11 con prefijo `J9`/`j9`. Hizo falta un **quinto gradiente**
(verde) porque el estándar solo definía cuatro posiciones: ningún juego había tenido
cinco libros.

## 2026-12-09 — Libro 4 · Tema 3, el primero

"El bienestar general: trabajo de las autoridades", 8 años, 10 ⭐.

Las tres mecánicas se aprobaron una por una con bocetos ASCII. **Dos propuestas se
cayeron por el camino:**

1. La R1 original era una **cuadrícula de cien personitas** para pintar los datos de
   pobreza de la p. 63 ("26 de cada 100"). La autora: *"no me gusta"*, sin más. Se
   reemplazó por "Arreglar el pueblo".
2. La R3 original era una **sopa de letras** (la del cuaderno p. 59). *"no no quiero
   sopa de letras"*. Tras dos fallos seguidos se le ofreció elegir el contenido y el
   gesto; pidió que propusiera yo. Se le dieron dos opciones completas —rueda que se
   gira y esquema que se apila— y eligió la rueda.

De la opción que descartó quedó anotado un dato útil: el esquema del Consejo **no
funcionaba** sin meter una pieza de fuera del libro (el Alcalde, que es del cantón),
y eso se le dijo antes de que eligiera, no después.

### Las ilustraciones

Pidió los prompts a mitad de la construcción. Se le dieron **cinco, cuadrados 1:1**,
midiendo antes el contenedor real (regla del juego-5: nunca dar prompts a ciegas).
Llegaron mientras se montaba el juego.

⚠ **Dos de los cinco archivos eran el mismo** (`prob-analfabetismo.jpg` y
`prob-urbana.jpg`, mismo sha1). Se comprobó mirando las imágenes, no los nombres: la
buena es la urbana. La de analfabetismo quedó en `null` → esa ventana sale con emoji.

Las cuatro buenas se verificaron una a una abriéndolas. Al verlas se cambió el diseño
de la ventana: a 86 px no se leía nada, así que el dibujo pasó a **llenar la ventana**
con el nombre en una banda encima.

### Tropiezos del montaje

- `cabecera.jsx` y `helpers.jsx` declaraban los dos `useStateG`: el bundle salía con
  "Identifier already declared". La cabecera se quedó solo con el comentario.
- `bundle.js` **no** arma `game-screens.jsx`. Se editó una pieza, se llamó a
  `bundle.js` y se empaquetó la versión vieja. De ahí nació `.planning/armar.sh`.
- La R3 medía 346 de 462 contra 392 y 408 de las otras dos. Se le agrandó la rueda
  hasta 390: centrado no es lo mismo que lleno.
