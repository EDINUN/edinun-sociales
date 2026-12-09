// e2e-l10t3.js — Libro 10 · Tema 3 "Dictaduras en América Latina".
// Juega una partida PERFECTA (tiene que cerrar en 10 ⭐, regla de la nota sobre
// 10) y otra FALLADA a propósito, y vigila la consola en las dos.
//   node .planning/e2e-l10t3.js
//
// ⚠ Sin capturas: en la maquina de la autora `page.screenshot` falla siempre.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

const CADENA = [
  "La Revolución cubana y la presencia soviética",
  "Llegan al poder gobiernos socialistas en varios países",
  "EE. UU. teme perder el control de la región",
  "Nace el Plan Cóndor, con generales formados en la Escuela de las Américas",
  "Se instalan dictaduras militares en Latinoamérica",
  "Detenciones, torturas y desapariciones de opositores",
];
const QUIEN = {
  "Argentina": "Jorge Rafael Videla",
  "Chile": "Augusto Pinochet",
  "Uruguay": "Juan María Bordaberry",
  "Paraguay": "Alfredo Stroessner",
  "Brasil": "Humberto Castelo Branco",
  "Ecuador": "Guillermo Rodríguez Lara",
};
const BANDA = {
  "CHILE": [1973, 1990], "PARAGUAY": [1954, 1989], "URUGUAY": [1973, 1985],
  "BRASIL": [1964, 1984], "ECUADOR": [1972, 1979],
};
// ⚠ La regla deja un 9 % de margen a cada lado (J11_L10T3_MARGEN_REGLA):
// 1950 cae al 9 % y 2000 al 91 %. Esta cuenta TIENE que ser la misma que la de
// la ronda; si no, se apunta a un año que no es.
const MARGEN_REGLA = 0.09;
const xEnRegla = (r, a) => r.x + (MARGEN_REGLA + ((a - 1950) / 50) * (1 - 2 * MARGEN_REGLA)) * r.width;

const AÑO_MIN = 1950, RANGO = 50;

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Dictaduras en América Latina" }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
}

async function arrastrar(p, origen, destino) {
  const a = await origen.boundingBox(), z = await destino.boundingBox();
  if (!a || !z) return false;
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 10 });
  await p.mouse.up();
  await p.waitForTimeout(120);
  return true;
}

// ── R1 · colgar cada ficha de su gancho ───────────────────────────────────
async function jugarR1(p, bien) {
  const ganchos = p.locator("[data-qa=gancho]");
  const n = await ganchos.count();
  const paises = [];
  for (let i = 0; i < n; i++) paises.push(await ganchos.nth(i).getAttribute("data-pais"));
  for (let i = 0; i < n; i++) {
    // Fallando: cada ficha va al gancho del VECINO.
    const destino = bien ? i : (i + 1) % n;
    const ficha = p.locator("[data-qa=ficha]").filter({ hasText: QUIEN[paises[i]] });
    if (!(await ficha.count())) { console.log("    (no estaba la ficha de " + paises[i] + ")"); continue; }
    await arrastrar(p, ficha.first(), ganchos.nth(destino));
  }
}

// ── R2 · estirar cada banda hasta sus dos años ────────────────────────────
async function jugarR2(p, bien) {
  const filas = p.locator("[data-qa=banda-fila]");
  const n = await filas.count();
  for (let i = 0; i < n; i++) {
    const fila = filas.nth(i);
    const pais = await fila.getAttribute("data-pais");
    const regla = fila.locator("[data-qa=regla]");
    const r = await regla.boundingBox();
    if (!r) continue;
    const xDe = (a) => xEnRegla(r, a);
    // Fallando: los dos extremos cinco años corridos.
    const d = bien ? 0 : 5;
    for (const lado of ["fin", "ini"]) {
      const año = BANDA[pais][lado === "ini" ? 0 : 1] + d;
      const t = fila.locator("[data-qa=tirador-" + lado + "]");
      const b = await t.boundingBox();
      if (!b) continue;
      await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
      await p.mouse.down();
      await p.mouse.move(xDe(año), b.y + b.height / 2, { steps: 12 });
      await p.mouse.up();
      await p.waitForTimeout(90);
    }
  }
}

// R3 · INTERCAMBIAR TOCANDO. Ya no se arrastra nada: se toca una ficha y se
// toca otra. Con bien=false se deja una sola pareja cambiada (un desarreglo de
// tres deja exactamente una acertada tras un cambio).
async function jugarR3(p, bien) {
  for (let vuelta = 0; vuelta < 4; vuelta++) {
    const f = p.locator("[data-qa=ficha]");
    const n = await f.count();
    let malo = -1;
    for (let i = 0; i < n; i++) {
      const pos = Number(await f.nth(i).getAttribute("data-pos"));
      if ((await f.nth(i).getAttribute("data-texto")) !== CADENA[pos]) { malo = i; break; }
    }
    if (malo < 0) return;
    const pos = Number(await f.nth(malo).getAttribute("data-pos"));
    let socio = -1;
    for (let i = 0; i < n; i++) if ((await f.nth(i).getAttribute("data-texto")) === CADENA[pos]) { socio = i; break; }
    if (socio < 0) return;
    await f.nth(malo).click(); await p.waitForTimeout(90);
    await f.nth(socio).click(); await p.waitForTimeout(140);
    if (!bien) return;
  }
}

async function partida(p, bien) {
  await entrar(p);
  const jugadas = [jugarR1, jugarR2, jugarR3];
  for (let r = 0; r < 3; r++) {
    await jugadas[r](p, bien);
    await p.waitForTimeout(300);
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v.isDisabled().catch(() => true)) {
      console.log("  ✗ R" + (r + 1) + ": ¡VERIFICAR! sigue apagado después de jugar");
      return null;
    }
    await v.click();
    await p.waitForTimeout(r === 2 ? 11000 : 10000);
  }
  const txt = await p.locator("body").innerText();
  const m = txt.match(/(\d+)\s*\/\s*10/);
  return m ? Number(m[1]) : null;
}

(async () => {
  const b = await chromium.launch();
  let fallos = 0;
  for (const bien of [true, false]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errores = [];
    p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
    p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
    console.log(bien ? "PARTIDA PERFECTA" : "PARTIDA FALLADA");
    const nota = await partida(p, bien);
    if (bien) {
      if (nota === 10) console.log("  ✓ cierra en 10 / 10");
      else { console.log("  ✗ la partida perfecta dio " + nota + " / 10"); fallos++; }
    } else {
      if (nota !== null && nota < 10) console.log("  ✓ la fallada da " + nota + " / 10");
      else { console.log("  ✗ la fallada dio " + nota + " / 10"); fallos++; }
    }
    if (errores.length) { console.log("  ERRORES:\n" + errores.join("\n")); fallos += errores.length; }
    else console.log("  ✓ 0 errores de consola");
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 10 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
