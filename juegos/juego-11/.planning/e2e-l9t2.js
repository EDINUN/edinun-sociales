// Libro 9 · Tema 2 de punta a punta: una partida PERFECTA (11 ⭐) y una FALLADA.
// ⭐ 3 (palancas) + 4 (huecos de la línea) + 4 (bloques del muro) = 11.
//   node .planning/e2e-l9t2.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8956;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

const centro = async (p, sel) => { const b = await p.locator(sel).first().boundingBox(); return b ? [b.x + b.width / 2, b.y + b.height / 2] : null; };
async function arrastrar(p, d, h) {
  await p.mouse.move(d[0], d[1]); await p.mouse.down();
  for (let i = 1; i <= 9; i++) { await p.mouse.move(d[0] + ((h[0] - d[0]) * i) / 9, d[1] + ((h[1] - d[1]) * i) / 9); await p.waitForTimeout(15); }
  await p.mouse.up(); await p.waitForTimeout(150);
}

async function partida(p, bien) {
  // ── R1 · las palancas. El extremo correcto se lee del propio DOM: los rótulos de
  //    arriba y abajo están en la pantalla, así que el test no repite la respuesta.
  await p.waitForSelector("[data-qa^=palanca-]", { timeout: 20000 });
  const ids = await p.$$eval("[data-qa^=palanca-]", (es) => es.map((e) => e.getAttribute("data-qa")));
  for (const qa of ids) {
    const id = qa.replace("palanca-", "");
    const carril = await p.locator("[data-qa=carril-" + id + "]").boundingBox();
    const arriba = (await p.locator("[data-qa=arriba-" + id + "]").textContent()).trim();
    // "Suben" y "Entra" son los extremos de arriba que pedía el rey; los demás, abajo.
    const vaArriba = arriba === "Suben" || arriba === "Entra";
    const quiero = bien ? vaArriba : !vaArriba;
    const y = quiero ? carril.y + 5 : carril.y + carril.height - 5;
    await arrastrar(p, [carril.x + carril.width / 2, carril.y + carril.height / 2], [carril.x + carril.width / 2, y]);
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(5400);

  // ── R2 · la línea. El orden correcto es el de la bandeja ordenada por su id.
  await p.waitForSelector("[data-qa^=hueco-]", { timeout: 20000 });
  const fichas = await p.$$eval("[data-qa^=ficha-]", (es) => es.map((e) => e.getAttribute("data-qa").replace("ficha-", "")));
  const orden = fichas.slice().sort();                   // h1 < h2 < ... = orden del libro
  const destino = bien ? orden : orden.slice().reverse();
  for (let i = 0; i < destino.length; i++) {
    await arrastrar(p, await centro(p, "[data-qa=ficha-" + destino[i] + "]"), await centro(p, "[data-qa=hueco-" + i + "]"));
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(9200);

  // ── R3 · el muro. Se tira del que cayó (y en la fallada, de los otros tres).
  await p.waitForSelector("[data-qa^=bloque-]", { timeout: 20000 });
  const bloques = await p.$$eval("[data-qa^=bloque-]", (es) => es.map((e) => [e.getAttribute("data-qa"), (e.textContent || "").trim()]));
  for (const [qa, txt] of bloques) {
    const esElQueCayo = txt === "El dominio español";
    if (bien ? !esElQueCayo : esElQueCayo) continue;
    const c = await centro(p, "[data-qa=" + qa + "]");
    await arrastrar(p, c, await centro(p, "[data-qa=suelo]"));
  }
  await p.click("button:has-text('¡VERIFICAR!')");
  await p.waitForTimeout(9400);
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const errores = [];
  const faltan = new Set();
  let malo = 0;
  for (const bien of [true, false]) {
    const p = await (await b.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
    // ⚠ Las fotos de este tema son OPCIONALES: mientras la autora no las genere, el
    // navegador suelta un 404 por cada una y el juego sigue funcionando (cada palanca
    // se queda con su fondo liso). Un 404 de ESAS no es un error del juego; cualquier
    // otro sí, y se sigue contando.
    const OPCIONALES = ["reformas-impuestos.jpg", "reformas-poderes.jpg", "reformas-territorio.jpg", "reformas-comercio.jpg", "rebelion-plaza.jpg", "muro-colonial.jpg"];
    p.on("console", (m) => {
      if (m.type() !== "error") return;
      const t = m.text();
      if (t.indexOf("counter.php") >= 0 || t.indexOf("ERR_FILE_NOT_FOUND") >= 0) return;
      const url = (m.location() && m.location().url) || "";
      if (OPCIONALES.some((n) => url.indexOf(n) >= 0)) { faltan.add(url.split("/").pop()); return; }
      errores.push(t);
    });
    p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
    await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
    await p.waitForSelector("button:has-text('Libro 9')", { timeout: 30000 });
    await p.click("button:has-text('Libro 9')");
    await p.click("button:has-text('Revoluciones independentistas')");
    await p.fill("input.ed-input", bien ? "Perfecta" : "Fallada");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(500);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(900); }

    await partida(p, bien);
    await p.waitForTimeout(900);
    const texto = (await p.locator("body").textContent()).replace(/\s+/g, " ");
    const m = texto.match(/Estrellas\s*(\d+)/i) || texto.match(/(\d+)\s*⭐/);
    const estrellas = m ? parseInt(m[1], 10) : null;
    const esperado = bien ? 11 : 0;
    const ok = bien ? estrellas === 11 : (estrellas !== null && estrellas <= 4);
    if (!ok) malo++;
    console.log((bien ? "PERFECTA" : "FALLADA ") + " → " + estrellas + " ⭐ (se esperaba " + (bien ? "11" : "0 a 4") + ")  " + (ok ? "OK" : "✗"));
    await p.close();
  }
  await b.close(); srv.close();
  if (errores.length) { console.log(""); console.log("✗ consola:"); errores.slice(0, 5).forEach((e) => console.log("  " + e)); }
  else console.log("0 errores de consola  OK");
  if (faltan.size) console.log("(fotos sin generar todavía: " + Array.from(faltan).sort().join(", ") + " — el juego funciona sin ellas)");
  process.exit(malo || errores.length ? 1 : 0);
})();
