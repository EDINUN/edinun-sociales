// ⚠ PRUEBA EL GESTO PRINCIPAL DE LA R3: ARRASTRAR LA GRUA.
//   El e2e del tema juega las tres rondas a TOQUES (el respaldo), asi que si el
//   arrastre se rompe no se entera nadie. La autora lo cazo a mano el
//   2026-12-16: "aqui no podemos arrastrar la grua".
//   Aqui se conduce el carro con pointer de verdad: down sobre el carro, varios
//   move hasta el muelle y up encima.
const { chromium } = require("playwright");
const U = "file:///" + __dirname.replace(/\\/g, "/").replace("/.planning", "") + "/index.html";
let fallos = 0;
const ok = (c, m) => { console.log((c ? "  ✓ " : "  x  ") + m); if (!c) fallos++; };

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("BABEL") < 0 && m.text().indexOf("counter.php") < 0) errores.push(m.text()); });
  await p.goto(U); await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 10')"); await p.waitForTimeout(300);
  await p.click("button:has-text('Países y desarrollo')"); await p.waitForTimeout(250);
  await p.fill("input", "Sonda"); await p.click("button:has-text('ENTRAR')"); await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')"); await p.waitForTimeout(900);

  // Pasar R1 y R2 a toques hasta llegar a la R3
  const enun = async () => await p.evaluate(() => {
    const e = document.querySelector("[data-qa=enunciado]"); return e ? e.textContent.trim() : null; });
  const pasar = async (viejo) => {
    for (let i = 0; i < 80; i++) { await p.waitForTimeout(250); const t = await enun(); if (t && t !== viejo) return t; }
    throw new Error("no cambio de ronda");
  };
  let e0 = await enun();
  const fichas = await p.$$("[data-qa=ficha]");
  const hu = await p.$$("[data-qa=piso][data-piso]");
  for (let k = 0; k < fichas.length; k++) {
    const l = await p.$$("[data-qa=ficha]"); await l[0].click(); await p.waitForTimeout(80);
    await hu[k].click(); await p.waitForTimeout(130);
  }
  await p.click("button:has-text('¡VERIFICAR!')"); e0 = await pasar(e0);
  const m0 = await p.$$("[data-qa=moneda]");
  for (let k = 0; k < m0.length; k++) {
    const l = await p.$$("[data-qa=suelta]"); if (!l.length) break;
    await l[0].click(); await p.waitForTimeout(80);
    const mm = await p.$$("[data-qa=moneda]"); await mm[k].click(); await p.waitForTimeout(130);
  }
  await p.click("button:has-text('¡VERIFICAR!')"); await pasar(e0);

  // ─── LA R3, ARRASTRANDO ───
  for (let v = 0; v < 6; v++) {
    const colgada = await p.$("[data-qa=colgada]");
    if (!colgada) break;
    const id = await colgada.getAttribute("data-id");
    const carro = await p.$("[data-qa=carro]");
    ok(!!carro, "la grua tiene carro agarrable");
    if (!carro) break;
    const muelles = await p.$$("[data-muelle]");
    const destino = muelles[v % muelles.length];
    const idM = await destino.getAttribute("data-muelle");
    const c = await carro.boundingBox();
    const d = await destino.boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await p.mouse.down();
    // varios pasos, como un dedo de verdad
    for (let i = 1; i <= 8; i++) {
      await p.mouse.move(c.x + c.width / 2 + ((d.x + d.width / 2) - (c.x + c.width / 2)) * i / 8,
                         c.y + c.height / 2, { steps: 2 });
      await p.waitForTimeout(30);
    }
    await p.mouse.up();
    await p.waitForTimeout(400);
    const donde = await p.evaluate((cid) => {
      const n = document.querySelector('[data-qa=atracada][data-id="' + cid + '"]');
      if (!n) return null;
      const m = n.closest("[data-qa=muelle]");
      return m ? m.getAttribute("data-id") : "?";
    }, id);
    ok(donde === idM, "arrastrando, «" + id + "» atraca en " + idM + " (quedo en: " + (donde || "NINGUN SITIO") + ")");
  }
  ok(errores.length === 0, errores.length + " errores de consola");
  await b.close();
  console.log(fallos ? "\nEL ARRASTRE FALLA (" + fallos + ")" : "\nEL ARRASTRE FUNCIONA");
  process.exit(fallos ? 1 : 0);
})();
