// e2e-l8t4.js — juega el Libro 8 · Tema 4 de punta a punta, dos veces:
// una partida PERFECTA (9 ⭐) y una FALLADA (0 ⭐), comprobando que el reporte
// cuadra y que no sale un solo error de consola.
//   node .planning/e2e-l8t4.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el
//   DOM, que para esto es mas fiable que un PNG.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

const K = 56 / Math.sqrt(329.1);   // el mismo de la ronda: radio = K * raiz(poblacion)

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 8", exact: true }).click();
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

// ── R1: arrastra cada rotulo a una chincheta ───────────────────────────────
async function r1(p, bien) {
  const claves = await p.locator("[data-qa=chincheta]").evaluateAll((gs) => gs.map((g) => g.getAttribute("data-k")));
  // Los rotulos de la bandeja llevan el nombre visible; la chincheta, la clave.
  // Para acertar hay que casar nombre -> clave, que es justo lo que hace el
  // juego, asi que el test lo saca del propio DOM: el rotulo i va a la
  // chincheta i si "bien", y a la siguiente si se quiere fallar.
  const nombres = await p.locator("[data-qa=rotulo]").evaluateAll((ds) => ds.map((d) => d.textContent.trim()));
  const mapa = await p.evaluate(() => Object.keys(J11_L8_MAPA.pines));
  if (!mapa.length) throw new Error("el mapa no trae chinchetas");

  for (let i = 0; i < nombres.length; i++) {
    const nombre = nombres[i];
    const clave = await p.evaluate((n) => (J11_L8_ROTULOS.find((r) => r.n === n) || {}).k, nombre);
    const destino = bien ? clave : claves[(claves.indexOf(clave) + 1) % claves.length];
    const rot = p.locator("[data-qa=rotulo]", { hasText: nombre }).first();
    const cb = await rot.boundingBox();
    const gb = await p.locator('[data-qa=chincheta][data-k="' + destino + '"]').boundingBox();
    if (!cb || !gb) throw new Error("no encuentro " + nombre + " o su chincheta");
    await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
    await p.mouse.down();
    await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(70);
  }
  await verificar(p);
}

// ── R2: vuelca cada balanza ────────────────────────────────────────────────
async function r2(p, bien) {
  const balanzas = await p.locator("[data-qa=balanza]").count();
  for (let i = 0; i < balanzas; i++) {
    const bal = p.locator("[data-qa=balanza]").nth(i);
    const fichas = bal.locator("[data-qa=ficha]");
    // El ganador es el que el juego considera correcto; el test lo deduce de la
    // misma tabla del libro que usa la ronda, no de la pantalla.
    const datos = await fichas.evaluateAll((ds) => ds.map((d) => d.textContent.trim()));
    const titulo = (await bal.locator("div").first().textContent()).trim();
    const idxGana = await p.evaluate(({ titulo, datos }) => {
      // ⚠ El rotulo va en mayusculas por CSS (text-transform), asi que el
      //   textContent conserva el texto original: se compara tal cual.
      const d = J11_L8_DUELOS.find((x) => x.t === titulo);
      if (!d) return 0;
      const nombreGana = d.gana === "a" ? d.a.n : d.b.n;
      return datos.findIndex((t) => t.indexOf(nombreGana) === 0);
    }, { titulo, datos });
    const elegir = bien ? idxGana : 1 - idxGana;
    await fichas.nth(elegir).click();
    await p.waitForTimeout(60);
  }
  await verificar(p);
}

// ── R3: estira cada burbuja ────────────────────────────────────────────────
async function r3(p, bien) {
  const celdas = await p.locator("[data-qa=burbuja]").count();
  for (let i = 0; i < celdas; i++) {
    const celda = p.locator("[data-qa=burbuja]").nth(i);
    const caja = await celda.boundingBox();
    const texto = (await celda.textContent()).trim();
    const v = parseFloat((texto.match(/([\d]+,[\d]+|[\d]+)\s*$/) || [])[1].replace(",", "."));
    const escala = caja.width / 142;
    // "bien" = el radio exacto; "mal" = el minimo, que para el pais mas chico
    // del banco (17,6 millones) ya se queda un 38 % corto.
    const r = bien ? K * Math.sqrt(v) : 8;
    const cx = caja.x + caja.width / 2, cy = caja.y + caja.height / 2;
    await p.mouse.move(cx, cy);
    await p.mouse.down();
    await p.mouse.move(cx + r * escala, cy, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(70);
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

  // Las estrellas se leen del recuadro ESTRELLAS del propio reporte.
  const estrellas = await p.evaluate(() => {
    const n = Array.from(document.querySelectorAll("div")).find((d) => d.textContent.trim().toLowerCase() === "estrellas");
    const t = n && n.parentElement ? n.parentElement.textContent.replace(/estrellas/i, "").trim() : null;
    return t === null ? null : Number(t);
  });
  const filas = await p.locator("table tr").count();
  await b.close();
  return { estrellas, filas, errores };
}

(async () => {
  let fallos = 0;
  for (const bien of [true, false]) {
    const esperado = bien ? 9 : 0;   // 3 + 3 + 3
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
