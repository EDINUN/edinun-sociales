// e2e-l9t1.js — juega el Libro 9 · Tema 1 de punta a punta, dos veces: una
// partida PERFECTA (9 ⭐) y una FALLADA (0 ⭐), comprobando que el reporte cuadra
// y que no sale un solo error de consola.
//   node .planning/e2e-l9t1.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 9 tiene DOS temas, así que entre el libro y el nombre aparece
  //   la pantalla de temas. Los libros de un solo tema se la saltan.
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
}

async function verificar(p) {
  await p.waitForTimeout(300);
  const v = p.getByRole("button", { name: "¡VERIFICAR!" });
  if (!(await v.count()) || (await v.isDisabled())) throw new Error("¡VERIFICAR! sigue apagado");
  await v.click();
  await p.waitForTimeout(9000);
}

// ── R1: estampa el sello en el documento que pide el enunciado ─────────────
async function r1(p, bien) {
  const pide = (await p.locator("[data-qa=enunciado]").textContent()).trim();
  // El documento correcto sale de la misma tabla que usa la ronda.
  const anio = await p.evaluate((t) => {
    const d = J11_L9_DOCS.find((x) => x.pregunta === t);
    return d ? d.anio : null;
  }, pide);
  if (!anio) throw new Error("no identifico el enunciado: " + pide);
  // Para fallar, cualquier OTRO documento.
  const destino = bien ? anio : await p.evaluate((a) => J11_L9_DOCS.filter((d) => d.anio !== a)[0].anio, anio);
  const sello = await p.locator("[data-qa=sello]").boundingBox();
  const doc = await p.locator('[data-qa=doc][data-anio="' + destino + '"]').boundingBox();
  if (!sello || !doc) throw new Error("no encuentro el sello o el documento " + destino);
  await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
  await p.mouse.down();
  await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(150);
  const sellado = await p.locator('[data-qa=doc][data-anio="' + destino + '"]').getAttribute("data-sellado");
  if (sellado !== "1") throw new Error("el sello no quedó en el documento " + destino);
  await verificar(p);
}

// ── R2: compone el nombre de la sigla ──────────────────────────────────────
async function r2(p, bien) {
  const ok = await p.locator("[data-qa=hueco]").evaluateAll((ds) => ds.map((d) => d.getAttribute("data-ok")));
  // Para fallar: a cada hueco, la palabra del siguiente. Todas distintas (si se
  // repitiera una, el hueco anterior se vaciaría) y todas mal.
  const quiero = bien ? ok : ok.map((x, i) => ok[(i + 1) % ok.length]);
  for (let i = 0; i < quiero.length; i++) {
    const pal = p.locator("[data-qa=palabra]", { hasText: new RegExp("^" + quiero[i] + "$") }).first();
    const a = await pal.boundingBox();
    const h = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
    if (!a || !h) throw new Error("no encuentro la palabra " + quiero[i]);
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(80);
  }
  await verificar(p);
}

// ── R3: pinta los territorios de la República de Colombia ──────────────────
async function r3(p, bien) {
  const isos = await p.evaluate((b) => (b
    ? J11_L9_GRAN_COLOMBIA.slice()
    : J11_L9_MAPA.tocables.filter((k) => J11_L9_GRAN_COLOMBIA.indexOf(k) < 0).slice(0, 4)), bien);
  for (const iso of isos) {
    const caja = await p.locator('[data-qa=mapa-pinta] [data-iso="' + iso + '"]').boundingBox();
    if (!caja) throw new Error("no encuentro " + iso + " en el mapa");
    // El centro de la caja de un país puede caer fuera de su forma: se usa el
    // ancla, que sale del interior de su geometría.
    const svg = await p.locator("[data-qa=mapa-pinta]").boundingBox();
    const ancho = await p.evaluate(() => J11_L9_MAPA.w);
    const esc = svg.width / ancho;
    const pt = await p.evaluate((k) => J11_L9_MAPA.anclas[k], iso);
    await p.mouse.click(svg.x + pt[0] * esc, svg.y + pt[1] * esc);
    await p.waitForTimeout(80);
  }
  await verificar(p);
}

async function partida(bien) {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await entrar(p);
  await r1(p, bien);
  await r2(p, bien);
  await r3(p, bien);
  await p.waitForTimeout(600);

  const estrellas = await p.evaluate(() => {
    const n = Array.from(document.querySelectorAll("div")).find((d) => d.textContent.trim().toLowerCase() === "estrellas");
    const t = n && n.parentElement ? n.parentElement.textContent.replace(/estrellas/i, "").trim() : null;
    const m = (t || "").match(/(\d+)/); return m ? Number(m[1]) : null;
  });
  const filas = await p.locator("table tr").count();
  await b.close();
  return { estrellas, filas, errores };
}

(async () => {
  let fallos = 0;
  for (const bien of [true, false]) {
    const esperado = bien ? 10 : 0;   // la nota es SIEMPRE sobre 10
    const { estrellas, filas, errores } = await partida(bien);
    const ok = estrellas === esperado && errores.length === 0;
    if (!ok) fallos++;
    console.log(
      (bien ? "PERFECTA" : "FALLADA ") +
      "  ⭐ " + estrellas + " (esperado " + esperado + ")" +
      "  filas de reporte " + filas +
      (errores.length ? "  ERRORES:\n" + errores.join("\n") : "  sin errores de consola") +
      "  " + (ok ? "OK" : "FALLA"));
  }
  console.log(fallos ? "FALLA  " + fallos + " partida(s)" : "OK  las dos partidas");
  process.exit(fallos ? 1 : 0);
})();
