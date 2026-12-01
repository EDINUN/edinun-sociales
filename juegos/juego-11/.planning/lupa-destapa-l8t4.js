// lupa-destapa-l8t4.js — la lupa tiene que destapar BIEN todos los países de
// América, no solo los tres que salen por azar en una partida.
//
// Pone la lupa sobre el ancla de CADA país y comprueba que la ficha que aparece
// es la suya. Así se caza el día que alguien cambie el mapa, el ancla o el modo
// de saber quién está debajo (isPointInFill) y, por ejemplo, el ancla de
// EE. UU. caiga en Canadá o el Perú se trague al Ecuador.
//   node .planning/lupa-destapa-l8t4.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo se mide sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");
const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const br = await chromium.launch();
  const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];

  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 8", exact: true }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);

  // Se salta la R1 y la R2 sin jugarlas bien: da igual el resultado, lo que
  // interesa es llegar a la R3.
  const claves1 = await p.locator("[data-qa=chincheta]").evaluateAll((gs) => gs.map((g) => g.getAttribute("data-k")));
  for (const k of claves1) {
    const cb = await p.locator("[data-qa=rotulo]").first().boundingBox();
    const gb = await p.locator('[data-qa=chincheta][data-k="' + k + '"]').boundingBox();
    await p.mouse.move(cb.x + cb.width / 2, cb.y + cb.height / 2);
    await p.mouse.down();
    await p.mouse.move(gb.x + gb.width / 2, gb.y + gb.height / 2, { steps: 4 });
    await p.mouse.up();
    await p.waitForTimeout(40);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9500);
  const bal = await p.locator("[data-qa=balanza]").count();
  for (let i = 0; i < bal; i++) {
    await p.locator("[data-qa=balanza]").nth(i).locator("[data-qa=ficha]").first().click();
    await p.waitForTimeout(40);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9500);

  await p.waitForSelector("[data-qa=mapa-lupa]");
  const svg = await p.locator("[data-qa=mapa-lupa]").boundingBox();
  const ancho = await p.evaluate(() => J11_L8_LUPA.w);
  const esc = svg.width / ancho;
  const claves = await p.evaluate(() => Object.keys(J11_L8_LUPA.paises));

  for (const k of claves) {
    const pt = await p.evaluate((kk) => J11_L8_LUPA.anclas[kk], k);
    const esperado = await p.evaluate((kk) => J11_L8_LUPA.nombres[kk], k);
    // Solo se mueve el ratón con el botón abajo (la lupa sigue al dedo) y se
    // sube SIN soltar sobre el país... no: soltar marcaría. Se arrastra hasta el
    // ancla, se lee la ficha, y se vuelve al mar antes de soltar.
    await p.mouse.move(svg.x + 20, svg.y + svg.height - 20);
    await p.mouse.down();
    await p.mouse.move(svg.x + pt[0] * esc, svg.y + pt[1] * esc, { steps: 6 });
    await p.waitForTimeout(90);
    const ficha = ((await p.locator("[data-qa=ficha-lupa]").textContent().catch(() => "")) || "").trim();
    if (ficha.indexOf(esperado) !== 0) fallos.push(k + ": la lupa dice «" + ficha + "» y debería decir «" + esperado + "»");
    await p.mouse.move(svg.x + 20, svg.y + svg.height - 20, { steps: 4 });
    await p.mouse.up();
    await p.waitForTimeout(60);
  }

  await br.close();
  console.log("  países probados: " + claves.length);
  if (fallos.length) { fallos.forEach((f) => console.log("  ✗ " + f)); process.exit(1); }
  console.log("OK  la lupa destapa el país que toca en todos");
})();
