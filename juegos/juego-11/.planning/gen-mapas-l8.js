// gen-mapas-l8.js — paths SVG del Libro 8 · Tema 4, desde Natural Earth.
//
// ⚠ NUNCA dibujar un mapa a ojo ni generarlo como imagen. Todo lo que se pinta
// aqui sale de Natural Earth (dominio publico).
//
//   node .planning/gen-mapas-l8.js <carpeta-con-los-geojson>
//
// Espera dentro de esa carpeta:
//   ne_50m_admin_0_countries.geojson
//   ne_50m_rivers_lake_centerlines.geojson
//   ne_50m_lakes.geojson
//   ne_10m_geography_regions_polys.geojson
//   ne_50m_geography_regions_elevation_points.geojson
//
// Escribe .planning/mapas-l8-generados.js, que se concatena como una pieza mas
// de game-screens.jsx.
//
// Produce el tablero de la R1: America entera en equirectangular recortada a la
// ventana del continente, con el RELIEVE y los RIOS dibujados — porque la ronda
// se tiene que poder resolver MIRANDO (regla 18): la chincheta de un rio cae
// sobre un rio pintado y la de una cordillera sobre una cresta.
//
// Las CHINCHETAS no se colocan a ojo (regla 22): cada una sale del centro de la
// geometria real de su accidente. Las dos excepciones van marcadas abajo y son
// coordenadas publicadas, no estimaciones sobre el dibujo.

const fs = require("fs");
const path = require("path");

const DIR = process.argv[2];
if (!DIR) {
  console.error("Falta la carpeta con los geojson de Natural Earth.");
  process.exit(1);
}
const load = (n) => JSON.parse(fs.readFileSync(path.join(DIR, n + ".geojson"), "utf8"));

// ───────────────────────────────────────────── ventana y proyeccion
// Equirectangular simple. La ventana encuadra America entera; los grados de
// ancho y de alto guardan la misma proporcion que el lienzo para no deformar.
const LON0 = -168, LON1 = -32;   // 136 grados de ancho
const LAT1 = 80, LAT0 = -58;     // 138 grados de alto (hasta 80degN cabe el Artico; -58 deja ver Tierra del Fuego)
const W = 430, H = 436;          // 430/436 = 0,986 ~ 136/138 = 0,986

const px = (lon) => ((lon - LON0) / (LON1 - LON0)) * W;
const py = (lat) => ((LAT1 - lat) / (LAT1 - LAT0)) * H;
const r2 = (n) => Math.round(n * 10) / 10;

// ───────────────────────────────────────────── geometria -> path
function ringPath(ring, cerrar) {
  let d = "";
  let last = null;
  for (const [lon, lat] of ring) {
    const x = r2(px(lon)), y = r2(py(lat));
    // Quita vertices que caen en el mismo pixel: adelgaza el path sin cambiar
    // el dibujo a este tamanio.
    if (last && Math.abs(x - last[0]) < 0.4 && Math.abs(y - last[1]) < 0.4) continue;
    d += (d ? "L" : "M") + x + " " + y;
    last = [x, y];
  }
  return d ? d + (cerrar ? "Z" : "") : "";
}

function geomPath(geom, cerrar) {
  const t = geom.type;
  let d = "";
  if (t === "Polygon") geom.coordinates.forEach((r) => (d += ringPath(r, true)));
  else if (t === "MultiPolygon") geom.coordinates.forEach((p) => p.forEach((r) => (d += ringPath(r, true))));
  else if (t === "LineString") d += ringPath(geom.coordinates, false);
  else if (t === "MultiLineString") geom.coordinates.forEach((l) => (d += ringPath(l, false)));
  return d;
}

// Caja de la geometria en grados, para descartar lo que no se ve.
function bbox(geom) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  (function walk(c) {
    if (typeof c[0] === "number") {
      if (c[0] < x0) x0 = c[0]; if (c[0] > x1) x1 = c[0];
      if (c[1] < y0) y0 = c[1]; if (c[1] > y1) y1 = c[1];
    } else c.forEach(walk);
  })(geom.coordinates);
  return [x0, y0, x1, y1];
}
const enVentana = (g) => {
  const [x0, y0, x1, y1] = bbox(g);
  return x1 > LON0 && x0 < LON1 && y1 > LAT0 && y0 < LAT1;
};

