// gen-mapa-l10t2.js — el tablero de la R2 del Libro 10 · Tema 2, desde Natural Earth.
//
// ⚠ NUNCA dibujar un mapa a ojo ni generarlo como imagen. Todo lo que se pinta
// aqui sale de Natural Earth (dominio publico), capa admin-1 (estados).
//
//   node .planning/gen-mapa-l10t2.js <carpeta-con-los-geojson>
//
// Espera dentro de esa carpeta:
//   ne_10m_admin_1_states_provinces.geojson   (estados de EE. UU. y de Mexico)
//   ne_50m_admin_0_countries.geojson          (el contorno de los dos paises)
//
// ⚠ Los estados de MEXICO no existen en la capa de 50m: solo en la de 10m. Por
//   eso los dos lados salen de la MISMA capa de 10m, para que las fronteras
//   casen y no queden rendijas de oceano entre un estado y su vecino.
//
// Escribe .planning/mapa-l10t2-generado.js con:
//   J11_L10_MAPA = { w, h, resto, piezas: { nombre: {d, x, y, w, h, cx, cy} } }
//
// `resto` es el contexto (lo que no se toca) y `piezas` son los doce territorios
// que la ronda puede repartir. Cada pieza trae su propia caja para poder
// dibujarla SUELTA en el panel de Estados Unidos, no solo dentro del mapa.

const fs = require("fs");
const path = require("path");

const DIR = process.argv[2];
if (!DIR) { console.error("Uso: node gen-mapa-l10t2.js <carpeta-con-los-geojson>"); process.exit(1); }

function leer(n) {
  const p = path.join(DIR, n);
  if (!fs.existsSync(p)) { console.error("Falta " + p); process.exit(1); }
  return JSON.parse(fs.readFileSync(p, "utf8"));
}

// ── La ventana ─────────────────────────────────────────────────────────────
// Cubre el norte de Mexico y el suroeste de Estados Unidos: los territorios de
// los que habla el Tratado de Guadalupe Hidalgo (libro p. 46) y sus vecinos.
const LON0 = -125, LON1 = -96, LAT0 = 22, LAT1 = 43;
const W = 320;                                   // ancho logico del tablero
const KX = Math.cos(((LAT0 + LAT1) / 2) * Math.PI / 180);  // equirectangular
const esc = W / ((LON1 - LON0) * KX);
const H = Math.round((LAT1 - LAT0) * esc);

const px = (lon) => (lon - LON0) * KX * esc;
const py = (lat) => (LAT1 - lat) * esc;

// ── Los doce territorios que se reparten ───────────────────────────────────
// CEDIDOS: los cinco que la p. 46 nombra ENTEROS. Colorado, Kansas, Wyoming y
// Oklahoma quedan fuera a proposito: el libro dice "una PARTE de", y mover el
// estado entero seria decir algo que el libro no dice.
// ⚠ TEXAS tambien queda fuera: la p. 46 cuenta que se anexo en 1846, ANTES del
//   tratado, asi que no es un territorio cedido en el y meterlo confundiria.
const CEDIDOS = {
  "California": "California", "Nevada": "Nevada", "Utah": "Utah",
  "Arizona": "Arizona", "New Mexico": "Nuevo Mexico",
};
// SE QUEDAN: estados mexicanos de verdad, los de la misma franja del mapa.
const MEXICANOS = {
  "Baja California": "Baja California", "Sonora": "Sonora",
  "Chihuahua": "Chihuahua", "Coahuila": "Coahuila",
  "Nuevo León": "Nuevo Leon", "Tamaulipas": "Tamaulipas",
  "Sinaloa": "Sinaloa",
};

// ── Simplificado (Ramer-Douglas-Peucker) ───────────────────────────────────
function dist2(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  if (dx === 0 && dy === 0) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy);
  t = Math.max(0, Math.min(1, t));
  return (p[0] - (a[0] + t * dx)) ** 2 + (p[1] - (a[1] + t * dy)) ** 2;
}
function rdp(pts, tol) {
  if (pts.length < 3) return pts;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = dist2(pts[i], pts[0], pts[pts.length - 1]);
    if (d > max) { max = d; idx = i; }
  }
  if (max > tol * tol) return rdp(pts.slice(0, idx + 1), tol).slice(0, -1).concat(rdp(pts.slice(idx), tol));
  return [pts[0], pts[pts.length - 1]];
}

function anillos(geom) {
  if (geom.type === "Polygon") return [geom.coordinates];
  if (geom.type === "MultiPolygon") return geom.coordinates;
  return [];
}
const r1 = (n) => Math.round(n * 10) / 10;

// Convierte una geometria a un path SVG recortado a la ventana. `minArea` tira
// las islas diminutas, que a este tamano son motas de polvo que ensucian.
function aPath(geom, tol, minArea) {
  const trozos = [];
  anillos(geom).forEach((poly) => {
    poly.forEach((ring, i) => {
      let pts = ring.map((c) => [px(c[0]), py(c[1])]);
      // Fuera de la ventana: si el anillo entero queda fuera, ni se mira.
      const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
      if (Math.max(...xs) < -20 || Math.min(...xs) > W + 20) return;
      if (Math.max(...ys) < -20 || Math.min(...ys) > H + 20) return;
      pts = rdp(pts, tol);
      if (pts.length < 4) return;
      // Area (formula del zapatero) para descartar motas.
      let a = 0;
      for (let k = 0; k < pts.length - 1; k++) a += pts[k][0] * pts[k + 1][1] - pts[k + 1][0] * pts[k][1];
      if (Math.abs(a / 2) < (i === 0 ? minArea : minArea / 2)) return;
      trozos.push("M" + pts.map((p) => r1(p[0]) + " " + r1(p[1])).join("L") + "Z");
    });
  });
  return trozos.join("");
}

