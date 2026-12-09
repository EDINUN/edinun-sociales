// game-screens.jsx — juego-11 (Estudios Sociales · multi-LIBRO).
// Juego MULTI-LIBRO: el Home tiene dos niveles (Libro → Tema) y `GameScreen` despacha
// por `app.currentCategory`, que es el id del tema. Cada tema trae su propio arreglo de
// rondas; el chrome EDINUN lo comparten todos vía `J11Game`.
//
// ESTRUCTURA FIJADA POR LA AUTORA: Libro 4 → 1 tema · Libro 8 → 1 · Libro 9 → 2 ·
// Libro 10 → 3. Siete actividades en total.
//
// ⚠ REGLA QUE MANDA EN ESTE JUEGO, pedida por la autora: **los juegos del mismo libro
// deben ser diferentes.** Dentro de un libro no se repite una sola mano — los seis
// verbos del Libro 9 son distintos entre sí, y los nueve del Libro 10 también. Entre
// libros distintos sí se puede reutilizar un gesto con otro contenido.
//
// ✅ LOS NUEVE VERBOS DEL LIBRO 10 ESTAN CERRADOS (2026-12-09):
//   T1  girar una llave · empujar dos mitades · pintar con un pincel
//   T2  apilar bloques · entregar un territorio · tender un cable
//   T3  colgar una ficha · estirar una banda de años · intercambiar tocando
//   Si alguna vez se añade un cuarto tema a este libro, hay que inventar tres
//   manos mas: ninguna de estas nueve vale.
//
// LIBRO 4 · TEMA 2 · "Ecuador y América" — 8 años —
// D.C.D. CS.2.2.17 / CS.2.2.18 / CS.2.2.19 — L4T2_ROUNDS:
//   R1 "La Mitad del Mundo" — DESLIZAR una línea hasta su sitio
//   R2 "Baja por los Andes" — TRAZAR una ruta continua por varios países
//   R3 "Arma América"       — ENCAJAR piezas en el mapamundi
//
// LIBRO 8 · TEMA 4 · "Las Américas y su geografía" — 12 años —
// D.C.D. CS.4.2.7 / CS.4.2.8 — L8T4_ROUNDS:
//   R1 "El mapa que se rotula"     — COLOCAR rotulos sobre un mapa
//   R2 "La balanza de los récords" — VOLCAR una balanza
//   R3 "Infla la burbuja"          — ESTIRAR hasta una magnitud
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1a respuesta; incrementGamesCompleted() al fin. Invariantes EDINUN: fallar NO baja el
// progreso; al fallar se revela la correcta en el lenguaje de la mecánica; salir/reiniciar
// con modal. Enunciado = QUE, bocadillo = COMO. Anti-repeticion por ronda.
//
// ⚠ DATOS: todo sale del tema del libro (pp. 114-119) y su cuaderno (pp. 103-104). No se
// inventan cifras ni datos: es material escolar. Ver `.planning/juego-11-design.md`.
//
// ⚠ MAPAS: todos de Natural Earth, generados por `.planning/gen-mapas.js` y pegados en
// el bloque `J11_*` de más abajo. NUNCA dibujar un mapa a ojo ni generarlo como imagen.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. La foto de la reunión de
// la p. 117 queda fuera del juego.
