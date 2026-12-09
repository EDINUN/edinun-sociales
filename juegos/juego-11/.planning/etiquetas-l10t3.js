// etiquetas-l10t3.js — ¿se pueden pisar los dos años de una banda de la R2?
//
// Lo cazó la autora el 2026-12-09 con Ecuador (1972-1979): siete años miden
// unos 50 px, los dos números iban DENTRO de la banda y se leía «19721979».
// Esta sonda mira el caso peor posible —una banda de UN SOLO AÑO— en varios
// puntos de la regla, y también el revelado, que es donde salió el fallo.
//   node .planning/etiquetas-l10t3.js
//
// ⚠ `espacios-l10t3.js` NO lo cazaba, y por eso hace falta esta: aquel juega la
//   R2 bien, y con la banda acertada el revelado ni se dibuja.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8975;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// ⚠ La regla deja un 9 % de margen a cada lado (J11_L10T3_MARGEN_REGLA):
// 1950 cae al 9 % y 2000 al 91 %. Esta cuenta TIENE que ser la misma que la de
// la ronda; si no, se apunta a un año que no es.
const MARGEN_REGLA = 0.09;
const xEnRegla = (r, a) => r.x + (MARGEN_REGLA + ((a - 1950) / 50) * (1 - 2 * MARGEN_REGLA)) * r.width;

const AÑO_MIN = 1950, RANGO = 50;
// Los años donde se prueba el caso peor: pegado al borde izquierdo, en medio y
// pegado al derecho. En los extremos la etiqueta tiene que darse la vuelta.
const PUNTOS = [1951, 1965, 1975, 1988, 1998];

async function ponerBanda(p, fila, ini, fin) {
  const r = await fila.locator("[data-qa=regla]").boundingBox();
  if (!r) return false;
  const xDe = (a) => xEnRegla(r, a);
  // Primero el extremo derecho, para no chocar con el tope ini < fin.
  for (const [lado, año] of [["fin", fin], ["ini", ini]]) {
    const b = await fila.locator("[data-qa=tirador-" + lado + "]").boundingBox();
    if (!b) return false;
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    await p.mouse.move(xDe(año), b.y + b.height / 2, { steps: 10 });
    await p.mouse.up();
    await p.waitForTimeout(70);
  }
  return true;
}

// ¿Se pisan las dos etiquetas de esta fila? Y ¿se salen del carril?
async function medirFila(fila, qaIni, qaFin) {
  return await fila.evaluate((el, qa) => {
    const a = el.querySelector("[data-qa='" + qa[0] + "']");
    const b = el.querySelector("[data-qa='" + qa[1] + "']");
    if (!a || !b) return { falta: true };
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
    const w = Math.min(ra.right, rb.right) - Math.max(ra.left, rb.left);
    const h = Math.min(ra.bottom, rb.bottom) - Math.max(ra.top, rb.top);
    const regla = el.querySelector("[data-qa=regla]").getBoundingClientRect();
    return {
      solape: w > 0 && h > 0, hueco: Math.round(w),
      txtA: a.textContent, txtB: b.textContent,
      // margen contra los bordes de la propia regla, en px de pantalla
      fuera: Math.round(Math.min(ra.left, rb.left) - regla.left) < -14 ||
             Math.round(regla.right - Math.max(ra.right, rb.right)) < -14,
    };
  }, [qaIni, qaFin]);
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('Dictaduras en América Latina')");
  await p.waitForTimeout(250);
  await p.fill("input.ed-input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }

  // Saltar la R1 colgando cualquier cosa.
  for (let i = 0; i < 4; i++) {
    const f = p.locator("[data-qa=ficha]").first();
    if (!(await f.count())) break;
    const a = await f.boundingBox(), z = await p.locator("[data-qa=gancho]").nth(i).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down(); await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 }); await p.mouse.up();
    await p.waitForTimeout(90);
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(10500);

  let fallos = 0;
  const filas = p.locator("[data-qa=banda-fila]");
  const n = await filas.count();

  // ── 1. El caso peor mientras se juega: banda de UN SOLO AÑO ──
  for (let i = 0; i < n; i++) {
    const fila = filas.nth(i);
    const pais = await fila.getAttribute("data-pais");
    for (const año of PUNTOS) {
      await ponerBanda(p, fila, año, año + 1);
      const m = await medirFila(fila, "año-ini", "año-fin");
      if (m.falta) { console.log("  ✗ " + pais + " " + año + ": no encontré las etiquetas"); fallos++; continue; }
      if (m.solape || m.fuera) {
        console.log("  ✗ " + pais.padEnd(9) + " banda " + año + "-" + (año + 1) + "  «" + m.txtA + "»/«" + m.txtB + "»" +
          (m.solape ? "  SE PISAN " + m.hueco + " px" : "") + (m.fuera ? "  SE SALE DE LA REGLA" : ""));
        fallos++;
      }
    }
    console.log("  " + (fallos ? "·" : "✓") + " " + pais.padEnd(9) + " " + PUNTOS.length + " bandas de un año, en toda la regla");
  }

  // ── 2. El caso peor del REVELADO: se verifica con las tres mal ──
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1600);
  for (let i = 0; i < n; i++) {
    const fila = filas.nth(i);
    const pais = await fila.getAttribute("data-pais");
    const m = await medirFila(fila, "revelado-año-ini", "revelado-año-fin");
    if (m.falta) { console.log("  ✗ " + pais + ": el revelado no dibujó sus dos años"); fallos++; continue; }
    if (m.solape || m.fuera) {
      console.log("  ✗ " + pais.padEnd(9) + " REVELADO «" + m.txtA + "»/«" + m.txtB + "»" +
        (m.solape ? "  SE PISAN " + m.hueco + " px" : "") + (m.fuera ? "  SE SALE DE LA REGLA" : ""));
      fallos++;
    } else {
      console.log("  ✓ " + pais.padEnd(9) + " revelado " + m.txtA + "-" + m.txtB + ", sin pisarse");
    }
  }

  await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  etiquetas de año del Libro 10 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
