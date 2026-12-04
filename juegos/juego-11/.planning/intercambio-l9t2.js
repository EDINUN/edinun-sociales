const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8964;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });
const centro = async (p, s) => { const b = await p.locator(s).first().boundingBox(); return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; };
const arr = async (p, d, h) => { await p.mouse.move(d[0], d[1]); await p.mouse.down(); for (let i = 1; i <= 10; i++) { await p.mouse.move(d[0] + (h[0] - d[0]) * i / 10, d[1] + (h[1] - d[1]) * i / 10); await p.waitForTimeout(16); } await p.mouse.up(); await p.waitForTimeout(200); };
(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
  await p.waitForSelector("button:has-text('Libro 9')", { timeout: 30000 });
  await p.click("button:has-text('Libro 9')"); await p.click("button:has-text('Revoluciones independentistas')");
  await p.fill("input.ed-input", "T"); await p.click("button:has-text('ENTRAR')"); await p.waitForTimeout(400);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }
  for (const el of await p.locator("[data-qa^=palanca-]").all()) {
    const id = (await el.getAttribute("data-qa")).replace("palanca-", "");
    const c = await p.locator("[data-qa=carril-" + id + "]").boundingBox();
    await arr(p, [c.x + c.width / 2, c.y + c.height / 2], [c.x + c.width / 2, c.y + 5]);
  }
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(5400);
  await p.waitForSelector("[data-qa^=ficha-]");
  const quien = async (i) => (await p.locator("[data-qa=hueco-" + i + "]").textContent()).trim().slice(0, 20);
  // dos fichas, a los huecos 0 y 1
  for (const i of [0, 1]) await arr(p, await centro(p, "[data-qa^=ficha-]"), await centro(p, "[data-qa=hueco-" + i + "]"));
  const a0 = await quien(0), a1 = await quien(1);
  console.log("antes  : 0='" + a0 + "'  1='" + a1 + "'");
  // arrastro la del 0 ENCIMA de la del 1: deben intercambiarse
  await arr(p, await centro(p, "[data-qa=hueco-0]"), await centro(p, "[data-qa=hueco-1]"));
  const d0 = await quien(0), d1 = await quien(1);
  console.log("después: 0='" + d0 + "'  1='" + d1 + "'");
  const ok = d0 === a1 && d1 === a0;
  console.log(ok ? "OK  se intercambiaron" : "✗ NO se intercambiaron");
  await b.close(); srv.close();
  process.exit(ok ? 0 : 1);
})();
