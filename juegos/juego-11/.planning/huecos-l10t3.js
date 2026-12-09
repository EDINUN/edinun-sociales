// huecos-l10t3.js — ¿cuánto del carril de 470×462 usa cada ronda del Libro 10 ·
// Tema 3, y cuánto sobra? Mide la caja real de la mecánica dentro del lienzo
// escalado; mirar una captura no sirve porque el lienzo va con transform: scale().
// Mide también el estado REVELADO, que es el más alto (las filas crecen).
//   node .planning/huecos-l10t3.js
const { chromium } = require("playwright");
const TEMA = "Dictaduras en América Latina";
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = path.resolve(__dirname, "..", "..", ".."), PORT = 8973;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// ⚠ La regla deja un 9 % de margen a cada lado (J11_L10T3_MARGEN_REGLA):
// 1950 cae al 9 % y 2000 al 91 %. Esta cuenta TIENE que ser la misma que la de
// la ronda; si no, se apunta a un año que no es.
const MARGEN_REGLA = 0.09;
const xEnRegla = (r, a) => r.x + (MARGEN_REGLA + ((a - 1950) / 50) * (1 - 2 * MARGEN_REGLA)) * r.width;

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

async function arrastrar(p, d, h) {
  await p.mouse.move(d[0], d[1]); await p.mouse.down();
  for (let i = 1; i <= 8; i++) { await p.mouse.move(d[0] + ((h[0] - d[0]) * i) / 8, d[1] + ((h[1] - d[1]) * i) / 8); await p.waitForTimeout(15); }
  await p.mouse.up(); await p.waitForTimeout(160);
}

async function medir(p, etiqueta) {
  return await p.evaluate((et) => {
    const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px" && d.style.height === "540px");
    const sr = stage.getBoundingClientRect();
    const k = sr.width / 900;
    const enun = document.querySelector("[data-qa=enunciado]");
    if (!enun) return { et, err: "sin enunciado" };
    const hijos = Array.from(enun.parentElement.children).filter((c) => {
      const b = c.getBoundingClientRect();
      return b.width > 2 && b.height > 2 && getComputedStyle(c).position !== "fixed";
    });
    let t = Infinity, b2 = -Infinity, iz = Infinity, de = -Infinity;
    for (const c of hijos) {
      const b = c.getBoundingClientRect();
      t = Math.min(t, b.top); b2 = Math.max(b2, b.bottom);
      iz = Math.min(iz, b.left); de = Math.max(de, b.right);
    }
    const aLog = (y) => (y - sr.top) / k, aLogX = (x) => (x - sr.left) / k;
    return { et, arriba: Math.round(aLog(t) - 60), abajo: Math.round(522 - aLog(b2)), alto: Math.round((b2 - t) / k),
      ancho: Math.round((de - iz) / k), izq: Math.round(aLogX(iz) - 215), der: Math.round(685 - aLogX(de)) };
  }, etiqueta);
}
const linea = (r) => r.err ? `${r.et.padEnd(24)} ${r.err}`
  : `${r.et.padEnd(24)} alto ${String(r.alto).padStart(3)}/462 (sobra ${String(r.arriba).padStart(3)}+${String(r.abajo).padStart(3)})   ancho ${String(r.ancho).padStart(3)}/470 (sobra ${String(r.izq).padStart(3)}+${String(r.der).padStart(3)})`;

async function colgarTodo(p) {
  const ganchos = p.locator("[data-qa=gancho]");
  const n = await ganchos.count();
  for (let i = 0; i < n; i++) {
    const pais = await ganchos.nth(i).getAttribute("data-pais");
    const f = p.locator("[data-qa=ficha]").filter({ hasText: QUIEN[pais] });
    if (!(await f.count())) continue;
    const a = await f.first().boundingBox(), z = await ganchos.nth(i).boundingBox();
    if (a && z) await arrastrar(p, [a.x + a.width / 2, a.y + a.height / 2], [z.x + z.width / 2, z.y + z.height / 2]);
  }
}
async function estirarTodo(p) {
  const filas = p.locator("[data-qa=banda-fila]");
  for (let i = 0; i < await filas.count(); i++) {
    const fila = filas.nth(i);
    const pais = await fila.getAttribute("data-pais");
    const r = await fila.locator("[data-qa=regla]").boundingBox();
    if (!r) continue;
    const xDe = (a) => xEnRegla(r, a);
    for (const lado of ["fin", "ini"]) {
      const b = await fila.locator("[data-qa=tirador-" + lado + "]").boundingBox();
      if (!b) continue;
      await arrastrar(p, [b.x + b.width / 2, b.y + b.height / 2], [xDe(BANDA[pais][lado === "ini" ? 0 : 1]), b.y + b.height / 2]);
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
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('" + TEMA + "')");
  await p.waitForTimeout(250);
  await p.fill("input.ed-input", "Medida");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }

  await p.waitForSelector("[data-qa=archivo]");
  console.log(linea(await medir(p, "R1 archivo vacio")));
  await colgarTodo(p);
  console.log(linea(await medir(p, "R1 todo colgado")));
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1600);
  console.log(linea(await medir(p, "R1 revelada")));
  await p.waitForTimeout(7600);

  await p.waitForSelector("[data-qa=regla-panel]");
  console.log(linea(await medir(p, "R2 sin estirar")));
  await estirarTodo(p);
  console.log(linea(await medir(p, "R2 estiradas")));
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1600);
  console.log(linea(await medir(p, "R2 revelada")));
  await p.waitForTimeout(7600);

  await p.waitForSelector("[data-qa=domino]");
  console.log(linea(await medir(p, "R3 barajada")));
  await ordenarTodo(p, true);
  console.log(linea(await medir(p, "R3 ordenada")));
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(1600);
  console.log(linea(await medir(p, "R3 revelada")));
  await b.close(); srv.close();
})();
