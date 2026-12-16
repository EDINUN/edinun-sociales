// variedad-l10t2.js — Libro 10 · Tema 2: recargar NO repite el ejercicio anterior.
// Juega N partidas seguidas en la misma pestaña (el anti-repeticion vive en
// localStorage) y apunta que reparto le toco a cada ronda.
//   node .planning/variedad-l10t2.js [tiradas]
//
// ⚠ Lo que se mide no es solo "cuantos distintos": es que NINGUNA tirada repita
//   la anterior. Un banco corto puede dar muchos repartos y aun asi alternar
//   siempre los mismos dos.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
const N = parseInt(process.argv[2] || "14", 10);

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(250);
  await p.click("button:has-text('Países y desarrollo')");
  await p.waitForTimeout(200);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(350);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(800);
}

// La huella de cada ronda: QUE le toco, no si se acerto.
async function huellaR1(p) {
  // los pisos regalados son los que NO llevan data-piso
  return (await p.$$eval("[data-qa=piso]", (ns) => ns.filter((n) => !n.getAttribute("data-piso")).map((n) => n.getAttribute("data-n")).sort().join(","))) || "?";
}
async function huellaR2(p) {
  return (await p.$$eval("[data-qa=moneda]", (ns) => ns.map((n) => n.getAttribute("data-par")).sort().join(","))) || "?";
}
async function huellaR3(p) {
  const a = await p.$$eval("[data-qa=colgada],[data-qa=enespera]", (ns) => ns.map((n) => n.getAttribute("data-id")));
  return a.sort().join(",") || "?";
}

// Resolver deprisa: da igual acertar, solo hay que poder verificar.
async function pasarR1(p) {
  const f = await p.$$("[data-qa=ficha]");
  const ids = [];
  for (const x of f) ids.push(await x.getAttribute("data-id"));
  const h = await p.$$("[data-qa=piso][data-piso]");
  const ns = [];
  for (const x of h) ns.push(await x.getAttribute("data-n"));
  for (let k = 0; k < ids.length; k++) {
    await p.click('[data-qa=ficha][data-id="' + ids[k] + '"]');
    await p.waitForTimeout(50);
    await p.click('[data-qa=piso][data-n="' + ns[k] + '"]');
    await p.waitForTimeout(80);
  }
}
async function pasarR2(p) {
  const n = (await p.$$("[data-qa=moneda]")).length;
  for (let k = 0; k < n; k++) {
    const libres = await p.$$("[data-qa=suelta]");
    if (!libres.length) break;
    const cl = await libres[0].getAttribute("data-clave");
    await p.click('[data-qa=suelta][data-clave="' + cl + '"]');
    await p.waitForTimeout(50);
    await p.click("[data-qa=moneda] >> nth=" + k);
    await p.waitForTimeout(80);
  }
}
async function pasarR3(p) {
  for (let k = 0; k < 6; k++) {
    const g = await p.$("[data-qa=colgada]");
    if (!g) break;
    await p.click(`[data-muelle="centro"]`);
    await p.waitForTimeout(150);
  }
}

function informe(nombre, lista) {
  const distintos = new Set(lista).size;
  let repes = 0;
  for (let i = 1; i < lista.length; i++) if (lista[i] === lista[i - 1]) repes++;
  const ok = repes === 0;
  console.log("  " + (ok ? "OK " : "✗  ") + nombre + ": " + distintos + " repartos distintos en " + lista.length +
    " tiradas · repite el anterior " + repes + " vez/veces");
  return ok;
}

(async () => {
  const nav = await chromium.launch();
  const p = await (await nav.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const r1 = [], r2 = [], r3 = [];
  for (let t = 0; t < N; t++) {
    await entrar(p);
    r1.push(await huellaR1(p));
    await pasarR1(p);
    await p.click("button:has-text('VERIFICAR')");
    await p.waitForTimeout(5400);
    r2.push(await huellaR2(p));
    await pasarR2(p);
    await p.click("button:has-text('VERIFICAR')");
    await p.waitForTimeout(5400);
    r3.push(await huellaR3(p));
    await pasarR3(p);
    await p.click("button:has-text('VERIFICAR')");
    await p.waitForTimeout(5400);
    process.stdout.write(".");
  }
  console.log("\n");
  const a = informe("R1 (qué pisos se regalan)", r1);
  const b = informe("R2 (qué tres pares)", r2);
  const c = informe("R3 (qué tres cargamentos)", r3);
  await nav.close();
  console.log(a && b && c ? "\nVARIEDAD OK" : "\nREVISAR LA VARIEDAD");
  process.exit(a && b && c ? 0 : 1);
})();
