// anclas-l10t2.js — ¿el rótulo de cada territorio cae DENTRO de su propia
// forma? No se mira un PNG: se le pregunta al navegador con isPointInFill, que
// es la unica respuesta que vale (regla 22 y el tropiezo de los Andes del L8).
//   node .planning/anclas-l10t2.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8975;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  await p.goto("http://localhost:" + PORT + "/juegos/juego-11/index.html");
  await p.waitForSelector("button:has-text('Libro 10')", { timeout: 30000 });

  const r = await p.evaluate(() => {
    const M = J11_L10_MAPA;
    const ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg");
    svg.setAttribute("width", M.w); svg.setAttribute("height", M.h);
    svg.style.position = "fixed"; svg.style.left = "-9999px";
    document.body.appendChild(svg);
    const out = [];
    Object.keys(M.piezas).forEach((n) => {
      const q = M.piezas[n];
      const path = document.createElementNS(ns, "path");
      path.setAttribute("d", q.d);
      svg.appendChild(path);
      const pt = svg.createSVGPoint(); pt.x = q.cx; pt.y = q.cy;
      const dentroPropio = path.isPointInFill(pt);
      // ¿el ancla cae tambien dentro de OTRO territorio? Dos rotulos en el
      // mismo sitio serian ilegibles.
      const invasores = [];
      Object.keys(M.piezas).forEach((m) => {
        if (m === n) return;
        const o = document.createElementNS(ns, "path");
        o.setAttribute("d", M.piezas[m].d);
        svg.appendChild(o);
        if (o.isPointInFill(pt)) invasores.push(m);
        svg.removeChild(o);
      });
      svg.removeChild(path);
      out.push({ n, dentroPropio, invasores });
    });
    // ¿Hay dos rotulos que se pisen? ⚠ NO se mide la distancia entre los
    // puntos —eso dejo pasar "Sierra Madre sobre el Misisipi" en el Libro 8—
    // sino la HUELLA REAL del texto: se pintan los doce rotulos con la misma
    // letra que usa la ronda y se comparan sus cajas.
    const cerca = [];
    const ks = Object.keys(M.piezas);
    const cajas = {};
    ks.forEach((n) => {
      const t = document.createElementNS(ns, "text");
      t.setAttribute("x", M.piezas[n].cx); t.setAttribute("y", M.piezas[n].cy);
      t.setAttribute("text-anchor", "middle"); t.setAttribute("dominant-baseline", "middle");
      t.style.fontFamily = "var(--ed-font-ui)"; t.style.fontWeight = "800"; t.style.fontSize = "9px";
      t.style.stroke = "#000"; t.style.strokeWidth = "2.6";
      t.textContent = (J11_L10_ROTULO[n] || n);
      svg.appendChild(t);
      const bb = t.getBBox();
      cajas[n] = { x: bb.x, y: bb.y, w: bb.width, h: bb.height };
      svg.removeChild(t);
    });
    for (let i = 0; i < ks.length; i++) for (let j = i + 1; j < ks.length; j++) {
      const a = cajas[ks[i]], c = cajas[ks[j]];
      const w = Math.min(a.x + a.w, c.x + c.w) - Math.max(a.x, c.x);
      const h = Math.min(a.y + a.h, c.y + c.h) - Math.max(a.y, c.y);
      if (w > 0 && h > 0) cerca.push(ks[i] + " ✖ " + ks[j] + "  (se pisan " + Math.round(w) + "×" + Math.round(h) + " px)");
    }
    document.body.removeChild(svg);
    return { out, cerca };
  });

  let fallos = 0;
  r.out.forEach((x) => {
    const mal = !x.dentroPropio || x.invasores.length;
    if (mal) fallos++;
    console.log("  " + (mal ? "✗" : "✓") + " " + x.n.padEnd(18) +
      (x.dentroPropio ? "el rótulo cae dentro" : "EL RÓTULO CAE FUERA DE SU FORMA") +
      (x.invasores.length ? "   y también dentro de: " + x.invasores.join(", ") : ""));
  });
  if (r.cerca.length) { fallos += r.cerca.length; r.cerca.forEach((c) => console.log("  ✗ rótulos que se pisarían: " + c)); }
  else console.log("  ✓ ningún par de rótulos se pisa");

  await b.close(); srv.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  los 12 rótulos del mapa caen donde deben");
  process.exit(fallos ? 1 : 0);
})();
