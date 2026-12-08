// ¿Se repite el ejercicio al recargar? Libro 9 · Tema 1.
// Recarga N veces el juego en el MISMO navegador (el anti-repetición vive en
// localStorage, así que hay que conservarlo entre recargas) y apunta qué toca en
// cada ronda. Comprueba dos cosas distintas:
//   · cuántos ejercicios DISTINTOS salen en N partidas
//   · que NUNCA se repita el de la recarga inmediatamente anterior
//   node .planning/variedad-l9t1.js [partidas]
//
// ⚠ UN SOLO contexto de navegador para las N recargas. Si se abre uno nuevo cada
//   vez, el localStorage arranca vacío y el anti-repetición PARECE funcionar
//   cuando no lo está haciendo. Es la trampa clásica de este test.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), PORT = 8952;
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
  const r1 = [], r2 = [];

  for (let i = 0; i < N; i++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 9')", { timeout: 60000 });
    await p.click("button:has-text('Libro 9')");
    await p.waitForTimeout(300);
    await p.click("button:has-text('Proyectos de integración')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(450);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // R1: qué hito pide el enunciado.
    await p.waitForSelector("[data-qa=enunciado]");
    r1.push(((await p.locator("[data-qa=enunciado]").textContent()) || "").trim());

    // Para ver la R2 hay que pasar de ronda.
    const sello = await p.locator("[data-qa=sello]").boundingBox();
    const doc = await p.locator("[data-qa=doc]").first().boundingBox();
    await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
    await p.mouse.down();
    await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(250);
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(9000);

    // R2: qué sigla toca.
    await p.waitForSelector("[data-qa=sigla]");
    r2.push(((await p.locator("[data-qa=sigla]").textContent()) || "").trim());
  }

  console.log("── " + N + " recargas seguidas, mismo navegador ──");
  const a = informe("R1 el hito del enunciado", r1, 3);
  const b = informe("R2 la sigla", r2, 3);
  // ⚠ La R3 NO entra: el ejercicio del cuaderno es siempre el mismo (los cuatro
  //   territorios de la República de Colombia). Lo único que cambia entre
  //   partidas es el orden del pergamino. Está avisado en el design-doc.
  console.log("\nR3: ejercicio fijo por diseño (los cuatro territorios no cambian).");
  await br.close(); srv.close();
  if (!(a && b)) process.exit(1);
})();
