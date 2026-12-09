const path = require("path");
const { chromium } = require("playwright");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.getByRole("button", { name: "Libro 10", exact: true }).click();
  await p.waitForTimeout(350);
  // ⚠ El Libro 10 tiene DOS temas: hay que elegir el tema antes de ENTRAR.
  await p.getByRole("button", { name: "Fronteras en América Latina" }).click();
  await p.waitForTimeout(300);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(400);
  await p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first().click();
  await p.waitForTimeout(900);
}

async function verificar(p) {
  await p.waitForTimeout(300);
  const v = p.getByRole("button", { name: "¡VERIFICAR!" });
  if (!(await v.count()) || (await v.isDisabled())) throw new Error("¡VERIFICAR! sigue apagado");
  await v.click();
  await p.waitForTimeout(9500);
}

async function arrastrarA(p, origen, x, y) {
  const a = await origen.boundingBox();
  await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
  await p.mouse.down();
  await p.mouse.move(x, y, { steps: 8 });
  await p.mouse.up();
  await p.waitForTimeout(90);
}
async function arrastrar(p, origen, destino) {
  const z = await destino.boundingBox();
  await arrastrarA(p, origen, z.x + z.width / 2, z.y + z.height / 2);
}

// revelado-l10t2.js — la R1, fallada A PROPOSITO: ¿enseña la respuesta correcta?
//   node .planning/revelado-l10t2.js
//
// ⚠ Nacio el 2026-12-09, de la autora: "¿seguro estas correcto sobre las
//   opciones que estan mal?". El marcado SI era correcto, pero la pantalla no
//   le daba con que comprobarlo: ni revelaba el acierto, ni enseñaba lo que
//   quedo en la bandeja, y el cartel de abajo hablaba de paises que no estaban.
// ⚠ Se comprueba el CONTENIDO, no la presencia: que el nombre revelado sea del
//   nivel que pide ese hueco. Una sonda que solo mire si existe el cartel pasa
//   en verde con el nombre equivocado dentro.

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
  await entrar(p);

  const banco = await p.evaluate(() => ({ v: J11_L10_VIRREINATOS, a: J11_L10_AUDIENCIAS }));
  const enBandeja = await p.locator("[data-qa=bloque]").evaluateAll((n) => n.map((x) => x.getAttribute("data-nombre")));
  const aud = enBandeja.filter((n) => banco.a.indexOf(n) >= 0);
  const vir = enBandeja.filter((n) => banco.v.indexOf(n) >= 0);
  const otros = enBandeja.filter((n) => banco.a.indexOf(n) < 0 && banco.v.indexOf(n) < 0);

  // Todo cambiado de piso Y los dos intrusos METIDOS dentro: asi la bandeja
  // se queda sin paises y el cartel viejo quedaba mintiendo.
  // ⚠ PAIS=1 deja UN pais sin colocar: es el unico reparto en el que se ve como
  //   queda en la bandeja lo que no va en ningun sitio. Sin esto, el reparto
  //   normal mete los dos intrusos dentro y la comprobacion no llega a correr.
  const base = process.env.PAIS === "1"
    ? vir.concat(otros.slice(0, 1)).concat(aud).slice(0, 4)
    : vir.concat(otros).slice(0, 4);
  const arriba = process.env.PAIS === "1"
    ? aud.filter(function (x) { return base.indexOf(x) < 0; }).slice(0, 2)
    : aud.slice(0, 2);
  for (let k = 0; k < 4; k++) await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + base[k] + "']"), p.locator("[data-qa=hueco]").nth(2 + k));
  for (let k = 0; k < 2; k++) await arrastrar(p, p.locator("[data-qa=bloque][data-nombre='" + arriba[k] + "']"), p.locator("[data-qa=hueco]").nth(k));
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
  await p.waitForTimeout(900);

  let fallos = 0;
  const r = await p.evaluate(() => {
    const huecos = Array.from(document.querySelectorAll("[data-qa=hueco]"));
    const rev = huecos.map((h) => {
      const e = h.querySelector("[data-qa=revelado]");
      return { nivel: h.getAttribute("data-nivel"), puesto: h.getAttribute("data-puesto"), revelado: e ? e.textContent.trim() : null };
    });
    const sobras = Array.from(document.querySelectorAll("[data-qa=sobra]")).map((x) => ({
      n: x.getAttribute("data-nombre"),
      bien: x.getAttribute("data-bien"),
      texto: (x.textContent || "").trim(),
      fondo: getComputedStyle(x).backgroundImage,
    }));
    const final = document.querySelector("[data-qa=bandeja-final]");
    return { rev, sobras, texto: final ? final.textContent : "", bancoV: J11_L10_VIRREINATOS, bancoA: J11_L10_AUDIENCIAS };
  });

  // 1 · Cada hueco fallado revela un nombre, y del nivel que le toca.
  r.rev.forEach((h, i) => {
    // ⚠ Un hueco BIEN resuelto no revela nada, y hace bien: solo habla lo que
    //   necesita explicacion. En PAIS=1 alguno sale bien a proposito.
    const suNivel = r.bancoV.indexOf(h.puesto) >= 0 ? "virrey" : r.bancoA.indexOf(h.puesto) >= 0 ? "audiencia" : "fuera";
    const acerto = !!h.puesto && suNivel === h.nivel;
    if (acerto) {
      if (h.revelado) { fallos++; console.log("  ✗ hueco " + i + " está BIEN y aun así revela [" + h.revelado + "]"); }
      else console.log("  ✓ hueco " + i + " (" + h.nivel + ")  puso [" + h.puesto + "]  acertado, no revela nada");
      return;
    }
    if (!h.revelado) { fallos++; console.log("  ✗ hueco " + i + " (" + h.nivel + ") no revela nada"); return; }
    const esVir = r.bancoV.indexOf(h.revelado) >= 0;
    const esAud = r.bancoA.indexOf(h.revelado) >= 0;
    const ok = h.nivel === "virrey" ? esVir : esAud;
    if (!ok) fallos++;
    console.log("  " + (ok ? "✓" : "✗") + " hueco " + i + " (" + h.nivel + ")  puso [" + h.puesto + "]  revela [" + h.revelado + "]");
  });
  // 2 · El niño metio los dos paises dentro: NO puede quedar ninguno abajo,
  //    y por tanto el cartel de los paises NO debe salir.
  const paisAbajo = r.sobras.some((x) => x.bien === "1");
  // ⚠ LO PIDIO LA AUTORA el 2026-12-09: el pais que no va en ningun sitio se queda
  //   SIN marcar y SIN colorear. Un ✓ verde ahi premiaba algo que ella no hizo.
  r.sobras.forEach(function (x) {
    if (x.bien !== "1") {
      if (x.texto.indexOf("✗") < 0) { console.log("  ✗ sobra [" + x.n + "] era pieza de la pirámide y no lleva ✗"); fallos++; }
      return;
    }
    if (x.texto.indexOf("✓") >= 0 || x.texto.indexOf("✗") >= 0) { console.log("  ✗ el país [" + x.n + "] lleva un símbolo y no debía llevar ninguno"); fallos++; }
    else if (x.fondo && x.fondo !== "none") { console.log("  ✗ el país [" + x.n + "] va coloreado (" + x.fondo + ") y debía quedarse apagado"); fallos++; }
    else console.log("  ✓ el país [" + x.n + "] se queda sin marcar ni colorear");
  });
  const carteloso = r.texto.indexOf("países de 1825") >= 0;
  const okCartel = paisAbajo === carteloso;
  if (!okCartel) fallos++;
  console.log("  " + (okCartel ? "✓" : "✗") + " bandeja: " + r.sobras.length + " sobra(s) " + JSON.stringify(r.sobras.map((x) => x.n)) + "  cartel de paises: " + (carteloso ? "SI" : "no") + "  (quedo algun pais: " + (paisAbajo ? "SI" : "no") + ")");
  if (errores.length) { fallos++; console.log("  ✗ " + errores.length + " error(es) de consola"); }

  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " problema(s)" : "OK  el revelado de la R1");
  process.exit(fallos ? 1 : 0);
})();
