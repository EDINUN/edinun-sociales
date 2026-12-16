// e2e-l9t3.js — Libro 9 · Tema 3 "La salud en Ecuador: realidad y necesidades".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10) y otra FALLADA a
// proposito, vigila la consola en las dos, mide que cada ronda quepa en el
// carril de 470 x 462 y comprueba que el revelado SE VEA.
//   node .planning/e2e-l9t3.js
//
// ⚠ NADA de coordenadas ni de bancos copiados: todo se lee del DOM real.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 9')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('La salud en Ecuador')");
  await p.waitForTimeout(250);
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

// ⚠ ¿Se VE el revelado? Dentro de una capa, lo posicionado se pinta sobre lo
//   estatico: un revelado static con un absolute encima es invisible aunque
//   este en el DOM con opacity 1. (La leccion del Libro 8 · Tema 4.)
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
      const caja = n.closest("[data-qa=tarjeta],[data-qa=paciente-puesto],[data-qa=cartel]") || n.parentElement;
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
    document.querySelectorAll("[data-qa=bien],[data-qa=revelado]").forEach((n) => {
      sosp.push((n.getAttribute("data-qa") || "") + ": " + (n.textContent || "").trim());
    });
    return sosp;
  });
}

// ── R1 · tirar los cuatro hilos ──────────────────────────────────────────
async function jugarR1(p, bien) {
  const buenas = p.locator("[data-qa=tarjeta][data-ata='1']");
  const malas = p.locator("[data-qa=tarjeta][data-ata='0']");
  const nb = await buenas.count(), nm = await malas.count();
  // Perfecta: las cuatro atadas. Fallada: todas las sueltas y una atada (no hay
  // mas tarjetas, asi que lo peor posible es 1 de 4).
  const plan = [];
  if (bien) { for (let i = 0; i < 4; i++) plan.push(buenas.nth(i)); }
  else { for (let i = 0; i < nm; i++) plan.push(malas.nth(i)); for (let i = plan.length; i < 4; i++) plan.push(buenas.nth(i - nm)); }
  for (const t of plan) { await t.click(); await p.waitForTimeout(90); }
  // ⚠ Y NI UNO MAS: con los cuatro hilos puestos, otra tarjeta no entra.
  const sobra = (nb + nm) > 4 ? p.locator("[data-qa=tarjeta][data-atada='0']").first() : null;
  if (sobra && await sobra.count()) {
    await sobra.click({ force: true }).catch(() => {});
    await p.waitForTimeout(90);
    const puestos = await p.locator("[data-qa=hilo]").count();
    if (puestos > 4) { console.log("  ✗ R1 deja tirar mas de 4 hilos (" + puestos + ")"); process.exitCode = 1; }
  }
}

