// e2e-l8t1.js — Libro 8 · Tema 4 "Ecuador: recursos naturales y economía".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10, regla de la nota
// sobre 10) y otra FALLADA a proposito, vigila la consola en las dos y mide
// que cada ronda quepa en el carril de 470 x 462.
//   node .planning/e2e-l8t1.js
//
// ⚠ Sin capturas: en la maquina de la autora `page.screenshot` falla siempre.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

// Copias de los bancos. Si se tocan en rondas-l8t1.jsx, hay que tocarlas aqui.
const ZONA_BUENA = { petroleo: "amazonia", gas: "stelena", carbon: "azuay", metales: "zamora" };
const TODAS_ZONAS = ["stelena", "bolivar", "azuay", "zamora", "amazonia"];
const TIPOS = ["hidricos", "biologicos", "energeticos", "mineros", "atmosfericos"];
// ⚠ Las posiciones del mural se BARAJAN en cada partida, asi que no se pueden
//   copiar aqui: hay que leer el panel real de la pantalla.
async function centroPanel(p, tipo) {
  const b = await p.locator("[data-qa=panel][data-tipo=" + tipo + "]").boundingBox();
  if (!b) throw new Error("no encuentro el panel de " + tipo);
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.click("button:has-text('Libro 8')");
  await p.waitForTimeout(300);
  // ⚠ Desde que el Libro 8 tiene DOS temas hay que elegir el tema: con uno solo
  //   el Home lo dejaba elegido y bastaba ENTRAR.
  await p.click("button:has-text('Recursos naturales')");
  await p.waitForTimeout(300);
  // Desde que el Libro 8 tiene DOS temas hay que elegirlo a mano.
  await p.click("button:has-text('Recursos naturales')");
  await p.waitForTimeout(250);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(900);
}

// Holguras de la ronda dentro de su carril (470 x 462 logicos).
async function encuadre(p) {
  return await p.evaluate(() => {
    const carril = document.querySelector("[data-qa=enunciado]").closest("div[style*='position: absolute']");
    const caja = carril ? carril.getBoundingClientRect() : null;
    if (!caja) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    carril.querySelectorAll("*").forEach((e) => {
      const r = e.getBoundingClientRect();
      // ⚠ Los envoltorios que llenan el carril (height:100%) no cuentan: si se
      //   cuelan, toda ronda "mide 462" y la medida no dice nada.
      if (r.width <= 0 || r.height <= 0) return;
      if (r.height >= caja.height - 2 && r.width >= caja.width - 2) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
      x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    });
    const esc = caja.height / 462;
    return { izq: (x0 - caja.left) / esc, der: (caja.right - x1) / esc, arr: (y0 - caja.top) / esc, aba: (caja.bottom - y1) / esc, alto: (y1 - y0) / esc };
  });
}

