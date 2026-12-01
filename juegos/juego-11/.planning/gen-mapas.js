// gen-mapas.js — genera los paths SVG de juego-11 a partir de Natural Earth.
//
// ⚠ NUNCA dibujar un mapa a ojo ni generarlo como imagen. Todo lo que se pinta en
// este juego sale de ne_50m_admin_0_countries (dominio público).
//
//   node .planning/gen-mapas.js <ruta-al-ne_50m_admin_0_countries.geojson>
//
// Escribe .planning/mapas-generados.js, que se pega a mano en game-screens.jsx.
//
// Produce:
//   R1  globo ortográfico en DOS centros, como los dos globos del cuaderno p. 103:
//       lon0 = -75 (América de frente, para los paralelos) y lon0 = 0 (para Greenwich).
//   R3  mapamundi equirectangular: el resto del mundo + las tres piezas de América
//       + las piezas intrusas.
//   R2  NO se genera aquí: reusa el mapa de América del Sur de juego-12 (mismo
//       Natural Earth, mismo repo), que ya trae los 12 países con sus rótulos.

const fs = require("fs");

const SRC = process.argv[2];
if (!SRC) {
  console.error("Falta la ruta al geojson de Natural Earth.");
  process.exit(1);
}
const geo = JSON.parse(fs.readFileSync(SRC, "utf8"));

// ─────────────────────────────────────────────────────────────── grupos
// Los tres bloques son los que nombra el libro (pp. 116-117), ni uno más ni uno menos.
const NORTE = ["CAN", "USA", "MEX"];
const CENTRAL = [
  "GTM", "BLZ", "HND", "SLV", "NIC", "CRI", "PAN",          // América Central, p. 117
  "CUB", "HTI", "DOM", "JAM", "PRI", "BHS",                  // el Caribe, p. 117
  "TTO", "ATG", "BRB", "DMA", "GRD", "KNA", "LCA", "VCT",    // Antillas menores ("entre otras")
];
const SUR = [
  "ARG", "BOL", "BRA", "CHL", "COL", "ECU", "GUY", "GUF",
  "PRY", "PER", "SUR", "URY", "VEN",
];
// Las intrusas NO son americanas y NO están en la ventana del tablero: así no hay
// forma de que una quede "casi bien" en algún sitio.
// ⚠ Groenlandia NO es intrusa: en el mapa de la p. 119 sale rotulada al lado de
// Canadá, así que va PINTADA EN EL FONDO. Ponerla como pieza castigaría a quien
// tiene buen instinto geográfico — el libro no la mete en ningún subcontinente,
// pero tampoco la saca del mapa.
const INTRUSOS = { aus: ["AUS"], jpn: ["JPN"], nzl: ["NZL"] };   // Madagascar salia en 16 px: no se agarra

const AMERICA = new Set([...NORTE, ...CENTRAL, ...SUR]);

function a3(f) {
  const p = f.properties;
  return p.ADM0_A3 || p.ISO_A3 || p.SU_A3;
}
function polys(f) {
  const g = f.geometry;
  if (!g) return [];
  return g.type === "Polygon" ? [g.coordinates] : g.coordinates;
}

// ─────────────────────────────────────────────── Douglas-Peucker (en el plano ya proyectado)
function dist2(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const L = dx * dx + dy * dy;
  if (L === 0) return (p[0] - a[0]) ** 2 + (p[1] - a[1]) ** 2;
  let t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L;
  t = Math.max(0, Math.min(1, t));
  const px = a[0] + t * dx, py = a[1] + t * dy;
  return (p[0] - px) ** 2 + (p[1] - py) ** 2;
}
function dp(pts, tol) {
  if (pts.length < 3) return pts;
  let max = 0, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = dist2(pts[i], pts[0], pts[pts.length - 1]);
    if (d > max) { max = d; idx = i; }
  }
  if (max > tol * tol) {
    return dp(pts.slice(0, idx + 1), tol).slice(0, -1).concat(dp(pts.slice(idx), tol));
  }
  return [pts[0], pts[pts.length - 1]];
}

function toPath(rings, tol, minArea) {
  let d = "";
  for (const ring of rings) {
    let pts = ring.filter((p) => p && isFinite(p[0]) && isFinite(p[1]));
    if (pts.length < 4) continue;
    // área aproximada: las islas minúsculas ensucian el path y no se ven
    let A = 0;
    for (let i = 0; i < pts.length - 1; i++) A += pts[i][0] * pts[i + 1][1] - pts[i + 1][0] * pts[i][1];
    if (Math.abs(A / 2) < minArea) continue;
    pts = dp(pts, tol);
    if (pts.length < 3) continue;
    d += "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L") + "Z";
  }
  return d;
}

