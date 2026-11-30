// Capturas del Libro 7 · Tema 4 para mirarlas a ojo: lo decorativo (un rótulo que se sale
// del mapa, un hueco desperdiciado, un tubo que no se entiende) no lo ve ningún detector.
// Uso: node .planning/shot-l7t4.js <carpeta>
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8927;
const OUT = process.argv[2];
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  if (!OUT) { console.error("Uso: node shot-l7t4.js <carpeta>"); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const tiro = async (n) => { await p.screenshot({ path: path.join(OUT, n + ".png") }); console.log("  " + n + ".png"); };

  await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Ecuador a fines del siglo XX')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }

  // ── R1 · el mapa ──
  await p.waitForSelector('[data-qa="pedido"]');
  await tiro("r1-vacia");
  // Se pinta ARRASTRANDO de un país a otro, que es el gesto de verdad, y se deja alguno
  // sin pintar: así el revelado enseña el verde, el rojo y el ámbar de lo que faltó, no
  // una pantalla entera en verde.
  const caja = await p.evaluate(() => {
    const o = {};
    ["ven", "col", "ecu", "per", "bol", "chl"].forEach((id) => {
      const e = document.querySelectorAll('[data-pais="' + id + '"]');
      const r = e[e.length - 1].getBoundingClientRect();
      o[id] = { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    return o;
  });
  await p.mouse.move(caja.col.x, caja.col.y);
  await p.mouse.down();
  for (const id of ["ecu", "per", "bol"]) { await p.mouse.move(caja[id].x, caja[id].y, { steps: 8 }); await p.waitForTimeout(60); }
  await p.mouse.up();
  await p.waitForTimeout(150);
  await tiro("r1-pintada");
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(950); await tiro("r1-revelada");
  await p.waitForTimeout(3200);

  // ── R2 · el oleoducto ──
  await p.waitForSelector('[data-qa="tubo"]');
  await tiro("r2-vacia");
  // ⚠ Se resuelve LEYENDO la rejilla, no con la solución escrita en el test: el camino se
  // sortea en cada partida. Cada casilla publica su giro actual (data-rot) y el que la
  // resuelve (data-sol), así que basta darle a cada una los toques que le faltan.
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const faltan = await p.$$eval('[data-qa="tubo"]', (es) => es
      .map((e, i) => ({ i: i, n: (Number(e.dataset.sol) - Number(e.dataset.rot) + 4) % 4 }))
      .filter((x) => x.n > 0));
    if (!faltan.length) break;
    const tubos = await p.$$('[data-qa="tubo"]');
    for (const f of faltan) { for (let k = 0; k < f.n; k++) { await tubos[f.i].click(); await p.waitForTimeout(18); } }
  }
  await p.waitForTimeout(400); await tiro("r2-jugada");
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(950); await tiro("r2-revelada");
  await p.waitForTimeout(3200);

  // ── R3 · el dominó ──
  await p.waitForSelector('[data-qa="hueco"]');
  await tiro("r3-vacia");
  // Se arrastra la última ficha de la bandeja a cada hueco, por orden. Como la bandeja
  // está barajada, lo normal es que alguna caiga mal: así el revelado enseña el ✗, que es
  // lo que hay que poder mirar.
  for (let k = 0; k < 3; k++) {
    // ⚠ La bandeja son las fichas que NO cuelgan de un hueco: buscar [data-ficha] a secas
    // devuelve también las ya colocadas y la cadena se desarmaba sola.
    const sueltas = await p.$$('[data-ficha]:not([data-qa="hueco"] [data-ficha])');
    const src = await sueltas[sueltas.length - 1].boundingBox();
    const huecos = await p.$$('[data-qa="hueco"]');
    const hr = await huecos[k].boundingBox();
    await p.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
    await p.mouse.down();
    await p.mouse.move(hr.x + hr.width / 2, hr.y + hr.height / 2, { steps: 12 });
    await p.mouse.up();
    await p.waitForTimeout(260);
  }
  await tiro("r3-jugada");
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(950); await tiro("r3-revelada");

  await br.close(); srv.close();
  console.log("capturas en " + OUT);
})();
