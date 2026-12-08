// ¿Hay algo superpuesto, cortado o fuera del lienzo en el Libro 9 · Tema 1?
// Mide el lienzo 900×540 completo en tres viewports y en los PEORES estados de
// cada ronda, no solo al entrar:
//   R1 sin mover · R1 en 1822 (tres países rotulados) · R1 revelada
//   R2 sin llenar · R2 con todos los huecos llenos   · R2 revelada
//   R3 sin pintar · R3 con todo el mapa pintado      · R3 revelada
// El medidor del DOM es copia literal del de `espacios-l8t4.js`.
//
// ⚠ Y ADEMÁS una pasada APARTE para los rótulos que van DENTRO del SVG (los
//   nombres de los países): el medidor general se salta todo lo que vive dentro
//   de un <svg>, así que sin esta segunda pasada "nada superpuesto" sería falso
//   justo donde más riesgo hay (reglas 25 y 26).
//   node .planning/espacios-l9t1.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), PORT = 8951;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });
const VIEWPORTS = [[900, 560], [1280, 800], [1920, 1080]];

async function medir(p, etiqueta, fallos) {
  // ⚠ Las TIPOGRAFÍAS primero: si se mide antes de que carguen, el texto va en la
  //   fuente de respaldo y su caja sale con otro tamaño -> solapes fantasma.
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
  return etiqueta.padEnd(44) + r.n + " elementos  " + (mal ? "✗" : "OK");
}

// Segunda pasada, solo para la R1: las pastillas que viven DENTRO del <svg>.
// Segunda pasada: los rótulos de los países, que van DENTRO del <svg> y que el
// medidor general no ve.
async function medirRotulosSvg(p, etiqueta, fallos, sel) {
  const r = await p.evaluate((sel) => {
    const svg = document.querySelector(sel);
    if (!svg) return { n: 0, solapes: [], fuera: [] };
    const m = svg.getBoundingClientRect();
    const cajas = Array.from(svg.querySelectorAll("text")).map((e) => {
      const b = e.getBoundingClientRect();
      return { k: (e.textContent || "?").trim(), x: b.left, y: b.top, r: b.right, b: b.bottom };
    }).filter((c) => c.r - c.x > 1);
    const solapes = [], fuera = [];
    cajas.forEach((c) => {
      if (c.x < m.left - 0.5 || c.r > m.right + 0.5 || c.y < m.top - 0.5 || c.b > m.bottom + 0.5) fuera.push(c.k);
    });
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x), oy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
      if (ox > 2 && oy > 2) solapes.push(a.k + " <-> " + b.k + " (" + Math.round(ox) + "x" + Math.round(oy) + ")");
    }
    return { n: cajas.length, solapes, fuera };
  }, sel);
  if (r.solapes.length) fallos.push(etiqueta + " -> rótulos pisados: [" + r.solapes.join(" · ") + "]");
  if (r.fuera.length) fallos.push(etiqueta + " -> rótulos fuera del mapa: [" + r.fuera.join(" · ") + "]");
  return etiqueta.padEnd(44) + r.n + " rótulos  " + (r.solapes.length || r.fuera.length ? "✗" : "OK");
}

async function estampar(p, anio) {
  const sello = await p.locator("[data-qa=sello]").boundingBox();
  const doc = anio
    ? await p.locator('[data-qa=doc][data-anio="' + anio + '"]').boundingBox()
    : await p.locator("[data-qa=doc]").first().boundingBox();
  await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
  await p.mouse.down();
  await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 6 });
  await p.mouse.up();
  await p.waitForTimeout(200);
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
    await p.waitForSelector("button:has-text('Libro 9')", { timeout: 60000 });
    await p.click("button:has-text('Libro 9')");
    await p.waitForTimeout(350);
    await p.click("button:has-text('Proyectos de integración')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // ── R1 · los tres documentos ──
    await p.waitForSelector("[data-qa=sello]");
    console.log(await medir(p, et + "R1 sin sellar", fallos));
    // ⚠ PEOR ESTADO: sellado, que es cuando el documento lleva el sello dentro.
    await estampar(p, null);
    console.log(await medir(p, et + "R1 sellada", fallos));
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(1300);
    console.log(await medir(p, et + "R1 revelada", fallos));
    await p.waitForTimeout(8000);

    // ── R2 · la sigla ──
    await p.waitForSelector("[data-qa=hueco]");
    console.log(await medir(p, et + "R2 sin llenar", fallos));
    const huecos = await p.locator("[data-qa=hueco]").count();
    for (let i = 0; i < huecos; i++) {
      const pal = p.locator("[data-qa=palabra]").first();
      if (!(await pal.count())) break;
      const a = await pal.boundingBox();
      const hh = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await p.mouse.down();
      await p.mouse.move(hh.x + hh.width / 2, hh.y + hh.height / 2, { steps: 5 });
      await p.mouse.up();
      await p.waitForTimeout(70);
    }
    // ⚠ PEOR ESTADO: todos los huecos llenos con las palabras más largas.
    console.log(await medir(p, et + "R2 llena", fallos));
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(1300);
    console.log(await medir(p, et + "R2 revelada", fallos));
    await p.waitForTimeout(8000);

    // ── R3 · pintar la Gran Colombia ──
    await p.waitForSelector("[data-qa=pergamino]");
    console.log(await medir(p, et + "R3 sin pintar", fallos));
    // ⚠ PEOR ESTADO: el mapa ENTERO pintado, que es cuando hay diez rótulos.
    const svg = await p.locator("[data-qa=mapa-pinta]").boundingBox();
    const ancho = await p.evaluate(() => J11_L9_MAPA.w);
    const esc = svg.width / ancho;
    const tocables = await p.evaluate(() => J11_L9_MAPA.tocables.slice());
    for (const iso of tocables) {
      const pt = await p.evaluate((k) => J11_L9_MAPA.anclas[k], iso);
      await p.mouse.click(svg.x + pt[0] * esc, svg.y + pt[1] * esc);
      await p.waitForTimeout(50);
    }
    console.log(await medir(p, et + "R3 todo pintado", fallos));
    console.log(await medirRotulosSvg(p, et + "R3 rótulos del mapa", fallos, "[data-qa=mapa-pinta]"));
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(1300);
    console.log(await medir(p, et + "R3 revelada", fallos));
    console.log(await medirRotulosSvg(p, et + "R3 rótulos revelados", fallos, "[data-qa=mapa-pinta]"));
    await p.context().close();
  }
  await br.close(); srv.close();
  if (fallos.length) { console.log("\n✗ FALLOS:"); fallos.forEach((f) => console.log("  " + f)); process.exit(1); }
  console.log("\n✓ Sin solapes, sin cortes y sin nada fuera del lienzo.");
})();
