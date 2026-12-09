// Arranque del Libro 9 · Tema 2: ¿entra, monta las tres rondas y no escupe nada en
// consola? ⚠ El Libro 9 ya tiene DOS temas, así que al entrar HAY QUE ELEGIR uno:
// con más de un tema `openLibro` no preselecciona y ENTRAR queda apagado.
//   node .planning/humo-l9t2.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8953;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("ERR_FILE_NOT_FOUND") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
  await p.waitForSelector("text=Libro 9", { timeout: 25000 });
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(300);
  await p.getByRole("button", { name: "Revoluciones independentistas", exact: true }).click();
  await p.waitForTimeout(250);
  await p.fill(".ed-input", "Humo");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(1000);

  const pasos = [];
  // R1 — las tres palancas
  pasos.push(["R1 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R1 palancas", String(await p.locator("[data-qa^=palanca-]").count())]);
  // ⚠ ESTA SONDA LLEVABA TIEMPO ROTA (visto el 2026-12-09): movia la palanca
  //   pulsando el cuarto <div> de dentro, que ya no es el tirador, asi que no se
  //   movia nada, ¡VERIFICAR! se quedaba apagado y la sonda moria de timeout en
  //   la R1 sin llegar a mirar las otras dos. Se arrastra por el CARRIL, que es
  //   el gesto que usa el e2e del tema.
  for (const qa of await p.$$eval("[data-qa^=palanca-]", (es) => es.map((e) => e.getAttribute("data-qa")))) {
    const id = qa.replace("palanca-", "");
    const carril = await p.locator("[data-qa=carril-" + id + "]").boundingBox();
    if (!carril) continue;
    const x = carril.x + carril.width / 2;
    await p.mouse.move(x, carril.y + carril.height / 2);
    await p.mouse.down();
    await p.mouse.move(x, carril.y + 5, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(90);
  }
  await p.waitForTimeout(150);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(5200);

  // R2 — la línea de tiempo
  pasos.push(["R2 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R2 huecos", String(await p.locator("[data-qa^=hueco-]").count())]);
  pasos.push(["R2 fichas", String(await p.locator("[data-qa^=ficha-]").count())]);
  pasos.push(["R2 siluetas", String(await p.locator("[data-qa=sostienen]").count())]);
  for (let i = 0; i < 4; i++) {
    const f = p.locator("[data-qa^=ficha-]").first();
    if (!(await f.count())) break;
    const a = await f.boundingBox(), z = await p.locator(`[data-qa=hueco-${i}]`).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 10 }); await p.mouse.up();
    await p.waitForTimeout(140);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9200);

  // R3 — el muro
  pasos.push(["R3 enunciado", (await p.locator("[data-qa=enunciado]").first().textContent()).trim()]);
  pasos.push(["R3 bloques", String(await p.locator("[data-qa^=bloque-]").count())]);
  const bl = await p.locator("[data-qa^=bloque-]").first().boundingBox();
  const su = await p.locator("[data-qa=suelo]").boundingBox();
  await p.mouse.move(bl.x + bl.width / 2, bl.y + bl.height / 2); await p.mouse.down();
  await p.mouse.move(su.x + su.width / 2, su.y + su.height / 2, { steps: 12 }); await p.mouse.up();
  await p.waitForTimeout(200);
  pasos.push(["R3 tras tirar, caídos", String(await p.locator("[data-qa^=caido-]").count())]);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9400);
  pasos.push(["pantalla final", (await p.locator("body").textContent()).indexOf("Reporte") >= 0 || (await p.locator("body").textContent()).indexOf("RESULTADO") >= 0 ? "resultados" : "¿?"]);

  for (const [k, v] of pasos) console.log(String(k).padEnd(26) + v);
  console.log(errores.length ? "\n✗ consola:\n" + errores.slice(0, 6).join("\n") : "\n✓ 0 errores de consola");
  await b.close(); srv.close();
  process.exit(errores.length ? 1 : 0);
})();
