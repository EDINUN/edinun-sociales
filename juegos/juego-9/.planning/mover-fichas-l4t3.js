// mover-fichas-l4t3.js — R1 del Libro 4 · Tema 3.
// La autora (2026-12-09): "si ya coloco una opcion me debe dejar mover luego a
// otro cuadro, ahorita no me deja". Esta sonda comprueba los cinco gestos que
// tiene que aguantar una ficha YA COLOCADA.
//   node .planning/mover-fichas-l4t3.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8983;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

async function entrar(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-9/index.html");
  await p.waitForSelector("button:has-text('Libro 4')", { timeout: 30000 });
  await p.click("button:has-text('Libro 4')");
  await p.waitForTimeout(250);
  await p.fill(".ed-input", "Prueba");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(350);
  await p.click("button:has-text('VAMOS'), button:has-text('EMPEZAR'), button:has-text('JUGAR')");
  await p.waitForTimeout(900);
}

async function arrastrar(p, de, a) {
  const o = await de.boundingBox(), z = await a.boundingBox();
  if (!o || !z) return false;
  await p.mouse.move(o.x + o.width / 2, o.y + o.height / 2);
  await p.mouse.down();
  await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 12 });
  await p.mouse.up();
  await p.waitForTimeout(220);
  return true;
}
// Arrastre que no llega a ningun cuadro: se suelta sobre el enunciado.
async function arrastrarAfuera(p, de) {
  return await arrastrar(p, de, p.locator("[data-qa=enunciado]"));
}
async function tocar(p, loc) {
  const b = await loc.boundingBox();
  await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await p.mouse.down(); await p.mouse.up();
  await p.waitForTimeout(220);
}

const estado = async (p, i) => await p.locator("[data-qa=lugar]").nth(i).getAttribute("data-obra");
// Tolera un id vacio: si la ficha no se movio, el estado del cuadro viene en ""
// y queremos un ✗ limpio, no que reviente el selector.
const enBandeja = async (p, id) => !!id && (await p.locator("[data-qa=obra][data-obra=" + id + "]").count()) > 0;

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let fallos = 0;
  const comprobar = (ok, que) => { console.log((ok ? "  ✓ " : "  ✗ ") + que); if (!ok) fallos++; };

  await entrar(p);
  const lug = p.locator("[data-qa=lugar]");
  const hueco = (i) => lug.nth(i).locator("[data-qa=hueco]");
  const ids = [];
  for (let i = 0; i < await lug.count(); i++) ids.push(await lug.nth(i).getAttribute("data-lugar"));

  // 1 · colocar una ficha de la bandeja
  await arrastrar(p, p.locator("[data-qa=obra][data-obra=" + ids[0] + "]"), hueco(0));
  comprobar((await estado(p, 0)) === ids[0], "colocar desde la bandeja");

  // 2 · MOVERLA a otro cuadro vacio (lo que pidio la autora)
  await arrastrar(p, hueco(0), hueco(1));
  comprobar((await estado(p, 0)) === "" && (await estado(p, 1)) === ids[0],
    "mover una ficha ya colocada a otro cuadro vacio");

  // 3 · soltar una segunda ficha encima de la primera → se intercambian
  await arrastrar(p, p.locator("[data-qa=obra][data-obra=" + ids[2] + "]"), hueco(0));
  comprobar((await estado(p, 0)) === ids[2], "colocar una segunda ficha");
  await arrastrar(p, hueco(0), hueco(1));
  comprobar((await estado(p, 1)) === ids[2] && (await estado(p, 0)) === ids[0],
    "soltar sobre un cuadro ocupado intercambia las dos");

  // 4 · tocar una ficha colocada la devuelve a la bandeja
  const antes = await estado(p, 0);
  await tocar(p, hueco(0));
  comprobar((await estado(p, 0)) === "" && (await enBandeja(p, antes)),
    "tocar una ficha colocada la devuelve a la bandeja");

  // 5 · arrastrarla fuera de todo cuadro tambien la devuelve
  const quedo = await estado(p, 1);
  await arrastrarAfuera(p, hueco(1));
  comprobar((await estado(p, 1)) === "" && (await enBandeja(p, quedo)),
    "soltarla fuera de los cuadros la devuelve a la bandeja");

  await p.close(); await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  mover fichas en la R1 del Libro 4 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
