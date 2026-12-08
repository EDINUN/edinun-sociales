// mover-palabras-l9t1.js — los tres gestos de la R2 del Libro 9 · Tema 2:
//   1. arrastrar una palabra de la bandeja a su sitio,
//   2. arrastrarla DE UN SITIO A OTRO sin pasar por la bandeja,
//   3. tocarla otra vez para soltarla / devolverla.
// Los pidió la autora el 2026-12-04 ("si ya coloco una opción me debe dejar
// luego volver a arrastrar hacia otro lugar").
//   node .planning/mover-palabras-l9t1.js
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const txt = (l) => l.textContent().then((t) => (t || "").replace(/\s+/g, " ").trim());

(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.fill(".ed-input", "QA");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }
  // pasar de la R1
  const sello = await p.locator("[data-qa=sello]").boundingBox();
  const doc = await p.locator("[data-qa=doc]").first().boundingBox();
  await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
  await p.mouse.down();
  await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 5 });
  await p.mouse.up();
  await p.waitForTimeout(200);
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(9500);
  await p.waitForSelector("[data-qa=hueco]");

  const enBandeja = async () => p.locator("[data-qa=palabra]").count();
  const hueco = async (i) => txt(p.locator("[data-qa=hueco]").nth(i));
  const centro = async (loc) => { const b = await loc.boundingBox(); return [b.x + b.width / 2, b.y + b.height / 2]; };

  const palabra = await txt(p.locator("[data-qa=palabra]").first());
  const antes = await enBandeja();

  // 1 · bandeja -> primer sitio
  let [x, y] = await centro(p.locator("[data-qa=palabra]").first());
  let [hx, hy] = await centro(p.locator("[data-qa=hueco]").nth(0));
  await p.mouse.move(x, y); await p.mouse.down();
  await p.mouse.move(hx, hy, { steps: 6 }); await p.mouse.up();
  await p.waitForTimeout(200);
  if ((await hueco(0)) !== palabra) fallos.push("1. la palabra no llegó al primer sitio");
  if ((await enBandeja()) !== antes - 1) fallos.push("1. la bandeja no soltó la palabra");

  // 2 · de un sitio a OTRO, sin pasar por la bandeja
  const [h2x, h2y] = await centro(p.locator("[data-qa=hueco]").nth(1));
  [hx, hy] = await centro(p.locator("[data-qa=hueco]").nth(0));
  await p.mouse.move(hx, hy); await p.mouse.down();
  await p.mouse.move(h2x, h2y, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(200);
  if ((await hueco(1)) !== palabra) fallos.push("2. no se movió al segundo sitio");
  if ((await hueco(0)) === palabra) fallos.push("2. se quedó también en el primero");
  if ((await enBandeja()) !== antes - 1) fallos.push("2. pasó por la bandeja al moverla");

  // 3 · toque seco sobre el sitio ocupado -> vuelve a la bandeja
  const [h3x, h3y] = await centro(p.locator("[data-qa=hueco]").nth(1));
  await p.mouse.move(h3x, h3y); await p.mouse.down(); await p.mouse.up();
  await p.waitForTimeout(200);
  if ((await hueco(1)) === palabra) fallos.push("3. el toque no la quitó del sitio");
  if ((await enBandeja()) !== antes) fallos.push("3. no volvió a la bandeja");

  // 4 · tocar una palabra levantada la SUELTA.
  // ⚠ Se mira el atributo data-enmano, no la sombra CSS: leyendo la sombra la
  //   sonda daba un falso fallo (miraba un elemento que ya no era el mismo).
  const prim = p.locator("[data-qa=palabra]").first();
  // ⚠ Al venir del paso 3 puede haber una palabra YA levantada, así que se
  //   comprueba que el toque ALTERNA, no que acabe en un valor fijo.
  const e0 = await prim.getAttribute("data-enmano");
  const b4 = await prim.boundingBox();
  await p.mouse.move(b4.x + b4.width / 2, b4.y + b4.height / 2);
  await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(200);
  if ((await prim.getAttribute("data-enmano")) === e0) fallos.push("4. el primer toque no cambia el estado");
  await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(200);
  if ((await prim.getAttribute("data-enmano")) !== e0) fallos.push("4. el segundo toque no la deja como estaba");

  await br.close();
  if (fallos.length) { fallos.forEach((f) => console.log("  ✗ " + f)); process.exit(1); }
  console.log("OK  poner · mover de sitio a sitio · quitar con un toque · soltar la levantada");
})();