// ── R2 · parar al paciente en su puerta ──────────────────────────────────
// El paciente camina solo: la sonda espera con requestAnimationFrame a que
// entre en la zona que quiere y recien ahi toca el pasillo. Nada de tiempos a
// ojo, que dependerian de lo rapido que vaya la maquina.
// ⚠ SE COLOCA TOCANDO EL SITIO DE ARRIBA, y solo ahi: el pasillo es por donde
//   pasa el paciente, no donde se elige (la autora, 2026-12-15). La sonda
//   comprueba ademas que tocar el pasillo NO coloque a nadie.
async function tocarPista(p) {
  return await p.evaluate(() => {
    const pista = document.querySelector("[data-qa=pista]");
    if (!pista) return "sin pista";
    const r = pista.getBoundingClientRect();
    pista.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    pista.dispatchEvent(new PointerEvent("pointerup", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    return "tocado";
  });
}
async function tocarPuerta(p, i) {
  const n = await p.locator("[data-qa=puerta]").nth(i).count();
  if (!n) return "sin puerta";
  await p.locator("[data-qa=puerta]").nth(i).click({ position: { x: 10, y: 10 } });
  return "tocado";
}

async function jugarR2(p, bien) {
  for (let n = 0; n < 3; n++) {
    const caso = await p.locator("[data-qa=andarin]").getAttribute("data-caso").catch(() => null);
    if (!caso) break;
    const suya = await p.evaluate((c) => {
      const t = ["centro", "basico", "especial"];
      let cual = null;
      t.forEach((k) => { if (J9_L9T3_CASOS[k].some((x) => x.id === c)) cual = k; });
      return { cual: cual, orden: t.indexOf(cual) };
    }, caso);
    // Fallando: a la puerta de al lado.
    const i = bien ? suya.orden : (suya.orden + 1) % 3;
    // ⚠ Antes de meterlo: tocar el PASILLO no puede colocar a nadie.
    if (n === 0) {
      const antes = await p.locator("[data-qa=paciente-puesto]").count();
      await tocarPista(p);
      await p.waitForTimeout(200);
      const despues = await p.locator("[data-qa=paciente-puesto]").count();
      if (despues !== antes) { console.log("  ✗ R2: tocar el pasillo coloco a un paciente (abajo solo se desliza)"); process.exitCode = 1; }
    }
    const r = await tocarPuerta(p, i);
    if (String(r).indexOf("tocado") < 0) { console.log("  ✗ R2 no pudo meter al paciente: " + r); process.exitCode = 1; }
    await p.waitForTimeout(300);
    const dentro = await p.locator("[data-qa=puerta]").nth(i).locator("[data-qa=paciente-puesto]").count();
    if (!dentro) { console.log("  ✗ R2: el paciente no entro en la puerta tocada"); process.exitCode = 1; }
  }
}



// ── R3 · llevar la lupa al sitio ─────────────────────────────────────────
// ⚠ Arrastra de verdad: baja el raton sobre la lupa, pasa por encima del
//   cuadro y suelta alli. Si solo se hiciera click en el cuadro, el e2e daria
//   verde aunque el arrastre estuviera roto (la leccion de gestos-l9t2).
async function llevarLupaA(p, sitioId) {
  const caja = await p.evaluate((id) => {
    const l = document.querySelector("[data-qa=lupa]");
    const z = document.querySelector("[data-qa=zona][data-sitio=" + JSON.stringify(id) + "]");
    if (!l || !z) return null;
    const a = l.getBoundingClientRect(), b = z.getBoundingClientRect();
    return { lx: a.left + a.width / 2, ly: a.top + a.height / 2, zx: b.left + b.width / 2, zy: b.top + b.height / 2 };
  }, sitioId);
  if (!caja) return false;
  await p.mouse.move(caja.lx, caja.ly);
  await p.mouse.down();
  const pasos = 12;
  for (let i = 1; i <= pasos; i++) {
    await p.mouse.move(caja.lx + ((caja.zx - caja.lx) * i) / pasos, caja.ly + ((caja.zy - caja.ly) * i) / pasos);
  }
  await p.mouse.up();
  await p.waitForTimeout(160);
  return true;
}

async function jugarR3(p, bien) {
  const pide = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=cartel]")).map((c) => c.getAttribute("data-pide")));
  const zonas = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=zona]")).map((z) => z.getAttribute("data-sitio")));
  for (let i = 0; i < pide.length; i++) {
    const quiero = bien ? pide[i] : zonas.filter((x) => x !== pide[i])[0];
    const ok = await llevarLupaA(p, quiero);
    const chips = await p.locator("[data-qa=chip]").count();
    if (!ok || chips !== i + 1) {
      console.log("  ✗ R3 no registro el sitio " + (i + 1) + " (chips: " + chips + ")");
      process.exitCode = 1;
    }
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
      console.log("  ✗ R" + (r + 1) + " SE SALE con el revelado puesto · holguras " +
        [mv.izq, mv.der, mv.arr, mv.aba].map((x) => Math.round(x)).join("/") + " · alto " + Math.round(mv.alto)); malas++;
    }
    // ⚠ Al revelar la ronda NO encoge mas de 40 px (la leccion del Tema 1).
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

(async () => {
  const b = await chromium.launch();
  let fallos = 0;
  for (const bien of [true, false]) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errores = [];
    p.on("requestfailed", (q) => { const u = q.url(); if (u.indexOf("counter.php") >= 0) return; errores.push("404 " + u); });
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
    if (errores.length) { console.log("  ERRORES:" + String.fromCharCode(10) + errores.join(String.fromCharCode(10))); fallos += errores.length; }
    else console.log("  ✓ 0 errores de consola");
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 9 · Tema 3");
  process.exit(fallos ? 1 : 0);
})();
