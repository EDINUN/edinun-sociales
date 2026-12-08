// Reescala las cuatro fotos del Libro 10 · Tema 1 a un tamaño razonable para pantalla.
// Llegan a ~1300 px y la pieza más grande (América del Norte) se ve a 230 px lógicos,
// que en una pantalla de 1920 son unos 490 reales. Sobra muchísimo: casi 3 MB para
// tres recortes que caben en un carril de 470.
//
// ⚠ RESPETA LA PROPORCIÓN de cada imagen (16:9, 16:9 y 3:4). Forzarlas a otra cosa
// deformaría el paisaje, y además el `slice` del SVG ya recorta lo que sobra.
//
// ⚠ NUNCA pisa un respaldo existente (`if (!fs.existsSync(bak))`). En juego-15 una
// segunda pasada sobrescribió los respaldos con las versiones ya reducidas y se
// perdieron los originales.
//
// Uso: node .planning/optimizar-l9t2.js <carpeta-de-respaldo>
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path");

const DIR = path.join(__dirname, "..", "assets");
const BAK = process.argv[2];
const CALIDAD = 0.86;
// Ancho de destino por imagen. La referencia es el ancho de su PIEZA en el tablero
// (230 · 63 · 93 px lógicos) multiplicado por el escalado máximo del lienzo (~2,1 en
// 1920) y con holgura de sobra.
// Ancho de destino = el ancho LÓGICO donde se ve cada una, por el escalado máximo del
// lienzo (~2,1 en 1920) y con holgura. Las cuatro palancas se ven a 146 px lógicos; la
// plaza y el muro, a ~452 y ~440.
const ANCHOS = {
  // Las cuatro son 1:1 y se ven a 54 px lógicos dentro de su pieza de la R2.
  // 360 deja holgura de sobra para el escalado máximo del lienzo (~2,1 en 1920).
  "l10t1-sol.jpg": 360, "l10t1-retablo.jpg": 360,
  "l10t1-luna.jpg": 360, "l10t1-difuntos.jpg": 360,
};

(async () => {
  if (!BAK) { console.error("Falta la carpeta de respaldo."); process.exit(1); }
  fs.mkdirSync(BAK, { recursive: true });
  const br = await chromium.launch();
  const p = await br.newPage();
  let antes = 0, despues = 0;

  for (const nombre of Object.keys(ANCHOS)) {
    const ruta = path.join(DIR, nombre);
    if (!fs.existsSync(ruta)) { console.log(nombre.padEnd(20) + "no está"); continue; }
    const original = fs.readFileSync(ruta);
    const bak = path.join(BAK, nombre);
    if (!fs.existsSync(bak)) fs.writeFileSync(bak, original);   // ⚠ nunca se pisa
    antes += original.length;

    const b64 = original.toString("base64");
    const salida = await p.evaluate(async ({ b64, ancho, calidad }) => {
      const img = new Image();
      img.src = "data:image/jpeg;base64," + b64;
      await img.decode();
      const k = Math.min(1, ancho / img.naturalWidth);
      const w = Math.round(img.naturalWidth * k), h = Math.round(img.naturalHeight * k);
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.imageSmoothingQuality = "high";
      g.drawImage(img, 0, 0, w, h);
      return { data: c.toDataURL("image/jpeg", calidad).split(",")[1], w, h };
    }, { b64, ancho: ANCHOS[nombre], calidad: CALIDAD });

    const buf = Buffer.from(salida.data, "base64");
    fs.writeFileSync(ruta, buf);
    despues += buf.length;
    console.log(nombre.padEnd(20) + salida.w + "×" + salida.h + "  "
      + (original.length / 1024).toFixed(0) + " KB → " + (buf.length / 1024).toFixed(0) + " KB");
  }

  await br.close();
  console.log("\nTotal: " + (antes / 1024 / 1024).toFixed(2) + " MB → " + (despues / 1024).toFixed(0) + " KB");
  console.log("Respaldos (originales de la autora): " + BAK);
})();
