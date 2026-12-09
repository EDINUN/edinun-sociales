// variedad-l10t2.js — ¿se repite el ejercicio al recargar? Recarga N veces y
// compara el reparto de cada ronda con el de la vez anterior.
//   node .planning/variedad-l10t2.js
//
// ⚠ UN SOLO CONTEXTO DE NAVEGADOR para las N recargas: si se abre uno nuevo
//   cada vez, el localStorage arranca vacio y el anti-repeticion PARECE
//   funcionar sin estar haciendolo.
// ⚠ Ademas de "no se repite", se mide CUANTOS repartos distintos salen: un
//   banco que alterna entre dos grupos fijos tampoco se repite nunca y aun asi
//   es aburridisimo.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8977;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const VUELTAS = 14;

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });

  // Cada ronda arma su ejercicio al montarse, llamando a su propio build. Aqui
  // se llama igual: misma funcion, mismo localStorage, misma anti-repeticion.
  const series = { R1: [], R2: [], R3: [] };
  for (let v = 0; v < VUELTAS; v++) {
    const r = await p.evaluate(() => {
      const r1 = j11L10T2R1Build();
      const r2 = j11L10T2R2Build();
      const r3 = j11L10T2R3Build();
      return {
        // ⚠ La R1 reparte DOS cosas: que 4 audiencias de las 6 y que 2 intrusos de
        //   los 5. Mirar solo los intrusos medía media ronda.
        R1: r1.bloques.filter((b) => b.nivel !== "virrey").map((b) => b.nivel + ":" + b.n).sort().join(" · "),
        R2: r2.enJuego.slice().sort().join(" · "),
        R3: r3.izq.map((i) => J11_L10_GUERRAS[i].g).sort().join(" · "),
      };
    });
    series.R1.push(r.R1); series.R2.push(r.R2); series.R3.push(r.R3);
    await p.reload();
    await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
  }

  let fallos = 0;
  ["R1", "R2", "R3"].forEach((k) => {
    const s = series[k];
    const repes = [];
    for (let i = 1; i < s.length; i++) if (s[i] === s[i - 1]) repes.push(i);
    const distintos = new Set(s).size;
    // Con bancos de 5 y 7 no se puede pedir mucho, pero menos de 3 repartos
    // distintos en 14 recargas es alternar entre grupos fijos.
    const pobre = distintos < 3;
    if (repes.length || pobre) fallos++;
    console.log("  " + (repes.length || pobre ? "✗" : "✓") + " " + k +
      "  repeticiones seguidas: " + repes.length +
      "   repartos distintos: " + distintos + " de " + VUELTAS +
      (pobre ? "  ✗ DEMASIADO POCOS" : ""));
    if (repes.length) console.log("        · se repitió: " + s[repes[0]]);
  });

  await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " ronda(s)" : "OK  variedad del Libro 10 · Tema 2");
  process.exit(fallos ? 1 : 0);
})();