// Centro de la geometria = media de sus vertices. Para formas alargadas
// (cordilleras, rios) cae encima de la propia forma, que es lo que hace falta
// para clavar la chincheta.
function centro(geom) {
  let sx = 0, sy = 0, n = 0;
  (function walk(c) {
    if (typeof c[0] === "number") { sx += c[0]; sy += c[1]; n++; }
    else c.forEach(walk);
  })(geom.coordinates);
  return [sx / n, sy / n];
}

// ───────────────────────────────────────────── 1. la tierra
// Todos los paises de America + Groenlandia, que entra en la ventana y sin ella
// el Artico queda vacio (igual que el mapa de la p. 94 la dibuja).
const paises = load("ne_50m_admin_0_countries");
const esAmerica = (p) =>
  p.REGION_UN === "Americas" || p.ADM0_A3 === "GRL" || p.NAME === "Greenland";
let tierra = "";
paises.features.forEach((f) => {
  const p = f.properties;
  if (!esAmerica(p)) return;
  if (!enVentana(f.geometry)) return;
  tierra += geomPath(f.geometry, true);
});

// ───────────────────────────────────────────── 2. el relieve
// Los nombres son los de Natural Earth; el rotulo que ve el chico es el del
// libro (pp. 94-96) y vive en game-screens.jsx, no aqui.
const regiones = load("ne_10m_geography_regions_polys");
const RELIEVE = {
  rocosas: ["ROCKY MOUNTAINS"],
  // El libro nombra "Cordillera de la Sierra Madre": en Natural Earth son tres
  // ramales con nombre propio. Van juntos como una sola mancha.
  sierraMadre: ["SIERRA MADRE OCCIDENTAL", "SIERRA MADRE ORIENTAL", "Sierra Madre del Sur"],
  apalaches: ["APPALACHIAN MTS."],
  mackenzie: ["MACKENZIE MTS."],
  altiplanoMex: ["ALTI-PLANICIE MEXICANA"],
  andes: ["ANDES"],
  patagonia: ["PATAGONIA"],
  matoGrosso: ["PLANALTO DO MATO GROSSO"],
  altiplanoBol: ["ALTIPLANO"],
  amazonia: ["AMAZON BASIN"],
  granChaco: ["GRAN CHACO", "CHACO AUSTRAL", "CHACO BOREAL"],
  orinoco: ["LLANOS"],
};
const relieve = {}, centrosRelieve = {};
for (const [clave, nombres] of Object.entries(RELIEVE)) {
  let d = "", acum = { sx: 0, sy: 0, n: 0 };
  nombres.forEach((nombre) => {
    regiones.features
      .filter((f) => (f.properties.NAME || "") === nombre)
      .forEach((f) => {
        d += geomPath(f.geometry, true);
        const [lon, lat] = centro(f.geometry);
        acum.sx += lon; acum.sy += lat; acum.n++;
      });
  });
  if (!d) { console.warn("  ⚠ relieve sin geometria:", clave, nombres.join(" / ")); continue; }
  relieve[clave] = d;
  centrosRelieve[clave] = [acum.sx / acum.n, acum.sy / acum.n];
}

