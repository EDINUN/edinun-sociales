// pastillas-dentro-l8t4.js — ninguna pastilla del mapa de la R1 puede salirse
// del mapa. Centradas en la chincheta, al Oceano Atlantico se le cortaba media
// palabra por la derecha ("se corta con la imagen", 2026-12-01) y al revelado de
// los Andes el borde de abajo.
//
// Mide el DOM REAL (rect de cada pastilla contra el rect del SVG) en varias
// partidas seguidas, hasta cubrir los 18 rotulos del banco o agotar los intentos.
//   node .planning/pastillas-dentro-l8t4.js
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const PARTIDAS = 8;

(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [], vistos = new Set();
  let total = 0;

  for (let n = 0; n < PARTIDAS; n++) {
    await p.goto(U);
    await p.waitForTimeout(n === 0 ? 1800 : 1200);
    await p.getByRole("button", { name: "Libro 8", exact: true }).click();
    await p.waitForTimeout(300);
    await p.fill(".ed-input", "Prueba");
    await p.getByRole("button", { name: /ENTRAR/ }).click();
    await p.waitForTimeout(400);
    await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
    await p.waitForTimeout(900);

    const claves = await p.locator("[data-qa=chincheta]").evaluateAll((gs) => gs.map((g) => g.getAttribute("data-k")));
    claves.forEach((k) => vistos.add(k));
    // Se colocan los seis (a lo bruto: el rotulo que toque en la chincheta que
    // toque) para que salga la pastilla AMBAR; al verificar sale ademas la verde.
    for (const k of claves) {
      const cb = await p.locator("[data-qa=rotulo]").first().boundingBox();
      const gb = await p.locator('[data-qa=chincheta][data-k="' + k + '"]').boundingBox();
      await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
      await p.mouse.down();
      await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2, { steps: 5 });
      await p.mouse.up();
      await p.waitForTimeout(50);
    }
    for (const estado of ["puesta", "revelada"]) {
      if (estado === "revelada") {
        await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
        await p.waitForTimeout(1200);
      }
      const malas = await p.evaluate(() => {
        const svg = document.querySelector("[data-qa=mapa]");
        if (!svg) return [{ k: "(no hay mapa)" }];
        const m = svg.getBoundingClientRect(), out = [];
        document.querySelectorAll("[data-qa=chincheta]").forEach((g) => {
          g.querySelectorAll("rect").forEach((r) => {
            const b = r.getBoundingClientRect();
            if (b.width < 2) return;
            const fuera = Math.max(m.left - b.left, b.right - m.right, m.top - b.top, b.bottom - m.bottom);
            if (fuera > 0.5) out.push({ k: g.getAttribute("data-k"), px: Math.round(fuera) });
          });
        });
        return out;
      });
      total += 1;
      malas.forEach((x) => fallos.push("partida " + (n + 1) + " · " + estado + " · " + x.k + " se sale " + x.px + " px"));
    }
    if (vistos.size === 18) break;
  }

  await br.close();
  console.log("  rótulos vistos: " + vistos.size + "/18 · estados medidos: " + total);
  if (fallos.length) { fallos.forEach((f) => console.log("  ✗ " + f)); process.exit(1); }
  console.log("OK  ninguna pastilla se sale del mapa");
})();
