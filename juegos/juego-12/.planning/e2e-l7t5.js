// E2E del Libro 7 · Tema 5 ("Transformaciones en los siglos XX y XXI"): juega el tema
// entero dos veces, una acertando todo y otra fallando, y comprueba las estrellas, el
// revelado de las tres rondas y que no haya errores de consola.
//
// Esperado perfecto: R1 3 ⭐ (hechos) · R2 4 ⭐ (enlaces) · R3 3 ⭐ (apellidos) = **10**.
// Esperado fallado: **0 ⭐** en las tres.
//
// ⚠ La clave va ESCRITA AQUI, no leida del juego: si se lee del propio juego, el test se
// da la razon a si mismo.
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8941;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

// ── CLAVES (copiadas a mano del bloque L7T5) ──
const ANIOS = [1945, 1948, 1989, 1990, 1991, 1994, 1999, 2007, 2008];
// Trozo de texto del hecho -> su anio.
const HECHOS = [
  ["Segunda Guerra Mundial", 1945],
  ["apartheid en Sudáfrica", 1948],
  ["Muro de Berlín", 1989],
  ["Alemania se reunifica", 1990],
  ["URSS se desintegra", 1991],
  ["elecciones democráticas", 1994],
  ["feriado bancario", 1999],
  ["remesas llegan", 2007],
  ["Constitución de Montecristi", 2008],
];
// R2: el orden de la cadena de la p.94, de la quiebra a las remesas.
const CADENA = ["Quiebran las empresas", "Se pierden los empleos", "Baja el poder de compra", "Sube el costo", "Congelan los depósitos", "Más de un millón", "450 000 ecuatorianos", "Llegan las remesas"];
// R3: trozo de pista -> apellido.
const PISTAS = [
  ["paz definitiva con Perú", "MAHUAD"], ["feriado bancario y la dolarización", "MAHUAD"],
  ["asumió la presidencia cuando cayó", "NOBOA"], ["oleoducto de crudos pesados", "NOBOA"],
  ["forajidos", "GUTIERREZ"], ["coronel que venció", "GUTIERREZ"],
  ["refundar el país", "PALACIO"], ["FEISEH", "PALACIO"],
  ["Montecristi", "CORREA"], ["All you need is Ecuador", "CORREA"],
  ["Las Manuelas", "MORENO"], ["octubre de 2019", "MORENO"],
  ["9-100", "LASSO"], ["muerte cruzada", "LASSO"],
];

const estrellas = (p) => p.evaluate(() => {
  const d = Array.from(document.querySelectorAll("div")).find((x) => /^⭐\s*\d+$/.test(x.textContent.trim()));
  return d ? parseInt(d.textContent.replace(/\D/g, ""), 10) : -1;
});
function clave(tabla, texto) {
  const f = tabla.filter((x) => texto.indexOf(x[0]) >= 0)[0];
  if (!f) throw new Error("No reconozco: " + texto.slice(0, 70));
  return f[1];
}

async function abrirTema(p) {
  // ⚠ 60 s: en frio el navegador baja React + Babel Standalone (~3 MB) del CDN.
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Los siglos XX y XXI')");
  await p.waitForSelector("button:has-text('ENTRAR')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(500);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(700); }
}
async function verificar(p) { await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(900); }

// ── R1 · la rueda del siglo (girar el dial) ──
async function r1(p, bien) {
  await p.waitForSelector("text=¿En qué año pasó cada hecho?");
  for (let n = 0; n < 3; n++) {
    const d = await p.evaluate(() => {
      const el = document.querySelector('[data-qa="dial"]');
      const r = el.getBoundingClientRect();
      const txt = document.querySelector('[data-qa="hecho"]').textContent;
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, rad: r.width / 2, txt: txt };
    });
    let i = ANIOS.indexOf(clave(HECHOS, d.txt));
    if (!bien) i = (i + 1) % ANIOS.length;      // ⚠ desplazar 1 mantiene los 3 anios DISTINTOS
    const a = ((-90 + (i * 360) / ANIOS.length) * Math.PI) / 180;
    const rr = d.rad * (92 / 108);              // radio de las muescas sobre el radio del dial
    await p.mouse.click(d.cx + rr * Math.cos(a), d.cy + rr * Math.sin(a));
    await p.waitForTimeout(200);
  }
  const falta = await p.$("text=/Falta \\d* ?hecho/");
  if (falta) throw new Error("R1: quedaron hechos sin año");
  await verificar(p);
  const rev = await p.$('[data-qa="era"]');
  if (bien && rev) throw new Error("R1 perfecta: salió un 'ERA', o sea un fallo");
  if (!bien && !rev) throw new Error("R1 fallada: no se reveló el año correcto");
}

