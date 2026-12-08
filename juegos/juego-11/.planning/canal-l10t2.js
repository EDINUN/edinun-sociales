// Sonda del CANAL de la R3: mide el hueco real entre los dos bornes y comprueba
// que el texto no se desborda de su tarjeta al estrecharlas.
// ⚠ Nacio el 2026-12-08: la autora vio los bornes pegados ("eso esta feo") y a
//   ojo parecian solo cercanos. Medidos, estaban SOLAPADOS 6 px.
const { chromium } = require("playwright");
const path = require("path");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const TEMA = "Fronteras en América Latina";

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08, así que hay que elegir:
  //   con más de uno, `openLibro` no preselecciona y ENTRAR queda apagado.
  await p.getByRole("button", { name: "Fronteras en América Latina" }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
}


(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1366, height: 768 } });
  await entrar(p);

  // Saltar a la R3: resolver R1 y R2 de cualquier manera.
  for (const r of [0, 1]) {
    if (r === 0) {
      for (const orden of [[2, 3, 4, 5], [0, 1]])
        for (const i of orden) {
          const bl = p.locator("[data-qa=bloque]").first();
          if (!(await bl.count())) break;
          const a = await bl.boundingBox(), z = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
          await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
          await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 }); await p.mouse.up();
          await p.waitForTimeout(60);
        }
    } else {
      const a = await p.locator("[data-qa=pieza][data-entregado='0']").first().boundingBox();
      const z = await p.locator("[data-qa=panel]").boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
      await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 }); await p.mouse.up();
    }
    await p.waitForTimeout(250);
    await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
    await p.waitForTimeout(2600);
  }

  await p.waitForSelector("[data-qa=panel-cables]", { timeout: 15000 });
  await p.waitForTimeout(300);
  let fallos = 0;
  const m = await p.evaluate(() => {
    const caja = document.querySelector("[data-qa=panel-cables]").getBoundingClientRect();
    const s = caja.width / 440;
    const filas = [];
    for (let k = 0; k < 3; k++) {
      const bi = document.querySelector("[data-qa=borne][data-lado=i][data-k='" + k + "']").getBoundingClientRect();
      const bd = document.querySelector("[data-qa=borne][data-lado=d][data-k='" + k + "']").getBoundingClientRect();
      const ti = document.querySelector("[data-qa=tarjeta-guerra][data-k='" + k + "']");
      const td = document.querySelector("[data-qa=tarjeta-cambio][data-k='" + k + "']");
      filas.push({
        canal: Math.round((bd.left - bi.right) / s),
        desbordaIzq: ti.scrollHeight - ti.clientHeight,
        desbordaDer: td.scrollHeight - td.clientHeight,
      });
    }
    return filas;
  });
  m.forEach((f, k) => {
    const okCanal = f.canal >= 34;
    const okTexto = f.desbordaIzq <= 0 && f.desbordaDer <= 0;
    if (!okCanal || !okTexto) fallos++;
    console.log("  " + (okCanal && okTexto ? "✓" : "✗") + " fila " + (k + 1) +
      "  canal " + f.canal + " px" + (okCanal ? "" : " (esperaba ≥34)") +
      "  desborde izq " + f.desbordaIzq + " der " + f.desbordaDer);
  });
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " fila(s)" : "OK  el canal de la R3");
  process.exit(fallos ? 1 : 0);
})();
