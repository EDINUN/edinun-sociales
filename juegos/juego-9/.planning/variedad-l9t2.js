// variedad-l9t2.js — Libro 9 · Tema 2: recargar NUNCA puede repetir el
// ejercicio anterior. Llama a los `build` en la propia pagina, que es lo que
// hace un recargado de verdad (leen y escriben el localStorage).
//   node .planning/variedad-l9t2.js
//
// ⚠ LA R1 NO ENTRA AQUI. Su banco tiene UN SOLO año porque faltan las cifras
//   de los otros catorce del grafico del cuaderno p. 23 (ver el aviso grande
//   en rondas-l9t2.jsx). Mientras sea asi, la R1 no tiene variedad que medir;
//   esta avisado, no disimulado. En cuanto se añadan filas a J9_L9T2_ANOS hay
//   que meterla en esta sonda.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const RAIZ = path.join(__dirname, ".."), PORT = 8987;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => {
  const f = path.join(RAIZ, decodeURIComponent(q.url.split("?")[0]).replace(/^\//, "") || "index.html");
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" }); r.end(d); });
});

const TIRADAS = 14;

(async () => {
  await new Promise((ok) => srv.listen(PORT, ok));
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("http://localhost:" + PORT + "/index.html");
  await p.waitForFunction(() => typeof window.j9L9T2R2Build === "function", null, { timeout: 20000 });

  const r = await p.evaluate((n) => {
    const firmas = { R2: [], R3: [] };
    for (let i = 0; i < n; i++) {
      firmas.R2.push(j9L9T2R2Build().bueno.slice().sort().join("+"));
      firmas.R3.push(j9L9T2R3Build().frases.map((f) => f.id).sort().join("+"));
    }
    return firmas;
  }, TIRADAS);

  let mal = 0;
  ["R2", "R3"].forEach((k) => {
    const f = r[k];
    let repes = 0;
    for (let i = 1; i < f.length; i++) if (f[i] === f[i - 1]) repes++;
    const distintos = new Set(f).size;
    console.log("  " + k + ": " + distintos + " repartos distintos en " + f.length +
      " tiradas · repeticiones seguidas: " + repes + (repes === 0 && distintos >= 2 ? " ✓" : " ✗"));
    if (repes > 0) { console.log("    ✗ " + k + " repitio el ejercicio anterior: " + f.join(" → ")); mal++; }
    if (distintos < 2) { console.log("    ✗ " + k + " siempre sirve lo mismo"); mal++; }
  });

  console.log(mal ? "FALLA  " + mal + " problema(s)" : "OK  recargar no repite el ejercicio anterior (R2 y R3)");
  await b.close(); srv.close(); process.exit(mal ? 1 : 0);
})();
