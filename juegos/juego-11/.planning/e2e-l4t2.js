// e2e-l4t2.js — Libro 4 · Tema 2 "Ecuador y América", de punta a punta.
// Juega una partida PERFECTA y una FALLADA, y comprueba las estrellas de cada una.
//   node .planning/e2e-l4t2.js [carpeta-de-capturas]
//
// ⭐ 2 (globo) + 4 (Andes) + 6 (puzzle) = 12.
// ⚠ La R2 vale 4 ⭐ sea cual sea el largo del tramo, repartidas entre sus países.
// ⚠ La partida fallada NO es 0 en la R1: dejar las líneas donde cayeron puede
//    acertar una por azar, así que ahí se comprueba el rango, no un número exacto.
const path = require("path");
const { chromium } = require("playwright");

const SHOTS = process.argv[2] || __dirname;
const PAGINA = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const ANDES = ["Venezuela", "Colombia", "Ecuador", "Perú", "Bolivia", "Chile", "Argentina"];
const COD = { Venezuela: "ven", Colombia: "col", Ecuador: "ecu", "Perú": "per", Bolivia: "bol", Chile: "chl", Argentina: "arg" };

async function centro(loc) {
  const b = await loc.boundingBox();
  return b ? [b.x + b.width / 2, b.y + b.height / 2] : null;
}
// Un punto que caiga DE VERDAD encima de la parte. El centro de su caja no sirve:
// el de América Central cae en el mar, entre las islas.
async function puntoEncima(p, qa) {
  const b = await p.locator(`[data-qa=${qa}]`).boundingBox();
  if (!b) return null;
  return await p.evaluate(({ b, qa }) => {
    for (let fy = 0.5; fy > 0; fy -= 0.08) {
      for (const f of [0.5, 0.4, 0.6, 0.3, 0.7, 0.2, 0.8]) {
        const x = b.x + b.width * f, y = b.y + b.height * fy;
        const el = document.elementFromPoint(x, y);
        const g = el && el.closest ? el.closest("[data-qa^=parte-]") : null;
        if (g && g.getAttribute("data-qa") === qa) return [x, y];
      }
    }
    return [b.x + b.width / 2, b.y + b.height / 2];
  }, { b, qa });
}
async function arrastrar(p, desde, hasta) {
  await p.mouse.move(desde[0], desde[1]);
  await p.mouse.down();
  for (let i = 1; i <= 8; i++) {
    await p.mouse.move(desde[0] + ((hasta[0] - desde[0]) * i) / 8, desde[1] + ((hasta[1] - desde[1]) * i) / 8);
    await p.waitForTimeout(18);
  }
  await p.mouse.up();
  await p.waitForTimeout(140);
}

