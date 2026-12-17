// e2e-l10t2.js — Libro 10 · Tema 2 "Países desarrollados y en vías de desarrollo".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10) y otra FALLADA a
// proposito, vigila la consola y las 404 en las dos, mide que cada ronda quepa
// en el carril de 470 x 462, comprueba que NADA se pinte de verde ni de rojo
// antes de ¡VERIFICAR! y que la ronda NO ENCOJA al revelar.
//   node .planning/e2e-l10t2.js
//
// ⚠ NADA de bancos copiados: los tres se leen del propio rondas-l10t2.jsx, asi
//   que no se pueden desincronizar (una copia desincronizada ya hizo fallar el
//   e2e del Libro 8).
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const SRC = fs.readFileSync(path.join(__dirname, "piezas", "rondas-l10t2.jsx"), "utf8");

function bloque(desde) {
  const i = SRC.indexOf(desde);
  if (i < 0) throw new Error("no encuentro " + desde);
  return SRC.slice(i, SRC.indexOf("\n];", i));
}
// R1: el ORDEN del arreglo es el orden bueno (piso 1 = indice 0).
const ETAPAS = (bloque("const J9_L10T2_ETAPAS").match(/id: "([a-z]+)"/g) || []).map((s) => s.slice(5, -1));
// R2: los ocho pares, con sus dos textos.
const PARES = [];
bloque("const J9_L10T2_PARES").split("\n").forEach((l) => {
  const m = l.match(/a: "([^"]+)", b: "([^"]+)"/);
  if (m) PARES.push([m[1], m[2]]);
});
// R3: cada cargamento y el muelle que lo recibe.
const CARGA = {};
bloque("const J9_L10T2_CARGA").split("{ id: ").forEach((t) => {
  const i = t.match(/^"([a-z]+)"/), h = t.match(/hacia: "([a-z]+)"/);
  if (i && h) CARGA[i[1]] = h[1];
});

let fallos = 0;
function ok(c, msg) { console.log((c ? "  OK " : "  ✗  ") + msg); if (!c) fallos++; }

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('Países y desarrollo')");
  await p.waitForTimeout(250);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(900);
}

async function encuadre(p) {
  return await p.evaluate(() => {
    const en = document.querySelector("[data-qa=enunciado]");
    if (!en) return null;
    const carril = en.closest("div[style*='position: absolute']");
    const caja = carril ? carril.getBoundingClientRect() : null;
    if (!caja) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    carril.querySelectorAll("*").forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (r.height >= caja.height - 2 && r.width >= caja.width - 2) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
      x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    });
    const esc = caja.height / 462;
    return { izq: (x0 - caja.left) / esc, der: (caja.right - x1) / esc, arr: (y0 - caja.top) / esc, aba: (caja.bottom - y1) / esc, alto: (y1 - y0) / esc };
  });
}

