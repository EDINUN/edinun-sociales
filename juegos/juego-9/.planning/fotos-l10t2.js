// fotos-l10t2.js — nueve capturas del Libro 10 · Tema 2 (inicial, jugando y revelado).
// Se coloca TODO (el juego no deja verificar a medias) pero con fallos dentro,
// para ver los dos colores del revelado.
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const OUT = path.join(__dirname, "qa-screenshots");
const SRC = fs.readFileSync(path.join(__dirname, "piezas", "rondas-l10t2.jsx"), "utf8");
function bloque(d) { const i = SRC.indexOf(d); return SRC.slice(i, SRC.indexOf("\n];", i)); }
const ETAPAS = (bloque("const J9_L10T2_ETAPAS").match(/id: "([a-z]+)"/g) || []).map((s) => s.slice(5, -1));
const PARES = [];
bloque("const J9_L10T2_PARES").split("\n").forEach((l) => {
  const m = l.match(/a: "([^"]+)", b: "([^"]+)"/);
  if (m) PARES.push([m[1], m[2]]);
});
const CARGA = {};
bloque("const J9_L10T2_CARGA").split("{ id: ").forEach((t) => {
  const i = t.match(/^"([a-z]+)"/), h = t.match(/hacia: "([a-z]+)"/);
  if (i && h) CARGA[i[1]] = h[1];
});
const VERIF = "button:has-text('VERIFICAR')";

(async () => {
  if (!fs.existsSync(OUT)) fs.mkdirSync(OUT, { recursive: true });
  const nav = await chromium.launch();
  const p = await (await nav.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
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

  await p.screenshot({ path: path.join(OUT, "l10t2-r1-inicial.png") });
  // ── R1: todas puestas, con las dos primeras INTERCAMBIADAS
  const fichas = await p.$$("[data-qa=ficha]");
  const ids = [];
  for (const f of fichas) ids.push(await f.getAttribute("data-id"));
  const dest = ids.map((id) => ETAPAS.indexOf(id) + 1);
  if (dest.length > 1) { const t = dest[0]; dest[0] = dest[1]; dest[1] = t; }
  for (let k = 0; k < ids.length; k++) {
    await p.click('[data-qa=ficha][data-id="' + ids[k] + '"]');
    await p.waitForTimeout(80);
    await p.click('[data-qa=piso][data-n="' + dest[k] + '"]');
    await p.waitForTimeout(130);
  }
  await p.screenshot({ path: path.join(OUT, "l10t2-r1-jugando.png") });
  await p.click(VERIF);
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, "l10t2-r1-revelado.png") });
  await p.waitForTimeout(5400);

  await p.screenshot({ path: path.join(OUT, "l10t2-r2-inicial.png") });
  // ── R2: reversos de las dos primeras monedas intercambiados
  const monedas = await p.$$eval("[data-qa=moneda]", (ns) => ns.map((n) => (n.textContent || "").trim()));
  const quiere = monedas.map((m) => {
    const par = PARES.find((pr) => m.indexOf(pr[0]) === 0 || m.indexOf(pr[1]) === 0);
    const cara = m.indexOf(par[0]) === 0 ? par[0] : par[1];
    return cara === par[0] ? par[1] : par[0];
  });
  if (quiere.length > 1) { const t = quiere[0]; quiere[0] = quiere[1]; quiere[1] = t; }
  for (let k = 0; k < monedas.length; k++) {
    const libres = await p.$$("[data-qa=suelta]");
    const cl = [], tx = [];
    for (const s of libres) { cl.push(await s.getAttribute("data-clave")); tx.push((await s.textContent()).trim()); }
    let i = tx.indexOf(quiere[k]);
    if (i < 0) i = 0;
    await p.click('[data-qa=suelta][data-clave="' + cl[i] + '"]');
    await p.waitForTimeout(80);
    await p.click("[data-qa=moneda] >> nth=" + k);
    await p.waitForTimeout(130);
  }
  await p.screenshot({ path: path.join(OUT, "l10t2-r2-jugando.png") });
  await p.click(VERIF);
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, "l10t2-r2-revelado.png") });
  await p.waitForTimeout(5400);

  await p.screenshot({ path: path.join(OUT, "l10t2-r3-inicial.png") });
  // ── R3: la primera al muelle equivocado, las demas bien
  for (let k = 0; k < 6; k++) {
    const g = await p.$("[data-qa=colgada]");
    if (!g) break;
    const id = await g.getAttribute("data-id");
    const debe = CARGA[id];
    const va = k === 0 ? (debe === "centro" ? "periferia" : "centro") : debe;
    await p.click(`[data-muelle="` + va + `"]`);
    await p.waitForTimeout(180);
  }
  await p.screenshot({ path: path.join(OUT, "l10t2-r3-jugando.png") });
  await p.click(VERIF);
  await p.waitForTimeout(900);
  await p.screenshot({ path: path.join(OUT, "l10t2-r3-revelado.png") });

  await nav.close();
  console.log("seis capturas en " + OUT);
})();
