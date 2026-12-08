// apuntado-l9t1.js — dos avisos que pidió la autora el 2026-12-08:
//   R1 · al estampar el sello, su sitio NO se queda vacío: avisa.
//   R2 · mientras se arrastra una palabra, el hueco que hay bajo el dedo se
//        enciende en CELESTE, y se apaga al salirse o al soltar.
//   node .planning/apuntado-l9t1.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const caja = (p, sel) => p.locator(sel).boundingBox();

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  p.on("pageerror", (e) => fallos.push("PAGEERROR " + e.message));

  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.fill(".ed-input", "QA");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForSelector("[data-qa=sello]");

  // ── R1 · el sitio del sello avisa en cuanto se estampa ───────────────────
  if (await p.locator("[data-qa=sello-listo]").count()) fallos.push("R1: el aviso sale ANTES de sellar");
  {
    const sello = await caja(p, "[data-qa=sello]");
    const doc = await p.locator("[data-qa=doc]").first().boundingBox();
    await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
    await p.mouse.down();
    await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(200);
  }
  if (!(await p.locator("[data-qa=sello-listo]").count())) fallos.push("R1: al sellar, el sitio del sello se quedó MUDO");
  // Y su hueco no se queda vacío: el aviso ocupa ese sitio.
  const sitio = await caja(p, "[data-qa=sitio-sello]");
  const aviso = await caja(p, "[data-qa=sello-listo]");
  if (sitio && aviso && aviso.width < 80) fallos.push("R1: el aviso es demasiado chico para el hueco");

  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9500);

  // ── R2 · el hueco bajo el dedo se enciende celeste ───────────────────────
  await p.waitForSelector("[data-qa=hueco]");
  const pal = p.locator("[data-qa=palabra]").first();
  const a = await pal.boundingBox();
  const h0 = await p.locator("[data-qa=hueco]").nth(0).boundingBox();
  const h1 = await p.locator("[data-qa=hueco]").nth(1).boundingBox();

  const apuntados = () => p.locator("[data-qa=hueco][data-apuntado='1']").count();
  if (await apuntados()) fallos.push("R2: hay un hueco encendido sin arrastrar nada");

  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(h0.x + h0.width / 2, h0.y + h0.height / 2, { steps: 6 });
  await p.waitForTimeout(120);
  if ((await apuntados()) !== 1) fallos.push("R2: el hueco bajo el dedo NO se encendió (" + (await apuntados()) + " encendidos)");
  const cual = await p.locator("[data-qa=hueco][data-apuntado='1']").first();
  const color = await cual.evaluate((el) => getComputedStyle(el).borderColor + " / " + getComputedStyle(el).backgroundColor);
  if (!/79,\s*216,\s*255/.test(color)) fallos.push("R2: el hueco encendido no está en celeste -> " + color);
  // Y es el hueco 0, no otro.
  const idx = await p.locator("[data-qa=hueco]").evaluateAll((hs) => hs.findIndex((x) => x.getAttribute("data-apuntado") === "1"));
  if (idx !== 0) fallos.push("R2: se encendió el hueco " + idx + " y el dedo estaba sobre el 0");

  // Al moverse al hueco siguiente, el primero se apaga.
  await p.mouse.move(h1.x + h1.width / 2, h1.y + h1.height / 2, { steps: 6 });
  await p.waitForTimeout(120);
  const idx2 = await p.locator("[data-qa=hueco]").evaluateAll((hs) => hs.findIndex((x) => x.getAttribute("data-apuntado") === "1"));
  if (idx2 !== 1) fallos.push("R2: al pasar al hueco 1 el encendido quedó en " + idx2);

  // Fuera de todo hueco, ninguno encendido.
  await p.mouse.move(h1.x + h1.width / 2, h1.y - 120, { steps: 5 });
  await p.waitForTimeout(120);
  if (await apuntados()) fallos.push("R2: con el dedo fuera de los huecos sigue habiendo uno encendido");

  // Y al soltar tampoco queda ninguno encendido.
  await p.mouse.move(h1.x + h1.width / 2, h1.y + h1.height / 2, { steps: 5 });
  await p.mouse.up();
  await p.waitForTimeout(200);
  if (await apuntados()) fallos.push("R2: tras soltar quedó un hueco encendido");

  await b.close();
  console.log(fallos.length ? "FALLA\n  " + fallos.join("\n  ") : "OK  R1 avisa al sellar · R2 enciende en celeste el hueco de destino");
  process.exit(fallos.length ? 1 : 0);
})();
