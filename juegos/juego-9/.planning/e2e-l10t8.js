// e2e-l10t8.js — Libro 10 · Tema 8 "Estado y gobierno".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10) y otra FALLADA a
// proposito, vigila la consola en las dos, mide que cada ronda quepa en el
// carril de 470 x 462 y comprueba que el revelado SE VEA.
//   node .planning/e2e-l10t8.js
//
// ⚠ NADA de coordenadas ni de bancos copiados: todo se lee del DOM real.
// ⚠ Las tres manos se hacen DE VERDAD (pointerdown, recorrido, pointerup): un
//   click seco daria verde aunque el arrastre estuviera roto (gestos-l9t2).
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 10')");
  await p.waitForTimeout(300);
  // ⚠ Con UN solo tema el Home no dibuja los botones de tema (los dibuja a
  //   partir de dos). Cuando el Libro 10 estrene su segundo, este click sera
  //   obligatorio y dejara de ser condicional.
  const bot = p.locator("button:has-text('Estado y gobierno')");
  if (await bot.count()) { await bot.click(); await p.waitForTimeout(250); }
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
//   estatico (la leccion del Libro 8 · Tema 4).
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
      const caja = n.closest("[data-qa=pata],[data-qa=ficha-puesta],[data-qa=doc-revelado]") || n.parentElement;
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

async function arrastrar(p, desde, hasta) {
  await p.mouse.move(desde.x, desde.y);
  await p.mouse.down();
  const pasos = 12;
  for (let i = 1; i <= pasos; i++) {
    await p.mouse.move(desde.x + ((hasta.x - desde.x) * i) / pasos, desde.y + ((hasta.y - desde.y) * i) / pasos);
    await p.waitForTimeout(8);
  }
  await p.mouse.up();
  await p.waitForTimeout(140);
}

// ── R1 · empujar cada tablon a su pata ───────────────────────────────────
async function jugarR1(p, bien) {
  const patas = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=pata]")).map((n) => n.getAttribute("data-pata")));
  for (let i = 0; i < patas.length; i++) {
    // Perfecta: cada tablon a SU pata. Fallada: corrido un puesto.
    const quiero = bien ? patas[i] : patas[(i + 1) % patas.length];
    const caja = await p.evaluate((ids) => {
      const t = document.querySelector("[data-qa=tablon][data-tablon=" + JSON.stringify(ids.t) + "]");
      const z = document.querySelector("[data-qa=pata][data-pata=" + JSON.stringify(ids.p) + "]");
      if (!t || !z) return null;
      const a = t.getBoundingClientRect(), b = z.getBoundingClientRect();
      return { x: a.left + a.width / 2, y: a.top + a.height / 2, zx: b.left + b.width / 2, zy: b.top + b.height / 2 };
    }, { t: patas[i], p: quiero });
    if (!caja) { console.log("  ✗ R1: no encuentro el tablon " + patas[i]); process.exitCode = 1; continue; }
    await arrastrar(p, { x: caja.x, y: caja.y }, { x: caja.zx, y: caja.zy });
    const dentro = await p.evaluate((id) => {
      const z = document.querySelector("[data-qa=pata][data-pata=" + JSON.stringify(id) + "]");
      return z ? z.getAttribute("data-dentro") : "";
    }, quiero);
    if (dentro !== patas[i]) { console.log("  ✗ R1: el tablon no entro en la pata (" + quiero + " tiene '" + dentro + "')"); process.exitCode = 1; }
  }
  await recta(p);
  if (bien) await intercambio(p, patas);
}

// ⚠ CON LOS CUATRO TABLONES PUESTOS LA MESA SE ENDEREZA, acierte o no (la
//   autora, 2026-12-16: "ya puse las opciones y aun aparece chueco"). No es un
//   veredicto: dice "ya no falta ninguno".
//   El fallo que esto vigila es sutil: la animacion de cojera GANA al transform
//   en linea, asi que el angulo puede estar bien calculado y la mesa seguir
//   torcida. Por eso se mide el transform REAL, no la variable.
//   Calibrado en rojo con la animacion siempre puesta: cantaba -1.40 grados.
async function recta(p) {
  await p.waitForTimeout(1100);
  const g = await p.evaluate(() => {
    const m = document.querySelector("[data-qa=mesa]");
    if (!m) return null;
    const t = getComputedStyle(m).transform;
    if (!t || t === "none") return 0;
    const n = t.slice(t.indexOf("(") + 1, -1).split(",").map(Number);
    return Math.atan2(n[1], n[0]) * 180 / Math.PI;
  });
  if (g === null) { console.log("  ✗ R1: no encuentro la mesa"); process.exitCode = 1; return; }
  if (Math.abs(g) > 0.2) {
    console.log("  ✗ R1: con los cuatro puestos la mesa sigue chueca (" + g.toFixed(2) + " grados)");
    process.exitCode = 1;
  } else console.log("  ✓ con los cuatro tablones la mesa queda recta");
}

