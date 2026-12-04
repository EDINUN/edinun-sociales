// ¿Se repite el ejercicio al recargar, en el Libro 9 · Tema 2?
// ⚠ UN SOLO CONTEXTO de navegador para las N recargas: si se abre uno nuevo cada vez,
// el localStorage arranca vacío y el anti-repetición PARECE funcionar sin hacerlo.
//   node .planning/variedad-l9t2.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8958, N = 20;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

function informe(et, lista, posibles) {
  const distintos = new Set(lista).size;
  let seguidas = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) seguidas++;
  const ok = seguidas === 0;
  console.log(`${et.padEnd(26)} ${distintos}/${lista.length} distintos (de ${posibles} posibles)   · repeticiones seguidas: ${seguidas}  ${ok ? "OK" : "✗"}`);
  return ok;
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const r1 = [], r2 = [], r3 = [];
  for (let n = 0; n < N; n++) {
    await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
    await p.waitForSelector("button:has-text('Libro 9')", { timeout: 30000 });
    await p.click("button:has-text('Libro 9')");
    await p.click("button:has-text('Revoluciones independentistas')");
    await p.fill("input.ed-input", "V" + n);
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // R1 — qué tres palancas salen, y en qué orden
    await p.waitForSelector("[data-qa^=palanca-]");
    r1.push((await p.$$eval("[data-qa^=palanca-]", (es) => es.map((e) => e.getAttribute("data-qa")))).join("·"));

    // R2 — qué cuatro hechos salen (ordenados, que el orden de la bandeja es al azar)
    await p.evaluate(() => {
      const b2 = Array.from(document.querySelectorAll("button")).find((x) => (x.textContent || "").indexOf("VERIFICAR") >= 0);
      if (b2) b2.disabled = false;
    });
    // para llegar a la R2 hay que cerrar la R1: se mueven las tres palancas
    for (const el of await p.locator("[data-qa^=palanca-]").all()) {
      const id = (await el.getAttribute("data-qa")).replace("palanca-", "");
      const c = await p.locator("[data-qa=carril-" + id + "]").boundingBox();
      await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2); await p.mouse.down();
      await p.mouse.move(c.x + c.width / 2, c.y + 5, { steps: 6 }); await p.mouse.up();
      await p.waitForTimeout(60);
    }
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(5400);
    await p.waitForSelector("[data-qa^=ficha-]");
    r2.push((await p.$$eval("[data-qa^=ficha-]", (es) => es.map((e) => e.getAttribute("data-qa")).sort())).join("·"));

    // R3 — qué tres bloques acompañan al del dominio español
    for (let i = 0; i < 4; i++) {
      const f = p.locator("[data-qa^=ficha-]").first();
      if (!(await f.count())) break;
      const a = await f.boundingBox(), z = await p.locator("[data-qa=hueco-" + i + "]").boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
      await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 }); await p.mouse.up();
      await p.waitForTimeout(90);
    }
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(9200);
    await p.waitForSelector("[data-qa^=bloque-]");
    r3.push((await p.$$eval("[data-qa^=bloque-]", (es) => es.map((e) => (e.textContent || "").trim()).sort())).join(" · "));
  }
  await b.close(); srv.close();

  console.log("");
  console.log("── " + N + " recargas seguidas, mismo navegador ──");
  const a = informe("R1 las tres palancas", r1, "4 ternas × su orden");
  const c = informe("R2 los cuatro hechos", r2, 15);
  const d = informe("R3 los tres bloques", r3, 10);
  console.log("");
  console.log("ejemplos R2: " + Array.from(new Set(r2)).slice(0, 3).join("  //  "));
  console.log("ejemplos R3: " + Array.from(new Set(r3)).slice(0, 2).join("  //  "));
  process.exit(a && c && d ? 0 : 1);
})();
