// humo-l8t4.js — prueba de humo del Libro 8 · Tema 4: ¿arranca, se llega al
// tema y se pintan las tres rondas sin un solo error de consola?
//   node .planning/humo-l8t4.js
//
// ⚠ Sin capturas a proposito: en la maquina de la autora `page.screenshot`
//   falla con "Unable to capture screenshot" hasta en una pagina vacia. Todo lo
//   que hace falta comprobar se mide sobre el DOM, que ademas es mas fiable que
//   mirar un PNG.
const path = require("path");
const { chromium } = require("playwright");

const URL = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await p.goto(URL);
  await p.waitForTimeout(1800);

  await p.getByRole("button", { name: "Libro 8", exact: true }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);

  const esperado = [
    "Pon cada nombre en su lugar del mapa.",
    "Inclina cada balanza hacia el que gana.",
    "Dale a cada país el tamaño que le corresponde.",
  ];
  const piezas = [
    ["[data-qa=rotulo]", 6, "rótulos en la bandeja"],
    ["[data-qa=balanza]", 3, "balanzas"],
    ["[data-qa=burbuja]", 3, "burbujas para estirar"],
  ];
  let fallos = 0;

  for (let r = 0; r < 3; r++) {
    const enun = ((await p.locator("[data-qa=enunciado]").first().textContent().catch(() => "")) || "").trim();
    const [sel, n, que] = piezas[r];
    const cuantas = await p.locator(sel).count();
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    const apagado = (await v.count()) ? await v.isDisabled().catch(() => false) : true;

    const okEnun = enun === esperado[r];
    const okPiezas = cuantas === n;
    // ⚠ Sin jugar, ¡VERIFICAR! TIENE que estar apagado en las tres: ninguna se
    //   puede cerrar sin responder.
    if (!okEnun) { console.log("  ✗ R" + (r + 1) + " enunciado: «" + enun + "»"); fallos++; }
    if (!okPiezas) { console.log("  ✗ R" + (r + 1) + " " + que + ": " + cuantas + " (esperaba " + n + ")"); fallos++; }
    if (!apagado) { console.log("  ✗ R" + (r + 1) + " ¡VERIFICAR! está encendido sin haber jugado"); fallos++; }
    if (okEnun && okPiezas && apagado) console.log("  ✓ R" + (r + 1) + "  " + enun + "  (" + cuantas + " " + que + ", VERIFICAR apagado)");

    if (r === 2) break;
    // Avanza de ronda resolviendo lo mínimo para poder verificar.
    await resolverParaAvanzar(p, r);
    await p.waitForTimeout(9000);
  }

  if (errores.length) { console.log("ERRORES DE CONSOLA:\n" + errores.join("\n")); fallos += errores.length; }
  else console.log("  ✓ 0 errores de consola");
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  humo del Libro 8 · Tema 4");
  process.exit(fallos ? 1 : 0);
})();

// Coloca lo justo para que ¡VERIFICAR! se encienda, sin pretender acertar.
async function resolverParaAvanzar(p, ronda) {
  if (ronda === 0) {
    // Arrastra cada rótulo a una chincheta cualquiera.
    for (let i = 0; i < 6; i++) {
      const rot = p.locator("[data-qa=rotulo]").first();
      if (!(await rot.count())) break;
      const caja = await rot.boundingBox();
      const pin = await p.locator("[data-qa=chincheta]").nth(i).boundingBox();
      if (!caja || !pin) break;
      await p.mouse.move(caja.x + caja.width / 2, caja.y + caja.height / 2);
      await p.mouse.down();
      await p.mouse.move(pin.x + pin.width / 2, pin.y + pin.height / 2, { steps: 8 });
      await p.mouse.up();
      await p.waitForTimeout(80);
    }
  } else if (ronda === 1) {
    const fichas = p.locator("[data-qa=ficha]");
    for (let i = 0; i < 3; i++) await fichas.nth(i * 2).click();
  }
  await p.waitForTimeout(300);
  const v = p.getByRole("button", { name: "¡VERIFICAR!" });
  if ((await v.count()) && !(await v.isDisabled())) await v.click();
}
