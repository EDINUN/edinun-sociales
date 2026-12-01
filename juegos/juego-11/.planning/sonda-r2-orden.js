// Las dos reglas nuevas de la R2, sobre la función de cotejo tal cual está en el
// juego (se lee del propio game-screens.jsx, no se copia):
//   1 · Chile y Argentina valen en cualquier orden.
//   3 · Saltarse el primero no echa a perder lo demás.
//   node .planning/sonda-r2-orden.js
const fs = require("fs");
const src = fs.readFileSync("game-screens.jsx", "utf8");
const corte = (n) => {
  const i = src.indexOf("function " + n + "(");
  if (i < 0) throw new Error("no se encontró " + n);
  let d = 0, j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") d++;
    else if (src[k] === "}") { d--; if (!d) return src.slice(i, k + 1); }
  }
};
const j11Cotejo = new Function(corte("j11Variantes") + "\n" + corte("j11Cotejo") + "\nreturn j11Cotejo;")();

const TODO = ["ven", "col", "ecu", "per", "bol", "chl", "arg"];
const casos = [
  ["la ruta exacta", TODO, TODO, 7],
  ["Chile y Argentina al revés", TODO, ["ven", "col", "ecu", "per", "bol", "arg", "chl"], 7],
  ["se salta Venezuela (los otros 6 bien)", TODO, ["col", "ecu", "per", "bol", "chl", "arg"], 6],
  ["se salta Venezuela Y cambia Chile/Argentina", TODO, ["col", "ecu", "per", "bol", "arg", "chl"], 6],
  ["se salta Perú por el medio", TODO, ["ven", "col", "ecu", "bol", "chl", "arg"], 6],
  ["para en Bolivia (el caso de la captura)", TODO, ["ven", "col", "ecu", "per", "bol"], 5],
  ["al revés entero, de sur a norte", TODO, TODO.slice().reverse(), 2],
  ["mete Brasil de más", TODO, ["ven", "col", "ecu", "per", "bol", "bra", "chl", "arg"], 7],
  ["no marca nada", TODO, [], 0],
  ["tramo corto Perú→Argentina, orden cambiado", ["per", "bol", "chl", "arg"], ["per", "bol", "arg", "chl"], 4],
  ["tramo sin Chile: Venezuela→Bolivia", ["ven", "col", "ecu", "per", "bol"], ["ven", "col", "ecu", "per", "bol"], 5],
];
let fallos = 0;
for (const [etiqueta, tramo, ruta, esperado] of casos) {
  const c = j11Cotejo(ruta, tramo);
  const ok = c.aciertos === esperado;
  if (!ok) fallos++;
  console.log(`${ok ? "OK " : "✗  "} ${etiqueta.padEnd(42)} aciertos ${c.aciertos}/${tramo.length} (se esperaba ${esperado})`);
}
console.log(fallos ? `\n✗ ${fallos} caso(s) mal` : "\n✓ Los once casos dan lo que deben.");
process.exit(fallos ? 1 : 0);
