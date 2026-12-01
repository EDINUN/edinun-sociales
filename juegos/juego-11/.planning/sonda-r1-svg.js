// El medidor general (espacios-l4t2.js) SE SALTA todo lo que vive dentro de un <svg>,
// y en la R1 ahí viven el rótulo de Greenwich y las pastillas de las cinco líneas.
// Sin esta pasada, decir "nada superpuesto" en la R1 sería falso: así se coló la
// pastilla del Círculo polar ártico encima de "Meridiano de Greenwich".
// Mide la pastilla de cada línea en TRES alturas (arriba del todo, su sitio correcto,
// abajo del todo) contra el rótulo de Greenwich, los botones y el nombre de la guía.
//   node .planning/sonda-r1-svg.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8947;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const solapa = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) > 1 && Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)) > 1;

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const fallos = [];
  for (const [w, h] of [[900, 560], [1280, 800], [1920, 1080]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
    await p.waitForTimeout(1600);
    await p.getByRole("button", { name: "Libro 4", exact: true }).click();
    await p.waitForTimeout(300);
    await p.fill(".ed-input", "Sonda");
    await p.getByRole("button", { name: /ENTRAR/ }).click();
    await p.waitForTimeout(400);
    await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
    await p.waitForSelector('[data-qa^="linea-"]', { timeout: 10000 });
    await p.waitForTimeout(600);
    await p.evaluate(() => document.fonts.ready);

    const lineas = await p.$$eval('[data-qa^="linea-"]', (g) => g.map((x) => x.getAttribute("data-qa")));
    const caja = await p.locator("svg").filter({ has: p.locator("[data-qa^=linea-]") }).first().boundingBox();

    for (const id of lineas) {
      for (const [donde, frac] of [["arriba", 0.03], ["en su sitio", null], ["abajo", 0.97]]) {
        if (frac !== null) {
          const y = caja.y + caja.height * frac;
          const el = await p.$(`[data-qa="${id}"]`);
          const bb = await el.boundingBox();
          await p.mouse.move(caja.x + caja.width / 2, bb.y + bb.height / 2);
          await p.mouse.down(); await p.mouse.move(caja.x + caja.width / 2, y, { steps: 6 }); await p.mouse.up();
        }
        const r = await p.evaluate((lid) => {
          const q = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().toJSON() : null; };
          const g = document.querySelector(`[data-qa="${lid}"]`);
          const past = g ? g.querySelector("rect[rx]") : null;
          const textos = Array.from(document.querySelectorAll("svg text")).filter((t) => (t.textContent || "").indexOf("Greenwich") >= 0);
          const botones = Array.from(document.querySelectorAll("button")).map((x) => ({ t: (x.textContent || "").trim(), c: x.getBoundingClientRect().toJSON() }));
          const nombres = Array.from(document.querySelectorAll("div")).filter((d) => d.children.length === 0 && (d.textContent || "").trim() === "Sisa").map((x) => x.getBoundingClientRect().toJSON());
          return {
            pastilla: past ? past.getBoundingClientRect().toJSON() : null,
            greenwich: textos.length ? textos[0].getBoundingClientRect().toJSON() : null,
            botones, nombres,
          };
        }, id);
        if (!r.pastilla) { fallos.push(`${w}x${h} ${id} ${donde}: no se encontró la pastilla`); continue; }
        const choques = [];
        if (r.greenwich && solapa(r.pastilla, r.greenwich)) choques.push("Meridiano de Greenwich");
        for (const bt of r.botones) if (solapa(r.pastilla, bt.c)) choques.push("botón " + bt.t);
        for (const nm of r.nombres) if (solapa(r.pastilla, nm)) choques.push("nombre de la guía");
        const linea = `${w}x${h} ${id.padEnd(12)} ${donde.padEnd(12)}`;
        if (choques.length) { fallos.push(linea + " ✗ pisa: " + choques.join(", ")); console.log(linea + "  ✗ " + choques.join(", ")); }
        else console.log(linea + "  OK");
      }
    }
    await p.close();
  }
  await b.close(); srv.close();
  console.log(fallos.length ? "\n✗ FALLOS:\n" + fallos.join("\n") : "\n✓ Ninguna pastilla pisa el rótulo de Greenwich, los botones ni el nombre de la guía.");
  process.exit(fallos.length ? 1 : 0);
})();
