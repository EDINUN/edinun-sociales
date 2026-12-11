// variedad-l8t1.js — ¿recargar repite el ejercicio anterior?
// Regla de la autora: recargar un juego NUNCA debe servir lo mismo dos veces
// seguidas. El anti-repeticion vive en localStorage, asi que hace falta un
// servidor de verdad (en file:// no persiste).
//   node .planning/variedad-l8t1.js
//
// La R1 se mide JUGANDO (se lee el trio de ordenes que monta la ronda). Las R2
// y R3 se miden llamando a su constructor en la propia pagina: es el mismo
// codigo que corre al montarse, con su j9PickIdx y su j9Commit, y asi se ven
// 12 repartos sin tener que jugar 12 partidas enteras.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8984;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });
const VUELTAS = 12;

function consecutivos(lista) {
  let n = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) n++;
  return n;
}
function di(ok, msg) { console.log((ok ? "  ✓ " : "  ✗ ") + msg); return ok ? 0 : 1; }

async function entrar(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-9/index.html");
  await p.waitForSelector("button:has-text('Libro 8')", { timeout: 30000 });
  await p.click("button:has-text('Libro 8')");
  await p.waitForTimeout(300);
  // ⚠ Desde que el Libro 8 tiene DOS temas hay que elegir el tema: con uno solo
  //   el Home lo dejaba elegido y bastaba ENTRAR.
  await p.click("button:has-text('Recursos naturales')");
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
  let fallos = 0;

  // ── R1: 12 recargas de verdad ────────────────────────────────────────────
  const r1 = [];
  for (let v = 0; v < VUELTAS; v++) {
    await entrar(p);
    const or = p.locator("[data-qa=orden]");
    const n = await or.count();
    const ids = [];
    for (let i = 0; i < n; i++) ids.push(await or.nth(i).getAttribute("data-yac"));
    r1.push(ids.slice().sort().join("+"));
  }
  console.log("R1 (perfora) — 12 recargas de verdad");
  console.log("  " + r1.join(String.fromCharCode(10) + "  "));
  fallos += di(consecutivos(r1) === 0, "ninguna recarga repite el trio anterior");
  fallos += di(new Set(r1).size >= 3, "salen " + new Set(r1).size + " tríos distintos (el banco da 4)");

  // ── R2 y R3: se llama a su constructor en la pagina ──────────────────────
  for (const [nombre, fn, etiqueta] of [["R2 (cámara)", "j9L8T1R2Build", "pedidos"], ["R3 (muelle)", "j9L8T1R3Build", "tramos"]]) {
    const series = await p.evaluate(([f, campo, veces]) => {
      const out = [];
      for (let i = 0; i < veces; i++) {
        const d = window[f] ? window[f]() : (eval(f))();
        out.push((d[campo] || []).map((x) => x.id).sort().join("+"));
      }
      return out;
    }, [fn, etiqueta, VUELTAS]);
    console.log(nombre + " — 12 repartos seguidos");
    console.log("  " + series.join(String.fromCharCode(10) + "  "));
    fallos += di(consecutivos(series) === 0, "ningún reparto repite el anterior");
    fallos += di(new Set(series).size >= 4, "salen " + new Set(series).size + " repartos distintos (el banco de 5 da 10)");
  }

  await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  variedad del Libro 8 · Tema 4");
  process.exit(fallos ? 1 : 0);
})();
