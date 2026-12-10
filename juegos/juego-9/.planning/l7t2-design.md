# Libro 7 · Tema 2 — "Crecimiento de la población del Ecuador"

**11 años · `id: l7-t2` · D.C.D. CS.3.2.16 · libro pp. 79-82 · cuaderno pp. 71-74.**
Entra en el hub del juego-9 como el único tema del Libro 7. Guía **Domi**.

Mecánicas aprobadas por la autora una a una el 2026-12-09, viendo bocetos ASCII
en el chat. Rechazó una cuarta propuesta ("Cien ecuatorianos", pintar una
cuadrícula de 100 monigotes) y pidió expresamente **variedad**: ninguna ronda
puede tener una sola respuesta posible.

## Por qué estas tres y no otras

De estas cuatro páginas solo hay **dos tablas con banco de verdad**: los ocho
censos (p. 80) y las diez causas de defunción (p. 82). Todo lo demás del tema
—el 63,15 % urbano, los 4,7 miembros por familia, el 3,7 % de analfabetismo— es
un **dato único**: da una ronda cuya respuesta es siempre la misma y que la
segunda partida ya se sabe de memoria. El mapa de la p. 79 es el tercer banco,
y el mejor: 24 provincias con su cifra.

Por eso se descartaron, aunque estaban dibujadas y gustaban: la raya
ciudad/campo, la casa que encoge y el antes/después del censo.

## Las tres rondas · 4 + 6 + 4 = 14 crudas → 10 ⭐

| # | Mano | Banco | Reparte |
|---|---|---|---|
| R1 **La torre del censo** | **estirar** la punta de la barra | 8 censos | 4 |
| R2 **El mapa de la población** | **tocar** la provincia y darle su **franja** | 24 provincias | 6 |
| R3 **Las diez del 2022** | **ordenar** arrastrando al puesto | 10 causas | 4 |

Tres manos distintas entre sí y ninguna repite las del Libro 4 de este mismo
juego (arrastrar la obra · abrir ventanas · girar la rueda).

## De dónde sale cada cifra

- **R1** — la tabla "Evolución demográfica del Ecuador en el tiempo" (p. 80),
  los ocho pares año/habitantes textuales. El eje va en **millones** y la tabla
  en habitantes: relacionar `6 521 700` con `6,5 millones` es parte del
  ejercicio. Se acepta la muesca justa y la de al lado (medio millón), porque el
  eje se lee a ojo y no con regla.
- **R2** — las 24 cifras del mapa "Poblacional total por provincias" (p. 79).
  **Comprobadas contra el propio libro:** con ellas Guayas da 25,9 %, Pichincha
  18,2 % y Manabí 9,4 %, que son los números que la p. 80 escribe con letras.
  El `e2e` lo verifica en cada pasada. La **franja** no se copia del color del
  mapa: se calcula con la leyenda del libro (la parte que le toca del total del
  país), que es de donde sale ese color.
- **R3** — la tabla "Principales causas de defunción" (p. 82), con sus columnas
  de 2021 y 2022. **"Otras causas" queda fuera del banco**: no es una causa, es
  el cajón de sastre de la tabla, y puesta a competir ganaría siempre.

## Decisiones que no hay que volver a abrir

- **La leyenda enseña también el límite en personas** ("menos de 508 170").
  Sin eso habría que sacar porcentajes de diecisiete millones de cabeza y la
  ronda sería irresoluble a los 11 años (estándar: una ronda se resuelve con lo
  que se ve).
- **Las 24 provincias se pueden tocar**, no solo las seis que hay que pintar:
  tocar cualquiera dice su nombre y sus habitantes. Las seis que cuentan van con
  el borde punteado dorado. Galápagos se comporta igual que las demás aunque
  viva en su recuadro.
- **El reparto de la R2 va por franjas** (3 bajas + 2 medias + 1 grande). Al
  azar salían casi siempre seis de la franja baja —son 16 de 24— y la ronda era
  pintar seis veces el mismo color.
