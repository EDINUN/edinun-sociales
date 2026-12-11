# Libro 8 · Tema 5 — "Ecuador: industria y economia" · prompts de imagenes

Doce ilustraciones para la **R1 «La fabrica»**: una por cada MATERIA PRIMA de la
bandeja. Las maquinas (el lado del producto) NO llevan imagen: van con su rotulo.

- Formato **1:1** (la ficha es cuadrada). Se ven a ~56 px, asi que el objeto va
  grande y centrado.
- Van a `assets/` con el nombre exacto de cada fila.
- Si falta un `.jpg`, esa ficha sale solo con su texto y no se rompe nada
  (mismo respaldo que las `causa-*.jpg` del Libro 7).
- Reducir a **256 x 256** antes de commitear, como las nueve del Libro 7.

⚠ Reglas de prompt que ya costaron caro: **ninguna marca** (el generador da error),
**siempre** `no text, no letters, no numbers`, **siempre** el aspect ratio, y
**ningun objeto con cara**.

## Preambulo de estilo (va pegado delante de cada prompt)

```
Flat vector icon, one single object centered on a pure white background, soft
rounded shapes, warm educational color palette, simple flat shading, clean and
legible at small size, square image, 1:1 aspect ratio, no text, no letters,
no numbers.
```

## Los doce

| Archivo | Materia prima | Objeto a dibujar |
|---|---|---|
| `mp-cana.jpg` | Cana de azucar | a bundle of green sugar cane stalks tied together |
| `mp-cebada.jpg` | Cebada | a small sheaf of golden barley ears |
| `mp-algodon.jpg` | Algodon | three white cotton bolls on a short green branch |
| `mp-tabaco.jpg` | Hojas de tabaco | a stack of large dried green-brown tobacco leaves |
| `mp-tablones.jpg` | Madera | a neat stack of sawn pale wooden planks |
| `mp-troncos.jpg` | Troncos | three freshly cut tree logs with bark, piled |
| `mp-latex.jpg` | Latex | a rubber tree trunk with a diagonal cut and a small cup collecting white sap |
| `mp-pescado.jpg` | Pescado | one whole fresh silver-blue fish seen from the side, no face expression |
| `mp-petroleo.jpg` | Petroleo | a black oil barrel with a thick black drop beside it |
| `mp-oro.jpg` | Oro | a small pile of rough golden nuggets |
| `mp-hierro.jpg` | Hierro | a pile of dark grey iron ore rocks with rusty orange streaks |
| `mp-frutas.jpg` | Frutas | a group of tropical fruits, a banana a pineapple and an orange, together |

## Pendiente

Las imagenes de la **R2 «La balanza»** (los productos del grafico de la p. 140) no
se pueden escribir todavia: faltan las etiquetas de las catorce barras.

---

# Las SEIS de la R2 «La mesa»

Una por cada ficha de la mesa. Van en la baldosa de la ficha (40 px jugando,
54 px al revisar) y otra vez, pequenitas, en la bandeja de fuera.

- Formato **1:1**. Se ven a ~54 px: objeto grande y centrado.
- Nombre exacto `assets/pz-<id>.jpg`.
- Si falta un `.jpg`, esa ficha sale con su **emoji** de respaldo y no se rompe
  nada; el e2e avisa aparte de las que falten.
- Reducir a **256 x 256** antes de commitear (`.planning/reducir-mp.ps1` sirve
  cambiandole el patron a `pz-*.jpg`).

⚠ Estas seis son IDEAS, no cosas, asi que algunas llevan dos objetos en vez de
uno. Lo demas no cambia: **ninguna marca**, **ninguna cara** (tampoco en los
objetos), y **siempre** `no text, no letters, no numbers` — importante aqui, que
el generador tiende a escribir cifras en billetes y graficos.

## Preambulo de estilo (va pegado delante de cada prompt)

```
Flat vector icon, centered on a pure white background, soft rounded shapes,
warm educational color palette, simple flat shading, clean and legible at small
size, square image, 1:1 aspect ratio, no text, no letters, no numbers.
```

## Los seis

| Archivo | Ficha | Objeto a dibujar |
|---|---|---|
| `pz-divisas.jpg` | Las divisas del banano | a bunch of ripe yellow bananas next to a small neat stack of blank banknotes and two coins, the banknotes completely plain |
| `pz-estado.jpg` | El Estado dentro de la economia | a classical government building with columns and a dome, with a single large gear turning behind it |
| `pz-cepal.jpg` | La CEPAL y su modelo industrial | a rolled technical blueprint sheet with a drafting triangle and a compass on top, and a tiny factory outline drawn on the sheet |
| `pz-guerras.jpg` | Las guerras mundiales | an old steel military helmet beside a coil of barbed wire, nothing violent, no people |
| `pz-crisis.jpg` | La Gran Depresion de 1929 | a steep downward red arrow falling across three descending bars, no scale marks |
| `pz-neolib.jpg` | Las politicas neoliberales | a large cargo ship stacked with containers arriving in front of a small factory whose chimney has no smoke |
