// Capturas del Libro 7 · Tema 5 para mirarlas a ojo: lo decorativo (un hueco
// desperdiciado, un revelado confuso) no lo ve ningún detector.
// Uso: node .planning/shot-l7t5.js <carpeta>
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8945;
const OUT = process.argv[2];
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const ANIOS = [1945, 1948, 1989, 1990, 1991, 1994, 1999, 2007, 2008];

(async () => {
  if (!OUT) { console.error("Uso: node shot-l7t5.js <carpeta>"); process.exit(1); }
  fs.mkdirSync(OUT, { recursive: true });
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const tiro = async (n) => { await p.screenshot({ path: path.join(OUT, n + ".png") }); console.log("  " + n + ".png"); };

  await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Los siglos XX y XXI')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }

  // ── R1 · la rueda ── se ponen los tres años a ojo (muescas 0, 3 y 6): sale alguno mal
  // a propósito, que es lo que hay que mirar (cómo se enseña la respuesta correcta).
  await p.waitForSelector('[data-qa="dial"]');
  await tiro("r1-vacia");
  for (const n of [0, 3, 6]) {
    const d = await p.evaluate(() => { const el = document.querySelector('[data-qa="dial"]'); const r = el.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rad: r.width / 2 }; });
    const a = ((-90 + (n * 360) / ANIOS.length) * Math.PI) / 180, rr = d.rad * (92 / 108);
    await p.mouse.click(d.cx + rr * Math.cos(a), d.cy + rr * Math.sin(a));
    await p.waitForTimeout(150);
  }
  await tiro("r1-puesta");
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(2100);   // ⚠ antes de que el cartel tape la pantalla (2400 ms)
  await tiro("r1-revelada");
  await p.waitForTimeout(2600);

  // ── R2 · la ruta ── se traza a medias y luego entera (por el pasillo entre filas).
  await p.waitForSelector('[data-qa="casilla"]');
  await tiro("r2-vacia");
  const cajas = await p.evaluate(() => Array.from(document.querySelectorAll('[data-qa="casilla"]')).map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ini: e.textContent.indexOf("AQUÍ EMPIEZA") >= 0 }; }));
  const ini = cajas.filter((c) => c.ini)[0], resto = cajas.filter((c) => !c.ini);
  const ys = Array.from(new Set(cajas.map((c) => Math.round(c.y)))).sort((u, w) => u - w);
  const pasillo = (ys[0] + ys[ys.length - 1]) / 2;
  // Ruta a propósito EN DESORDEN: así el revelado enseña flechas verdes y rojas.
  const ruta = [ini].concat(resto.slice().reverse());
  await p.mouse.move(ruta[0].x, ruta[0].y); await p.mouse.down();
  for (let i = 1; i < ruta.length; i++) {
    await p.mouse.move(ruta[i - 1].x, pasillo, { steps: 4 });
    await p.mouse.move(ruta[i].x, pasillo, { steps: 6 });
    await p.mouse.move(ruta[i].x, ruta[i].y, { steps: 4 });
    await p.waitForTimeout(100);
    if (i === 2) await tiro("r2-a-medias");
  }
  await p.mouse.up();
  await tiro("r2-trazada");
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(2100);   // ⚠ el cartel ¡EXCELENTE!/ÚPS tapa la pantalla a los 2600 ms (ronda lenta)
  await tiro("r2-revelada");
  await p.waitForTimeout(4200);

  // ── R3 · el buscador ── se teclea mal a posta para ver la lista del revelado.
  await p.waitForSelector('[data-qa="tecla"]');
  await tiro("r3-vacia");
  for (let n = 0; n < 3; n++) {
    const largo = (await p.textContent('[data-qa="barra"]')).trim().length;
    const teclas = await p.$$('[data-qa="tecla"]');
    for (let k = 0; k < largo; k++) { await teclas[k % teclas.length].click(); await p.waitForTimeout(60); }
    if (n === 0) await tiro("r3-un-caso");
    await p.waitForTimeout(400);
  }
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(2100);
  await tiro("r3-revelada");

  await br.close(); srv.close();
})();
