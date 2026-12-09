// muro-l9t2.js — R3 del Libro 9 · Tema 2: el muro solo marca lo que necesita
// explicacion.
//   - bloque que se queda y HACIA BIEN en quedarse -> borde neutro, sin ✓ ni verde
//   - bloque que se queda y DEBIA caer             -> rojo, "✗ Te falto"
//   - bloque que se saco                           -> se juzga abajo, en el suelo
//   node .planning/muro-l9t2.js
//
// ⚠ LO PIDIO LA AUTORA el 2026-12-09: el borde verde premiaba un bloque que ella
//   no habia tocado. Mismo criterio que el Libro 10 Tema 2.
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

function centroDe(caja) { return { x: caja.x + caja.width / 2, y: caja.y + caja.height / 2 }; }

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  p.on("pageerror", (e) => fallos.push("PAGEERROR " + e.message));

  await p.goto(U); await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click(); await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Revoluciones independentistas" }).click(); await p.waitForTimeout(250);
  await p.fill(".ed-input", "QA");
  await p.getByRole("button", { name: /ENTRAR/ }).click(); await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click(); await p.waitForTimeout(900);

  // ⚠ Las dos primeras rondas se juegan con el MISMO gesto que el e2e del tema:
  //   inventarse uno generico no funciona (la R1 son palancas en un carril).
  async function arrastrarXY(a, z) {
    await p.mouse.move(a[0], a[1]); await p.mouse.down();
    await p.mouse.move(z[0], z[1], { steps: 8 }); await p.mouse.up();
    await p.waitForTimeout(140);
  }
  await p.waitForSelector("[data-qa^=palanca-]", { timeout: 20000 });
  const ids = await p.$$eval("[data-qa^=palanca-]", (es) => es.map((e) => e.getAttribute("data-qa")));
  for (const qa of ids) {
    const id = qa.replace("palanca-", "");
    const carril = await p.locator("[data-qa=carril-" + id + "]").boundingBox();
    const arriba = (await p.locator("[data-qa=arriba-" + id + "]").textContent()).trim();
    const vaArriba = arriba === "Suben" || arriba === "Entra";
    const y = vaArriba ? carril.y + 5 : carril.y + carril.height - 5;
    await arrastrarXY([carril.x + carril.width / 2, carril.y + carril.height / 2], [carril.x + carril.width / 2, y]);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(5400);

  await p.waitForSelector("[data-qa^=hueco-]", { timeout: 20000 });
  const fichas = await p.$$eval("[data-qa^=ficha-]", (es) => es.map((e) => e.getAttribute("data-qa").replace("ficha-", "")));
  const orden = fichas.slice().sort();
  for (let i = 0; i < orden.length; i++) {
    const a = centroDe(await p.locator("[data-qa=ficha-" + orden[i] + "]").boundingBox());
    const z = centroDe(await p.locator("[data-qa=hueco-" + i + "]").boundingBox());
    await arrastrarXY([a.x, a.y], [z.x, z.y]);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9200);

  await p.waitForSelector("[data-qa^=bloque-]", { timeout: 20000 });
  // ⚠ Se saca UN bloque solo: asi quedan en el muro los dos casos que importan,
  //   el que hacia bien en quedarse y el que DEBIA caer y no se saco.
  const info = await p.evaluate(() => {
    const el = document.querySelectorAll("[data-qa^=bloque-]");
    return Array.from(el).map((e) => e.getAttribute("data-qa").replace("bloque-", ""));
  });
  const cae = await p.evaluate(() => {
    const r = {};
    (window.__L9T2_BLOQUES || []).forEach(function (b) { r[b.id] = b.cae; });
    return r;
  });
  // ⚠ Se saca uno que NO debia caer, nunca el que si: si por azar se sacaba "El
  //   dominio español", no quedaba ningun bloque en el caso "te falto" y la sonda
  //   se quedaba sin probar justo lo que vino a probar.
  const textos = await p.evaluate(function () {
    const r = {};
    document.querySelectorAll("[data-qa^=bloque-]").forEach(function (e) {
      r[e.getAttribute("data-qa").replace("bloque-", "")] = (e.textContent || "").trim();
    });
    return r;
  });
  const saco = info.filter(function (id) { return textos[id] !== "El dominio español"; })[0] || info[0];
  {
    const a = centroDe(await p.locator("[data-qa=bloque-" + saco + "]").boundingBox());
    const z = centroDe(await p.locator("[data-qa=suelo]").boundingBox());
    await p.mouse.move(a.x, a.y); await p.mouse.down();
    await p.mouse.move(z.x, z.y, { steps: 8 }); await p.mouse.up();
    await p.waitForTimeout(250);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);

  const visto = await p.evaluate(function () {
    const out = [];
    document.querySelectorAll("[data-qa^=bloque-]").forEach(function (e) {
      const cs = getComputedStyle(e);
      out.push({
        id: e.getAttribute("data-qa").replace("bloque-", ""),
        texto: (e.textContent || "").trim(),
        borde: cs.borderTopColor,
        enSuelo: !!document.querySelector("[data-qa=caido-" + e.getAttribute("data-qa").replace("bloque-", "") + "]"),
      });
    });
    return out;
  });

  const VERDE = /46,\s*204,\s*143/;
  visto.forEach(function (x) {
    const falto = x.texto.indexOf("Te faltó") >= 0;
    if (x.enSuelo) { console.log("  · " + x.id + " lo sacó: se juzga abajo"); return; }
    if (VERDE.test(x.borde)) { fallos.push("el bloque [" + x.id + "] se quedó en el muro y lleva borde VERDE: " + x.borde); return; }
    if (falto) {
      // ⚠ AMBAR, no rojo: olvidarse no es equivocarse. Unificado el 2026-12-09.
      const ROJO = /255,\s*107,\s*107|196,\s*57,\s*47/;
      if (x.texto.indexOf("✗") < 0) fallos.push("el bloque [" + x.id + "] dice «Te faltó» sin ✗");
      else if (ROJO.test(x.borde)) fallos.push("el bloque [" + x.id + "] faltó y va en ROJO: " + x.borde);
      else console.log("  ✓ " + x.id + " debía caer y no lo sacó → «" + x.texto + "», ámbar");
    } else {
      console.log("  ✓ " + x.id + " hacía bien en quedarse → sin marca ni verde");
    }
  });
  if (!visto.some(function (x) { return !x.enSuelo && x.texto.indexOf("Te faltó") >= 0; })) {
    fallos.push("ningún bloque quedó como «Te faltó»: el reparto no probó ese caso");
  }

  await b.close();
  console.log(fallos.length ? "FALLA\n  " + fallos.join("\n  ") : "OK  el muro solo marca lo que necesita explicación");
  process.exit(fallos.length ? 1 : 0);
})();
