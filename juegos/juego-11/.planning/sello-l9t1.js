// sello-l9t1.js — la R1 del Libro 9 · Tema 2: el sello se pone, se MUEVE de un
// documento a otro y se QUITA con un toque seco (regla 19); y el texto de los
// tres pergaminos cabe entero, sin recortarse.
//   node .planning/sello-l9t1.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

const caja = (p, sel) => p.locator(sel).boundingBox();

async function arrastrar(p, de, a) {
  const x = await caja(p, de), y = await caja(p, a);
  if (!x || !y) throw new Error("no encuentro " + de + " o " + a);
  await p.mouse.move(x.x + x.width / 2, x.y + x.height / 2);
  await p.mouse.down();
  await p.mouse.move(y.x + y.width / 2, y.y + y.height / 2, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(180);
}

const sellado = (p) => p.locator("[data-qa=doc][data-sellado='1']").count();
const quien = async (p) => {
  const n = await sellado(p);
  if (!n) return null;
  return await p.locator("[data-qa=doc][data-sellado='1']").first().getAttribute("data-anio");
};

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

  const anios = await p.locator("[data-qa=doc]").evaluateAll((ds) => ds.map((d) => d.getAttribute("data-anio")));
  if (anios.length !== 3) fallos.push("esperaba 3 documentos y hay " + anios.length);

  // 1 · sin sellar, ¡VERIFICAR! apagado.
  if (!(await p.getByRole("button", { name: "¡VERIFICAR!" }).isDisabled())) fallos.push("¡VERIFICAR! encendido sin sellar");

  // 2 · el texto de cada pergamino cabe entero.
  const cortados = await p.locator("[data-qa=doc-cuerpo]").evaluateAll((ds) =>
    ds.filter((d) => d.scrollHeight > d.clientHeight + 1).map((d) => d.textContent.slice(0, 28)));
  if (cortados.length) fallos.push("texto recortado en: " + cortados.join(" | "));

  // 3 · poner el sello en el primero.
  await arrastrar(p, "[data-qa=sello]", '[data-qa=doc][data-anio="' + anios[0] + '"]');
  if ((await quien(p)) !== anios[0]) fallos.push("el sello no quedó en " + anios[0]);
  if ((await sellado(p)) !== 1) fallos.push("hay más de un documento sellado");
  if (await p.getByRole("button", { name: "¡VERIFICAR!" }).isDisabled()) fallos.push("¡VERIFICAR! apagado con el sello puesto");

  // 4 · MOVERLO al tercero, sin pasar por su sitio.
  await arrastrar(p, '[data-qa=doc][data-anio="' + anios[0] + '"]', '[data-qa=doc][data-anio="' + anios[2] + '"]');
  if ((await quien(p)) !== anios[2]) fallos.push("el sello no se movió de " + anios[0] + " a " + anios[2] + " (quedó en " + (await quien(p)) + ")");
  if ((await sellado(p)) !== 1) fallos.push("tras moverlo hay " + (await sellado(p)) + " documentos sellados");

  // 5 · QUITARLO con un toque seco: vuelve a su sitio y ¡VERIFICAR! se apaga.
  const d = await caja(p, '[data-qa=doc][data-anio="' + anios[2] + '"]');
  await p.mouse.move(d.x + d.width / 2, d.y + d.height / 2);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForTimeout(200);
  if ((await sellado(p)) !== 0) fallos.push("el toque seco no devolvió el sello");
  if (!(await p.locator("[data-qa=sello]").count())) fallos.push("el sello no volvió a su sitio");
  if (!(await p.getByRole("button", { name: "¡VERIFICAR!" }).isDisabled())) fallos.push("¡VERIFICAR! siguió encendido sin sello");

  // 6 · respaldo táctil: un toque en el documento lo sella.
  await p.mouse.move(d.x + d.width / 2, d.y + d.height / 2);
  await p.mouse.down();
  await p.mouse.up();
  await p.waitForTimeout(200);
  if ((await quien(p)) !== anios[2]) fallos.push("el toque no selló el documento (respaldo táctil)");

  // 7 · nada verde ni rojo antes de verificar.
  const verdes = await p.locator("[data-qa=doc]").evaluateAll((ds) => ds.filter((x) => {
    const f = getComputedStyle(x).backgroundImage + getComputedStyle(x).borderColor;
    return /46,\s*204|rgb\(27,\s*156|255,\s*107|rgb\(196,\s*57/.test(f);
  }).length);
  if (verdes) fallos.push(verdes + " documento(s) en verde/rojo antes de ¡VERIFICAR!");

  await b.close();
  console.log(fallos.length ? "FALLA\n  " + fallos.join("\n  ") : "OK  el sello se pone, se mueve, se quita, y el texto cabe");
  process.exit(fallos.length ? 1 : 0);
})();
