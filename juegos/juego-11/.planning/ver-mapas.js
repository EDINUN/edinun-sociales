// ver-mapas.js — captura los mapas generados para mirarlos antes de construir encima.
// No es parte del juego: es un control de que los datos de Natural Earth salieron bien.
//   node .planning/ver-mapas.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

// El generado es un bloque de `const`s sueltas (se pega tal cual en game-screens.jsx),
// así que para leerlo aquí se ejecuta y se devuelven los nombres que interesan.
const src = fs.readFileSync(path.join(__dirname, "mapas-generados.js"), "utf8");
const NOMBRES = [
  "J11_GLOBO_R", "J11_GLOBO_AM", "J11_GLOBO_GR", "J11_ECU_GLOBO",
  "J11_MUNDO_W", "J11_MUNDO_H", "J11_MUNDO_RESTO",
  "J11_PIEZA", "J11_PIEZA_CAJA", "J11_INTRUSO", "J11_INTRUSO_CAJA",
  "J11_SA_W", "J11_SA_H", "J11_SA_D", "J11_SA_ROT", "J11_ANDES",
];
const M = new Function(src + "\nreturn {" + NOMBRES.join(",") + "};")();
const R = M.J11_GLOBO_R;
const AM = M.J11_GLOBO_AM, GR = M.J11_GLOBO_GR, ECU = M.J11_ECU_GLOBO;
const MW = M.J11_MUNDO_W, MH = M.J11_MUNDO_H;
const RESTO = M.J11_MUNDO_RESTO;
const PZ = M.J11_PIEZA, IN = M.J11_INTRUSO;

// Las cinco franjas de clima del dibujo de la p. 114, en el globo ortográfico:
// un paralelo de latitud f cae en la recta horizontal y = R - R*sin(f).
const y = (f) => R - R * Math.sin((f * Math.PI) / 180);
const franjas = [
  [-90, -66.5, "#bcdcf2"], [-66.5, -23.5, "#cfe9c8"], [-23.5, 23.5, "#f6e7a8"],
  [23.5, 66.5, "#cfe9c8"], [66.5, 90, "#bcdcf2"],
];

const globo = (d, titulo) => `
<figure><figcaption>${titulo}</figcaption>
<svg width="300" height="300" viewBox="0 0 ${2 * R} ${2 * R}">
  <defs><clipPath id="c${titulo.replace(/\W/g, "")}"><circle cx="${R}" cy="${R}" r="${R}"/></clipPath></defs>
  <g clip-path="url(#c${titulo.replace(/\W/g, "")})">
    ${franjas.map(([a, b, col]) => `<rect x="0" y="${y(b)}" width="${2 * R}" height="${y(a) - y(b)}" fill="${col}"/>`).join("")}
    <path d="${d}" fill="#6f8f6a" stroke="#4e6a4a" stroke-width="0.5"/>
    ${titulo.includes("América") ? `<path d="${ECU}" fill="#e8a33d" stroke="#8a5a12" stroke-width="0.6"/>` : ""}
    ${[66.5, 23.5, 0, -23.5, -66.5].map((f) => `<line x1="0" y1="${y(f)}" x2="${2 * R}" y2="${y(f)}" stroke="${f === 0 ? "#c0392b" : "#555"}" stroke-width="${f === 0 ? 1.4 : 0.7}" stroke-dasharray="${f === 0 ? "" : "4 3"}"/>`).join("")}
  </g>
  <circle cx="${R}" cy="${R}" r="${R}" fill="none" stroke="#2b4a5e" stroke-width="2"/>
</svg></figure>`;

// ⚠ A TAMAÑO REAL: así se ve si la pieza se puede agarrar de verdad en el carril.
// El trazo crema es el BORDE DE PAPEL RECORTADO: además de dar el aire del
// recortable del cuaderno, une las islas del Caribe en una sola pieza agarrable.
const BORDE = 4;
const pieza = (d, k) => {
  const n = d.match(/-?\d+\.?\d*/g).map(Number);
  let a = 1e9, b = 1e9, c = -1e9, e = -1e9;
  for (let i = 0; i < n.length; i += 2) {
    a = Math.min(a, n[i]); c = Math.max(c, n[i]);
    b = Math.min(b, n[i + 1]); e = Math.max(e, n[i + 1]);
  }
  const m = BORDE + 1, w = c - a + 2 * m, h = e - b + 2 * m;
  return `<figure><figcaption>${k} · ${Math.round(w)}×${Math.round(h)} px</figcaption>
