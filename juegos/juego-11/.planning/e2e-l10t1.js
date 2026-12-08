// Libro 10 · Tema 1 (clave l10-t1, Tema 3 del libro): partida PERFECTA y partida
// fallada. ⚠ La nota siempre es sobre 10: una partida perfecta tiene que cerrar en
// 10 ⭐ exactas (CRUDO del tema = 4 + 3 + 3 = 10).
//   node .planning/e2e-l10t1.js
// ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08: hay que elegir el tema
// antes de ENTRAR o el botón sigue apagado.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8964;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// Las cuatro frases que SIGUIERON IGUAL (la llave va a la izquierda). Van copiadas
// a proposito: si alguien cambia el banco de la ronda, este test lo canta.
const IGUAL = [
  "Las tierras siguen en manos de minorias criollas y de la Iglesia",
  "Se conservan formas de explotacion esclavistas y serviles",
  "Las relaciones coloniales persisten en el nuevo Estado",
  "Europa se sigue tomando por superior, y lo indigena por inferior",
  "Se mantienen los sistemas economicos de la epoca colonial",
].map((t) => t.normalize("NFD").replace(new RegExp("[\u0300-\u036f]", "g"), "").toLowerCase());

const sinTildes = (t) => t.normalize("NFD").replace(new RegExp("[\u0300-\u036f]", "g"), "").toLowerCase().trim();

async function entrar(p, nombre) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("text=Libro 10", { timeout: 25000 });
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(300);
  await p.getByRole("button", { name: "Estados nacionales latinoamericanos" }).click();
  await p.waitForTimeout(250);
  await p.fill(".ed-input", nombre);
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(1200);
}

// R1 — gira cada llave a donde toca (o al reves, si bien=false).
async function r1(p, bien) {
  for (const el of await p.locator("[data-qa^=cerrojo-]").all()) {
    const txt = sinTildes(await el.textContent());
    let siguioIgual = IGUAL.some((f) => txt.indexOf(f) >= 0);
    if (!bien) siguioIgual = !siguioIgual;
    const plato = el.locator("[data-qa^=llave-]");
    const c = await plato.boundingBox();
    // Un toque la lleva a "siguio igual"; dos, a "cambio".
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await p.mouse.down(); await p.mouse.up();
    await p.waitForTimeout(90);
    if (!siguioIgual) { await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(90); }
  }
  await p.getByRole("button", { name: "\u00a1VERIFICAR!" }).click();
  await p.waitForTimeout(9000);
}

// R2 · EMPUJAR. La mitad sigue al dedo solo en X y aterriza sola si pasa de medio
// camino: el script empuja 230 px, que sobra para cualquiera de las dos columnas.
async function empujar(p, sel, haciaDerecha) {
  const b = await p.locator(sel).first().boundingBox();
  if (!b) return false;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const d = haciaDerecha ? 230 : -230;
  await p.mouse.move(x, y); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(x + (d * i) / 8, y); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(260);
  return true;
}
async function juntarMascaras(p, bien) {
  const ids = [];
  for (const d of await p.locator("[data-qa^=der-]").all()) ids.push((await d.getAttribute("data-qa")).slice(4));
  for (let i = 0; i < ids.length; i++) {
    const der = ids[i];
    const izq = bien ? ids[i] : ids[(i + 1) % ids.length];
    await empujar(p, "[data-qa=izq-" + izq + "]", true);
    await empujar(p, "[data-qa=der-" + der + "]", false);
    await p.waitForTimeout(520);
  }
}
// R2 — la pareja correcta es izq-X con der-X (mismo id). Para fallar, se corre uno.
async function r2(p, bien) {
  await juntarMascaras(p, bien);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9000);
}

// R3 — vierte sobre las regiones que pide el cantaro (o sobre las contrarias).
async function r3(p, bien) {
  const pide = (await p.locator("[data-qa=cantaro]").textContent()).trim();
  const esAnglo = pide.indexOf("anglosajona") >= 0;
  const latinas = ["pais-MEX", "pais-NIC", "pais-BRA"], anglos = ["pais-USA", "pais-CAN"];
  let dianas = esAnglo ? anglos : latinas;
  if (!bien) dianas = esAnglo ? latinas.slice(0, 2) : anglos.concat(["pais-BRA"]);
  for (const d of dianas) {
    const c = await p.locator("[data-qa=cantaro]").boundingBox();
    const z = await p.locator("[data-qa=" + d + "]").boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + 20); await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 12 }); await p.mouse.up();
    await p.waitForTimeout(220);
  }
  await p.getByRole("button", { name: "\u00a1VERIFICAR!" }).click();
  await p.waitForTimeout(9500);
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const errores = [];
  const notas = {};
  for (const bien of [true, false]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("404") === -1 && m.text().indexOf("ERR_FILE_NOT_FOUND") === -1) errores.push(m.text()); });
    p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
    await entrar(p, bien ? "Perfecta" : "Fallada");
    await r1(p, bien); await r2(p, bien); await r3(p, bien);
    const txt = await p.locator("body").textContent();
    const m = txt.match(new RegExp("([0-9]+) ?/ ?10"));
    notas[bien ? "perfecta" : "fallada"] = m ? m[1] : "?";
    await p.close();
  }
  console.log("partida perfecta  " + notas.perfecta + " / 10   (tiene que ser 10)");
  console.log("partida fallada   " + notas.fallada + " / 10   (tiene que ser baja)");
  console.log(errores.length ? "\n\u2717 consola:\n" + errores.slice(0, 6).join("\n") : "\n\u2713 0 errores de consola");
  await b.close(); srv.close();
  process.exit(notas.perfecta === "10" && errores.length === 0 ? 0 : 1);
})();
