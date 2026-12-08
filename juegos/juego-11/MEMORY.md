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

## 2026-12-01 — Reparto del espacio en las tres rondas del Libro 4

La autora mandó tres capturas con el hueco marcado en rojo. Lo que se hizo:

1. **R1 — el globo se dibuja al 110 %** (300 → 330 px). Lo que impide subir más no es
   el alto, es la **pastilla del rótulo** por la derecha: para ganar esos 30 px hubo que
   arrimarla de `D+4` a `D-6`. El `viewBox` no cambia, así que `yDesde` y la tolerancia
   en grados siguen valiendo igual.
2. **R2 — el mapa se dibuja al 108 %** (341 → 368 px de alto). Aquí el tope es el
   rótulo **"Ecuador"**, que cuelga por la izquierda hacia el nombre de la guía: hubo
   que arrimarlo de x −50 a −34 (y "Chile" con él) para que el mapa pudiera crecer.
3. **R3 — el tablero al 98 %** y, sobre todo, **la pista de la pieza intrusa ya no se
   apaga**. Estaba colgada de `faltanPartes > 0`: encajadas las tres partes, la frase
   desaparecía y quedaba una pieza huérfana en la bandeja sin ninguna explicación.
   La autora lo dijo tal cual: *"no encuentro en dónde va lo que está encerrado en
   rojo"*. Ahora se lee hasta que se verifica, y de paso llena el pie, que era la
   mitad del hueco que ella marcó.

**⚠ El 104 % en la R3 NO entra**: `espacios-l4t2.js` lo tumbó en los tres viewports.
Con la bandeja llena, las 4 piezas más los 3 países ocupan **dos filas**, no una, y el
enunciado se sube al bloque RONDA. El techo real es 98 %.

**También se cambió el bocadillo de la R2** a *"Baja sin saltarte ningún país."* La
autora trazó Colombia → Ecuador → Perú en un tramo que iba de Venezuela a Chile y no
entendió el fallo: el enunciado nombra los dos extremos, pero *"Pasa el dedo por las
montañas"* no decía que los extremos también se pisan.

---

## 2026-12-01 · La autora jugó el Libro 8 · Tema 4 (tres arreglos)

1. **El carril se usa entero.** Marcó en rojo la franja muerta bajo el mapa de la R1 y
   el hueco de abajo de la R2. El mapa sube a **296** y las balanzas reparten el aire
   **dentro** (fichas y rótulos más grandes, más hueco entre ellas), no en márgenes.
   Medido sobre el DOM: R1 444/462, R2 411/462, R3 428/462, con el sobrante partido
   por igual arriba y abajo. ⚠ Que no haya solapes no dice nada del aire que sobra:
   `espacios-l8t4.js` daba verde con la R2 ocupando 322 de 462.

2. **Un rótulo puesto se mueve a otra chincheta** sin pasar por la bandeja. El
   quid está en distinguir el arrastre del toque: al soltar, la chincheta de origen
   sigue bajo el dedo y se traga el rótulo otra vez, así que por debajo de 7 px de
   recorrido se trata como toque y el rótulo vuelve a la bandeja. Lo comprueba
   `mover-rotulos-l8t4.js` (poner · mover · quitar).

3. **La R3 no se entendía.** *"dice Colombia y no se puede jugar, no sé cómo es"*: las
   seis burbujas iban en una sola rejilla, y la que hay que estirar era un punto de
   8 px que no parecía tocable (regla 32). Ahora cada fila lleva su rótulo —*"Estas ya
   están puestas · mírales el tamaño"* / *"Estira estas tres con el dedo"*— y la burbuja
   vacía trae aro de agarre punteado con la flecha ↔.

**El bocadillo de la R1 queda en *"Arrastra al lugar correcto."*** — lo pidió corto.

**Y fuera el pie de las tres rondas** (mismo día): yo había puesto bajo la mecánica una
línea explicando el revelado —*"En verde, el nombre que iba en cada chincheta"*— y la
autora no la entendió ni la había pedido: *"¿quién te dijo que la respuesta correcta o no
sé qué es eso debe mostrarse abajo? quita eso"*. **Regla 30 otra vez: el texto que no
pidió, no va.** El revelado ya se explica solo en el dibujo. Los 26 px que ocupaba el pie
se los quedó la mecánica (mapa 296 → **330**, balanzas con más aire), no un margen vacío.

