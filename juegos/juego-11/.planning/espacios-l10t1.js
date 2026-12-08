// ¿Hay algo superpuesto, cortado o fuera del lienzo en el Libro 10 · Tema 1?
// Mide el lienzo 900×540 completo en tres viewports y en los PEORES estados de cada
// ronda, no solo al entrar:
//   R1 sin girar · R1 con las cuatro llaves giradas · R1 revelada
//   R2 vacia · R2 con las tres mascaras · R2 revelada
//   R3 sin verter · R3 con todo vertido · R3 revelada
// El medidor es copia literal del del Tema 2 del Libro 9.
// ⚠ EL MEDIDOR NO VE DENTRO DE UN <svg> (filtra e.closest("svg")): el mapa de la
// R3 y las llaves de la R1 son SVG, así que lo que haya ahí dentro NO lo comprueba
// este script. Para eso está el e2e, que sí juega cada pieza.
//   node .planning/espacios-l10t1.js
const { chromium } = require("playwright");
// ⚠ El Libro 10 tiene DOS temas desde el 2026-12-08, así que `openLibro` ya no
// preselecciona: hay que elegir el tema antes de ENTRAR o el botón sigue apagado.
const TEMA_L10T1 = "Estados nacionales latinoamericanos";
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8965;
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

async function entrar(p) {
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 60000 });
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('" + TEMA_L10T1 + "')");
  await p.waitForTimeout(250);
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }
}
// R2 · EMPUJAR. La mitad sigue al dedo solo en X y aterriza sola si pasa de medio
// camino: el script empuja 230 px, que sobra para cualquiera de las dos columnas.
async function empujar(p, sel, haciaDerecha) {
  const b = await p.locator(sel).first().boundingBox();
  if (!b) return false;
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  const d = haciaDerecha ? 230 : -230;
  await p.mouse.move(x, y); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(x + (d * i) / 8, y); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(260);
  return true;
}
async function juntarMascaras(p, bien) {
  const ids = [];
  for (const d of await p.locator("[data-qa^=der-]").all()) ids.push((await d.getAttribute("data-qa")).slice(4));
  for (let i = 0; i < ids.length; i++) {
    const der = ids[i];
    const izq = bien ? ids[i] : ids[(i + 1) % ids.length];
    await empujar(p, "[data-qa=izq-" + izq + "]", true);
    await empujar(p, "[data-qa=der-" + der + "]", false);
    await p.waitForTimeout(520);
  }
}
async function verificar(p, ms) {
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(ms);
}
async function arrastrar(p, d, h) {
  await p.mouse.move(d[0], d[1]); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(d[0] + ((h[0] - d[0]) * i) / 8, d[1] + ((h[1] - d[1]) * i) / 8); await p.waitForTimeout(16); }
  await p.mouse.up(); await p.waitForTimeout(150);
}
const centro = async (p, sel) => { const b = await p.locator(sel).first().boundingBox(); return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; };

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const fallos = [];
  for (const [w, h] of VIEWPORTS) {
    const et = w + "x" + h + " ";
    const p = await (await br.newContext({ viewport: { width: w, height: h } })).newPage();
    p.on("pageerror", (e) => fallos.push("pageerror: " + e.message));
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html", { waitUntil: "load" });
    await entrar(p);

    // ── R1 · los cerrojos ──
    await p.waitForSelector("[data-qa^=cerrojo-]");
    console.log(await medir(p, et + "R1 sin girar", fallos));
    // peor estado: las cuatro giradas a "cambió", que es cuando el pestillo se
    // retira y la llave sale más a la derecha.
    for (const el of await p.locator("[data-qa^=llave-]").all()) {
      const c = await el.boundingBox();
      if (!c) continue;
      await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(80);
      await p.mouse.down(); await p.mouse.up(); await p.waitForTimeout(80);
    }
    console.log(await medir(p, et + "R1 las cuatro giradas", fallos));
    await verificar(p, 1500);
    console.log(await medir(p, et + "R1 revelada", fallos));
    await p.waitForTimeout(6000);

    // ── R2 · las raíces ──
    await p.waitForSelector("[data-qa^=der-]");
    console.log(await medir(p, et + "R2 vacia", fallos));
    await juntarMascaras(p, true);
    console.log(await medir(p, et + "R2 con las tres mascaras", fallos));
    await verificar(p, 1700);
    console.log(await medir(p, et + "R2 revelada", fallos));
    await p.waitForTimeout(6200);

    // ── R3 · el cántaro ──
    await p.waitForSelector("[data-qa=cantaro]");
    console.log(await medir(p, et + "R3 sin verter", fallos));
    const pide = (await p.locator("[data-qa=cantaro]").textContent()).trim();
    const dianas = pide.indexOf("anglosajona") >= 0 ? ["pais-USA", "pais-CAN"] : ["pais-MEX", "pais-NIC", "pais-BRA"];
    for (const d of dianas) {
      const c = await p.locator("[data-qa=cantaro]").boundingBox();
      const z = await p.locator("[data-qa=" + d + "]").boundingBox();
      if (!c || !z) continue;
      await arrastrar(p, [c.x + c.width / 2, c.y + 20], [z.x + z.width / 2, z.y + z.height / 2]);
    }
    console.log(await medir(p, et + "R3 todo vertido", fallos));
    await verificar(p, 1700);
    console.log(await medir(p, et + "R3 revelada", fallos));
    await p.close();
  }
  await br.close(); srv.close();
  if (fallos.length) { console.log(""); console.log("FALLOS:"); fallos.forEach((f) => console.log("  " + f)); }
  else { console.log(""); console.log("OK  Sin solapes, sin cortes y sin nada fuera del lienzo."); }
  process.exit(fallos.length ? 1 : 0);
})();