- **La columna de 2021 de la R3 no sobra**: es lo que hace pensar. El COVID-19
  era la primera causa en 2021 y en 2022 cae a la novena.

## El mapa

`.planning/gen-mapa-ec.js` saca las 24 provincias de **Natural Earth**
(dominio público, capa `ne_10m_admin_1_states_provinces`) a
`.planning/piezas/mapa-ec.jsx`. Nunca dibujar un mapa a ojo ni generarlo como
imagen: no sería tocable por provincia.

> ⚠ **Defecto de Natural Earth**, comprobado el 2026-12-09: en la capa de 10m
> los nombres de **Napo y Tungurahua están intercambiados**. El polígono
> rotulado "Tungurahua" ocupa lon −78,44 a −77,03, que es donde está Napo. El
> generador lo corrige; **no "arreglarlo" al revés**. Contrastado contra el
> tamaño real de cada provincia, ninguna se desvía más de un 12 %.

## QA

`node .planning/e2e-l7t2.js` — entra desde el Home, juega las tres rondas
resolviéndolas **solo con lo que se ve en pantalla** (lee la tabla, la leyenda y
las fichas del DOM, nunca variables internas) y comprueba que una partida
perfecta cierra en **10 / 10** sin errores de consola.

Lo que cazó y no se veía jugando:

- El **reporte imprimible salía con las columnas vacías**: `resultados.jsx` lee
  `e.a` / `e.emoji` / `e.userAnswer` / `e.correctAnswer`, y los registros iban
  con otros nombres.
- **Galápagos** no salía punteada ni recibía su marca al verificar: era la única
  provincia que no avisaba de que entraba en el ejercicio.
- La **R3 arrancaba 50 px más abajo** que las otras dos (centrado vertical con
  contenidos de distinto alto). Las tres arrancan ahora en el mismo sitio.

## Correcciones de la autora (2026-12-09, jugando el tema)

1. **«Agarra la punta de cada barra» sonaba feo.** El bocadillo de la R1 dice
   ahora *"Toca la punta de una barra y deslízala arriba o abajo"*. Sigue siendo
   el **CÓMO**; el **QUÉ** está en el enunciado, que no cambió.
2. **El mapa de la R2 se veía pequeño y casi transparente.** Tres cambios:
   - De **250 × 300 a 316 × 344** (el continente dibujado pasa de ~242 × 266 a
     ~308 × 336: **+27 % de lado, +60 % de superficie**). Es todo lo que da la
     caja de la mecánica: el límite es el **alto**, no el ancho, porque el
     Ecuador en esta proyección es más alto que ancho.
   - **Tierra sólida** (0,13 de blanco el contexto, 0,26 las que hay que pintar)
     y bordes más gruesos. Antes el relleno era casi transparente y el mapa se
     perdía sobre el fondo del juego.
   - El **recuadro de Galápagos se mudó al panel**: al agrandar el mapa se
     comía la costa de Esmeraldas (medido: 22 puntos del continente caían
     dentro del recuadro). Va enmarcado y con su nombre, como en el libro, y se
     comporta igual que las demás (punteado cuando toca pintarla, ✓/✗ al
     verificar).
   - Bocadillo acortado a dos renglones y leyenda más compacta, para que el
     mapa se quede con el ancho.
   - **La mecánica NO se cambió**: es la única ronda del tema con banco grande
     (24 provincias) y la única que obliga a comparar de verdad.
3. **La R3 dejaba media pantalla vacía** y se leía como cuatro cajas sueltas.
   Es ahora un **ranking vertical** de 1.ª a 4.ª, con la bandeja "Por colocar"
   a la derecha. Sin dibujos ni emojis: son causas de muerte y adornarlas para
   un chico de 11 años queda macabro o frívolo; aquí lo que importa son las
   cifras.

