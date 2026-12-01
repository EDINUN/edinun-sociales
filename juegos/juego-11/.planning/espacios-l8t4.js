// ¿Hay algo superpuesto, cortado o fuera del lienzo en el Libro 8 · Tema 4?
// Mide el lienzo 900×540 completo en tres viewports y en los PEORES estados de
// cada ronda, no solo al entrar:
//   R1 sin colocar · R1 con los seis puestos · R1 revelada
//   R2 sin volcar  · R2 las tres volcadas    · R2 revelada
//   R3 sin buscar  · R3 las tres puestas    · R3 revelada
// El medidor del DOM es copia literal del de `espacios-l4t2.js`.
//
// ⚠ Y ADEMÁS un medidor APARTE para las pastillas de la R1: el medidor general
//   se salta todo lo que vive dentro de un <svg>, y las pastillas con el nombre
//   del accidente son SVG. Sin esta segunda pasada, "nada superpuesto" dejaría
//   fuera justo lo que más riesgo tiene de pisarse (reglas 25 y 26).
//   node .planning/espacios-l8t4.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.join(__dirname, "..", "..", ".."), PORT = 8947;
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
async function medirPastillas(p, etiqueta, fallos) {
  const r = await p.evaluate(() => {
    const cajas = Array.from(document.querySelectorAll("[data-qa=chincheta] rect")).map((e) => {
      const b = e.getBoundingClientRect();
      const g = e.closest("[data-qa=chincheta]");
      return { k: g ? g.getAttribute("data-k") : "?", x: b.left, y: b.top, r: b.right, b: b.bottom };
    });
    const solapes = [];
    for (let i = 0; i < cajas.length; i++) for (let j = i + 1; j < cajas.length; j++) {
      const a = cajas[i], b = cajas[j];
      // Dos pastillas de la MISMA chincheta (la puesta y el revelado verde) se
      // dibujan a propósito una encima de otra en vertical: no son un solape.
      if (a.k === b.k) continue;
      const ox = Math.min(a.r, b.r) - Math.max(a.x, b.x), oy = Math.min(a.b, b.b) - Math.max(a.y, b.y);
      if (ox > 2 && oy > 2) solapes.push(a.k + " <-> " + b.k + " (" + Math.round(ox) + "x" + Math.round(oy) + ")");
    }
    return { n: cajas.length, solapes };
  });
  if (r.solapes.length) fallos.push(etiqueta + " -> pastillas del mapa pisadas: [" + r.solapes.join(" · ") + "]");
  return etiqueta.padEnd(44) + r.n + " pastillas  " + (r.solapes.length ? "✗" : "OK");
}

async function colocarTodo(p) {
  for (let i = 0; i < 6; i++) {
    const rot = p.locator("[data-qa=rotulo]").first();
    if (!(await rot.count())) break;
    const cb = await rot.boundingBox();
    const gb = await p.locator("[data-qa=chincheta]").nth(i).boundingBox();
    if (!cb || !gb) break;
    await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
    await p.mouse.down();
    await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(60);
  }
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
    await p.waitForSelector("button:has-text('Libro 8')", { timeout: 60000 });
    await p.click("button:has-text('Libro 8')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(800); }

    // ── R1 · el mapa ──
    await p.waitForSelector("[data-qa=chincheta]");
    console.log(await medir(p, et + "R1 sin colocar", fallos));
    await colocarTodo(p);
    // ⚠ PEOR ESTADO: los seis rótulos puestos, con sus seis pastillas sobre el mapa.
    console.log(await medir(p, et + "R1 los seis puestos", fallos));
    console.log(await medirPastillas(p, et + "R1 pastillas del mapa", fallos));
    await p.waitForTimeout(250);
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(1200);
    // ⚠ Al revelar conviven la pastilla del chico y la verde con la correcta: es
    //   cuando más cosas hay sobre el mapa.
    console.log(await medir(p, et + "R1 revelada", fallos));
    console.log(await medirPastillas(p, et + "R1 pastillas reveladas", fallos));
    await p.waitForTimeout(8000);

    // ── R2 · las balanzas ──
    await p.waitForSelector("[data-qa=balanza]");
    console.log(await medir(p, et + "R2 sin volcar", fallos));
    const fichas = p.locator("[data-qa=ficha]");
    for (let i = 0; i < 3; i++) await fichas.nth(i * 2).click();
    await p.waitForTimeout(350);
    console.log(await medir(p, et + "R2 las tres volcadas", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(1200);
    console.log(await medir(p, et + "R2 revelada", fallos));
    await p.waitForTimeout(8000);

    // ── R3 · la lupa ──
    await p.waitForSelector("[data-qa=pista]");
    console.log(await medir(p, et + "R3 sin buscar", fallos));
    // ⚠ PEOR ESTADO: la lupa arriba del todo (su ficha se da la vuelta y cae
    //   DEBAJO, que es cuando puede tapar algo) y las tres pistas resueltas,
    //   que es cuando los chips llevan nombre de país y más estiran la fila.
    const svg = await p.locator("[data-qa=mapa-lupa]").boundingBox();
    const ancho = await p.evaluate(() => J11_L8_LUPA.w);
    const esc = svg.width / ancho;
    const claves = await p.evaluate(() => Object.keys(J11_L8_LUPA.paises).filter((k) => k !== "GTM").slice(0, 3));
    for (let i = 0; i < claves.length; i++) {
      const pt = await p.evaluate((k) => J11_L8_LUPA.anclas[k], claves[i]);
      await p.mouse.move(svg.x + 20, svg.y + svg.height - 20);
      await p.mouse.down();
      await p.mouse.move(svg.x + pt[0] * esc, svg.y + pt[1] * esc, { steps: 6 });
      await p.mouse.up();
      await p.waitForTimeout(70);
    }
    await p.mouse.move(svg.x + svg.width / 2, svg.y + 6);
    await p.waitForTimeout(250);
    console.log(await medir(p, et + "R3 las tres puestas", fallos));
    const vb = p.locator("button:has-text('¡VERIFICAR!')");
    if (await vb.isEnabled().catch(() => false)) { await vb.click(); await p.waitForTimeout(1300); console.log(await medir(p, et + "R3 revelada", fallos)); }
    await p.context().close();
  }
  await br.close(); srv.close();
  console.log(fallos.length ? "\n✗ FALLOS:\n" + fallos.join("\n") : "\n✓ Sin solapes, sin cortes y sin nada fuera del lienzo.");
  process.exit(fallos.length ? 1 : 0);
})();