// ─────────────────────────────────────────────────────── R1 · globo ortográfico
// Un paralelo de latitud φ cae en una recta HORIZONTAL (y = -R·sinφ) y un meridiano
// en una elipse: justo el dibujo de la p. 114. Por eso el globo va en SVG y no como
// imagen — hay que teñir los hemisferios en vivo al mover la línea.
const R = 150;
function ortho(lon0) {
  const l0 = (lon0 * Math.PI) / 180;
  return (lon, lat) => {
    const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
    const cosc = Math.cos(p) * Math.cos(l - l0);
    if (cosc < 0) return null;                       // cara oculta del globo
    return [R + R * Math.cos(p) * Math.sin(l - l0), R - R * Math.sin(p)];
  };
}
function globo(lon0, tol) {
  const proj = ortho(lon0);
  const rings = [];
  for (const f of geo.features) {
    if (a3(f) === "ATA") continue;                   // la Antártida solo ensucia el disco
    for (const poly of polys(f)) {
      for (const ring of poly) {
        let run = [];
        for (const [lon, lat] of ring) {
          const q = proj(lon, lat);
          if (q) run.push(q);
          else { if (run.length > 3) rings.push(run); run = []; }
        }
        if (run.length > 3) rings.push(run);
      }
    }
  }
  return toPath(rings, tol, 12);
}
function paisGlobo(lon0, cod, tol) {
  const proj = ortho(lon0);
  const rings = [];
  for (const f of geo.features) {
    if (a3(f) !== cod) continue;
    for (const poly of polys(f)) {
      for (const ring of poly) {
        const run = [];
        for (const [lon, lat] of ring) { const q = proj(lon, lat); if (q) run.push(q); }
        if (run.length > 3) rings.push(run);
      }
    }
  }
  return toPath(rings, tol, 0.5);
}

// ───────────────────────────────────────────── R3 · mapamundi equirectangular
// ⚠ AMPLIADO Y RECORTADO a la ventana que importa (regla 23 de la skill). Con el
// mundo entero a lo ancho del carril, América Central quedaba en 38 px: imposible
// de agarrar para un chico de 8 años y demasiado chica para enseñar su paisaje.
// La ventana va de 170° O a 5° O y de 83° N a 56° S: entra América completa y
// asoma un filo de Europa y África al otro lado del Atlántico, que es lo que da
// el "esto es el mundo" sin encoger el continente.
const LON_O = -170, LON_E = -5, LAT_N = 83, LAT_S = -56;
const ESC = 2.0;                                   // px por grado: con esta, las tres piezas caben en fila en el carril
const MW = Math.round((LON_E - LON_O) * ESC);
const MH = Math.round((LAT_N - LAT_S) * ESC);
function equi(lon, lat) {
  return [(lon - LON_O) * ESC, (LAT_N - lat) * ESC];
}
// `ventana` deja fuera los países que ni asoman por el recorte (todo Asia, el este
// de África…). Lo que asoma a medias NO se corta aquí: lo recorta el contenedor por
// CSS, que da un borde limpio y no inventa costas donde no las hay.
function mundo(filtro, tol, minArea, ventana) {
  const rings = [];
  for (const f of geo.features) {
    const c = a3(f);
    if (c === "ATA" || !filtro(c)) continue;
    if (ventana) {
      const b = f.bbox;
      if (b && (b[0] > LON_E || b[2] < LON_O || b[1] > LAT_N || b[3] < LAT_S)) continue;
    }
    for (const poly of polys(f)) {
      for (const ring of poly) {
        const run = [];
        for (const [lon, lat] of ring) {
          if (lat > LAT_N + 2 || lat < LAT_S - 2) continue;
          run.push(equi(lon, lat));
        }
        if (run.length > 3) rings.push(run);
      }
    }
  }
  return toPath(rings, tol, minArea);
}
// caja de una pieza, para saber dónde encaja en el hueco
function caja(d) {
  const nums = d.match(/-?\d+\.?\d*/g).map(Number);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < nums.length; i += 2) {
    x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]);
    y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]);
  }
  return [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)];
}

