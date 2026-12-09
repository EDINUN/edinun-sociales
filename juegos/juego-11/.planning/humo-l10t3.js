// humo-l10t3.js — prueba de humo del Libro 10 · Tema 3 "Dictaduras en America Latina": ¿arranca, se llega al tema y se pintan las tres rondas sin un solo
// error de consola?
//   node .planning/humo-l10t3.js
//
// ⚠ Sin capturas a proposito: en la maquina de la autora `page.screenshot`
//   falla con "Unable to capture screenshot" hasta en una pagina vacia.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 10 tiene TRES temas: con mas de uno, `openLibro` no
  //   preselecciona y ENTRAR queda apagado hasta elegir.
  await p.getByRole("button", { name: "Dictaduras en América Latina" }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await entrar(p);

  const esperado = [
    "¿En qué país gobernó cada uno de estos dictadores?",
    "¿Cuánto duró cada una de estas dictaduras?",
    "Ordena las causas: cada una llevó a la siguiente.",
  ];
  const piezas = [
    ["[data-qa=gancho]", 4, "ganchos del archivo"],
    ["[data-qa=banda-fila]", 3, "bandas"],
    ["[data-qa=ficha]", 3, "fichas que se mueven"],
  ];
  let fallos = 0;

  for (let r = 0; r < 3; r++) {
    const enun = ((await p.locator("[data-qa=enunciado]").first().textContent().catch(() => "")) || "").trim();
    const [sel, n, que] = piezas[r];
    const cuantas = await p.locator(sel).count();
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    const apagado = (await v.count()) ? await v.isDisabled().catch(() => false) : true;

    if (enun !== esperado[r]) { console.log("  ✗ R" + (r + 1) + " enunciado: «" + enun + "»"); fallos++; }
    if (cuantas !== n) { console.log("  ✗ R" + (r + 1) + " " + que + ": " + cuantas + " (esperaba " + n + ")"); fallos++; }
    // ⚠ Sin jugar, ¡VERIFICAR! TIENE que estar apagado en las tres.
    if (!apagado) { console.log("  ✗ R" + (r + 1) + " ¡VERIFICAR! está encendido sin haber jugado"); fallos++; }
    if (enun === esperado[r] && cuantas === n && apagado) console.log("  ✓ R" + (r + 1) + "  " + cuantas + " " + que + ", VERIFICAR apagado");

    if (r === 2) break;
    await resolverParaAvanzar(p, r);
    await p.waitForTimeout(9000);
  }

  if (errores.length) { console.log("ERRORES DE CONSOLA:\n" + errores.join("\n")); fallos += errores.length; }
  else console.log("  ✓ 0 errores de consola");
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  humo del Libro 10 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();

async function arrastrar(p, origen, destino) {
  const a = await origen.boundingBox(), z = await destino.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(80);
}

// Hace lo justo para que ¡VERIFICAR! se encienda, sin pretender acertar.
async function resolverParaAvanzar(p, ronda) {
  if (ronda === 0) {
    // Lo justo para encender ¡VERIFICAR!: colgar las cuatro, sin pretender acertar.
    const g = p.locator("[data-qa=gancho]");
    for (let i = 0; i < await g.count(); i++) {
      const f = p.locator("[data-qa=ficha]").first();
      if (!(await f.count())) break;
      await arrastrar(p, f, g.nth(i));
    }
  } else if (ronda === 1) {
    // Basta con TOCAR las tres bandas: el boton se enciende cuando las tres se
    // han movido, acierte o no.
    const filas = p.locator("[data-qa=banda-fila]");
    for (let i = 0; i < await filas.count(); i++) {
      const b = await filas.nth(i).locator("[data-qa=tirador-fin]").boundingBox();
      if (!b) continue;
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await p.mouse.down();
      await p.mouse.move(b.x + b.width / 2 + 40, b.y + b.height / 2, { steps: 6 });
      await p.mouse.up();
      await p.waitForTimeout(80);
    }
  }
  await p.waitForTimeout(250);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
}
