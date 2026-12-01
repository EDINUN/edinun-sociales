// ¿Un país ya colocado se puede volver a arrastrar a otra ranura, sin pasar por la
// bandeja? Y si se suelta fuera del tablero, ¿vuelve a la bandeja?
//   node .planning/sonda-r3-recolocar.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8951;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  await p.goto(`http://localhost:${PORT}/juegos/juego-11/index.html`);
  await p.waitForTimeout(1600);
  await p.getByRole("button", { name: "Libro 4", exact: true }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Sonda");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(6200);
  await p.waitForSelector("[data-pais]", { timeout: 10000 });
  const pt = await p.evaluate(() => {
    const el = document.querySelector('[data-pais="bra"]'), q = el.getBoundingClientRect();
    for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) {
      const x = q.left + (q.width * i) / 10, y = q.top + (q.height * j) / 10;
      const h = document.elementFromPoint(x, y);
      if (h && h.getAttribute && h.getAttribute("data-pais") === "bra") return [x, y];
    }
  });
  await p.mouse.click(pt[0], pt[1]); await p.waitForTimeout(200);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(6200);
  await p.waitForSelector("[data-qa^=bandeja-]", { timeout: 10000 });

  const centro = async (sel) => { const bb = await p.locator(sel).first().boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; };
  const arrastra = async (a, z) => { await p.mouse.move(a[0], a[1]); await p.mouse.down(); await p.mouse.move(z[0], z[1], { steps: 12 }); await p.mouse.up(); await p.waitForTimeout(180); };
  for (const id of ["norte", "central", "sur"]) await arrastra(await centro(`[data-qa=bandeja-${id}]`), await centro(`[data-qa=hueco-${id}]`));

  // un país a la ranura de norte
  const chip = (await p.locator("[data-qa^=chip-]").first().getAttribute("data-qa")).replace("chip-", "");
  await arrastra(await centro(`[data-qa=chip-${chip}]`), await centro("[data-qa=ranura-norte]"));
  const donde = async () => await p.evaluate((c) => {
    const g = document.querySelector(`[data-qa=carta-${c}]`);
    if (!g) return "bandeja";
    const t = g.transform.baseVal.consolidate().matrix;
    const r = { 45: "norte", 92: "central", 118: "sur" };
    return r[Math.round(t.e)] || ("x=" + Math.round(t.e));
  }, chip);
  const a1 = await donde();

  // sin pasar por la bandeja: de norte a sur
  await arrastra(await centro(`[data-qa=carta-${chip}]`), await centro("[data-qa=ranura-sur]"));
  const a2 = await donde();

  // y ahora fuera del tablero: debe volver a la bandeja
  const caja = await p.locator("[data-qa=bandeja]").boundingBox();
  await arrastra(await centro(`[data-qa=carta-${chip}]`), [caja.x + caja.width / 2, caja.y + caja.height / 2]);
  const a3 = await donde();

  const casos = [["se coloca en norte", a1, "norte"], ["de norte a sur SIN pasar por la bandeja", a2, "sur"], ["soltada fuera del tablero vuelve a la bandeja", a3, "bandeja"]];
  for (const [et, real, esperado] of casos) {
    const ok = real === esperado;
    if (!ok) fallos.push(`${et}: quedó en "${real}", se esperaba "${esperado}"`);
    console.log(`${ok ? "OK " : "✗  "} ${et.padEnd(46)} → ${real}`);
  }
  await b.close(); srv.close();
  console.log(fallos.length ? "\n✗ " + fallos.join("\n") : "\n✓ Un país colocado se puede recolocar y devolver.");
  process.exit(fallos.length ? 1 : 0);
})();
