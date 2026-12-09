// revelado-l9t1.js — cómo se ve el revelado de las tres rondas del Libro 9 ·
// Tema 2, con los cambios que pidió la autora el 2026-12-08:
//   R1 · el documento acertado dice "✓ CORRECTO".
//   R2 · lo que dice el libro va DENTRO del cuadro del enunciado y la bandeja
//        desaparece: nada de texto suelto al pie ni hueco vacío abajo.
//   R3 · el país pintado por error va en ROJO con su ✗; el que SE OLVIDO va en
//        AMBAR a rayas con "✗ ... · te falto"; y el verde es solo de lo que pinto.
//   node .planning/revelado-l9t1.js
//
// ⚠ Sin capturas: page.screenshot falla en esta maquina. Todo sobre el DOM.
const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const fallos = [];
  p.on("pageerror", (e) => fallos.push("PAGEERROR " + e.message));

  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 9", exact: true }).click();
  await p.waitForTimeout(350);
  await p.getByRole("button", { name: "Proyectos de integración en América" }).click();
  await p.fill(".ed-input", "QA");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForSelector("[data-qa=sello]");

  // ── R1 · se sella el documento BUENO y tiene que decir CORRECTO ──────────
  const pide = (await p.locator("[data-qa=enunciado]").textContent()).trim();
  const anio = await p.evaluate((t) => {
    const d = J11_L9_DOCS.find((x) => x.pregunta === t);
    return d ? d.anio : null;
  }, pide);
  if (!anio) throw new Error("no identifico el enunciado: " + pide);
  {
    const sello = await p.locator("[data-qa=sello]").boundingBox();
    const doc = await p.locator('[data-qa=doc][data-anio="' + anio + '"]').boundingBox();
    await p.mouse.move(sello.x + sello.width / 2, sello.y + sello.height / 2);
    await p.mouse.down();
    await p.mouse.move(doc.x + doc.width / 2, doc.y + doc.height / 2, { steps: 6 });
    await p.mouse.up();
  }
  await p.waitForTimeout(200);
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  const marca = ((await p.locator("[data-qa=doc-correcto]").textContent()) || "").trim();
  if (marca !== "✓ CORRECTO") fallos.push("R1: el documento acertado dice «" + marca + "» y tenía que decir «✓ CORRECTO»");
  await p.waitForTimeout(8500);

  // ── R2 · el dato va en el cuadro y NO queda nada suelto abajo ────────────
  await p.waitForSelector("[data-qa=hueco]");
  const dice = await p.evaluate(() => {
    const t = document.querySelector("[data-qa=sigla]").textContent;
    const s = J11_L9_SIGLAS.find((x) => t.indexOf(x.sigla) === 0);
    return s ? s.dice : null;
  });
  const ok = await p.locator("[data-qa=hueco]").evaluateAll((hs) => hs.map((h) => h.getAttribute("data-ok")));
  for (let i = 0; i < ok.length; i++) {
    const pal = p.locator("[data-qa=palabra]", { hasText: new RegExp("^" + ok[i] + "$") }).first();
    const a = await pal.boundingBox();
    const h = await p.locator("[data-qa=hueco]").nth(i).boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 5 });
    await p.mouse.up();
    await p.waitForTimeout(70);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  const enun2 = ((await p.locator("[data-qa=enunciado]").textContent()) || "").trim();
  if (enun2 !== dice) fallos.push("R2: el cuadro del enunciado dice «" + enun2 + "» en vez de lo que cuenta el libro");
  if (await p.locator("[data-qa=bandeja]").count()) fallos.push("R2: la bandeja vacía sigue ocupando sitio tras verificar");
  // En el sitio de la bandeja va el nombre completo, que es lo que llena el carril.
  const completo = ((await p.locator("[data-qa=nombre-completo]").textContent().catch(() => "")) || "").trim();
  const esperado = await p.evaluate((t) => {
    const g = J11_L9_SIGLAS.find((x) => t.indexOf(x.sigla) === 0);
    return g ? g.partes.map((x) => (typeof x === "string" ? x : x.w)).join(" ") : null;
  }, await p.locator("[data-qa=sigla]").textContent());
  if (completo !== esperado) fallos.push("R2: el nombre completo dice «" + completo + "» y esperaba «" + esperado + "»");
  const caja = await p.locator("[data-qa=nombre-completo]").boundingBox().catch(() => null);
  if (!caja || caja.height < 100) fallos.push("R2: el nombre completo no ocupa el sitio de la bandeja");
  // Y nada de texto por debajo del bloque de huecos.
  const colgando = await p.evaluate(() => {
    const panel = document.querySelector("[data-qa=hueco]").parentElement.getBoundingClientRect();
    return Array.from(document.querySelectorAll("div,span")).filter((el) => {
      if (el.children.length) return false;
      const t = (el.textContent || "").trim();
      if (t.length < 4) return false;
      if (el.closest("[data-qa=nombre-completo]")) return false;
      const r = el.getBoundingClientRect();
      return r.top > panel.bottom + 4 && r.left > 500 && r.right < 1500 && r.height > 0;
    }).map((el) => el.textContent.trim().slice(0, 30));
  });
  if (colgando.length) fallos.push("R2: cuelga texto bajo el ejercicio -> " + colgando.join(" | "));
  await p.waitForTimeout(8500);

  // ── R3 · un país mal pintado: rojo y ✗ ──────────────────────────────────
  await p.waitForSelector("[data-qa=mapa-pinta]");
  const malo = await p.evaluate(() => J11_L9_MAPA.tocables.filter((k) => J11_L9_GRAN_COLOMBIA.indexOf(k) < 0)[0]);
  const bueno = await p.evaluate(() => J11_L9_GRAN_COLOMBIA[0]);
  for (const iso of [malo, bueno]) {
    const svg = await p.locator("[data-qa=mapa-pinta]").boundingBox();
    const ancho = await p.evaluate(() => J11_L9_MAPA.w);
    const pt = await p.evaluate((k) => J11_L9_MAPA.anclas[k], iso);
    const esc = svg.width / ancho;
    await p.mouse.click(svg.x + pt[0] * esc, svg.y + pt[1] * esc);
    await p.waitForTimeout(90);
  }
  // Antes de verificar NO puede haber ni ✗ ni rojo.
  const antes = await p.locator("[data-qa=rotulo-pais]").evaluateAll((ts) => ts.map((t) => t.textContent).join(" "));
  if (antes.indexOf("✗") >= 0) fallos.push("R3: sale la ✗ antes de ¡VERIFICAR!");
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(1300);
  const rot = await p.locator("[data-qa=rotulo-pais]").evaluateAll((ts) =>
    ts.map((t) => ({ t: t.textContent.trim(), x: t.getAttribute("x") })));
  const nombreMalo = await p.evaluate((k) => J11_L9_MAPA.nombres[k] || k, malo);
  const elMalo = rot.filter((r) => r.t.indexOf(nombreMalo) >= 0)[0];
  if (!elMalo) fallos.push("R3: no encuentro el rótulo de " + nombreMalo);
  else if (elMalo.t.indexOf("✗") !== 0) fallos.push("R3: el país mal pintado dice «" + elMalo.t + "» y le falta la ✗");
  const relleno = await p.locator('[data-qa=pais][data-iso="' + malo + '"]').evaluate((el) => el.getAttribute("fill"));
  if (!/ff6b6b|#f|rgb\(255/i.test(relleno) || /2ecc8f/i.test(relleno)) fallos.push("R3: el país mal pintado no quedó en rojo -> " + relleno);
  const nombreBueno = await p.evaluate((k) => J11_L9_MAPA.nombres[k] || k, bueno);
  const elBueno = rot.filter((r) => r.t.indexOf(nombreBueno) >= 0)[0];
  if (elBueno && elBueno.t.indexOf("✗") === 0) fallos.push("R3: el país BIEN pintado salió con ✗");
  if (elBueno && elBueno.t.indexOf("te faltó") >= 0) fallos.push("R3: el país BIEN pintado dice «te faltó»");
  const rellenoBueno = await p.locator('[data-qa=pais][data-iso="' + bueno + '"]').evaluate((el) => el.getAttribute("fill"));
  if (!/2ecc8f/i.test(rellenoBueno)) fallos.push("R3: el país BIEN pintado no quedó verde -> " + rellenoBueno);

  // ⚠ LO PIDIO LA AUTORA el 2026-12-09: antes TODO lo que iba salia verde, lo
  //   hubiera pintado o no, asi que lo acertado y lo OLVIDADO eran identicos.
  //   Ahora el verde es solo suyo; lo que falto va rojo, a rayas, con ✗ y la
  //   palabra. En esta partida solo se pinto J11_L9_GRAN_COLOMBIA[0]: todos los
  //   demas de la lista son "te falto".
  const faltaron = await p.evaluate((pintado) => J11_L9_GRAN_COLOMBIA.filter((k) => k !== pintado), bueno);
  for (const iso of faltaron) {
    const nom = await p.evaluate((k) => J11_L9_MAPA.nombres[k] || k, iso);
    const r = rot.filter((x) => x.t.indexOf(nom) >= 0)[0];
    const pais = p.locator('[data-qa=pais][data-iso="' + iso + '"]');
    const pin = await pais.evaluate((el) => ({ fill: el.getAttribute("fill"), rayas: el.getAttribute("stroke-dasharray") }));
    // ⚠ AMBAR, no rojo: lo unifico la autora el 2026-12-09 con los juegos 6, 10 y
    //   12. El rojo es de lo que pinto de mas.
    if (/2ecc8f/i.test(pin.fill)) fallos.push("R3: [" + nom + "] se quedó sin pintar y aun así salió VERDE");
    else if (/ff6b6b/i.test(pin.fill)) fallos.push("R3: [" + nom + "] faltó y salió en ROJO, que es el color de lo que pintó de más");
    else if (!/f2c260/i.test(pin.fill)) fallos.push("R3: [" + nom + "] faltó y no salió en ámbar -> " + pin.fill);
    else if (!pin.rayas) fallos.push("R3: [" + nom + "] faltó y no lleva el borde a rayas");
    else if (!r) fallos.push("R3: [" + nom + "] faltó y no tiene rótulo");
    else if (r.t.indexOf("✗") !== 0 || r.t.indexOf("te faltó") < 0) fallos.push("R3: [" + nom + "] faltó y su rótulo dice «" + r.t + "»");
    else console.log("  ✓ R3  " + nom + " → «" + r.t + "», ámbar a rayas");
  }
  console.log("  ✓ R3  " + nombreBueno + " pintado y acertado → verde, sin palabras");

  await b.close();
  console.log(fallos.length ? "FALLA\n  " + fallos.join("\n  ") : "OK  R1 dice CORRECTO · R2 sin nada colgando abajo · R3 ámbar lo que faltó, rojo lo de más");
  process.exit(fallos.length ? 1 : 0);
})();
