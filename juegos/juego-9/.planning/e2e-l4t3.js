// e2e-l4t3.js — Libro 4 · Tema 3 "El bienestar general: trabajo de las autoridades".
// Juega una partida PERFECTA (tiene que cerrar en 10 ⭐, regla de la nota sobre
// 10) y otra FALLADA a proposito, y vigila la consola en las dos.
//   node .planning/e2e-l4t3.js
//
// ⚠ Sin capturas: en la maquina de la autora `page.screenshot` falla siempre.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

// La definicion que se ve en la R2 → que problema es. Copia de J9_L4T3_PROBLEMAS:
// si se toca el banco, hay que tocar esto.
const DEF = {
  "pobreza": "no le alcanza",
  "urbana": "no alcanza a darles luz",
  "analfabetismo": "no saben leer",
  "campo": "se queda sin habitantes",
  "infantil": "les impide estudiar",
};
// La tarea que se ve en la R3 → a quien le toca. Copia de J9_L4T3_TAREAS.
const TAREA = {
  "emergencia": "prefecto", "Planificar": "prefecto",
  "ríos": "consejo", "cultivan": "consejo", "otros países": "consejo",
  "cantón": "concejal",
};

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 4", exact: true }).click();
  await p.waitForTimeout(350);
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
  await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 12 });
  await p.mouse.up();
  await p.waitForTimeout(140);
  return true;
}

// ── R1 · arrastrar cada obra al sitio que la pide ─────────────────────────
async function jugarR1(p, bien) {
  const lugares = p.locator("[data-qa=lugar]");
  const n = await lugares.count();
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(await lugares.nth(i).getAttribute("data-lugar"));
  for (let i = 0; i < n; i++) {
    // Fallando: cada obra va al sitio del VECINO.
    const destino = bien ? i : (i + 1) % n;
    const obra = p.locator("[data-qa=obra][data-obra=" + ids[i] + "]");
    if (!(await obra.count())) { console.log("    (no estaba la obra " + ids[i] + ")"); continue; }
    await arrastrar(p, obra.first(), lugares.nth(destino).locator("[data-qa=hueco]"));
  }
}

// ── R2 · abrir las ventanas y elegir una ──────────────────────────────────
async function jugarR2(p, bien) {
  const def = await p.locator("[data-qa=definicion]").innerText();
  let bueno = null;
  Object.keys(DEF).forEach((k) => { if (def.indexOf(DEF[k]) !== -1) bueno = k; });
  if (!bueno) { console.log("    ✗ no reconozco la definicion: " + def); return; }
  const vent = p.locator("[data-qa=ventana]");
  const n = await vent.count();
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(await vent.nth(i).getAttribute("data-prob"));
  // Abrir todas, que es lo que hara el nino.
  for (let i = 0; i < n; i++) { await vent.nth(i).click(); await p.waitForTimeout(80); }
  const elegir = bien ? bueno : ids.filter((x) => x !== bueno)[0];
  await p.locator("[data-qa=ventana][data-prob=" + elegir + "]").click();
  await p.waitForTimeout(150);
}

// ── R3 · girar la rueda hasta quien le toca ───────────────────────────────
async function jugarR3(p, bien) {
  const t = await p.locator("[data-qa=tarea]").innerText();
  let bueno = null;
  Object.keys(TAREA).forEach((k) => { if (t.indexOf(k) !== -1) bueno = TAREA[k]; });
  if (!bueno) { console.log("    ✗ no reconozco la tarea: " + t); return; }
  const rueda = p.locator("[data-qa=rueda]");
  // Como mucho cuatro pasos: la rueda tiene cuatro posiciones.
  for (let i = 0; i < 4; i++) {
    const bajo = await rueda.getAttribute("data-bajo");
    if (bajo === bueno) break;
    await p.locator("[data-qa=gira-der]").click();
    await p.waitForTimeout(380);
  }
  // Fallando: un paso de mas, para quedarse en el vecino.
  if (!bien) { await p.locator("[data-qa=gira-der]").click(); await p.waitForTimeout(380); }
  const fin = await rueda.getAttribute("data-bajo");
  if (bien && fin !== bueno) console.log("    ✗ la rueda quedo en " + fin + " y tocaba " + bueno);
}

async function partida(p, bien) {
  await entrar(p);
  const jugadas = [jugarR1, jugarR2, jugarR3];
  for (let r = 0; r < 3; r++) {
    await jugadas[r](p, bien);
    await p.waitForTimeout(300);
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v.isDisabled().catch(() => true)) {
      console.log("  ✗ R" + (r + 1) + ": ¡VERIFICAR! sigue apagado despues de jugar");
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
    p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("[BABEL]") === -1) errores.push(m.text()); });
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
    if (errores.length) { console.log("  ERRORES:" + String.fromCharCode(10) + errores.join(String.fromCharCode(10))); fallos += errores.length; }
    else console.log("  ✓ 0 errores de consola");
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 4 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