async function partida(p, bien) {
  // ── R1: el globo ──────────────────────────────────────────────
  // Jugando bien, cada línea se lleva al borde de su franja; jugando mal se dejan
  // donde cayeron.
  if (bien) {
    for (const id of ["equi", "canc", "capr", "arti", "anta"]) {
      const l = p.locator(`[data-qa=linea-${id}] line`);
      if (!(await l.count())) continue;
      const svg = p.locator("svg").filter({ has: p.locator("[data-qa^=linea-]") }).first();
      const caja = await svg.boundingBox();
      // y correcta en coordenadas del dibujo (radio 150): y = R - R*sin(lat)
      const lat = { equi: 0, canc: 23.5, capr: -23.5, arti: 66.5, anta: -66.5 }[id];
      const yDibujo = 150 - 150 * Math.sin((lat * Math.PI) / 180);
      const yPantalla = caja.y + (yDibujo / 300) * caja.height;
      const c = await centro(p.locator(`[data-qa=linea-${id}] rect`).first());
      await arrastrar(p, [caja.x + caja.width * 0.4, c[1]], [caja.x + caja.width * 0.4, yPantalla]);
    }
  }
  await p.screenshot({ path: path.join(SHOTS, `e2e-r1-${bien ? "ok" : "mal"}.png`) });
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(bien ? 4000 : 5600);

  // ── R2: los Andes ─────────────────────────────────────────────
  const enun = (await p.locator("[data-qa=enunciado]").first().textContent()).trim();
  const m = enun.match(/baja de (.+) a (.+)\./);
  const i0 = ANDES.indexOf(m[1]), i1 = ANDES.indexOf(m[2]);
  const tramo = ANDES.slice(i0, i1 + 1);
  // Bien: los del tramo en orden. Mal: UN país que no es de los Andes.
  const aTocar = bien ? tramo.map((n) => COD[n]) : ["bra"];
  for (const k of aTocar) {
    // El centro de la caja de un país no cae siempre dentro de su forma (el Ecuador
    // es el caso claro), así que se busca un punto que de verdad esté encima.
    const b = await p.locator(`[data-pais=${k}]`).boundingBox();
    const c = await p.evaluate(({ b, k }) => {
      for (let fy = 0.5, n = 0; n < 9; n++, fy = 0.5 + (n % 2 ? 1 : -1) * 0.07 * Math.ceil(n / 2)) {
        for (const fx of [0.5, 0.4, 0.6, 0.3, 0.7]) {
          const x = b.x + b.width * fx, y = b.y + b.height * fy;
          const el = document.elementFromPoint(x, y);
          if (el && el.getAttribute && el.getAttribute("data-pais") === k) return [x, y];
        }
      }
      return [b.x + b.width / 2, b.y + b.height / 2];
    }, { b, k });
    await p.mouse.click(c[0], c[1]);
    await p.waitForTimeout(90);
  }
  await p.screenshot({ path: path.join(SHOTS, `e2e-r2-${bien ? "ok" : "mal"}.png`) });
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(bien ? 4400 : 6000);

  // ── R3: el puzzle ─────────────────────────────────────────────
  const partes = ["norte", "central", "sur"];
  if (bien) {
    for (const id of partes) {
      const desde = await centro(p.locator(`[data-qa=bandeja-${id}]`));
      const hasta = await centro(p.locator(`[data-qa=hueco-${id}]`));
      if (desde && hasta) await arrastrar(p, desde, hasta);
    }
    // las tres tarjetas, cada una a su parte
    for (let i = 0; i < 3; i++) {
      const chip = p.locator("[data-qa^=chip-]").first();
      if (!(await chip.count())) break;
      const id = (await chip.getAttribute("data-qa")).replace("chip-", "");   // t-norte / t-central / t-sur
      const parte = id.replace("t-", "");
      const desde = await centro(chip);
      const hasta = await puntoEncima(p, "parte-" + parte);
      if (desde && hasta) await arrastrar(p, desde, hasta);
    }
  }
  await p.screenshot({ path: path.join(SHOTS, `e2e-r3-${bien ? "ok" : "mal"}.png`) });
  const v = p.getByRole("button", { name: "¡VERIFICAR!" });
  if (await v.isEnabled().catch(() => false)) {
    await v.click();
  } else {
    // Jugando mal, ¡VERIFICAR! sigue apagado (la ronda pide armar antes). Se arma
    // solo lo justo para poder cerrar la partida.
    for (const id of partes) {
      const desde = await centro(p.locator(`[data-qa=bandeja-${id}]`));
      const hasta = await centro(p.locator(`[data-qa=hueco-${id}]`));
      if (desde && hasta) await arrastrar(p, desde, hasta);
    }
    // LAS TRES tarjetas, cada una a una parte EQUIVOCADA: ¡VERIFICAR! no se enciende
    // hasta que están las tres colocadas, así que no basta con una.
    for (let i = 0; i < 3; i++) {
      const chip = p.locator("[data-qa^=chip-]").first();
      if (!(await chip.count())) break;
      const id = (await chip.getAttribute("data-qa")).replace("chip-", "").replace("t-", "");
      const otra = partes.find((x) => x !== id);
      const desde = await centro(chip);
      const hasta = await puntoEncima(p, "parte-" + otra);
      if (desde && hasta) await arrastrar(p, desde, hasta);
    }
    const v2 = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v2.isEnabled().catch(() => false)) await v2.click();
    else return { abortada: true };
  }
  await p.waitForTimeout(7000);
  return { abortada: false };
}

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("ERR_FILE_NOT_FOUND") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  for (const bien of [true, false]) {
    await p.goto(PAGINA);
    await p.waitForTimeout(1600);
    await p.getByRole("button", { name: "Libro 4", exact: true }).click();
    await p.waitForTimeout(300);
    await p.fill(".ed-input", bien ? "Perfecta" : "Fallada");
    await p.getByRole("button", { name: /ENTRAR/ }).click();
    await p.waitForTimeout(400);
    await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
    await p.waitForTimeout(900);

    const r = await partida(p, bien);
    if (r.abortada) { console.log((bien ? "PERFECTA" : "FALLADA") + ": no se pudo cerrar la partida"); continue; }

    await p.waitForTimeout(800);
    // Las estrellas se leen del propio reporte, del recuadro ESTRELLAS.
    const est = await p.evaluate(() => {
      const n = Array.from(document.querySelectorAll("div")).find((d) => d.textContent.trim().toLowerCase() === "estrellas");
      const t = n && n.parentElement ? n.parentElement.textContent.replace(/estrellas/i, "").trim() : null;
      const m = (t || "").match(/(\d+)/); return m ? Number(m[1]) : null;
    });
    const correctas = await p.evaluate(() => {
      const n = Array.from(document.querySelectorAll("div")).find((d) => d.textContent.trim().toLowerCase() === "correctas");
      return n && n.parentElement ? n.parentElement.textContent.replace(/correctas/i, "").trim() : null;
    });
    await p.screenshot({ path: path.join(SHOTS, `e2e-fin-${bien ? "ok" : "mal"}.png`) });
    // ⚠ LA PEOR NOTA DEL TEMA NO ES 0, ES 3. Para poder pulsar ¡VERIFICAR! en la R3
    // hay que haber encajado las tres partes, y eso ya vale 3 ⭐ — no se puede fallar
    // una pieza, solo no ponerla, y sin ponerlas no se cierra la ronda. Es el mismo
    // caso que la R3 del Libro 6 · Tema 3 de juego-12, cuyo suelo es 1.
    // Y la R1 fallada puede acertar 0, 1 o 2 por azar (las líneas caen donde caen),
    // así que abajo se comprueba un RANGO, no un número exacto.
    const etiqueta = bien ? "PERFECTA" : "FALLADA";
    const n = parseInt(est, 10);
    const ok = bien ? (n === 10 && correctas === "3") : (n >= 2 && n <= 5 && correctas === "0");
    console.log(etiqueta + " → " + est + " ⭐ (se esperaba " + (bien ? "10" : "entre 2 y 5") + ")"
      + " · correctas " + correctas + "/3" + (ok ? "  ✓" : "  ✗ REVISAR"));
  }

  console.log(errores.length ? "ERRORES:\n" + errores.join("\n") : "0 errores de consola ✓");
  await b.close();
})();
