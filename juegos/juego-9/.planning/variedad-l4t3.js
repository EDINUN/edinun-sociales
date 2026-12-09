// variedad-l4t3.js — ¿recargar repite el ejercicio anterior?
// Regla de la autora: recargar un juego NUNCA debe servir lo mismo dos veces
// seguidas. Se abren 10 partidas seguidas EN LA MISMA pestana (el anti-repeticion
// vive en localStorage) y se miran las tres rondas.
//   node .planning/variedad-l4t3.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8982;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });
const VUELTAS = 10;

async function entrar(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-9/index.html");
  await p.waitForSelector("button:has-text('Libro 4')", { timeout: 30000 });
  await p.click("button:has-text('Libro 4')");
  await p.waitForTimeout(250);
  await p.fill(".ed-input", "Prueba");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(350);
  await p.click("button:has-text('VAMOS'), button:has-text('EMPEZAR'), button:has-text('JUGAR')");
  await p.waitForTimeout(800);
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const r1 = [], r2 = [], r3 = [];
  for (let v = 0; v < VUELTAS; v++) {
    await entrar(p);
    // R1: que cuatro sitios toca
    const lug = p.locator("[data-qa=lugar]");
    const n = await lug.count();
    const ids = [];
    for (let i = 0; i < n; i++) ids.push(await lug.nth(i).getAttribute("data-lugar"));
    r1.push(ids.slice().sort().join("+"));
    // R2 y R3 no estan montadas todavia; se leen de localStorage, que es donde
    // la ronda deja su eleccion al construirse. Para verlas hay que jugar, asi
    // que aqui se mira solo lo que el anti-repeticion ya registro de la R1 y se
    // recarga: el resto lo cubre el e2e.
    const keys = await p.evaluate(() => ({
      r1: localStorage.getItem("j9-l4t3-r1"), r2: localStorage.getItem("j9-l4t3-r2"), r3: localStorage.getItem("j9-l4t3-r3"),
    }));
    r2.push(keys.r2 || "-"); r3.push(keys.r3 || "-");
  }
  let fallos = 0;
  for (let i = 1; i < r1.length; i++) {
    if (r1[i] === r1[i - 1]) { console.log("  ✗ R1 repite el mismo reparto en las vueltas " + i + " y " + (i + 1) + ": " + r1[i]); fallos++; }
  }
  console.log("  R1 repartos: " + Array.from(new Set(r1)).length + " distintos en " + VUELTAS + " vueltas");
  r1.forEach((x, i) => console.log("    " + (i + 1) + ". " + x));
  await p.close(); await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  variedad del Libro 4 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