## 2026-12-01 — Fuera el texto de debajo del ejercicio, y el globo al 128 %

**La autora quitó de raíz el texto que yo había puesto debajo de cada ronda**
(*"¿quién te dijo que la respuesta correcta debe mostrarse abajo?"*). No lo había
pedido nunca. **Ninguna ronda de este tema lleva ya texto bajo el ejercicio**, ni
siquiera una pista: lo que hay que saber va en el enunciado, en el bocadillo de la
guía, o lo enseña la mecánica al revelar. La pista de la pieza intrusa se la quité
también cuando volvió a verla — la enseña el bocadillo al soltarla sobre el tablero.

**El globo subió a 128 %.** Lo que limita no es el alto del carril: es la **pastilla
del rótulo**, que choca por la derecha con la columna de botones. Para llegar al 128 %
hubo que meterla **34 px sobre el borde del disco**.

### ⚠ El medidor general NO ve lo que está dentro de un `<svg>`

Es la misma trampa que ya mordió en el Libro 8, y volvió a morder aquí: la pastilla
del **Círculo polar ártico** se pintaba encima del rótulo **"Meridiano de Greenwich"**
—y el ártico descansa justo ahí, y=12 es su sitio correcto, así que al verificar el
solape se quedaba fijo— y `espacios-l4t2.js` lo daba todo OK. Lo cazó la autora en una
captura, no la prueba. Greenwich se movió a `(2R−12, 46)` anclado a la derecha, lejos
de las cinco posiciones correctas, y **se escribió `.planning/sonda-r1-svg.js`**, que
mide cada pastilla en tres alturas contra Greenwich, los botones y el nombre de la
guía. Pasarla siempre que se toque el tamaño del globo o de las pastillas.

### La R2 se deshace tocando

Pedido suyo: **tocar un país ya marcado lo quita, y con él todo lo que vino después**
(el recorrido es una fila; quitar uno de en medio dejaría un salto). Solo deshace el
**toque**: arrastrando hacia atrás no se borra nada, que si no el dedo se comería su
propia ruta al volver. Comprobado por `.planning/sonda-r2-deshacer.js`.

## 2026-12-01 — La cordillera, y el puzle sin intrusa

**La cordillera ya no es una mancha café maciza.** La autora leyó Argentina como
marcada sin haberla tocado, y tenía razón: el café `#a9754a` y el ámbar de "lo
marcaste tú" `#e8a33d` son el mismo tono, y encima la mancha se pinta POR ENCIMA del
país, así que Chile y Argentina —casi enteros bajo los Andes— se veían igual los
marcaras o no. **La ronda no se resolvía mirando.** Ahora es un rayado de montañitas
(`<pattern>`) sobre un velo oscuro traslúcido: se lee como montañas y el ámbar se ve
a través. ⚠ Si alguna vez se vuelve a rellenar en macizo, vuelve el mismo fallo.
Eligió **no rotularla**.

