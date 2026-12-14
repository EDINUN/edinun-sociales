# Libro 9 · Tema 2 — prompts de imagen

**Cinco ilustraciones**, todas para la **R2 (la cadena de Corea del Sur)**. Las otras dos
rondas no llevan ninguna: la R1 es un tablero de agujas y la R3 es un cartel de texto.

| Archivo | Qué eslabón ilustra |
|---|---|
| `assets/kr-guerra.jpg` | Tras la Guerra de Corea, en 1953, el país quedó destruido |
| `assets/kr-educar.jpg` | Invirtió la mayor parte de sus recursos en educar a sus habitantes |
| `assets/kr-formar.jpg` | Se formaron profesionales, ingenieros y trabajadores industriales |
| `assets/kr-fabrica.jpg` | Esos trabajadores fueron la base de la industria manufacturera |
| `assets/kr-potencia.jpg` | Hoy es una de las economías más sofisticadas del mundo |

## Reglas que cumplen los cinco

- **Cuadradas (1:1)**: van en una baldosa de 46 px dentro de la ficha. Un objeto grande
  y centrado; nada de franjas anchas con aire arriba y abajo (el fallo de `pz-neolib`).
- **Una sola escena con línea de suelo compartida.** Nada de "arriba esto y abajo lo
  otro": eso se lee como posición en el mundo y sale un barco encima de una casa.
- **Ni una cara reconocible.** Las personas van de lejos, de espaldas o en silueta.
  Nunca un retrato: la regla del repo es no generar caras de personas reales, y aquí
  estamos ilustrando un país real.
- **Sin marcas** (el generador da error) y **sin texto**: cada prompt termina en
  `no text, no letters, no numbers`.
- **Mismo estilo en los cinco**, o la cadena se ve de cinco juegos distintos.

**Preámbulo de estilo (va en los cinco, delante de la escena):**

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field,
> centered composition filling the whole square frame, square image, 1:1 aspect ratio.

---

## 1 · `kr-guerra.jpg`

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field, centered
> composition filling the whole square frame, square image, 1:1 aspect ratio.
> A bombed-out city street in the early nineteen fifties, standing on one continuous
> ground line: collapsed brick walls, bent steel beams, broken roof tiles and scattered
> rubble, a single bare tree, grey dust in the air, cold overcast sky. Two distant
> figures in long coats walk away from the viewer among the ruins, small and seen from
> behind, faces not visible. Desolate and quiet, no fire, no blood, no weapons.
> No text, no letters, no numbers.

## 2 · `kr-educar.jpg`

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field, centered
> composition filling the whole square frame, square image, 1:1 aspect ratio.
> A modest mid-century classroom seen from the back of the room, all on one floor
> line: rows of wooden desks, open notebooks and pencils, a plain dark chalkboard with
> no writing on it, tall windows letting in warm daylight. Rows of students seen from
> behind, heads bent over their books, faces not visible. Simple and full of light.
> No text, no letters, no numbers.

## 3 · `kr-formar.jpg`

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field, centered
> composition filling the whole square frame, square image, 1:1 aspect ratio.
> A technical workshop at a school of engineering, everything standing on one bench
> line: a large drafting table with blank technical drawings, a brass microscope,
> callipers, a disassembled motor and coils of copper wire, a hard hat resting on the
> corner. Two people in work coats lean over the table, seen from behind and from the
> side, faces not visible. Tools and instruments are the subject.
> No text, no letters, no numbers.

## 4 · `kr-fabrica.jpg`

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field, centered
> composition filling the whole square frame, square image, 1:1 aspect ratio.
> The inside of a manufacturing plant, one continuous factory floor: a long assembly
> line carrying plain unbranded metal appliance housings, robotic arms above it, steel
> gantries and ducts, warm lamps hanging from the ceiling. Workers in overalls and hard
> hats stand along the line, small, seen from behind, faces not visible. Busy and
> orderly, no sparks, no danger.
> No text, no letters, no numbers.

## 5 · `kr-potencia.jpg`

> Warm semi-realistic digital illustration, soft cinematic lighting, muted earthy
> palette with one warm accent, clean readable shapes, slight depth of field, centered
> composition filling the whole square frame, square image, 1:1 aspect ratio.
> A modern Asian city skyline at dusk rising from one riverbank line: tall glass
> towers with lit windows, a cable-stayed bridge crossing the river, a container crane
> at the far right, calm water reflecting the lights, warm orange sky fading to deep
> blue. No people in the foreground, no signage of any kind, no company logos.
> No text, no letters, no numbers.

---

## Después de generarlas

1. Guardarlas en `juegos/juego-9/assets/` con **exactamente** esos cinco nombres.
2. **Comprobar los sha1** (que las cinco sean distintas) **y mirarlas una por una**: ya
   llegó una vez un duplicado con el nombre bueno y no se detectó hasta que la autora lo
   vio en pantalla.
3. Reducirlas a **256 × 256** con `.planning/reducir-mp.ps1` (se ven a 46 px; pesar un
   megabyte por ficha no tiene sentido).
4. `node .planning/e2e-l9t2.js` — deja de avisar de las que faltan cuando están las cinco.
