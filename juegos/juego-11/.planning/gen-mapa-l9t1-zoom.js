// gen-mapa-l9t1-zoom.js — la Gran Colombia DE CERCA, solo para la R1.
// con los PAÍSES por separado, para las rondas 1 y 3 del Libro 9 · Tema 1.
//
// ⚠ NUNCA dibujar un mapa a ojo ni generarlo como imagen (regla del repo). Todo
// sale de Natural Earth 50m admin_0_countries (dominio público).
//
//   node .planning/gen-mapa-l9t1.js <ruta-al-ne_50m_admin_0_countries.geojson>
//
// Escribe .planning/mapa-l9t1-zoom-generado.js con:
//   J11_L9_ZOOM = { w, h, paises:{ISO:d}, cajas, anclas, nombres, tocables }
//  son los países que el chico puede pintar en la R3; el resto es
// contexto para que el continente no se vea mutilado.
const fs = require("fs");

const SRC = process.argv[2];
if (!SRC) { console.error("Falta la ruta al geojson de Natural Earth."); process.exit(1); }
const geo = JSON.parse(fs.readFileSync(SRC, "utf8"));

// Ventana: de Alaska a la Patagonia. Equirectangular, la misma familia que el
// mapa de la R1, para que las dos rondas se lean igual.
// ⚠ Ventana CERRADA sobre la Gran Colombia. La R1 y la R3 tenían el mismo mapa
//   y la autora lo cazó: "¿por qué aparece el mismo mapa de la primera?". La R3
//   se queda con el mapa ancho (necesita vecinos de señuelo) y la R1 se acerca,
//   que además es lo que esa ronda necesita: se ve crecer la unión.
const LON0 = -84, LON1 = -58, LAT1 = 13.5, LAT0 = -6.5;
const W = 420;
const ESC = W / (LON1 - LON0);
const H = Math.round((LAT1 - LAT0) * ESC);

const px = ([lon, lat]) => [(lon - LON0) * ESC, (LAT1 - lat) * ESC];

// Los que se pueden tocar en la R3: los cuatro de la República de Colombia
// (Venezuela, Panamá, Colombia y Ecuador, p. 121) y sus vecinos de señuelo.
// ⚠ Costa Rica y Surinam NO entran: a Costa Rica la ventana la corta y su
//   rótulo se sale del mapa, y Surinam y Guyana son tan estrechos que sus dos
//   rótulos se pisan. Lo cazó espacios-l9t1.js en los tres viewports. Siguen
//   dibujados como contexto, pero no se pueden tocar.
const FICHA = ["PAN", "VEN", "COL", "ECU"];

function anillos(f) {
  const g = f.geometry;
  if (!g) return [];
  return g.type === "Polygon" ? [g.coordinates[0]]
    : g.type === "MultiPolygon" ? g.coordinates.map((p) => p[0]) : [];
}

// Anillos ya proyectados, recortados y ALIGERADOS. Sin aligerar, el mapa pesa
// 251 KB, que se inlinean en los dos HTML: se tira el punto que queda a menos de
// TOL px del anterior (el trazo no cambia a esta escala) y se redondea a 0,5 px.
// Se descarta el anillo que no llega a 1,5 px de lado (islotes) y el que cae
// fuera de la ventana — ojo: las Aleutianas y Guam pasan del antimeridiano y sin
// este recorte estiran la caja de EE. UU. a 789 px.
// Los diez países de la tabla van finos (la lupa los recorre); el resto de
// América es contexto y va más basto: así el mapa baja de 54 a ~30 KB, que es
// lo que decide si el HTML pasa de 500 KB y Babel se pone a quejarse.
const TOL = 1.5, TOL_RESTO = 4.2;
function anillosUtiles(f, tol) {
  const fuera = [];
  anillos(f).forEach((anillo) => {
    const pts = anillo.map(px);
    const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    if (x1 - x0 < 1.6 && y1 - y0 < 1.6) return;
    if (x1 < -2 || x0 > W + 2 || y1 < -2 || y0 > H + 2) return;
    // ⚠ A un país PEQUEÑO hay que aligerarlo menos, o se queda en tres puntos y
    //   desaparece del mapa: con una tolerancia fija de 2,6 px se esfumaban
    //   Belice, El Salvador, Jamaica, Puerto Rico, Bahamas y Trinidad, que sí
    //   salen en el libro. Se baja la tolerancia hasta que el contorno aguante.
    let ligero = [];
    for (let t = tol; t >= 0.25; t /= 2) {
      ligero = [];
      pts.forEach((p, i) => {
        const q = [Math.round(p[0] * 2) / 2, Math.round(p[1] * 2) / 2];
        const u = ligero[ligero.length - 1];
        if (i && u && Math.hypot(q[0] - u[0], q[1] - u[1]) < t) return;
        ligero.push(q);
      });
      if (ligero.length > 6) break;
    }
    if (ligero.length > 3) fuera.push(ligero);
  });
  return fuera;
}

