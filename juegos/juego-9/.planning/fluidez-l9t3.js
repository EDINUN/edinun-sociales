// Sonda de fluidez del paseo de la R2 (Libro 9 · Tema 3): muestrea la x REAL
// del andarin en cada cuadro de pantalla y cuenta en cuantos NO se movio.
// ⚠ Umbral calibrado EN ROJO: con el Math.round que tenia el bucle, el paseo
//   avanza ~12 px logicos por segundo y se queda quieto ~79 de cada 80 ms, o
//   sea mas del 90% de cuadros quietos. Sin redondeo tiene que bajar de 15%.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(U);
  await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 9')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('La salud en Ecuador')");
  await p.waitForTimeout(250);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(1200);

  // R1: se tiran los cuatro hilos buenos y se verifica, para llegar a la R2.
  await p.waitForSelector("[data-qa=tarjeta]", { timeout: 15000 });
  const buenas = p.locator("[data-qa=tarjeta][data-ata='1']");
  for (let i = 0; i < 4; i++) { await buenas.nth(i).click(); await p.waitForTimeout(110); }
  console.log("hilos puestos: " + (await p.locator("[data-qa=hilo]").count()));
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(7000);

  const dbg = await p.evaluate(()=>({enun:(document.querySelector("[data-qa=enunciado]")||{}).textContent, btns:[...document.querySelectorAll("button")].map(b=>b.textContent).slice(0,8)})); console.log(JSON.stringify(dbg));
  if (!(await p.$("[data-qa='andarin']"))) { console.log("✗ no llegue a la R2"); await b.close(); return; }

  const xs = await p.evaluate(() => new Promise((res) => {
    const n = document.querySelector("[data-qa='andarin']");
    const v = []; let t0 = 0;
    function paso(t) {
      if (!t0) t0 = t;
      v.push(n.getBoundingClientRect().left);
      if (t - t0 < 2500) requestAnimationFrame(paso); else res(v);
    }
    requestAnimationFrame(paso);
  }));

  let quietos = 0, saltos = 0, n = 0;
  for (let i = 1; i < xs.length; i++) {
    const d = xs[i] - xs[i - 1];
    if (d < 0) continue;              // la vuelta al principio del pasillo
    n++;
    if (Math.abs(d) < 0.001) quietos++;
    if (d > 0.9) saltos++;
  }
  const pct = n ? Number((100 * quietos / n).toFixed(1)) : 100;
  console.log("cuadros medidos: " + n);
  console.log("cuadros QUIETOS: " + quietos + " (" + pct + "%)");
  console.log("saltos de mas de 0,9 px: " + saltos);
  console.log(pct < 15 && saltos === 0 ? "OK  el paseo es continuo" : "✗ VA A TIRONES");
  await b.close();
})();
