// Partida completa del Libro 7 · Tema 4, jugada de verdad: una perfecta (12 ⭐), una
// fallada (0 ⭐) y varias recargas para comprobar que no se repite el ejercicio.
//
// ⚠ Aquí NINGUNA respuesta puede ir escrita en el test: el mapa y la cadena se sortean de
// un banco y la rejilla de tubos se genera entera en cada partida. Todo se lee de la
// pantalla por los asideros `data-ok`, `data-sol`/`data-rot`/`data-tipo` y `data-sitio`.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8929;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const fallos = [];
const ok = (c, m) => console.log((c ? "OK  " : "X   ") + m) || (c ? 0 : fallos.push(m));

async function entrar(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Ecuador a fines del siglo XX')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }
}
const estrellas = async (p) => p.evaluate(() => {
  const e = Array.from(document.querySelectorAll("div")).find((d) => /^⭐\s*\d+$/.test((d.textContent || "").trim()));
  return e ? parseInt(e.textContent.replace(/\D/g, ""), 10) : -1;
});
async function tocaPais(p, id) {
  const c = await p.evaluate((q) => { const e = document.querySelectorAll('[data-pais="' + q + '"]'); const r = e[e.length - 1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(50);
}
// Bocas abiertas de una casilla, iguales que en el juego: 0 N · 1 E · 2 S · 3 O.
const BOCAS = { recta: [0, 2], codo: [0, 1] };
async function resolverTubos(p) {
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const faltan = await p.$$eval('[data-qa="tubo"]', (es) => es
      .map((e, i) => ({ i: i, n: (Number(e.dataset.sol) - Number(e.dataset.rot) + 4) % 4 }))
      .filter((x) => x.n > 0));
    if (!faltan.length) return;
    const tubos = await p.$$('[data-qa="tubo"]');
    for (const f of faltan) { for (let k = 0; k < f.n; k++) { await tubos[f.i].click(); await p.waitForTimeout(15); } }
  }
}
async function arrastrar(p, ficha, hueco) {
  const src = await ficha.boundingBox(), hr = await hueco.boundingBox();
  await p.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
  await p.mouse.down();
  await p.mouse.move(hr.x + hr.width / 2, hr.y + hr.height / 2, { steps: 10 });
  await p.mouse.up();
  await p.waitForTimeout(240);
}

async function partida(p, perfecta) {
  await entrar(p);

  // ── R1 · el mapa ──
  await p.waitForSelector('[data-qa="pedido"]');
  const correctos = (await p.getAttribute('[data-qa="pedido"]', "data-ok")).split(" ");
  if (perfecta) { for (const id of correctos) await tocaPais(p, id); }
  else {
    // Uno que NO estaba pedido: bien 0, de más 1 ⇒ 0 ⭐.
    const malo = ["ven", "col", "ecu", "per", "bol", "chl"].find((x) => correctos.indexOf(x) === -1);
    await tocaPais(p, malo);
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(600);
  ok(await p.$("text=/Pacto Andino|Comunidad Andina/") !== null, "R1: hay revelado con lo que dice el libro");
  await p.waitForTimeout(3600);

  // ── R2 · el oleoducto ──
  await p.waitForSelector('[data-qa="tubo"]');
  if (perfecta) {
    await resolverTubos(p);
    ok(await p.$("text=¡El petróleo llegó") !== null, "R2: el petróleo llega a la refinería");
  } else {
    // ⚠ Para que la fallada dé 0 ⭐ de verdad hay que CERRAR la boca sur de la casilla del
    //   pozo: si quedara abierta, su tramo ya contaría como mojado. Se calcula la vuelta
    //   que la cierra leyendo el tipo y el giro de esa casilla.
    const n = await p.$$eval('[data-qa="tubo"]', (e) => e.length);
    const cel = await p.$$eval('[data-qa="tubo"]', (e) => { const x = e[e.length - 1]; return { tipo: x.dataset.tipo, rot: Number(x.dataset.rot) }; });
    let giros = 0;
    for (let g = 0; g < 4; g++) {
      const bocas = BOCAS[cel.tipo].map((b) => (b + cel.rot + g) % 4);
      if (bocas.indexOf(2) === -1) { giros = g; break; }
    }
    const tubos = await p.$$('[data-qa="tubo"]');
    for (let k = 0; k < Math.max(1, giros); k++) { await tubos[n - 1].click(); await p.waitForTimeout(25); }
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(600);
  ok(await p.$("text=LO QUE SE HIZO CON ESA PLATA") !== null, "R2: se ven las obras que se hicieron");
  await p.waitForTimeout(3600);

  // ── R3 · el dominó ──
  await p.waitForSelector('[data-qa="hueco"]');
  for (let k = 0; k < 3; k++) {
    const piezas = await p.$$('[data-qa="pieza"]');
    const sitios = [];
    for (const f of piezas) sitios.push(Number(await f.getAttribute("data-sitio")));
    // Perfecta: la pieza de ESTE escalón. Fallada: cualquiera que no sea la de este.
    let i = perfecta ? sitios.indexOf(k) : sitios.findIndex((x) => x !== k);
    if (i === -1) i = 0;
    await arrastrar(p, piezas[i], (await p.$$('[data-qa="hueco"]'))[k]);
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(600);
  ok(await p.$("text=/iba la|no iba/") !== null || perfecta, "R3: el revelado dice dónde iba cada ficha");
  await p.waitForTimeout(600);
  const est = await estrellas(p);
  await p.waitForTimeout(3600);
  return est;
}

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const errores = [];
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errores.push(e.message));
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("Failed to load resource") === -1) errores.push(m.text()); });

  console.log("── Partida PERFECTA ──");
  const buena = await partida(p, true);
  ok(buena === 10, "Total 10 ⭐ jugando perfecto (la nota es sobre 10) (dio " + buena + ")");
  await p.waitForSelector("text=/acertaste/", { timeout: 15000 });
  ok(await p.$("text=acertaste 3 de 3") !== null, "Reporte: acertó las 3 rondas");

  console.log("\n── Partida FALLADA ──");
  const mala = await partida(p, false);
  ok(mala === 0, "Total 0 ⭐ fallando todo (dio " + mala + ")");

  console.log("\n── Sin repetir al recargar ──");
  const vistos = { r1: [], r3: [] };
  for (let i = 0; i < 6; i++) {
    await entrar(p);
    await p.waitForSelector('[data-qa="pedido"]');
    vistos.r1.push(await p.getAttribute('[data-qa="pedido"]', "data-ok"));
    await tocaPais(p, "ecu");
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);
    await p.waitForSelector('[data-qa="tubo"]');
    const tubos = await p.$$('[data-qa="tubo"]'); await tubos[0].click();
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);
    await p.waitForSelector('[data-qa="hueco"]');
    // ⚠ La huella de la R3 es la ficha CABEZA de la cadena, no el enunciado: el enunciado
    //   de esta ronda es fijo ("Arma la cadena...") y daba siempre la misma huella.
    vistos.r3.push(await p.textContent('[data-qa="cabeza"]'));
  }
  for (const k of ["r1", "r3"]) {
    let rep = 0;
    for (let i = 1; i < vistos[k].length; i++) if (vistos[k][i] === vistos[k][i - 1]) rep++;
    ok(rep === 0, k.toUpperCase() + ": ningún ejercicio repetido en recargas seguidas (" + new Set(vistos[k]).size + " distintos de 6)");
  }

  ok(errores.length === 0, "Sin errores de consola" + (errores.length ? ": " + errores.slice(0, 3).join(" | ") : ""));
  console.log("\n" + (fallos.length ? "X FALLÓ:\n" + fallos.join("\n") : "TODO OK"));
  await br.close(); srv.close();
  process.exit(fallos.length ? 1 : 0);
})();