**Fuera la pieza intrusa** (*"si esa parte que sobra no va en ningún lugar mejor no la
muestro"*). La bandeja trae las tres partes y los tres países. `J11_INTRUSO` y
`J11_INTRUSO_CAJA` siguen generados en el bloque de mapas pero **ya no se usan**.

### Dónde se posa una tarjeta — y por qué no es donde está el país

Preguntó por qué "Estados Unidos" quedaba en la frontera con Canadá. **La tarjeta no
dice dónde está el país: dice a qué parte lo mandó el chico**, y se aparcaba en el
centro de la caja de su parte — que en América del Norte es justo esa frontera.

**No puede ponerse en el sitio real del país**: la tarjeta tiene que quedarse donde la
soltaron, aunque esté mal, o se cantaría el veredicto antes de ¡VERIFICAR! (regla 20).
Así que cada parte aparca ahora sus tarjetas **en el mar de al lado** (`J11_PARTE_ANCLA`,
en grados reales del mapa generado), donde no pueden leerse como una posición.
Comprobado por `.planning/sonda-r3-tarjetas.js`, que mide las nueve combinaciones con
`isPointInFill` contra las formas reales.

**Y salió un fallo que no se veía:** soltar una tarjeta ENCIMA de otra ya posada no
acertaba nada, porque `closest("[data-qa^=parte-]")` no encuentra nada sobre una
tarjeta. Ahora cuenta como soltarla en la parte de esa tarjeta.

## 2026-12-01 — Las dos reglas del cotejo de la R2 (las pidió la autora jugando)

**1 · Chile y Argentina valen en cualquier orden.** El libro los lista *"…Bolivia,
Chile y Argentina"*, pero **ese orden, para esos dos, no existe sobre el mapa**: los
Andes SON la frontera entre ellos, están lado a lado, no uno encima del otro. Un chico
que baje la montaña con el dedo puede llegar antes a cualquiera de los dos y acierta
igual. Para los otros cinco el orden sí es de norte a sur de verdad. Lo cazó ella
jugando, preguntando *"como dice solo hasta Argentina, ¿por qué debía ser también
Chile?"*. ⚠ No extender la excepción a más parejas sin mirar el mapa.

**3 · Saltarse uno no echa a perder lo demás.** Se comparaba **puesto por puesto**, así
que empezar en Colombia en vez de Venezuela corría toda la fila y los seis países
restantes, pisados bien, contaban como fallados: **0 ⭐ por un despiste del arranque**.
Ahora `j11Cotejo` recorre la ruta en orden y vale todo país del tramo que llegue
después del último acertado. Lo que falta sigue faltando y lo que sobra sigue sobrando.

**El mapa se pinta con la MISMA función con la que se puntúa.** Antes eran dos caminos
separados (el `verificar` contaba por índice y el render repetía la cuenta a mano), que
es justo por donde se cuelan las incoherencias.

Comprobado por `.planning/sonda-r2-orden.js`, que lee `j11Variantes` y `j11Cotejo` del
propio `game-screens.jsx` —no copia el código— y pasa once casos.

### Pendiente que ella NO ha decidido

- **Que Sisa diga el resultado al verificar** (*"Te faltaron Chile y Argentina"*). Los
  tres colores del revelado —verde acertado, amarillo faltó, rojo sobró— **no los
  explica nadie en pantalla**, y ella misma preguntó qué significaban.

### Decisión de la autora: EL ORDEN SE MANTIENE

Preguntó si exigir el orden o dejar pintar como uno se acuerde, y eligió **mantenerlo**.
El razonamiento que se le dio y que ella aceptó: **el orden es la ronda**. Sin él, el
ejercicio pasa a ser *"marca los países de los Andes"* — clasificar, que es justo lo
que hace la R3 del puzle, y quedarían dos rondas pidiendo lo mismo con otro disfraz.
Además el gesto es **arrastrar el dedo por la montaña**: jugando así el orden sale
solo, siguiendo el relieve; solo "cuesta" a quien va tocando país por país.

⚠ Con las dos excepciones de arriba (Chile/Argentina en cualquier orden, y saltarse
uno no arrastra), **el orden que se exige es solo el que se puede ver en el dibujo**.
Si alguna vez se quita el orden, hay que cambiar también el enunciado: "La cordillera
baja de X a Y" está prometiendo un recorrido.

## 2026-12-01 — Las tres RANURAS de la R3 (idea de la autora)

No le terminaba de gustar la ronda: *"los nombres no se colocan donde deberían"*. Y
tenía razón de raíz — **el tablero es un mapa, y sobre un mapa cualquier sitio donde
pongas un nombre dice algo**. La tarjeta tiene que quedarse donde la soltaron aunque
esté mal (regla 20), así que no puede ir al sitio real del país; aparcarla en el mar
quitaba la mentira pero la dejaba sin significado.

Se le propusieron dos salidas (cajones bajo el mapa · cajones y al verificar los
nombres vuelan a su país real) y **ella propuso una mejor**: que el mapa diga dónde
está cada parte, para colocar los países según eso.

**Resultado:** cada parte tiene su **ranura** en el mar de al lado — una placa con el
nombre de la parte, visible **desde el principio**, y debajo los países que el chico
mandó ahí. Antes los tres nombres solo salían DESPUÉS de verificar, cuando ya no
servían de nada, y había que adivinar dónde empieza América Central. Se puede soltar
sobre la parte o sobre la placa. La placa va apagada hasta que su parte está encajada.

⚠ **La ranura de norte no puede subir**: por encima de la latitud 48 se mete en
**Alaska**, que en esta ventana llega hasta el borde izquierdo. Va frente a California.
⚠ **La de sur va justa**: con sus tres tarjetas acaba en **276 de 278** px de tablero.
Por eso `sonda-r3-tarjetas.js` comprueba ahora también que nada se salga del tablero,
además de medir las tres placas contra la tierra con `isPointInFill`.

## 2026-12-01 (tarde) · Fuera "Infla la burbuja", entra "La lupa viajera"

La autora jugó la R3 y dijo *"se me hace aburrida, ¿cómo la podemos mejorar?"*. El
diagnóstico no era el dibujo: **era el verbo**. Estirar una burbuja hasta una cifra es,
para las manos, lo mismo que inclinar la balanza de la R2 — mirar dos números y
comparar. Dos rondas seguidas con el mismo gesto se hacen pesadas por mucho que cambien
de forma. (Y con la R1 ya iban tres rondas de "mira y coloca".)

**Lo que la arregla es esconder el dato.** En la lupa el mapa está mudo y la información
solo aparece bajo el cristal: el chico tiene que **barrer** el mapa para encontrar el
país de cada cifra. Mismo contenido (la tabla de población de la p. 97), gesto nuevo.

**No repite a la R1 aunque las dos usen mapa:** en la R1 TRAES un nombre y lo COLOCAS;
aquí no traes nada, lo BUSCAS. Si alguien le pone rótulos fijos al mapa, la ronda muere.

Dos cosas técnicas que costaron:
- **El ancla de cada país se muestrea del interior**, no del centro de su caja: la caja
  de EE. UU. abarca Alaska y su centro cae en Canadá. Mismo método que las chinchetas.
- **El peso del mapa decide si Babel se queja.** Con los 54 KB del primer intento el HTML
  pasó de 500 KB y el humo contó el aviso de Babel como error de consola. Se afina el
  trazo solo donde importa: países de la tabla finos, resto de América basto (38 KB).

La ronda retirada se guarda en `.planning/piezas/_retirado-burbujas-l8t4.jsx`.

## 2026-12-01 — Últimos retoques de la R3, todos pedidos por la autora

1. **Se revela la respuesta correcta de los países.** Antes el país mal colocado solo
   se ponía rojo: te enterabas de que estaba mal, pero no de cuál era la respuesta.
   Ahora el rojo **se queda donde lo puso el chico** y además sale **su sombra verde,
   con borde de puntos, en la ranura a la que sí pertenecía** (regla 6).
2. **"¡Listo!" en la bandeja** cuando ya está todo colocado, para que no se quede en
   blanco. ⚠ En dorado, NI VERDE NI ROJO: todavía no hay veredicto (regla 20).
3. **Un país colocado se vuelve a arrastrar**, de una ranura a otra sin pasar por la
   bandeja; soltado fuera del tablero vuelve a la bandeja. Antes, tocarlo lo devolvía
   abajo de golpe y había que arrastrarlo otra vez desde cero.
   Comprobado por `.planning/sonda-r3-recolocar.js`.
4. **⚠ EL BOCADILLO DE LA R3 NO CAMBIA.** Lo pidió ella explícitamente: *"no me gusta
   cómo el bocadillo va cambiando, deja algo establecido"*. Se quitaron los `say()` de
   la ronda ("Encajó…", "Primero encaja esa parte"). **No volver a meter avisos
   sueltos ahí.** Lo que decía el aviso lo dice ahora el bocadillo fijo:
   **"Primero las piezas, después los países."**
5. **El enunciado ya no dice "parte"** (no le gustaba): *"Arma el continente americano
   y pon cada país en **su región**"*. Se eligió *región* por ser la palabra del área
   y la de las placas del mapa.
6. **El bocadillo de la R2** pasó a **"Sigue las montañas de arriba abajo."** El
   anterior ("Baja sin saltarte ningún país") era una regla, no un gesto, y repetía lo
   que ya promete el enunciado.

**Pendiente:** las R1 y R2 SÍ siguen con bocadillo cambiante ("Pasaste por Perú",
"Quitaste Bolivia", "Moviendo…"). Se le preguntó si quiere fijarlos también; no ha
contestado.

## 2026-12-01 (noche) · Tres cosas que salieron de jugarlo

1. **La bandeja vacía no puede quedarse muda.** Al colocar el último rótulo de la R1, el
   hueco se quedaba en blanco: *"debería verse algo así como de listo"*. Ahora en ese
   mismo hueco sale **"Ya están todos. Pulsa ¡VERIFICAR!"** — aviso, no corrección: no
   dice si están bien puestos.

2. **Dos colores translúcidos sobre el verde del juego no se distinguen.** En el revelado
   de la R2, el acierto y el fallo se veían casi igual: *"quiero que se note más cuál fue
   la correcta y cuál la incorrecta"*. Lo que lo arregla es **color sólido con letra
   oscura** (verde el que gana, rojo el fallado), **✗/✓ delante del nombre** y **apagar al
   40 %** el lado que no entra en juego. El contraste lo da el relleno, no el borde.

3. **"No puedo seleccionar Ecuador."** Dos fallos en el mismo sitio, y los dos míos:
   - El mapa de la lupa solo tenía **vivos los diez países de la tabla**; el resto era un
     único trazo de decorado, así que Ecuador no existía para el juego. Ahora están **los
     31 países de América sueltos**: el que el libro no tabula se destapa con **su nombre
     y sin cifra** (no se inventa ninguna), y así además se ve que no puede ser el de la
     pista.
   - Y el trazado **aligerado** del Perú se comía al Ecuador por el borde, así que la lupa
     decía "Perú" estando sobre Ecuador. Regla nueva: **si el punto cae en varios países,
     gana el más pequeño** — el chico nunca se traga al grande.
   - De paso: **a un país pequeño hay que aligerarle menos el contorno**, o desaparece.
     Con tolerancia fija se esfumaban Belice, El Salvador, Jamaica, Puerto Rico, Bahamas
     y Trinidad.

## 2026-12-02 — Libro 9 · Tema 2 "El sentido de las revoluciones independentistas"

**Encargo:** *"vamos a crear el primer juego del juego 11 libro 9"*, con las páginas
fotografiadas (libro 101-103 + cuaderno 71-72, D.C.D. CS.4.1.35). Edad 13.

**Las tres mecánicas se aprobaron una a una, en bocetos ASCII**, como siempre:
palancas · línea de tiempo · derribar. ⭐ 3 + 4 + 4 = **11**.

### La R3 la eligió ella sabiendo el reparo

Se le ofrecieron dos salidas para las "limitaciones": el **muro** (tirar de los bloques
y ver cuáles no se caen) y **la cuenta de la independencia** (financiarla con dinero
prestado y devolverlo). **Se le dijo por delante que el muro, por debajo, es "decide
cuáles caen y cuáles no" — dos montones con buen disfraz**, que es lo que ella rechaza
en bloque. Lo eligió igual. **No hace falta volver a discutirlo.**

### ⚠ CHOQUE DE VERBOS CON EL TEMA 1, SIN RESOLVER

Otra sesión construyó el **Tema 1** el mismo día. Sus manos: *arrastrar un año* ·
*componer una sigla* · *pintar tocando*.

- **La R3 se corrigió a tiempo**: tocaba para marcar, igual que su R3. Ahora **se tira
  del bloque arrastrándolo** fuera del muro (y el toque seco queda de respaldo, umbral
  de 7 px, como en el Libro 8).
- **La R1 sigue chocando**: mis palancas y su barra del año son la misma mano. Se le
  dieron dos recambios —*"Reparte el mando"* y *"Parte el territorio"*— y **no ha
  elegido**. El tema funciona con palancas mientras tanto.

### Lo que cazaron las pruebas

1. **El bloque que se cae tapaba al de abajo.** Lo dejé desvaneciéndose a 0,15 de
   opacidad y seguía ocupando sitio: solape en los tres viewports. Ahora **se va del
   todo** y queda el hueco — que además es la imagen que cierra el tema.
2. **El QA del Libro 9 ya no entra directo**: con dos temas hay que elegir uno antes de
   que ENTRAR se encienda. ⚠ Eso **rompe los scripts del Tema 1**, que entraban derecho.

### ⚠ La otra sesión cambió cómo se empaqueta el juego

Sacó los **mapas generados** del bloque de Babel a un `<script data-mapas="1">` propio:
eran 339 KB de los 500 y el navegador los recompilaba en cada arranque. **Es un cambio
bueno**, pero `game-screens.jsx` **ya NO lleva los mapas**: quien lo concatene a mano
tiene que dejarlos fuera o el juego no carga (lo aprendí rompiéndolo).

## 2026-12-08 · Libro 10 · Tema 1 — "Estados nacionales latinoamericanos"

Material entregado por la autora: **libro pp. 21-22 + cuaderno p. 11**, fotografiadas.
D.C.D. **CS.4.1.42**. Es el **Tema 3 del libro**, pero el **primero que se construye**,
así que su clave es `l10-t1` (mismo criterio que `l9-t1`). **Edad 14, ya confirmada** —
deja de estar "por confirmar" en la tabla.

**Tres verbos nuevos, ninguno de los doce gastados**: girar una llave · empujar dos mitades
en una · verter sobre un mapa. ⭐ 4 + 3 + 3 = **10**, así que la partida perfecta da 10
sin que el motor escale nada.

### Lo que no se vio hasta implementarlo: el lazo de la R3 era UNA decisión

La autora aprobó en boceto un **lazo elástico** con cuatro tiradores sobre el mapa, para
rodear lo que Bilbao llamó América Latina. Al ir a construirlo salió el problema: **México,
América Central y América del Sur están los tres al sur de Estados Unidos**, así que parar
el borde de arriba en esa frontera **acierta la ronda entera de un gesto**. Los otros tres
tiradores eran decorado, y el gesto que quedaba —subir y bajar un borde— es la mano de la
R1 del Libro 4.

Se lo expliqué con el dibujo del continente y **lo cambió ella**. Ahora se **vuelca un
cántaro** con el nombre escrito y el color inunda la región donde cae: tres vertidos, tres
decisiones, y verterlo sobre EE. UU. o Canadá es el fallo.

👉 **La lección**: un boceto ASCII no enseña si las decisiones son independientes. Antes de
prometer "N estrellas" hay que mirar si acertar una ya resuelve las demás.

### Dos fallos que cazaron los scripts, no el ojo

1. **`onClear` espera un OBJETO `{puede, fn}`, no la función suelta.** Pasarla suelta hace
   que React la tome por un *updater* de `setLimpiar` y **la ejecute en cada render**: la
   R1 parecía muerta —se giraba la llave y no pasaba nada— porque el estado se borraba
   solo. No da ningún error en consola.
2. **La R2 escondía una pieza que aún no se había usado.** La raíz de la izquierda vivía
   dentro de la fila de su pareja, así que al fundir esa fila desaparecía y la ronda no se
   podía cerrar. Lo cazó el **e2e de la partida perfecta**, que se quedó colgado esperando
   a que ¡VERIFICAR! se encendiera.
3. **La R2 medía 280 de los 462 del carril** (91 px desperdiciados arriba y abajo), el
   mismo defecto que la autora cazó en el Libro 9. Con `huecos-l10t1.js` subió a 406, y las
   tres rondas quedaron parejas: **420 · 406 · 408**.

### Coordinación con la otra sesión

Está construyendo el **Tema 2 del Libro 10** ("Fronteras en América Latina", CS.4.1.44).
Le pasé mis tres verbos y retiró su R3, que era una banda elástica y chocaba con mi lazo.
Inventario del Libro 10: girar · empujar · pintar (míos) + apilar · entregar · tender
(suyos) = 6 de 9. **Quedan 3 para el tercer tema.**

⚠ **En cuanto el Libro 10 tenga dos temas, `openLibro` deja de preseleccionar y ENTRAR
queda apagado.** Los míos (`e2e-l10t1.js`, `espacios-l10t1.js`, `huecos-l10t1.js`,
`variedad-l10t1.js`, `humo-l10t1.js`) entran directos y **habrá que arreglarlos**. Esa
sesión se ofreció a hacerlo cuando entre su tema.

---

## Libro 10 · Tema 2 — "Fronteras en América Latina" (2026-12-08)

D.C.D. **CS.4.1.44**, libro pp. 45-46 + cuaderno pp. 30-31, **edad 14**. Clave `l10-t2`.
**⭐ 3 + 4 + 3 = 10 justas** — el primer tema del repo que no necesita que el motor escale.

Verbos: **apilar bloques · entregar un trozo de territorio · tender un cable**. Ninguno
repite los del Tema 1 (girar · empujar · pintar), con lo que el Libro 10 lleva **6 de sus
9 verbos** y quedan 3 para el tercer tema.

### Lo que decidió el contenido

- **La Gran Colombia se quedó fuera.** El Libro 9 · Tema 1 ya la cuenta entera (1819 ·
  1822 · 1830). Repetirla habría sido el mismo tema dos veces con otro dibujo, así que
  este se quedó con **la raíz colonial de las fronteras y las cuatro guerras**.
- **Las dos fotos de la p. 46** (soldados paraguayos, Cenepa) son **personas reales**: ni
  se usan ni se generan. El tema salió **sin una sola imagen**, y no por falta de ganas —
  los dos mapas tienen que ser tocables y una imagen generada no se puede arrastrar.
- **La cita del tratado va sin año**: la p. 46 escribe *"en 1846"* en la frase del
  tratado y *"1846-1848"* en el título de la guerra. No se copia la contradicción ni se
  corrige inventando (regla 10): se cita la parte que no lleva fecha. **Avisado a la
  autora.**
- **Fuera del banco de la R2:** Colorado, Kansas, Wyoming y Oklahoma, porque el libro dice
  *"una PARTE de"* y mover el estado entero diría algo que el libro no dice; y **Texas**,
  que se anexó antes del tratado.

### Lo que cazaron las sondas (y no se habría visto mirando)

1. **Choque de nombres con la otra sesión.** Las dos piezas del Libro 10 declaraban
   `j11L10R1Build`, `j11L10R2Build` y `j11L10R3Build`: Babel abortaba el bundle entero con
   *"Identifier has already been declared"* y **el juego no pintaba nada**. En un juego
   multi-tema con dos sesiones a la vez, **el prefijo tiene que llevar el TEMA, no solo el
   libro** (`j11L10T2R1Build`).
2. **Un rótulo muerto pisando la pirámide.** Había dejado un `<div>` de rótulo invisible
   *por color* (`rgba(255,255,255,0)`) pero con su caja intacta, y se solapaba con el
   primer bloque de la base en los tres viewports. Invisible ≠ inexistente.
3. **Tres topes del FIFO mal puestos.** Si al descartar los recientes quedan EXACTAMENTE
   los k que hacen falta, el reparto deja de ser azar: sale siempre el complemento del
   anterior y el juego **alterna entre dos grupos fijos**. Con los topes corregidos:
   8 · 14 · 8 repartos distintos en 14 recargas.
4. **Medir la huella, no la distancia.** Mi primera sonda de rótulos comparaba la
   distancia entre anclas con un umbral a ojo y cantaba *"Sonora ✖ Chihuahua"*. Midiendo
   la **caja real del texto** (la misma letra que pinta la ronda) no se pisan. Es la misma
   lección del Libro 8, pero al revés: allí el umbral dejó pasar solapes, aquí inventó uno.

### Coordinación con la otra sesión

Los cinco QA del Tema 1 (`e2e-l10t1.js`, `espacios-l10t1.js`, `huecos-l10t1.js`,
`variedad-l10t1.js`, `humo-l10t1.js`) **ya están arreglados**: desde que el Libro 10 tiene
dos temas, `openLibro` no preselecciona y hay que elegir el tema antes de ENTRAR. Llevan
la constante `TEMA_L10T1` arriba para que el día que cambie el rótulo se toque en un sitio.

## 2026-12-08 · La R2 del Libro 10 Tema 1 se rehízo DOS veces el mismo día

La autora tumbó dos versiones seguidas de la misma ronda:

1. **Fundir** (soltar una pieza encima de otra) — «no me agrada eso de poner encima,
   o dime de qué se trata, no lo tengo claro». Soltar-encima no dice por sí solo qué
   relación se está afirmando entre las dos cosas.
2. **Unir con líneas** — lo pidió ella y yo lo construí sin avisar. A media faena lo
   cazó: «ESTO DE UNIR YA TENEMOS EN EL TEMA 2, PORQUE NO ME DIJISTE». Y era cierto:
   la R3 del Tema 2 es *Tiende el cable*, tirar de un borne hasta el otro.

⚠ **La lección**: la regla de no repetir mano dentro del mismo libro **la tengo que
aplicar yo también cuando la mecánica la pide ella**. Que lo pida la autora no la
exime: ella no lleva el inventario de verbos en la cabeza, yo sí, y está escrito en
la cabecera de `game-screens.jsx`. Antes de construir una mecánica pedida, mirar el
inventario del libro y decirlo ANTES, no después.

La que quedó es **las dos mitades de la máscara**: se empuja una mitad desde cada
lado hasta que se encuentran en el marco del centro, y la máscara entera pasa al
estante de «lo que nació». El empuje va en X solamente y aterriza con
`element.animate()`. También de ese día: el **pincel** sustituyó al bote de la R3
(«un pincel dice solo que lo que se hace es pintar»).