// ───────────────────────────────────────────── 3. los rios
// Natural Earth parte cada rio en varios tramos con el mismo nombre: se juntan
// todos para que la chincheta caiga en el centro del rio entero, no de un trozo.
const riosNE = load("ne_50m_rivers_lake_centerlines");
const RIOS = {
  misisipi: "Mississippi",
  misuri: "Missouri",
  yukon: "Yukon",
  amazonas: "Amazonas",
  parana: "Paraná",
  orinocoRio: "Orinoco",
  madeira: "Madeira",
};
const rios = {}, centrosRios = {};
for (const [clave, nombre] of Object.entries(RIOS)) {
  let d = "", acum = { sx: 0, sy: 0, n: 0 };
  riosNE.features
    .filter((f) => (f.properties.name || "") === nombre)
    .forEach((f) => {
      if (!enVentana(f.geometry)) return;
      d += geomPath(f.geometry, false);
      let sx = 0, sy = 0, n = 0;
      (function walk(c) {
        if (typeof c[0] === "number") { sx += c[0]; sy += c[1]; n++; } else c.forEach(walk);
      })(f.geometry.coordinates);
      acum.sx += sx; acum.sy += sy; acum.n += n;
    });
  if (!d) { console.warn("  ⚠ rio sin geometria:", clave, nombre); continue; }
  rios[clave] = d;
  centrosRios[clave] = [acum.sx / acum.n, acum.sy / acum.n];
}

// ───────────────────────────────────────────── 4. los lagos
// ⚠ El LAGO DE MARACAIBO no esta en ne_50m_lakes (Natural Earth lo trata como
//   entrante de mar, no como lago), asi que NO entra en el banco de rotulos. En
//   su sitio va el lago SUPERIOR, que tambien lo nombra el libro (p. 94).
const lagosNE = load("ne_50m_lakes");
const LAGOS = {
  michigan: "Lake Michigan",
  superior: "Lake Superior",
  titicaca: "Lago Titicaca",
  nicaragua: "Lago de Nicaragua",
};
const lagos = {}, centrosLagos = {};
for (const [clave, nombre] of Object.entries(LAGOS)) {
  const f = lagosNE.features.find((x) => (x.properties.name || "") === nombre);
  if (!f) { console.warn("  ⚠ lago sin geometria:", clave, nombre); continue; }
  lagos[clave] = geomPath(f.geometry, true);
  centrosLagos[clave] = centro(f.geometry);
}

// ───────────────────────────────────────────── 5. las cumbres
const picosNE = load("ne_50m_geography_regions_elevation_points");
function pico(nombre) {
  const f = picosNE.features.find((x) => (x.properties.name || "") === nombre);
  return f ? f.geometry.coordinates.slice(0, 2) : null;
}
const PICOS = {
  // El libro lo llama "Monte McKinley"; Natural Earth usa el nombre oficial
  // actual, Denali. Es la misma montania.
  mckinley: pico("Denali"),
  aconcagua: pico("Cerro Aconcagua"),
  // ⚠ EXCEPCION 1: el TAJUMULCO (p. 95) no esta en ninguna capa de Natural
  //   Earth a esta escala. Va con su coordenada publicada, que es un dato, no
  //   una estimacion sobre el dibujo.
  tajumulco: [-91.903, 15.043],
};

// ───────────────────────────────────────────── 6. las aguas
// ⚠ EXCEPCION 2: un oceano no tiene geometria que centrar. Estos cuatro puntos
//   son mar abierto elegido dentro de la ventana, lejos de costa y de las demas
//   chinchetas. Son los unicos rotulos que no salen de una forma.
const AGUAS = {
  atlantico: [-45, 10],
  pacifico: [-125, 0],
  artico: [-135, 72],
  caribe: [-75.5, 15.5],
};

