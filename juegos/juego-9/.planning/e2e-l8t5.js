// e2e-l8t5.js — Libro 8 · Tema 5 "Ecuador: industria y economía".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10, regla de la nota
// sobre 10) y otra FALLADA a proposito, vigila la consola en las dos y mide
// que cada ronda quepa en el carril de 470 x 462.
//   node .planning/e2e-l8t5.js
//
// ⚠ Sin capturas: en la maquina de la autora `page.screenshot` falla siempre.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.click("button:has-text('Libro 8')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('Industria y economía')");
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

// Los ids de las fichas presentes, leidos del DOM: el banco se baraja y se
// reparte, asi que la sonda no puede dar por hecho cuales salieron.
async function ids(p, qa) {
  return await p.evaluate((sel) => Array.from(document.querySelectorAll("[data-qa^='" + sel + "-']"))
    .map((e) => e.getAttribute("data-qa").slice(sel.length + 1)), qa);
}

// Cuantas materias primas tienen su maquina EN LA MISMA FILA. Tiene que ser 0:
// con la maquina enfrente la tuberia sale recta y la ronda se resuelve mirando
// la fila, sin pensar. Lo cazo la autora jugando el 2026-12-11.
async function alineadas(p) {
  return await p.evaluate(() => {
    const y = (sel) => {
      const o = {};
      document.querySelectorAll("[data-qa^='" + sel + "-']").forEach((e) => {
        const r = e.getBoundingClientRect();
        o[e.getAttribute("data-qa").slice(sel.length + 1)] = Math.round(r.y + r.height / 2);
      });
      return o;
    };
    const a = y("prima"), b = y("maquina");
    return Object.keys(a).filter((id) => Math.abs(a[id] - b[id]) < 4).length;
  });
}

// El TRAMO MAS LARGO que dos cables recorren pegados (menos de 8 px uno del
// otro), medido sobre el path real del SVG en pasos de ~1/60 del cable.
// Cruzarse esta bien y da un tramo de 1 o 2 pasos; ir montado encima da un
// tramo largo, y entonces no se sabe cual va a cual. Lo cazo la autora jugando
// el 2026-12-11: "al trazar la tuberia se monta encima de la otra".
async function cablesPegados(p) {
  return await p.evaluate(() => {
    const ps = Array.from(document.querySelectorAll("path[data-qa^='tubo-']"))
      .filter((e) => e.getAttribute("data-qa") !== "tubo-en-vuelo");
    const puntos = ps.map((e) => {
      const L = e.getTotalLength(), out = [];
      for (let i = 0; i <= 60; i++) out.push(e.getPointAtLength((L * i) / 60));
      return out;
    });
    let peor = 0;
    for (let a = 0; a < puntos.length; a++) {
      for (let b = a + 1; b < puntos.length; b++) {
        let racha = 0;
        for (let i = 0; i < puntos[a].length; i++) {
          let min = 1e9;
          for (let j = 0; j < puntos[b].length; j++) {
            const dx = puntos[a][i].x - puntos[b][j].x, dy = puntos[a][i].y - puntos[b][j].y;
            const d = Math.sqrt(dx * dx + dy * dy);
            if (d < min) min = d;
          }
          if (min < 8) { racha++; if (racha > peor) peor = racha; } else racha = 0;
        }
      }
    }
    return peor;
  });
}

// ── R1 · se TRAZA la tuberia de la materia prima a su maquina ─────────────
// Se arrastra de verdad (pointerdown en la ficha, pointerup en la maquina),
// que es el gesto que pide la ronda.
async function jugarR1(p, bien) {
  const primas = await ids(p, "prima");
  for (let i = 0; i < primas.length; i++) {
    // Fallando: cada materia prima va a la maquina del VECINO.
    const destino = bien ? primas[i] : primas[(i + 1) % primas.length];
    const ok = await arrastrar(p, p.locator("[data-qa=prima-" + primas[i] + "]"), p.locator("[data-qa=maquina-" + destino + "]"));
    if (!ok) console.log("    ✗ no encuentro la ficha " + primas[i]);
  }
}

