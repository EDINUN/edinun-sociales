// e2e del Libro 7 · Tema 2: entra desde el Home, juega las TRES rondas
// resolviendolas solo con lo que se ve en pantalla (igual que un chico) y
// comprueba que una partida perfecta cierra en 10 ⭐ sobre 10.
// ⚠ Nada sale de variables internas: las cifras se leen del DOM.
const { chromium } = require("playwright");
const path = require("path");
const URL = require("url").pathToFileURL(path.join(__dirname, "..", "index.html")).href;
const MUESCAS = 36;

let fallos = 0;
const di = (t, ok) => { console.log((ok ? "  ok  " : "  MAL ") + t); if (!ok) fallos++; };
const num = (t) => Number(String(t).replace(/[^0-9]/g, ""));

async function ronda1(page) {
  const d = await page.evaluate(() => {
    const filas = [...document.querySelectorAll("[data-qa^='fila-']")].map((f) => ({
      id: f.getAttribute("data-qa").slice(5),
      hab: Number(f.lastElementChild.textContent.replace(/[^0-9]/g, "")),
    }));
    const p = document.querySelector("[data-qa^='barra-']").parentElement.parentElement.getBoundingClientRect();
    return { filas, plot: { bottom: p.bottom, height: p.height } };
  });
  for (const f of d.filas) {
    const m = Math.round(f.hab / 500000);
    const h = await page.locator(`[data-qa='mango-${f.id}']`).boundingBox();
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, d.plot.bottom - (m / MUESCAS) * d.plot.height, { steps: 6 });
    await page.mouse.up();
  }
  di("R1 — las cuatro barras levantadas, ¡VERIFICAR! encendido", !(await page.locator("button:has-text('¡VERIFICAR!')").isDisabled()));
}

async function ronda2(page) {
  // Los limites de cada franja se leen de la propia leyenda, no de dentro del juego.
  // ⚠ Esperar a que la leyenda este pintada: leerla a medio montar devolvia
  //   limites vacios y la sonda pintaba las seis en la misma franja SIN avisar.
  await page.waitForSelector("[data-qa='franja-0']");
  await page.waitForTimeout(250);
  const topes = await page.evaluate(() => [0, 1, 2, 3].map((i) => {
    const t = document.querySelector(`[data-qa='franja-${i}']`).textContent;
    // ⚠ Quedarse solo con las cifras de habitantes: el rotulo tambien lleva los
    //   numeros 3, 6 y 10 del porcentaje, y colarlos daba limites absurdos.
    // ⚠ El juego separa los miles con un espacio FINO (no el de la barra
    //   espaciadora): buscar [0-9 ] partia 508 170 en 508 y 170, los dos se
    //   caian del filtro y los limites salian vacios. Se parte por todo lo que
    //   no sea digito y se queda con los numeros largos.
    // Primero se PEGA el separador de miles (el caracter suelto que queda entre
    //   dos digitos) y luego ya se parte por lo que no sea digito.
    const unido = t.replace(/([0-9])[^0-9](?=[0-9])/g, "$1");
    return unido.replace(/[^0-9]+/g, ",").split(",").filter((x) => x.length >= 4).map(Number);
  }));
  di("R2 — la leyenda entrega sus cuatro limites", topes.every((x) => x.length > 0));
  const obj = await page.evaluate(() => [...document.querySelectorAll("[data-qa^='prov-']")]
    .filter((p) => (p.getAttribute("stroke-dasharray") || "none") !== "none")
    .map((p) => p.getAttribute("data-qa").slice(5)));
  di(`R2 — se reparten 6 provincias (${obj.join(", ")})`, obj.length === 6);
  for (const n of obj) {
    await page.evaluate((x) => document.querySelector(`[data-qa='prov-${x}']`)
      .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), n);
    await page.waitForTimeout(50);
    const hab = num(await page.locator("[data-qa='ficha']").textContent());
    // menos de T0 · de T0 a T1 · de T1 a T2 · T2 o mas
    const f = hab < topes[0][0] ? 0 : hab < topes[1][1] ? 1 : hab < topes[2][1] ? 2 : 3;
    await page.locator(`[data-qa='franja-${f}']`).click();
    await page.waitForTimeout(50);
  }
  di("R2 — las seis pintadas, ¡VERIFICAR! encendido", !(await page.locator("button:has-text('¡VERIFICAR!')").isDisabled()));
}

async function ronda3(page) {
  const o = await page.evaluate(() => [...document.querySelectorAll("[data-qa^='ficha-']")]
    .map((f) => ({ id: f.getAttribute("data-qa").slice(6), v: Number(f.lastElementChild.textContent.replace(/[^0-9]/g, "")) }))
    .sort((a, b) => b.v - a.v).map((x) => x.id));
  for (let i = 0; i < 4; i++) {
    const f = await page.locator(`[data-qa='ficha-${o[i]}']`).boundingBox();
    const h = await page.locator(`[data-qa='hueco-${i}']`).boundingBox();
    await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(60);
  }
  di("R3 — las cuatro en su puesto, ¡VERIFICAR! encendido", !(await page.locator("button:has-text('¡VERIFICAR!')").isDisabled()));
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") < 0) errores.push(m.text()); });
  await page.goto(URL);

  await page.click("button:has-text('Libro 7')");
  await page.waitForTimeout(250);
  // Con UN solo tema el Home no enseña pastillas: lo deja elegido y basta ENTRAR.
  const dice = await page.locator("body").innerText();
  di("el Libro 7 abre y anuncia su tema", dice.indexOf("Crecimiento de la población del Ecuador") >= 0);
  await page.fill("input", "Sonda");
  di("con el nombre escrito, ENTRAR se enciende", !(await page.locator("button:has-text('ENTRAR')").isDisabled()));
  await page.click("button:has-text('ENTRAR')");
  await page.waitForTimeout(250);
  await page.click("button:has-text('¡VAMOS,')");
  await page.waitForSelector("[data-qa^='mango-']", { timeout: 15000 });

  for (const [i, jugar] of [ronda1, ronda2, ronda3].entries()) {
    await jugar(page);
    await page.click("button:has-text('¡VERIFICAR!')");
    await page.waitForTimeout(i === 2 ? 7000 : 7000);
  }

  const txt = await page.locator("body").innerText();
  di(`la partida perfecta cierra en 10 / 10 → ${(txt.match(/10\s*\/\s*10/) || ["no aparece"])[0]}`, /10\s*\/\s*10/.test(txt));
  di(`el reporte dice de qué tema es`, txt.indexOf("Crecimiento de la población") >= 0 || txt.indexOf("La población del Ecuador") >= 0);
  di(`sin errores de consola → ${errores.length}${errores.length ? " :: " + errores[0].slice(0, 120) : ""}`, errores.length === 0);

  await browser.close();
  console.log(fallos === 0 ? "\nTODO EN VERDE" : `\n${fallos} FALLOS`);
  process.exit(fallos === 0 ? 0 : 1);
})();