// Nada en VERDE ni en ROJO antes de ¡VERIFICAR!.
async function juicioPrematuro(p) {
  return await p.evaluate(() => {
    const sosp = [];
    const verde = (c) => /rgba?\(\s*(4[0-9]|5[0-9])\s*,\s*2[0-9][0-9]/.test(c);
    const rojo = (c) => /rgba?\(\s*2[45][0-9]\s*,\s*(10[0-9]|6[0-9])\s*,\s*(10[0-9]|6[0-9])/.test(c);
    document.querySelectorAll("[data-qa=enunciado]")[0].closest("div[style*='position: absolute']")
      .querySelectorAll("*").forEach((n) => {
        const c = getComputedStyle(n);
        if (verde(c.backgroundColor) || rojo(c.backgroundColor) || verde(c.borderTopColor) || rojo(c.borderTopColor)) {
          sosp.push((n.getAttribute("data-qa") || n.tagName.toLowerCase()) + " " + (n.textContent || "").trim().slice(0, 28));
        }
      });
    return Array.from(new Set(sosp));
  });
}

async function textos(p, sel) {
  return await p.$$eval(sel, (ns) => ns.map((n) => (n.textContent || "").trim()));
}

// ── Las tres rondas, por TOQUES (el respaldo que toda ronda tiene) ───────────
async function jugarR1(p, bien) {
  const fichas = await p.$$("[data-qa=ficha]");
  const ids = [];
  for (const f of fichas) ids.push(await f.getAttribute("data-id"));
  // Fallar a proposito: se colocan en el orden al reves.
  const orden = bien ? ids : ids.slice().reverse();
  const huecos = await p.$$("[data-qa=piso][data-piso]");
  const nHueco = [];
  for (const h of huecos) nHueco.push(parseInt(await h.getAttribute("data-n"), 10));
  for (let k = 0; k < orden.length; k++) {
    const id = orden[k];
    const piso = bien ? ETAPAS.indexOf(id) + 1 : nHueco[k];
    await p.click('[data-qa=ficha][data-id="' + id + '"]');
    await p.waitForTimeout(90);
    await p.click('[data-qa=piso][data-n="' + piso + '"]');
    await p.waitForTimeout(140);
  }
}
// ⚠ LA CARA DE LA MONEDA EMPIEZA POR SU EMOJI DE TEMA desde que la ronda
//   tiene color (2026-12-16), asi que comparar desde el primer caracter ya no
//   vale: hay que saltarse lo que no sea letra.
const sinIcono = (t) => t.replace(/^[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ¿¡]+/, "");

async function jugarR2(p, bien) {
  const monedas = (await textos(p, "[data-qa=moneda]")).map(sinIcono);
  for (let k = 0; k < monedas.length; k++) {
    const par = PARES.find((pr) => monedas[k].indexOf(pr[0]) === 0 || monedas[k].indexOf(pr[1]) === 0);
    if (!par) { console.log("  x  no reconozco la moneda: " + monedas[k].slice(0, 40)); fallos++; return; }
    const cara = monedas[k].indexOf(par[0]) === 0 ? par[0] : par[1];
    const reverso = cara === par[0] ? par[1] : par[0];
    // La bandeja cambia en cada vuelta: la ficha colocada sale de ella.
    const libres = await p.$$("[data-qa=suelta]");
    const claves = [], txts = [];
    for (const s2 of libres) { claves.push(await s2.getAttribute("data-clave")); txts.push((await s2.textContent()).trim()); }
    let i2 = txts.indexOf(reverso);
    if (!bien) { const j2 = txts.findIndex((t) => t !== reverso); i2 = j2 >= 0 ? j2 : i2; }
    if (i2 < 0) { console.log("  x  no encuentro el reverso: " + reverso.slice(0, 40)); fallos++; return; }
    await p.click(`[data-qa=suelta][data-clave="` + claves[i2] + `"]`);
    await p.waitForTimeout(90);
    await p.click("[data-qa=moneda] >> nth=" + k);
    await p.waitForTimeout(140);
  }
}
async function jugarR3(p, bien) {
  // Ya no se arrastra la caja: cuelga de la grua y se toca el muelle (respaldo
  // del gesto de conducirla). Se repite mientras quede algo colgado.
  for (let v = 0; v < 6; v++) {
    const g = await p.$("[data-qa=colgada]");
    if (!g) break;
    const id = await g.getAttribute("data-id");
    const debe = CARGA[id];
    const va = bien ? debe : (debe === "centro" ? "periferia" : "centro");
    await p.click(`[data-muelle="` + va + `"]`);
    await p.waitForTimeout(180);
  }
}

async function partida(p, bien, etiqueta) {
  console.log("\n— " + etiqueta + " —");
  const errores = [], faltan = [];
  // Ruido conocido y esperado: el aviso de Babel por el tamano del inline y el
  // counter.php, que en file:// no se puede pedir y cae a localStorage a proposito.
  const ruido = (t) => t.indexOf("BABEL") >= 0 || t.indexOf("counter.php") >= 0;
  p.on("console", (m) => { if (m.type() === "error" && !ruido(m.text())) errores.push(m.text()); });
  p.on("response", (r) => { if (r.status() === 404) faltan.push(r.url().split("/").pop()); });
  await entrar(p);

  const medidas = [];
  for (let r = 0; r < 3; r++) {
    // ⚠ EL ESTADO INICIAL TAMBIEN SE MIDE. Es el otro que la autora caza a ojo:
    //   con la bandeja llena la ronda es mas alta que con todo colocado.
    const inicial = await encuadre(p);
    ok(inicial && inicial.alto <= 462, "R" + (r + 1) + " el estado inicial cabe: " + (inicial ? inicial.alto.toFixed(0) : "?") + " de 462");
    const juega = [jugarR1, jugarR2, jugarR3][r];
    await juega(p, bien);
    const antes = await encuadre(p);
    const sosp = await juicioPrematuro(p);
    ok(sosp.length === 0, "R" + (r + 1) + " nada verde ni rojo antes de verificar" + (sosp.length ? ": " + sosp.join(" · ") : ""));
    await p.click("button:has-text('¡VERIFICAR!')");
    await p.waitForTimeout(700);
    const despues = await encuadre(p);
    medidas.push({ antes: antes, despues: despues });
    ok(antes && antes.alto <= 462, "R" + (r + 1) + " cabe en el carril: " + (antes ? antes.alto.toFixed(0) : "?") + " de 462");
    const encoge = antes && despues ? antes.alto - despues.alto : 0;
    ok(encoge <= 40, "R" + (r + 1) + " no encoge al revelar (" + encoge.toFixed(0) + " px)");
    // ⚠ Y TAMPOCO puede CRECERSE fuera del carril: al verificar la ronda se
    //   reparte otra vez y, si se pasa de 462, se sale por arriba y pisa el
    //   bloque RONDA. La primera version de esta sonda solo miraba el "antes".
    ok(despues && despues.alto <= 462, "R" + (r + 1) + " el revelado cabe: " + (despues ? despues.alto.toFixed(0) : "?") + " de 462");
    await p.waitForTimeout(5200); // el revelado + el cartel de 2 s
  }
  await p.waitForTimeout(1200);
  const nota = await p.evaluate(() => {
    const n = Array.from(document.querySelectorAll("*")).map((e) => (e.textContent || "").trim())
      .filter((t) => /^\d+\s*\/\s*10$/.test(t));
    return n.length ? n[0] : null;
  });
  // ⚠ La fallada NO tiene por que dar 0 clavado: la R1 se falla invirtiendo el
  // orden y con tres huecos uno puede caer bien de rebote. Lo que se exige es
  // que baje de verdad, no un cero exacto.
  const n10 = nota ? parseInt(nota, 10) : -1;
  ok(bien ? nota === "10 / 10" : (n10 >= 0 && n10 <= 3),
    "la nota es " + nota + (bien ? " (perfecta)" : " (fallada, se espera 0-3)"));
  // ⚠ EL REPORTE NO PUEDE SALIR EN BLANCO. El e2e miraba la nota y se olvidaba
  //   de la tabla: el tema mandaba pregunta/respuesta/correcta y el reporte lee
  //   emoji/a/userAnswer/correctAnswer, asi que las tres columnas salian vacias
  //   y nadie se entero hasta que la autora lo vio (2026-12-17).
  //   ⚠ Solo la PRIMERA tabla: la segunda es el reporte imprimible, que repite
  //     las mismas filas y hacia contar seis.
  const filas = await p.evaluate(() => {
    const t = document.querySelector("table tbody");
    if (!t) return [];
    return [...t.querySelectorAll("tr")].map((tr) =>
      [...tr.children].map((td) => td.textContent.trim()));
  });
  ok(filas.length === 3, "el reporte trae las 3 filas (trae " + filas.length + ")");
  filas.forEach((f2, i) => {
    ok(f2[1] && f2[1].length > 3, "fila " + (i + 1) + " dice la pregunta: «" + (f2[1] || "") .slice(0, 34) + "»");
    ok(f2[2] && f2[2].length > 0, "fila " + (i + 1) + " dice lo que toco");
    ok(f2[3] && f2[3].length > 0, "fila " + (i + 1) + " dice la correcta");
  });

  ok(errores.length === 0, "consola limpia" + (errores.length ? ": " + errores.slice(0, 2).join(" | ") : ""));
  ok(faltan.length === 0, "sin 404" + (faltan.length ? ": " + Array.from(new Set(faltan)).join(", ") : ""));
  return medidas;
}

(async () => {
  console.log("Bancos leidos del .jsx: " + ETAPAS.length + " etapas, " + PARES.length + " pares, " + Object.keys(CARGA).length + " cargamentos");
  const nav = await chromium.launch();
  const ctx = await nav.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const m = await partida(p, true, "PARTIDA PERFECTA");
  console.log("  encuadres: " + m.map((x) => (x.antes ? x.antes.alto.toFixed(0) : "?")).join(" · ") + " de 462");
  const p2 = await ctx.newPage();
  await partida(p2, false, "PARTIDA FALLADA");
  await nav.close();
  console.log(fallos === 0 ? "\nTODO OK" : "\n" + fallos + " FALLO(S)");
  process.exit(fallos === 0 ? 0 : 1);
})();
