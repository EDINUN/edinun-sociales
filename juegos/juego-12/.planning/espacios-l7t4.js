// ¿Hay algo superpuesto, cortado o fuera del lienzo en el Libro 7 · Tema 4?
// Mide el lienzo 900×540 completo en varios viewports y en los PEORES estados de cada
// ronda, no solo al entrar:
//   R1 sin pintar · R1 con los SEIS países pintados · R1 revelada
//   R2 sin girar  · R2 con el oleoducto resuelto    · R2 revelada
//   R3 vacía      · R3 con la cadena llena          · R3 revelada
// El medidor es una copia literal del de `espacios-l7t3.js`.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8928;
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

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const fallos = [];
  for (const [w, h] of VIEWPORTS) {
    const et = w + "x" + h + " ";
    const p = await (await br.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on("pageerror", (e) => fallos.push("pageerror: " + e.message));
    await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
    await p.click("button:has-text('Libro 7')");
    await p.click("button:has-text('Ecuador a fines del siglo XX')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }

    // ── R1 · el mapa ──
    await p.waitForSelector('[data-qa="pedido"]');
    console.log(await medir(p, et + "R1 sin pintar", fallos));
    // ⚠ Se intenta pintar el continente entero: la ronda corta en el número que pide el
    //   enunciado, así que esto deja el estado más cargado posible —el tope alcanzado,
    //   con el rótulo largo "YA ESTÁN LOS QUE PIDE..." en la banda—. Los países se leen
    //   de la pantalla, no van escritos.
    const pintables = await p.$$eval("[data-pais]", (es) => Array.from(new Set(es.map((e) => e.dataset.pais))));
    for (const id of pintables) {
      const c = await p.evaluate((q) => { const e = document.querySelectorAll('[data-pais="' + q + '"]'); const r = e[e.length - 1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, id);
      await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(40);
    }
    console.log(await medir(p, et + "R1 con el tope de pintados", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(900);
    console.log(await medir(p, et + "R1 revelada", fallos));
    await p.waitForTimeout(3600);

    // ── R2 · el oleoducto ──
    await p.waitForSelector('[data-qa="tubo"]');
    console.log(await medir(p, et + "R2 sin girar", fallos));
    // Resuelto: es cuando se encienden las cinco obras de abajo, que es lo que podría
    // tocarse con la rejilla. Se lee el giro que falta en cada casilla (data-sol/data-rot).
    for (let vuelta = 0; vuelta < 4; vuelta++) {
      const faltan = await p.$$eval('[data-qa="tubo"]', (es) => es
        .map((e, i) => ({ i: i, n: (Number(e.dataset.sol) - Number(e.dataset.rot) + 4) % 4 }))
        .filter((x) => x.n > 0));
      if (!faltan.length) break;
      const tubos = await p.$$('[data-qa="tubo"]');
      for (const f of faltan) { for (let k = 0; k < f.n; k++) { await tubos[f.i].click(); await p.waitForTimeout(15); } }
    }
    await p.waitForTimeout(400);
    console.log(await medir(p, et + "R2 oleoducto RESUELTO", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(900);
    console.log(await medir(p, et + "R2 revelada", fallos));
    await p.waitForTimeout(3600);

    // ── R3 · el dominó ──
    await p.waitForSelector('[data-qa="hueco"]');
    console.log(await medir(p, et + "R3 vacía", fallos));
    for (let k = 0; k < 3; k++) {
      const sueltas = await p.$$('[data-ficha]:not([data-qa="hueco"] [data-ficha])');
      const src = await sueltas[sueltas.length - 1].boundingBox();
      const huecos = await p.$$('[data-qa="hueco"]');
      const hr = await huecos[k].boundingBox();
      await p.mouse.move(src.x + src.width / 2, src.y + src.height / 2);
      await p.mouse.down();
      await p.mouse.move(hr.x + hr.width / 2, hr.y + hr.height / 2, { steps: 10 });
      await p.mouse.up();
      await p.waitForTimeout(240);
    }
    console.log(await medir(p, et + "R3 cadena LLENA", fallos));
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(900);
    // ⚠ Es el peor estado de la ronda: las pastillas "iba la 2ª" conviven con el sello
    //   ✓/✗ y con las fichas que se quedaron en la bandeja.
    console.log(await medir(p, et + "R3 revelada", fallos));
    await p.close();
  }
  console.log("\n" + (fallos.length ? "X PROBLEMAS:\n" + fallos.join("\n") : "OK Nada superpuesto, cortado ni fuera del lienzo en el Tema 4."));
  await br.close(); srv.close();
})();
