# MEMORY.md — juego-11 "Estudios Sociales · Libros 4, 8, 9 y 10"

Bitácora del juego. Lo que hay que saber antes de tocarlo y que no se deduce del código.

## 2026-12-01 — Nace el juego, con el Libro 4 · Tema 2

**Encargo de la autora:** un juego nuevo con los **libros 4, 8, 9 y 10**, con esta
estructura — libro 4: 1 tema · libro 8: 1 · libro 9: 2 · libro 10: 3. Siete actividades.

**La regla que puso ella y que manda sobre todo lo demás:** *"los juegos del mismo libro
deben ser diferentes"*. Dentro de un libro no se repite una sola mano. El Libro 10 pide
**nueve verbos distintos** y el Libro 9, seis. Está en el inventario del `CLAUDE.md`.

**Guía: Sisa**, por el ciclo del elenco (11 mod 4 = 3), no por temática.

**Edades.** Las confirmó el patrón de sus propios juegos (libro N → N+4 años): libro 4 → 8,
libro 8 → 12, libro 9 → 13, libro 10 → 14. **Se le avisó de que el juego se sale del rango
del repo**: hasta ahora lo más alto eran los 11 años del Libro 7, y aquí conviven 8 con 14.
Cada tema lleva su propio registro visual.

### El diseño se aprobó ronda por ronda, en bocetos ASCII

Las tres rondas del Libro 4 · Tema 2 se le enseñaron **de una en una** en el chat y dio el
OK a cada una antes de construir nada. También eligió, sobre preguntas concretas:

- **los países del mapa de la R2 van CON su nombre escrito** (como el mapa de la p. 118),
  no en blanco — con nombre la ronda enseña *por dónde pasan los Andes*; en blanco habría
  que reconocer formas y se vuelve mucho más dura para 8 años;
- la **R3 va CON las tarjetas de países**, que es lo que la salva de repetirse.

### Lo que cambió respecto de lo aprobado — avisado

**El meridiano de Greenwich ya no es arrastrable en la R1.** En el boceto lo era. Al
construirlo se vio que en un globo con América de frente cae a **0,97 del radio**, pegado
al borde del disco, donde un meridiano se dibuja casi recto y mover un píxel vale muchos
grados: o es imposible de afinar o se acierta sin querer. Llevarlo a su propio globo
girado obligaba a cambiar de tablero a mitad de ronda y dejaba al Ecuador de canto, sin
revelado. **Va dibujado y rotulado, fijo, bajando por la derecha** — que es exactamente
como lo dibuja la p. 114. Quedan las cinco líneas horizontales.

### Lo que cazaron las pruebas (y no se habría visto a ojo)

1. **El Ecuador no se podía tocar.** En un mapa de toda Sudamérica es diminuto —que es
   justo lo que enseña el libro— y el centro de su caja cae fuera de su forma. El e2e lo
   destapó: la partida "perfecta" daba **9 ⭐ en vez de 12** porque el Ecuador se saltaba.
   Ahora, si el dedo no cae encima de ningún país, se coge el más cercano a 13 px.
2. **América Central salía como confeti.** Veinte islas sueltas de 38 px: ni se podía
   agarrar ni se leía como una pieza. Lo arregló el **borde de papel recortado**, que las
   une — y de paso da el aire del recortable del cuaderno.
3. **Con el mapamundi entero no cabía.** Hubo que **ampliar y recortar** a la ventana que
   importa (170°O–5°O), como en juego-14.
4. **Las tarjetas se iban al subcontinente equivocado.** La caja de América del Norte se
   traga el istmo, así que comparando rectángulos una tarjeta soltada sobre Centroamérica
   se asignaba a Norteamérica. Ahora se mira la **forma**, no la caja.
5. **Soltar en el mar del Caribe no acertaba nada.** Cada parte puesta lleva una zona de
   agarre ancha con su misma forma.
6. **Las piezas puestas se pintaban de verde antes de verificar**, que es cantar el
   veredicto. Ahora van en ámbar.
7. **El pie de la ronda pisaba el nombre de Sisa** en los tres viewports. Medía 452; mide
   410.
8. **La variedad de la R1 era floja**: con cap 2 solo salían 3 parejas posibles por
   partida (5 ejercicios distintos en 10 recargas). Con cap 1 quedan cuatro líneas libres.
   ⚠ Cap 3 sería **peor que ninguno**: dejaría dos libres y la pareja saldría forzada.

