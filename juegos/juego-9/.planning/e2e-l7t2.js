// e2e del Libro 7 · Tema 2: entra desde el Home, juega las TRES rondas
// resolviendolas solo con lo que se ve en pantalla (igual que un chico) y
// comprueba que una partida perfecta cierra en 10 ⭐ sobre 10.
// ⚠ Nada sale de variables internas: las cifras se leen del DOM.
const { chromium } = require("playwright");
const path = require("path");
const URL = require("url").pathToFileURL(path.join(__dirname, "..", "index.html")).href;
const MUESCAS = 36;

// Mide la ronda dentro de su caja (452 x 462 del lienzo). ⚠ NO se mide el
// envoltorio inset:0, que ocupa la caja entera por definicion y daria
// "cabe" siempre: se mide lo que cuelga de el.
async function encuadre(page) {
  return page.evaluate(() => {
    const caja = [...document.querySelectorAll("div")].find((d) => {
      const st = d.style;
      return st.position === "absolute" && st.top === "60px" && st.left === "215px";
    });
    const c = caja.getBoundingClientRect(), env = caja.firstElementChild;
    const dentro = [];
    [...env.children].forEach((h) => { dentro.push(h); h.querySelectorAll("*").forEach((x) => dentro.push(x)); });
    let l = 1e9, t = 1e9, r = -1e9, b = -1e9;
    dentro.forEach((el) => {
      const q = el.getBoundingClientRect();
      if (q.width < 1 || q.height < 1) return;
      l = Math.min(l, q.left); t = Math.min(t, q.top); r = Math.max(r, q.right); b = Math.max(b, q.bottom);
    });
    const k = c.width / 470;   // el lienzo va escalado: se mide en sus unidades
    return { izq: (l - c.left) / k, der: (c.right - r) / k, arr: (t - c.top) / k, aba: (c.bottom - b) / k };
  });
}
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
  di(`R2 — se reparten 2 provincias, una chica y una grande (${obj.join(", ")})`, obj.length === 2);
  for (const n of obj) {
    await page.evaluate((x) => document.querySelector(`[data-qa='prov-${x}']`)
      .dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })), n);
    await page.waitForTimeout(50);
    const hab = num(await page.locator("[data-qa='ficha']").textContent());
    // menos de T0 · de T0 a T1 · de T1 a T2 · T2 o mas
    let f = hab < topes[0][0] ? 0 : hab < topes[1][1] ? 1 : hab < topes[2][1] ? 2 : 3;
    // PEOR: las seis MAL, para medir el revelado mas alto que puede salir.
    if (process.env.PEOR) f = (f + 1) % 4;
    await page.locator(`[data-qa='franja-${f}']`).click();
    await page.waitForTimeout(50);
  }
  di("R2 — las dos pintadas, ¡VERIFICAR! encendido", !(await page.locator("button:has-text('¡VERIFICAR!')").isDisabled()));
}