El alto de las filas del ranking lo manda el **peor caso**: las cuatro falladas,
cada una con su línea verde debajo. Con filas de 66 px se pasaba por 1 px; están
en 64 y el e2e lo comprueba con `PEOR=1`.

## Lo que salió al MIRARLO en el navegador (2026-12-10)

Hasta aquí todo estaba medido sobre el DOM. Abierto de verdad en Chrome, salieron
cinco cosas que ninguna medición cazaba:

1. **La leyenda de franjas no se leía.** A 130 px de ancho, «De 3 % a menos de 6 %»
   partía el porcentaje en dos renglones y las cuatro filas quedaban de alturas
   distintas. Además, mientras no hay provincia elegida las filas van apagadas, y a
   `opacity: 0.45` los tres azules se volvían el mismo gris verdoso.
   → Rótulos cortos («Del 3 % al 6 %»), apagado a 0.78 y `minHeight: 28`.
2. **Galápagos casi no se podía tocar.** El blanco era solo el `<path>` de las islas,
   unas motas de dos píxeles. → Toca el recuadro entero.
3. **El revelado de R2 se salía de la caja.** Con las seis falladas sobraban −37 px.
   → En el revelado la leyenda suelta la línea de cifras, y las correcciones dicen
   «Provincia → franja» en vez de «va en». Ahora sobran 5 px, y hay sonda `PEOR=1`
   que lo comprueba (y que se vio fallar antes de arreglarlo).
4. **Las cifras de R3 se partían a mitad de número**: «2021 · 5 / 099».
   → `whiteSpace: nowrap` en las dos y un punto menos de cuerpo.
5. **Arrastrar pintaba de azul de selección** medio tablero. → `userSelect: none`
   en la caja de las tres rondas.

## Tercera tanda de la autora (2026-12-10)

1. **R1 — «esos espacios no me gustan».** El gráfico medía 250 de alto y la columna
   de censos aún menos: quedaban ~70 px muertos debajo de las dos. Ahora el plot va
   a 290, las dos columnas se estiran a la misma altura (`alignItems: stretch`) y
   las cuatro filas de censos **crecen** para repartirse la columna, en vez de
   amontonarse arriba. Holgura final 9 px, la misma que a los lados.
2. **R2 — dos provincias, y que se noten.** El reparto pasa de seis a **dos**: una
   chica y una grande, para que nunca caigan en la misma franja. Las de pintar van
   en ámbar claro con halo y trazo de 3,2; el resto del mapa baja a un gris apagado.
   La columna de la leyenda también se estira y sus cuatro franjas reparten el alto.
   El `max:` de la ronda baja de 6 a 2 → 4 + 2 + 4 = **10 crudas**, la partida
   perfecta sigue dando 10 ⭐.
3. **R3 — espacios y aburrimiento.** Los cuatro puestos pasan de 64 a 80 de alto y
   la bandeja se estira a su lado: se acabó la banda muerta de abajo. El revelado
   («Va …») ahora vive **dentro** del puesto, así la ronda mide lo mismo antes y
   después de ¡VERIFICAR! (9 px de holgura en los dos estados).
   Lo de «aburrido» pide imágenes: los prompts están en
   [`l7t2-prompts-imagenes.md`](l7t2-prompts-imagenes.md) — faltan las imágenes
   para montarlas.

## Cuarta tanda (2026-12-10)

- **La ficha cambia de color al colocarse.** En la bandeja va con borde ámbar; en
  cuanto cae en un puesto pasa a **violeta**. Violeta a propósito: antes de
  ¡VERIFICAR! ningún color puede significar bien o mal, y el celeste ya significa
  «aquí la vas a soltar».
