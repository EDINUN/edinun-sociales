// game-screens.jsx — juego-9 (Estudios Sociales · multi-LIBRO).
// Juego MULTI-LIBRO: el Home tiene dos niveles (Libro → Tema) y `GameScreen` despacha
// por `app.currentCategory`, que es el id del tema. Cada tema trae su propio arreglo de
// rondas; el chrome EDINUN lo comparten todos vía `J9Game`.
//
// ESTRUCTURA FIJADA POR LA AUTORA (2026-12-09): Libro 4 → 1 tema · Libro 7 → 1 ·
// Libro 8 → 2 · Libro 9 → 3 · Libro 10 → 2. Nueve actividades en total.
// Son temas DISTINTOS de los del juego-11 y el juego-12, que ya ocupan otros temas
// de esos mismos libros. Antes de empezar un tema aquí, comprobar que no esté ya
// jugado allí.
//
// ⚠ REGLA QUE MANDA EN ESTE JUEGO, pedida por la autora: **los juegos del mismo libro
// deben ser diferentes.** Dentro de un libro no se repite una sola mano. Entre libros
// distintos sí se puede reutilizar un gesto con otro contenido.
//
// LIBRO 4 · TEMA 3 · "El bienestar general: trabajo de las autoridades" — 8 años —
// D.C.D. CS.2.2.12 / CS.2.3.11 — libro pp. 62-65, cuaderno pp. 57-60 — L4T3_ROUNDS:
//   R1 "Arreglar el pueblo"      — ARRASTRAR la obra al sitio que la pide
//   R2 "Las ventanas del pueblo" — ABRIR tocando y ELEGIR una
//   R3 "La rueda del Consejo"    — GIRAR la rueda hasta quien corresponde
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1a respuesta; incrementGamesCompleted() al fin. Invariantes EDINUN: fallar NO baja el
// progreso; al fallar se revela la correcta en el lenguaje de la mecánica; salir/reiniciar
// con modal. Enunciado = QUE, bocadillo = COMO. Anti-repeticion por ronda.
//
// ⚠ DATOS: todo sale del tema del libro y su cuaderno. No se inventan cifras ni datos:
// es material escolar. Ver `.planning/juego-9-design.md`.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. La foto de autoridades de
// la p. 65 queda fuera del juego.
//
// ⚠ MAPAS: si alguna ronda llega a necesitar uno, sale de Natural Earth. NUNCA dibujar
// un mapa a ojo ni generarlo como imagen. El "pueblo" de la R1 no es un mapa: es un
// dibujo esquematico en SVG, sin pretension geografica.
