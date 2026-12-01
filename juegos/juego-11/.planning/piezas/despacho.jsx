
// ── Despacho por TEMA ───────────────────────────────────────────────────────
// Los libros 9 y 10 todavía no tienen material, así que no aparecen en el menú
// (salen apagados). Una categoría desconocida cae en el primer tema, en vez de
// romperse.
const J11_ROUNDS_POR_TEMA = { "l4-t2": L4T2_ROUNDS, "l8-t4": L8T4_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t2";
  const rounds = J11_ROUNDS_POR_TEMA[cat] || L4T2_ROUNDS;
  return <J11Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}
