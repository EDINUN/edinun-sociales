// caben-los-temas.js — ¿caben en el botón los nombres de tema que dio la autora?
//
// No cambia ningún juego: abre cada uno, mete el nombre propuesto en el botón y
// mide si la fila se rompe (si el botón crece de alto respecto a sus hermanos,
// si el texto se desborda o si la fila se sale del lienzo de 900×540).
//   node juegos/_PLANTILLA/.planning/caben-los-temas.js
//
// ⚠ Sin capturas: page.screenshot falla en esta máquina. Todo se mide del DOM.
const fs = require("fs"), path = require("path");
const { chromium } = require("playwright");
const RAIZ = path.join(__dirname, "..", "..");

// Los nombres tal como los dio la autora el 2026-12-04.
const PROPUESTA = {
  "juego-3": [null, ["Cuido mi entorno", "Relación con el cambio climático"]],
  "juego-4": [null, ["Mi escuela y barrio", "Amigos y compañeros", "Sistema educativo ecuatoriano: características y necesidades"]],
  "juego-5": [null, ["Aprendiendo con mis compañeros y compañeras de clase", "Nuestros medios de transporte: cooperamos y estamos seguros", "Economía y transporte en nuestro país", "Transporte y movilidad en Ecuador"]],
  "juego-10": [null, ["Recursos naturales y derechos de la Tierra", "Inicio del siglo XXI", "El clima de nuestro planeta", "Vivir en equilibrio con la naturaleza"]],
  "juego-13": [null, ["Los continentes: África, Asia, Europa y Oceanía", "Las Américas y su geografía", "La diversidad cultural de la población mundial"]],
  // multi-libro: [botón del nivel 1, [temas del nivel 2]]
  "juego-6/Libro 3": ["Libro 3", ["Hechos históricos relevantes de mi provincia", "La identidad territorial", "Viajando por mi país con mi familia"]],
  "juego-6/Libro 5": ["Libro 5", ["Provincias de la región interandina", "La región amazónica"]],
  "juego-12/Libro 6": ["Libro 6", ["Estado ecuatoriano en sus primeros años de vida", "Revolución Marcista", "El preámbulo del siglo XX"]],
  "juego-12/Libro 7": ["Libro 7", ["Revolución Liberal", "Insurgencia, cambio social y surgimiento del velasquismo", "Transformación agraria", "Ecuador a fines del siglo XX", "Transformaciones en los siglos XX y XXI"]],
};

(async () => {
  const br = await chromium.launch();
  for (const clave of Object.keys(PROPUESTA)) {
    const [juego, libro] = clave.split("/");
    const [btnLibro, nombres] = PROPUESTA[clave];
    const U = "file:///" + path.join(RAIZ, juego, "index.html").split(path.sep).join("/");
    const p = await br.newPage({ viewport: { width: 1280, height: 800 } });
    await p.goto(U);
    await p.waitForTimeout(1900);
    if (btnLibro) {
      const bs = await p.locator("button").all();
      for (const b of bs) {
        const t = ((await b.textContent()) || "").replace(/\s+/g, " ").trim();
        if (t === btnLibro) { await b.click(); break; }
      }
      await p.waitForTimeout(600);
    }
    const r = await p.evaluate((nombres) => {
      const stage = Array.from(document.querySelectorAll("div")).find((d) => d.style && d.style.width === "900px");
      const sr = stage.getBoundingClientRect(), esc = sr.height / 540;
      const fuera = /^(entrar|← libros|volver|empezar|jugar|vamos)/i;
      const bs = Array.from(document.querySelectorAll("button"))
        .filter((b) => !fuera.test((b.textContent || "").replace(/\s+/g, " ").trim()));
      if (bs.length !== nombres.length) return { err: "hay " + bs.length + " botones y " + nombres.length + " nombres" };
      const antes = bs.map((b) => { const q = b.getBoundingClientRect(); return { h: q.height / esc, w: q.width / esc }; });
      // ⚠ Se mete el nombre en la MISMA hoja de texto, para no romper el nodo.
      const hojas = bs.map((b) => {
        let n = b;
        while (n.children.length === 1) n = n.children[0];
        return n.children.length === 0 ? n : b;
      });
      const viejos = hojas.map((h) => h.textContent);
      hojas.forEach((h, i) => { h.textContent = nombres[i]; });
      const r = bs.map((b, i) => {
        const q = b.getBoundingClientRect();
        const h = hojas[i];
        return {
          nombre: nombres[i],
          alto: Math.round(q.height / esc), antes: Math.round(antes[i].h),
          ancho: Math.round(q.width / esc), anchoAntes: Math.round(antes[i].w),
          corta: h.scrollWidth > h.clientWidth + 1 || h.scrollHeight > h.clientHeight + 1,
          sale: q.left < sr.left - 0.5 || q.right > sr.right + 0.5 || q.top < sr.top - 0.5 || q.bottom > sr.bottom + 0.5,
        };
      });
      // ⚠ Lo que de verdad importa: al crecer el botón, ¿empuja algo FUERA del
      //   lienzo? Medir solo el botón no vale (regla 25).
      const derrames = [];
      stage.querySelectorAll("*").forEach((e) => {
        const q = e.getBoundingClientRect();
        if (q.width < 2 || q.height < 2) return;
        const s2 = getComputedStyle(e);
        if (s2.visibility === "hidden" || s2.display === "none" || parseFloat(s2.opacity) < 0.05) return;
        const px = Math.max(sr.left - q.left, q.right - sr.right, sr.top - q.top, q.bottom - sr.bottom) / esc;
        if (px > 1) derrames.push(((e.textContent || "").replace(/s+/g, " ").trim().slice(0, 28) || e.tagName) + " +" + Math.round(px));
      });
      const altos = r.map((x) => x.alto);
      const desigual = Math.max(...altos) - Math.min(...altos) > 1;
      hojas.forEach((h, i) => { h.textContent = viejos[i]; });
      return { r, desigual, derrames: derrames.slice(0, 6) };
    }, nombres);
    console.log("\n■ " + clave);
    if (r.err) { console.log("   ✗ " + r.err); await p.close(); continue; }
    r.r.forEach((x) => {
      const mal = x.corta || x.sale;
      console.log("   " + (mal ? "✗" : "OK") + "  alto " + x.antes + "→" + x.alto +
        "  ancho " + x.anchoAntes + "→" + x.ancho +
        (x.corta ? "  TEXTO CORTADO" : "") + (x.sale ? "  SE SALE DEL LIENZO" : "") +
        "   « " + x.nombre);
    });
    if (r.desigual) console.log("   ⚠ los botones quedan de distinto alto");
    if (r.derrames && r.derrames.length) console.log("   ✗ SE SALE DEL LIENZO: " + r.derrames.join(" · "));
    await p.close();
  }
  await br.close();
})();
