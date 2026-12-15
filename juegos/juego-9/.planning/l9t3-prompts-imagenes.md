# Libro 9 · Tema 3 — prompts de las imágenes de la R2 (los nueve pacientes)

Nueve cuadradas (**1:1**), una por caso. Se guardan en `juegos/juego-9/assets/`
con **exactamente** estos nombres (si falta una, esa ficha sale con su emoji y
no se rompe nada):

| archivo | puerta | el caso |
|---|---|---|
| `pac-vacuna.jpg` | Centro de salud | Viene a ponerse una vacuna |
| `pac-control.jpg` | Centro de salud | Está embarazada y viene a su control |
| `pac-receta.jpg` | Centro de salud | Tiene tos y necesita una receta |
| `pac-brazo.jpg` | Hospital básico | Se rompió el brazo: operación y cama |
| `pac-apendice.jpg` | Hospital básico | Le duele mucho la barriga |
| `pac-parto.jpg` | Hospital básico | Va a dar a luz |
| `pac-dialisis.jpg` | Especialidad | Sus riñones no funcionan |
| `pac-cancer.jpg` | Especialidad | Tiene cáncer y necesita un médico experto |
| `pac-corazon.jpg` | Especialidad | Hay que operarle el corazón |

## Reglas de las nueve

- **Ninguna cara reconocible de persona real** (regla del repo). Son escenas de
  lejos, de lado o con la cabeza agachada: nunca un retrato.
- **Se ven a 36-42 px**, así que **un solo asunto grande y centrado**, nada de
  escenas con dos mitades (la lección de `prompts-no-describir-por-mitades`).
- Ilustración **plana, de libro escolar**, colores claros, fondo liso claro.
- **Nada de sangre, agujas clavadas ni gestos de dolor fuerte**: es material de
  13 años, pero la enfermedad se insinúa, no se enseña.

## Los nueve prompts

1. **pac-vacuna.jpg** — Flat illustration, a child's upper arm receiving a small
   bandage plaster after a vaccine, a gloved hand placing it, plain light
   background, no face, square 1:1, children's textbook style.
2. **pac-control.jpg** — Flat illustration, a pregnant woman seen from the side
   in a clinic room, head out of frame, hands resting on her belly, plain light
   background, square 1:1, children's textbook style.
3. **pac-receta.jpg** — Flat illustration, a paper prescription sheet with a
   small bottle of cough syrup beside it on a table, no people, plain light
   background, square 1:1, children's textbook style.
4. **pac-brazo.jpg** — Flat illustration, an arm in a white plaster cast resting
   in a blue sling, no face, plain light background, square 1:1, children's
   textbook style.
5. **pac-apendice.jpg** — Flat illustration, a hospital gurney with a folded
   blanket and a small operating lamp above it, no people, plain light
   background, square 1:1, children's textbook style.
6. **pac-parto.jpg** — Flat illustration, a hospital crib with a swaddled
   newborn, seen from above, no adult faces, plain light background, square 1:1,
   children's textbook style.
7. **pac-dialisis.jpg** — Flat illustration, a dialysis machine with its screen
   and tubes beside an empty reclining chair, no people, plain light background,
   square 1:1, children's textbook style.
8. **pac-cancer.jpg** — Flat illustration, a yellow awareness ribbon resting on
   a medical folder, no people, plain light background, square 1:1, children's
   textbook style.
9. **pac-corazon.jpg** — Flat illustration, a heart monitor screen showing a
   steady heartbeat line next to a stethoscope, no people, plain light
   background, square 1:1, children's textbook style.

## Al recibirlas

- Comprobar **sha1** (las nueve distintas) **y mirarlas una por una** — la
  lección que dejó el duplicado de analfabetismo del Libro 4.
- Reducir a **256 × 256** (se ven a 42 px); los originales no van al repo.
