// ver-mapas-l8.js — dibuja el tablero de la R1 del Libro 8 con las chinchetas
// encima, para MIRAR que cada una cae sobre su accidente antes de construir.
// No es parte del juego.
//
// ⚠ EN LA MAQUINA DE LA AUTORA NO SIRVE: page.screenshot falla con "Unable to
//   capture screenshot" hasta en una pagina vacia. Para comprobar que las
//   chinchetas estan donde deben, usar .planning/comprobar-pines-l8.js, que lo
//   mide con isPointInFill en vez de mirar un PNG.
//   node .planning/ver-mapas-l8.js
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const src = fs.readFileSync(path.join(__dirname, "mapas-l8-generados.js"), "utf8");
const M = new Function(src + "\nreturn J11_L8_MAPA;")();

const ROT = {
  rocosas: "Rocosas", andes: "Andes", sierraMadre: "S. Madre", patagonia: "Patagonia",
  misisipi: "Misisipi", amazonas: "Amazonas", orinocoRio: "Orinoco", parana: "Parana",
  michigan: "Michigan", superior: "Superior", titicaca: "Titicaca",
  mckinley: "McKinley", aconcagua: "Aconcagua", tajumulco: "Tajumulco",
  atlantico: "Atlantico", pacifico: "Pacifico", artico: "Artico", caribe: "Caribe",
};

const relieve = Object.values(M.relieve).map((d) => `<path d="${d}" fill="#6b5a3e" opacity="0.55"/>`).join("");
const rios = Object.values(M.rios).map((d) => `<path d="${d}" fill="none" stroke="#2e86c8" stroke-width="1.6"/>`).join("");
const lagos = Object.values(M.lagos).map((d) => `<path d="${d}" fill="#2e86c8"/>`).join("");
const pines = Object.entries(M.pines).map(([k, p]) =>
  `<circle cx="${p.x}" cy="${p.y}" r="5" fill="#ff3b3b" stroke="#fff" stroke-width="1.5"/>` +
  `<text x="${p.x + 7}" y="${p.y + 4}" font-size="11" font-family="sans-serif" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke">${ROT[k] || k}</text>`
).join("");

const html = `<!doctype html><meta charset="utf-8"><body style="margin:0;background:#0b1430">
<svg width="${M.w}" height="${M.h}" viewBox="0 0 ${M.w} ${M.h}">
  <rect width="${M.w}" height="${M.h}" fill="#10306b"/>
  <path d="${M.tierra}" fill="#d8cfae" stroke="#8d7f5c" stroke-width="0.5"/>
  ${relieve}${rios}${lagos}${pines}
</svg></body>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 900, height: 600 }, deviceScaleFactor: 2 });
  await p.setContent(html);
  const out = path.join(__dirname, "qa-screenshots", "l8t4-mapa.png");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await p.screenshot({ path: out, clip: { x: 0, y: 0, width: M.w, height: M.h } });
  await b.close();
  console.log("OK  " + out);
})();
