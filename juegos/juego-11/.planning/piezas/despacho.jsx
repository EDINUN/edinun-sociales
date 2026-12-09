
// ── Despacho por TEMA ───────────────────────────────────────────────────────
// Los cuatro libros tienen ya todo su material: 4·1, 8·1, 9·2 y 10·3 = siete
// temas. Una categoría desconocida cae en el primer tema, en vez de romperse.
const J11_ROUNDS_POR_TEMA = { "l4-t2": L4T2_ROUNDS, "l8-t4": L8T4_ROUNDS, "l9-t1": L9T1_ROUNDS, "l9-t2": L9T2_ROUNDS, "l10-t1": L10T1_ROUNDS, "l10-t2": L10T2_ROUNDS, "l10-t3": L10T3_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t2";
  const rounds = J11_ROUNDS_POR_TEMA[cat] || L4T2_ROUNDS;
  return <J11Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}