<svg width="${w}" height="${h}" viewBox="${a - m} ${b - m} ${w} ${h}">
<path d="${d}" fill="#e9e2d0" stroke="#e9e2d0" stroke-width="${BORDE * 2}" stroke-linejoin="round" stroke-linecap="round"/>
<path d="${d}" fill="#3f7f5f" stroke="#1d4435" stroke-width="0.8"/></svg></figure>`;
};

const html = `<!doctype html><meta charset="utf-8">
<style>body{background:#0d1b26;color:#cfe;font:13px system-ui;margin:16px}
figure{display:inline-block;margin:8px;text-align:center}figcaption{font-size:11px;margin-bottom:4px}
svg{background:#123;border:1px solid #2b4a5e}h2{font-size:14px;margin:18px 0 4px}</style>
<h2 style="display:none">R1 · globo (franjas de clima + las 6 lineas de la p. 114)</h2>

<h2 style="display:none">R3 · tablero ${MW}x${MH} con las tres piezas puestas</h2>
<figure style="display:none"><figcaption>armado</figcaption><svg width="${MW}" height="${MH}" viewBox="0 0 ${MW} ${MH}">
<rect width="${MW}" height="${MH}" fill="#16394f"/>
<path d="${RESTO}" fill="#4a5a63" stroke="#2b3b44" stroke-width="0.6"/>
<path d="${PZ.norte}" fill="#5f8f6f" stroke="#24402f" stroke-width="0.8"/>
<path d="${PZ.central}" fill="#c98a4b" stroke="#6d4420" stroke-width="0.8"/>
<path d="${PZ.sur}" fill="#7a6fb0" stroke="#372f5c" stroke-width="0.8"/>
</svg></figure>
<h2 style="display:none">piezas sueltas</h2>
<div style="display:none">
${Object.keys(PZ).map((k) => pieza(PZ[k], k)).join("")}
${Object.keys(IN).map((k) => pieza(IN[k], "intruso " + k)).join("")}
</div>
<h2>R2 · América del Sur ${M.J11_SA_W}×${M.J11_SA_H} con la cordillera real</h2>
<figure><figcaption>los 13 países del libro + el polígono ANDES</figcaption>
<svg width="${M.J11_SA_W}" height="${M.J11_SA_H}" viewBox="0 0 ${M.J11_SA_W} ${M.J11_SA_H}">
<rect width="${M.J11_SA_W}" height="${M.J11_SA_H}" fill="#16394f"/>
${Object.keys(M.J11_SA_D).map((k) => `<path d="${M.J11_SA_D[k]}" fill="${["ven","col","ecu","per","bol","chl","arg"].includes(k) ? "#5f8f6f" : "#4a5a63"}" stroke="#15291f" stroke-width="0.7"/>`).join("")}
<path d="${M.J11_ANDES}" fill="#a9754a" opacity="0.85" stroke="#5e3c22" stroke-width="0.6"/>
${Object.keys(M.J11_SA_ROT).filter((k) => M.J11_SA_ROT[k]).map((k) => `<text x="${M.J11_SA_ROT[k][0]}" y="${M.J11_SA_ROT[k][1]}" fill="#fff" font-size="8" font-family="system-ui" text-anchor="middle" style="paint-order:stroke" stroke="#0a1a24" stroke-width="2.5">${k.toUpperCase()}</text>`).join("")}
</svg></figure>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1180, height: 900 } });
  const tmp = path.join(__dirname, "_preview.html");
  fs.writeFileSync(tmp, html);
  await p.goto("file:///" + tmp.split(path.sep).join("/"));
  await p.waitForTimeout(600);
  const out = process.argv[2] || path.join(__dirname, "mapas-preview.png");
  await p.screenshot({ path: out });
  await b.close();
  console.log("captura:", out);
})();
