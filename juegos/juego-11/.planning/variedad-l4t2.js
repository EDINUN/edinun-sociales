// ¿Se repite el ejercicio al recargar? Libro 4 · Tema 2.
// Recarga N veces el juego en el MISMO navegador (el anti-repetición vive en
// localStorage, así que hay que conservarlo entre recargas) y apunta qué toca en cada
// ronda. Comprueba dos cosas distintas:
//   · cuántos ejercicios DISTINTOS salen en N partidas
//   · que NUNCA se repita el de la recarga inmediatamente anterior
//   node .planning/variedad-l4t2.js [partidas]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), PORT = 8944;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const N = parseInt(process.argv[2] || "10", 10);

function informe(nombre, lista, total) {
  const distintos = new Set(lista).size;
  let seguidas = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) seguidas++;
  const ok = seguidas === 0;
  console.log(nombre.padEnd(26) + distintos + "/" + lista.length + " distintos"
    + (total ? " (de " + total + " posibles)" : "").padEnd(22)
    + " · repeticiones seguidas: " + seguidas + (ok ? "  ✓" : "  ✗ REVISAR"));
  return ok;
}

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  // ⚠ UN SOLO contexto para las N partidas: si se abre uno nuevo cada vez, el
  //   localStorage arranca vacío y el anti-repetición parece funcionar cuando no lo
  //   está haciendo. Es la trampa clásica de este test.
  const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const r1 = [], r2 = [], r3 = [];

  for (let n = 0; n < N; n++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 4')", { timeout: 60000 });
    await p.click("button:has-text('Libro 4')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }

    // R1: qué dos líneas pide
    await p.waitForSelector('[data-qa^="linea-"]');
    const lineas = (await p.$$eval('[data-qa^="linea-"]', (es) => es.map((e) => e.getAttribute("data-qa")).sort())).join("+");
    r1.push(lineas);
    // ⚠ Para ver la R2 y la R3 hay que pasar de ronda, así que se verifica sin jugar.
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(5600);

    await p.waitForSelector("[data-qa=enunciado]");
    r2.push((await p.locator("[data-qa=enunciado]").first().textContent()).trim());

    // Para llegar a la R3 hay que resolver algo en la R2: basta tocar un país.
    const uno = await p.$("[data-pais=bra]");
    if (uno) { const b = await uno.boundingBox(); await p.mouse.click(b.x + b.width / 2, b.y + b.height / 2); }
    await p.waitForTimeout(150);
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(6200);

    await p.waitForSelector("[data-qa^=chip-]");
    const chips = (await p.$$eval("[data-qa^=chip-]", (es) => es.map((e) => e.textContent.trim()).sort())).join(" · ");
    const intruso = await p.$$eval("[data-qa^=bandeja-]", (es) => es.map((e) => e.getAttribute("data-qa")).filter((k) => ["norte", "central", "sur"].indexOf(k.replace("bandeja-", "")) === -1).join(""));
    r3.push(chips + " | " + intruso);
  }

  console.log("\n── " + N + " recargas seguidas, mismo navegador ──");
  const a = informe("R1 las dos líneas", r1, 10);
  const b = informe("R2 el tramo de los Andes", r2, 10);
  const c = informe("R3 países + intrusa", r3, "1521");
  console.log("\nejemplos R2: " + Array.from(new Set(r2)).slice(0, 4).join(" / "));
  console.log("ejemplos R3: " + Array.from(new Set(r3)).slice(0, 3).join("  //  "));
  await br.close(); srv.close();
  process.exit(a && b && c ? 0 : 1);
})();
