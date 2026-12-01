// mover-rotulos-l8t4.js — comprueba los tres gestos de la R1 del Libro 8:
//   1. arrastrar un rotulo de la bandeja a una chincheta,
//   2. arrastrarlo de esa chincheta A OTRA sin pasar por la bandeja,
//   3. tocarlo (bajar y subir en el sitio) para devolverlo a la bandeja.
// Lo pidio la autora el 2026-12-01: "si ya coloco una opcion en un punto, debo
// poder mover entre ellas una vez que coloque".
//   node .planning/mover-rotulos-l8t4.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

const texto = (p, k) => p.locator('[data-qa=chincheta][data-k="' + k + '"] text').first()
  .textContent().catch(() => null);
const enBandeja = (p) => p.locator("[data-qa=rotulo]").count();

(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 8", exact: true }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);

  const claves = await p.locator("[data-qa=chincheta]").evaluateAll((gs) => gs.map((g) => g.getAttribute("data-k")));
  const A = claves[0], B = claves[1];
  const nombre = (await p.locator("[data-qa=rotulo]").first().textContent()).trim();
  const antes = await enBandeja(p);

  const centro = async (sel) => { const b = await p.locator(sel).first().boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };
  const pin = (k) => '[data-qa=chincheta][data-k="' + k + '"]';

  // 1 · bandeja -> chincheta A
  let [x, y] = await centro("[data-qa=rotulo]");
  let [ax, ay] = await centro(pin(A));
  await p.mouse.move(x, y); await p.mouse.down();
  await p.mouse.move(ax, ay, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(150);
  if ((await texto(p, A) || "").trim() !== nombre) fallos.push("1. el rotulo no llego a la chincheta A");
  if ((await enBandeja(p)) !== antes - 1) fallos.push("1. la bandeja no solto el rotulo");

  // 2 · chincheta A -> chincheta B (sin pasar por la bandeja)
  const [bx, by] = await centro(pin(B));
  [ax, ay] = await centro(pin(A));
  await p.mouse.move(ax, ay); await p.mouse.down();
  await p.mouse.move(bx, by, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(150);
  if ((await texto(p, B) || "").trim() !== nombre) fallos.push("2. el rotulo no se movio a la chincheta B");
  if (await texto(p, A)) fallos.push("2. la chincheta A se quedo con el rotulo");
  if ((await enBandeja(p)) !== antes - 1) fallos.push("2. el rotulo paso por la bandeja al moverlo");

  // 3 · toque seco sobre la chincheta B -> vuelve a la bandeja
  const [b2x, b2y] = await centro(pin(B));
  await p.mouse.move(b2x, b2y); await p.mouse.down(); await p.mouse.up();
  await p.waitForTimeout(150);
  if (await texto(p, B)) fallos.push("3. el toque no quito el rotulo de la chincheta B");
  if ((await enBandeja(p)) !== antes) fallos.push("3. el rotulo no volvio a la bandeja");

  await br.close();
  if (fallos.length) { fallos.forEach((f) => console.log("  ✗ " + f)); process.exit(1); }
  console.log("OK  poner, mover entre chinchetas y quitar con un toque");
})();
