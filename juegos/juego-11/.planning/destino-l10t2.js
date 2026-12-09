// destino-l10t2.js — R2: tras verificar, cada territorio tiene que decir QUE HIZO
// EL JUGADOR con el (bien entregado / no se cedia / te falto entregarlo / bien
// dejado), y los que faltaron tienen que haber VIAJADO al panel. Se juega a proposito MEZCLADO: algunos cedidos
// entregados, algun cedido dejado en el mapa y algun no-cedido entregado.
//   node .planning/destino-l10t2.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U); await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click(); await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Fronteras en América Latina" }).click(); await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click(); await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click(); await p.waitForTimeout(900);
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  let fallos = 0;
  await entrar(p);

  // R1 de cualquier manera, solo para llegar a la R2.
  for (let k = 0; k < 4; k++) {
    const o = p.locator("[data-qa=bloque]").first();
    const d = p.locator("[data-qa=hueco]").nth(2 + k);
    const a = await o.boundingBox(), z = await d.boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down(); await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 }); await p.mouse.up();
    await p.waitForTimeout(90);
  }
  for (let k = 0; k < 2; k++) {
    const o = p.locator("[data-qa=bloque]").first();
    const d = p.locator("[data-qa=hueco]").nth(k);
    const a = await o.boundingBox(), z = await d.boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down(); await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 6 }); await p.mouse.up();
    await p.waitForTimeout(90);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9800);

  // ── R2 jugada MEZCLADA ────────────────────────────────────────────────
  const cedidos = await p.evaluate(() => J11_L10_CEDIDOS);
  const enJuego = await p.locator("[data-qa=pieza]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
  const M = await p.evaluate(() => ({ w: J11_L10_MAPA.w, piezas: J11_L10_MAPA.piezas }));
  const caja = await p.locator("[data-qa=mapa] svg").boundingBox();
  const panel = await p.locator("[data-qa=panel]").boundingBox();
  const s = caja.width / M.w;
  const si = enJuego.filter((n) => cedidos.indexOf(n) >= 0);
  const no = enJuego.filter((n) => cedidos.indexOf(n) < 0);
  // Entrego todos los cedidos MENOS uno, y encima entrego un no-cedido.
  // ⚠ TODOS=1 entrega los seis: es el caso que mas aprieta el panel, que tiene
  //   alto fijo y overflow oculto. Si cabe esto, cabe cualquier partida.
  // ⚠ NADA=1 entrega SOLO UNO equivocado (la ronda no deja verificar con cero):
  //   asi los cedidos viajan todos al panel de golpe, el otro extremo del recorte.
  const entrego = process.env.NADA === "1" ? no.slice(0, 1) : process.env.TODOS === "1" ? enJuego.slice() : si.slice(0, Math.max(1, si.length - 1)).concat(no.slice(0, 1));
  for (const n of entrego) {
    const q = M.piezas[n];
    await p.mouse.move(caja.x + q.cx * s, caja.y + q.cy * s);
    await p.mouse.down();
    await p.mouse.move(panel.x + panel.width / 2, panel.y + panel.height - 30, { steps: 8 });
    await p.mouse.up(); await p.waitForTimeout(110);
  }
  console.log("  jugada: entregados [" + entrego.join(", ") + "]  dejados [" + enJuego.filter((n) => entrego.indexOf(n) < 0).join(", ") + "]");
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(800);

  // Cada territorio en juego tiene que llevar su linea de destino, y decir la verdad.
  const vistos = await p.evaluate(() => {
    const out = [];
    document.querySelectorAll("[data-qa=rotulo]").forEach((t) => {
      const sp = t.querySelectorAll("tspan");
      out.push({ donde: "mapa", n: t.getAttribute("data-nombre"), nombre: sp[0] ? sp[0].textContent : t.textContent, destino: sp[1] ? sp[1].textContent : null });
    });
    document.querySelectorAll("[data-qa=entregado]").forEach((d) => {
      const t = d.querySelectorAll("div");
      out.push({ donde: "panel", n: d.getAttribute("data-nombre"), nombre: t[0] ? t[0].textContent : "", destino: d.querySelector("[data-qa=destino]") ? d.querySelector("[data-qa=destino]").textContent : null });
    });
    return out;
  });
  const limpio = (x) => x.replace(/[✓✗]\s*/g, "").trim();
  if (vistos.length !== enJuego.length) { console.log("  ✗ veo " + vistos.length + " rotulos para " + enJuego.length + " territorios"); fallos++; }
  vistos.forEach(function (v) {
    // ⚠ Por el NOMBRE REAL del dato, nunca por el rotulo: comparando el texto,
    //   "Nuevo Leon" se emparejaba con "Nuevo Mexico" y la sonda cantaba un fallo
    //   que no existia.
    const n = v.n;
    if (!n || enJuego.indexOf(n) < 0) { console.log("  ✗ rotulo sin territorio: " + JSON.stringify(v)); fallos++; return; }
    const cedido = cedidos.indexOf(n) >= 0, entregado = entrego.indexOf(n) >= 0;
    // ⚠ El acierto no lleva frase: lo dice el ✓. Lo que se queda en el mapa no
    //   lleva ni frase ni simbolo. Solo habla lo que necesita explicacion.
    const esperado = entregado ? (cedido ? "" : "no se cedía") : (cedido ? "te faltó" : "");
    // ⚠ Al verificar, lo cedido vive en el PANEL aunque no se haya entregado:
    //   los que faltaron viajan alli. Lo que se quedo en el mapa es lo NO cedido.
    const dondeToca = cedido || entregado ? "panel" : "mapa";
    if (v.donde !== dondeToca) { console.log("  ✗ " + n + " aparece en el " + v.donde + " y tocaba el " + dondeToca); fallos++; }
    const dicho = (v.destino || "").trim();
    if (dicho !== esperado) { console.log("  ✗ " + v.donde + "  [" + limpio(v.nombre) + "] dice «" + dicho + "» y debia decir «" + esperado + "»"); fallos++; }
    // El simbolo va por ACIERTO, no por si se cedio: un cedido que falto lleva ✗.
    const simbolo = v.nombre.indexOf("✓") >= 0 ? "✓" : v.nombre.indexOf("✗") >= 0 ? "✗" : "";
    const simboloToca = cedido === entregado ? "✓" : "✗";
    if (v.donde === "mapa" && simbolo) { console.log("  ✗ " + n + " se queda en el mapa y lleva un " + simbolo + ": no debia llevar nada"); fallos++; }
    else if (v.donde === "panel" && simbolo !== simboloToca) { console.log("  ✗ " + n + " lleva " + (simbolo || "nada") + " y le tocaba " + simboloToca); fallos++; }
    else console.log("  ✓ " + v.donde + "  " + (simbolo ? simbolo + " " : "") + n + (dicho ? "  «" + dicho + "»" : "  (sin frase)"));
  });

  // ⚠ LO PIDIO LA AUTORA el 2026-12-09: "los paises que se quedan en el mapa no
  //   deberian pintarse de verde". Acertar sin hacer nada no se premia: se quedan
  //   del color del resto de Mexico.
  const enMapa = await p.evaluate(function () {
    const out = [];
    document.querySelectorAll("[data-qa=pieza]").forEach(function (e) {
      if (e.getAttribute("data-entregado") === "1") return;
      out.push({ n: e.getAttribute("data-nombre"), fill: e.getAttribute("fill") });
    });
    return out;
  });
  enMapa.forEach(function (x) {
    if (/2ecc8f/i.test(x.fill)) { console.log("  ✗ [" + x.n + "] se queda en el mapa y está pintado de VERDE"); fallos++; }
    else if (/ff6b6b/i.test(x.fill)) { console.log("  ✗ [" + x.n + "] se queda en el mapa y está pintado de ROJO"); fallos++; }
    else console.log("  ✓ [" + x.n + "] se queda en el mapa, sin color");
  });

  // ⚠ Los rotulos del mapa viven DENTRO del SVG: el medidor general de solapes
  //   no los ve. La segunda linea los hace mas altos, asi que se comparan aqui
  //   todas las parejas con su caja real.
  const solapes = await p.evaluate(() => {
    const t = Array.from(document.querySelectorAll("[data-qa=rotulo]"));
    const cajas = t.map((x) => ({ n: x.textContent, r: x.getBoundingClientRect() }));
    const malos = [];
    for (let i = 0; i < cajas.length; i++) {
      for (let j = i + 1; j < cajas.length; j++) {
        const a = cajas[i].r, b = cajas[j].r;
        const w = Math.min(a.right, b.right) - Math.max(a.left, b.left);
        const h = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
        if (w > 1 && h > 1) malos.push(cajas[i].n + " / " + cajas[j].n);
      }
    }
    return { malos: malos, n: cajas.length };
  });
  if (solapes.malos.length) { solapes.malos.forEach((m) => console.log("  ✗ rotulos montados: " + m)); fallos += solapes.malos.length; }
  else console.log("  ✓ los " + solapes.n + " rotulos del mapa no se montan entre si");

  // El panel no puede cortar nada al crecer las fichas.
  const corte = await p.evaluate(() => {
    const el = document.querySelector("[data-qa=panel]");
    return { sobra: el.scrollHeight - el.clientHeight, n: el.querySelectorAll("[data-qa=entregado]").length };
  });
  if (corte.sobra > 0) { console.log("  ✗ el panel corta " + corte.sobra + " px con " + corte.n + " fichas"); fallos++; }
  else console.log("  ✓ el panel no corta nada  (" + corte.n + " fichas)");

  await b.close();
  console.log(fallos ? "FALLOS: " + fallos : "OK  cada territorio dice adónde iba");
  process.exit(fallos ? 1 : 0);
})();