// ───────────────────────────────────────────── 7. las chinchetas
// 18 rotulos del banco de la R1. La clave la usa game-screens.jsx; el rotulo
// visible es el del libro.
const FUENTE = {
  rocosas: centrosRelieve.rocosas,
  andes: centrosRelieve.andes,
  sierraMadre: centrosRelieve.sierraMadre,
  patagonia: centrosRelieve.patagonia,
  misisipi: centrosRios.misisipi,
  amazonas: centrosRios.amazonas,
  orinocoRio: centrosRios.orinocoRio,
  parana: centrosRios.parana,
  michigan: centrosLagos.michigan,
  superior: centrosLagos.superior,
  titicaca: centrosLagos.titicaca,
  mckinley: PICOS.mckinley,
  aconcagua: PICOS.aconcagua,
  tajumulco: PICOS.tajumulco,
  atlantico: AGUAS.atlantico,
  pacifico: AGUAS.pacifico,
  artico: AGUAS.artico,
  caribe: AGUAS.caribe,
};
// ⚠ El CENTRO no sirve para las formas largas. La media de los vertices de los
//   Andes cae a 11 px del Aconcagua — que esta EN los Andes —, asi que las dos
//   chinchetas se pisaban y el ejercicio quedaba ambiguo. Para cordilleras y
//   rios la chincheta se elige entre los VERTICES REALES de su propia forma: el
//   que queda mas lejos de todo lo ya colocado. Sigue siendo un punto del dato
//   (regla 22), no una estimacion sobre el dibujo, y se recoloca solo si manana
//   cambia el banco.
const LARGOS = {
  rocosas: centrosRelieve.rocosas && RELIEVE.rocosas,
  andes: RELIEVE.andes,
  sierraMadre: RELIEVE.sierraMadre,
  patagonia: RELIEVE.patagonia,
  misisipi: RIOS.misisipi,
  amazonas: RIOS.amazonas,
  orinocoRio: RIOS.orinocoRio,
  parana: RIOS.parana,
};
// ⚠ Para una CORDILLERA los vertices no valen: estan en el BORDE del poligono y
//   la chincheta quedaba justo en la linea, que es tanto dentro como fuera (le
//   paso a la Patagonia). Para las manchas se muestrea el INTERIOR con una
//   rejilla y se comprueba cada punto con un trazado de rayo; asi la chincheta
//   siempre cae bien adentro.
function anillosPx(clave) {
  const anillos = [];
  RELIEVE[clave].forEach((nombre) =>
    regiones.features.filter((f) => (f.properties.NAME || "") === nombre).forEach((f) => {
      const g = f.geometry;
      const mete = (r) => anillos.push(r.map(([lon, lat]) => [px(lon), py(lat)]));
      if (g.type === "Polygon") g.coordinates.forEach(mete);
      else if (g.type === "MultiPolygon") g.coordinates.forEach((p) => p.forEach(mete));
    }));
  return anillos;
}
function dentro(anillos, x, y) {
  let c = false;
  for (const r of anillos)
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
    }
  return c;
}
function interiores(clave) {
  const anillos = anillosPx(clave);
  const pts = [];
  // Paso de 3 px: fino para que ninguna mancha estrecha (los Andes) se quede
  // sin candidatos, y barato a este tamanio.
  for (let x = 24; x < W - 24; x += 3)
    for (let y = 24; y < H - 24; y += 3)
      if (dentro(anillos, x, y)) pts.push([x, y]);
  return pts;
}

function vertices(clave) {
  const pts = [];
  const empuja = (geom) => {
    (function walk(c) {
      if (typeof c[0] === "number") pts.push(c); else c.forEach(walk);
    })(geom.coordinates);
  };
  if (RELIEVE[clave]) {
    RELIEVE[clave].forEach((nombre) =>
      regiones.features.filter((f) => (f.properties.NAME || "") === nombre).forEach((f) => empuja(f.geometry)));
  } else if (RIOS[clave]) {
    riosNE.features.filter((f) => (f.properties.name || "") === RIOS[clave])
      .forEach((f) => { if (enVentana(f.geometry)) empuja(f.geometry); });
  }
  return pts.filter((p) => p[0] > LON0 && p[0] < LON1 && p[1] > LAT0 && p[1] < LAT1);
}

