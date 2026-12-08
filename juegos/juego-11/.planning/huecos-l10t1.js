// ¿Cuánto carril está usando cada ronda, y cuánto sobra? Mide la caja que ocupa de
// verdad la mecánica (el contenedor que la ronda pinta dentro del lienzo) contra el
// carril de 470×462 — top 60, bottom 522 en píxeles lógicos.
// Mirar una captura no sirve: el lienzo va escalado y las cuentas salen torcidas.
//   node .planning/huecos-l10t1.js
const { chromium } = require("playwright");
// ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08, así que `openLibro` ya no
// preselecciona: hay que elegir el tema antes de ENTRAR o el botón sigue apagado.
const TEMA_L10T1 = "Estados nacionales latinoamericanos";
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8967;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const centro = async (p, sel) => { const b = await p.locator(sel).first().boundingBox(); return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; };
async function arrastrar(p, d, h) {
  await p.mouse.move(d[0], d[1]); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(d[0] + ((h[0] - d[0]) * i) / 8, d[1] + ((h[1] - d[1]) * i) / 8); await p.waitForTimeout(15); }
  await p.mouse.up(); await p.waitForTimeout(150);
}

// Mide, en píxeles LÓGICOS del lienzo 900×540, la caja de todo lo visible de la ronda.
async function medir(p, etiqueta) {
  return await p.evaluate((et) => {
    const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px" && d.style.height === "540px");
    const sr = stage.getBoundingClientRect();
    const k = sr.width / 900;                       // escala real del lienzo
    const enun = document.querySelector("[data-qa=enunciado]");
    if (!enun) return { et, err: "sin enunciado" };
    const caja = enun.parentElement.getBoundingClientRect();   // el contenedor de la ronda
    const hijos = Array.from(enun.parentElement.children).filter((c) => {
      const b = c.getBoundingClientRect();
      return b.width > 2 && b.height > 2 && getComputedStyle(c).position !== "fixed";
    });
    let t = Infinity, b2 = -Infinity, iz = Infinity, de = -Infinity;
    for (const c of hijos) {
      const b = c.getBoundingClientRect();
      t = Math.min(t, b.top); b2 = Math.max(b2, b.bottom);
      iz = Math.min(iz, b.left); de = Math.max(de, b.right);
    }
    const aLog = (y) => (y - sr.top) / k, aLogX = (x) => (x - sr.left) / k;
    return { et, arriba: Math.round(aLog(t) - 60), abajo: Math.round(522 - aLog(b2)), alto: Math.round((b2 - t) / k),
      ancho: Math.round((de - iz) / k), izq: Math.round(aLogX(iz) - 215), der: Math.round(685 - aLogX(de)) };
  }, etiqueta);
}
const linea = (r) => r.err ? `${r.et.padEnd(22)} ${r.err}`
  : `${r.et.padEnd(22)} alto ${String(r.alto).padStart(3)}/462 (sobra ${String(r.arriba).padStart(3)}+${String(r.abajo).padStart(3)})   ancho ${String(r.ancho).padStart(3)}/470 (sobra ${String(r.izq).padStart(3)}+${String(r.der).padStart(3)})`;

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('" + TEMA_L10T1 + "')");
  await p.waitForTimeout(250);
  await p.fill("input.ed-input", "Medida");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }

  await p.waitForSelector("[data-qa^=cerrojo-]");
  console.log(linea(await medir(p, "R1 cerrojos")));
  for (const el of await p.locator("[data-qa^=llave-]").all()) {
    const c = await el.boundingBox();
    if (!c) continue;
    await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
    await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(70);
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1600);
  console.log(linea(await medir(p, "R1 revelada")));
  await p.waitForTimeout(7600);

  await p.waitForSelector("[data-qa^=der-]");
  console.log(linea(await medir(p, "R2 sin fundir")));
  for (let i = 0; i < 3; i++) {
    const a = p.locator("[data-qa^=izq-]").first();
    if (!(await a.count())) break;
    const d = p.locator("[data-qa^=der-]").first();
    if (!(await d.count())) break;
    await arrastrar(p, await centro(p, "[data-qa^=izq-]"), await centro(p, "[data-qa^=der-]"));
  }
  console.log(linea(await medir(p, "R2 con las tres fusiones")));
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1800);
  console.log(linea(await medir(p, "R2 revelada")));
  await p.waitForTimeout(7600);

  await p.waitForSelector("[data-qa=cantaro]");
  console.log(linea(await medir(p, "R3 sin verter")));
  const pide = (await p.locator("[data-qa=cantaro]").textContent()).trim();
  const dianas = pide.indexOf("anglosajona") >= 0 ? ["pais-USA", "pais-CAN"] : ["pais-MEX", "pais-NIC", "pais-BRA"];
  for (const d of dianas) {
    const c = await p.locator("[data-qa=cantaro]").boundingBox();
    const z = await p.locator("[data-qa=" + d + "]").boundingBox();
    if (!c || !z) continue;
    await arrastrar(p, [c.x + c.width / 2, c.y + 20], [z.x + z.width / 2, z.y + z.height / 2]);
  }
  console.log(linea(await medir(p, "R3 todo vertido")));
  await b.close(); srv.close();
})();
