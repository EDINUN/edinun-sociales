// Arranque del Libro 10 · Tema 1 (clave l10-t1, Tema 3 del libro): ¿entra, monta la
// ronda y no escupe nada en consola?
//   node .planning/humo-l10t1.js
// ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08: hay que elegir el tema
// antes de ENTRAR o el botón sigue apagado.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8961;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("ERR_FILE_NOT_FOUND") === -1 && m.text().indexOf("404") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
  await p.waitForSelector("text=Libro 10", { timeout: 25000 });
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(300);
  await p.getByRole("button", { name: "Estados nacionales latinoamericanos" }).click();
  await p.waitForTimeout(250);
  await p.fill(".ed-input", "Humo");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(1000);

  const pasos = [];
  pasos.push(["R1 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R1 cerrojos", String(await p.locator("[data-qa^=cerrojo-]").count())]);
  pasos.push(["R1 llaves", String(await p.locator("[data-qa^=llave-]").count())]);
  // ¡VERIFICAR! tiene que estar APAGADO: ninguna llave girada todavía.
  const btn = p.getByRole("button", { name: /VERIFICAR|Gira las cuatro/ }).first();
  pasos.push(["R1 verificar apagado", String(await btn.isDisabled())]);

  // Un toque seco en cada llave: 0 -> -1 (siguió igual).
  for (const el of await p.locator("[data-qa^=llave-]").all()) {
    const c = await el.boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await p.mouse.down(); await p.mouse.up();
    await p.waitForTimeout(90);
  }
  pasos.push(["R1 verificar encendido", String(!(await p.getByRole("button", { name: "¡VERIFICAR!" }).isDisabled()))]);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(3000);
  pasos.push(["R1 fantasmas tras verificar", String(await p.locator("[data-qa^=cerrojo-] svg [stroke-dasharray]").count())]);

  // R2 — las tres fusiones
  await p.waitForTimeout(6000);
  pasos.push(["R2 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R2 raices izquierda", String(await p.locator("[data-qa^=izq-]").count())]);
  pasos.push(["R2 raices derecha", String(await p.locator("[data-qa^=der-]").count())]);
  for (let i = 0; i < 3; i++) {
    const a = p.locator("[data-qa^=izq-]").first();
    if (!(await a.count())) break;
    const ca = await a.boundingBox();
    const d = p.locator("[data-qa^=der-]").first();
    const cd = await d.boundingBox();
    await p.mouse.move(ca.x + ca.width / 2, ca.y + ca.height / 2);
    await p.mouse.down();
    await p.mouse.move(cd.x + cd.width / 2, cd.y + cd.height / 2, { steps: 10 });
    await p.mouse.up();
    await p.waitForTimeout(200);
  }
  pasos.push(["R2 fusiones", String(await p.locator("[data-qa^=fusion-]").count())]);
  // Tocar una fusion la parte en dos otra vez (regla 19).
  const fu = p.locator("[data-qa^=fusion-]").first();
  if (await fu.count()) {
    const cf = await fu.boundingBox();
    await p.mouse.move(cf.x + 20, cf.y + cf.height / 2); await p.mouse.down(); await p.mouse.up();
    await p.waitForTimeout(250);
  }
  pasos.push(["R2 tras tocar, fusiones", String(await p.locator("[data-qa^=fusion-]").count())]);
  // Volver a juntarla y verificar
  {
    const a = p.locator("[data-qa^=izq-]").first();
    if (await a.count()) {
      const ca = await a.boundingBox(), cd = await p.locator("[data-qa^=der-]").first().boundingBox();
      await p.mouse.move(ca.x + ca.width / 2, ca.y + ca.height / 2); await p.mouse.down();
      await p.mouse.move(cd.x + cd.width / 2, cd.y + cd.height / 2, { steps: 10 }); await p.mouse.up();
      await p.waitForTimeout(200);
    }
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(3000);

  // R3 — el cantaro
  await p.waitForTimeout(6000);
  pasos.push(["R3 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R3 cantaro", String(await p.locator("[data-qa=cantaro]").count())]);
  pasos.push(["R3 paises tocables", String(await p.locator("[data-qa^=pais-]").count())]);
  const pide = (await p.locator("[data-qa=cantaro]").textContent()).trim();
  pasos.push(["R3 pide", pide]);
  const dianas = pide.indexOf("anglosajona") >= 0 ? ["pais-USA", "pais-CAN"] : ["pais-MEX", "pais-NIC", "pais-BRA"];
  for (const d of dianas) {
    const c = await p.locator("[data-qa=cantaro]").boundingBox();
    const z = await p.locator("[data-qa=" + d + "]").boundingBox();
    await p.mouse.move(c.x + c.width / 2, c.y + 20); await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 12 }); await p.mouse.up();
    await p.waitForTimeout(220);
  }
  pasos.push(["R3 verificar encendido", String(!(await p.getByRole("button", { name: "¡VERIFICAR!" }).isDisabled()))]);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9000);
  const txt = await p.locator("body").textContent();
  pasos.push(["pantalla final", txt.indexOf("Reporte") >= 0 || txt.indexOf("RESULTADO") >= 0 ? "resultados" : "¿?"]);
  const nota = txt.match(new RegExp("([0-9]+) ?/ ?10"));
  pasos.push(["nota", nota ? nota[0] : "no la encuentro"]);

  for (const [k, v] of pasos) console.log(String(k).padEnd(28) + v);
  console.log(errores.length ? "\n✗ consola:\n" + errores.slice(0, 6).join("\n") : "\n✓ 0 errores de consola");
  await b.close(); srv.close();
  process.exit(errores.length ? 1 : 0);
})();