// ⚠ UN TABLON COLOCADO SE LLEVA A OTRA PATA, y si esa esta ocupada LAS DOS SE
//   INTERCAMBIAN (la autora, 2026-12-16). Se comprueba yendo y volviendo, asi
//   la partida perfecta queda como estaba.
async function intercambio(p, patas) {
  const dentroDe = (id) => p.evaluate((x) => {
    const z = document.querySelector("[data-qa=pata][data-pata=" + JSON.stringify(x) + "]");
    return z ? z.getAttribute("data-dentro") : null;
  }, id);
  const centro = (id) => p.evaluate((x) => {
    const r = document.querySelector("[data-qa=pata][data-pata=" + JSON.stringify(x) + "]").getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }, id);
  const A = patas[0], B = patas[1];
  const antesA = await dentroDe(A), antesB = await dentroDe(B);
  await arrastrar(p, await centro(A), await centro(B));
  const trasA = await dentroDe(A), trasB = await dentroDe(B);
  if (!(trasA === antesB && trasB === antesA)) {
    console.log("  ✗ R1: arrastrar de pata a pata NO intercambia (" + A + ":" + trasA + " · " + B + ":" + trasB + ")");
    process.exitCode = 1;
  }
  await arrastrar(p, await centro(B), await centro(A));
  if (!((await dentroDe(A)) === antesA && (await dentroDe(B)) === antesB)) {
    console.log("  ✗ R1: el intercambio no se puede deshacer");
    process.exitCode = 1;
  }
}

// ── R2 · empujar arriba o abajo ──────────────────────────────────────────
async function jugarR2(p, bien) {
  for (let n = 0; n < 6; n++) {
    const id = await p.locator("[data-qa=en-cinta]").getAttribute("data-ficha").catch(() => null);
    if (!id) break;
    const queda = await p.evaluate((x) => J9_L10T8_QUEDAN.some((f) => f.id === x), id);
    // Perfecta: arriba lo que se queda. Fallada: justo al reves.
    const arriba = bien ? queda : !queda;
    const caja = await p.evaluate(() => {
      const n = document.querySelector("[data-qa=en-cinta]");
      const r = n.getBoundingClientRect();
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
    });
    await arrastrar(p, caja, { x: caja.x, y: caja.y + (arriba ? -95 : 95) });
    const donde = await p.evaluate((x) => {
      const n = document.querySelector("[data-qa=ficha-puesta][data-ficha=" + JSON.stringify(x) + "]");
      return n ? n.getAttribute("data-donde") : "";
    }, id);
    if (donde !== (arriba ? "arriba" : "abajo")) {
      console.log("  ✗ R2: " + id + " no aterrizo donde se la empujo (quedo en '" + donde + "')");
      process.exitCode = 1;
    }
  }
}

// ── R3 · apretar el sello sobre el documento ─────────────────────────────
async function jugarR3(p, bien) {
  const DOCS = await p.evaluate(() => J9_L10T8_DOCS);
  for (let n = 0; n < DOCS; n++) {
    const doc = await p.locator("[data-qa=documento]").getAttribute("data-doc").catch(() => null);
    if (!doc) break;
    const sellos = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa=sello]")).map((s) => s.getAttribute("data-sello")));
    const quiero = bien ? doc : sellos.filter((s) => s !== doc)[0];
    await p.locator("[data-qa=sello][data-sello=" + JSON.stringify(quiero) + "]").click();
    // ⚠ EL SELLO SE QUEDA A LA VISTA antes de que entre el siguiente
    //   expediente (la autora, 2026-12-16): primero tiene que verse la marca
    //   en ESTE documento, y solo despues avanzar el despacho.
    await p.waitForTimeout(250);
    if (!(await p.locator("[data-qa=marca]").count())) {
      console.log("  ✗ R3: el sello " + quiero + " no se posa en el documento");
      process.exitCode = 1;
    }
    await p.waitForTimeout(900);
    if (n < DOCS - 1) {
      const txt = await p.locator("[data-qa=contador]").innerText();
      if (txt.indexOf("documento " + (n + 2)) < 0) {
        console.log("  ✗ R3: tras sellar con " + quiero + " el despacho no avanzo (" + txt + ")");
        process.exitCode = 1;
      }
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
    await p.waitForTimeout(700);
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
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 10 · Tema 8");
  process.exit(fallos ? 1 : 0);
})();
