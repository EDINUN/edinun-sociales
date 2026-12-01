// humo.js — prueba de humo: ¿arranca el juego, se llega al tema y se pintan las
// tres rondas sin un solo error de consola?
//   node .planning/humo.js [carpeta-de-capturas]
const path = require("path");
const { chromium } = require("playwright");

const SHOTS = process.argv[2] || __dirname;
const URL = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } });
  const errores = [];
  p.on("console", (m) => { if (m.type() === "error" && m.text().indexOf("counter.php") === -1) errores.push(m.text()); });
  p.on("pageerror", (e) => errores.push("PAGEERROR " + e.message));

  await p.goto(URL);
  await p.waitForTimeout(1800);

  // Home nivel 1 → Libro 4
  await p.getByRole("button", { name: "Libro 4", exact: true }).click();
  await p.waitForTimeout(400);
  await p.fill(".ed-input", "Prueba");
  await p.getByRole("button", { name: /ENTRAR/ }).click();
  await p.waitForTimeout(500);
  // Personaje → ¡VAMOS!
  const vamos = p.getByRole("button", { name: /VAMOS|EMPEZAR|JUGAR/i }).first();
  await vamos.click();
  await p.waitForTimeout(900);

  for (let r = 1; r <= 3; r++) {
    const enun = await p.locator("[data-qa=enunciado]").first().textContent().catch(() => "(sin enunciado)");
    console.log("R" + r + " enunciado:", (enun || "").trim());
    await p.screenshot({ path: path.join(SHOTS, "humo-r" + r + ".png") });
    // Verificar tal cual (sin jugar): la ronda debe aguantarlo y avanzar.
    const v = p.getByRole("button", { name: "¡VERIFICAR!" });
    if (await v.count() && await v.isEnabled().catch(() => false)) {
      await v.click();
      await p.waitForTimeout(7000);
    } else {
      console.log("   (¡VERIFICAR! apagado: la ronda pide jugar antes — correcto)");
      break;
    }
  }

  await p.screenshot({ path: path.join(SHOTS, "humo-fin.png") });
  console.log(errores.length ? "ERRORES DE CONSOLA:\n" + errores.join("\n") : "0 errores de consola ✓");
  await b.close();
})();