### Decisiones de contenido

- **Ninguna cara de persona real.** La foto de la reunión de la p. 117 queda fuera del
  juego; no se usa ni se genera.
- **Ningún mapa dibujado a ojo.** Todo de Natural Earth, generado por `gen-mapas.js`.
- **El orden de los Andes es el del libro y no se toca.** La variedad viene del tramo.
- **Groenlandia no es una pieza intrusa**: el libro la rotula en su mapa pero no la mete
  en ningún subcontinente. Ponerla de trampa castigaría a quien tiene buen instinto.

### Pendiente

- **Las tres imágenes de la R3** (`l4t2-norte.jpg` 16:9 · `l4t2-central.jpg` 16:9 ·
  `l4t2-sur.jpg` 3:4). Prompts entregados el 2026-12-01. El juego funciona sin ellas.
- **El título definitivo** (ahora es provisional, en 3 sitios).
- **El material de los libros 8, 9 y 10** — seis temas, sus botones salen apagados.

## 2026-12-01 — Llega el Libro 8 · Tema 4 "Las Américas y su geografía"

**Encargo de la autora:** *"este es el juego del libro 8, este libro es para chicos de 12
años, propónme las mecánicas"* — con las nueve páginas fotografiadas (libro 94-98 +
cuaderno 63-65).

**Se le propusieron tres mecánicas en bocetos ASCII y le gustaron las tres**
(*"es que los 3 me gustaron"*), así que entraron las tres, una por ronda. No hizo falta
descartar ninguna.

### Lo que se le dijo y conviene no olvidar

- **Pidió los prompts de imagen y la respuesta honesta fue que no hacen falta.** Las tres
  rondas son SVG + datos: el mapa tiene que ser tocable y las burbujas cambiar de tamaño
  en vivo, cosas que una imagen generada no puede hacer. Se le mandaron igual tres
  prompts de paisaje (uno por región, 4:3, sin personas) marcados como **opcionales**;
  por ahora **no se usan**.
- Los **mapas físicos de las pp. 94-96 no se copian ni se generan**: son imágenes con
  copyright. El mapa sale de Natural Earth.
- La **foto de los dos estudiantes de la p. 98** queda fuera: son personas reales.

### Lo que cazaron las pruebas (y no se habría visto a ojo)

1. **`page.screenshot` no funciona en esta máquina.** Falla con *"Unable to capture
   screenshot"* hasta en una página en blanco, así que **no se miró ni un PNG**. Todo el
   QA del tema mide el DOM, que para esto es más fiable de todos modos.
2. **Las chinchetas de los Andes y del Aconcagua caían a 11 px.** El centro de una forma
   larga no sirve: el Aconcagua está EN los Andes. Las cordilleras y los ríos se colocan
   ahora en el punto más despejado **de su propia forma**.
3. **La chincheta de la Patagonia caía justo sobre el borde** de su polígono —ni dentro ni
   fuera—, porque los vértices de una mancha están en su contorno. Ahora el interior se
   **muestrea con una rejilla**.
4. **El rótulo del océano Ártico se salía del mapa** por arriba: hubo que subir la ventana
   de 74°N a 80°N.
5. **Medir la distancia entre chinchetas no basta.** El generador decía "ninguna pareja a
   menos de 46 px" y `espacios-l8t4.js` encontró igualmente **Sierra Madre pisando al
   Misisipi** y el **Orinoco pisando al Atlántico**: lo que se pisa es la **pastilla**
   (92 px de ancho y dos rótulos de alto, por el revelado), no el punto. La lista de
   parejas prohibidas se calcula ahora con esa huella y viaja dentro del mapa generado.
6. **El medidor de solapes general se salta los `<svg>`**, que es donde viven esas
   pastillas. Sin una segunda pasada dedicada, decir *"nada superpuesto"* habría sido
   falso (regla 25).
7. **Con la bandeja llena, el enunciado se metía bajo el bloque RONDA** del HUD: seis
   rótulos ocupan dos filas y el contenido no cabía. El mapa bajó de 318 a **286 px**.
8. **El e2e cazó un fallo del propio test, no del juego**: el rótulo de cada balanza va en
   mayúsculas **por CSS**, así que el `textContent` conserva el texto original. Comparando
   en mayúsculas no encontraba el duelo y el test "perfecto" tiraba al azar, dando 6 ⭐ en
   vez de 9.