// El ANCLA de la pieza (donde va su rotulo) se muestrea del INTERIOR con
// trazado de rayo, igual que en el Libro 8: el centro de la caja de Baja
// California cae en el mar, y el de Sonora, en Chihuahua.
function dentro(pt, rings) {
  let d = false;
  rings.forEach((ring) => {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const xi = ring[i][0], yi = ring[i][1], xj = ring[j][0], yj = ring[j][1];
      if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) d = !d;
    }
  });
  return d;
}
function ancla(geom) {
  // El anillo exterior mas grande manda.
  let mejor = null, mejorA = 0;
  anillos(geom).forEach((poly) => {
    const ring = poly[0].map((c) => [px(c[0]), py(c[1])]);
    let a = 0;
    for (let k = 0; k < ring.length - 1; k++) a += ring[k][0] * ring[k + 1][1] - ring[k + 1][0] * ring[k][1];
    a = Math.abs(a / 2);
    if (a > mejorA) { mejorA = a; mejor = ring; }
  });
  if (!mejor) return null;
  const xs = mejor.map((p) => p[0]), ys = mejor.map((p) => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
  let best = null, bestD = -1;
  for (let i = 1; i < 24; i++) for (let j = 1; j < 24; j++) {
    const p = [x0 + ((x1 - x0) * i) / 24, y0 + ((y1 - y0) * j) / 24];
    if (!dentro(p, [mejor])) continue;
    // Se queda el punto mas lejos del borde: asi el rotulo no sale a caballo.
    let d = Infinity;
    for (let k = 0; k < mejor.length - 1; k++) d = Math.min(d, dist2(p, mejor[k], mejor[k + 1]));
    if (d > bestD) { bestD = d; best = p; }
  }
  return best;
}

function caja(d) {
  const nums = d.match(/-?\d+(\.\d+)?/g).map(Number);
  const xs = [], ys = [];
  for (let i = 0; i < nums.length; i += 2) { xs.push(nums[i]); ys.push(nums[i + 1]); }
  return { x: r1(Math.min(...xs)), y: r1(Math.min(...ys)), w: r1(Math.max(...xs) - Math.min(...xs)), h: r1(Math.max(...ys) - Math.min(...ys)) };
}

// ── A trabajar ─────────────────────────────────────────────────────────────
const adm1 = leer("ne_10m_admin_1_states_provinces.geojson");
const adm0 = leer("ne_50m_admin_0_countries.geojson");

const piezas = {};
const usados = new Set();
function meter(feat, rotulo, lado) {
  const d = aPath(feat.geometry, 0.55, 4);
  if (!d) { console.error("Sin trazo: " + rotulo); process.exit(1); }
  const a = ancla(feat.geometry);
  if (!a) { console.error("Sin ancla: " + rotulo); process.exit(1); }
  const c = caja(d);
  piezas[rotulo] = { d, lado, x: c.x, y: c.y, w: c.w, h: c.h, cx: r1(a[0]), cy: r1(a[1]) };
  usados.add(feat.properties.adm1_code);
}

adm1.features.forEach((f) => {
  const p = f.properties;
  if (p.admin === "United States of America" && CEDIDOS[p.name]) meter(f, CEDIDOS[p.name], "cedido");
  if (p.admin === "Mexico" && MEXICANOS[p.name]) meter(f, MEXICANOS[p.name], "mexicano");
});

const faltan = Object.values(CEDIDOS).concat(Object.values(MEXICANOS)).filter((n) => !piezas[n]);
if (faltan.length) { console.error("No aparecieron: " + faltan.join(", ")); process.exit(1); }

// El CONTEXTO: los dos paises enteros, en trazo basto, para que los territorios
// no floten en el vacio. Va DEBAJO de las piezas.
const resto = adm0.features
  .filter((f) => ["United States of America", "Mexico"].indexOf(f.properties.ADMIN) >= 0)
  .map((f) => aPath(f.geometry, 1.1, 12)).join("");

const salida =
  "// GENERADO por .planning/gen-mapa-l10t2.js — NO editar a mano.\n" +
  "// Natural Earth (dominio publico), capa admin-1 10m. Ventana " +
  LON0 + "/" + LON1 + " lon, " + LAT0 + "/" + LAT1 + " lat.\n" +
  "const J11_L10_MAPA = " + JSON.stringify({ w: W, h: H, resto, piezas }) + ";\n";

const destino = path.join(__dirname, "mapa-l10t2-generado.js");
fs.writeFileSync(destino, salida);
console.log("Escrito " + destino);
console.log("  lienzo " + W + "x" + H + ", " + Object.keys(piezas).length + " piezas, " + Math.round(salida.length / 1024) + " KB");
Object.keys(piezas).forEach((n) => {
  const p = piezas[n];
  console.log("  " + n.padEnd(18) + p.lado.padEnd(10) + "caja " + p.w + "x" + p.h + "  ancla " + p.cx + "," + p.cy);
});