// ⚠ ¿Se VE el revelado? No basta con que exista en el DOM, ni con que no se solape,
//   ni con preguntar elementFromPoint: el 2026-12-11 la pastilla verde de la R3 estaba
//   ahi, opacity 1 y sin solapes, y aun asi era INVISIBLE — iba en position:static y la
//   ilustracion de fondo, que es absolute, se pintaba encima. Lo cazo la autora jugando.
//   ⚠ elementFromPoint NO sirve para esto: ignora lo que lleva pointer-events:none, que
//   es justo lo que lleva el fondo. Hay que mirar el ORDEN DE PINTADO: dentro de una
//   misma capa, lo posicionado se pinta sobre lo estatico, por muy abajo que este en el
//   HTML. Asi que un revelado estatico con un absolute encima es invisible.
async function revelosVisibles(p) {
  return await p.evaluate(() => {
    const malos = [];
    const choca = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    document.querySelectorAll("[data-qa=revelado],[data-qa=bien]").forEach((n) => {
      const txt = (n.textContent || "").trim();
      const r = n.getBoundingClientRect();
      const c = getComputedStyle(n);
      if (r.width <= 0 || r.height <= 0) { malos.push(txt + " (no ocupa sitio)"); return; }
      if (c.visibility === "hidden" || Number(c.opacity) < 0.9) { malos.push(txt + " (opacity " + c.opacity + ")"); return; }
      if (c.position !== "static") return;   // posicionado: se pinta sobre el fondo
      // estatico: cualquier absolute que lo pise lo tapa
      const caja = n.closest("[data-qa=tramo],[data-qa=orden],[data-qa=polaroid],[data-qa=zona]") || n.parentElement;
      if (!caja) return;
      Array.from(caja.querySelectorAll("*")).forEach((o) => {
        if (o === n || n.contains(o) || o.contains(n)) return;
        const oc = getComputedStyle(o);
        if (oc.position !== "absolute" && oc.position !== "fixed") return;
        if (choca(r, o.getBoundingClientRect())) malos.push(txt + " → lo tapa un <" + o.tagName.toLowerCase() + "> absolute (el revelado va en static)");
      });
    });
    return Array.from(new Set(malos));
  });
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

// ── R1 · mantener pulsada la zona hasta que baja el taladro ───────────────
async function jugarR1(p, bien) {
  const ordenes = p.locator("[data-qa=orden]");
  const n = await ordenes.count();
  for (let i = 0; i < n; i++) {
    // La orden activa es siempre la primera sin pozo: se juegan en orden.
    const yac = await ordenes.nth(i).getAttribute("data-yac");
    const buena = ZONA_BUENA[yac];
    const destino = bien ? buena : TODAS_ZONAS.filter((z) => z !== buena && z !== "azuay" && z !== "bolivar")[0];
    const zona = p.locator("[data-qa=zona][data-zona=" + destino + "]");
    const b = await zona.boundingBox();
    if (!b) { console.log("    ✗ no encuentro la zona " + destino); continue; }
    await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
    await p.mouse.down();
    await p.waitForTimeout(1100);   // el taladro tarda 750 ms
    await p.mouse.up();
    await p.waitForTimeout(150);
    const puesto = await ordenes.nth(i).getAttribute("data-zona");
    if (!puesto) console.log("    ✗ la orden " + yac + " se quedo sin pozo");
  }
}

// ── R2 · encuadrar con el visor y disparar ────────────────────────────────
async function jugarR2(p, bien) {
  const pol = p.locator("[data-qa=polaroid]");
  const n = await pol.count();
  const esc = await p.locator("[data-qa=escena]").boundingBox();
  for (let i = 0; i < n; i++) {
    const tipo = await pol.nth(i).getAttribute("data-tipo");
    const otro = TIPOS.filter((k) => k !== tipo)[0];
    const c = await centroPanel(p, bien ? tipo : otro);
    const cx = c.x, cy = c.y;
    await p.mouse.move(esc.x + esc.width / 2, esc.y + esc.height / 2);
    await p.mouse.down();
    await p.mouse.move(cx, cy, { steps: 10 });
    await p.mouse.up();
    await p.waitForTimeout(120);
    await p.click("[data-qa=accion]");
    await p.waitForTimeout(150);
  }
}

// ── R3 · colocar cada hito en su tramo de la linea ────────────────────────
async function jugarR3(p, bien) {
  const tramos = p.locator("[data-qa=tramo]");
  const n = await tramos.count();
  const ids = [];
  for (let i = 0; i < n; i++) ids.push(await tramos.nth(i).getAttribute("data-tramo"));
  for (let i = 0; i < n; i++) {
    // Fallando: cada hito va al tramo del VECINO.
    const destino = bien ? i : (i + 1) % n;
    const hito = p.locator("[data-qa=hito][data-hito=" + ids[i] + "]");
    if (!(await hito.count())) { console.log("    (ya no estaba el hito " + ids[i] + ")"); continue; }
    await arrastrar(p, hito.first(), tramos.nth(destino));
  }
}

async function partida(p, bien) {
  await entrar(p);
  const jugadas = [jugarR1, jugarR2, jugarR3];
  const altos = [];
  let malas = 0;
  for (let r = 0; r < 3; r++) {
    const m = await encuadre(p);
    if (m) {
      altos.push(Math.round(m.alto));
      const cabe = m.izq >= -1 && m.der >= -1 && m.arr >= -1 && m.aba >= -1;
      console.log("  R" + (r + 1) + " usa " + Math.round(m.alto) + "/462 · holguras " +
        [m.izq, m.der, m.arr, m.aba].map((x) => Math.round(x)).join("/") + (cabe ? " ✓" : "  ✗ SE SALE"));
      if (!cabe) malas++;
    }
    await jugadas[r](p, bien);
    await p.waitForTimeout(300);
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v.isDisabled().catch(() => true)) {
      console.log("  ✗ R" + (r + 1) + ": ¡VERIFICAR! sigue apagado despues de jugar");
      return { nota: null, malas: malas + 1, altos: altos };
    }
    await v.click();
    await p.waitForTimeout(600);
    const tapados = await revelosVisibles(p);
    if (tapados.length) { console.log("  ✗ R" + (r + 1) + " revelado INVISIBLE: " + tapados.join(" | ")); malas++; }
    const mv = await encuadre(p);
    if (mv && !(mv.izq >= -1 && mv.der >= -1 && mv.arr >= -1 && mv.aba >= -1)) {
      console.log("  ✗ R" + (r + 1) + " SE SALE con el revelado puesto");
      malas++;
    }
    await p.waitForTimeout(10000);
  }
  const txt = await p.locator("body").innerText();
  const m = txt.match(/(\d+)\s*\/\s*10/);
  return { nota: m ? Number(m[1]) : null, malas: malas, altos: altos };
}

