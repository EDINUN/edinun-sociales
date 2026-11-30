// ¿Se repite el ejercicio al recargar, en el Libro 7 · Tema 5?
// Juega N partidas seguidas en el mismo navegador (el anti-repetición vive en
// localStorage) y cuenta ejercicios distintos y repeticiones consecutivas.
//
// Huella de cada ronda:
//   R1 · 3 hechos de un banco de 9 (FIFO, cap 5)        → los tres emojis de las fichas
//   R2 · 4 eslabones de 7 + el inicio fijo (cap 3)      → el texto de las cinco casillas
//   R3 · 3 presidentes de 7 (cap 3)                     → el largo de los tres apellidos
//        ...más la pista, que también rota dentro de cada presidente
//
// Uso: node .planning/variedad-l7t5.js [partidas]
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8943;
const N = parseInt(process.argv[2] || "8", 10);
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const h = { R1: [], R2: [], R3: [] };
  const ANIOS = 9;

  for (let i = 0; i < N; i++) {
    await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
    await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
    await p.click("button:has-text('Libro 7')");
    await p.click("button:has-text('Los siglos XX y XXI')");
    await p.fill("input.ed-input", "QA");
    await p.click("button:has-text('ENTRAR')");
    await p.waitForTimeout(400);
    const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(600); }

    // ── R1 ── la huella son los tres hechos que tocaron (su emoji los identifica).
    await p.waitForSelector('[data-qa="dial"]');
    h.R1.push(await p.$$eval('[data-qa="ficha"]', (es) => es.map((e) => e.textContent.slice(0, 2)).sort().join("")));
    for (let n = 0; n < 3; n++) {
      const d = await p.evaluate(() => { const el = document.querySelector('[data-qa="dial"]'); const r = el.getBoundingClientRect(); return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rad: r.width / 2 }; });
      const a = ((-90 + (n * 360) / ANIOS) * Math.PI) / 180, rr = d.rad * (92 / 108);
      await p.mouse.click(d.cx + rr * Math.cos(a), d.cy + rr * Math.sin(a));
      await p.waitForTimeout(120);
    }
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);

    // ── R2 ── la huella son las cinco casillas que tocaron, en orden alfabético.
    await p.waitForSelector('[data-qa="casilla"]');
    h.R2.push(await p.$$eval('[data-qa="casilla"]', (es) => es.map((e) => e.textContent.slice(0, 14)).sort().join("|")));
    const cajas = await p.evaluate(() => Array.from(document.querySelectorAll('[data-qa="casilla"]')).map((e) => { const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, ini: e.textContent.indexOf("AQUÍ EMPIEZA") >= 0 }; }));
    const ini = cajas.filter((c) => c.ini)[0], resto = cajas.filter((c) => !c.ini);
    await p.mouse.move(ini.x, ini.y); await p.mouse.down();
    for (const c of resto) { await p.mouse.move(c.x, c.y, { steps: 6 }); await p.waitForTimeout(80); }
    await p.mouse.up();
    await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(5200);

    // ── R3 ── la huella son los tres apellidos (su largo) y la pista que salió.
    await p.waitForSelector('[data-qa="tecla"]');
    const largos = await p.$$eval('[data-qa="caso"]', (es) => es.length);
    const barra = await p.textContent('[data-qa="barra"]');
    const pista = await p.evaluate(() => { const d = Array.from(document.querySelectorAll("div")).filter((x) => x.children.length === 0 && x.textContent.indexOf("«") === 0); return d.length ? d[d.length - 1].textContent.slice(0, 40) : ""; });
    h.R3.push(largos + "·" + barra.trim().length + "·" + pista);
  }

  let mal = 0;
  for (const k of ["R1", "R2", "R3"]) {
    let rep = 0;
    for (let i = 1; i < h[k].length; i++) if (h[k][i] === h[k][i - 1]) rep++;
    if (rep) mal++;
    console.log(k + ": " + new Set(h[k]).size + "/" + N + " distintos · " + rep + " repeticiones seguidas " + (rep ? "X" : "OK"));
  }
  console.log("\n" + (mal ? "X Hay ejercicios que se repiten al recargar." : "OK Ninguna ronda repite el ejercicio de la partida anterior."));
  await br.close(); srv.close();
  process.exit(mal ? 1 : 0);
})();