const pines = {};
// Primero lo que no se puede mover: lagos, cumbres y aguas.
for (const [clave, ll] of Object.entries(FUENTE)) {
  if (LARGOS[clave]) continue;
  if (!ll) { console.warn("  ⚠ chincheta sin origen:", clave); continue; }
  pines[clave] = { x: r2(px(ll[0])), y: r2(py(ll[1])), lon: r2(ll[0]), lat: r2(ll[1]), fuente: "punto" };
}
// Despues las formas largas: cada una al punto mas despejado DE SU PROPIA forma
// (interior de la mancha para las cordilleras, trazo para los rios).
for (const clave of Object.keys(LARGOS)) {
  const esRelieve = !!RELIEVE[clave];
  const cand = esRelieve
    ? interiores(clave)
    : vertices(clave).map(([lon, lat]) => [px(lon), py(lat)]);
  if (!cand.length) { console.warn("  ⚠ chincheta sin candidatos:", clave); continue; }
  let mejor = null, mejorD = -1;
  for (const [x, y] of cand) {
    // Margen al borde del mapa: una chincheta pegada al canto no se puede soltar.
    if (x < 24 || x > W - 24 || y < 24 || y > H - 24) continue;
    let d = 1e9;
    for (const p of Object.values(pines)) d = Math.min(d, Math.hypot(x - p.x, y - p.y));
    if (d > mejorD) { mejorD = d; mejor = [x, y]; }
  }
  if (!mejor) { console.warn("  ⚠ chincheta sin sitio:", clave); continue; }
  pines[clave] = { x: r2(mejor[0]), y: r2(mejor[1]), fuente: esRelieve ? "interior" : "trazo" };
}

// ⚠ CHINCHETAS QUE NO PUEDEN COINCIDIR en una partida. No se mide la distancia
//   entre los puntos sino el solape de sus PASTILLAS, que es lo que de verdad se
//   pisa: cada chincheta puede llegar a mostrar dos rotulos, el que puso el
//   chico (encima) y el verde del revelado (debajo), asi que su huella va de
//   y-21 a y+29 y mide PASTILLA_W de ancho.
//
//   Medir el punto y no la huella fue un error real: el generador daba "ninguna
//   pareja a menos de 46 px" y aun asi espacios-l8t4.js encontro Sierra Madre
//   pisando al Misisipi y el Orinoco pisando al Atlantico.
const PASTILLA_W = 92, PASTILLA_ALTO = 50;
const claves = Object.keys(pines);
const juntas = [];
for (let i = 0; i < claves.length; i++)
  for (let j = i + 1; j < claves.length; j++) {
    const a = pines[claves[i]], b = pines[claves[j]];
    if (Math.abs(a.x - b.x) < PASTILLA_W && Math.abs(a.y - b.y) < PASTILLA_ALTO)
      juntas.push([claves[i], claves[j], Math.round(Math.hypot(a.x - b.x, a.y - b.y))]);
  }

// ───────────────────────────────────────────── salida
const out =
  "// mapas-l8-generados.js — GENERADO por .planning/gen-mapas-l8.js. No editar a mano.\n" +
  "// Fuente: Natural Earth (dominio publico). Equirectangular, ventana\n" +
  "// " + LON0 + "deg.." + LON1 + "deg de longitud y " + LAT1 + "deg.." + LAT0 + "deg de latitud, lienzo " + W + "x" + H + ".\n" +
  "// Las chinchetas salen del centro de la geometria real de cada accidente\n" +
  "// (excepciones documentadas en el generador: Tajumulco y los cuatro rotulos de agua).\n" +
  "const J11_L8_MAPA = " +
  JSON.stringify({ w: W, h: H, tierra, relieve, rios, lagos, pines, choques: juntas.map((p) => [p[0], p[1]]) }) +
  ";\n";
const destino = path.join(__dirname, "mapas-l8-generados.js");
fs.writeFileSync(destino, out, "utf8");

console.log("OK  " + destino);
console.log("    tierra " + tierra.length + " car · relieve " + Object.keys(relieve).length +
  " · rios " + Object.keys(rios).length + " · lagos " + Object.keys(lagos).length +
  " · chinchetas " + Object.keys(pines).length);
if (juntas.length) {
  console.log("    " + juntas.length + " parejas con las pastillas pisadas (no coinciden en una partida):");
  juntas.forEach(([a, b, d]) => console.log("      " + a + " <-> " + b + "  " + d + " px"));
} else {
  console.log("    ninguna pareja de pastillas se pisa");
}
