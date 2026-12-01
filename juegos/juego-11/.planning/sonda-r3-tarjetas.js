// ¿Cada tarjeta se aparca sobre AGUA y lejos de las demás? Una tarjeta encima de
// tierra se lee como "el país está aquí", que es justo lo que hay que evitar.
// Prueba las nueve combinaciones (3 tarjetas × 3 partes) midiendo los cuatro picos y
// el centro de la tarjeta contra las formas reales del mapa, con isPointInFill.
//   node .planning/sonda-r3-tarjetas.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8949;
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
  // R1: ¡VERIFICAR! ya está vivo sin tocar nada
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(6200);
  // R2: hay que marcar al menos un país para que ¡VERIFICAR! se encienda
  await p.waitForSelector("[data-pais]", { timeout: 10000 });
  const unPais = await p.evaluate(() => {
    const el = document.querySelector('[data-pais="bra"]');
    const q = el.getBoundingClientRect();
    for (let i = 1; i < 10; i++) for (let j = 1; j < 10; j++) {
      const x = q.left + (q.width * i) / 10, y = q.top + (q.height * j) / 10;
      const h = document.elementFromPoint(x, y);
      if (h && h.getAttribute && h.getAttribute("data-pais") === "bra") return [x, y];
    }
    return null;
  });
  await p.mouse.click(unPais[0], unPais[1]);
  await p.waitForTimeout(200);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(6200);
  await p.waitForSelector("[data-qa^=bandeja-]", { timeout: 10000 });

  // encajar las tres partes
  const centro = async (sel) => { const bb = await p.locator(sel).first().boundingBox(); return [bb.x + bb.width / 2, bb.y + bb.height / 2]; };
  for (const id of ["norte", "central", "sur"]) {
    const a = await centro(`[data-qa=bandeja-${id}]`), z = await centro(`[data-qa=hueco-${id}]`);
    await p.mouse.move(a[0], a[1]); await p.mouse.down();
    await p.mouse.move(z[0], z[1], { steps: 12 }); await p.mouse.up();
    await p.waitForTimeout(160);
  }
  const fallos = [];
  // las tres tarjetas, una por una, sobre cada una de las tres partes
  for (const parte of ["norte", "central", "sur"]) {
    for (let n = 0; n < 3; n++) {
      const chip = p.locator("[data-qa^=chip-]").first();
      if (!(await chip.count())) break;
      const id = (await chip.getAttribute("data-qa")).replace("chip-", "");
      const a = await centro(`[data-qa=chip-${id}]`);
      const z = await p.evaluate((q) => {
        const g = document.querySelector(`[data-qa=parte-${q}]`);
        const r = g.getBoundingClientRect();
        for (let i = 1; i < 16; i++) for (let j = 1; j < 16; j++) {
          const x = r.left + (r.width * i) / 16, y = r.top + (r.height * j) / 16;
          const h = document.elementFromPoint(x, y);
          const gg = h && h.closest ? h.closest("[data-qa^=parte-]") : null;
          if (gg && gg.getAttribute("data-qa") === "parte-" + q) return [x, y];
        }
        return null;
      }, parte);
      if (!z) { fallos.push(`no se encontró un punto dentro de ${parte}`); break; }
      await p.mouse.move(a[0], a[1]); await p.mouse.down();
      await p.mouse.move(z[0], z[1], { steps: 12 }); await p.mouse.up();
      await p.waitForTimeout(170);
      const r = await p.evaluate((cid) => {
        const g = document.querySelector(`[data-qa=carta-${cid}]`);
        if (!g) return { err: "la tarjeta no se posó" };
        const svg = g.ownerSVGElement;
        const rect = g.querySelector("rect");
        const bb = rect.getBBox();
        const m = g.transform.baseVal.consolidate().matrix;
        const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height], [bb.x + bb.width / 2, bb.y + bb.height / 2]];
        const tierra = Array.from(svg.querySelectorAll("path")).filter((q) => {
          const f2 = q.getAttribute("fill") || "";
          return f2 && f2 !== "none" && f2.indexOf("0.001") === -1;
        });
        const sobreTierra = [];
        for (const [px, py] of pts) {
          const pt = svg.createSVGPoint(); pt.x = m.a * px + m.c * py + m.e; pt.y = m.b * px + m.d * py + m.f;
          for (const q of tierra) if (q.isPointInFill(pt)) { sobreTierra.push(q.getAttribute("data-qa") || "fondo"); break; }
        }
        // ¿pisa otra tarjeta?
        const mia = g.getBoundingClientRect();
        const otras = Array.from(document.querySelectorAll("[data-qa^=carta-]")).filter((o) => o !== g)
          .filter((o) => { const c2 = o.getBoundingClientRect(); return Math.min(mia.right, c2.right) - Math.max(mia.left, c2.left) > 1 && Math.min(mia.bottom, c2.bottom) - Math.max(mia.top, c2.top) > 1; })
          .map((o) => o.getAttribute("data-qa"));
        // ¿se sale del tablero? (la de abajo del todo va justa)
        const tab = svg.getBoundingClientRect();
        const fuera = mia.left < tab.left - 1 || mia.right > tab.right + 1 || mia.top < tab.top - 1 || mia.bottom > tab.bottom + 1;
        return { sobreTierra, otras, fuera };
      }, id);
      const et = `${id.padEnd(9)} en ${parte.padEnd(8)}`;
      if (r.err) { fallos.push(et + " " + r.err); console.log(et + "  ✗ " + r.err); continue; }
      const mal = [];
      if (r.sobreTierra.length) mal.push(`${r.sobreTierra.length}/5 picos sobre tierra`);
      if (r.otras.length) mal.push("pisa " + r.otras.join(", "));
      if (r.fuera) mal.push("se sale del tablero");
      if (mal.length) { fallos.push(et + " ✗ " + mal.join(" · ")); console.log(et + "  ✗ " + mal.join(" · ")); }
      else console.log(et + "  OK (sobre agua, sin pisar otra)");
    }
    // devolver las tarjetas a la bandeja para la siguiente parte
    // siempre la primera: al quitar una, las demás se recolocan
    for (let g = 0; g < 6 && (await p.locator("[data-qa^=carta-]").count()); g++) {
      const bb = await p.locator("[data-qa^=carta-]").first().boundingBox();
      if (!bb) break;
      await p.mouse.click(bb.x + bb.width / 2, bb.y + bb.height / 2);
      await p.waitForTimeout(140);
    }
  }
  // Las tres placas con el nombre de la parte: también sobre agua, sin pisarse entre
  // ellas ni pisar una tarjeta.
  const placas = await p.evaluate(() => {
    const svg = document.querySelector("[data-qa^=ranura-]").ownerSVGElement;
    const tierra = Array.from(svg.querySelectorAll("path")).filter((q) => {
      const f2 = q.getAttribute("fill") || "";
      return f2 && f2 !== "none" && f2.indexOf("0.001") === -1 && f2.indexOf("url(") === -1;
    });
    const out = [];
    for (const g of document.querySelectorAll("[data-qa^=ranura-]")) {
      const r = g.querySelector("rect"), bb = r.getBBox();
      const m = g.transform.baseVal.numberOfItems ? g.transform.baseVal.consolidate().matrix : null;
      const pts = [[bb.x, bb.y], [bb.x + bb.width, bb.y], [bb.x, bb.y + bb.height], [bb.x + bb.width, bb.y + bb.height], [bb.x + bb.width / 2, bb.y + bb.height / 2]];
      let sobre = 0;
      for (const [px, py] of pts) {
        const pt = svg.createSVGPoint();
        pt.x = m ? m.a * px + m.c * py + m.e : px;
        pt.y = m ? m.b * px + m.d * py + m.f : py;
        for (const q of tierra) if (q.isPointInFill(pt)) { sobre++; break; }
      }
      const caja = g.getBoundingClientRect();
      const choca = Array.from(document.querySelectorAll("[data-qa^=ranura-], [data-qa^=carta-]")).filter((o) => o !== g)
        .filter((o) => { const c2 = o.getBoundingClientRect(); return Math.min(caja.right, c2.right) - Math.max(caja.left, c2.left) > 1 && Math.min(caja.bottom, c2.bottom) - Math.max(caja.top, c2.top) > 1; })
        .map((o) => o.getAttribute("data-qa"));
      out.push({ id: g.getAttribute("data-qa"), sobre, choca, texto: (g.textContent || "").trim() });
    }
    return out;
  });
  for (const pl of placas) {
    const mal = [];
    if (pl.sobre) mal.push(`${pl.sobre}/5 picos sobre tierra`);
    if (pl.choca.length) mal.push("pisa " + pl.choca.join(", "));
    const et = `${pl.id.padEnd(15)} "${pl.texto}"`;
    if (mal.length) { fallos.push(et + " ✗ " + mal.join(" · ")); console.log(et + "  ✗ " + mal.join(" · ")); }
    else console.log(et + "  OK (sobre agua, sin pisar nada)");
  }

  await b.close(); srv.close();
  console.log(fallos.length ? "\n✗ FALLOS:\n" + fallos.join("\n") : "\n✓ Las nueve combinaciones se aparcan sobre agua y sin pisarse.");
  process.exit(fallos.length ? 1 : 0);
})();
