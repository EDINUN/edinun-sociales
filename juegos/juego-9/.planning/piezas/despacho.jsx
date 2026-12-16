// ── Despacho por TEMA ───────────────────────────────────────────────────────
// De los nueve temas que fijó la autora solo esta hecho el del Libro 4 por ahora;
// los demas libros salen apagados en el Home ("Próximamente", estandar §8). Al
// estrenar un tema se añade aqui su arreglo y se enciende su libro en screens.jsx.
// Una categoria desconocida cae en el primer tema, en vez de romperse.
const J9_ROUNDS_POR_TEMA = { "l4-t3": L4T3_ROUNDS, "l7-t2": L7T2_ROUNDS, "l8-t1": L8T1_ROUNDS, "l8-t5": L8T5_ROUNDS, "l9-t1": L9T1_ROUNDS, "l9-t2": L9T2_ROUNDS, "l9-t3": L9T3_ROUNDS, "l10-t8": L10T8_ROUNDS, "l10-t2": L10T2_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t3";
  const rounds = J9_ROUNDS_POR_TEMA[cat] || L4T3_ROUNDS;
  return <J9Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}
