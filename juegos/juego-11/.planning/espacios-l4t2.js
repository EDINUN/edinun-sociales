// ¿Hay algo superpuesto, cortado o fuera del lienzo en el Libro 4 · Tema 2?
// Mide el lienzo 900×540 completo en tres viewports y en los PEORES estados de cada
// ronda, no solo al entrar:
//   R1 sin mover · R1 con las dos líneas juntas en el centro · R1 revelada
//   R2 sin trazar · R2 con la ruta entera · R2 revelada
//   R3 vacía · R3 armada con las tres tarjetas · R3 revelada
// El medidor es copia literal del de juego-12 (`espacios-l7t5.js`).
//   node .planning/espacios-l4t2.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8943;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });
const VIEWPORTS = [[900, 560], [1280, 800], [1920, 1080]];

async function medir(p, etiqueta, fallos) {
  // ⚠ Las TIPOGRAFIAS primero: si se mide antes de que carguen, el texto va en la
  //   fuente de respaldo y su caja sale con otro tamanio -> solapes fantasma que no se
  //   reproducen (paso el 2026-11-30 con el rotulo GUAYAQUIL del Tema 1).
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px" && d.style.height === "540px");
    if (!stage) return { err: "no se encontró el lienzo 900x540" };
    const sr = stage.getBoundingClientRect();
    const hojaTexto = (e) => e.children.length === 0 && (e.textContent || "").trim().length > 0;
    const invisible = (e) => {
      for (let n = e; n && n !== document.body; n = n.parentElement) {
        const s = getComputedStyle(n);
        if (s.visibility === "hidden" || s.display === "none" || parseFloat(s.opacity) < 0.05) return true;
      }
      return false;
    };
    const enLaMano = (e) => {
      for (let n = e; n && n !== document.body; n = n.parentElement) {
        if (parseInt(getComputedStyle(n).zIndex || "0", 10) >= 50) return true;
      }
      return false;
    };
    let cand = Array.from(stage.querySelectorAll("*")).filter((e) => {
      if (e.tagName === "IMG" || e.closest("svg")) return false;
      if (invisible(e) || enLaMano(e)) return false;
      const b = e.getBoundingClientRect();
      if (b.width <= 2 || b.height <= 2) return false;
      if (e.tagName === "BUTTON") {
        const s2 = getComputedStyle(e);
        const pintado = (s2.backgroundColor && s2.backgroundColor !== "rgba(0, 0, 0, 0)") || parseFloat(s2.borderTopWidth) > 0;
        if (!(e.textContent || "").trim() && !pintado) return false;
        return true;
      }
      return hojaTexto(e);
    });
    cand = cand.filter((e) => !cand.some((o) => o !== e && e.contains(o)));
    const recorte = (e) => { let n = e.parentElement; while (n && n !== document.body) { if (getComputedStyle(n).overflow === "hidden") return n.getBoundingClientRect(); n = n.parentElement; } return null; };
    const cajas = cand.map((e) => {
      const b = e.getBoundingClientRect(), c = recorte(e);
      const x = c ? Math.max(b.left, c.left) : b.left, rr = c ? Math.min(b.right, c.right) : b.right;
      const y = c ? Math.max(b.top, c.top) : b.top, bo = c ? Math.min(b.bottom, c.bottom) : b.bottom;
      const enLinea = getComputedStyle(e).display.indexOf("inline") >= 0;
      return { t: (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 24) || "<" + e.tagName.toLowerCase() + ">", x, y, r: rr, b: bo, padre: e.parentElement, enLinea, vis: rr - x > 2 && bo - y > 2, cut: e.scrollWidth > e.clientWidth + 1 };
    }).filter((c) => c.vis);
    const fuera = cajas.filter((c) => c.x < sr.left - 1 || c.r > sr.right + 1 || c.y < sr.top - 1 || c.b > sr.bottom + 1);
    const cortados = cajas.filter((c) => c.cut);
    const solapes = [];
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x), oy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
      if (a.enLinea && b.enLinea && a.padre === b.padre) continue;
      if (ox > 2 && oy > 2) solapes.push(a.t + " <-> " + b.t + " (" + Math.round(ox) + "x" + Math.round(oy) + ")");
    }
    return { n: cajas.length, fuera: fuera.map((c) => c.t), cortados: cortados.map((c) => c.t), solapes: solapes.slice(0, 5) };
  });
  if (r.err) { fallos.push(etiqueta + " -> " + r.err); return etiqueta + ": " + r.err; }
  const mal = r.fuera.length || r.cortados.length || r.solapes.length;
  if (mal) fallos.push(etiqueta + " -> fuera:[" + r.fuera + "] cortados:[" + r.cortados + "] solapes:[" + r.solapes + "]");
  return etiqueta.padEnd(42) + r.n + " elementos  " + (mal ? "✗" : "OK");
}

const ANDES = ["Venezuela", "Colombia", "Ecuador", "Perú", "Bolivia", "Chile", "Argentina"];
const COD = { Venezuela: "ven", Colombia: "col", Ecuador: "ecu", "Perú": "per", Bolivia: "bol", Chile: "chl", Argentina: "arg" };