// ── R2 · se SACA DE LA MESA lo que no puso en marcha la industria ─────────
// ⚠ La primera se saca TOCANDO y las otras dos ARRASTRANDO: el respaldo tap
//   tiene que quedar cubierto como PRIMER gesto, no solo como intermedio.
const R2_SOBRAN = ["guerras", "crisis", "neolib"];   // las que hay que sacar
const R2_HACEN_FALTA = ["divisas", "estado", "cepal"];
async function arrastrarFuera(p, id) {
  const f = p.locator("[data-qa=mesa-" + id + "]");
  const a = await f.boundingBox();
  const b = await p.locator("[data-qa=bandeja]").boundingBox();
  if (!a || !b) throw new Error("no encuentro la ficha " + id + " o la bandeja");
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 6; i++) {
    await p.mouse.move(a.x + a.width / 2 + ((b.x + b.width / 2) - (a.x + a.width / 2)) * i / 6,
                       a.y + a.height / 2 + ((b.y + b.height / 2) - (a.y + a.height / 2)) * i / 6);
    await p.waitForTimeout(20);
  }
  await p.mouse.up();
  await p.waitForTimeout(260);
}
async function jugarR2(p, bien) {
  const sacar = bien ? R2_SOBRAN : R2_HACEN_FALTA;
  await p.click("[data-qa=mesa-" + sacar[0] + "]");    // a toque
  await p.waitForTimeout(280);
  await arrastrarFuera(p, sacar[1]);
  await arrastrarFuera(p, sacar[2]);
}

