// ¿Se puede armar la línea de tiempo de la R3 en el orden que uno quiera?
// La autora lo pidió expresamente (2026-11-30): *"si yo quiero empezar colocando la
// opción 2, debe dejarme luego continuar por la 1"*. Se llena el 2.º, luego el 3.º, luego
// el 1.º, y se comprueba que cada ficha quedó donde se soltó.
//
// ⚠ Nació del fallo del destino: el hueco se elegía con el ÚLTIMO rectángulo que tocaba
// la ficha y siempre ganaba el de abajo, así que soltar en el 1.º metía la ficha en el
// 2.º. Esta prueba lo habría cazado.
//
// Uso: node .planning/orden-libre-l7t4.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8947;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  let mal = 0;
  const ok = (c, t) => { console.log((c ? "OK  " : "X   ") + t); if (!c) mal++; };

  await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Ecuador a fines del siglo XX')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(600); }
  // saltar las dos primeras rondas
  await p.waitForSelector('[data-qa="pedido"]');
  const c = await p.evaluate(() => { const e = document.querySelectorAll('[data-pais="ecu"]'); const r = e[e.length - 1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up();
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);
  await p.waitForSelector('[data-qa="tubo"]');
  const t0 = await p.$$('[data-qa="tubo"]'); await t0[0].click();
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);

  await p.waitForSelector('[data-qa="hueco"]');
  // Se llenan en el orden 2 → 3 → 1, a propósito.
  for (const k of [1, 2, 0]) {
    const sueltas = await p.$$('[data-qa="pieza"]');
    const texto = (await sueltas[0].textContent()).trim();
    const src = await sueltas[0].boundingBox();
    const hr = await (await p.$$('[data-qa="hueco"]'))[k].boundingBox();
    await p.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
    await p.mouse.down();
    await p.mouse.move(hr.x + hr.width / 2, hr.y + hr.height / 2, { steps: 12 });
    await p.mouse.up();
    await p.waitForTimeout(260);
    const dentro = (await p.$$eval('[data-qa="hueco"]', (hs) => hs.map((h) => (h.textContent || "").trim())))[k];
    ok(dentro.indexOf(texto.slice(0, 25)) >= 0, "el escalón " + (k + 1) + " se queda con la ficha que se soltó en él");
  }
  const vacios = await p.$$eval('[data-qa="hueco"]', (hs) => hs.filter((h) => (h.textContent || "").indexOf("trae aquí") >= 0).length);
  ok(vacios === 0, "los tres escalones quedaron llenos");
  const btn = await p.$("button:has-text('¡VERIFICAR!')");
  ok(btn !== null && !(await btn.isDisabled()), "¡VERIFICAR! queda disponible");

  console.log("\n" + (mal ? "X La línea de tiempo NO se puede armar en cualquier orden." : "OK Se arma en el orden que uno quiera."));
  await br.close(); srv.close();
  process.exit(mal ? 1 : 0);
})();
