// aire-l9t1.js — ¿está el contenido bien repartido en el carril, o se amontona
// arriba y deja una franja muerta abajo?
//
// El detector de solapes da verde aunque media ronda esté vacía: esto mide otra
// cosa. Por cada ronda y cada estado dice cuánto del carril (462 px) se usa y
// cuánto aire queda ARRIBA y ABAJO. Lo pidió la autora, que cazó a ojo dos
// franjas muertas en el Libro 8.
//   node .planning/aire-l9t1.js
//
// Criterio: se avisa si el desnivel entre el aire de arriba y el de abajo pasa
// de 8 px (se lee como descuido) o si sobran más de 60 px sin usar.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");
// ⚠ SOBRANTE 60: la R2 llegó a dejar 118 px sin usar. Lo que lo arregló no fue
//   bajar el umbral, fue RESERVAR el alto de la bandeja llena y del cuadro de
//   palabras: sin eso la ronda encogía 60 px mientras se jugaba y cambiaba 95
//   según la sigla que tocara. Si alguien vuelve a tocar esos altos, que lo
//   compruebe también con sigla-cabe-l9t1.js, que fuerza las tres siglas.
const DESNIVEL = 8, SOBRANTE = 60;

async function medir(p, etiqueta, avisos) {
  await p.evaluate(() => document.fonts.ready);
  const r = await p.evaluate(() => {
    const en = document.querySelector("[data-qa=enunciado]");
    if (!en) return null;
    const cont = en.parentElement;
    const cr = cont.getBoundingClientRect();
    const esc = cr.height / (cont.offsetHeight || 1);
    let top = 1e9, bot = -1e9;
    Array.from(cont.children).forEach((c) => {
      const b = c.getBoundingClientRect();
      if (b.height < 1) return;
      top = Math.min(top, b.top); bot = Math.max(bot, b.bottom);
    });
    return {
      carril: Math.round(cr.height / esc),
      usado: Math.round((bot - top) / esc),
      arriba: Math.round((top - cr.top) / esc),
      abajo: Math.round((cr.bottom - bot) / esc),
    };
  });
  if (!r) { avisos.push(etiqueta + ": no encontré la ronda"); return etiqueta + "  ?"; }
  const desnivel = Math.abs(r.arriba - r.abajo);
  const sobra = r.carril - r.usado;
  // ⚠ Y si `sobra` es NEGATIVO, la ronda se SALE del carril. Sin este aviso el
  //   medidor daba OK a una ronda que desbordaba 49 px por arriba y por abajo.
  const mal = desnivel > DESNIVEL || sobra > SOBRANTE || sobra < 0;
  if (desnivel > DESNIVEL) avisos.push(etiqueta + ": " + r.arriba + " px arriba contra " + r.abajo + " abajo");
  if (sobra > SOBRANTE) avisos.push(etiqueta + ": sobran " + sobra + " px de carril sin usar");
  if (sobra < 0) avisos.push(etiqueta + ": SE SALE del carril por " + (-sobra) + " px");
  return etiqueta.padEnd(26) + "usa " + String(r.usado).padStart(3) + "/" + r.carril +
    "  arriba " + String(r.arriba).padStart(3) + "  abajo " + String(r.abajo).padStart(3) + "  " + (mal ? "✗" : "OK");
}

(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const avisos = [];

  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.fill(".ed-input", "QA");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);

  // ── R1 ──
  await p.waitForSelector("[data-qa=sello]");
  console.log(await medir(p, "R1 sin sellar", avisos));
  {
    const sello = await p.locator("[data-qa=sello]").boundingBox();
    const doc = await p.locator("[data-qa=doc]").first().boundingBox();
    await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
    await p.mouse.down();
    await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 6 });
    await p.mouse.up();
    await p.waitForTimeout(250);
  }
  console.log(await medir(p, "R1 sellada", avisos));
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  console.log(await medir(p, "R1 revelada", avisos));
  await p.waitForTimeout(8200);

  // ── R2 ──
  await p.waitForSelector("[data-qa=hueco]");
  console.log(await medir(p, "R2 sin llenar", avisos));
  const huecos = await p.locator("[data-qa=hueco]").count();
  for (let i = 0; i < huecos; i++) {
    const pal = p.locator("[data-qa=palabra]").first();
    if (!(await pal.count())) break;
    const a = await pal.boundingBox();
    const h = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(70);
  }
  console.log(await medir(p, "R2 llena", avisos));
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  console.log(await medir(p, "R2 revelada", avisos));
  await p.waitForTimeout(8200);

  // ── R3 ──
  await p.waitForSelector("[data-qa=pergamino]");
  console.log(await medir(p, "R3 sin pintar", avisos));
  const svg = await p.locator("[data-qa=mapa-pinta]").boundingBox();
  const ancho = await p.evaluate(() => J11_L9_MAPA.w);
  const esc = svg.width / ancho;
  for (const iso of await p.evaluate(() => J11_L9_GRAN_COLOMBIA.slice())) {
    const pt = await p.evaluate((k) => J11_L9_MAPA.anclas[k], iso);
    await p.mouse.click(svg.x + pt[0] * esc, svg.y + pt[1] * esc);
    await p.waitForTimeout(60);
  }
  console.log(await medir(p, "R3 pintada", avisos));
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  console.log(await medir(p, "R3 revelada", avisos));

  await br.close();
  if (avisos.length) { console.log("\n✗ REPARTO:"); avisos.forEach((a) => console.log("  " + a)); process.exit(1); }
  console.log("\n✓ Las tres rondas reparten el aire por igual arriba y abajo.");
})();
