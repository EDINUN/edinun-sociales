// espacios-l10t2.js — Libro 10 · Tema 2. Dos medidas sobre el DOM REAL, en
// nueve estados y tres viewports:
//   1. ¿Cuánto del carril 470×462 usa la ronda, y cuánto aire sobra arriba y
//      abajo? (un tablero medio vacío la autora ya lo ha rechazado dos veces)
//   2. ¿Hay algo superpuesto? Se comparan todas las parejas de hojas de texto
//      visibles. Se ignoran los glifos decorativos de menos de 4 caracteres.
//   node .planning/espacios-l10t2.js
//
// ⚠ Mirar una captura no sirve: el lienzo va escalado y page.screenshot falla
//   en esta maquina. Todo en pixeles LOGICOS del lienzo 900x540.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8971;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const VIEWPORTS = [[1280, 800], [1024, 768], [1600, 900]];
const AIRE_MAX = 70;   // px logicos de sobra arriba o abajo antes de cantar

async function medir(p, et) {
  return await p.evaluate((et) => {
    const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px" && d.style.height === "540px");
    if (!stage) return { et, err: "sin lienzo" };
    const sr = stage.getBoundingClientRect(), k = sr.width / 900;
    const enun = document.querySelector("[data-qa=enunciado]");
    if (!enun) return { et, err: "sin enunciado" };
    const cont = enun.parentElement;
    const hijos = Array.from(cont.children).filter((c) => {
      const b = c.getBoundingClientRect();
      return b.width > 2 && b.height > 2 && getComputedStyle(c).position !== "fixed";
    });
    let t = Infinity, b2 = -Infinity, iz = Infinity, de = -Infinity;
    for (const c of hijos) { const b = c.getBoundingClientRect(); t = Math.min(t, b.top); b2 = Math.max(b2, b.bottom); iz = Math.min(iz, b.left); de = Math.max(de, b.right); }
    const L = (y) => (y - sr.top) / k, LX = (x) => (x - sr.left) / k;

    // ── Solapes entre hojas de texto visibles de la ronda ──
    const hojas = Array.from(cont.querySelectorAll("*")).filter((e) => {
      if (e.children.length) return false;
      const txt = (e.textContent || "").trim();
      if (txt.length < 4) return false;                 // glifos decorativos
      const b = e.getBoundingClientRect();
      if (b.width < 3 || b.height < 3) return false;
      const cs = getComputedStyle(e);
      return cs.visibility !== "hidden" && cs.display !== "none" && Number(cs.opacity) > 0.05;
    });
    const choques = [];
    for (let i = 0; i < hojas.length; i++) for (let j = i + 1; j < hojas.length; j++) {
      const a = hojas[i], c = hojas[j];
      if (a.contains(c) || c.contains(a)) continue;
      const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect();
      const w = Math.min(ra.right, rc.right) - Math.max(ra.left, rc.left);
      const h = Math.min(ra.bottom, rc.bottom) - Math.max(ra.top, rc.top);
      if (w > 2 && h > 2) choques.push(((a.textContent || "").trim().slice(0, 26)) + " ✖ " + ((c.textContent || "").trim().slice(0, 26)));
    }
    return {
      et, arriba: Math.round(L(t) - 60), abajo: Math.round(522 - L(b2)),
      alto: Math.round((b2 - t) / k), ancho: Math.round((de - iz) / k),
      izq: Math.round(LX(iz) - 215), der: Math.round(685 - LX(de)),
      fuera: Math.round(L(t)) < 59 || Math.round(L(b2)) > 523 || Math.round(LX(iz)) < 214 || Math.round(LX(de)) > 686,
      choques,
    };
  }, et);
}

async function entrar(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('Fronteras en América Latina')");
  await p.waitForTimeout(250);
  await p.fill("input.ed-input", "Medida");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }
}
async function arrastrar(p, o, d) {
  const a = await o.boundingBox().catch(() => null), z = await d.boundingBox().catch(() => null);
  if (!a || !z) { console.log("        · aviso: no pude agarrar (origen " + (a ? "ok" : "NULO") + ", destino " + (z ? "ok" : "NULO") + ")"); return; }
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2); await p.mouse.down();
  await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(90);
}
async function verificar(p) { await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(1500); }

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  let fallos = 0;
  for (const [w, h] of VIEWPORTS) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    console.log("── viewport " + w + "×" + h + " ──");
    await entrar(p);
    const estados = [];

    estados.push(await medir(p, "R1 vacía"));
    for (let k = 0; k < 4; k++) await arrastrar(p, p.locator("[data-qa=bloque]").first(), p.locator("[data-qa=hueco]").nth(2 + k));
    for (let k = 0; k < 2; k++) await arrastrar(p, p.locator("[data-qa=bloque]").first(), p.locator("[data-qa=hueco]").nth(k));
    estados.push(await medir(p, "R1 llena"));
    await verificar(p); estados.push(await medir(p, "R1 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R2 vacía"));
    // Un territorio entregado conserva su data-qa, asi que hay que pedir los que
    // SIGUEN en el mapa: si no, se arrastra tres veces el mismo hueco.
    for (let k = 0; k < 3; k++) await arrastrar(p, p.locator("[data-qa=pieza][data-entregado='0']").first(), p.locator("[data-qa=panel]"));
    estados.push(await medir(p, "R2 entregando"));
    await verificar(p); estados.push(await medir(p, "R2 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R3 vacía"));
    for (let i = 0; i < 3; i++) await arrastrar(p, p.locator("[data-qa=borne][data-lado=i][data-k='" + i + "']"), p.locator("[data-qa=borne][data-lado=d][data-k='" + i + "']"));
    estados.push(await medir(p, "R3 con cables"));
    await verificar(p); estados.push(await medir(p, "R3 verificada"));

    for (const r of estados) {
      if (r.err) { console.log("  ✗ " + r.et + ": " + r.err); fallos++; continue; }
      const malAire = r.arriba > AIRE_MAX || r.abajo > AIRE_MAX;
      const marcas = (r.fuera ? " ✗ SE SALE DEL CARRIL" : "") + (malAire ? " ✗ DEMASIADO AIRE" : "") + (r.choques.length ? " ✗ " + r.choques.length + " SOLAPE(S)" : "");
      if (r.fuera || malAire || r.choques.length) fallos++;
      console.log("  " + (marcas ? "✗" : "✓") + " " + r.et.padEnd(16) +
        "alto " + String(r.alto).padStart(3) + "/462 (sobra " + String(r.arriba).padStart(3) + "+" + String(r.abajo).padStart(3) + ")  " +
        "ancho " + String(r.ancho).padStart(3) + "/470 (sobra " + String(r.izq).padStart(3) + "+" + String(r.der).padStart(3) + ")" + marcas);
      r.choques.forEach((c) => console.log("        · " + c));
    }
    await p.close();
  }
  await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  espacios del Libro 10 · Tema 2");
  process.exit(fallos ? 1 : 0);
})();
