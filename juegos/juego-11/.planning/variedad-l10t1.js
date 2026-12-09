// ¿Se repite el ejercicio al recargar, en el Libro 10 · Tema 1?
// ⚠ UN SOLO CONTEXTO de navegador para las N recargas: si se abre uno nuevo cada vez,
// el localStorage arranca vacío y el anti-repetición PARECE funcionar sin hacerlo.
//   node .planning/variedad-l10t1.js
const { chromium } = require("playwright");
// ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08, así que `openLibro` ya no
// preselecciona: hay que elegir el tema antes de ENTRAR o el botón sigue apagado.
const TEMA_L10T1 = "Estados nacionales latinoamericanos";
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8966, N = 20;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// R2 · EMPUJAR las dos mitades de la mascara (el gesto cambio el 2026-12-08).
async function empujar(p, sel, haciaDerecha) {
  const b = await p.locator(sel).first().boundingBox();
  if (!b) return false;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const d = haciaDerecha ? 230 : -230;
  await p.mouse.move(x, y); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(x + (d * i) / 8, y); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(260);
  return true;
}
async function juntarMascaras(p, bien) {
  const ids = [];
  for (const d of await p.locator("[data-qa^=der-]").all()) ids.push((await d.getAttribute("data-qa")).slice(4));
  for (let i = 0; i < ids.length; i++) {
    const der = ids[i];
    const izq = bien ? ids[i] : ids[(i + 1) % ids.length];
    await empujar(p, "[data-qa=izq-" + izq + "]", true);
    await empujar(p, "[data-qa=der-" + der + "]", false);
    await p.waitForTimeout(520);
  }
}
function informe(et, lista, posibles) {
  const distintos = new Set(lista).size;
  let seguidas = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) seguidas++;
  const ok = seguidas === 0;
  console.log(et.padEnd(28) + distintos + "/" + lista.length + " distintos (de " + posibles + " posibles)   · repeticiones seguidas: " + seguidas + "  " + (ok ? "OK" : "\u2717"));
  return ok;
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const r1 = [], r2 = [], r3 = [];
  for (let n = 0; n < N; n++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
    await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
    await p.click("button:has-text('Libro 10')");
    await p.waitForTimeout(300);
    await p.click("button:has-text('" + TEMA_L10T1 + "')");
    await p.waitForTimeout(250);
    await p.fill("input.ed-input", "V" + n);
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // R1 — qué cuatro cerrojos salen (ordenados: el orden del tablero ya es al azar)
    await p.waitForSelector("[data-qa^=cerrojo-]");
    r1.push((await p.$$eval("[data-qa^=cerrojo-]", (es) => es.map((e) => e.getAttribute("data-qa")).sort())).join("\u00b7"));
    // cerrar la R1: un toque en cada llave y a verificar
    for (const el of await p.locator("[data-qa^=llave-]").all()) {
      const c = await el.boundingBox();
      if (!c) continue;
      await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(70);
    }
    await p.click("button:has-text('\u00a1VERIFICAR!')");
    await p.waitForTimeout(9000);

    // R2 — qué tres parejas salen
    await p.waitForSelector("[data-qa^=der-]");
    r2.push((await p.$$eval("[data-qa^=der-]", (es) => es.map((e) => e.getAttribute("data-qa")).sort())).join("\u00b7"));
    await juntarMascaras(p, true);
    await p.click("button:has-text('\u00a1VERIFICAR!')");
    await p.waitForTimeout(9000);

    // R3 — qué nombre pide el cántaro
    await p.waitForSelector("[data-qa=cantaro]");
    r3.push((await p.locator("[data-qa=cantaro]").textContent()).trim());
  }
  console.log("");
  const ok1 = informe("R1 los cuatro cerrojos", r1, 60);
  const ok2 = informe("R2 las tres mascaras", r2, 4);
  const ok3 = informe("R3 el nombre que se vierte", r3, 2);
  console.log("");
  console.log(ok1 && ok2 && ok3 ? "OK  Ninguna ronda repite el ejercicio de la recarga anterior." : "\u2717  Alguna ronda repite el ejercicio anterior.");
  await b.close(); srv.close();
  process.exit(ok1 && ok2 && ok3 ? 0 : 1);
})();
