// cartel-l9t2.js — Libro 9 · Tema 2, R3 "El cartel": ¿CABE el revelado SIEMPRE?
//
// Nacio de un fallo intermitente (2026-12-14): el e2e canto "R3 SE SALE con el
// revelado puesto" una vez y a la siguiente paso. La altura del cartel depende
// de QUE CUATRO FRASES toquen, y el banco tiene nueve: una sola partida no dice
// nada. Esta sonda repite el peor caso —las dos falsas INTACTAS (ambar, con su
// explicacion) y las dos ciertas TACHADAS (rojo)— tantas veces como haga falta
// para que pasen todas las frases, y mide el carril con el revelado puesto.
//
//   node .planning/cartel-l9t2.js
//
// ⚠ Mide sobre el DOM real, en pixeles logicos del lienzo 900x540.
const path = require("path");
const { chromium } = require("playwright");
const e = require("./e2e-l9t2-partes.js");

const TIRADAS = 14;

(async () => {
  const b = await chromium.launch();
  let peor = 0, peorFrases = "", malas = 0;
  const vistas = new Set();
  for (let t = 0; t < TIRADAS; t++) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await e.entrar(p);
    // ⚠ Tras ¡VERIFICAR! la ronda se queda un rato enseñando el revelado: hay
    //   que ESPERAR A QUE APAREZCA la siguiente, no dormir un numero a ojo.
    await e.jugarR1(p, true); await e.verificar(p);
    await p.waitForSelector("[data-qa^=eslabon-]", { timeout: 20000 });
    await p.waitForTimeout(400);
    await e.jugarR2(p, true); await e.verificar(p);
    await p.waitForSelector("[data-qa=frase]", { timeout: 20000 });
    await p.waitForTimeout(400);
    const ids = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=frase]")).map((x) => x.dataset.id));
    ids.forEach((i) => vistas.add(i));
    await e.jugarR3(p, false);           // peor caso: se tachan justo las ciertas
    await e.verificar(p);
    await p.waitForTimeout(700);
    const m = await e.encuadre(p);
    const alto = Math.round(m.alto);
    const cabe = m.aba >= -1 && m.arr >= -1;
    if (alto > peor) { peor = alto; peorFrases = ids.join(", "); }
    if (!cabe) { malas++; console.log("  ✗ se sale: alto " + alto + ", abajo " + Math.round(m.aba) + " · " + ids.join(", ")); }
    else console.log("  ✓ alto " + alto + " (abajo " + Math.round(m.aba) + ") · " + ids.join(", "));
    await p.close();
  }
  await b.close();
  console.log("frases vistas: " + vistas.size + " de 9");
  console.log("el reparto mas alto usa " + peor + "/462 · " + peorFrases);
  console.log(malas ? "FALLA  " + malas + " reparto(s) se salen del carril" : "OK  el cartel cabe en los " + TIRADAS + " repartos");
  process.exit(malas ? 1 : 0);
})();