(async () => {
  const b = await chromium.launch();
  let fallos = 0;
  for (const bien of [true, false]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errores = [];
    const faltan = [];
    // Las ilustraciones de la R2 las genera la autora: mientras no esten, el juego
    // cae al emoji. Se avisan APARTE, no como fallo; cualquier OTRA 404 si lo es.
    p.on("requestfailed", (q) => {
      const u = q.url();
      if (u.indexOf("counter.php") >= 0) return;
      if (/assets\/(rec|hito)-[a-z]+\.jpg$/.test(u)) { faltan.push(u.split("/").pop()); return; }
      errores.push("404 " + u);
    });
    p.on("console", (m) => { const t = m.text(); if (m.type() === "error" && t.indexOf("counter.php") === -1 && t.indexOf("Failed to load resource") === -1 && t.indexOf("[BABEL]") === -1) errores.push(t); });
    p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
    console.log(bien ? "PARTIDA PERFECTA" : "PARTIDA FALLADA");
    const r = await partida(p, bien);
    fallos += r.malas;
    if (bien) {
      if (r.nota === 10) console.log("  ✓ cierra en 10 / 10");
      else { console.log("  ✗ la partida perfecta dio " + r.nota + " / 10"); fallos++; }
      const max = Math.max.apply(null, r.altos), min = Math.min.apply(null, r.altos);
      if (max - min <= 40) console.log("  ✓ las tres rondas miden casi lo mismo (" + r.altos.join(" · ") + ")");
      else { console.log("  ✗ desnivel de " + (max - min) + " px entre rondas (" + r.altos.join(" · ") + ")"); fallos++; }
    } else {
      if (r.nota !== null && r.nota < 10) console.log("  ✓ la fallada da " + r.nota + " / 10");
      else { console.log("  ✗ la fallada dio " + r.nota + " / 10"); fallos++; }
    }
    if (faltan.length) { const u = Array.from(new Set(faltan)); console.log("  ⚠ faltan " + u.length + " ilustracion(es): " + u.join(", ") + " (sale el emoji)"); }
    if (errores.length) { console.log("  ERRORES:" + String.fromCharCode(10) + errores.join(String.fromCharCode(10))); fallos += errores.length; }
    else console.log("  ✓ 0 errores de consola");
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 8 · Tema 4");
  process.exit(fallos ? 1 : 0);
})();