// ───────────────────────────────────── R2 · América del Sur + la cordillera
// Ventana propia, ajustada al subcontinente, para que quepa grande en el carril.
// ⚠ LA CORDILLERA TAMPOCO SE DIBUJA A OJO: sale del polígono "ANDES" (featurecla
// "Range/mtn") de ne_10m_geography_regions_polys, el mismo Natural Earth.
const SA_O = -82, SA_E = -33, SA_N = 13.5, SA_S = -56, SA_ESC = 4.9;
const SAW = Math.round((SA_E - SA_O) * SA_ESC);
const SAH = Math.round((SA_N - SA_S) * SA_ESC);
function sa(lon, lat) { return [(lon - SA_O) * SA_ESC, (SA_N - lat) * SA_ESC]; }

// Los 13 países que el libro nombra en América del Sur (p. 117). Guayana Francesa
// incluida: si falta, queda un agujero de océano entre Surinam y Brasil.
const SA_PAISES = {
  ven: "VEN", col: "COL", ecu: "ECU", per: "PER", bol: "BOL", chl: "CHL",
  arg: "ARG", bra: "BRA", guy: "GUY", sur: "SUR", guf: "FRA", pry: "PRY", ury: "URY",
};
// `caja` opcional [lonO, latS, lonE, latN] para quedarse con UNA parte de un país
// multipieza. ⚠ Hace falta para la Guayana Francesa: en Natural Earth no es un país,
// es un trozo de Francia (la parte 9 de su multipolígono), y pedir "FRA" a secas
// traería también Guadalupe y Martinica, que son del Caribe y no de América del Sur.
function paisSA(cod, tol, minArea, caja) {
  const rings = [];
  for (const f of geo.features) {
    if (a3(f) !== cod) continue;
    for (const poly of polys(f)) {
      for (const ring of poly) {
        if (caja) {
          const dentro = ring.some(([x, yy]) => x >= caja[0] && x <= caja[2] && yy >= caja[1] && yy <= caja[3]);
          if (!dentro) continue;
        }
        const run = [];
        for (const [lon, lat] of ring) {
          if (lat < SA_S - 4 || lon > SA_E + 4) continue;   // Pascua y el extremo austral
          run.push(sa(lon, lat));
        }
        if (run.length > 3) rings.push(run);
      }
    }
  }
  return toPath(rings, tol, minArea);
}
const GUF_CAJA = [-55, 1, -51, 6];
// Punto de rótulo: Natural Earth trae LABEL_X / LABEL_Y, que es donde el cartógrafo
// pone el nombre. Mejor que un centroide calculado, que en Chile cae en el mar.
function rotuloSA(cod) {
  for (const f of geo.features) {
    if (a3(f) !== cod) continue;
    const p = f.properties;
    if (typeof p.LABEL_X === "number" && typeof p.LABEL_Y === "number") {
      return sa(p.LABEL_X, p.LABEL_Y).map((n) => +n.toFixed(1));
    }
  }
  return null;
}
function andes(rutaPhys, tol) {
  if (!rutaPhys || !fs.existsSync(rutaPhys)) return "";
  const phys = JSON.parse(fs.readFileSync(rutaPhys, "utf8"));
  const rings = [];
  for (const f of phys.features) {
    if (String(f.properties.NAME || "").toUpperCase() !== "ANDES") continue;
    for (const poly of polys(f)) {
      for (const ring of poly) {
        const run = [];
        for (const [lon, lat] of ring) run.push(sa(lon, lat));
        if (run.length > 3) rings.push(run);
      }
    }
  }
  return toPath(rings, tol, 10);
}

// ─────────────────────────────────────────────────────────────── salida
const paisesSA = {}, rotulosSA = {};
for (const k of Object.keys(SA_PAISES)) {
  paisesSA[k] = paisSA(SA_PAISES[k], 0.8, 2, k === "guf" ? GUF_CAJA : null);
  // El punto de rótulo de Francia está en Europa: el de la Guayana se calcula del
  // centro de su propia caja.
  rotulosSA[k] = k === "guf"
    ? sa((GUF_CAJA[0] + GUF_CAJA[2]) / 2, (GUF_CAJA[1] + GUF_CAJA[3]) / 2).map((n) => +n.toFixed(1))
    : rotuloSA(SA_PAISES[k]);
}
const dAndes = andes(process.argv[3], 1.2);

