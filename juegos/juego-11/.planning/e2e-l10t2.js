// e2e-l10t2.js — juega el Libro 10 · Tema 2 de punta a punta, dos veces: una
// partida PERFECTA (10 ⭐) y una FALLADA (0 ⭐), comprobando que el reporte
// cuadra y que no sale un solo error de consola.
//   node .planning/e2e-l10t2.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el DOM.
// ⚠ Este tema reparte 3+4+3 = 10 JUSTAS, asi que el escalado a 10 no cambia
//   nada: si la perfecta no da 10 exacto, algo se rompio en el reparto.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 10 tiene DOS temas: hay que elegir el tema antes de ENTRAR.
  await p.getByRole("button", { name: "Fronteras en América Latina" }).click();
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
  await p.waitForTimeout(9500);
}

async function arrastrarA(p, origen, x, y) {
  const a = await origen.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(x, y, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(90);
}
async function arrastrar(p, origen, destino) {
  const z = await destino.boundingBox();
  await arrastrarA(p, origen, z.x + z.width / 2, z.y + z.height / 2);
}

// ── R1: la pirámide ────────────────────────────────────────────────────────
// Perfecta: las cuatro audiencias abajo y los dos virreinatos arriba.
// Fallada: todo cambiado de piso, que es el peor reparto posible.
async function r1(p, bien) {
  const bancos = await p.evaluate(() => ({ v: J11_L10_VIRREINATOS, a: J11_L10_AUDIENCIAS }));
  const enBandeja = await p.locator("[data-qa=bloque]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
  const aud = enBandeja.filter((n) => bancos.a.indexOf(n) >= 0);
  const vir = enBandeja.filter((n) => bancos.v.indexOf(n) >= 0);
  const otros = enBandeja.filter((n) => bancos.a.indexOf(n) < 0 && bancos.v.indexOf(n) < 0);

  // ⚠ La base PRIMERO: los pisos de arriba no aceptan hasta que esté llena.
  const base = bien ? aud : vir.concat(otros).concat(aud).slice(0, 4);
  const arriba = bien ? vir : aud.filter((n) => base.indexOf(n) < 0).slice(0, 2);
  for (let k = 0; k < 4; k++) {
    await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + base[k] + "']"), p.locator("[data-qa=hueco]").nth(2 + k));
  }
  for (let k = 0; k < 2; k++) {
    await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + arriba[k] + "']"), p.locator("[data-qa=hueco]").nth(k));
  }
  await verificar(p);
}

// ── R2: entregar territorios ───────────────────────────────────────────────
// El punto de agarre es el ANCLA de la pieza, que está garantizado DENTRO de
// su forma: el centro de la caja de Baja California cae en el mar.
async function puntoDePieza(p, nombre) {
  const M = await p.evaluate(() => ({ w: J11_L10_MAPA.w, piezas: J11_L10_MAPA.piezas }));
  const caja = await p.locator("[data-qa=mapa] svg").boundingBox();
  const s = caja.width / M.w;
  const q = M.piezas[nombre];
  return { x: caja.x + q.cx * s, y: caja.y + q.cy * s };
}
async function r2(p, bien) {
  const cedidos = await p.evaluate(() => J11_L10_CEDIDOS);
  const enJuego = await p.locator("[data-qa=pieza]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
  const mover = enJuego.filter((n) => (cedidos.indexOf(n) >= 0) === bien);
  const panel = await p.locator("[data-qa=panel]").boundingBox();
  for (const n of mover) {
    const q = await puntoDePieza(p, n);
    await p.mouse.move(q.x, q.y);
    await p.mouse.down();
    await p.mouse.move(panel.x + panel.width / 2, panel.y + panel.height - 30, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(110);
  }
  const puestos = await p.locator("[data-qa=entregado]").count();
  if (puestos !== mover.length) throw new Error("R2: entregué " + puestos + " de " + mover.length);
  await verificar(p);
}

// ── R3: tender los cables ──────────────────────────────────────────────────
async function r3(p, bien) {
  const banco = await p.evaluate(() => J11_L10_GUERRAS);
  const izq = await p.locator("[data-qa=tarjeta-guerra]").evaluateAll((n) => n.map((x) => x.textContent.trim()));
  const der = await p.locator("[data-qa=tarjeta-cambio]").evaluateAll((n) => n.map((x) => x.textContent.trim()));
  for (let i = 0; i < 3; i++) {
    const suyo = (banco.filter((b) => b.g === izq[i])[0] || {}).c;
    let j = der.indexOf(suyo);
    if (j < 0) throw new Error("R3: no encontré la pareja de «" + izq[i] + "»");
    if (!bien) j = (j + 1) % 3;   // desplazar una: las tres quedan mal
    await arrastrar(p, p.locator("[data-qa=borne][data-lado=i][data-k='" + i + "']"), p.locator("[data-qa=borne][data-lado=d][data-k='" + j + "']"));
  }
  const cables = await p.locator("[data-qa=cable]").count();
  if (cables !== 3) throw new Error("R3: hay " + cables + " cables, esperaba 3");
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
  const sobre = await p.evaluate(() => {
    const n = Array.from(document.querySelectorAll("div")).find((d) => d.textContent.trim().toLowerCase() === "estrellas");
    return n && n.parentElement ? n.parentElement.textContent.replace(/estrellas/i, "").trim() : null;
  });
  const filas = await p.locator("table tr").count();
  await b.close();
  return { estrellas, sobre, filas, errores };
}

(async () => {
  let fallos = 0;
  for (const bien of [true, false]) {
    const esperado = bien ? 10 : 0;   // la nota es SIEMPRE sobre 10
    const { estrellas, sobre, filas, errores } = await partida(bien);
    // ⚠ No basta el número: el reporte tiene que decir SOBRE CUÁNTO.
    const okSobre = /\/\s*10/.test(sobre || "");
    const ok = estrellas === esperado && okSobre && errores.length === 0;
    if (!ok) fallos++;
    console.log(
      (bien ? "PERFECTA" : "FALLADA ") +
      "  ⭐ " + estrellas + " (esperado " + esperado + ")" +
      "  reporte «" + sobre + "»" + (okSobre ? "" : "  ✗ no dice sobre 10") +
      "  filas " + filas +
      (errores.length ? "  ERRORES:\n" + errores.join("\n") : "  sin errores") +
      "  " + (ok ? "OK" : "FALLA"));
  }
  console.log(fallos ? "FALLA  " + fallos + " partida(s)" : "OK  las dos partidas");
  process.exit(fallos ? 1 : 0);
})();
