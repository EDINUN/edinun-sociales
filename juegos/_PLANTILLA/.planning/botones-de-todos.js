// botones-de-todos.js — ¿qué dicen EXACTAMENTE los botones de cada juego?
//
// Abre los trece juegos de sociales uno por uno y lee los botones de la pantalla
// de inicio, y los del segundo nivel cuando el juego es multi-libro. No se fía
// del código: lee lo que el niño ve.
//   node juegos/_PLANTILLA/.planning/botones-de-todos.js
//
// ⚠ Sin capturas: page.screenshot falla en esta máquina. Todo se lee del DOM.
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");

const RAIZ = path.join(__dirname, "..", "..");
const JUEGOS = fs.readdirSync(RAIZ).filter((d) => /^juego-\d+$/.test(d))
  .sort((a, b) => Number(a.split("-")[1]) - Number(b.split("-")[1]));

const LIMPIA = (t) => t.replace(/\s+/g, " ").trim();
const FUERA = /^(entrar|← libros|volver|empezar|jugar|vamos)/i;

(async () => {
  const br = await chromium.launch();
  for (const j of JUEGOS) {
    const idx = path.join(RAIZ, j, "index.html");
    if (!fs.existsSync(idx)) { console.log(j + ": sin index.html"); continue; }
    const U = "file:///" + idx.split(path.sep).join("/");
    const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
    try {
      await p.goto(U);
      await p.waitForTimeout(2000);
      const titulo = LIMPIA(await p.title());
      const nivel1 = (await p.locator("button").allTextContents()).map(LIMPIA).filter((t) => t && !FUERA.test(t));
      console.log("\n■ " + j + "  —  " + titulo);
      if (!nivel1.length) { console.log("   (sin botones de tema en la portada)"); await p.close(); continue; }

      // ¿Hay segundo nivel? Se prueba con el primer botón.
      await p.getByRole("button", { name: nivel1[0], exact: true }).click().catch(() => {});
      await p.waitForTimeout(500);
      const tras = (await p.locator("button").allTextContents()).map(LIMPIA).filter((t) => t && !FUERA.test(t));
      const hayNivel2 = tras.length > 0 && tras.join("|") !== nivel1.join("|");

      if (!hayNivel2) {
        console.log("   nivel único (" + nivel1.length + "): " + nivel1.join("  ·  "));
      } else {
        console.log("   nivel 1 (" + nivel1.length + "): " + nivel1.join("  ·  "));
        for (const b of nivel1) {
          await p.goto(U); await p.waitForTimeout(1400);
          await p.getByRole("button", { name: b, exact: true }).click().catch(() => {});
          await p.waitForTimeout(500);
          const n2 = (await p.locator("button").allTextContents()).map(LIMPIA)
            .filter((t) => t && !FUERA.test(t) && t !== b);
          console.log("      " + b + "  ->  " + (n2.length ? n2.join("  ·  ") : "(apagado / sin temas)"));
        }
      }
    } catch (e) {
      console.log("   ✗ " + String(e.message).split("\n")[0]);
    }
    await p.close();
  }
  await br.close();
})();
