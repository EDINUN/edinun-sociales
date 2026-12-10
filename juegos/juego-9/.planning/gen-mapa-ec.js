// gen-mapa-ec.js — las 24 provincias del Ecuador, desde Natural Earth.
//
// NUNCA dibujar un mapa a ojo ni generarlo como imagen: no seria tocable por
// provincia. Todo lo que se pinta sale de Natural Earth (dominio publico),
// capa admin-1 (ne_10m_admin_1_states_provinces).
//
//   node .planning/gen-mapa-ec.js <carpeta-con-el-geojson>
//
// Escribe .planning/piezas/mapa-ec.jsx (es una PIEZA: va al bundle) con:
//   J9_EC_MAPA = { w, h, piezas: { nombre: { d, cx, cy, area } }, galapagos: {...} }
//
// Galapagos va en su propio recuadro, como en el mapa del libro: metidas en la
// misma proyeccion se comen media lamina de oceano.
const fs = require("fs");
const path = require("path");
const DIR = process.argv[2];
if (!DIR) { console.error("Uso: node gen-mapa-ec.js <carpeta-con-el-geojson>"); process.exit(1); }

const geo = JSON.parse(fs.readFileSync(path.join(DIR, "ne_10m_admin_1_states_provinces.geojson"), "utf8"));
const ec = geo.features.filter((f) => f.properties.admin === "Ecuador");
if (ec.length !== 24) { console.error("Se esperaban 24 provincias, llegaron " + ec.length); process.exit(1); }

// El nombre tal como lo escribe el libro (Natural Earth usa grafias en ingles).
const NOMBRE = {
  "Bolivar": "Bolívar", "Los Rios": "Los Ríos", "Manabi": "Manabí",
  "Sucumbios": "Sucumbíos", "Santo Domingo de los Tsáchilas": "Santo Domingo",
};
// ⚠ DEFECTO DE NATURAL EARTH, comprobado el 2026-12-09: en la capa de 10m los
// nombres de NAPO y TUNGURAHUA estan intercambiados. El poligono rotulado
// "Tungurahua" ocupa lon -78.44 a -77.03 (que es donde esta Napo) y el rotulado
// "Napo" ocupa lon -78.93 a -78.11 (que es Tungurahua). Sin este cambio el mapa
// le enseña a un chico de 11 anos dos provincias en el sitio equivocado.
const CAMBIADAS = { "Napo": "Tungurahua", "Tungurahua": "Napo" };

const ES_GALAPAGOS = (f) => f.properties.name === "Galápagos";

function anillos(f) {
  const g = f.geometry;
  return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
}
function caja(feats) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  feats.forEach((f) => anillos(f).forEach((p) => p.forEach((r) => r.forEach(([x, y]) => {
    if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
  }))));
  return { x0, y0, x1, y1 };
}
// Equirectangular corregida por la latitud media: a 0 grados apenas corrige,
// pero deja el pais con su proporcion real en vez de estirado.
function proyector(bb, ancho, alto, margen) {
  const k = Math.cos(((bb.y0 + bb.y1) / 2) * Math.PI / 180);
  const w = (bb.x1 - bb.x0) * k, h = bb.y1 - bb.y0;
  const s = Math.min((ancho - 2 * margen) / w, (alto - 2 * margen) / h);
  const dx = margen + ((ancho - 2 * margen) - w * s) / 2;
  const dy = margen + ((alto - 2 * margen) - h * s) / 2;
  return ([x, y]) => [ +(dx + (x - bb.x0) * k * s).toFixed(1), +(dy + (bb.y1 - y) * s).toFixed(1) ];
}
// Quita vertices que no mueven el trazo: el archivo pesa la mitad y se ve igual.
function ralo(puntos, eps) {
  const out = [puntos[0]];
  for (let i = 1; i < puntos.length; i++) {
    const a = out[out.length - 1], b = puntos[i];
    if (Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) >= eps) out.push(b);
  }
  if (out.length < 3) return puntos;
  return out;
}
function trazo(f, pr) {
  let d = "", cx = 0, cy = 0, n = 0, area = 0;
  anillos(f).forEach((poly) => poly.forEach((anillo, i) => {
    const pts = ralo(anillo.map(pr), EPS);
    if (pts.length < 3) return;
    d += "M" + pts.map((p) => p.join(" ")).join("L") + "Z";
    if (i === 0) {
      let a = 0, ax = 0, ay = 0;
      for (let j = 0; j < pts.length; j++) {
        const [x1, y1] = pts[j], [x2, y2] = pts[(j + 1) % pts.length];
        const cr = x1 * y2 - x2 * y1;
        a += cr; ax += (x1 + x2) * cr; ay += (y1 + y2) * cr;
      }
      if (Math.abs(a) > 1) { cx += ax / (3 * a); cy += ay / (3 * a); n++; area += Math.abs(a) / 2; }
    }
  }));
  return { d, cx: n ? +(cx / n).toFixed(1) : 0, cy: n ? +(cy / n).toFixed(1) : 0, area: Math.round(area) };
}

const W = 316, H = 344, WG = 74, HG = 46;
// Cuanto mas alto, mas ligero el archivo y mas basto el contorno. 1.0 es el
// punto donde ninguna provincia se desvia mas de un 15% de su tamano real.
const EPS = 1.0;
const tierra = ec.filter((f) => !ES_GALAPAGOS(f));
const prContinente = proyector(caja(tierra), W, H, 4);
const piezas = {};
tierra.forEach((f) => { const n0 = CAMBIADAS[f.properties.name] || f.properties.name;
  piezas[NOMBRE[n0] || n0] = trazo(f, prContinente); });

const gal = ec.filter(ES_GALAPAGOS);
const galapagos = trazo(gal[0], proyector(caja(gal), WG, HG, 3));

const salida =
  "// GENERADO por .planning/gen-mapa-ec.js desde Natural Earth (dominio publico),\n" +
  "// capa ne_10m_admin_1_states_provinces. NO editar a mano: volver a generarlo.\n" +
  "// Las 24 provincias del Ecuador. Galapagos va en su recuadro aparte, como en\n" +
  "// el mapa de la p. 79 del libro.\n" +
  "const J9_EC_MAPA = " + JSON.stringify({ w: W, h: H, wg: WG, hg: HG, piezas, galapagos }) + ";\n";
fs.writeFileSync(path.join(__dirname, "piezas", "mapa-ec.jsx"), salida);
const nombres = Object.keys(piezas);
console.log("provincias continentales:", nombres.length);
console.log(nombres.sort().join(" · "));
console.log("Galapagos aparte:", galapagos.d.length > 0 ? "si" : "NO");
console.log("peso:", Math.round(salida.length / 1024) + " KB");
