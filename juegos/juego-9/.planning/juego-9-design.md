# juego-9 — "Estudios Sociales · Libros 4, 7, 8, 9 y 10" (título provisional)

Hub multi-LIBRO de **cinco** libros, con Home de dos niveles (Libro → Tema).
Guía **Domi** (ciclo del elenco: 9 mod 4 = 1). Estructura fijada por la autora
el 2026-12-09.

| Libro | Temas | Estado |
|---|:--:|---|
| 4 | 1 | ✅ Tema 3 "El bienestar general" |
| 7 | 1 | ⏳ |
| 8 | 2 | ⏳ |
| 9 | 3 | ⏳ |
| 10 | 2 | ⏳ |

⚠ **Nueve temas, todos distintos de los del juego-11 y el juego-12**, que ya ocupan
otros temas de esos mismos cinco libros. La tabla de qué está cogido vive en
`CLAUDE.md`.

## Verbos

Dentro de un mismo libro no se repite una sola mano. Entre libros distintos sí se
puede reutilizar un gesto con otro contenido — con 9 temas no caben 27 manos
distintas, y es el mismo criterio que se acordó en el juego-12.

| Libro · Tema | R1 | R2 | R3 |
|---|---|---|---|
| **4 · T3** | arrastrar la obra a su sitio | abrir ventanas y elegir | girar una rueda |

## Libro 4 · Tema 3 — "El bienestar general: trabajo de las autoridades"

8 años · D.C.D. CS.2.2.12 y CS.2.3.11 · libro pp. 62-65 · cuaderno pp. 57-60.
10 ⭐ (4 + 3 + 3).

### R1 — Arreglar el pueblo · ARRASTRAR

Cuatro sitios del pueblo, cada uno con lo que le falta escrito debajo; cuatro obras
en la bandeja. El hueco bajo el dedo se enciende **celeste** antes de soltar, la obra
puesta queda en **ámbar** y se quita tocándola. La pieza **aterriza** con
`element.animate()`. Banco de 6 (las funciones de la p. 65 que son obras colocables),
4 por partida.

Lo que queda fuera: "supervisar los servicios públicos y enfrentar emergencias", que
no es una obra que se pueda soltar en un sitio. Se usa en la R3.

### R2 — Las ventanas del pueblo · ABRIR Y ELEGIR TOCANDO

Una definición arriba y cuatro ventanas cerradas. Se abren tocándolas —todas las que
quiera, para comparar— y se elige una volviendo a tocarla. Banco de 5 problemas
(pp. 63-64), 1 correcto + 3 de relleno por partida. La **mortalidad queda fuera** a
propósito. Ilustraciones cuadradas de la autora, con respaldo de emoji.

### R3 — La rueda del Consejo · GIRAR

Una tarea arriba, el **acta** del Consejo a la izquierda (siempre visible, es de donde
se saca la respuesta) y una rueda de cuatro autoridades a la derecha. Se gira con el
dedo —suelta y encaja en la posición más cercana— o con los dos botones ↺ ↻. Arranca
siempre en una posición que **no** es la correcta: acertar sin mover no se premia.
Banco de 6 tareas (art. 252 y art. 263), 1 por partida.

El **Vice prefecto** está en la rueda pero nunca es la respuesta: el libro no le da
función propia.

## Riesgos conocidos

- **Falta la ilustración de analfabetismo** (la que llegó era un duplicado de la de
  concentración urbana). Esa ventana sale con emoji hasta que llegue la buena.
- **El quinto gradiente (verde) es nuevo** en el estándar, que solo definía cuatro.
- Los cuatro libros pendientes salen apagados ("Próximamente") en el Home. Un libro
  con `temas: []` no se puede abrir.
