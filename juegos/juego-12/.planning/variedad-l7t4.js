// ¿Se repite el ejercicio al recargar, en el Libro 7 · Tema 4?
// Juega N partidas seguidas en el mismo navegador (el anti-repetición vive en
// localStorage) y cuenta ejercicios distintos y repeticiones consecutivas.
//
// Las tres rondas se sortean de maneras distintas y por eso se miden distinto:
//   R1 · uno de 3 ejercicios del mapa (FIFO, cap 1)      → huella: los países pedidos
//   R2 · la rejilla de tubos se genera ENTERA cada vez   → huella: tipo+giro de las 20
//   R3 · una de 3 cadenas (FIFO, cap 1)                  → huella: la ficha cabeza
//
// Uso: node .planning/variedad-l7t4.js [partidas]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8930;
const N = parseInt(process.argv[2] || "8", 10);
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const h = { R1: [], R2: [], R3: [] };

  for (let i = 0; i < N; i++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
    await p.click("button:has-text('Libro 7')");
    await p.click("button:has-text('Ecuador a fines del siglo XX')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(600); }

    await p.waitForSelector('[data-qa="pedido"]');
    h.R1.push(await p.getAttribute('[data-qa="pedido"]', "data-ok"));
    // Se despacha la R1 con un toque y a la siguiente.
    const c = await p.evaluate(() => { const e = document.querySelectorAll('[data-pais="ecu"]'); const r = e[e.length - 1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
    await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up();
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);

    await p.waitForSelector('[data-qa="tubo"]');
    h.R2.push(await p.$$eval('[data-qa="tubo"]', (es) => es.map((e) => e.dataset.tipo[0] + e.dataset.sol).join("")));
    const tubos = await p.$$('[data-qa="tubo"]'); await tubos[0].click();
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);

    await p.waitForSelector('[data-qa="hueco"]');
    h.R3.push(await p.textContent('[data-qa="cabeza"]'));
  }

  let mal = 0;
  for (const k of ["R1", "R2", "R3"]) {
    let rep = 0;
    for (let i = 1; i < h[k].length; i++) if (h[k][i] === h[k][i - 1]) rep++;
    if (rep) mal++;
    console.log(k + ": " + new Set(h[k]).size + "/" + N + " distintos · " + rep + " repeticiones seguidas " + (rep ? "✗" : "OK"));
  }
  console.log("\n" + (mal ? "X Hay ejercicios que se repiten al recargar." : "OK Ninguna ronda repite el ejercicio de la partida anterior."));
  await br.close(); srv.close();
  process.exit(mal ? 1 : 0);
})();
