// e2e-l9t1.js — Libro 9 · Tema 1 "La participación del Estado en la economía".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10) y otra FALLADA a
// proposito, vigila la consola en las dos, mide que cada ronda quepa en el
// carril de 470 x 462 y comprueba que el revelado SE VEA.
//   node .planning/e2e-l9t1.js
//
// ⚠ page.screenshot SI funciona aqui; esta sonda no captura porque no lo necesita.
// ⚠ NADA de coordenadas ni de bancos copiados: todo se lee del DOM real, que es
//   la leccion que dejo el mural barajado del Libro 8.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.click("button:has-text('Libro 9')");
  await p.waitForTimeout(300);
  // ⚠ Con UN solo tema el Home lo deja elegido y no hay boton de tema. Si algun
  //   dia el Libro 9 tiene dos, este click deja de ser opcional.
  const tema = p.locator("button:has-text('El Estado en la economía')");
  if (await tema.count()) { await tema.click(); await p.waitForTimeout(250); }
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(900);
}

async function encuadre(p) {
  return await p.evaluate(() => {
    const carril = document.querySelector("[data-qa=enunciado]").closest("div[style*='position: absolute']");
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

// ⚠ ¿Se VE el revelado? Mismo detector que el Libro 8: dentro de una capa, lo
//   posicionado se pinta sobre lo estatico, asi que un revelado static con un
//   absolute encima es invisible aunque este en el DOM con opacity 1.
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
      if (c.position !== "static") return;
      const caja = n.closest("[data-qa=sector],[data-qa=plato],[data-qa=hecho]") || n.parentElement;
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

// Nada puede estar en VERDE ni en ROJO antes de ¡VERIFICAR!.
async function juicioPrematuro(p) {
  return await p.evaluate(() => {
    const sosp = [];
    document.querySelectorAll("[data-qa=bien],[data-qa=revelado],[data-qa=falto]").forEach((n) => {
      sosp.push((n.getAttribute("data-qa") || "") + ": " + (n.textContent || "").trim());
    });
    return sosp;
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

// ── R1 · poner los dos pasos EN ORDEN ────────────────────────────────────
// UN producto y DOS huecos (la autora lo fijo el 2026-12-14). El orden bueno NO
// se copia aqui: se le pregunta a la propia pagina, que es quien tiene el banco.
async function jugarR1(p, bien) {
  const prod = await p.locator("[data-qa=producto]").getAttribute("data-prod");
  const orden = await p.evaluate((pid) => {
    const x = J9_L9T1_PRODUCTOS.filter((y) => y.id === pid)[0];
    return { valor: x.pasos.filter((s) => s.valor).map((s) => s.id),
             otros: x.pasos.filter((s) => !s.valor).map((s) => s.id) };
  }, prod);
  // Fallando: dos que solo mueven o guardan, que no son respuesta en ningun hueco.
  const elegidos = bien ? orden.valor : orden.otros.slice(0, 2);
  for (const id of elegidos) {
    await p.locator("[data-qa=maquina][data-paso=" + id + "]").click();
    await p.waitForTimeout(110);
  }
  // Puestos los dos, lo demas tiene que estar apagado.
  const sobra = orden.otros.filter((id) => elegidos.indexOf(id) < 0)[0];
  if (sobra && await p.locator("[data-qa=maquina][data-paso=" + sobra + "]").isEnabled()) {
    console.log("  ✗ R1 deja elegir mas de " + elegidos.length + " pasos");
    process.exitCode = 1;
  }
}

// ── R2 · repartir los fondos con + y − ────────────────────────────────────
async function jugarR2(p, bien) {
  const secs = p.locator("[data-qa=sector]");
  const n = await secs.count();
  const ids = [], prio = [];
  for (let i = 0; i < n; i++) {
    ids.push(await secs.nth(i).getAttribute("data-sector"));
    prio.push((await secs.nth(i).getAttribute("data-prio")) === "1");
  }
  // Perfecta: 3 fondos a cada prioritario (9) y 1 suelto a un no prioritario,
  // que sigue quedando por debajo. Fallada: todo a los NO prioritarios.
  const plan = ids.map((id, i) => (bien ? (prio[i] ? 3 : 0) : (prio[i] ? 0 : 3)));
  const falta = 10 - plan.reduce((a, b) => a + b, 0);
  if (falta > 0) {
    const i = plan.findIndex((_, k) => (bien ? !prio[k] : !prio[k]));
    plan[i >= 0 ? i : 0] += falta;
  }
  for (let i = 0; i < n; i++) {
    for (let k = 0; k < plan[i]; k++) {
      await secs.nth(i).locator("[data-qa=mas]").click();
      await p.waitForTimeout(45);
    }
  }
}

// ── R3 · colgar cada cosa de su sitio de la balanza ───────────────────────
async function jugarR3(p, bien) {
  const platos = p.locator("[data-qa=plato]");
  const nP = await platos.count();
  const brazos = [];
  for (let i = 0; i < nP; i++) brazos.push(await platos.nth(i).getAttribute("data-brazo"));
  const fichas = p.locator("[data-qa=ficha]");
  const nF = await fichas.count();
  const cosas = [];
  for (let i = 0; i < nF; i++) cosas.push(await fichas.nth(i).getAttribute("data-cosa"));
  for (const cid of cosas) {
    const suyo = await p.evaluate((id) => J9_L9T1_COSAS.filter((c) => c.id === id)[0].brazo, cid);
    const i = brazos.indexOf(suyo);
    // Fallando: cada cosa va al plato del vecino.
    const destino = bien ? i : (i + 1) % nP;
    const f = p.locator("[data-qa=ficha][data-cosa=" + cid + "]");
    if (!(await f.count())) continue;
    await arrastrar(p, f.first(), platos.nth(destino));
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
    const pre = await juicioPrematuro(p);
    if (pre.length) { console.log("  ✗ R" + (r + 1) + " JUZGA ANTES DE VERIFICAR: " + pre.join(" | ")); malas++; }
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
    // ⚠ Al revelar la ronda NO encoge. Lo canto una captura de la R3: la
    //   bandeja desaparecia y dejaba una barra vacia y muda de 70 px. Si una
    //   ronda pierde mas de 40 px al verificar, es que algo se fue sin que
    //   nada ocupara su sitio.
    if (m && mv) {
      const perdio = Math.round(m.alto - mv.alto);
      if (perdio > 40) { console.log("  ✗ R" + (r + 1) + " ENCOGE " + perdio + " px al revelar"); malas++; }
    }
    await p.waitForTimeout(10000);
  }
  const txt = await p.locator("body").innerText();
  const m = txt.match(/(\d+)\s*\/\s*10/);
  return { nota: m ? Number(m[1]) : null, malas: malas, altos: altos };
}

// ⚠ LA FOTO SOLO AVANZA SI EL ORDEN ES EL BUENO. La autora lo cazó el
//   2026-12-14: puso ARMAR antes que ASERRAR y la silla salió terminada.
//   Se mide el data-estado, no un color: con el orden al revés tiene que
//   quedarse en 0, y en orden subir 1 y 2.
async function fotoEnOrden(p) {
  await entrar(p);
  const pid = await p.locator("[data-qa=producto]").getAttribute("data-prod");
  const o = await p.evaluate((x) => J9_L9T1_PRODUCTOS.filter((y) => y.id === x)[0].pasos.filter((s) => s.valor).map((s) => s.id), pid);
  const est = async () => await p.locator("[data-qa=producto]").getAttribute("data-estado");
  let malas = 0;
  await p.click("[data-qa=maquina][data-paso=" + o[1] + "]"); await p.waitForTimeout(200);
  const e1 = await est();
  await p.click("[data-qa=maquina][data-paso=" + o[0] + "]"); await p.waitForTimeout(200);
  const e2 = await est();
  if (e1 === "0" && e2 === "0") console.log("  ✓ con el orden al reves la foto NO avanza");
  else { console.log("  ✗ la foto avanza con el orden malo (" + e1 + ", " + e2 + ")"); malas++; }
  await p.click("[data-qa=hueco][data-puesto='1']"); await p.waitForTimeout(150);
  await p.click("[data-qa=hueco][data-puesto='1']"); await p.waitForTimeout(150);
  await p.click("[data-qa=maquina][data-paso=" + o[0] + "]"); await p.waitForTimeout(200);
  const b1 = await est();
  await p.click("[data-qa=maquina][data-paso=" + o[1] + "]"); await p.waitForTimeout(200);
  const b2 = await est();
  if (b1 === "1" && b2 === "2") console.log("  ✓ en orden la foto avanza paso a paso");
  else { console.log("  ✗ en orden la foto no avanza (" + b1 + ", " + b2 + ")"); malas++; }
  return malas;
}

(async () => {
  const b = await chromium.launch();
  let fallos = 0;
  for (const bien of [true, false]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errores = [];
    const faltan = [];
    // Las ilustraciones del obrador las genera la autora: mientras no esten, el
    // juego cae al emoji. Se avisan APARTE; cualquier OTRA 404 si es fallo.
    p.on("requestfailed", (q) => {
      const u = q.url();
      if (u.indexOf("counter.php") >= 0) return;
      if (/assets\/va-[a-z]+-\d\.jpg$/.test(u)) { faltan.push(u.split("/").pop()); return; }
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
  const pf = await b.newPage({ viewport: { width: 1280, height: 800 } });
  console.log("LA FOTO DE LA R1");
  fallos += await fotoEnOrden(pf);
  await pf.close();
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 9 · Tema 1");
  process.exit(fallos ? 1 : 0);
})();