const piezas = {
  norte: mundo((c) => NORTE.includes(c), 0.9, 8),
  central: mundo((c) => CENTRAL.includes(c), 0.45, 0.4),
  sur: mundo((c) => SUR.includes(c), 0.9, 8),
};
const intrusos = {};
for (const k of Object.keys(INTRUSOS)) intrusos[k] = mundo((c) => INTRUSOS[k].includes(c), 0.9, 4);

const out = [];
out.push("// ⚠ GENERADO por .planning/gen-mapas.js desde ne_50m_admin_0_countries");
out.push("// (Natural Earth, dominio público). NO editar a mano: volver a generarlo.");
out.push("// NUNCA dibujar un mapa a ojo ni generarlo como imagen.");
out.push("");
out.push("// ── R1 «La Mitad del Mundo» · globo ortográfico, radio " + R + " (caja " + 2 * R + "×" + 2 * R + ")");
out.push("// Dos centros, como los dos globos del cuaderno p. 103: América de frente para");
out.push("// los paralelos, y el meridiano 0 de frente para Greenwich.");
out.push("const J11_GLOBO_R = " + R + ";");
out.push("const J11_GLOBO_AM = " + JSON.stringify(globo(-75, 1.1)) + ";");
out.push("const J11_GLOBO_GR = " + JSON.stringify(globo(0, 1.1)) + ";");
out.push("// El Ecuador, para encenderlo al verificar y que se vea lo que dice el libro:");
out.push("// una parte pequeña al norte de la línea y la mayor parte al sur.");
out.push("const J11_ECU_GLOBO = " + JSON.stringify(paisGlobo(-75, "ECU", 0.35)) + ";");
out.push("");
out.push("// ── R2 «Baja por los Andes» · América del Sur, caja " + SAW + "×" + SAH);
out.push("const J11_SA_W = " + SAW + ";");
out.push("const J11_SA_H = " + SAH + ";");
out.push("const J11_SA_D = {");
for (const k of Object.keys(paisesSA)) out.push("  " + k + ": " + JSON.stringify(paisesSA[k]) + ",");
out.push("};");
out.push("// Punto de rótulo de cada país (LABEL_X/LABEL_Y de Natural Earth).");
out.push("const J11_SA_ROT = " + JSON.stringify(rotulosSA) + ";");
out.push("// La cordillera, del polígono ANDES de ne_10m_geography_regions_polys.");
out.push("const J11_ANDES = " + JSON.stringify(dAndes) + ";");
out.push("");
out.push("// ── R3 «Arma América» · mapamundi equirectangular recortado a " + LAT_N + "°N / " + LAT_S + "°S");
out.push("const J11_MUNDO_W = " + MW + ";");
 out.push("const J11_MUNDO_H = " + MH + ";");
out.push("const J11_MUNDO_RESTO = " + JSON.stringify(mundo((c) => !AMERICA.has(c), 1.3, 6, true)) + ";");
out.push("const J11_PIEZA = {");
for (const k of Object.keys(piezas)) out.push("  " + k + ": " + JSON.stringify(piezas[k]) + ",");
out.push("};");
out.push("const J11_PIEZA_CAJA = {");
for (const k of Object.keys(piezas)) out.push("  " + k + ": " + JSON.stringify(caja(piezas[k])) + ",");
out.push("};");
out.push("const J11_INTRUSO = {");
for (const k of Object.keys(intrusos)) out.push("  " + k + ": " + JSON.stringify(intrusos[k]) + ",");
out.push("};");
out.push("const J11_INTRUSO_CAJA = {");
for (const k of Object.keys(intrusos)) out.push("  " + k + ": " + JSON.stringify(caja(intrusos[k])) + ",");
out.push("};");
out.push("");

fs.writeFileSync(__dirname + "/mapas-generados.js", out.join("\n"));

const kb = (s) => (s.length / 1024).toFixed(1) + " KB";
console.log("globo América  ", kb(globo(-75, 1.1)));
console.log("globo Greenwich", kb(globo(0, 1.1)));
console.log("Ecuador        ", kb(J11_ECU_GLOBO = paisGlobo(-75, "ECU", 0.35)));
console.log("mundo resto    ", kb(mundo((c) => !AMERICA.has(c), 1.3, 6, true)));
for (const k of Object.keys(piezas)) console.log("pieza " + k.padEnd(9), kb(piezas[k]), "caja", caja(piezas[k]).join(" "));
for (const k of Object.keys(intrusos)) console.log("intruso " + k.padEnd(7), kb(intrusos[k]), "caja", caja(intrusos[k]).join(" "));
console.log("mapamundi", MW + "×" + MH);
