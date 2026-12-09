// espacios-l10t3.js — Libro 10 · Tema 3 “Dictaduras en América Latina”. Dos medidas sobre el DOM REAL, en
// nueve estados y tres viewports:
//   1. ¿Cuánto del carril 470×462 usa la ronda, y cuánto aire sobra arriba y
//      abajo? (un tablero medio vacío la autora ya lo ha rechazado dos veces)
//   2. ¿Hay algo superpuesto? Se comparan todas las parejas de hojas de texto
//      visibles. Se ignoran los glifos decorativos de menos de 4 caracteres.
//   node .planning/espacios-l10t3.js
//
// ⚠ Mirar una captura no sirve: el lienzo va escalado y page.screenshot falla
//   en esta maquina. Todo en pixeles LOGICOS del lienzo 900x540.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8974;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// ⚠ La regla deja un 9 % de margen a cada lado (J11_L10T3_MARGEN_REGLA):
// 1950 cae al 9 % y 2000 al 91 %. Esta cuenta TIENE que ser la misma que la de
// la ronda; si no, se apunta a un año que no es.
const MARGEN_REGLA = 0.09;
const xEnRegla = (r, a) => r.x + (MARGEN_REGLA + ((a - 1950) / 50) * (1 - 2 * MARGEN_REGLA)) * r.width;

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
  await p.click("button:has-text('Dictaduras en América Latina')");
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

const CADENA = [
  "La Revolución cubana y la presencia soviética",
  "Llegan al poder gobiernos socialistas en varios países",
  "EE. UU. teme perder el control de la región",
  "Nace el Plan Cóndor, con generales formados en la Escuela de las Américas",
  "Se instalan dictaduras militares en Latinoamérica",
  "Detenciones, torturas y desapariciones de opositores",
];
const QUIEN = { Argentina: "Jorge Rafael Videla", Chile: "Augusto Pinochet", Uruguay: "Juan María Bordaberry", Paraguay: "Alfredo Stroessner", Brasil: "Humberto Castelo Branco", Ecuador: "Guillermo Rodríguez Lara" };
const BANDA = { CHILE: [1973, 1990], PARAGUAY: [1954, 1989], URUGUAY: [1973, 1985], BRASIL: [1964, 1984], ECUADOR: [1972, 1979] };

// R1 · COLGAR. Cada ficha al gancho de su país.
async function colgarTodo(p) {
  const g = p.locator("[data-qa=gancho]");
  for (let i = 0; i < await g.count(); i++) {
    const pais = await g.nth(i).getAttribute("data-pais");
    const f = p.locator("[data-qa=ficha]").filter({ hasText: QUIEN[pais] });
    if (await f.count()) await arrastrar(p, f.first(), g.nth(i));
  }
}
// R2 · ESTIRAR. Los dos tiradores de cada banda hasta sus años.
async function estirarTodo(p) {
  const filas = p.locator("[data-qa=banda-fila]");
  for (let i = 0; i < await filas.count(); i++) {
    const fila = filas.nth(i);
    const pais = await fila.getAttribute("data-pais");
    const r = await fila.locator("[data-qa=regla]").boundingBox();
    if (!r) continue;
    for (const lado of ["fin", "ini"]) {
      const b = await fila.locator("[data-qa=tirador-" + lado + "]").boundingBox();
      if (!b) continue;
      // ⚠ A PROPOSITO MAL (+4 años): con la banda acertada el REVELADO no se
      //   dibuja, y es justo el estado donde salio el solape de los años.
      const x = xEnRegla(r, BANDA[pais][lado === "ini" ? 0 : 1] + 4);
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await p.mouse.down();
      await p.mouse.move(x, b.y + b.height / 2, { steps: 10 });
      await p.mouse.up();
      await p.waitForTimeout(80);
    }
  }
}
// R3 · INTERCAMBIAR TOCANDO. Ya no se arrastra nada: se toca una ficha y se
// toca otra. Con bien=false se deja una sola pareja cambiada (un desarreglo de
// tres deja exactamente una acertada tras un cambio).
async function ordenarTodo(p, bien) {
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const f = p.locator("[data-qa=ficha]");
    const n = await f.count();
    let malo = -1;
    for (let i = 0; i < n; i++) {
      const pos = Number(await f.nth(i).getAttribute("data-pos"));
      if ((await f.nth(i).getAttribute("data-texto")) !== CADENA[pos]) { malo = i; break; }
    }
    if (malo < 0) return;
    const pos = Number(await f.nth(malo).getAttribute("data-pos"));
    let socio = -1;
    for (let i = 0; i < n; i++) if ((await f.nth(i).getAttribute("data-texto")) === CADENA[pos]) { socio = i; break; }
    if (socio < 0) return;
    await f.nth(malo).click(); await p.waitForTimeout(90);
    await f.nth(socio).click(); await p.waitForTimeout(140);
    if (!bien) return;
  }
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
    await colgarTodo(p);
    estados.push(await medir(p, "R1 colgada"));
    await verificar(p); estados.push(await medir(p, "R1 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R2 vacía"));
    await estirarTodo(p);
    estados.push(await medir(p, "R2 estirada"));
    await verificar(p); estados.push(await medir(p, "R2 verificada"));
    await p.waitForTimeout(9000);

    estados.push(await medir(p, "R3 vacía"));
    await ordenarTodo(p, false);
    estados.push(await medir(p, "R3 ordenada"));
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
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  espacios del Libro 10 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