// ── R3 · se REORDENA la cadena intercambiando una ficha con otra ──────────
// ⚠ El orden bueno es el de J9_L8T5_CADENA. Si se toca el banco de la ronda,
//   hay que tocar esta lista o la sonda mentira.
const R3_CADENA = ["crisis", "divisas", "isi", "cepal", "autos", "neolib"];
async function eslabones(p) {
  return await p.$$eval("[data-qa^=eslabon-]", (es) => es.map((e) => e.dataset.qa.slice(8)));
}
// ⚠ El gesto NO es intercambiar: se mete la ficha EN MEDIO y las demas se
//   apartan. Arrastrar a la altura del sitio i, o tocar A y luego la ficha que
//   ocupa el sitio i, deja A en el sitio i y corre el resto.
async function meterEn(p, id, sitio, arrastrando, actual) {
  if (!arrastrando) {
    await p.click("[data-qa=eslabon-" + id + "]");
    await p.waitForTimeout(90);
    await p.click("[data-qa=eslabon-" + actual[sitio] + "]");
    await p.waitForTimeout(160);
    return 0;
  }
  const ra = await p.locator("[data-qa=eslabon-" + id + "]").boundingBox();
  const rd = await p.locator("[data-qa=eslabon-" + actual[sitio] + "]").boundingBox();
  await p.mouse.move(ra.x + ra.width / 2, ra.y + ra.height / 2);
  await p.mouse.down();
  for (let i = 1; i <= 6; i++) {
    await p.mouse.move(ra.x + ra.width / 2,
      ra.y + ra.height / 2 + ((rd.y + rd.height / 2) - (ra.y + ra.height / 2)) * i / 6);
    await p.waitForTimeout(25);
  }
  // ⚠ Vigila el SALTO al soltar: se graba donde esta la ficha cuadro a cuadro
  //   durante medio segundo. Si entre dos cuadros se mueve mas de 25 px, es que
  //   volvio de golpe a su sitio viejo antes de repintarse. Lo cazo la autora
  //   jugando el 2026-12-11 ("tiene un pequenio salto la opcion que estoy
  //   colocando").
  await p.evaluate((qa) => {
    window.__saltos = [];
    const el = document.querySelector("[data-qa=" + qa + "]");
    if (!el) return;
    let antes = null;
    const t0 = performance.now();
    (function tic() {
      if (performance.now() - t0 > 600) return;
      const y = el.getBoundingClientRect().top;
      if (antes !== null) window.__saltos.push(Math.abs(y - antes));
      antes = y;
      requestAnimationFrame(tic);
    })();
  }, "eslabon-" + id);
  await p.mouse.up();
  await p.waitForTimeout(700);
  const salto = await p.evaluate(() => Math.round(Math.max.apply(null, (window.__saltos || [0]).concat([0]))));
  if (salto > 25) {
    console.log("  \u2717 R3 la ficha DA UN SALTO al soltarla (" + salto + " px entre dos cuadros)");
    return salto;
  }
  return 0;
}
async function jugarR3(p, bien) {
  let saltos = 0;
  const actual = await eslabones(p);
  const ideal = actual.slice().sort((x, y) => R3_CADENA.indexOf(x) - R3_CADENA.indexOf(y));
  // La fallada deja la cadena justo del reves: ninguna uni\u00f3n encaja.
  const objetivo = bien ? ideal : ideal.slice().reverse();
  let primera = true;
  for (let i = 0; i < objetivo.length; i++) {
    if (actual[i] === objetivo[i]) continue;
    // ⚠ El primer movimiento va ARRASTRANDO y el resto a toques: los dos
    //   gestos tienen que quedar cubiertos, y el arrastre como PRIMERO.
    const salto = await meterEn(p, objetivo[i], i, primera, actual);
    if (salto) saltos += salto;
    primera = false;
    const j = actual.indexOf(objetivo[i]);
    actual.splice(j, 1);
    actual.splice(i, 0, objetivo[i]);
  }
  if (!saltos) console.log("  \u2713 R3 la ficha no da ning\u00fan salto al soltarla");
  const final = await eslabones(p);
  if (final.join(">") !== objetivo.join(">")) {
    throw new Error("la R3 no quedo como la sonda creia: " + final.join(">") + " en vez de " + objetivo.join(">"));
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
    if (r === 0) {
      const al = await alineadas(p);
      if (al === 0) console.log("  ✓ R1 ninguna máquina está enfrente de su materia prima");
      else { console.log("  ✗ R1 hay " + al + " máquina(s) en la fila de su materia prima: la tubería sale recta"); malas++; }
    }
    // Nada de verde ni rojo antes de ¡VERIFICAR!: se comprueba AQUI, con la
    // ronda ya jugada pero sin verificar.
    await jugadas[r](p, bien);
    await p.waitForTimeout(300);
    if (r === 0) {
      const peg = await cablesPegados(p);
      // Margen 8, CALIBRADO en rojo: con el fallo que vio la autora (todos los
      // cables por el mismo corredor y a la misma altura) la sonda marca 27-35
      // pasos; con los corredores y desvios propios, 3-4, que son cruces.
      if (peg <= 8) console.log("  \u2713 R1 ningún cable va montado sobre otro (tramo pegado más largo: " + peg + ")");
      else { console.log("  \u2717 R1 hay dos cables montados uno sobre otro (tramo pegado de " + peg + " pasos)"); malas++; }
    }
    const pinta = await p.evaluate(() => {
      const carril = document.querySelector("[data-qa=enunciado]").closest("div[style*='position: absolute']");
      const malos = ["rgb(46, 204, 143)", "rgb(255, 107, 107)", "rgb(31, 157, 87)"];
      let n = 0;
      carril.querySelectorAll("*").forEach((e) => {
        const s = getComputedStyle(e);
        [s.borderTopColor, s.backgroundColor, s.color, s.stroke].forEach((c) => { if (malos.indexOf(c) >= 0) n++; });
      });
      return n;
    });
    if (pinta > 0) { console.log("  ✗ R" + (r + 1) + ": hay verde o rojo ANTES de verificar (" + pinta + ")"); malas++; }

    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v.isDisabled().catch(() => true)) {
      console.log("  ✗ R" + (r + 1) + ": ¡VERIFICAR! sigue apagado despues de jugar");
      return { nota: null, malas: malas + 1, altos: altos };
    }
    await v.click();
    await p.waitForTimeout(600);
    const mv = await encuadre(p);
    if (mv && !(mv.izq >= -1 && mv.der >= -1 && mv.arr >= -1 && mv.aba >= -1)) {
      console.log("  ✗ R" + (r + 1) + " SE SALE con el revelado puesto");
      malas++;
    }
    // ⚠ Al revisar, la ronda no puede ENCOGER: si el banco desaparece y nadie
    //   ocupa su sitio, queda un hueco muerto debajo del ejercicio. Lo cazo la
    //   autora jugando el 2026-12-11 ("al revisarlo queda ese espacio vacio").
    if (mv && altos.length) {
      const antes = altos[altos.length - 1], baja = antes - Math.round(mv.alto);
      if (baja <= 40) console.log("  ✓ R" + (r + 1) + " no encoge al revisar (" + antes + " → " + Math.round(mv.alto) + ")");
      else { console.log("  ✗ R" + (r + 1) + " encoge " + baja + " px al revisar: queda un hueco vac\u00edo debajo"); malas++; }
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
    // Las doce ilustraciones de la R1 las genera la autora: mientras no esten,
    // la ficha sale solo con su texto. Se avisan APARTE, no como fallo;
    // cualquier OTRA 404 si lo es.
    p.on("requestfailed", (q) => {
      const u = q.url();
      if (u.indexOf("counter.php") >= 0) return;
      if (/assets\/(mp|pz)-[a-z]+\.jpg$/.test(u)) { faltan.push(u.split("/").pop()); return; }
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
    if (faltan.length) { const u = Array.from(new Set(faltan)); console.log("  ⚠ faltan " + u.length + " ilustracion(es): " + u.join(", ") + " (sale solo el texto)"); }
    if (errores.length) { console.log("  ERRORES:" + String.fromCharCode(10) + errores.join(String.fromCharCode(10))); fallos += errores.length; }
    else console.log("  ✓ 0 errores de consola");
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 8 · Tema 5");
  process.exit(fallos ? 1 : 0);
})();
