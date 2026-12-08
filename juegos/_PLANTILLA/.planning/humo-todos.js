// humo-todos.js — abre los 13 juegos + la plantilla y comprueba que arrancan
// sin un solo error de consola. Caza cualquier destrozo de sintaxis del cambio
// de "la nota sobre 10".
//   node humo-todos.js   (desde la raíz del repo)
const path = require("path");
const fs = require("fs");
const { chromium } = require("playwright");

const RAIZ = process.cwd();
const juegos = fs.readdirSync(path.join(RAIZ, "juegos")).filter((d) => fs.existsSync(path.join(RAIZ, "juegos", d, "index.html")));

(async () => {
  const b = await chromium.launch();
  let fallos = 0;
  for (const j of juegos) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
    const errores = [];
    p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1 && m.text().indexOf("favicon") === -1) errores.push(m.text()); });
    p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));
    const U = "file:///" + path.join(RAIZ, "juegos", j, "index.html").split(path.sep).join("/");
    await p.goto(U);
    await p.waitForTimeout(2200);
    // ¿Pintó algo? El hero siempre trae el botón de entrar o los libros/temas.
    const textos = (await p.locator("body").textContent()).replace(/\s+/g, " ").trim();
    const vivo = textos.length > 40;
    if (!vivo) errores.push("la pantalla salió vacía");
    console.log((j + "              ").slice(0, 14) + (errores.length ? "✗ " + errores.slice(0, 2).join(" | ").slice(0, 160) : "OK  arranca limpio"));
    if (errores.length) fallos++;
    await p.close();
  }
  await b.close();
  console.log(fallos ? "FALLA  " + fallos + " juego(s)" : "OK  los " + juegos.length + " arrancan sin errores");
  process.exit(fallos ? 1 : 0);
})();
