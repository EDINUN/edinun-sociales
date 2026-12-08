#!/usr/bin/env node
/**
 * Re-empaquetar los .jsx editables en el bloque <script type="text/babel">
 * de index.html y EDINUN GAMES.html. Equivalente a bundle.py / bundle.ps1.
 *
 * Útil cuando Python no está disponible (caso frecuente en Windows: el
 * `python` del PATH son stubs del Microsoft Store). Correr desde la carpeta
 * del juego:  node .planning/bundle.js
 */
const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const JSX_FILES = ["logo.jsx", "characters.jsx", "screens.jsx", "game-screens.jsx", "app.jsx"];
const HTML_FILES = ["index.html", "EDINUN GAMES.html"];

// ⚠ LOS MAPAS VAN EN SU PROPIO <script>, FUERA DE BABEL (2026-12-02).
// Son JavaScript corriente (un objeto con trazados SVG), no llevan JSX, y pesan
// 339 KB de los 500 que tenía el bloque. Metidos en el bloque babel, el
// navegador los recompila en cada arranque y Babel avisa por consola de que
// pasa de 500 KB — en el PC de una escuela eso es tiempo de espera de verdad.
// Van ANTES del bloque babel, así que sus constantes ya existen cuando corre el
// juego. Este bundle.js es por eso DISTINTO del de la plantilla; bundle.py y
// bundle.ps1 de este juego se quedan atrás y NO deben usarse aquí.
const MAPA_FILES = [
  ".planning/mapas-generados.js",
  ".planning/mapas-l8-generados.js",
  ".planning/mapa-lupa-l8-generado.js",
  ".planning/mapa-l9t1-generado.js",
  ".planning/mapa-l10t2-generado.js",
];

const sources = JSX_FILES.map((f) => {
  const text = fs.readFileSync(path.join(ROOT, f), "utf8");
  // Ningún .jsx puede contener "</script>" literal: cerraría el bloque babel.
  if (text.toLowerCase().includes("</" + "script>")) {
    console.error(
      `ERROR: ${f} contiene '</` + `script>' literal. El parser HTML del ` +
      `navegador cerraría el bloque <script type=text/babel> ahí mismo. ` +
      `Dividí el token (ej: "<\\\\/scr"+"ipt>").`
    );
    process.exit(1);
  }
  return text;
});
const bundle = sources.join("\n");

const mapas = MAPA_FILES.map((f) => fs.readFileSync(path.join(ROOT, f), "utf8")).join("\n");

// Reescribe desde <script type="text/babel"> hasta </html> (sana HTML corrupto).
const pattern = /(<script type="text\/babel" data-presets="react">)[\s\S]*<\/html>/i;
// El bloque de mapas de la pasada anterior se quita antes, o se duplicaría en
// cada empaquetado (el ancla del reemplazo es la etiqueta babel, que va después).
const quitaMapas = (s) => s.replace(/<script data-mapas="1">[\s\S]*?<\/script>\n?/i, "");

for (const html of HTML_FILES) {
  const p = path.join(ROOT, html);
  const src = quitaMapas(fs.readFileSync(p, "utf8"));
  if (!pattern.test(src)) {
    console.error(`No se encontró el bloque <script babel> en ${html}`);
    process.exit(1);
  }
  const out = src.replace(pattern, (m, open) =>
    `<script data-mapas="1">\n${mapas}\n</` + `script>\n${open}\n${bundle}\n</` + `script>\n</body>\n</html>`);
  fs.writeFileSync(p, out, "utf8");
  console.log(`  OK ${html} actualizado (${Buffer.byteLength(out, "utf8")} bytes)`);
}
console.log("Bundle listo.");
