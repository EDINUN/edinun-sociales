// ¿Se repite el ejercicio al recargar? Libro 8 · Tema 4.
// Recarga N veces el juego en el MISMO navegador (el anti-repetición vive en
// localStorage, así que hay que conservarlo entre recargas) y apunta qué toca en
// cada ronda. Comprueba dos cosas distintas:
//   · cuántos ejercicios DISTINTOS salen en N partidas
//   · que NUNCA se repita el de la recarga inmediatamente anterior
//   node .planning/variedad-l8t4.js [partidas]
//
// ⚠ UN SOLO contexto de navegador para las N recargas. Si se abre uno nuevo cada
//   vez, el localStorage arranca vacío y el anti-repetición PARECE funcionar
//   cuando no lo está haciendo. Es la trampa clásica de este test.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), PORT = 8946;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const N = parseInt(process.argv[2] || "10", 10);

function informe(nombre, lista, total) {
  const distintos = new Set(lista).size;
  let seguidas = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) seguidas++;
  const ok = seguidas === 0;
  console.log(nombre.padEnd(28) + distintos + "/" + lista.length + " distintos"
    + (total ? " (de " + total + " posibles)" : "").padEnd(22)
    + " · repeticiones seguidas: " + seguidas + (ok ? "  ✓" : "  ✗ REVISAR"));
  return ok;
}

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const r1 = [], r2 = [], r3 = [];
  let chocan = 0;

  for (let n = 0; n < N; n++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 8')", { timeout: 60000 });
    await p.click("button:has-text('Libro 8')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }

    // R1: qué seis rótulos pide.
    await p.waitForSelector("[data-qa=chincheta]");
    const claves = await p.$$eval("[data-qa=chincheta]", (es) => es.map((e) => e.getAttribute("data-k")).sort());
    r1.push(claves.join("+"));
    // ⚠ Las parejas que chocan nunca deben salir juntas: se comprueba aquí, en
    //   el reparto real, no solo en el generador.
    const chocanAqui = await p.evaluate((ks) =>
      J11_L8_CHOCAN.some(([a, b]) => ks.indexOf(a) >= 0 && ks.indexOf(b) >= 0), claves);
    if (chocanAqui) chocan++;

    // ⚠ Para ver la R2 y la R3 hay que pasar de ronda. La R1 no deja verificar
    //   sin colocar, así que se coloca a lo bruto y se verifica.
    for (let i = 0; i < 6; i++) {
      const rot = p.locator("[data-qa=rotulo]").first();
      if (!(await rot.count())) break;
      const cb = await rot.boundingBox();
      const gb = await p.locator("[data-qa=chincheta]").nth(i).boundingBox();
      await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
      await p.mouse.down();
      await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2, { steps: 5 });
      await p.mouse.up();
      await p.waitForTimeout(50);
    }
    await p.waitForTimeout(250);
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(9000);

    // R2: qué tres duelos pide.
    await p.waitForSelector("[data-qa=balanza]");
    const duelos = (await p.$$eval("[data-qa=balanza]", (es) =>
      es.map((e) => e.firstElementChild.textContent.trim()).sort())).join(" · ");
    r2.push(duelos);
    const fichas = p.locator("[data-qa=ficha]");
    for (let i = 0; i < 3; i++) await fichas.nth(i * 2).click();
    await p.waitForTimeout(250);
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(9000);

    // R3: qué tres pistas (qué tres países) toca buscar.
    await p.waitForSelector("[data-qa=pista]");
    const paises = (await p.$$eval("[data-qa=pista]", (es) =>
      es.map((e) => e.textContent.replace(/\s+/g, " ").trim()).sort())).join(" · ");
    r3.push(paises);
  }

  console.log("\n── " + N + " recargas seguidas, mismo navegador ──");
  const a = informe("R1 los seis rótulos", r1, "");
  const b = informe("R2 los tres duelos", r2, 120);
  const c = informe("R3 las tres pistas", r3, 120);
  if (chocan) console.log("\n✗ " + chocan + " partida(s) sacaron juntas dos chinchetas que chocan");
  else console.log("\n✓ ninguna partida sacó juntas dos chinchetas que chocan");
  await br.close(); srv.close();
  process.exit(a && b && c && !chocan ? 0 : 1);
})();