async function ronda3(page) {
  const o = await page.evaluate(() => [...document.querySelectorAll("[data-qa^='ficha-']")]
    // ⚠ La cifra de 2022 es la del ULTIMO span, no la del ultimo hijo: ese hijo
    //   lleva los DOS anios y juntarlos daba un numero inventado con el que la
    //   sonda ordenaba mal y culpaba al juego.
    .map((f) => { const sp = f.querySelectorAll("span"); return { id: f.getAttribute("data-qa").slice(6), v: Number(sp[sp.length - 1].textContent.replace(/[^0-9]/g, "")) }; })
    .sort((a, b) => b.v - a.v).map((x) => x.id));
  const orden = process.env.PEOR ? o.slice().reverse() : o;
  for (let i = 0; i < 4; i++) {
    const f = await page.locator(`[data-qa='ficha-${orden[i]}']`).boundingBox();
    const h = await page.locator(`[data-qa='hueco-${i}']`).boundingBox();
    await page.mouse.move(f.x + f.width / 2, f.y + f.height / 2);
    await page.mouse.down();
    await page.mouse.move(h.x + h.width / 2, h.y + h.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(60);
  }
  di("R3 — las cuatro en su puesto, ¡VERIFICAR! encendido", !(await page.locator("button:has-text('¡VERIFICAR!')").isDisabled()));

  // Una ficha YA COLOCADA se puede volver a arrastrar, y si cae sobre un puesto
  // ocupado las dos se INTERCAMBIAN. Se comprueba moviendo la 1.a a la 3.a y
  // devolviendola: si el intercambio no existiera, una de las dos se perderia y
  // la partida ya no cerraria en 10.
  const leo = () => page.evaluate(() => [0, 1, 2, 3].map((i) => {
    const f = document.querySelector(`[data-qa='hueco-${i}']`).querySelector("[data-qa^='ficha-']");
    return f ? f.getAttribute("data-qa").slice(6) : null;
  }));
  const antes = await leo();
  const mueve = async (a, b) => {
    const fa = await page.locator(`[data-qa='hueco-${a}'] [data-qa^='ficha-']`).boundingBox();
    const hb = await page.locator(`[data-qa='hueco-${b}']`).boundingBox();
    await page.mouse.move(fa.x + fa.width / 2, fa.y + fa.height / 2);
    await page.mouse.down();
    await page.mouse.move(hb.x + hb.width / 2, hb.y + hb.height / 2, { steps: 8 });
    await page.mouse.up();
    await page.waitForTimeout(90);
  };
  await mueve(0, 2);
  const medio = await leo();
  di(`R3 — una ficha ya puesta se vuelve a arrastrar e INTERCAMBIA (${antes[0]}/${antes[2]} → ${medio[0]}/${medio[2]})`,
     medio[0] === antes[2] && medio[2] === antes[0] && medio.filter((x) => x).length === 4);
  await mueve(2, 0);
  const vuelta = await leo();
  di("R3 — y se deshace volviendo a arrastrarla", vuelta.join() === antes.join());
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  page.on("pageerror", (e) => errores.push(String(e)));
  page.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") < 0 && m.text().indexOf("[BABEL]") < 0) errores.push(m.text()); });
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

  const arranques = [];
  for (const [i, jugar] of [ronda1, ronda2, ronda3].entries()) {
    const m = await encuadre(page);
    arranques.push(Math.round(m.arr));
    di(`R${i + 1} cabe en su caja (holguras ${Math.round(m.izq)}/${Math.round(m.der)}/${Math.round(m.arr)}/${Math.round(m.aba)})`,
       m.izq >= -1 && m.der >= -1 && m.arr >= -1 && m.aba >= -1);
    await jugar(page);
    await page.click("button:has-text('¡VERIFICAR!')");
    if (i === 1 && process.env.PEOR) {
      await page.waitForTimeout(600);
      const m = await encuadre(page);
      di(`R2 con las DOS falladas sigue cabiendo (abajo sobran ${Math.round(m.aba)})`, m.aba >= -1);
    }
    if (i === 2 && process.env.PEOR) {
      await page.waitForTimeout(600);
      const m = await encuadre(page);
      di(`R3 con las CUATRO falladas sigue cabiendo (abajo sobran ${Math.round(m.aba)})`, m.aba >= -1);
    }
    await page.waitForTimeout(i === 2 ? 7000 : 7000);
  }

  di(`las tres rondas arrancan a la misma altura → ${arranques.join(" ")}`, new Set(arranques).size === 1);
  const txt = await page.locator("body").innerText();
  if (process.env.VERBOSO) console.log(txt.slice(txt.indexOf("ESTADO")-200, txt.indexOf("ESTADO")+700));
  // Una a una: si falla, que se sepa CUAL. La nota global sola no lo dice.
  const filas = txt.slice(txt.indexOf("ESTADO")).split(String.fromCharCode(10)).filter((l) => /^[123]	/.test(l));
  filas.forEach((l) => di("ronda " + l.slice(0, 1) + " perfecta — " + l.slice(2, 44), l.trim().slice(-1) === "✓"));
  di(`la partida perfecta cierra en 10 / 10 → ${(txt.match(/10\s*\/\s*10/) || ["no aparece"])[0]}`, /10\s*\/\s*10/.test(txt));
  di(`el reporte dice de qué tema es`, txt.indexOf("Crecimiento de la población") >= 0 || txt.indexOf("La población del Ecuador") >= 0);
  di(`sin errores de consola → ${errores.length}${errores.length ? " :: " + errores[0].slice(0, 120) : ""}`, errores.length === 0);

  await browser.close();
  console.log(fallos === 0 ? "\nTODO EN VERDE" : `\n${fallos} FALLOS`);
  process.exit(fallos === 0 ? 0 : 1);
})();
