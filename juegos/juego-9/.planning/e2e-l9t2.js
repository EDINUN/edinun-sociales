// e2e-l9t2.js — Libro 9 · Tema 2 "Ecuador: problemas económicos y alternativas".
// Juega una partida PERFECTA (tiene que cerrar en 10 / 10) y otra FALLADA a
// proposito, vigila la consola en las dos, mide que cada ronda quepa en el
// carril de 470 x 462, que el revelado SE VEA, que nada se pinte de verde ni
// de rojo antes de ¡VERIFICAR! y que la ronda NO ENCOJA al revelar.
//   node .planning/e2e-l9t2.js
//
// ⚠ Sin capturas: en la maquina de la autora `page.screenshot` falla siempre.
// ⚠ NADA de bancos copiados: las respuestas buenas se le preguntan a la propia
//   pagina (los globales J9_L9T2_*), que es quien tiene el banco. Copiarlas
//   aqui ya hizo fallar un e2e del Libro 8 cuando el barajado las movio.
const path = require("path");
const { chromium } = require("playwright");

// Las piezas (entrar, encuadre, jugarR1..R3, sondas) viven en el modulo
// compartido, para que `cartel-l9t2.js` juegue EXACTAMENTE igual que esto.
const { U, entrar, encuadre, juicioPrematuro, revelosVisibles, jugarR1, jugarR2, jugarR3 } = require("./e2e-l9t2-partes.js");

// ⚠ ¿Se VE el revelado? Dentro de una capa, lo posicionado se pinta sobre lo
//   estatico: un revelado static con un absolute encima es invisible aunque
//   este en el DOM con opacity 1. Lo aprendio el Libro 8 a golpes.
// ── R1 · deslizar cada aguja hasta su cifra ───────────────────────────────
// ── R2 · reordenar la cadena metiendo la ficha en medio ───────────────────
// ── R3 · arreglar la palabra que esta del reves ─────────────────────────────────────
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
    const antes = m ? m.alto : null;
    await v.click();
    await p.waitForTimeout(600);
    const tapados = await revelosVisibles(p);
    if (tapados.length) { console.log("  ✗ R" + (r + 1) + " revelado INVISIBLE: " + tapados.join(" | ")); malas++; }
    const mv = await encuadre(p);
    if (mv && !(mv.izq >= -1 && mv.der >= -1 && mv.arr >= -1 && mv.aba >= -1)) {
      console.log("  ✗ R" + (r + 1) + " SE SALE con el revelado puesto" + " · alto " + Math.round(mv.alto) + " holguras " + [mv.izq, mv.der, mv.arr, mv.aba].map((x) => Math.round(x)).join("/"));
      malas++;
    }
    // ⚠ Al revelar la ronda NO ENCOGE: si algo desaparece, lo que queda crece
    //   para ocupar su sitio. Si no, queda un hueco muerto abajo.
    if (antes !== null && mv && mv.alto < antes - 40) {
      console.log("  ✗ R" + (r + 1) + " ENCOGE " + Math.round(antes - mv.alto) + " px al revisar");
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
    // Las ilustraciones de la cadena las genera la autora: mientras no esten,
    // la ficha cae al emoji. Se avisan APARTE; cualquier OTRA 404 si es fallo.
    p.on("requestfailed", (q) => {
      const u = q.url();
      if (u.indexOf("counter.php") >= 0) return;
      if (/assets\/kr-[a-z]+\.jpg$/.test(u)) { faltan.push(u.split("/").pop()); return; }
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
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  e2e del Libro 9 · Tema 2");
  process.exit(fallos ? 1 : 0);
})();