- **Enunciado de la R3 rehecho.** Decía *«Las cuatro tienen que quedar de la que
  causó más muertes…»*, que describe un estado en vez de pedir algo. Ahora:
  **«Ordena las cuatro causas, de la que causó más muertes en 2022 a la que menos.»**
  El QUÉ (ordenar) en el enunciado, el CÓMO (arrastrar / tocar) en el bocadillo.
  ⚠ Las R1 y R2 arrastran el mismo defecto y están **pendientes del OK de la autora**:
  - R1: «Cada barra tiene que llegar a…» → *«Levanta cada barra hasta los habitantes
    que tuvo el Ecuador ese año.»*
  - R2: «Cada provincia marcada tiene que quedar en…» → *«Pon cada provincia marcada
    en su franja de población.»*

## Revisión «enunciado = QUÉ · bocadillo = CÓMO» (2026-12-10)

| Ronda | Enunciado (QUÉ) | Bocadillo (CÓMO) | |
|---|---|---|:-:|
| R1 | Levanta cada barra hasta los habitantes que tuvo el Ecuador ese año. | Toca la punta de una barra / y deslízala arriba o abajo. | ✓ |
| R2 | Pon cada provincia marcada en su franja de población. | Toca una provincia / y luego su franja. | ✓ |
| R3 | Ordena las cuatro causas, de la que causó más muertes en 2022 a la que menos. | Arrastra cada ficha a su puesto. / También vale tocarla / y tocar el puesto. | ✓ |

Las tres pasaron de una construcción pasiva («Cada barra **tiene que llegar**…»)
a un verbo de tarea. Ninguno de los tres enunciados lleva el verbo de la mano
(tocar / deslizar / arrastrar): ese vive solo en el bocadillo.

⚠ **Pendiente, y NO es mío:** el otro tema del juego (`rondas-l4t3.jsx`, Libro 4
Tema 3, lo construye la sesión paralela) usa **preguntas** de enunciado
—«¿Qué le falta a cada lugar del pueblo?», «¿En qué ventana está pasando esto?»,
«¿Quién se encarga de esto en la provincia?»— en vez de decir qué hacer. Sus
bocadillos sí son el gesto. Queda avisado; no lo toco.

## El re-arrastre de la R3 (2026-12-10)

Una ficha ya colocada se puede **volver a arrastrar**, y si cae sobre un puesto
ocupado las dos se **intercambian** (si venía de la bandeja, la desalojada vuelve
a la bandeja). El toque sigue funcionando como antes: devuelve la ficha a la mano.

El e2e lo comprueba moviendo la 1.ª a la 3.ª y deshaciéndolo. La sonda se probó
rompiendo el juego **de dos maneras** y la vi fallar con las dos: quitando el
`onTomar` de la ficha colocada, y quitando el intercambio (ahí además se perdía
una ficha y la partida ya no cerraba en 10).

- **El aviso «Ya puedes verificar» va centrado** en el cuadro de la bandeja (antes
  se quedaba pegado al borde de abajo, solo, en un cuadro vacío).

## Fuera «Agresiones (homicidios)» (2026-12-10)

Lo pidió la autora. El banco de la R3 baja de diez causas a **nueve**, todas
textuales de la tabla de la pág. 82; **ninguna cifra se tocó**. Ordenar cuatro de
esas nueve de mayor a menor sigue siendo cierto: la ronda nunca afirma estar
enseñando el top del país, pide ordenar las cuatro que están en pantalla.

Lo que se pierde: era el otro dato llamativo de la tabla (1 332 en 2021 → 4 451 en
2022). El giro de la ronda sigue en pie, que es el del COVID-19 (primera en 2021,
novena en 2022).

**Sobre el tope de anti-repetición:** supuse que con un banco de 9 había que
bajarlo de 6 a 3 y lo cambié. Lo medí después y estaba equivocado — 6 da 11,8
combinaciones distintas por cada 12 partidas y 3 da 11,4. Lo dejé en **6**. El
tope que sí hunde la variedad es el **4** (= las que se reparten por ronda): 9,5.
Es la trampa de «cap = K» que ya estaba anotada en las memorias, y aquí queda
medida con números.
