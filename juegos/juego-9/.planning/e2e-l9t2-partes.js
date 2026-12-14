// e2e-l9t2-partes.js — las piezas sueltas del Libro 9 · Tema 2, compartidas por
// `e2e-l9t2.js` y `cartel-l9t2.js`. Viven aqui para que no haya DOS copias que
// se desincronicen: una copia desincronizada ya hizo fallar el e2e del Libro 8.
//
// ⚠ NADA de bancos copiados: las respuestas buenas se le preguntan a la propia
//   pagina (los globales J9_L9T2_*), que es quien tiene el banco.
const path = require("path");

const U = "file:///" + path.join(__dirname, "..", "index.html").split(path.sep).join("/");

async function entrar(p) {
  await p.goto(U);
  await p.waitForTimeout(1800);
  await p.click("button:has-text('Libro 9')");
  await p.waitForTimeout(300);
  await p.click("button:has-text('Problemas económicos')");
  await p.waitForTimeout(250);
  await p.fill("input", "Sonda");
  await p.click("button:has-text('ENTRAR')");
  await p.waitForTimeout(400);
  await p.click("button:has-text('¡VAMOS,')");
  await p.waitForTimeout(900);
}

async function encuadre(p) {
  return await p.evaluate(() => {
    const carril = document.querySelector("[data-qa=enunciado]").closest("div[style*='position: absolute']");
    const caja = carril ? carril.getBoundingClientRect() : null;
    if (!caja) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    carril.querySelectorAll("*").forEach((e) => {
      const r = e.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (r.height >= caja.height - 2 && r.width >= caja.width - 2) return;
      x0 = Math.min(x0, r.left); y0 = Math.min(y0, r.top);
      x1 = Math.max(x1, r.right); y1 = Math.max(y1, r.bottom);
    });
    const esc = caja.height / 462;
    return { izq: (x0 - caja.left) / esc, der: (caja.right - x1) / esc, arr: (y0 - caja.top) / esc, aba: (caja.bottom - y1) / esc, alto: (y1 - y0) / esc };
  });
}

async function revelosVisibles(p) {
  return await p.evaluate(() => {
    const malos = [];
    const choca = (a, b) => !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
    document.querySelectorAll("[data-qa=revelado],[data-qa=revelado-txt],[data-qa=bien]").forEach((n) => {
      const txt = (n.textContent || "").trim().slice(0, 40);
      const r = n.getBoundingClientRect();
      const c = getComputedStyle(n);
      if (r.width <= 0 || r.height <= 0) { malos.push(txt + " (no ocupa sitio)"); return; }
      if (c.visibility === "hidden" || Number(c.opacity) < 0.9) { malos.push(txt + " (opacity " + c.opacity + ")"); return; }
      if (c.position !== "static") return;
      const caja = n.closest("[data-qa=frase],[data-qa^=eslabon-]") || n.parentElement;
      if (!caja) return;
      Array.from(caja.querySelectorAll("*")).forEach((o) => {
        if (o === n || n.contains(o) || o.contains(n)) return;
        const oc = getComputedStyle(o);
        if (oc.position !== "absolute" && oc.position !== "fixed") return;
        if (choca(r, o.getBoundingClientRect())) malos.push(txt + " → lo tapa un <" + o.tagName.toLowerCase() + "> absolute");
      });
    });
    return Array.from(new Set(malos));
  });
}

async function juicioPrematuro(p) {
  return await p.evaluate(() => {
    const sosp = [];
    document.querySelectorAll("[data-qa=bien],[data-qa=revelado],[data-qa=revelado-txt]").forEach((n) => {
      sosp.push((n.getAttribute("data-qa") || "") + ": " + (n.textContent || "").trim().slice(0, 40));
    });
    return sosp;
  });
}

