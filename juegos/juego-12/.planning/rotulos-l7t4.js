// ¿Se tocan entre sí los nombres de los países del mapa de la R1?
//
// ⚠ Hace falta un medidor APARTE porque `espacios-l7t4.js` —como todos los detectores de
// solapes del repo— descarta lo que está dentro de un <svg>. Los diez rótulos del mapa
// son <text> de SVG, así que para él no existen: decía "8 elementos OK" con el mapa
// entero pintado. Desde que los vecinos son distractores hay diez nombres en pantalla y
// dos que se toquen se leerían como un borrón.
//
// Uso: node .planning/rotulos-l7t4.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8933;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  let mal = 0;

  // Los tres ejercicios pintan países distintos y el rótulo cambia de color, no de sitio,
  // pero se miran las tres partidas por si acaso.
  for (let vuelta = 0; vuelta < 3; vuelta++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
    await p.click("button:has-text('Libro 7')");
    await p.click("button:has-text('Ecuador a fines del siglo XX')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(600); }
    await p.waitForSelector('[data-qa="pedido"]');
    const pide = await p.getAttribute('[data-qa="pedido"]', "data-ok");

    const r = await p.evaluate(() => {
      const svg = document.querySelector('[data-pais]').closest("svg");
      const cajas = Array.from(svg.querySelectorAll("text"))
        .filter((t) => (t.textContent || "").trim().length > 0)
        .map((t) => { const b = t.getBoundingClientRect(); return { t: t.textContent.trim(), x: b.left, y: b.top, r: b.right, b: b.bottom }; });
      const sr = svg.getBoundingClientRect();
      const choques = [];
      for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i], c = cajas[j];
        const ox = Math.min(a.r, c.r) - Math.max(a.x, c.x), oy = Math.min(a.b, c.b) - Math.max(a.y, c.y);
        if (ox > 1 && oy > 1) choques.push(a.t + " <-> " + c.t + " (" + Math.round(ox) + "x" + Math.round(oy) + ")");
      }
      return { n: cajas.length, nombres: cajas.map((c) => c.t), choques: choques, svg: { x: sr.left, r: sr.right } };
    });

    const bien = r.choques.length === 0;
    if (!bien) mal++;
    console.log("ejercicio " + pide.padEnd(26) + r.n + " rótulos  " + (bien ? "OK" : "✗ " + r.choques.join(" · ")));
  }

  console.log("\n" + (mal ? "X Hay nombres de países que se tocan." : "OK Ningún nombre del mapa se toca con otro."));
  await br.close(); srv.close();
  process.exit(mal ? 1 : 0);
})();
