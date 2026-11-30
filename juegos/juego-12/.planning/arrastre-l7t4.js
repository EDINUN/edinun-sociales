// ¿La ficha de la R3 cae SIEMPRE en el escalón donde se suelta?
//
// ⚠ Se prueban las DOS cosas a la vez, que es lo que hace una persona: por dónde AGARRA
// la ficha (borde de arriba / centro / borde de abajo) y en qué punto del escalón APUNTA
// al soltar (borde de arriba / centro / borde de abajo). Los dos desvíos se suman, y
// agarrando y soltando los dos por el centro el fallo NO se reproduce — por eso la
// primera versión de esta prueba daba verde mientras la autora seguía viendo que la ficha
// "se va sola a otra opción" (2026-11-30).
//
// Los escalones además no miden todos lo mismo: una frase larga se va a dos líneas.
//
// Uso: node .planning/arrastre-l7t4.js
const { chromium } = require("playwright");
const http = require("http"), fs = require("fs"), path = require("path");
const ROOT = "c:/Users/Analist Prod & Platf/OneDrive/Desktop/edinun-sociales", PORT = 8948;
const M = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".jpg": "image/jpeg" };
const srv = http.createServer((q, r) => { const p = path.join(ROOT, decodeURIComponent(q.url.split("?")[0])); fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { "Content-Type": M[path.extname(p)] || "application/octet-stream" }); r.end(d); } }); });

let mal = 0;
const ok = (c, t) => { console.log((c ? "OK  " : "X   ") + t); if (!c) mal++; };

async function aLaR3(p) {
  await p.goto("http://localhost:" + PORT + "/juegos/juego-12/index.html", { waitUntil: "load" });
  await p.waitForSelector("button:has-text('Libro 7')", { timeout: 60000 });
  await p.click("button:has-text('Libro 7')");
  await p.click("button:has-text('Ecuador a fines del siglo XX')");
  await p.fill("input.ed-input", "QA");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  const v = await p.$("button:has-text('VAMOS')"); if (v) { await v.click(); await p.waitForTimeout(600); }
  await p.waitForSelector('[data-qa="pedido"]');
  const c = await p.evaluate(() => { const e = document.querySelectorAll('[data-pais="ecu"]'); const r = e[e.length - 1].getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; });
  await p.mouse.move(c.x, c.y); await p.mouse.down(); await p.mouse.up();
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);
  await p.waitForSelector('[data-qa="tubo"]');
  const t = await p.$$('[data-qa="tubo"]'); await t[0].click();
  await p.click("button:has-text('¡VERIFICAR!')"); await p.waitForTimeout(4400);
  await p.waitForSelector('[data-qa="hueco"]');
  await p.waitForTimeout(250);
}

async function suelta(p, destino, agarre, mira) {
  const sueltas = await p.$$('[data-qa="pieza"]');
  if (!sueltas.length) return null;
  const texto = (await sueltas[0].textContent()).trim().slice(0, 25);
  const src = await sueltas[0].boundingBox();
  const hr = await (await p.$$('[data-qa="hueco"]'))[destino].boundingBox();
  await p.mouse.move(src.x + src.width / 2, src.y + 4 + (src.height - 8) * agarre);
  await p.mouse.down();
  const mx = hr.x + hr.width / 2, my = hr.y + 3 + (hr.height - 6) * mira;
  await p.mouse.move(mx, my, { steps: 14 });
  // ⚠ LA FICHA VA PEGADA AL CURSOR. Se mide ANTES de soltar: el punto por el que se
  // agarró tiene que seguir debajo del puntero. El desplazamiento se aplica dentro del
  // lienzo, que va escalado, así que si no se divide por la escala la ficha corre casi el
  // doble que el dedo y se despega (lo vio la autora el 2026-11-30).
  const lejos = await p.evaluate(([x, y]) => {
    const f = document.querySelector("[data-ficha][style*=\"translate\"]");
    if (!f) return -1;
    const r = f.getBoundingClientRect();
    const dentroX = x >= r.left - 6 && x <= r.right + 6;
    const dentroY = y >= r.top - 6 && y <= r.bottom + 6;
    return dentroX && dentroY ? 0 : Math.round(Math.max(0, r.top - y, y - r.bottom, r.left - x, x - r.right));
  }, [mx, my]);
  await p.mouse.up();
  await p.waitForTimeout(280);
  const dentro = await p.$$eval('[data-qa="hueco"]', (hs) => hs.map((h) => (h.textContent || "").trim()));
  return { texto: texto, donde: dentro.findIndex((x) => x.indexOf(texto) >= 0), lejos: lejos };
}

(async () => {
  srv.listen(PORT);
  const br = await chromium.launch();
  const p = await (await br.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
  const N = ["arriba", "centro", "abajo"];

  for (let g = 0; g < 3; g++) {
    for (let m = 0; m < 3; m++) {
      await aLaR3(p);
      // Se llena 3 → 1 → 2: es el orden de la autora, y deja el escalón 2 VACÍO cuando se
      // apunta al 1, que es la situación en la que se le escapaba la ficha.
      for (const destino of [2, 0, 1]) {
        const r = await suelta(p, destino, g * 0.5, m * 0.5);
        const bien = !!r && r.donde === destino;
        if (r && r.lejos > 0) ok(false, "la ficha se despego " + r.lejos + " px del cursor (agarre " + N[g] + ", mira " + N[m] + ")");
        ok(bien, "agarro por " + N[g] + ", suelto en el " + N[m] + " del escalon " + (destino + 1) +
          (r ? (bien ? "" : "  -->  cayo en el " + (r.donde >= 0 ? r.donde + 1 : "ninguno")) : "  -->  no habia fichas"));
      }
    }
  }

  console.log("\n" + (mal ? "X La ficha no siempre cae donde se suelta." : "OK La ficha cae siempre en el escalon donde se suelta."));
  await br.close(); srv.close();
  process.exit(mal ? 1 : 0);
})();