async function puntoEncima(p, qa) {
  const b = await p.locator(`[data-qa=${qa}]`).boundingBox();
  if (!b) return null;
  return await p.evaluate(({ b, qa }) => {
    for (let fy = 0.5; fy > 0; fy -= 0.08) {
      for (const f of [0.5, 0.4, 0.6, 0.3, 0.7]) {
        const x = b.x + b.width * f, y = b.y + b.height * fy;
        const el = document.elementFromPoint(x, y);
        const g = el && el.closest ? el.closest("[data-qa^=parte-]") : null;
        if (g && g.getAttribute("data-qa") === qa) return [x, y];
      }
    }
    return [b.x + b.width / 2, b.y + b.height / 2];
  }, { b, qa });
}
async function arrastrar(p, d, h) {
  await p.mouse.move(d[0], d[1]); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(d[0] + ((h[0] - d[0]) * i) / 8, d[1] + ((h[1] - d[1]) * i) / 8); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(140);
}

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const fallos = [];
  for (const [w, h] of VIEWPORTS) {
    const et = w + "x" + h + " ";
    const p = await (await br.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on("pageerror", (e) => fallos.push("pageerror: " + e.message));
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 4')", { timeout: 60000 });
    await p.click("button:has-text('Libro 4')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // ── R1 · el globo ──
    await p.waitForSelector('[data-qa^="linea-"]');
    console.log(await medir(p, et + "R1 sin mover", fallos));
    // ⚠ PEOR ESTADO: las dos líneas pegadas en mitad del globo, con sus dos pastillas
    //    de rótulo una encima de otra. Si algo se va a pisar, se pisa aquí.
    const svgCaja = await p.locator('[data-qa^="linea-"]').first().evaluate((e) => {
      const r = e.ownerSVGElement.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    });
    const ids = await p.$$eval('[data-qa^="linea-"]', (es) => es.map((e) => e.getAttribute("data-qa")));
    let k = 0;
    for (const id of ids) {
      const c = await p.locator(`[${"data-qa"}="${id}"] rect`).first().boundingBox();
      await arrastrar(p, [svgCaja.x + svgCaja.w * 0.4, c.y + c.height / 2],
        [svgCaja.x + svgCaja.w * 0.4, svgCaja.y + svgCaja.h * (0.47 + k * 0.045)]);
      k++;
    }
    console.log(await medir(p, et + "R1 las dos juntas", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(1100);
    console.log(await medir(p, et + "R1 revelada", fallos));
    await p.waitForTimeout(5200);

    // ── R2 · los Andes ──
    await p.waitForSelector("[data-pais]");
    console.log(await medir(p, et + "R2 sin trazar", fallos));
    const enun = (await p.locator("[data-qa=enunciado]").first().textContent()).trim();
    const m = enun.match(/baja de (.+) a (.+)\./);
    const tramo = ANDES.slice(ANDES.indexOf(m[1]), ANDES.indexOf(m[2]) + 1);
    for (const n of tramo) {
      const cod = COD[n];
      const b = await p.locator(`[data-pais=${cod}]`).boundingBox();
      const c = await p.evaluate(({ b, cod }) => {
        for (let fy = 0.5, i = 0; i < 9; i++, fy = 0.5 + (i % 2 ? 1 : -1) * 0.07 * Math.ceil(i / 2)) {
          for (const fx of [0.5, 0.4, 0.6, 0.3, 0.7]) {
            const x = b.x + b.width * fx, y = b.y + b.height * fy;
            const el = document.elementFromPoint(x, y);
            if (el && el.getAttribute && el.getAttribute("data-pais") === cod) return [x, y];
          }
        }
        return [b.x + b.width / 2, b.y + b.height / 2];
      }, { b, cod });
      await p.mouse.click(c[0], c[1]); await p.waitForTimeout(80);
    }
    console.log(await medir(p, et + "R2 ruta ENTERA", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(1100);
    // ⚠ Peor estado: conviven los números ámbar del chico y la ruta dorada correcta.
    console.log(await medir(p, et + "R2 revelada", fallos));
    await p.waitForTimeout(5600);

    // ── R3 · el puzzle ──
    await p.waitForSelector("[data-qa^=bandeja-]");
    console.log(await medir(p, et + "R3 vacía", fallos));
    for (const id of ["norte", "central", "sur"]) {
      const b = await p.locator(`[data-qa=bandeja-${id}]`).boundingBox();
      const hc = await p.locator(`[data-qa=hueco-${id}]`).boundingBox();
      if (b && hc) await arrastrar(p, [b.x + b.width / 2, b.y + b.height / 2], [hc.x + hc.width / 2, hc.y + hc.height / 2]);
    }
    // ⚠ Peor estado de las tarjetas: LAS TRES sobre la MISMA parte, apiladas.
    for (let i = 0; i < 3; i++) {
      const chip = p.locator("[data-qa^=chip-]").first();
      if (!(await chip.count())) break;
      const b = await chip.boundingBox();
      const hasta = await puntoEncima(p, "parte-sur");
      if (b && hasta) await arrastrar(p, [b.x + b.width / 2, b.y + b.height / 2], hasta);
    }
    console.log(await medir(p, et + "R3 armada y apilada", fallos));
    const vb = p.locator("button:has-text('¡VERIFICAR!')");
    if (await vb.isEnabled().catch(() => false)) { await vb.click(); await p.waitForTimeout(1200); console.log(await medir(p, et + "R3 revelada", fallos)); }
    await p.context().close();
  }
  await br.close(); srv.close();
  console.log(fallos.length ? "\n✗ FALLOS:\n" + fallos.join("\n") : "\n✓ Sin solapes, sin cortes y sin nada fuera del lienzo.");
  process.exit(fallos.length ? 1 : 0);
})();