async function jugarR1(p, bien) {
  const barrios = p.locator("[data-qa=barrio]");
  const n = await barrios.count();
  for (let i = 0; i < n; i++) {
    const sid = await barrios.nth(i).getAttribute("data-serie");
    // Cuantas casas van se lo pregunto a la pagina, no lo copio aqui.
    const meta = await p.evaluate((s) => {
      const t = document.querySelector("[data-qa=enunciado]").textContent;
      const a = J9_L9T2_ANOS;
      const año = a.filter((x) => t.indexOf(String(x.anio)) >= 0)[0] || a[0];
      return j9L9T2Casas(año[s]);
    }, sid);
    // Fallando: dos casas de mas (o de menos si no caben), bien lejos.
    const cuantas = bien ? meta : (meta + 2 <= 10 ? meta + 2 : meta - 2);
    const casas = barrios.nth(i).locator("[data-qa=casa]");
    for (let k = 0; k < cuantas; k++) {
      await casas.nth(k).click();
      await p.waitForTimeout(40);
    }
  }
}

async function jugarR2(p, bien) {
  const eslabones = async () => {
    return await p.evaluate(() => Array.from(document.querySelectorAll("[data-qa^=eslabon-]"))
      .sort((a, b) => Number(a.dataset.puesto) - Number(b.dataset.puesto))
      .map((e) => e.getAttribute("data-qa").slice(8)));
  };
  const hay = await eslabones();
  // El orden bueno es el del banco: los que han salido, en el orden en que
  // estan declarados en J9_L9T2_CADENA (que es el orden de causa).
  const bueno = await p.evaluate((ids) => J9_L9T2_CADENA.map((c) => c.id).filter((id) => ids.indexOf(id) >= 0), hay);
  const meta = bien ? bueno : bueno.slice().reverse();
  for (let i = 0; i < meta.length; i++) {
    const ahora = await eslabones();
    if (ahora[i] === meta[i]) continue;
    const origen = p.locator('[data-qa="eslabon-' + meta[i] + '"]');
    const destino = p.locator('[data-qa="eslabon-' + ahora[i] + '"]');
    const a = await origen.boundingBox(), z = await destino.boundingBox();
    if (!a || !z) continue;
    await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
    await p.mouse.down();
    await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 14 });
    await p.mouse.up();
    await p.waitForTimeout(240);
  }
  // Fallando hay que tocar algo aunque el orden ya fuera malo, o ¡VERIFICAR!
  // se queda apagado.
  if (!bien) {
    const ahora = await eslabones();
    const a = await p.locator('[data-qa="eslabon-' + ahora[0] + '"]').boundingBox();
    const z = await p.locator('[data-qa="eslabon-' + ahora[ahora.length - 1] + '"]').boundingBox();
    if (a && z) {
      await p.mouse.move(a.x + a.width / 2, a.y + a.height / 2);
      await p.mouse.down();
      await p.mouse.move(z.x + z.width / 2, z.y + z.height / 2, { steps: 14 });
      await p.mouse.up();
      await p.waitForTimeout(240);
    }
  }
}

async function jugarR3(p, bien) {
  const frases = p.locator("[data-qa=frase]");
  const n = await frases.count();
  for (let i = 0; i < n; i++) {
    const id = await frases.nth(i).getAttribute("data-id");
    const esFalsa = await p.evaluate((fid) => !J9_L9T2_FRASES.filter((f) => f.id === fid)[0].ok, id);
    // Perfecta: se tachan las falsas. Fallada: se tachan justo las ciertas.
    if (bien !== esFalsa) continue;
    const r = await frases.nth(i).boundingBox();
    if (!r) continue;
    // Se tacha MANTENIENDO APLASTADA la frase (520 ms), no arrastrando.
    const y = r.y + r.height / 2;
    await p.mouse.move(r.x + r.width / 2, y);
    await p.mouse.down();
    await p.waitForTimeout(700);
    await p.mouse.up();
    await p.waitForTimeout(120);
  }
}
async function verificar(p) {
  await p.getByRole("button", { name: "¡VERIFICAR!" }).click();
}

module.exports = { U, entrar, encuadre, juicioPrematuro, revelosVisibles, jugarR1, jugarR2, jugarR3, verificar };
