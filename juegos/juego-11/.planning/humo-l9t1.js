// humo-l9t1.js — prueba de humo del Libro 9 · Tema 1: ¿arranca, se llega al
// tema y se pintan las tres rondas sin un solo error de consola?
//   node .planning/humo-l9t1.js
//
// ⚠ Sin capturas a proposito: en la maquina de la autora `page.screenshot`
//   falla con "Unable to capture screenshot" hasta en una pagina vacia. Todo lo
//   que hace falta comprobar se mide sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 9 tiene DOS temas, así que entre el libro y el nombre aparece
  //   la pantalla de temas. Los libros de un solo tema se la saltan.
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);

  const esperado = [
    /^Marca el documento /,
    "Descubre qué nombre se esconde en la sigla.",
    "Pinta los territorios que formaron la República de Colombia.",
  ];
  const piezas = [
    ["[data-qa=doc]", 3, "pergaminos"],
    ["[data-qa=hueco]", 3, "huecos (al menos)"],
    ["[data-qa=nombre-entonces]", 4, "nombres del pergamino"],
  ];
  let fallos = 0;

  for (let r = 0; r < 3; r++) {
    const enun = ((await p.locator("[data-qa=enunciado]").first().textContent().catch(() => "")) || "").trim();
    const [sel, n, que] = piezas[r];
    const cuantas = await p.locator(sel).count();
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    const apagado = (await v.count()) ? await v.isDisabled().catch(() => false) : true;

    // ⚠ El enunciado de la R1 cambia según el hito que toque, así que se
    //   compara por el principio; los otros dos son fijos.
    const okEnun = esperado[r] instanceof RegExp ? esperado[r].test(enun) : enun === esperado[r];
    // La R2 tiene 3 o 4 huecos según la sigla que toque.
    const okPiezas = r === 1 ? cuantas >= n : cuantas === n;
    if (!okEnun) { console.log("  ✗ R" + (r + 1) + " enunciado: «" + enun + "»"); fallos++; }
    if (!okPiezas) { console.log("  ✗ R" + (r + 1) + " " + que + ": " + cuantas + " (esperaba " + n + ")"); fallos++; }
    // ⚠ Sin jugar, ¡VERIFICAR! TIENE que estar apagado en las tres.
    if (!apagado) { console.log("  ✗ R" + (r + 1) + " ¡VERIFICAR! está encendido sin haber jugado"); fallos++; }
    if (okEnun && okPiezas && apagado) console.log("  ✓ R" + (r + 1) + "  " + enun + "  (" + cuantas + " " + que + ", VERIFICAR apagado)");

    if (r === 2) break;
    await resolverParaAvanzar(p, r);
    await p.waitForTimeout(9000);
  }

  if (errores.length) { console.log("ERRORES DE CONSOLA:\n" + errores.join("\n")); fallos += errores.length; }
  else console.log("  ✓ 0 errores de consola");
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  humo del Libro 9 · Tema 1");
  process.exit(fallos ? 1 : 0);
})();

// Hace lo justo para que ¡VERIFICAR! se encienda, sin pretender acertar.
async function resolverParaAvanzar(p, ronda) {
  if (ronda === 0) {
    const sello = await p.locator("[data-qa=sello]").boundingBox();
    const doc = await p.locator("[data-qa=doc]").first().boundingBox();
    await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
    await p.mouse.down();
    await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 6 });
    await p.mouse.up();
  } else if (ronda === 1) {
    const huecos = await p.locator("[data-qa=hueco]").count();
    for (let i = 0; i < huecos; i++) {
      const pal = p.locator("[data-qa=palabra]").first();
      if (!(await pal.count())) break;
      const a = await pal.boundingBox();
      const h = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await p.mouse.down();
      await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 5 });
      await p.mouse.up();
      await p.waitForTimeout(70);
    }
  }
  await p.waitForTimeout(250);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
}
