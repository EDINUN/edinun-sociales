// Mide el hueco REAL entre el bloque RONDA del HUD y lo mas alto de la ronda.
//
// ⚠ POR QUE EXISTE ESTA SONDA APARTE. La de e2e-l10t2.js medía "alto <= 462"
//   DENTRO del carril y daba OK (451 · 456 · 429) mientras la autora veía el
//   enunciado montado sobre la palabra RONDA. Medir el ALTO no es medir el
//   SOLAPE: el carril es flex centrado, así que un contenido que "cabe" por
//   altura puede empezar por encima del borde de arriba. Aquí se comparan dos
//   rectángulos de verdad: el del HUD y el del contenido de la ronda.
const { chromium } = require("playwright");
const U = "file:///" + __dirname.replace(/\\/g, "/").replace("/.planning", "") + "/index.html";
const MIN = 6;   // px de lienzo que deben quedar libres entre RONDA y la ronda
let fallos = 0;
const ok = (c, m) => { console.log((c ? "  ✓ " : "  x  ") + m); if (!c) fallos++; };

// ⚠ ESPERAR A QUE LA RONDA CAMBIE DE VERDAD. Darle unos segundos al revelado
//   no vale: en este tema dura mas, y la sonda se quedaba midiendo la ronda
//   ANTERIOR creyendo que era la siguiente. Asi se midio tres veces la R1 y se
//   dio por bueno un diagnostico entero que era falso. Se espera al enunciado.
async function pasarRonda(p, enunciadoViejo) {
  for (let i = 0; i < 80; i++) {
    await p.waitForTimeout(250);
    const t = await p.evaluate(() => {
      const e = document.querySelector("[data-qa=enunciado]");
      return e ? e.textContent.trim() : null;
    });
    if (t && t !== enunciadoViejo) return t;
  }
  throw new Error("la ronda no cambio: sigue en «" + enunciadoViejo + "»");
}

async function enunciado(p) {
  return await p.evaluate(() => {
    const e = document.querySelector("[data-qa=enunciado]");
    return e ? e.textContent.trim() : null;
  });
}

async function medir(p) {
  return await p.evaluate(() => {
    const lab = [...document.querySelectorAll("span.ed-label")].find(
      (d) => d.textContent.trim().toLowerCase() === "ronda");
    const en = document.querySelector("[data-qa=enunciado]");
    if (!lab || !en) return null;
    const hud = lab.parentElement.getBoundingClientRect();
    const carril = en.closest("div[style*='position: absolute']");
    const esc = carril.getBoundingClientRect().height / 462;
    // ⚠ Se ignoran los contenedores que ocupan el carril entero: el carril
    //   arranca en 60 y el HUD llega mas abajo, asi que contarlo daria un
    //   solape constante que no es el que ve la autora.
    const caja = carril.getBoundingClientRect();
    let y0 = Infinity, quien = "?";
    carril.querySelectorAll("*").forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (r.height >= caja.height - 2 && r.width >= caja.width - 2) return;
      if (r.top < y0) { y0 = r.top; quien = (e.getAttribute("data-qa") || e.tagName) + " h=" + (r.height / esc).toFixed(0); }
    });
    // Y cuanto mide TODO el contenido, para saber si el problema es el alto.
    let yb = -Infinity;
    carril.querySelectorAll("*").forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (r.height >= caja.height - 2 && r.width >= caja.width - 2) return;
      yb = Math.max(yb, r.bottom);
    });
    return { hueco: (y0 - hud.bottom) / esc, carril: (caja.top - hud.bottom) / esc,
             quien: quien, alto: (yb - y0) / esc };
  });
}

// Rellena la ronda de cualquier manera, solo para poder pasar a la siguiente.
async function rellenar(p) {
  const fichas = await p.$$("[data-qa=ficha]");
  if (fichas.length) {
    const huecos = await p.$$("[data-qa=piso][data-piso]");
    for (let k = 0; k < fichas.length; k++) {
      const libres = await p.$$("[data-qa=ficha]");
      await libres[0].click(); await p.waitForTimeout(80);
      await huecos[k].click(); await p.waitForTimeout(130);
    }
    return;
  }
  const monedas = await p.$$("[data-qa=moneda]");
  if (monedas.length) {
    for (let k = 0; k < monedas.length; k++) {
      const libres = await p.$$("[data-qa=suelta]");
      await libres[0].click(); await p.waitForTimeout(80);
      const m = await p.$$("[data-qa=moneda]");
      await m[k].click(); await p.waitForTimeout(130);
    }
    return;
  }
  for (let v = 0; v < 6; v++) {
    const g = await p.$("[data-qa=colgada]");
    if (!g) break;
    const m = await p.$$("[data-muelle]");
    await m[0].click(); await p.waitForTimeout(200);
  }
}

const PANTALLAS = [
  { w: 1920, h: 969, n: "1920x969 (el de la autora)" },
  { w: 1280, h: 800, n: "1280x800" },
  { w: 1366, h: 768, n: "1366x768" },
];

async function unaPantalla(b, V) {
  console.log("\n— " + V.n + " —");
  const p = await b.newPage({ viewport: { width: V.w, height: V.h } });
  await p.goto(U); await p.waitForTimeout(2200);
  await p.click("button:has-text('Libro 10')"); await p.waitForTimeout(300);
  await p.click("button:has-text('Países y desarrollo')"); await p.waitForTimeout(250);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')"); await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')"); await p.waitForTimeout(900);

  for (let r = 0; r < 3; r++) {
    const quien = await enunciado(p);
    console.log("  [" + quien + "]");
    const ini = await medir(p);
    if (r === 0 && ini) console.log("    el carril arranca " + ini.carril.toFixed(1) + " px bajo RONDA");
    ok(ini && ini.hueco >= MIN, "R" + (r + 1) + " inicial: " + (ini ? ini.hueco.toFixed(1) : "?") + " px libres bajo RONDA (mínimo " + MIN + ")" + (ini ? "   [arriba: " + ini.quien + " · contenido " + ini.alto.toFixed(0) + " de 448]" : ""));
    await rellenar(p);
    const jug = await medir(p);
    ok(jug && jug.hueco >= MIN, "R" + (r + 1) + " jugada:  " + (jug ? jug.hueco.toFixed(1) : "?") + " px libres bajo RONDA");
    const bv = await p.$("button:has-text('¡VERIFICAR!')");
    if (bv && await bv.isEnabled()) { await bv.click(); await p.waitForTimeout(700); }
    else { console.log("    (¡VERIFICAR! apagado: la ronda no quedo completa)"); }
    const rev = await medir(p);
    ok(rev && rev.hueco >= MIN, "R" + (r + 1) + " revelado: " + (rev ? rev.hueco.toFixed(1) : "?") + " px libres bajo RONDA");
    if (r < 2) await pasarRonda(p, quien);
  }
  await p.close();
}

(async () => {
  const b = await chromium.launch();
  for (const V of PANTALLAS) await unaPantalla(b, V);
  await b.close();
  console.log(fallos ? "\nHAY SOLAPE (" + fallos + ")" : "\nSIN SOLAPE");
  process.exit(fallos ? 1 : 0);
})();
