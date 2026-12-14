// gestos-l9t2.js — Libro 9 · Tema 2: ¿SE VE lo que hace la mano?
//
// R2 "La cadena": ¿se mueve la ficha con el dedo?
// R3 "El cartel": ¿tacha al mantener aplastado, y NO tacha si se suelta antes?
//
// La autora lo canto el 2026-12-14 mirando la pantalla: *"como es que arrastro
// y la ficha no se arrastra no entiendo"*. Y tenia razon dos veces:
//   1. la ficha llevada se quedaba clavada (solo se apartaban las demas), y
//   2. el navegador SELECCIONABA EL TEXTO y arrastraba su fantasma encima.
// El e2e no lo veia: comprobaba el resultado del arrastre, no el arrastre.
//
//   node .planning/arrastre-l9t2.js
//
// ⚠ Mide sobre el DOM real: donde esta la ficha mientras el dedo esta abajo.
const { chromium } = require("playwright");
const e = require("./e2e-l9t2-partes.js");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  let malas = 0;
  await e.entrar(p);
  await e.jugarR1(p, true); await e.verificar(p);
  await p.waitForSelector("[data-qa^=eslabon-]", { timeout: 20000 });
  await p.waitForTimeout(400);

  const ids = await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa^=eslabon-]"))
    .sort((a, b) => Number(a.dataset.puesto) - Number(b.dataset.puesto))
    .map((x) => x.getAttribute("data-qa")));
  const ficha = p.locator("[data-qa='" + ids[0] + "']");
  const a = await ficha.boundingBox();
  const z = await p.locator("[data-qa='" + ids[ids.length - 1] + "']").boundingBox();
  const salida = a.y;
  const viaje = (z.y + z.height / 2) - (a.y + a.height / 2);

  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2 + viaje * 0.6, { steps: 10 });
  await p.waitForTimeout(120);

  const enElAire = (await ficha.boundingBox()).y;
  const recorrido = enElAire - salida;
  const esperado = viaje * 0.6;
  if (recorrido >= esperado * 0.7) {
    console.log("  ✓ la ficha SIGUE al dedo (" + Math.round(recorrido) + " px de los " + Math.round(esperado) + " que bajo el dedo)");
  } else {
    console.log("  ✗ la ficha NO se mueve: recorrio " + Math.round(recorrido) + " px con el dedo " + Math.round(esperado) + " px mas abajo");
    malas++;
  }

  const sel = await p.evaluate(() => String(window.getSelection()));
  if (sel.trim() === "") console.log("  ✓ no se selecciona el texto al arrastrar");
  else { console.log("  ✗ el navegador SELECCIONO el texto: \"" + sel.slice(0, 50) + "…\""); malas++; }

  await p.mouse.up();
  await p.waitForTimeout(400);
  const puestoFinal = await p.locator("[data-qa='" + ids[0] + "']").getAttribute("data-puesto");
  if (Number(puestoFinal) > 0) console.log("  ✓ al soltarla se queda en otro puesto (ahora el " + (Number(puestoFinal) + 1) + "º)");
  else { console.log("  ✗ la ficha volvio a su puesto: el arrastre no hizo nada"); malas++; }

  // ── R3: se tacha MANTENIENDO APLASTADO ───────────────────────────────────
  await e.verificar(p);
  await p.waitForSelector("[data-qa=frase]", { timeout: 20000 });
  await p.waitForTimeout(400);
  const f0 = p.locator("[data-qa=frase]").first();
  const c = await f0.boundingBox();

  // 1. Un aplaston CORTO no tacha nada: asi un roce no tacha sin querer.
  await p.mouse.move(c.x + c.width / 2, c.y + c.height / 2);
  await p.mouse.down();
  await p.waitForTimeout(180);
  await p.mouse.up();
  await p.waitForTimeout(200);
  if (await f0.getAttribute("data-tachada") === "0") console.log("  ✓ soltar antes de tiempo NO tacha");
  else { console.log("  ✗ un toque corto ya tacha: un roce tacharia sin querer"); malas++; }

  // 2. Mientras se aplasta, la raya CRECE (se ve cuanto falta).
  await p.mouse.down();
  await p.waitForTimeout(260);
  const ancho = await p.evaluate(() => {
    const b = document.querySelector("[data-qa=aplastando]");
    return b ? b.getBoundingClientRect().width : -1;
  });
  if (ancho > 0) console.log("  ✓ la raya crece mientras se aplasta (" + Math.round(ancho) + " px a medio camino)");
  else { console.log("  ✗ aplastando no se ve NADA: no hay forma de saber cuanto falta"); malas++; }
  await p.waitForTimeout(500);
  await p.mouse.up();
  await p.waitForTimeout(250);
  if (await f0.getAttribute("data-tachada") === "1") console.log("  ✓ mantener aplastada la frase la tacha");
  else { console.log("  ✗ mantener aplastada NO la tacho"); malas++; }

  // 3. El toque seco es el deshacer: DESTACHA.
  await p.mouse.down(); await p.waitForTimeout(120); await p.mouse.up();
  await p.waitForTimeout(250);
  if (await f0.getAttribute("data-tachada") === "0") console.log("  ✓ un toque seco la destacha (todo lo puesto se puede quitar)");
  else { console.log("  ✗ no hay forma de destachar con un toque"); malas++; }

  await b.close();
  console.log(malas ? "FALLA  " + malas + " problema(s) con los gestos" : "OK  los gestos de la cadena y del cartel se ven y funcionan");
  process.exit(malas ? 1 : 0);
})();
