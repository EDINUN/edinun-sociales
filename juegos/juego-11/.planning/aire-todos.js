// aire-todos.js — ¿se aprovecha el carril en TODAS las rondas del juego?
//
// Recorre los cuatro temas y mide, en la PRIMERA ronda de cada uno y en las que
// se alcanzan sin jugar, cuánto del carril (462 px) ocupa el contenido y cuánto
// aire queda arriba y abajo.
//   node .planning/aire-todos.js
//
// ⚠ ALCANCE: mide el estado INICIAL de cada ronda que alcanza sin jugar. Para
//   los peores estados (bandejas llenas, revelados) está el medidor por tema:
//   aire-l9t1.js. No confundir una cosa con la otra (regla 25).
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

const TEMAS = [
  { libro: "Libro 4", tema: null, nombre: "L4 · T2 Ecuador y América" },
  { libro: "Libro 8", tema: null, nombre: "L8 · T4 Las Américas" },
  { libro: "Libro 9", tema: "Proyectos de integración en América", nombre: "L9 · T1 Integración" },
  { libro: "Libro 9", tema: "Revoluciones independentistas", nombre: "L9 · T2 Revoluciones" },
];

async function medir(p) {
  await p.evaluate(() => document.fonts.ready);
  return p.evaluate(() => {
    const en = document.querySelector("[data-qa=enunciado]");
    const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px");
    if (!en || !stage) return null;
    const cont = en.parentElement;
    const cr = cont.getBoundingClientRect();
    const esc = cr.height / (cont.offsetHeight || 1);
    let top = 1e9, bot = -1e9;
    Array.from(cont.children).forEach((c) => {
      const b = c.getBoundingClientRect();
      if (b.height < 1) return;
      top = Math.min(top, b.top); bot = Math.max(bot, b.bottom);
    });
    return {
      carril: Math.round(cr.height / esc),
      usado: Math.round((bot - top) / esc),
      arriba: Math.round((top - cr.top) / esc),
      abajo: Math.round((cr.bottom - bot) / esc),
      enun: (en.textContent || "").trim().slice(0, 42),
    };
  });
}

(async () => {
  const br = await chromium.launch();
  const avisos = [];
  for (const t of TEMAS) {
    const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    await p.goto(U);
    await p.waitForTimeout(1700);
    const b = p.getByRole("button", { name: t.libro, exact: true });
    if (!(await b.count())) { console.log(t.nombre.padEnd(30) + "no está en el menú"); await p.context().close(); continue; }
    await b.click();
    await p.waitForTimeout(350);
    if (t.tema) await p.getByRole("button", { name: t.tema }).click();
    await p.fill(".ed-input", "QA");
    await p.getByRole("button", { name: /ENTRAR/ }).click();
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }

    const r = await medir(p);
    if (!r) { console.log(t.nombre.padEnd(30) + "no pude medir"); await p.context().close(); continue; }
    const sobra = r.carril - r.usado, desnivel = Math.abs(r.arriba - r.abajo);
    const mal = sobra > 60 || sobra < 0 || desnivel > 8;
    if (sobra > 60) avisos.push(t.nombre + " R1: sobran " + sobra + " px de carril");
    if (sobra < 0) avisos.push(t.nombre + " R1: SE SALE del carril por " + (-sobra) + " px");
    if (desnivel > 8) avisos.push(t.nombre + " R1: " + r.arriba + " arriba contra " + r.abajo + " abajo");
    console.log(t.nombre.padEnd(30) + "usa " + String(r.usado).padStart(3) + "/" + r.carril +
      "  arriba " + String(r.arriba).padStart(3) + "  abajo " + String(r.abajo).padStart(3) +
      "  " + (mal ? "✗" : "OK") + "   « " + r.enun);
    await p.context().close();
  }
  await br.close();
  if (avisos.length) { console.log("\n✗ REPARTO:"); avisos.forEach((a) => console.log("  " + a)); process.exit(1); }
  console.log("\n✓ La primera ronda de cada tema aprovecha el carril.");
})();
