// arrastre-l10t2.js — dos cosas que el ojo no ve:
//  (A) R1: si una casilla del piso esta BIEN y su vecina mal, el revelado de la
//      vecina NO puede escribir el nombre que ya esta bien puesto al lado.
//  (B) R3: arrastrar un borne no puede DESMONTAR los bornes. Si el nodo del DOM
//      cambia de identidad a mitad del gesto, React los esta remontando en cada
//      pointermove: eso era el lag que noto la autora.
//   node .planning/arrastre-l10t2.js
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
async function arrastrar(p, o, d) {
  const a = await o.boundingBox(), z = await d.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down(); await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 8 }); await p.mouse.up();
  await p.waitForTimeout(90);
}

(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  let fallos = 0;
  await entrar(p);

  // ── (A) revelado sin repetir ──────────────────────────────────────────
  // Se repite con VARIOS repartos: que un reparto suelto no pise el fallo no
  // significa que no exista. Con el codigo viejo (revelado por indice) basta
  // con que alguno de estos repartos tenga la pareja cruzada.
  async function rondaA() {
    const bancos = await p.evaluate(() => ({ v: J11_L10_VIRREINATOS, a: J11_L10_AUDIENCIAS }));
    const bandeja = await p.locator("[data-qa=bloque]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
    const aud = bandeja.filter((n) => bancos.a.indexOf(n) >= 0);
    const vir = bandeja.filter((n) => bancos.v.indexOf(n) >= 0);
    const fuera = bandeja.filter((n) => bancos.a.indexOf(n) < 0 && bancos.v.indexOf(n) < 0);
    // ⚠ El reparto esta elegido a proposito: la UNICA audiencia bien puesta es la
    //   TERCERA del banco, y va en la PRIMERA casilla del piso. Asi la casilla y
    //   el indice no coinciden, que es justo cuando el revelado por indice
    //   escribia en verde un nombre ya colocado al lado.
    const base = [aud[2], fuera[0], fuera[1], vir[1]];
    const arriba = [vir[0], aud[0]];
    for (let k = 0; k < 4; k++) await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + base[k] + "']"), p.locator("[data-qa=hueco]").nth(2 + k));
    for (let k = 0; k < 2; k++) await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + arriba[k] + "']"), p.locator("[data-qa=hueco]").nth(k));
    await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
    await p.waitForTimeout(700);
    const estado = await p.locator("[data-qa=hueco]").evaluateAll((n) => n.map((x) => ({
      puesto: x.getAttribute("data-puesto"),
      revela: x.querySelector("[data-qa=revelado]") ? x.querySelector("[data-qa=revelado]").textContent : null,
    })));
    const bienPuestos = [];
    estado.forEach(function (h, i) {
      const nivel = i < 2 ? "virrey" : "audiencia";
      const n = h.puesto;
      const suNivel = bancos.v.indexOf(n) >= 0 ? "virrey" : bancos.a.indexOf(n) >= 0 ? "audiencia" : "fuera";
      if (n && suNivel === nivel) bienPuestos.push(n);
    });
    let malos = 0;
    estado.forEach(function (h, i) {
      if (!h.revela) return;
      if (bienPuestos.indexOf(h.revela) >= 0) { console.log("  ✗ hueco " + i + " revela [" + h.revela + "], que YA esta bien puesto al lado"); malos++; }
    });
    const revelados = estado.map((h) => h.revela).filter(Boolean);
    if (new Set(revelados).size !== revelados.length) { console.log("  ✗ el revelado repite un nombre entre huecos"); malos++; }
    if (!malos) console.log("  ✓ reparto ok  revela [" + revelados.join(" · ") + "]  bien puestos [" + bienPuestos.join(" · ") + "]");
    return malos;
  }
  for (let vuelta = 0; vuelta < 5; vuelta++) {
    fallos += await rondaA();
    if (vuelta < 4) await entrar(p);          // recarga -> reparto nuevo
  }
  await p.waitForTimeout(300);

  // ── (B) los bornes de la R3 no se remontan ────────────────────────────
  await p.waitForTimeout(9500);              // pasa a la R2
  const cedidos = await p.evaluate(() => J11_L10_CEDIDOS);
  const enJuego = await p.locator("[data-qa=pieza]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
  const M = await p.evaluate(() => ({ w: J11_L10_MAPA.w, piezas: J11_L10_MAPA.piezas }));
  const cajaSvg = await p.locator("[data-qa=mapa] svg").boundingBox();
  const panel = await p.locator("[data-qa=panel]").boundingBox();
  const s2 = cajaSvg.width / M.w;
  for (const n of enJuego.filter((x) => cedidos.indexOf(x) >= 0)) {
    const q = M.piezas[n];
    await p.mouse.move(cajaSvg.x + q.cx * s2, cajaSvg.y + q.cy * s2);
    await p.mouse.down();
    await p.mouse.move(panel.x + panel.width / 2, panel.y + panel.height - 30, { steps: 8 });
    await p.mouse.up();
    await p.waitForTimeout(110);
  }
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(9800);

  const hayBornes = await p.locator("[data-qa=borne]").count();
  if (hayBornes !== 6) { console.log("  ✗ no estoy en la R3 (bornes: " + hayBornes + ")"); fallos++; }
  else {
    await p.evaluate(() => {
      window.__marca = 0;
      document.querySelectorAll("[data-qa=borne]").forEach((el, n) => { el.__id = n + 1; });
    });
    const bi = p.locator("[data-qa=borne][data-lado=i][data-k='0']");
    const bd = p.locator("[data-qa=borne][data-lado=d][data-k='2']");
    const a = await bi.boundingBox(), z = await bd.boundingBox();
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 40 });
    const vivos = await p.evaluate(() => {
      const n = Array.from(document.querySelectorAll("[data-qa=borne]"));
      return { total: n.length, conId: n.filter((e) => e.__id).length };
    });
    await p.mouse.up(); await p.waitForTimeout(200);
    if (vivos.conId === vivos.total) console.log("  ✓ R3  los " + vivos.total + " bornes son los MISMOS nodos tras 40 movimientos (no se remontan)");
    else { console.log("  ✗ R3  " + (vivos.total - vivos.conId) + " de " + vivos.total + " bornes se remontaron durante el arrastre"); fallos++; }
  }

  await b.close();
  console.log(fallos ? "FALLOS: " + fallos : "OK  revelado sin repetir y arrastre sin remontajes");
  process.exit(fallos ? 1 : 0);
})();
