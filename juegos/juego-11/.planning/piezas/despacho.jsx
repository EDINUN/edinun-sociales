
// ── Despacho por TEMA ───────────────────────────────────────────────────────
// El libro 10 todavía no tiene material, así que no aparece en el menú (sale
// apagado), y al libro 9 le falta su segundo tema. Una categoría desconocida cae
// en el primer tema, en vez de romperse.
const J11_ROUNDS_POR_TEMA = { "l4-t2": L4T2_ROUNDS, "l8-t4": L8T4_ROUNDS, "l9-t1": L9T1_ROUNDS, "l9-t2": L9T2_ROUNDS, "l10-t1": L10T1_ROUNDS, "l10-t2": L10T2_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t2";
  const rounds = J11_ROUNDS_POR_TEMA[cat] || L4T2_ROUNDS;
  return <J11Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}
