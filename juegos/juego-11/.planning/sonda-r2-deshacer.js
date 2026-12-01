// ¿Tocar un país ya marcado lo deshace? Marca tres, vuelve a tocar el segundo y
// comprueba que quedan uno (el segundo y el tercero se van).
//   node .planning/sonda-r2-deshacer.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8948;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
  await p.waitForTimeout(1600);
  await p.getByRole("button", { name: "Libro 4", exact: true }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Sonda");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
  // saltar la R1 sin tocarla
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(5200);
  await p.waitForSelector("[data-pais]", { timeout: 10000 });

  // un punto que caiga DENTRO de la forma de cada país
  async function punto(id) {
    return await p.evaluate((pais) => {
      const el = document.querySelector(`[data-pais="${pais}"]`);
      const b = el.getBoundingClientRect();
      for (let i = 1; i < 12; i++) for (let j = 1; j < 12; j++) {
        const x = b.left + (b.width * i) / 12, y = b.top + (b.height * j) / 12;
        const h = document.elementFromPoint(x, y);
        if (h && h.getAttribute && h.getAttribute("data-pais") === pais) return [x, y];
      }
      return null;
    }, id);
  }
  const marcados = () => p.$$eval("[data-pais]", (ns) => ns.filter((n) => n.getAttribute("fill") === "#e8a33d").length);

  const tres = ["col", "per", "bol"];
  for (const id of tres) { const c = await punto(id); await p.mouse.click(c[0], c[1]); await p.waitForTimeout(140); }
  const antes = await marcados();
  const c = await punto("per");                       // vuelvo a tocar el SEGUNDO
  await p.mouse.click(c[0], c[1]); await p.waitForTimeout(220);
  const despues = await marcados();

  const ok = antes === 3 && despues === 1;
  console.log(`marcados tras marcar 3: ${antes}  ·  tras volver a tocar el 2º: ${despues}  ${ok ? "OK" : "✗ (se esperaba 3 y luego 1)"}`);
  await b.close(); srv.close();
  process.exit(ok ? 0 : 1);
})();
