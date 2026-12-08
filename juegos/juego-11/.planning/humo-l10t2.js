// humo-l10t2.js — prueba de humo del Libro 10 · Tema 2 "Fronteras en América
// Latina": ¿arranca, se llega al tema y se pintan las tres rondas sin un solo
// error de consola?
//   node .planning/humo-l10t2.js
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
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await entrar(p);

  const esperado = [
    "Levanta la pirámide del gobierno colonial en América.",
    "Entrega a Estados Unidos los territorios que México cedió en el tratado.",
    "Une cada guerra con lo que le cambió al mapa de América.",
  ];
  const piezas = [
    ["[data-qa=hueco]", 8, "huecos de la pirámide"],
    ["[data-qa=pieza]", 6, "territorios en juego"],
    ["[data-qa=borne]", 6, "bornes"],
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
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  humo del Libro 10 · Tema 2");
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
    // La base primero: los pisos de arriba no aceptan hasta que esté llena.
    for (const orden of [[2, 3, 4, 5, 6, 7], [0, 1]]) {
      for (const i of orden) {
        const bloque = p.locator("[data-qa=bloque]").first();
        if (!(await bloque.count())) break;
        await arrastrar(p, bloque, p.locator("[data-qa=hueco]").nth(i));
      }
    }
  } else if (ronda === 1) {
    await arrastrar(p, p.locator("[data-qa=pieza]").first(), p.locator("[data-qa=panel]"));
  }
  await p.waitForTimeout(250);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
}
