// espacios-l4t3.js — Libro 4 · Tema 3 “El bienestar general”. Dos medidas sobre el DOM REAL, en
// nueve estados y tres viewports:
//   1. ¿Cuánto del carril 470×462 usa la ronda, y cuánto aire sobra arriba y
//      abajo? (un tablero medio vacío la autora ya lo ha rechazado dos veces)
//   2. ¿Hay algo superpuesto? Se comparan todas las parejas de hojas de texto
//      visibles. Se ignoran los glifos decorativos de menos de 4 caracteres.
//   node .planning/espacios-l4t3.js
//
// ⚠ Mirar una captura no sirve: el lienzo va escalado y page.screenshot falla
//   en esta maquina. Todo en pixeles LOGICOS del lienzo 900x540.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8981;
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
      // ⚠ NO basta con "sin hijos". La pastilla del revelado lleva un <span> con el
      //   emoji dentro, asi que con el filtro viejo no se miraba NUNCA — y tapaba el
      //   nombre del lugar sin que la sonda dijera nada. Lo cazo la autora jugando
      //   (2026-12-09). Ahora cuenta como hoja todo lo que no tenga DENTRO otro
      //   elemento con texto propio: un <span> de un emoji no descalifica al padre.
      const hijoConTexto = Array.from(e.children).some((h) => (h.textContent || "").trim().length >= 4);
      if (hijoConTexto) return false;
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
  await p.goto("http://localhost:" + PORT + "/juegos/juego-9/index.html");
  await p.waitForSelector("button:has-text('Libro 4')", { timeout: 30000 });
  await p.click("button:has-text('Libro 4')");
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('VAMOS'), button:has-text('EMPEZAR'), button:has-text('JUGAR')");
  await p.waitForTimeout(900);
}

async function verificar(p) {
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1500);   // antes del cartel de ¡EXCELENTE!/¡UPS!
}

// ⚠ La R1 se juega MAL a proposito: asi el revelado ensena los carteles verdes,
//   que es el estado mas alto de los tres y el que mas se ha salido del carril
//   en otros temas.
async function colocarTodo(p) {
  const lugares = p.locator("[data-qa=lugar]");
  const n = await lugares.count();
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(await lugares.nth(i).getAttribute("data-lugar"));
  for (let i = 0; i < n; i++) {
    const obra = p.locator("[data-qa=obra][data-obra=" + ids[i] + "]");
    if (!(await obra.count())) continue;
    const a = await obra.first().boundingBox();
    const z = await lugares.nth((i + 1) % n).locator("[data-qa=hueco]").boundingBox();
    if (!a || !z) continue;
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 10 });
    await p.mouse.up();
    await p.waitForTimeout(130);
  }
}

async function abrirTodo(p) {
  const v = p.locator("[data-qa=ventana]");
  const n = await v.count();
  for (let i = 0; i < n; i++) { await v.nth(i).click(); await p.waitForTimeout(80); }
  await v.nth(0).click();          // y elige una (fallara o no, da igual para medir)
  await p.waitForTimeout(140);
}

async function girarRueda(p) {
  await p.click("[data-qa=gira-der]");
  await p.waitForTimeout(420);
}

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
    await colocarTodo(p);
    estados.push(await medir(p, "R1 llena"));
    await verificar(p); estados.push(await medir(p, "R1 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R2 cerrada"));
    await abrirTodo(p);
    estados.push(await medir(p, "R2 abierta"));
    await verificar(p); estados.push(await medir(p, "R2 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R3 vacía"));
    await girarRueda(p);
    estados.push(await medir(p, "R3 girada"));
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
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  espacios del Libro 4 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