function dPath(rs) {
  return rs.map((r) => r.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join("") + "Z").join("");
}

function caja(rs) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  rs.forEach((r) => r.forEach(([x, y]) => {
    x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
  }));
  return [x0, y0, x1 - x0, y1 - y0].map((v) => Math.round(v * 10) / 10);
}

// El ANCLA de un país (donde va su marca) NO puede ser el centro de su caja: la
// de EE. UU. abarca Alaska y su centro cae en Canadá. Se muestrea el INTERIOR
// con una rejilla, se comprueba cada punto con un trazado de rayo y se queda el
// más alejado del contorno — el mismo método que las chinchetas de la R1.
function dentro(rs, x, y) {
  let d = false;
  rs.forEach((r) => {
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
    }
  });
  return d;
}
function ancla(rs) {
  const [bx, by, bw, bh] = caja(rs);
  const paso = Math.max(1, Math.min(bw, bh) / 24);
  let mejor = null, mejorD = -1;
  for (let x = bx; x <= bx + bw; x += paso) {
    for (let y = by; y <= by + bh; y += paso) {
      if (!dentro(rs, x, y)) continue;
      let d = 1e9;
      rs.forEach((r) => r.forEach(([px2, py2]) => { d = Math.min(d, Math.hypot(px2 - x, py2 - y)); }));
      if (d > mejorD) { mejorD = d; mejor = [Math.round(x * 10) / 10, Math.round(y * 10) / 10]; }
    }
  }
  return mejor || [bx + bw / 2, by + bh / 2];
}

// ⚠ TODOS los países de América van SUELTOS, no solo los diez de la tabla. La
//   autora probó la ronda y se quedó atascada: "no puedo seleccionar Ecuador".
//   Y tenía razón doble: con el resto del continente pintado de una pieza, el
//   Ecuador no existía para el juego, y además el trazado simplificado del Perú
//   se lo tragaba, así que la lupa decía "Perú" estando sobre Ecuador.
//   Ahora cada país se destapa con su nombre; la CIFRA solo la llevan los diez
//   que la tabla de la p. 97 publica (ninguna inventada, regla 10).
const america = geo.features.filter((f) => /America/.test(f.properties.CONTINENT || ""));
const paises = {}, cajas = {}, anclas = {}, nombres = {}, conCifra = [];
america.forEach((f) => {
  const iso = f.properties.ADM0_A3;
  const esFicha = FICHA.indexOf(iso) >= 0;
  const rs = anillosUtiles(f, esFicha ? TOL : TOL_RESTO);
  if (!rs.length) return;
  paises[iso] = dPath(rs);
  cajas[iso] = caja(rs);
  anclas[iso] = ancla(rs);
  nombres[iso] = f.properties.NAME_ES || f.properties.NAME;
  if (esFicha) conCifra.push(iso);
});

const faltan = FICHA.filter((k) => !paises[k]);
if (faltan.length) { console.error("No salieron del geojson: " + faltan.join(", ")); process.exit(1); }

const salida = "const J11_L9_ZOOM = " + JSON.stringify({ w: W, h: H, paises, cajas, anclas, nombres, tocables: conCifra }) + ";\n";
fs.writeFileSync(".planning/mapa-l9t1-zoom-generado.js", salida);
console.log("OK  " + W + "x" + H + " · " + Object.keys(paises).length + " países (" + conCifra.length + " tocables) · " + Math.round(salida.length / 1024) + " KB");
const falta = FICHA.filter((k) => conCifra.indexOf(k) < 0);
if (falta.length) { console.error("Sin geometría: " + falta.join(", ")); process.exit(1); }
conCifra.forEach((k) => console.log("   " + k + " " + nombres[k] + "  ancla " + anclas[k].join(", ")));
