// fotos-l10t8.js — capturas del Libro 10 · Tema 8 para MIRARLAS.
const path = require("path"), fs = require("fs");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
// ⚠ Por defecto van a qa-screenshots, que esta gitignoreado: las capturas no
//   se commitean.
const DIR = process.argv[2] || path.join(__dirname, "qa-screenshots", "l10t8");
fs.mkdirSync(DIR, { recursive: true });
const tomar = async (p, n) => { await p.screenshot({ path: path.join(DIR, n + ".png") }); console.log("  " + n); };

async function arrastrar(p, d, h) {
  await p.mouse.move(d.x, d.y); await p.mouse.down();
  for (let i = 1; i <= 10; i++) { await p.mouse.move(d.x + ((h.x - d.x) * i) / 10, d.y + ((h.y - d.y) * i) / 10); await p.waitForTimeout(8); }
  await p.mouse.up(); await p.waitForTimeout(150);
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(U); await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 10')"); await p.waitForTimeout(400);
  await tomar(p, "00-home-libro10");
  // ⚠ Desde que el Libro 10 tiene DOS temas hay que elegirlo: sin esto, ENTRAR
  //   se queda apagado y el script se cuelga.
  const bot = p.locator("button:has-text('Estado y gobierno')");
  if (await bot.count()) { await bot.click(); await p.waitForTimeout(250); }
  // ⚠ La captura del Home se hace ANTES de escribir el nombre; escribir con
  //   .fill a veces no despertaba a React, asi que se teclea de verdad.
  const campo = p.locator("input").first();
  await campo.click(); await campo.fill(""); await campo.type("Sonda", { delay: 25 });
  await p.waitForTimeout(300);
  await p.click("button:has-text('ENTRAR')"); await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')"); await p.waitForTimeout(900);

  await tomar(p, "01-r1-inicio");
  const patas = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=pata]")).map((n) => n.getAttribute("data-pata")));
  for (let i = 0; i < patas.length; i++) {
    const c = await p.evaluate((ids) => {
      const t = document.querySelector("[data-qa=tablon][data-tablon=" + JSON.stringify(ids.t) + "]");
      const z = document.querySelector("[data-qa=pata][data-pata=" + JSON.stringify(ids.p) + "]");
      if (!t || !z) return null;
      const a = t.getBoundingClientRect(), b2 = z.getBoundingClientRect();
      return { x: a.left + a.width / 2, y: a.top + a.height / 2, zx: b2.left + b2.width / 2, zy: b2.top + b2.height / 2 };
    }, { t: patas[i], p: i === 0 ? patas[1] : i === 1 ? patas[0] : patas[i] });   // los dos primeros, CRUZADOS a proposito
    if (!c) continue;
    if (i === 0) { await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.zx, c.zy, { steps: 8 }); await tomar(p, "02-r1-arrastrando"); await p.mouse.up(); await p.waitForTimeout(150); }
    else await arrastrar(p, { x: c.x, y: c.y }, { x: c.zx, y: c.zy });
  }
  await tomar(p, "03-r1-llena");
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click(); await p.waitForTimeout(900);
  await tomar(p, "04-r1-revelado");
  await p.waitForTimeout(10000);

  await tomar(p, "05-r2-inicio");
  for (let n = 0; n < 6; n++) {
    const id = await p.locator("[data-qa=en-cinta]").getAttribute("data-ficha").catch(() => null);
    if (!id) break;
    const queda = await p.evaluate((x) => J9_L10T8_QUEDAN.some((f) => f.id === x), id);
    const arriba = n === 0 ? !queda : queda;     // el primero, MAL a proposito
    const c = await p.evaluate(() => { const r = document.querySelector("[data-qa=en-cinta]").getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    if (n === 1) { await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.move(c.x, c.y - 60, { steps: 8 }); await tomar(p, "06-r2-empujando"); await p.mouse.up(); await p.waitForTimeout(150); }
    else await arrastrar(p, c, { x: c.x, y: c.y + (arriba ? -95 : 95) });
  }
  await tomar(p, "07-r2-llena");
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click(); await p.waitForTimeout(900);
  await tomar(p, "08-r2-revelado");
  await p.waitForTimeout(10000);

  await tomar(p, "09-r3-inicio");
  for (let n = 0; n < 3; n++) {
    const doc = await p.locator("[data-qa=documento]").getAttribute("data-doc").catch(() => null);
    if (!doc) break;
    const sellos = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=sello]")).map((s) => s.getAttribute("data-sello")));
    const quiero = n === 0 ? sellos.filter((s) => s !== doc)[0] : doc;   // el primero, MAL
    await p.locator("[data-qa=sello][data-sello=" + JSON.stringify(quiero) + "]").click();
    await p.waitForTimeout(250);
    if (n === 0) await tomar(p, "10-r3-sellado");
  }
  await tomar(p, "11-r3-llena");
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click(); await p.waitForTimeout(900);
  await tomar(p, "12-r3-revelado");
  await b.close();
})();