// ── R2 · la ruta de la crisis (trazar sin levantar el dedo) ──
async function r2(p, bien) {
  await p.waitForSelector("text=¿Qué llevó a tanta gente a salir del país?");
  const cajas = await p.evaluate(() => Array.from(document.querySelectorAll('[data-qa="casilla"]')).map((e) => {
    const r = e.getBoundingClientRect();
    return { t: e.textContent, x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }));
  if (cajas.length !== 5) throw new Error("R2: salieron " + cajas.length + " casillas, no 5");
  // Orden correcto = el de la cadena del libro, filtrado a las que tocaron.
  const orden = CADENA.map((t) => cajas.filter((c) => c.t.indexOf(t) >= 0)[0]).filter(Boolean);
  if (orden.length !== 5) throw new Error("R2: no reconocí las 5 casillas");
  const ruta = bien ? orden : [orden[0]].concat(orden.slice(1).reverse());
  // ⚠ El dedo viaja por el PASILLO entre las dos filas y entra en cada casilla en
  //   vertical. En linea recta de una casilla a otra se cruza la del medio y se engancha
  //   sola: el test medía entonces una ruta que nadie trazó (salían estrellas de más en
  //   la partida fallada). El pasillo es el punto medio entre los centros de las dos filas.
  const ys = Array.from(new Set(cajas.map((c) => Math.round(c.y)))).sort((u, v) => u - v);
  const pasillo = (ys[0] + ys[ys.length - 1]) / 2;
  await p.mouse.move(ruta[0].x, ruta[0].y);
  await p.mouse.down();
  for (let i = 1; i < ruta.length; i++) {
    await p.mouse.move(ruta[i - 1].x, pasillo, { steps: 4 });
    await p.mouse.move(ruta[i].x, pasillo, { steps: 6 });
    await p.mouse.move(ruta[i].x, ruta[i].y, { steps: 4 });
    await p.waitForTimeout(90);
  }
  await p.mouse.up();
  const falta = await p.$("text=/faltan? \\d* ?casilla/");
  if (falta) throw new Error("R2: la línea no enganchó las 5 casillas");
  await verificar(p);
  const dorado = await p.$("text=La línea");
  if (!dorado) throw new Error("R2: no salió la línea del revelado");
}

// ── R3 · buscador 1999 (teclear el apellido) ──
async function r3(p, bien) {
  await p.waitForSelector("text=¿De qué presidente habla la pista?");
  // ⚠ UN SOLO presidente desde el 2026-11-30 (antes eran tres seguidos).
  for (let n = 0; n < 1; n++) {
    const pista = await p.evaluate(() => {
      const d = Array.from(document.querySelectorAll("div")).filter((x) => x.children.length === 0 && x.textContent.indexOf("«") === 0);
      return d.length ? d[d.length - 1].textContent : "";
    });
    let r = clave(PISTAS, pista);
    if (!bien) r = r.split("").reverse().join("");
    for (const c of r.split("")) {
      await p.click('[data-qa="tecla"]:text-is("' + c + '")');
      await p.waitForTimeout(70);
    }
    await p.waitForTimeout(400);
  }
  const falta = await p.$("text=/faltan? \\d* ?apellido/");
  if (falta) throw new Error("R3: quedaron apellidos sin escribir");
  await verificar(p);
  const rev = await p.$('[data-qa="era"]');
  if (bien && rev) throw new Error("R3 perfecta: salió un 'ERA'");
  if (!bien && !rev) throw new Error("R3 fallada: no se reveló el apellido correcto");
}

(async () => {
  await new Promise((r) => srv.listen(PORT, r));
  const br = await chromium.launch();
  let fallos = 0;
  for (const bien of [true, false]) {
    const ctx = await br.newContext({ viewport: { width: 1280, height: 800 } });
    const p = await ctx.newPage();
    const errores = [];
    p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("Failed to load resource") < 0) errores.push(m.text()); });
    await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html");
    await abrirTema(p);
    await r1(p, bien); await p.waitForTimeout(2600);
    await r2(p, bien); await p.waitForTimeout(3800);   // ⚠ esta ronda va en `lento`
    await r3(p, bien);
    const e = await estrellas(p);                      // ⚠ leer YA: luego salta a resultados
    // 3 (rueda) + 4 (ruta) + 3 (buscador) = 10.
    // ⚠ El buscador pregunta UN SOLO presidente y aun así vale 3: la autora quiso
    // recuperar las 10 del tema sin tocar como se juega, asi que se cambio el PESO de la
    // ronda, no la mecanica. Con un solo caso es todo o nada: 3 o 0.
    const esperado = bien ? 10 : 0;
    const ok = e === esperado && !errores.length;
    if (!ok) fallos++;
    console.log((bien ? "PERFECTA" : "FALLADA ") + "  ⭐ " + e + " (esperado " + esperado + ")  " + (errores.length ? "errores: " + errores.join(" | ") : "sin errores de consola") + "  " + (ok ? "OK" : "X"));
    await ctx.close();
  }
  await br.close(); srv.close();
  console.log(fallos ? "\nX " + fallos + " de 2 partidas mal" : "\nOK las dos partidas");
  process.exit(fallos ? 1 : 0);
})();
