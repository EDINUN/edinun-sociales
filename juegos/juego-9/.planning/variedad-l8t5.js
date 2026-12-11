// variedad-l8t5.js — ¿recargar repite el ejercicio anterior?
// Regla de la autora: recargar un juego NUNCA debe servir lo mismo dos veces
// seguidas. El anti-repeticion vive en localStorage, asi que hace falta un
// servidor de verdad (en file:// no persiste).
//   node .planning/variedad-l8t5.js
//
// La R1 se mide JUGANDO: se leen las cuatro materias primas que monta la ronda
// en 12 recargas de verdad. La R3 se mide llamando en la propia pagina al
// mismo j9PickIdx + j9Commit con su misma clave y su mismo banco, que es
// exactamente lo que corre al montarse: asi se ven 12 repartos sin jugar 12
// partidas enteras.
//
// ⚠ La R2 NO entra aqui, y es a proposito: su banco es fijo (tres piezas que
//   arrancan la fabrica y tres que la frenan, y el libro no da mas). Lo unico
//   que cambia entre partidas es el ORDEN en que salen las piezas. No hay
//   reparto que medir.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8985;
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
  await p.waitForTimeout(250);
  await p.click("button:has-text('Industria y economía')");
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
    const ids = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa^='prima-']"))
      .map((e) => e.getAttribute("data-qa").slice(6)).sort().join("+"));
    r1.push(ids);
  }
  console.log("R1 (la fábrica) — 12 recargas de verdad");
  console.log("  " + r1.join(String.fromCharCode(10) + "  "));
  fallos += di(consecutivos(r1) === 0, "ninguna recarga repite el cuarteto anterior");
  fallos += di(new Set(r1).size >= 10, "salen " + new Set(r1).size + " cuartetos distintos de 12 (banco de 12)");

  // ── R3: el mismo picker, la misma clave, el mismo banco ──────────────────
  const r3 = await p.evaluate((veces) => {
    localStorage.removeItem("j9-l8t5-r3");
    const out = [];
    for (let v = 0; v < veces; v++) {
      const idx = j9PickIdx(J9_L8T5_CADENA, 4, "j9-l8t5-r3");
      j9Commit("j9-l8t5-r3", idx, 5);
      out.push(idx.map((i) => J9_L8T5_CADENA[i].id).sort().join("+"));
    }
    return out;
  }, VUELTAS);
  console.log("R3 (la cadena) — 12 repartos");
  console.log("  " + r3.join(String.fromCharCode(10) + "  "));
  fallos += di(consecutivos(r3) === 0, "ningún reparto repite el anterior");
  fallos += di(new Set(r3).size >= 6, "salen " + new Set(r3).size + " repartos distintos (el banco de 6 da 15)");

  await b.close();
  srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  variedad del Libro 8 · Tema 5");
  process.exit(fallos ? 1 : 0);
})();
