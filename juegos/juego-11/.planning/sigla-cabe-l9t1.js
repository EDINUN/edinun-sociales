// sigla-cabe-l9t1.js — la R2 del Libro 9·T1 tiene TRES siglas de distinto largo
// (UNASUR 3 palabras, ALBA-TCP y CELAC 4). Esta sonda fuerza cada una por su
// clave de anti-repetición y comprueba, en los tres viewports, que:
//   · el enunciado NO se mete bajo el bloque RONDA del HUD (su borde ≥ 70)
//   · la ronda no se sale del carril (60..522)
//   · y cuánto carril usa cada sigla, para ver el reparto real
// Forzar cada rama a propósito en vez de esperar al azar es la regla 13.
//   node .planning/sigla-cabe-l9t1.js
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const KEY = "j11-l9t1-r2";

(async () => {
  const br = await chromium.launch();
  const fallos = [];
  for (const [w, h] of [[900, 560], [1280, 800], [1920, 1080]]) {
    for (let quiero = 0; quiero < 3; quiero++) {
      const ctx = await br.newContext({ viewport: { width: w, height: h } });
      const p = await ctx.newPage();
      // Las otras dos quedan como "recientes", así que sale la que se quiere.
      const otras = [0, 1, 2].filter((i) => i !== quiero);
      await p.addInitScript(([k, v]) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }, [KEY, otras]);
      await p.goto(U);
      await p.waitForTimeout(1700);
      await p.getByRole("button", { name: "Libro 9", exact: true }).click();
      await p.waitForTimeout(350);
      await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
      await p.fill(".ed-input", "QA");
      await p.getByRole("button", { name: /ENTRAR/ }).click();
      await p.waitForTimeout(500);
      const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }
      const sello = await p.locator("[data-qa=sello]").boundingBox();
      const doc = await p.locator("[data-qa=doc]").first().boundingBox();
      await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
      await p.mouse.down();
      await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 5 });
      await p.mouse.up();
      await p.waitForTimeout(200);
      await p.click("button:has-text('¡VERIFICAR!')");
      await p.waitForTimeout(9500);
      await p.waitForSelector("[data-qa=sigla]");
      await p.evaluate(() => document.fonts.ready);
      const r = await p.evaluate(() => {
        const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px");
        const sr = stage.getBoundingClientRect(), esc = sr.height / 540;
        const Y = (e) => { const b = e.getBoundingClientRect(); return [Math.round((b.top - sr.top) / esc), Math.round((b.bottom - sr.top) / esc)]; };
        const en = document.querySelector("[data-qa=enunciado]");
        const cont = en.parentElement;
        const hijos = Array.from(cont.children).map((c) => c.getBoundingClientRect()).filter((b) => b.height > 1);
        const top = Math.min(...hijos.map((b) => b.top)), bot = Math.max(...hijos.map((b) => b.bottom));
        return {
          sigla: (document.querySelector("[data-qa=sigla]").textContent || "").trim().split(/\s+/)[0],
          enun: Y(en)[0],
          arriba: Math.round((top - sr.top) / esc), abajo: Math.round((sr.bottom - bot) / esc - (540 - 522)),
          usado: Math.round((bot - top) / esc),
        };
      });
      const mal = r.enun < 70 || r.arriba < 60 || r.usado > 462;
      if (r.enun < 70) fallos.push(w + "x" + h + " " + r.sigla + ": el enunciado sube a " + r.enun + " y se mete bajo RONDA");
      if (r.usado > 462) fallos.push(w + "x" + h + " " + r.sigla + ": usa " + r.usado + " y el carril son 462");
      console.log((w + "x" + h).padEnd(10) + r.sigla.padEnd(10) + "usa " + String(r.usado).padStart(3) + "/462  enunciado en y=" + r.enun + "  " + (mal ? "✗" : "OK"));
      await ctx.close();
    }
  }
  await br.close();
  if (fallos.length) { console.log("\n✗"); fallos.forEach((f) => console.log("  " + f)); process.exit(1); }
  console.log("\n✓ Las tres siglas caben y ninguna pisa el bloque RONDA.");
})();
