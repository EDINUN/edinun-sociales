// comprobar-pines-l8.js — ¿cada chincheta de la R1 cae DONDE DEBE?
//
//   node .planning/comprobar-pines-l8.js
//
// No mira una captura: le pregunta al navegador por la geometria real con
// isPointInFill / isPointInStroke sobre los mismos paths que pinta el juego.
// Es la unica forma de afirmar "la chincheta del Amazonas esta sobre el
// Amazonas" sin estar estimando a ojo (reglas 22 y 25).
//
// Comprueba, para cada una de las 18:
//   relieve y lagos  -> el punto cae DENTRO de su propia forma
//   rios             -> el punto cae SOBRE el trazo del rio (<= 4 px)
//   cumbres          -> el punto cae en TIERRA
//   aguas            -> el punto cae FUERA de tierra (mar abierto)
// Y ademas que ninguna se sale del mapa.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const src = fs.readFileSync(path.join(__dirname, "mapas-l8-generados.js"), "utf8");
const M = new Function(src + "\nreturn J11_L8_MAPA;")();

// Que forma tiene que contener a cada chincheta.
const DENTRO_DE = {
  rocosas: ["relieve", "rocosas"], andes: ["relieve", "andes"],
  sierraMadre: ["relieve", "sierraMadre"], patagonia: ["relieve", "patagonia"],
  michigan: ["lagos", "michigan"], superior: ["lagos", "superior"],
  titicaca: ["lagos", "titicaca"],
};
const SOBRE_RIO = { misisipi: "misisipi", amazonas: "amazonas", orinocoRio: "orinocoRio", parana: "parana" };
const EN_TIERRA = ["mckinley", "aconcagua", "tajumulco"];
const EN_AGUA = ["atlantico", "pacifico", "artico", "caribe"];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.setContent("<svg id='s' xmlns='http://www.w3.org/2000/svg'></svg>");

  const fallos = await p.evaluate(({ M, DENTRO_DE, SOBRE_RIO, EN_TIERRA, EN_AGUA }) => {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.getElementById("s");
    svg.setAttribute("viewBox", `0 0 ${M.w} ${M.h}`);
    const mk = (d, ancho) => {
      const el = document.createElementNS(NS, "path");
      el.setAttribute("d", d);
      if (ancho) el.setAttribute("stroke-width", String(ancho));
      svg.appendChild(el);
      return el;
    };
    const pt = (x, y) => { const q = svg.createSVGPoint(); q.x = x; q.y = y; return q; };
    const out = [];

    const tierra = mk(M.tierra);
    for (const [clave, [grupo, sub]] of Object.entries(DENTRO_DE)) {
      const pin = M.pines[clave]; if (!pin) { out.push(clave + ": sin chincheta"); continue; }
      const el = mk(M[grupo][sub]);
      if (!el.isPointInFill(pt(pin.x, pin.y)))
        out.push(clave + ": la chincheta NO cae dentro de su forma (" + pin.x + "," + pin.y + ")");
    }
    for (const [clave, sub] of Object.entries(SOBRE_RIO)) {
      const pin = M.pines[clave]; if (!pin) { out.push(clave + ": sin chincheta"); continue; }
      // 8 de ancho de trazo = 4 px a cada lado del eje del rio.
      const el = mk(M.rios[sub], 8);
      if (!el.isPointInStroke(pt(pin.x, pin.y)))
        out.push(clave + ": la chincheta NO cae sobre el rio (" + pin.x + "," + pin.y + ")");
    }
    for (const clave of EN_TIERRA) {
      const pin = M.pines[clave]; if (!pin) { out.push(clave + ": sin chincheta"); continue; }
      if (!tierra.isPointInFill(pt(pin.x, pin.y)))
        out.push(clave + ": la cumbre cae en el MAR (" + pin.x + "," + pin.y + ")");
    }
    for (const clave of EN_AGUA) {
      const pin = M.pines[clave]; if (!pin) { out.push(clave + ": sin chincheta"); continue; }
      if (tierra.isPointInFill(pt(pin.x, pin.y)))
        out.push(clave + ": el rotulo de agua cae en TIERRA (" + pin.x + "," + pin.y + ")");
    }
    for (const [clave, pin] of Object.entries(M.pines)) {
      if (pin.x < 18 || pin.x > M.w - 18 || pin.y < 18 || pin.y > M.h - 18)
        out.push(clave + ": la chincheta se sale del mapa (" + pin.x + "," + pin.y + ")");
    }
    return out;
  }, { M, DENTRO_DE, SOBRE_RIO, EN_TIERRA, EN_AGUA });

  await b.close();

  const total = Object.keys(M.pines).length;
  if (fallos.length) {
    console.log("FALLA  " + fallos.length + " de " + total + " chinchetas:");
    fallos.forEach((f) => console.log("  - " + f));
    process.exit(1);
  }
  console.log("OK  las " + total + " chinchetas caen sobre su accidente.");
})();
