// game-screens.jsx — juego-10 (Estudios Sociales · multi-tema, una edad por tema).
// Juego MULTI-TEMA: `GameScreen` despacha por `app.currentCategory` y cada tema tiene su
// propio arreglo de rondas; el chrome EDINUN lo comparten todos vía `J10Game`.
//
// TEMA 1 · "Recursos naturales y derechos de la Tierra" (Tema 2 del libro) — 8 años
// — J10_ROUNDS:
//   R1 "Mapa vivo"               — ARRASTRAR 4 especies a su región natural + ¡VERIFICAR!
//   R2 "El ascensor del Ecuador" — TOCAR la franja del territorio que se describe
//   R3 "Ficha del descubrimiento"— ELEGIR la opción correcta en 3 huecos + ¡VERIFICAR!
//
// TEMA 2 · "Inicio del siglo XXI" (Tema 1 del libro) — 11 años — J10_ROUNDS_S21:
//   R1 "Del sucre al dólar"          — ORDENAR 4 hechos ARRASTRÁNDOLAS (respaldo tap)
//   R2 "¿Dónde se esconden los gases?" — BUSCAR con lupa en una escena + ¡VERIFICAR!
//   R3 "Estira el gráfico"           — ARRASTRAR el borde de un pastel / de unas barras
//
// TEMA 3 · "El clima de nuestro planeta" (Tema 4 del libro) — 12 años —
// J10_ROUNDS_CLIMA:
//   R1 "El noticiero"              — LANZAR la tarjeta a CLIMA o a TIEMPO + ¡VERIFICAR!
//   R2 "La ruleta de los climas"   — GIRAR el aro hasta la respuesta + ¡VERIFICAR!
//   R3 "El lugar misterioso"       — DESTAPAR pistas y deducir el lugar + ¡VERIFICAR!
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1a respuesta; incrementGamesCompleted() al fin. Invariantes EDINUN: fallar NO baja el
// progreso; al fallar se revela la correcta en el lenguaje de la mecánica; salir/reiniciar
// con modal. Enunciado = QUE, bocadillo = COMO. Anti-repeticion por ronda.
//
// ⚠ DATOS: todo sale TEXTUAL del tema del libro (pp. 78-79 + cuaderno pp. 69-72).
// No inventar cifras: es material escolar. Ver `.planning/juego-10-design.md`.

const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;

function PortalToBody({ children }) {
  return ReactDOM.createPortal(children, document.body);
}

const CAT_LABEL = "Recursos naturales y derechos de la Tierra";
const TOTAL = 3;

const ANIMOS = [
  "¡Casi! Sigue intentándolo.",
  "¡La próxima es tuya!",
  "Equivocarse también es aprender.",
];

// ── Anti-repeticion FIFO en localStorage (una clave por ronda) ──
function j10Recent(key) { try { const r = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
function j10Push(key, id, cap) { try { const prev = j10Recent(key).filter((x) => x !== id); localStorage.setItem(key, JSON.stringify([id].concat(prev).slice(0, cap))); } catch (e) {} }
function j10Shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// Devuelve k INDICES de `pool` evitando los recientes de `key` (sin registrarlos todavía:
// así se puede re-sortear sin ensuciar la memoria). Registrar luego con j10Commit.
// OJO cap: para elegir un SUBCONJUNTO usar cap < pool.length - k (si no, parte el banco en
// grupos fijos que alternan idéntico cada recarga). Para elegir 1 de N, cap alto (N-1).
function j10PickIdx(pool, k, key) {
  const recent = new Set(j10Recent(key)), all = pool.map((_, i) => i);
  return j10Shuffle(all.filter((i) => !recent.has(i))).concat(j10Shuffle(all.filter((i) => recent.has(i)))).slice(0, k);
}
function j10Commit(key, idxs, cap) { idxs.forEach((i) => j10Push(key, i, cap)); }

// Las 4 regiones naturales del Ecuador (cuadro resumen de la p. 72).
// ⚠ Los colores NO salen del libro (su cuadro no fija paleta): son los 4 del ecosistema
// EDINUN, los mismos que usa juego-13 para los continentes.
const J10_REGIONES = [
  { id: "galapagos", n: "GALÁPAGOS", col: "#3f8ee0" },
  { id: "costa", n: "COSTA", col: "#e4881a" },
  { id: "sierra", n: "SIERRA", col: "#9b6fe0" },
  { id: "amazonia", n: "AMAZONÍA", col: "#2ecc8f" },
];
function j10Reg(id) { return J10_REGIONES.find((r) => r.id === id) || J10_REGIONES[0]; }

// ══════════════════════════════════════════════════════════════════
// BANCO DE ESPECIES (R1) — del cuadro resumen de flora y fauna (p. 72) y de los textos
// "Flora y fauna de la Sierra / de la Costa / de las islas Galápagos / de la Amazonía".
//
// ⚠ EXCLUIDOS POR AMBIGÜEDAD (tendrían DOS respuestas correctas; misma regla que los
// montes Urales en juego-13): cedro · laurel · caoba (Costa y Amazonía) · palo santo
// (Costa y Galápagos) · cacao y palma africana (Costa y Amazonía) · soya (Costa y Sierra)
// · monos · loros · papagayos (Costa y Amazonía) · curiquingues y buitres (Sierra y
// Amazonía) · arveja y garbanzo (Sierra y Amazonía) · atún y corvina (Costa y Galápagos)
// · ganado vacuno y caballar (Costa y Sierra) · cabras (Costa y Sierra) · manglares
// (Costa y Galápagos) · líquenes y musgos (Sierra y Galápagos) · culebras, lagartijas,
// lagartos y serpientes (en tres regiones).
//
// ⚠ FUERA TAMBIÉN por confusión a los 8 años: naranja / mandarina junto a naranjilla, y
// plátano junto a banano.
//
// ⚠ REGLA DEL EMOJI (2026-08-13, tras el reporte de la autora: "¿por qué Gallinazos está
// con un corazón negro? Eso está mal, ¿en qué se relaciona?"). El emoji es DECORATIVO pero
// no puede contradecir al nombre:
//   · Si existe el emoji de la especie, se usa (🦙 llamas · 🐢 tortuga · 🌵 cactus).
//   · Si NO existe, va el de su GRUPO: 🐦 ave · 🦅 ave rapaz o carroñera · 🦜 lorífero ·
//     🐟 pez · 🐾 mamífero · 🌳 árbol · 🌿 planta · 🌸 flor · 🥔 tubérculo · 🌾 cereal.
//   · NUNCA un "parecido" que nombre otra cosa. Eliminados por eso:
//     🖤 gallinazos (no relaciona nada) · 🐜 oso hormiguero (¡esa es su presa!) ·
//     🌶️ achiote (parece ají) · 🐍 anguilas (parece culebra) · 🕊️ fragatas y albatros
//     (paloma blanca) · 🐤 piqueros (pollito) · 🪶 águilas arpías (una pluma suelta) ·
//     🎋 caña de azúcar (bambú de Tanabata) · 🪵 caucho (un tronco cortado).
//   · Y quedan FUERA DEL BANCO tres especies cuyo único emoji posible mentía:
//     **papaya** y **taxos** (🍈 es un melón) y **pepino de mar** (🥒 es la verdura).
// ══════════════════════════════════════════════════════════════════
const J10_ESPECIES = [
  // ── COSTA (12) ──
  { t: "Arroz", e: "🌾", c: "costa" },
  { t: "Banano", e: "🍌", c: "costa" },
  { t: "Caña de azúcar", e: "🌿", c: "costa" },
  { t: "Mango", e: "🥭", c: "costa" },
  { t: "Piña", e: "🍍", c: "costa" },
  { t: "Ceibos", e: "🌳", c: "costa" },
  { t: "Conchas", e: "🐚", c: "costa" },
  { t: "Camarón", e: "🦐", c: "costa" },
  { t: "Oso hormiguero", e: "🐾", c: "costa" },
  { t: "Tigrillo", e: "🐆", c: "costa" },
  { t: "Gaviotas", e: "🐦", c: "costa" },
  { t: "Pargo", e: "🐟", c: "costa" },
  // ── SIERRA (14) ──
  { t: "Chuquiragua", e: "🌸", c: "sierra" },
  { t: "Pajonales", e: "🌿", c: "sierra" },
  { t: "Helechos", e: "🌿", c: "sierra" },
  { t: "Papas", e: "🥔", c: "sierra" },
  { t: "Mellocos", e: "🥔", c: "sierra" },
  { t: "Ocas", e: "🥔", c: "sierra" },
  { t: "Maíz", e: "🌽", c: "sierra" },
  { t: "Trigo", e: "🌾", c: "sierra" },
  { t: "Capulíes", e: "🍒", c: "sierra" },
  { t: "Moras", e: "🫐", c: "sierra" },
  { t: "Llamas", e: "🦙", c: "sierra" },
  { t: "Cóndor", e: "🦅", c: "sierra" },
  { t: "Borregos", e: "🐑", c: "sierra" },
  { t: "Mirlos", e: "🐦", c: "sierra" },
  // ── AMAZONÍA (15) ──
  { t: "Orquídeas", e: "🌺", c: "amazonia" },
  { t: "Naranjilla", e: "🍊", c: "amazonia" },
  { t: "Limones", e: "🍋", c: "amazonia" },
  { t: "Balsa", e: "🌳", c: "amazonia" },
  { t: "Canela", e: "🌿", c: "amazonia" },
  { t: "Caucho", e: "🌳", c: "amazonia" },
  { t: "Achiote", e: "🌿", c: "amazonia" },
  { t: "Café", e: "☕", c: "amazonia" },
  { t: "Guacamayos", e: "🦜", c: "amazonia" },
  { t: "Pericos", e: "🦜", c: "amazonia" },
  { t: "Águilas arpías", e: "🦅", c: "amazonia" },
  { t: "Quilicos", e: "🦅", c: "amazonia" },
  { t: "Gallinazos", e: "🦅", c: "amazonia" },
  { t: "Anguilas", e: "🐟", c: "amazonia" },
  { t: "Pirañas", e: "🐟", c: "amazonia" },
  // ── GALÁPAGOS (13) ──
  { t: "Cactus espinosos", e: "🌵", c: "galapagos" },
  { t: "Árboles margarita", e: "🌼", c: "galapagos" },
  { t: "Tortuga gigante", e: "🐢", c: "galapagos" },
  { t: "Iguana marina", e: "🦎", c: "galapagos" },
  { t: "Pinzones de Darwin", e: "🐦", c: "galapagos" },
  { t: "Piqueros de patas azules", e: "🐦", c: "galapagos" },
  { t: "Fragatas", e: "🐦", c: "galapagos" },
  { t: "Albatros", e: "🐦", c: "galapagos" },
  { t: "Pingüinos", e: "🐧", c: "galapagos" },
  { t: "Rabijuncos", e: "🐦", c: "galapagos" },
  { t: "Cormoranes", e: "🐦", c: "galapagos" },
  { t: "Lobos marinos", e: "🦭", c: "galapagos" },
  { t: "Murciélagos", e: "🦇", c: "galapagos" },
];

// ══════════════════════════════════════════════════════════════════
// R1 · "Mapa vivo" — clasificar arrastrando sobre el mapa (patrón 8).
// 4 fichas → 4 zonas del mapa (GALÁPAGOS insular + COSTA · SIERRA · AMAZONÍA) + ¡VERIFICAR!
// Reparto VARIABLE: se exige que las 4 fichas NO sean todas de la misma región (si no, se
// resolvería por descarte). Tampoco se reparte una por región, por el mismo motivo.
// ══════════════════════════════════════════════════════════════════
const J10_R1_KEY = "edinun_j10_r1_v1";
function j10R1Build() {
  let idxs = j10PickIdx(J10_ESPECIES, 4, J10_R1_KEY);
  for (let t = 0; t < 6 && new Set(idxs.map((i) => J10_ESPECIES[i].c)).size < 2; t++) {
    idxs = j10PickIdx(J10_ESPECIES, 4, J10_R1_KEY);
  }
  j10Commit(J10_R1_KEY, idxs, 14);
  return { items: idxs.map((i, n) => ({ ...J10_ESPECIES[i], id: n })) };
}

function R1Mapa({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10R1Build());
  const [placed, setPlaced] = useStateG({});   // id -> región
  const [sel, setSel] = useStateG(null);       // respaldo tap: ficha seleccionada
  const [verified, setVerified] = useStateG(false);
  const [drag, setDrag] = useStateG(null);
  const rootRef = useRefG(null);
  const boxRefs = useRefG({});
  const dragInfo = useRefG(null);
  const allPlaced = b.items.every((it) => placed[it.id]);

  function setZone(id, c) { setPlaced((s) => { const n = Object.assign({}, s); if (c) n[id] = c; else delete n[id]; return n; }); setSel(null); }
  // Margen de tolerancia al soltar. El VERTICAL es generoso (22 px) porque una zona vacía
  // mide solo 38 px de alto y a los 8 años atinar ahí es difícil; el HORIZONTAL se queda
  // corto (8 px) a propósito: las zonas están a 7 px una de otra y un margen ancho las
  // solaparía, soltando la ficha en la de al lado.
  function hitBox(x, y) {
    for (const r of J10_REGIONES) {
      const el = boxRefs.current[r.id]; if (!el) continue;
      const rc = el.getBoundingClientRect(), padX = 8, padY = 22;
      if (x >= rc.left - padX && x <= rc.right + padX && y >= rc.top - padY && y <= rc.bottom + padY) return r.id;
    }
    return null;
  }
  function onDown(e, id) {
    if (verified) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    const S = rootRef.current ? (rootRef.current.getBoundingClientRect().width / 470) || 1 : 1;
    dragInfo.current = { id, x0: e.clientX, y0: e.clientY, scale: S };
    setDrag({ id, dx: 0, dy: 0, moved: false, over: null });
  }
  function onMove(e) {
    const di = dragInfo.current; if (!di) return;
    const sdx = e.clientX - di.x0, sdy = e.clientY - di.y0, moved = Math.hypot(sdx, sdy) > 6;
    setDrag({ id: di.id, dx: sdx / di.scale, dy: sdy / di.scale, moved, over: moved ? hitBox(e.clientX, e.clientY) : null });
  }
  function onUp(e) {
    const di = dragInfo.current; if (!di) return;
    const sdx = e.clientX - di.x0, sdy = e.clientY - di.y0, moved = Math.hypot(sdx, sdy) > 6, id = di.id;
    dragInfo.current = null; setDrag(null);
    if (verified) return;
    if (moved) { setZone(id, hitBox(e.clientX, e.clientY)); return; }  // soltar fuera = vuelve a la bandeja
    // Toque simple (respaldo del arrastre). Si ya había OTRA ficha seleccionada y esta está
    // dentro de una zona, el toque vale como "tocar esa zona": si no, la ficha ya colocada
    // se comería el toque y la zona llena dejaría de aceptar fichas (bug cazado en juego-13).
    if (sel !== null && sel !== id) {
      const zone = placed[id] || hitBox(e.clientX, e.clientY);
      if (zone) { setZone(sel, zone); return; }
    }
    setSel((cur) => (cur === id ? null : id));
  }
  function endDrag() { dragInfo.current = null; setDrag(null); }
  function tapZone(c) { if (verified || sel === null) return; setZone(sel, c); }

  function verificar() {
    if (verified || !allPlaced) return;
    setVerified(true);
    const okCount = b.items.filter((it) => placed[it.id] === it.c).length;
    onSolve(okCount === b.items.length, {
      emoji: "🗺️", a: "¿En qué región natural vive cada especie?",
      userAnswer: b.items.map((it) => `${it.t}=${j10Reg(placed[it.id]).n}`).join(", "),
      correctAnswer: b.items.map((it) => `${it.t}=${j10Reg(it.c).n}`).join(", "),
    }, okCount);
  }
  verifyRef.current = verificar;

  // Ficha: en la bandeja (grande) o dentro de una zona del mapa (miniatura).
  function chip(it, mini) {
    const isSel = sel === it.id, dragging = drag && drag.id === it.id;
    const ok = verified && placed[it.id] === it.c;
    let border = "#f2c260";
    if (!verified && isSel) border = "#4fd8ff";
    if (verified) border = ok ? "#2ecc8f" : "#ff6b6b";
    return (
      <button key={it.id} onPointerDown={(e) => onDown(e, it.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={endDrag}
        onClick={(e) => e.stopPropagation()} disabled={verified}
        style={{ position: "relative", width: mini ? "100%" : 104, minHeight: mini ? 58 : 62, borderRadius: mini ? 11 : 14, border: `${mini ? 2 : 3}px solid ${border}`, background: "linear-gradient(180deg,#fff8e6,#f7e3a8)", color: "#3a2608", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, padding: mini ? "2px 3px 12px" : "6px 5px", cursor: verified ? "default" : "grab", touchAction: "none", zIndex: dragging ? 60 : 1, transform: dragging ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)` : (isSel ? "scale(1.04)" : "none"), boxShadow: (dragging || isSel) ? "0 0 18px rgba(79,216,255,0.65)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 4px 10px rgba(0,0,0,0.26)", transition: dragging ? "none" : "transform 0.12s ease" }}>
        {/* ⚠ La miniatura conserva la MISMA forma que la ficha de la bandeja —emoji arriba,
            nombre abajo— porque la autora pidió que al arrastrarla no cambie de aspecto.
            Se probó ponerlos en fila (emoji al lado) para ahorrar alto y, además de no
            gustarle, dejaba el nombre en ~60 px y las palabras largas se partían.
            Apilados, el nombre dispone del ancho completo (~82 px) y entra a cuerpo 10. */}
        <span style={{ fontSize: mini ? 16 : 22, lineHeight: 1, flexShrink: 0 }}>{it.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: mini ? 11 : 10.5, lineHeight: mini ? 1.05 : 1.1, textAlign: "center", minWidth: 0, overflowWrap: "anywhere" }}>{it.t}</span>
        {/* ⚠ El ✓/✗ y la región correcta van POSICIONADOS DENTRO de la ficha, sobre la
            franja de 12 px que el `paddingBottom` reserva SIEMPRE (también sin verificar).
            Así el alto de la ficha —y con él el del cajón— es el mismo antes y después de
            verificar: nada salta. En el flujo normal sumaban una línea y obligaban a
            reservar 20 px extra por ficha; colgando por fuera del borde se montaban sobre
            la ficha vecina. */}
        {verified && (
          <span style={{ position: "absolute", left: 2, right: 2, bottom: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 3, minWidth: 0 }}>
            <span style={{ flexShrink: 0, fontSize: mini ? 8.5 : 11, fontWeight: 900, color: "#fff", background: ok ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: mini ? 13 : 19, height: mini ? 13 : 19, display: "flex", alignItems: "center", justifyContent: "center" }}>{ok ? "✓" : "✗"}</span>
            {!ok && (
              <span style={{ minWidth: 0, whiteSpace: "nowrap", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 999, padding: "0 4px", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: mini ? 7.5 : 8, letterSpacing: "-0.01em", color: "#5a3d0a" }}>{j10Reg(it.c).n}</span>
            )}
          </span>
        )}
      </button>
    );
  }

  // Zona del mapa. Galápagos va con ancho fijo (recuadro insular); las 3 bandas del
  // continente se reparten el resto.
  // Alto COMPARTIDO por las 4 zonas: cajón grande de arranque (118, el tamaño que tenían
  // antes de que crecieran) + 26 px por cada ficha del cajón MÁS lleno. Como la fila va con
  // `alignItems: flex-end` y el panel está anclado abajo, ese crecimiento va HACIA ARRIBA.
  // ⚠ Tres intentos hasta acertar, todos reportados por la autora:
  //   · `minHeight: 126` fijo → no crecía nunca.
  //   · base 62 + 26 por ficha → crecía, pero el cajón vacío quedaba como una tira pegada
  //     al rótulo ("los cuadritos deben ser más grandes").
  //   · el alto por zona (cada una con SUS fichas) → los cuatro cajones quedaban de alturas
  //     distintas y se veía desprolijo ("no debe crecer solo uno, deberían crecer todos").
  // Tope: con las 4 fichas en un mismo cajón el panel llega a 236 px y todavía cabe encima
  // la bandeja llena (132 px) dentro de los ~380 disponibles.
  // Alto COMPARTIDO por las 4 zonas: base + 62 px por cada ficha del cajón MÁS lleno.
  // El paso es el MISMO antes y después de verificar (el ✓/✗ y la pastilla van absolutos
  // sobre la franja que el `paddingBottom` de la ficha ya reserva), así que al verificar
  // nada salta.
  // ⚠ La base fue bajando (118 → 96 → 84) a medida que la ficha colocada crecía: base y
  // tamaño de ficha compiten por el MISMO espacio. El techo lo pone el peor caso —las 4
  // fichas en un mismo cajón— que debe seguir cabiendo con la bandeja encima.
  const maxEnZona = J10_REGIONES.reduce((m, r) => Math.max(m, b.items.filter((it) => placed[it.id] === r.id).length), 0);
  const altoZona = 84 + maxEnZona * 62;

  function zona(r, fixedW) {
    const inside = b.items.filter((it) => placed[it.id] === r.id);
    const over = drag && drag.over === r.id && !verified;
    const on = (sel !== null || over) && !verified;
    return (
      <div key={r.id} ref={(el) => { boxRefs.current[r.id] = el; }} onClick={() => tapZone(r.id)}
        style={{ width: fixedW || "auto", flex: fixedW ? "0 0 auto" : "1 1 0", minWidth: 0, minHeight: altoZona, borderRadius: 12, border: `3px ${on ? "solid" : "dashed"} ${r.col}`, background: over ? "rgba(255,255,255,0.22)" : (on ? "rgba(255,255,255,0.1)" : "rgba(0,0,0,0.24)"), cursor: (sel !== null && !verified) ? "pointer" : "default", display: "flex", flexDirection: "column", alignItems: "center", gap: 4, padding: "5px 3px 7px", boxShadow: over ? `0 0 22px ${r.col}` : "none", transform: over ? "scale(1.02)" : "none", transition: "all 0.14s ease" }}>
        <div style={{ pointerEvents: "none", textAlign: "center", width: "100%" }}>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", letterSpacing: "0.02em", lineHeight: 1.1 }}>{r.n}</span>
          <div style={{ height: 4, borderRadius: 999, background: r.col, marginTop: 3, boxShadow: `0 0 8px ${r.col}` }} />
        </div>
        {inside.map((it) => chip(it, true))}
      </div>
    );
  }

  const tray = b.items.filter((it) => !placed[it.id]);
  return (
    <div ref={rootRef} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Ubica cada especie en la región donde vive.</span>
      </div>
      {/* El mapa va ANCLADO ABAJO y la bandeja centrada en lo que queda arriba: así, cada
          vez que cae una ficha, la zona (y con ella el panel) CRECE HACIA ARRIBA en vez de
          empujar hacia abajo — pedido de la autora. Por eso las zonas arrancan en
          `minHeight: 38` (solo el rótulo) y no grandes y vacías. */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", minHeight: 0, width: "100%" }}>
        {/* Bandeja: las fichas todavía sin ubicar, en rejilla 2×2, centrada en el hueco
            libre por encima del mapa. */}
        <div style={{ flex: 1, minHeight: 0, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 9, justifyContent: "center", justifyItems: "center", alignContent: "center" }}>
            {tray.map((it) => chip(it, false))}
            {tray.length === 0 && !verified && <span style={{ gridColumn: "1 / -1", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>¡Todas ubicadas! Toca ¡VERIFICAR!</span>}
          </div>
        </div>
        {/* Mapa esquemático: recuadro insular + 3 bandas del continente, sobre "mar".
            El canal de mar entre Galápagos y la Costa es lo que hace que el bloque se lea
            como un MAPA y no como cuatro cajones en fila.
            `alignItems: flex-end` = todas las zonas apoyan en la misma línea de base y cada
            una sube por su cuenta al llenarse. */}
        {/* Panel de 468 px (casi todo el ancho de la zona, que son 470) y los 4 cajones del
            MISMO ancho (~104). Con 456 y Galápagos aparte quedaban a ~99 y los nombres de
            una sola palabra larga ("Chuquiragua", "Murciélagos", "Gallinazos") no entraban.
            El canal de mar bajó a 10 px para ganar ese espacio. */}
        <div style={{ flexShrink: 0, marginTop: 12, width: 468, boxSizing: "border-box", display: "flex", gap: 7, alignItems: "flex-end", padding: 7, borderRadius: 16, border: "3px solid rgba(242,194,96,0.75)", background: "linear-gradient(180deg, rgba(26,78,124,0.55), rgba(11,38,66,0.62))", boxShadow: "0 10px 24px rgba(0,0,0,0.4)" }}>
          {zona(J10_REGIONES[0])}
          <div style={{ flex: "0 0 auto", alignSelf: "stretch", width: 10, borderRadius: 999, background: "linear-gradient(180deg, rgba(79,216,255,0.42), rgba(63,142,224,0.22))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, lineHeight: 1 }}>🌊</div>
          {J10_REGIONES.slice(1).map((r) => zona(r))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "El ascensor del Ecuador" — TOCAR la franja del territorio (patrón 5).
// Las 6 zonas y sus definiciones son LITERALES del cuaderno (p. 69, "Lee el texto sobre
// las otras regiones que pertenecen a nuestro país"). UNA definición por ronda.
// Valida AL TOCAR, sin ¡VERIFICAR!. Sin marcadores inventados.
// ══════════════════════════════════════════════════════════════════
const J10_ZONAS = [
  { id: "orbita", n: "Órbita geoestacionaria", e: "🛰️", d: "Espacio circular sobre el territorio nacional, en el cual nuestro país puede colocar satélites para comunicaciones e investigación." },
  { id: "aereo", n: "Espacio aéreo", e: "✈️", d: "Se halla sobre el territorio nacional. Las aeronaves extranjeras requieren autorización para sobrevolar en este espacio." },
  { id: "mar", n: "Mar territorial", e: "🌊", d: "Extensión del océano comprendida hasta 200 millas, medidas desde las partes más salientes de nuestras costas." },
  { id: "plataforma", n: "Plataforma submarina", e: "🐟", d: "Declive que va desde la playa hasta el lecho del mar a unos 200 m de profundidad; espacio donde se desarrolla la flora." },
  { id: "subsuelo", n: "Subsuelo", e: "⛏️", d: "Estrato que se halla debajo del suelo que pisamos; tiene un gran potencial minero." },
  { id: "antartida", n: "Zona Antártida", e: "🐧", d: "Área de 323 000 km² en la Antártida para realizar investigaciones. Ecuador tiene allí la estación científica «Pedro Vicente Maldonado»." },
];
function j10Zona(id) { return J10_ZONAS.find((z) => z.id === id) || J10_ZONAS[0]; }
// Las 5 primeras forman el corte vertical (de arriba abajo); la Antártida NO es una capa
// del corte, va en su propio recuadro al costado.
const J10_CORTE = ["orbita", "aereo", "mar", "plataforma", "subsuelo"];

const J10_R2_KEY = "edinun_j10_r2_v1";
function j10R2Build() {
  // UNA zona por ronda (para elegir 1 de N, cap alto = máxima variedad al recargar).
  const i = j10PickIdx(J10_ZONAS, 1, J10_R2_KEY)[0];
  j10Commit(J10_R2_KEY, [i], 5);
  return { zona: J10_ZONAS[i] };
}

// ⚠ Una ronda = UNA jugada. El primer intento encadenaba DOS definiciones seguidas "para
// que la ronda no quedara corta" y la autora lo cazó: va contra la regla del repo (nació
// del error de juego-4, que repetía la actividad N veces dentro de la misma ronda). Como
// la ronda se resuelve con un solo toque, vale ⭐ +3 —igual que las otras dos— siguiendo
// el criterio de la calculadora de juego-13 (Tema 2, R2).
function R2Ascensor({ onSolve }) {
  const [b] = useStateG(() => j10R2Build());
  const [picked, setPicked] = useStateG(null);
  const target = b.zona;

  function tap(id) {
    if (picked !== null) return;
    setPicked(id);
    const ok = id === target.id;
    // Se llama a onSolve YA: el revelado sigue en pantalla mientras el orquestador espera
    // sus 900/2400 ms antes del overlay.
    onSolve(ok, {
      emoji: "🛰️", a: "¿Qué zona del territorio es?",
      userAnswer: j10Zona(id).n,
      correctAnswer: target.n,
    }, ok ? 3 : 0);
  }

  function franja(z, alto, sep) {
    const esCorrecta = picked !== null && z.id === target.id;
    const esFallo = picked === z.id && z.id !== target.id;
    // ⚠ Las franjas van con relleno CREMA OPACO, como las fichas de la R1 y las opciones
    // de la R3. El primer intento las pintó con blanco translúcido (rgba blanco al 14 %)
    // sobre el fondo verde y la autora reportó que "casi no se notan, se ven muy
    // brillantes": sin opacidad no hay contraste con el lienzo.
    let border = "#d9c48a", bg = "linear-gradient(180deg,#fffdf6,#f6ecd2)", col = "#3a2608";
    if (esCorrecta) { border = "#2ecc8f"; bg = "linear-gradient(180deg, rgba(72,224,154,0.95), rgba(26,143,95,0.92))"; col = "#06381f"; }
    else if (esFallo) { border = "#ff6b6b"; bg = "linear-gradient(180deg, rgba(255,139,139,0.92), rgba(178,47,47,0.9))"; col = "#fff"; }
    return (
      <button key={z.id} onClick={() => tap(z.id)} disabled={picked !== null}
        style={{ position: "relative", width: "100%", height: alto, marginTop: sep || 0, borderRadius: 10, border: `2.5px solid ${border}`, background: bg, color: col, display: "flex", alignItems: "center", gap: 8, padding: "0 12px", cursor: picked === null ? "pointer" : "default", boxShadow: esCorrecta ? "0 0 20px rgba(46,204,143,0.55)" : "inset 0 1px 0 rgba(255,255,255,0.75), 0 3px 8px rgba(0,0,0,0.22)", transition: "all 0.15s ease" }}>
        <span style={{ fontSize: 18, lineHeight: 1 }}>{z.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, lineHeight: 1.1, textAlign: "left" }}>{z.n}</span>
        {(esCorrecta || esFallo) && (
          <span style={{ position: "absolute", top: -8, right: -7, fontSize: 11, fontWeight: 900, color: "#fff", background: esCorrecta ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 19, height: 19, display: "flex", alignItems: "center", justifyContent: "center" }}>{esCorrecta ? "✓" : "✗"}</span>
        )}
      </button>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Encuentra la zona del territorio que se describe.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, minHeight: 0, width: "100%" }}>
        {/* Tarjeta con la definición (literal del cuaderno) */}
        <div style={{ width: 446, boxSizing: "border-box", borderRadius: 14, border: "3px solid #f2c260", background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(240,235,225,0.92))", padding: "9px 13px", boxShadow: "0 10px 24px rgba(0,0,0,0.4)", fontFamily: "var(--ed-font-ui)", fontSize: 12.5, lineHeight: 1.3, color: "#3a2608", textAlign: "center" }}>
          {target.d}
        </div>
        {/* Corte vertical, de la órbita al subsuelo. La zona Antártida cierra la lista:
            no es una capa del corte, pero sacarla a un recuadro al costado se veía mal
            (reportado por la autora). Llevaba 7 px extra de aire arriba para marcar esa
            diferencia y la autora lo cazó como un espacio desparejo — separación única
            para las seis, la Antártida se distingue por su sitio al final, no por el hueco. */}
        {/* 300 px de ancho, no 380: la autora pidió las franjas más angostas. La tarjeta de
            la definición sí se queda en 446 — es el enunciado, no una opción tocable. */}
        <div style={{ width: 300, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 5 }}>
          {J10_CORTE.map((id) => franja(j10Zona(id), 36))}
          {franja(j10Zona("antartida"), 36)}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Ficha del descubrimiento" — ELEGIR en los huecos (patrón 6).
// Ficha de UNA especie emblemática con 3 huecos; cada hueco muestra sus 2 opciones y el
// niño toca la correcta. ¡VERIFICAR! valida los 3 de una vez (una ronda = una jugada) y
// solo se habilita con los 3 contestados.
//
// ⚠ CRITERIO DE DISTRACTORES: el dato correcto (`ok`) es SIEMPRE textual del libro. El
// distractor (`no`) sale también del libro (de otra región u otra ficha) siempre que exista
// una alternativa real; donde el libro no ofrece ninguna, es una negación evidente del dato
// —nunca una cifra inventada— y va marcada con `// negación`.
// ══════════════════════════════════════════════════════════════════
const J10_FICHAS = [
  {
    id: "cutin", n: "Cutín", e: "🐸",
    campos: [
      { k: "Apareció en el año", ok: "2010", no: "1990" },                                       // negación
      { k: "Lo encontraron en", ok: "la cordillera del Cóndor", no: "las islas Galápagos" },
      { k: "Su nombre significa", ok: "pequeño cóndor", no: "pequeño puma" },                    // negación
      { k: "Es más pequeño que", ok: "una moneda de un centavo", no: "una pelota de fútbol" },   // negación
      { k: "El iris de su ojo es", ok: "rojo intenso", no: "azul claro" },                       // negación
      { k: "Su vientre es", ok: "algo transparente", no: "de color negro" },                     // negación
      { k: "Para llamar a la hembra, el macho infla", ok: "una bolsa que resuena", no: "las alas para volar" }, // negación
    ],
  },
  {
    id: "tortuga", n: "Tortuga de Galápagos", e: "🐢",
    campos: [
      { k: "Dio su nombre oficial a", ok: "las islas Galápagos", no: "la cordillera del Cóndor" },
      { k: "Se la encuentra en el", ok: "volcán Alcedo", no: "volcán Cotopaxi" },
      { k: "En las islas hay", ok: "1 900 especies de animales", no: "8 200 especies de animales" },
      { k: "Plantas endémicas de las islas", ok: "220", no: "399" },
      { k: "Endémico quiere decir", ok: "propio de cierta región", no: "traído de otro país" },
    ],
  },
  {
    id: "condor", n: "Cóndor", e: "🦅",
    campos: [
      { k: "Para el Ecuador es nuestra", ok: "ave símbolo", no: "flor símbolo" },                // negación
      { k: "Vive en las grandes alturas de", ok: "los Andes", no: "los manglares" },
      { k: "Hoy se encuentra", ok: "en peligro de extinción", no: "fuera de peligro" },          // negación
      { k: "Le hace daño la contaminación de", ok: "los ríos", no: "las montañas" },             // negación
      { k: "También lo perjudica", ok: "la cacería", no: "la lluvia" },                          // negación
      { k: "Para protegerlo se trabaja con", ok: "la comunidad", no: "los turistas" },           // negación
    ],
  },
  {
    id: "chuquiragua", n: "Chuquiragua", e: "🌸",
    campos: [
      { k: "Es un", ok: "arbusto con flor", no: "árbol muy grande" },
      { k: "Su corteza es", ok: "dura", no: "blanda" },                                          // negación
      { k: "Se la conoce como", ok: "la flor del andinista", no: "la flor del manglar" },        // negación
      { k: "Crece en", ok: "los páramos", no: "los manglares" },
      { k: "Junto a ella hay gran cantidad de", ok: "pajonales", no: "cactus espinosos" },
    ],
  },
];

const J10_R3FIC_KEY = "edinun_j10_r3fic_v1";
function j10R3CampoKey(id) { return "edinun_j10_r3_" + id + "_v1"; }
function j10R3Build() {
  // Ficha: 1 de 4, cap = banco−1 (para 1 solo ítem, cap alto = máxima variedad).
  const fi = j10PickIdx(J10_FICHAS, 1, J10_R3FIC_KEY)[0];
  j10Commit(J10_R3FIC_KEY, [fi], 3);
  const fic = J10_FICHAS[fi];
  // Campos: SUBCONJUNTO de 3 → cap < pool−3 para no partir el banco en grupos fijos.
  // Dos campos no pueden ofrecer el MISMO par de opciones (se vería como fila repetida).
  const ck = j10R3CampoKey(fic.id);
  const firma = (c) => [c.ok, c.no].slice().sort().join("|");
  const vistas = new Set(), ci = [];
  j10PickIdx(fic.campos, fic.campos.length, ck).forEach((i) => {
    if (ci.length >= 3) return;
    const f = firma(fic.campos[i]);
    if (vistas.has(f)) return;
    vistas.add(f); ci.push(i);
  });
  j10Commit(ck, ci, 2);
  const filas = ci.map((i, n) => {
    const c = fic.campos[i];
    return { id: n, k: c.k, ok: c.ok, opts: j10Shuffle([c.ok, c.no]) };
  });
  return { fic, filas };
}

function R3Ficha({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10R3Build());
  const [sel, setSel] = useStateG({});          // filaId -> texto elegido
  const [verified, setVerified] = useStateG(false);
  const completas = b.filas.every((f) => sel[f.id] !== undefined);

  function pick(fid, txt) { if (verified) return; setSel((s) => Object.assign({}, s, { [fid]: txt })); }
  function verificar() {
    if (verified || !completas) return;
    setVerified(true);
    const aciertos = b.filas.filter((f) => sel[f.id] === f.ok).length;
    onSolve(aciertos === b.filas.length, {
      emoji: b.fic.e, a: `Ficha de: ${b.fic.n}`,
      userAnswer: b.filas.map((f) => `${f.k} ${sel[f.id]}`).join(" · "),
      correctAnswer: b.filas.map((f) => `${f.k} ${f.ok}`).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  function optBtn(f, o) {
    const chosen = sel[f.id] === o, isOk = o === f.ok;
    let border = "#d9c48a", bg = "linear-gradient(180deg,#fffdf6,#f6ecd2)", col = "#3a2608", badge = null;
    if (!verified && chosen) { border = "#4fd8ff"; bg = "linear-gradient(180deg,#eaf9ff,#cdeeff)"; }
    if (verified) {
      if (isOk) { border = "#2ecc8f"; bg = "linear-gradient(180deg,rgba(72,224,154,0.95),rgba(26,143,95,0.92))"; col = "#06381f"; badge = "✓"; }
      else if (chosen) { border = "#ff6b6b"; bg = "linear-gradient(180deg,rgba(255,139,139,0.92),rgba(178,47,47,0.9))"; col = "#fff"; badge = "✗"; }
      else { bg = "linear-gradient(180deg,rgba(255,253,246,0.45),rgba(246,236,210,0.45))"; col = "rgba(58,38,8,0.4)"; }
    }
    return (
      <button key={o} onClick={() => pick(f.id, o)} disabled={verified}
        style={{ position: "relative", flex: 1, minWidth: 0, minHeight: 42, borderRadius: 11, border: `2.5px solid ${border}`, background: bg, color: col, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12.5, lineHeight: 1.15, padding: "5px 7px", cursor: verified ? "default" : "pointer", transform: (!verified && chosen) ? "translateY(-1px)" : "none", boxShadow: (!verified && chosen) ? "0 0 14px rgba(79,216,255,0.5), inset 0 1px 0 rgba(255,255,255,0.7)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 3px 8px rgba(0,0,0,0.22)", transition: "transform 0.12s ease" }}>
        {o}
        {badge && <span style={{ position: "absolute", top: -9, right: -7, fontSize: 11, fontWeight: 900, color: "#fff", background: badge === "✓" ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 19, height: 19, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.35)" }}>{badge}</span>}
      </button>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Completa la ficha de la especie.</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0, width: "100%" }}>
        <div style={{ width: 442, boxSizing: "border-box", background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(240,235,225,0.92))", border: "3px solid #f2c260", borderRadius: 18, padding: "11px 15px 13px", boxShadow: "0 12px 28px rgba(0,0,0,0.4)" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, borderBottom: "2px solid rgba(224,167,44,0.55)", paddingBottom: 7, marginBottom: 9 }}>
            <span style={{ fontSize: 22, lineHeight: 1 }}>{b.fic.e}</span>
            {/* Solo el nombre de la especie: sin rótulos decorativos inventados. */}
            <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 14.5, letterSpacing: "0.03em", color: "#3a2608" }}>{b.fic.n.toUpperCase()}</span>
          </div>
          {b.filas.map((f, n) => (
            <div key={f.id} style={{ marginTop: n === 0 ? 0 : 9 }}>
              <div style={{ fontFamily: "var(--ed-font-ui)", fontSize: 10.5, letterSpacing: "0.07em", textTransform: "uppercase", color: "#7a5c1e", marginBottom: 3 }}>{f.k}</div>
              <div style={{ display: "flex", gap: 8 }}>{f.opts.map((o) => optBtn(f, o))}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ TEMA 2 · "Inicio del siglo XXI" — es el TEMA 1 del libro (pp. 112-117 +    ║
// ║ cuaderno pp. 103-106), que allí se titula "…: globalización, democracia    ║
// ║ y unidad nacional".                                                        ║
// ║ Edad objetivo: 11 años (la fija la autora) — de ahí que las tres mecánicas ║
// ║ sean más exigentes que las del Tema 1, que es para 8.                      ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos NUEVOS (no repiten los del Tema 1, que se llevó         ║
// ║ arrastrar-al-cajón · tocar-1-de-lista · elegir-entre-dos):                 ║
// ║   R1 "Del sucre al dólar"          — ORDENAR intercambiando tarjetas       ║
// ║   R2 "¿Dónde se esconden los gases?" — BUSCAR con lupa dentro de una escena║
// ║   R3 "Estira el gráfico"           — ARRASTRAR el borde de un gráfico      ║
// ║                                                                            ║
// ║ ⭐ +1 por elemento resuelto (4 + 4 + 3) = **11 máximo**.                    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ══════════════════════════════════════════════════════════════════
// R1 · "Del sucre al dólar" — ORDENAR una línea del tiempo (verbo nuevo).
// 4 hechos desordenados en columna; se ARRASTRA la tarjeta hasta su lugar (con el toque
// como respaldo: tocar dos tarjetas las intercambia) y ¡VERIFICAR! valida las 4 de una
// vez (una ronda = UNA jugada).
//
// ⚠ Las tarjetas NO muestran el año mientras se juega: deducir el orden ES el
// ejercicio. El año aparece al verificar, junto al ✓/✗ — así el revelado enseña.
//
// ⚠ BANCO: 9 hechos, todos con año EXPLÍCITO en el libro y todos con año DISTINTO
// (si dos compartieran año habría dos ordenaciones correctas). Por eso quedan fuera:
//   · el feriado bancario — el libro lo fecha como "finales del siglo XX", sin año;
//     con 1994 (MERCOSUR) en el banco el orden sería ambiguo. Entra si la autora
//     confirma el año.
//   · la deuda de 48 129 millones (febrero 2023) — chocaría con las monedas de
//     diciembre de 2023.
// Se eligen 4 de 9 → 126 combinaciones, cap 4 (deja siempre ≥5 libres).
// ══════════════════════════════════════════════════════════════════
const J10_HITOS = [
  { id: "sucre", y: 1884, e: "💵", t: "Empieza a circular el sucre, la moneda del Ecuador." },
  { id: "aladi", y: 1960, e: "🤝", t: "Nace la ALADI, el organismo de integración más antiguo de la región." },
  { id: "can", y: 1969, e: "🏔️", t: "Se funda la CAN, la Comunidad Andina." },
  { id: "sela", y: 1975, e: "⚖️", t: "Se crea el SELA, formado por 26 países." },
  { id: "mercosur", y: 1994, e: "📦", t: "Surge el MERCOSUR, un espacio común para el comercio." },
  { id: "dolar", y: 2000, e: "💲", t: "El gobierno cambia el sucre por el dólar." },
  { id: "celac", y: 2011, e: "🌎", t: "Nace la CELAC, integrada por 33 países." },
  { id: "paris", y: 2017, e: "🌡️", t: "El Ecuador firma el Acuerdo de París por el clima." },
  { id: "monedas", y: 2023, e: "🪙", t: "El Banco Central emite monedas con personajes ecuatorianos." },
];

const J10_S21R1_KEY = "edinun_j10_s21r1_v1";
function j10S21R1Build() {
  const idxs = j10PickIdx(J10_HITOS, 4, J10_S21R1_KEY);
  j10Commit(J10_S21R1_KEY, idxs, 4);
  const correcto = idxs.map((i) => J10_HITOS[i]).sort((a, z) => a.y - z.y);
  // El reparto inicial nunca puede venir ya ordenado (la ronda se ganaría sin jugar).
  let ini = j10Shuffle(correcto);
  for (let t = 0; t < 10 && ini.every((it, n) => it.id === correcto[n].id); t++) ini = j10Shuffle(correcto);
  return { correcto, ini };
}

function R1Linea({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10S21R1Build());
  const [orden, setOrden] = useStateG(() => b.ini);
  const [sel, setSel] = useStateG(null);          // respaldo tap: tarjeta "levantada"
  const [verified, setVerified] = useStateG(false);
  const [drag, setDrag] = useStateG(null);        // { idx, dy, moved, ins }
  const [posa, setPosa] = useStateG(null);        // aterrizaje: { id, dy }
  const listRef = useRefG(null);
  const cardRefs = useRefG({});
  const dragInfo = useRefG(null);
  const vuelo = useRefG(null);                    // animación de aterrizaje en curso

  // ══ ARRASTRAR PARA REORDENAR ══
  // Pedido de la autora (2026-08-28): "aquí quiero poder arrastrar". Antes solo se podía
  // tocar dos tarjetas para intercambiarlas; ese toque SIGUE funcionando como respaldo,
  // igual que la R1 del Tema 1 lleva respaldo tap para el arrastre al cajón.
  //
  // ⚠ La columna NO se reordena mientras arrastras: la tarjeta flota siguiendo el dedo y
  // una BARRA DORADA marca dónde va a caer. Reordenar en vivo movería las tarjetas por
  // debajo del dedo y habría que recalcular el desplazamiento en cada paso (da tirones).
  // Los rectángulos de los slots se CONGELAN al empezar el arrastre, así el destino se
  // calcula siempre contra la misma referencia.
  function medir() {
    const cr = listRef.current.getBoundingClientRect(), s = (cr.width / 436) || 1;
    return { s, slots: orden.map((it) => {
      const r = cardRefs.current[it.id].getBoundingClientRect();
      return { mid: (r.top + r.bottom) / 2, top: (r.top - cr.top) / s, bot: (r.bottom - cr.top) / s };
    }) };
  }
  function destino(y, slots) { let k = 0; for (let i = 0; i < slots.length; i++) { if (y > slots[i].mid) k++; } return k; }
  function mover(from, ins) {
    setOrden((o) => { const c = o.slice(), it = c.splice(from, 1)[0]; c.splice(ins > from ? ins - 1 : ins, 0, it); return c; });
  }

  function onDown(e, n) {
    if (verified) return;
    // ⚠ Si otra tarjeta sigue aterrizando se CORTA su animación aquí mismo (ya está en su
    // casilla; cancelar solo quita el desplazamiento). Antes se ignoraba el nuevo arrastre
    // y la prueba lo cazó: encadenando arrastres rápidos se perdía uno de cada dos. Hace
    // falta cortarla porque medir() lee rectángulos reales y a media animación darían un
    // destino equivocado.
    aterriza(null);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    const m = medir();
    dragInfo.current = { idx: n, y0: e.clientY, s: m.s, slots: m.slots, dy: 0 };
    setDrag({ idx: n, dy: 0, moved: false, ins: n });
  }
  function onMove(e) {
    const di = dragInfo.current; if (!di) return;
    const sdy = e.clientY - di.y0, moved = Math.abs(sdy) > 6;
    // ⚠ El desplazamiento se ACOTA al alto de la lista (±20 px): sin tope, arrastrando muy
    // arriba o muy abajo la tarjeta se salía de la zona de mecánica.
    const own = di.slots[di.idx], listH = di.slots[di.slots.length - 1].bot;
    const dy = Math.max(-(own.top + 20), Math.min((listH - own.bot) + 20, sdy / di.s));
    di.dy = dy;   // se guarda en el ref: el aterrizaje lo necesita al soltar
    setDrag({ idx: di.idx, dy, moved, ins: moved ? destino(e.clientY, di.slots) : di.idx });
  }
  // ⚠ ATERRIZAJE (pedido de la autora, 2026-09-23: "no me gusta que luego de arrastrar
  // un hecho este como que salta al lugar en el que le estoy colocando"). Antes, al soltar
  // se reordenaba la columna y la tarjeta aparecía de golpe en su nueva casilla: el salto.
  // Ahora el orden cambia al instante —el estado nunca queda a medias, así ¡VERIFICAR!
  // siempre lee el orden definitivo— y el viaje es una animación de la tarjeta: arranca
  // desde donde quedó el dedo (desplazamiento inverso) y va hasta su casilla.
  //
  // ⚠ Va con element.animate(), NO con una transición CSS: para que la transición arranque
  // haría falta que el navegador PINTARA el frame del desplazamiento inverso, y React
  // aplica los dos cambios de estado antes de ese pintado — la tarjeta llegaba de un tirón
  // (medido: 0 ms donde el dedo, 30 ms ya en destino). La animación no depende del render.
  //
  // Las demás tarjetas no se animan: ya estaban apartadas justo en su sitio final, así que
  // cambian de casilla y de desplazamiento a la vez y no se mueven ni un píxel. Por eso
  // mientras dura el aterrizaje TODA la lista va sin transición (`congelado`): animar ese
  // cambio simultáneo las hacía saltar un puesto y volver.
  // Corta el aterrizaje en curso, si lo hay: la tarjeta ya está en su casilla, cancelar
  // solo le quita el desplazamiento que le quedaba por recorrer.
  function aterriza(nuevo) {
    const v = vuelo.current;
    if (v) { v.cortado = true; if (v.anim) { try { v.anim.cancel(); } catch (err) {} } }
    vuelo.current = nuevo;
    if (!nuevo) setPosa(null);
  }
  function onUp(e) {
    const di = dragInfo.current; if (!di) return;
    const moved = Math.abs(e.clientY - di.y0) > 6;
    dragInfo.current = null;
    if (verified) { setDrag(null); return; }
    if (!moved) { setDrag(null); tap(di.idx); return; }
    const ins = destino(e.clientY, di.slots), sl = di.slots, own = sl[di.idx];
    const topFinal = ins <= di.idx ? sl[ins].top : sl[ins - 1].bot - (own.bot - own.top);
    const salto = (own.top + di.dy) - topFinal;   // px lógicos, como el resto de medidas
    const id = orden[di.idx].id, v = { id, cortado: false, anim: null };
    mover(di.idx, ins); setDrag(null); setSel(null); setPosa(id);
    aterriza(v);
    requestAnimationFrame(() => {
      const el = cardRefs.current[id];
      if (v.cortado) return;
      if (!el || !el.animate) { aterriza(null); return; }   // navegador sin WAAPI: sin viaje, pero bien colocada
      // `fill: backwards` = el desplazamiento inverso se aplica ya, antes del primer
      // fotograma de la animación; sin él, ese fotograma pintaba la tarjeta en la casilla
      // (un parpadeo) y recién después arrancaba el viaje.
      v.anim = el.animate([{ transform: `translateY(${salto}px) scale(1.03)` }, { transform: "translateY(0px) scale(1)" }],
        { duration: 190, easing: "ease-out", fill: "backwards" });
      v.anim.onfinish = () => { if (vuelo.current === v) aterriza(null); };
      setTimeout(() => { if (vuelo.current === v) aterriza(null); }, 420);   // red de seguridad
    });
  }
  function endDrag() { dragInfo.current = null; setDrag(null); aterriza(null); }

  function tap(n) {
    if (verified) return;
    if (sel === null) { setSel(n); return; }
    if (sel === n) { setSel(null); return; }
    setOrden((o) => { const c = o.slice(); const t = c[n]; c[n] = c[sel]; c[sel] = t; return c; });
    setSel(null);
  }
  function posCorrecta(it) { return b.correcto.findIndex((c) => c.id === it.id) + 1; }

  function verificar() {
    if (verified) return;
    // ⚠ Hay que soltar la tarjeta levantada ANTES de revelar: si el niño toca una tarjeta
    // y va directo a ¡VERIFICAR!, esa tarjeta se queda desplazada y su ✗ (que cuelga del
    // borde) se salía de la zona de mecánica. Cazado por la auditoría de espacios.
    setSel(null); endDrag();
    setVerified(true);
    const aciertos = orden.filter((it, n) => it.id === b.correcto[n].id).length;
    onSolve(aciertos === orden.length, {
      emoji: "🕰️", a: "¿En qué orden pasaron estos hechos?",
      userAnswer: orden.map((it, n) => `${n + 1}º ${it.t.split(",")[0]}`).join(" · "),
      correctAnswer: b.correcto.map((it, n) => `${n + 1}º ${it.y}`).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  // Alto que libera la tarjeta arrastrada (la suya + el hueco entre tarjetas). Es lo que
  // se desplazan las demás para abrir sitio.
  function altoHueco() {
    const di = dragInfo.current; if (!di) return 0;
    return di.slots[di.idx].bot - di.slots[di.idx].top + 8;
  }

  function tarjeta(it, n) {
    const ok = verified && it.id === b.correcto[n].id;
    const isSel = sel === n, dragging = drag && drag.idx === n;
    const posando = posa === it.id, congelado = posa !== null;
    // ⚠ Las demás tarjetas SE APARTAN mientras arrastras, para que se vea que estás
    // reordenando (pedido de la autora, 2026-09-04: "cuando muevo las opciones deben
    // moverse para que se note"). Antes la columna se quedaba quieta y solo aparecía la
    // barra de destino: no se leía como un cambio de orden.
    // No se reordena el arreglo: solo se desplazan las tarjetas que hay ENTRE la posición
    // de origen y la de destino, justo el alto que la arrastrada dejó libre.
    let aparta = 0;
    if (drag && drag.moved && !dragging) {
      const H = altoHueco();
      if (drag.ins <= n && n < drag.idx) aparta = H;
      else if (drag.idx < n && n < drag.ins) aparta = -H;
    }
    let border = "#d9c48a";
    if (!verified && (isSel || dragging)) border = "#4fd8ff";
    if (verified) border = ok ? "#2ecc8f" : "#ff6b6b";
    return (
      <button key={it.id} ref={(el) => { cardRefs.current[it.id] = el; }}
        onPointerDown={(e) => onDown(e, n)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={endDrag}
        onClick={(e) => e.stopPropagation()} disabled={verified}
        style={{ position: "relative", width: "100%", minHeight: 62, display: "flex", alignItems: "center", gap: 9, padding: "6px 10px 6px 7px", borderRadius: 13, border: `2.5px solid ${border}`, background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", cursor: verified ? "default" : "grab", touchAction: "none", textAlign: "left", zIndex: (dragging || posando) ? 60 : 1, transform: dragging ? `translateY(${drag.dy}px) scale(1.03)` : (aparta ? `translateY(${aparta}px)` : (isSel ? "translateX(4px) scale(1.01)" : "none")), boxShadow: (dragging || isSel) ? "0 0 18px rgba(79,216,255,0.65)" : "inset 0 1px 0 rgba(255,255,255,0.75), 0 3px 9px rgba(0,0,0,0.24)", transition: (dragging || congelado) ? "none" : "transform 0.17s ease" }}>
        <span style={{ flexShrink: 0, width: 26, height: 26, borderRadius: "50%", background: "linear-gradient(180deg,#ffe6a1,#e0a72c)", border: "1.5px solid #c58f17", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11.5, color: "#5a3d0a" }}>{n + 1}º</span>
        {/* ⚠ El emoji es un MARCADOR DE POSICIÓN: aquí van los 9 iconos ilustrados que
            genera la autora (`assets/hito-<id>.png`, 120×120 con fondo transparente).
            Cuando lleguen, este <span> se cambia por un <img> del mismo tamaño. */}
        <span style={{ flexShrink: 0, fontSize: 26, lineHeight: 1, width: 32, textAlign: "center" }}>{it.e}</span>
        <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-ui)", fontSize: 12.5, lineHeight: 1.22 }}>{it.t}</span>
        {verified && (
          <span style={{ flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
            <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 13, color: "#5a3d0a", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 999, padding: "0 7px" }}>{it.y}</span>
            {/* Al fallar se revela DÓNDE iba, sin reordenar la columna: el niño sigue
                viendo su propia respuesta (invariante EDINUN del revelado). */}
            {!ok && <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, color: "#c0392b", letterSpacing: "0.02em" }}>va {posCorrecta(it)}º</span>}
          </span>
        )}
        <span style={{ position: "absolute", top: -8, right: -7, display: verified ? "flex" : "none", fontSize: 11, fontWeight: 900, color: "#fff", background: ok ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 19, height: 19, alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.35)" }}>{ok ? "✓" : "✗"}</span>
      </button>
    );
  }

  // Y de la barra que marca dónde va a caer la tarjeta, en px lógicos dentro de la lista.
  // La barra se dibuja DENTRO del hueco que abren las tarjetas al apartarse, no en la
  // posición original: si no, señalaba un sitio donde ya no está el hueco.
  function lineaY() {
    const di = dragInfo.current; if (!di || !drag) return 0;
    const sl = di.slots, k = drag.ins, H = altoHueco();
    const arriba = k <= di.idx ? sl[Math.max(0, k)].top : sl[k - 1].bot - H;
    return arriba + (H - 8) / 2 - 3;
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Ordena los hechos del más antiguo al más reciente.</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0, width: "100%" }}>
        <div ref={listRef} style={{ position: "relative", width: 436, boxSizing: "border-box", display: "flex", flexDirection: "column", gap: 8 }}>
          {drag && drag.moved && (
            <div style={{ position: "absolute", left: -16, right: -16, top: lineaY(), height: 6, borderRadius: 999, background: "linear-gradient(90deg,#4fd8ff,#ffe6a1,#4fd8ff)", boxShadow: "0 0 16px rgba(79,216,255,0.95)", zIndex: 55, pointerEvents: "none" }} />
          )}
          {orden.map((it, n) => tarjeta(it, n))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "¿Dónde se esconden los gases?" — BUSCAR con lupa (verbo nuevo).
// Una escena con 9 elementos; 4 calientan el planeta y 5 son decorado. La lupa sigue
// al dedo y AGRANDA lo que queda debajo. Se marcan 4 y ¡VERIFICAR! valida de una vez.
//
// ⚠ Por qué marcar + ¡VERIFICAR! y no "se cierra al encontrar las 4": si la ronda
// solo terminara al acertar, sería imposible fallar y no habría revelado. Marcando,
// hay respuesta parcial (+1 por acierto) y camino de error, igual que el resto del repo.
//
// ⚠ CRITERIO DE "CALIENTA EL PLANETA": solo las dos causas que el libro nombra —
// **quema de combustibles fósiles** (fábricas, carros, buses, aviones, tractores,
// camionetas) y **deforestación** (motosierra, troncos talados, camión maderero,
// bosque quemado). Deliberadamente NO se usa ganado como respuesta ni como decorado:
// el metano del ganado no está en el libro y marcar una vaca como "no contamina"
// sería enseñar algo discutible.
//
// ⚠ Los emojis son MARCADORES DE POSICIÓN. Cuando lleguen las ilustraciones, el
// fondo pasa a ser un <img> de la escena y cada elemento un <img> suelto en la misma
// coordenada (x/y en % del recuadro, ya definidas abajo).
//
// ⚠ FONDO DE UNA SOLA PIEZA. Antes se pintaba en dos bloques —cielo arriba, suelo abajo—
// y la autora lo rechazó: "¿por qué está de dos colores, celeste y camel? No me gusta"
// (2026-09-02). Una línea dura a media altura parte el recuadro en dos rectángulos en vez
// de leerse como un paisaje. Ahora es UN degradado de 5 paradas que va del celeste al
// tono de tierra sin costura, y como no hay horizonte visible ya no hay elementos
// "flotando en el cielo". El reparto en TRES FILAS se mantiene: es lo que garantiza los
// 72 px de separación entre elementos.
// ══════════════════════════════════════════════════════════════════
// Cada escena trae su BANCO: 7-8 elementos que calientan y 10 de decorado. Cada partida
// saca 4 + 5 y los reparte en los 9 huecos, barajados — pedido de la autora (2026-09-02:
// "me pueden salir emojis variados, no siempre los mismos"). Antes cada escena mostraba
// SIEMPRE los mismos 9 y solo rotaban las escenas entre sí.
//
// Los 9 huecos son fijos y están medidos: 3 filas (16/48/80) por 3 columnas, con la x
// desplazada por fila para que no se vea una rejilla. Cumplen los 72 px de separación.
const J10_SLOTS = [
  { x: 12, y: 16 }, { x: 46, y: 16 }, { x: 84, y: 16 },
  { x: 16, y: 48 }, { x: 50, y: 48 }, { x: 85, y: 48 },
  { x: 10, y: 80 }, { x: 45, y: 80 }, { x: 82, y: 80 },
];

const J10_ESCENAS = [
  {
    id: "ciudad", fondo: "linear-gradient(180deg,#9fc9e4 0%,#b8d7e6 34%,#cdcec2 56%,#b9b5a4 78%,#a5a08e 100%)",
    // Todos son QUEMA DE COMBUSTIBLES FÓSILES, la 1ª causa que nombra el libro.
    gas: [
      { id: "fabrica", e: "🏭", n: "La fábrica" },
      { id: "avion", e: "✈️", n: "El avión" },
      { id: "carro", e: "🚗", n: "El carro" },
      { id: "bus", e: "🚌", n: "El bus" },
      { id: "camion", e: "🚚", n: "El camión" },
      { id: "moto", e: "🏍️", n: "La moto" },
      { id: "taxi", e: "🚕", n: "El taxi" },
      { id: "helicoptero", e: "🚁", n: "El helicóptero" },
    ],
    deco: [
      { id: "edificio", e: "🏢", n: "El edificio" },
      { id: "casa", e: "🏠", n: "La casa" },
      { id: "arbol", e: "🌳", n: "El árbol" },
      { id: "bici", e: "🚲", n: "La bicicleta" },
      { id: "nube", e: "☁️", n: "La nube" },
      { id: "escuela", e: "🏫", n: "La escuela" },
      { id: "fuente", e: "⛲", n: "La fuente" },
      { id: "patineta", e: "🛴", n: "La patineta" },
      { id: "semaforo", e: "🚦", n: "El semáforo" },
      { id: "flores", e: "🌷", n: "Las flores" },
    ],
  },
  {
    id: "bosque", fondo: "linear-gradient(180deg,#a6d3dd 0%,#bcdcd0 34%,#c2d8b6 56%,#a9c493 78%,#8fae79 100%)",
    // Todos son DEFORESTACIÓN, la 2ª causa que nombra el libro.
    gas: [
      { id: "motosierra", e: "🪚", n: "La motosierra" },
      { id: "troncos", e: "🪵", n: "Los troncos" },
      { id: "camionMadera", e: "🚛", n: "El camión" },
      { id: "fuego", e: "🔥", n: "El fuego" },
      { id: "hacha", e: "🪓", n: "El hacha" },
      { id: "camioneta", e: "🛻", n: "La camioneta" },
      { id: "aserradero", e: "🏭", n: "La fábrica" },
    ],
    deco: [
      { id: "arbol1", e: "🌳", n: "El árbol" },
      { id: "pino", e: "🌲", n: "El pino" },
      { id: "pajaro", e: "🐦", n: "El pájaro" },
      { id: "mariposa", e: "🦋", n: "La mariposa" },
      { id: "hongo", e: "🍄", n: "El hongo" },
      { id: "helecho", e: "🌿", n: "El helecho" },
      { id: "venado", e: "🦌", n: "El venado" },
      { id: "ardilla", e: "🐿️", n: "La ardilla" },
      { id: "flor", e: "🌸", n: "La flor" },
      { id: "arroyo", e: "💧", n: "El arroyo" },
    ],
  },
  {
    id: "campo", fondo: "linear-gradient(180deg,#a9cfe2 0%,#c3d9c9 34%,#d8caa2 56%,#c9b47f 78%,#b5a066 100%)",
    // ⚠ NADA DE GANADO, ni como respuesta ni como decorado: el metano del ganado no está
    // en el libro y marcar una vaca como "no contamina" sería enseñar algo discutible.
    gas: [
      { id: "tractor", e: "🚜", n: "El tractor" },
      { id: "camioneta2", e: "🛻", n: "La camioneta" },
      { id: "fabrica2", e: "🏭", n: "La fábrica" },
      { id: "sierra2", e: "🪚", n: "La motosierra" },
      { id: "camion2", e: "🚛", n: "El camión" },
      { id: "hacha2", e: "🪓", n: "El hacha" },
      { id: "avion2", e: "✈️", n: "El avión" },
    ],
    deco: [
      { id: "trigo", e: "🌾", n: "El trigo" },
      { id: "maiz", e: "🌽", n: "El maíz" },
      { id: "girasol", e: "🌻", n: "El girasol" },
      { id: "casa2", e: "🏡", n: "La casa" },
      { id: "rio", e: "💧", n: "El río" },
      { id: "zanahoria", e: "🥕", n: "La zanahoria" },
      { id: "tomate", e: "🍅", n: "El tomate" },
      { id: "brote", e: "🌱", n: "El brote" },
      { id: "mariposa2", e: "🦋", n: "La mariposa" },
      { id: "nube2", e: "☁️", n: "La nube" },
    ],
  },
];
const J10_S21R2_KEY = "edinun_j10_s21r2_v1";
const J10_ESC_W = 458, J10_ESC_H = 326, J10_LUPA_R = 58;
function j10S21R2Build() {
  const i = j10PickIdx(J10_ESCENAS, 1, J10_S21R2_KEY)[0];
  j10Commit(J10_S21R2_KEY, [i], 2);
  const esc = J10_ESCENAS[i];
  // Anti-repeticion TAMBIEN dentro de la escena: 4 de sus gases y 5 de su decorado, cada
  // banco con su propia clave FIFO. WARN Regla del repo: para un subconjunto de K, el cap
  // tiene que dejar libres MAS de K (si no, el banco se parte en grupos fijos que alternan
  // identicos en cada recarga). De ahi `N - K - 1`.
  const kg = "edinun_j10_s21r2g_" + esc.id + "_v1", kd = "edinun_j10_s21r2d_" + esc.id + "_v1";
  const gi = j10PickIdx(esc.gas, 4, kg); j10Commit(kg, gi, Math.max(1, esc.gas.length - 5));
  const di = j10PickIdx(esc.deco, 5, kd); j10Commit(kd, di, Math.max(1, esc.deco.length - 6));
  const elegidos = j10Shuffle(
    gi.map((k) => Object.assign({}, esc.gas[k], { gas: true }))
      .concat(di.map((k) => Object.assign({}, esc.deco[k], { gas: false })))
  );
  return { esc, items: elegidos.map((it, n) => Object.assign({}, it, J10_SLOTS[n])) };
}

function R2Lupa({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10S21R2Build());
  const [marks, setMarks] = useStateG([]);         // ids marcados (máximo 4)
  const [verified, setVerified] = useStateG(false);
  const [lupa, setLupa] = useStateG({ x: J10_ESC_W / 2, y: J10_ESC_H / 2 });
  const boxRef = useRefG(null);
  const META = b.items.filter((it) => it.gas).length;

  // El lienzo lógico va escalado con `transform: scale()`, así que hay que dividir por
  // la escala real del recuadro para volver a coordenadas de diseño.
  function move(e) {
    const el = boxRef.current; if (!el || verified) return;
    const r = el.getBoundingClientRect(), s = (r.width / J10_ESC_W) || 1;
    setLupa({ x: (e.clientX - r.left) / s, y: (e.clientY - r.top) / s });
  }
  function toggle(id) {
    if (verified) return;
    setMarks((m) => (m.indexOf(id) !== -1 ? m.filter((x) => x !== id) : (m.length >= META ? m : m.concat([id]))));
  }

  function verificar() {
    if (verified || marks.length !== META) return;
    setVerified(true);
    const aciertos = b.items.filter((it) => it.gas && marks.indexOf(it.id) !== -1).length;
    onSolve(aciertos === META, {
      emoji: "🔍", a: "¿Qué cosas de la escena calientan el planeta?",
      userAnswer: marks.map((id) => (b.items.find((it) => it.id === id) || {}).n).join(", "),
      correctAnswer: b.items.filter((it) => it.gas).map((it) => it.n).join(", "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  // ⚠ La lupa amplía UN SOLO elemento: el más cercano dentro del aro. Ampliar a todos
  // los que caían dentro hacía que dos vecinos crecieran a la vez y se taparan entre sí.
  // Además, una lupa que enfoca una cosa es lo que el niño espera de una lupa.
  const foco = (() => {
    if (verified) return null;
    let mejor = null, dmin = J10_LUPA_R;
    b.items.forEach((it) => {
      const d = Math.hypot((it.x / 100) * J10_ESC_W - lupa.x, (it.y / 100) * J10_ESC_H - lupa.y);
      if (d < dmin) { dmin = d; mejor = it.id; }
    });
    return mejor;
  })();

  function elemento(it) {
    const cerca = foco === it.id;
    const marcado = marks.indexOf(it.id) !== -1;
    // ⚠ En la fila de adelante el rótulo del revelado no cabe debajo del elemento y se
    // salía de la escena: ahí se dibuja ARRIBA.
    const abajoNoCabe = (it.y / 100) * J10_ESC_H + 29 + 32 > J10_ESC_H - 2;
    // WARN Cada elemento va sobre una PLACA clara con borde y sombra. Sueltos sobre el
    // degradado, los emojis palidos (la nube, la fuente, la casa) se fundian con el fondo
    // -- reportado por la autora (2026-09-04: "ese fondo no me gusta porque se pierden
    // mucho"). La placa da contraste a los claros Y a los oscuros, sin depender del color
    // del fondo, y de paso avisa de que el elemento se puede tocar.
    let ring = "rgba(58,38,8,0.20)", bg = "rgba(255,255,255,0.66)", badge = null, rotulo = null;
    if (!verified && marcado) { ring = "#4fd8ff"; bg = "rgba(79,216,255,0.22)"; }
    if (verified) {
      if (marcado && it.gas) { ring = "#2ecc8f"; bg = "rgba(46,204,143,0.3)"; badge = "✓"; rotulo = it.n; }
      else if (marcado) { ring = "#ff6b6b"; bg = "rgba(255,107,107,0.3)"; badge = "✗"; }
      else if (it.gas) { ring = "#f2c260"; bg = "rgba(242,194,96,0.28)"; rotulo = it.n; }
    }
    return (
      <button key={it.id} onClick={() => toggle(it.id)} disabled={verified}
        style={{ position: "absolute", left: `${it.x}%`, top: `${it.y}%`, width: 58, height: 58, marginLeft: -29, marginTop: -29, borderRadius: "50%", border: `3px ${verified && !marcado && it.gas ? "dashed" : "solid"} ${ring}`, background: bg, padding: 0, cursor: verified ? "default" : "pointer", zIndex: cerca ? 30 : (marcado || (verified && it.gas) ? 20 : 10), transform: `scale(${cerca ? 1.45 : 1})`, boxShadow: "0 3px 8px rgba(0,0,0,0.22), inset 0 1px 0 rgba(255,255,255,0.7)", transition: "transform 0.12s ease, background 0.15s ease", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontSize: 38, lineHeight: 1, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.35))" }}>{it.e}</span>
        {badge && <span style={{ position: "absolute", top: -7, right: -5, fontSize: 11, fontWeight: 900, color: "#fff", background: badge === "✓" ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 19, height: 19, display: "flex", alignItems: "center", justifyContent: "center" }}>{badge}</span>}
        {rotulo && <span style={{ position: "absolute", ...(abajoNoCabe ? { bottom: "100%", marginBottom: 2 } : { top: "100%", marginTop: 2 }), left: "50%", transform: "translateX(-50%)", width: 96, boxSizing: "border-box", textAlign: "center", lineHeight: 1.15, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#3a2608", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 9, padding: "1px 4px" }}>{rotulo}</span>}
      </button>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Encuentra las cuatro cosas que calientan el planeta.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 0, width: "100%" }}>
        <div ref={boxRef} onPointerMove={move} onPointerDown={move}
          style={{ position: "relative", width: J10_ESC_W, height: J10_ESC_H, flexShrink: 0, borderRadius: 16, border: "3px solid #f2c260", background: b.esc.fondo, overflow: "hidden", touchAction: "none", cursor: verified ? "default" : "crosshair", boxShadow: "0 12px 28px rgba(0,0,0,0.42)" }}>
          {b.items.map((it) => elemento(it))}
          {/* La lupa: aro que sigue al dedo. `pointerEvents: none` para que el toque
              llegue al elemento que hay debajo y no al aro. */}
          {!verified && (
            <div style={{ position: "absolute", left: lupa.x, top: lupa.y, width: J10_LUPA_R * 2, height: J10_LUPA_R * 2, marginLeft: -J10_LUPA_R, marginTop: -J10_LUPA_R, borderRadius: "50%", border: "4px solid rgba(242,194,96,0.95)", background: "radial-gradient(circle, rgba(255,255,255,0.22), rgba(255,255,255,0.04) 70%)", boxShadow: "0 0 0 2px rgba(0,0,0,0.25), 0 6px 16px rgba(0,0,0,0.35)", pointerEvents: "none", zIndex: 25 }} />
          )}
        </div>
        {/* Cuatro puntos = las cuatro que pide el enunciado. Sin rótulo: el estándar no
            admite texto visible inventado. */}
        <div style={{ display: "flex", gap: 7 }}>
          {Array.from({ length: META }).map((_, i) => (
            <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: i < marks.length ? "#4fd8ff" : "rgba(255,255,255,0.22)", boxShadow: i < marks.length ? "0 0 8px #4fd8ff" : "none" }} />
          ))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Estira el gráfico" — ARRASTRAR el borde de un gráfico (verbo nuevo).
// Dos tipos de gráfico con el MISMO gesto, para que la ronda no se repita al recargar
// (el pastel de la deuda es un único ejercicio; con las barras de bloques son 5):
//   · PASTEL — la deuda del Ecuador con los organismos (p. 114).
//   · BARRAS — cuántos países integran cada bloque regional (p. 116).
//
// ⚠ INCONSISTENCIA DEL LIBRO (avisada a la autora): la p. 114 dice que la deuda total
// es de 48 129 millones y que los 8 100 del FMI "equivalen al 33,3 %", pero 8 100 de
// 48 129 es el 17 %. El 33,3 % solo cuadra sobre la deuda con ORGANISMOS
// MULTILATERALES, así que el gráfico se rotula así y usa únicamente porcentajes: no se
// mezclan los millones para no enseñar una cuenta que no cierra.
//
// ⚠ Los números objetivo se muestran DESORDENADOS arriba: el ejercicio es decidir cuál
// va en cada categoría, no recordar la cifra exacta de memoria (11 años).
// ══════════════════════════════════════════════════════════════════
const J10_DEUDA = {
  titulo: "La deuda del Ecuador con los organismos",
  partes: [
    { id: "fmi", n: "FMI", v: 33, col: "#e4881a" },
    { id: "bid", n: "BID y CAF", v: 49, col: "#3f8ee0" },
    { id: "otros", n: "Los demás", v: 18, col: "#9b6fe0" },
  ],
};
const J10_BLOQUES = [
  { id: "aladi", n: "ALADI", v: 13, col: "#e4881a" },
  { id: "sela", n: "SELA", v: 26, col: "#9b6fe0" },
  { id: "can", n: "CAN", v: 5, col: "#2ecc8f" },
  { id: "celac", n: "CELAC", v: 33, col: "#3f8ee0" },
];
const J10_BAR_MAX = 40, J10_BAR_W = 292;
const J10_GRAFICOS = [
  { id: "deuda", tipo: "pastel" },
  { id: "bloq1", tipo: "barras", ids: ["aladi", "sela", "can"] },
  { id: "bloq2", tipo: "barras", ids: ["aladi", "sela", "celac"] },
  { id: "bloq3", tipo: "barras", ids: ["aladi", "can", "celac"] },
  { id: "bloq4", tipo: "barras", ids: ["sela", "can", "celac"] },
];

const J10_S21R3_KEY = "edinun_j10_s21r3_v1";
function j10S21R3Build() {
  const i = j10PickIdx(J10_GRAFICOS, 1, J10_S21R3_KEY)[0];
  j10Commit(J10_S21R3_KEY, [i], 4);
  const g = J10_GRAFICOS[i];
  if (g.tipo === "pastel") {
    return { tipo: "pastel", titulo: J10_DEUDA.titulo, partes: J10_DEUDA.partes, ini: [20, 45, 35], tol: 3, uni: "%",
      enunciado: "Reparte la deuda del Ecuador entre quienes le prestaron." };
  }
  const partes = g.ids.map((id) => J10_BLOQUES.find((x) => x.id === id));
  return { tipo: "barras", titulo: "Países que integran cada grupo", partes, ini: partes.map(() => 20), tol: 1, uni: "",
    enunciado: "Completa cada barra con los países que tiene ese grupo." };
}

// Sector de pastel entre dos ángulos (0° = arriba, sentido horario).
function j10Sector(cx, cy, r, a0, a1) {
  const p = (a) => { const t = (a - 90) * Math.PI / 180; return [cx + r * Math.cos(t), cy + r * Math.sin(t)]; };
  const s = p(a0), e = p(a1), grande = (a1 - a0) > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${s[0]} ${s[1]} A ${r} ${r} 0 ${grande} 1 ${e[0]} ${e[1]} Z`;
}

function R3Grafico({ onSolve, verifyRef, setBubble }) {
  const [b] = useStateG(() => j10S21R3Build());
  const [vals, setVals] = useStateG(() => b.ini);
  const [verified, setVerified] = useStateG(false);
  const [refs] = useStateG(() => j10Shuffle(b.partes.map((p) => p.v)));
  const svgRef = useRefG(null);
  const trackRef = useRefG(null);
  const dragRef = useRefG(null);
  const CX = 116, CY = 116, R = 96;

  // El bocadillo dice el CÓMO y tiene que nombrar lo que el niño VE: bolitas blancas, no
  // "puntos del gráfico". Cambia según el gráfico porque el gesto es distinto en cada uno.
  useEffectG(() => {
    if (!setBubble) return;
    setBubble(b.tipo === "pastel"
      ? (<>Arrastra las bolitas<br />hasta que cada parte<br />tenga su número.</>)
      : (<>Arrastra la bolita<br />hasta que cada barra<br />tenga su número.</>));
  }, []);

  // ── PASTEL: dos manijas sobre el borde; la 3ª porción es lo que queda ──
  function pctDePuntero(e) {
    const el = svgRef.current; if (!el) return null;
    const r = el.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let a = Math.atan2(e.clientX - cx, -(e.clientY - cy)) * 180 / Math.PI;
    if (a < 0) a += 360;
    return a / 3.6;
  }
  function moverPastel(k, pct) {
    const c1 = vals[0], c2 = vals[0] + vals[1];
    if (k === 0) { const v = Math.round(Math.min(Math.max(pct, 5), c2 - 5)); setVals([v, c2 - v, 100 - c2]); }
    else { const v = Math.round(Math.min(Math.max(pct, c1 + 5), 95)); setVals([c1, v - c1, 100 - v]); }
  }
  // ── BARRAS: la manija va en la punta; el valor se redondea a países enteros ──
  function moverBarra(k, e) {
    const el = trackRef.current; if (!el) return;
    const r = el.getBoundingClientRect(), s = (r.width / J10_BAR_W) || 1;
    const v = Math.round(Math.min(Math.max((e.clientX - r.left) / s, 0), J10_BAR_W) / J10_BAR_W * J10_BAR_MAX);
    setVals((o) => { const c = o.slice(); c[k] = Math.max(1, v); return c; });
  }
  function onDown(e, k) {
    if (verified) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    dragRef.current = k;
    if (b.tipo === "barras") moverBarra(k, e);
  }
  function onMove(e) {
    if (dragRef.current === null || dragRef.current === undefined || verified) return;
    if (b.tipo === "pastel") { const p = pctDePuntero(e); if (p !== null) moverPastel(dragRef.current, p); }
    else moverBarra(dragRef.current, e);
  }
  function onUp() { dragRef.current = null; }

  function verificar() {
    if (verified) return;
    setVerified(true);
    const aciertos = b.partes.filter((p, i) => Math.abs(vals[i] - p.v) <= b.tol).length;
    onSolve(aciertos === b.partes.length, {
      emoji: "📊", a: b.titulo,
      userAnswer: b.partes.map((p, i) => `${p.n} ${vals[i]}${b.uni}`).join(" · "),
      correctAnswer: b.partes.map((p) => `${p.n} ${p.v}${b.uni}`).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  const acum = [0, vals[0], vals[0] + vals[1], 100];
  function manijaPastel(k) {
    const a = acum[k + 1] * 3.6, t = (a - 90) * Math.PI / 180;
    const x = CX + R * Math.cos(t), y = CY + R * Math.sin(t);
    return (
      <g key={k} onPointerDown={(e) => onDown(e, k)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} style={{ cursor: verified ? "default" : "grab", touchAction: "none" }}>
        <circle cx={x} cy={y} r={13} fill="rgba(0,0,0,0.001)" />
        <circle cx={x} cy={y} r={9} fill="#fff8e6" stroke="#e0a72c" strokeWidth={3} />
      </g>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>{b.enunciado}</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0, width: "100%" }}>
        <div style={{ width: 452, boxSizing: "border-box", background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(240,235,225,0.92))", border: "3px solid #f2c260", borderRadius: 18, padding: "10px 14px 13px", boxShadow: "0 12px 28px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5, color: "#3a2608", textAlign: "center", borderBottom: "2px solid rgba(224,167,44,0.55)", paddingBottom: 6 }}>{b.titulo}</div>
          {/* Los tres números que hay que repartir, desordenados. ⚠ Van con rótulo: sin él
              la autora preguntó "¿qué significan los valores que aparecen? No entiendo"
              (2026-09-02) — se leían como adorno. El texto es el del boceto que aprobó. */}
          <div style={{ textAlign: "center", margin: "8px 0 3px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12, color: "#7a5c1e" }}>
            {b.tipo === "pastel" ? "Una de estas va en cada parte:" : "Una de estas va en cada barra:"}
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 7, margin: "0 0 6px" }}>
            {refs.map((v, i) => (
              <span key={i} style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 13, color: "#5a3d0a", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 999, padding: "2px 11px" }}>{v}{b.uni}</span>
            ))}
          </div>

          {b.tipo === "pastel" ? (
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 12 }}>
              <svg ref={svgRef} width={232} height={232} viewBox="0 0 232 232" style={{ flexShrink: 0, touchAction: "none" }}>
                {b.partes.map((p, i) => (
                  <path key={p.id} d={j10Sector(CX, CY, R, acum[i] * 3.6, acum[i + 1] * 3.6)} fill={p.col} stroke="#fff8e6" strokeWidth={2.5} opacity={verified && Math.abs(vals[i] - p.v) > b.tol ? 0.45 : 1} />
                ))}
                {!verified && [0, 1].map((k) => manijaPastel(k))}
              </svg>
              <div style={{ display: "flex", flexDirection: "column", gap: 7, minWidth: 0 }}>
                {b.partes.map((p, i) => {
                  const ok = verified && Math.abs(vals[i] - p.v) <= b.tol;
                  return (
                    <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <span style={{ flexShrink: 0, width: 13, height: 13, borderRadius: 4, background: p.col, border: "1.5px solid rgba(0,0,0,0.2)" }} />
                      <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#3a2608", lineHeight: 1.1 }}>{p.n}</span>
                      <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 13, color: verified ? (ok ? "#1f8a54" : "#c0392b") : "#3a2608" }}>{vals[i]}%</span>
                      {verified && !ok && <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 11, color: "#1f8a54" }}>→{p.v}%</span>}
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 13, padding: "4px 0 2px" }}>
              {b.partes.map((p, i) => {
                const ok = verified && Math.abs(vals[i] - p.v) <= b.tol;
                const w = (vals[i] / J10_BAR_MAX) * J10_BAR_W;
                return (
                  <div key={p.id} style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ flexShrink: 0, width: 58, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#3a2608", textAlign: "right" }}>{p.n}</span>
                    <div ref={i === 0 ? trackRef : null} style={{ position: "relative", width: J10_BAR_W, height: 26, flexShrink: 0, borderRadius: 8, background: "rgba(58,38,8,0.09)", border: "1.5px solid rgba(224,167,44,0.5)" }}>
                      {[10, 20, 30].map((t) => (
                        <div key={t} style={{ position: "absolute", top: 3, bottom: 3, left: (t / J10_BAR_MAX) * J10_BAR_W, width: 1, background: "rgba(58,38,8,0.18)" }} />
                      ))}
                      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: w, borderRadius: 8, background: p.col, opacity: verified && !ok ? 0.45 : 1, transition: "background 0.15s ease" }} />
                      {verified && !ok && <div style={{ position: "absolute", top: -3, bottom: -3, left: (p.v / J10_BAR_MAX) * J10_BAR_W - 1.5, width: 3, borderRadius: 2, background: "#1f8a54", boxShadow: "0 0 8px rgba(31,138,84,0.8)" }} />}
                      {!verified && (
                        <div onPointerDown={(e) => onDown(e, i)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
                          style={{ position: "absolute", top: "50%", left: w, marginLeft: -13, marginTop: -13, width: 26, height: 26, borderRadius: "50%", background: "#fff8e6", border: "3px solid #e0a72c", boxShadow: "0 2px 6px rgba(0,0,0,0.3)", cursor: "grab", touchAction: "none" }} />
                      )}
                    </div>
                    <span style={{ flexShrink: 0, width: 42, fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 13, color: verified ? (ok ? "#1f8a54" : "#c0392b") : "#3a2608" }}>{vals[i]}{verified && !ok ? `→${p.v}` : ""}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ TEMA 3 · "El clima de nuestro planeta" (es el TEMA 4 del libro, pp. 48-51  ║
// ║ + cuaderno; D.C.D. CS.4.2.3). Edad objetivo: 12 años (la fija la autora).  ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos NUEVOS — ninguno repite los SEIS de los temas 1 y 2     ║
// ║ (arrastrar-al-cajón · tocar-1-de-lista · elegir-entre-dos · ordenar-       ║
// ║ arrastrando · buscar-con-lupa · arrastrar-el-borde-del-gráfico):           ║
// ║   R1 "El noticiero"       — LANZAR la tarjeta a un lado (clima / tiempo)   ║
// ║   R2 "La ruleta de los climas" — GIRAR un aro hasta la respuesta           ║
// ║   R3 "El lugar misterioso"— DESTAPAR pistas y deducir                      ║
// ║                                                                            ║
// ║ ⭐ 4 + 3 + 3 = **10 máximo** (el Tema 1 da 10 y el Tema 2, 11: cada tema es ║
// ║ su propia partida).                                                        ║
// ║                                                                            ║
// ║ ⚠ REPARTO DE CONTENIDO CON EL TEMA 2. El Tema 2 ya juega el cambio         ║
// ║ climático (su R2 busca las causas que calientan el planeta y su línea del  ║
// ║ tiempo incluye el Acuerdo de París). Para que los dos temas no se sientan  ║
// ║ el mismo, este se queda con el clima COMO SISTEMA —qué es, en qué se       ║
// ║ diferencia del tiempo atmosférico, sus tipos y dónde se dan— y NO vuelve   ║
// ║ sobre los gases de efecto invernadero.                                     ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ══════════════════════════════════════════════════════════════════
// R1 · "El noticiero" — LANZAR la tarjeta al riel (verbo nuevo).
// 4 noticias; cada una se arrastra hasta CLIMA o TIEMPO ATMOSFÉRICO y ¡VERIFICAR!
// valida las 4 de una vez (una ronda = UNA jugada).
//
// ⚠ CRITERIO (literal del libro, p. 48): el clima son "las condiciones promedio […]
// durante un periodo prolongado de tiempo […] al menos treinta años" y el tiempo
// atmosférico es "el estado de la atmósfera en un momento y lugar específicos", que
// "puede cambiar rápidamente, incluso en cuestión de horas". Las 12 noticias del banco
// NO están copiadas del libro —el libro solo da un ejemplo— pero cada una aplica ese
// criterio con una marca temporal explícita ("desde hace décadas", "año tras año",
// "todos los años" ⇒ clima · "mañana", "hoy", "esta noche", "ayer" ⇒ tiempo). Es el
// mismo precedente que los ejercicios de cálculo de juego-13 T2R2: el molde es del
// libro, los enunciados se construyen con él.
//
// ⚠ Los EMOJI están repartidos a propósito entre los dos grupos (los dos usan
// símbolos del tiempo). Si el clima llevara paisajes y el tiempo, nubes y lluvia, el
// emoji resolvería la ronda sin leer la noticia.
// ══════════════════════════════════════════════════════════════════
const J10_CL_LADOS = [
  { id: "clima", n: "CLIMA", corto: "CLIMA", col: "#9b6fe0" },
  { id: "tiempo", n: "TIEMPO ATMOSFÉRICO", corto: "TIEMPO", col: "#3f8ee0" },
];
function j10Lado(id) { return J10_CL_LADOS.find((l) => l.id === id) || J10_CL_LADOS[0]; }

const J10_CL_NOTICIAS = [
  // ── CLIMA (6): escala temporal larga, promedio de una región ──
  { e: "🌧️", t: "En la Amazonía llueve casi todo el año, desde hace décadas.", c: "clima" },
  { e: "☀️", t: "En el Sahara las lluvias son escasas año tras año.", c: "clima" },
  { e: "❄️", t: "En la Antártida hace mucho frío durante todo el año.", c: "clima" },
  { e: "🌨️", t: "En Siberia los inviernos son muy fríos todos los años.", c: "clima" },
  { e: "🍂", t: "En Japón los veranos son cálidos y los inviernos, fríos, cada año.", c: "clima" },
  { e: "🏔️", t: "En los Andes el clima cambia con la altitud desde siempre.", c: "clima" },
  // ── TIEMPO ATMOSFÉRICO (6): un momento y un lugar concretos ──
  { e: "🌂", t: "Mañana lloverá toda la tarde en tu ciudad.", c: "tiempo" },
  { e: "🌡️", t: "Hoy hace mucho calor desde el mediodía.", c: "tiempo" },
  { e: "🌫️", t: "Esta noche habrá neblina en la carretera.", c: "tiempo" },
  { e: "💨", t: "En este momento sopla un viento fuerte en la playa.", c: "tiempo" },
  { e: "🧊", t: "Ayer cayó granizo durante media hora.", c: "tiempo" },
  { e: "☁️", t: "El sábado por la mañana estará nublado.", c: "tiempo" },
];

const J10_CL_R1_KEY = "edinun_j10_cl_r1_v1";
function j10ClR1Build() {
  // 4 de 12, cap 6 (subconjunto ⇒ cap < 12−4, si no el banco se parte en grupos fijos).
  // Se exige que las 4 NO sean todas del mismo lado: si lo fueran, se resolvería por
  // descarte (misma regla que las 4 fichas de la R1 del Tema 1).
  let idxs = j10PickIdx(J10_CL_NOTICIAS, 4, J10_CL_R1_KEY);
  for (let t = 0; t < 6 && new Set(idxs.map((i) => J10_CL_NOTICIAS[i].c)).size < 2; t++) {
    idxs = j10PickIdx(J10_CL_NOTICIAS, 4, J10_CL_R1_KEY);
  }
  j10Commit(J10_CL_R1_KEY, idxs, 6);
  return { items: idxs.map((i, n) => ({ ...J10_CL_NOTICIAS[i], id: n })) };
}

function R1Noticias({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10ClR1Build());
  const [placed, setPlaced] = useStateG({});     // id -> "clima" | "tiempo"
  const [verified, setVerified] = useStateG(false);
  const [drag, setDrag] = useStateG(null);
  const rootRef = useRefG(null);
  const rielRefs = useRefG({});
  const dragInfo = useRefG(null);
  const mazo = b.items.filter((it) => !placed[it.id]);
  const top = mazo.length ? mazo[0] : null;
  const allPlaced = mazo.length === 0;

  function poner(id, lado) { setPlaced((s) => { const n = Object.assign({}, s); if (lado) n[id] = lado; else delete n[id]; return n; }); }

  // Se acepta soltar DENTRO del riel (con margen) o, si el gesto se quedó corto de
  // altura, por el simple hecho de haber lanzado la tarjeta más de 70 px a un lado: a
  // los 12 años el gesto natural es un manotazo horizontal, no puntería.
  function hitRiel(x, y) {
    for (const l of J10_CL_LADOS) {
      const el = rielRefs.current[l.id]; if (!el) continue;
      const rc = el.getBoundingClientRect(), pad = 16;
      if (x >= rc.left - pad && x <= rc.right + pad && y >= rc.top - pad && y <= rc.bottom + pad) return l.id;
    }
    return null;
  }
  function onDown(e, id) {
    if (verified) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    const S = rootRef.current ? (rootRef.current.getBoundingClientRect().width / 470) || 1 : 1;
    dragInfo.current = { id, x0: e.clientX, y0: e.clientY, scale: S };
    setDrag({ id, dx: 0, dy: 0, moved: false, over: null });
  }
  function onMove(e) {
    const di = dragInfo.current; if (!di) return;
    const sdx = e.clientX - di.x0, sdy = e.clientY - di.y0, moved = Math.hypot(sdx, sdy) > 6;
    setDrag({ id: di.id, dx: sdx / di.scale, dy: sdy / di.scale, moved, over: moved ? destino(e.clientX, e.clientY, sdx) : null });
  }
  function destino(x, y, sdx) {
    const h = hitRiel(x, y);
    if (h) return h;
    if (Math.abs(sdx) > 70) return sdx < 0 ? J10_CL_LADOS[0].id : J10_CL_LADOS[1].id;
    return null;
  }
  function onUp(e) {
    const di = dragInfo.current; if (!di) return;
    const sdx = e.clientX - di.x0, moved = Math.hypot(sdx, e.clientY - di.y0) > 6, id = di.id;
    dragInfo.current = null; setDrag(null);
    if (verified || !moved) return;
    const d = destino(e.clientX, e.clientY, sdx);
    if (d) poner(id, d);                       // soltar en el medio = la tarjeta vuelve al mazo
  }
  function endDrag() { dragInfo.current = null; setDrag(null); }
  // Respaldo tap (como la R1 del Tema 1): tocar el riel manda ahí la tarjeta de arriba.
  function tapRiel(lado) { if (verified || !top) return; poner(top.id, lado); }
  // Se puede sacar una tarjeta ya lanzada mientras no se haya verificado.
  function tapMini(id) { if (verified) return; poner(id, null); }

  function verificar() {
    if (verified || !allPlaced) return;
    setVerified(true);
    const aciertos = b.items.filter((it) => placed[it.id] === it.c).length;
    onSolve(aciertos === b.items.length, {
      emoji: "📰", a: "¿Cada noticia habla del clima o del tiempo atmosférico?",
      userAnswer: b.items.map((it) => `${it.t} = ${j10Lado(placed[it.id]).corto}`).join(" · "),
      correctAnswer: b.items.map((it) => `${it.t} = ${j10Lado(it.c).corto}`).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  // Miniatura dentro del riel. El ✓/✗ y la pastilla del lado correcto van POSICIONADOS
  // sobre la franja de 13 px que el `paddingBottom` reserva SIEMPRE (también antes de
  // verificar), así el alto de la miniatura no cambia al revelar: nada salta. Es el
  // mismo remedio que la R1 del Tema 1.
  function mini(it) {
    const ok = verified && placed[it.id] === it.c;
    const border = verified ? (ok ? "#2ecc8f" : "#ff6b6b") : "#d9c48a";
    return (
      <button key={it.id} onClick={() => tapMini(it.id)} disabled={verified}
        style={{ position: "relative", width: "100%", minHeight: 44, boxSizing: "border-box", borderRadius: 9, border: `2px solid ${border}`, background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", display: "flex", alignItems: "center", gap: 5, padding: "3px 5px 13px", textAlign: "left", cursor: verified ? "default" : "pointer", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.7), 0 2px 6px rgba(0,0,0,0.22)" }}>
        <span style={{ flexShrink: 0, fontSize: 14, lineHeight: 1 }}>{it.e}</span>
        <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-ui)", fontSize: 9.5, lineHeight: 1.15, overflowWrap: "anywhere" }}>{it.t}</span>
        {verified && (
          <span style={{ position: "absolute", left: 3, right: 3, bottom: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 4 }}>
            <span style={{ flexShrink: 0, fontSize: 8.5, fontWeight: 900, color: "#fff", background: ok ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 13, height: 13, display: "flex", alignItems: "center", justifyContent: "center" }}>{ok ? "✓" : "✗"}</span>
            {!ok && <span style={{ whiteSpace: "nowrap", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 999, padding: "0 5px", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 7.5, color: "#5a3d0a" }}>{j10Lado(it.c).corto}</span>}
          </span>
        )}
      </button>
    );
  }

  // ⚠ Los dos rieles van SIEMPRE a su alto máximo (236 px = cabecera + las 4 tarjetas).
  // Si crecieran al recibir tarjetas empujarían el mazo hacia abajo en cada lanzamiento;
  // con el alto fijo no se mueve nada en toda la ronda. Es la versión "cajón grande desde
  // el principio" de lo que la autora pidió en la R1 del Tema 1.
  function riel(l) {
    const dentro = b.items.filter((it) => placed[it.id] === l.id);
    const over = drag && drag.over === l.id && !verified;
    return (
      <div key={l.id} ref={(el) => { rielRefs.current[l.id] = el; }} onClick={() => tapRiel(l.id)}
        style={{ flex: "1 1 0", minWidth: 0, height: 236, boxSizing: "border-box", borderRadius: 14, border: `3px ${over ? "solid" : "dashed"} ${l.col}`, background: over ? "rgba(255,255,255,0.2)" : "rgba(0,0,0,0.26)", display: "flex", flexDirection: "column", alignItems: "stretch", gap: 5, padding: "6px 6px 7px", cursor: (top && !verified) ? "pointer" : "default", boxShadow: over ? `0 0 22px ${l.col}` : "none", transform: over ? "scale(1.02)" : "none", transition: "all 0.14s ease" }}>
        <div style={{ pointerEvents: "none", textAlign: "center", flexShrink: 0 }}>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#fff", letterSpacing: "0.03em" }}>{l.n}</span>
          <div style={{ height: 4, borderRadius: 999, background: l.col, marginTop: 3, boxShadow: `0 0 8px ${l.col}` }} />
        </div>
        {dentro.map((it) => mini(it))}
      </div>
    );
  }

  return (
    <div ref={rootRef} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Decide de qué habla cada noticia.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, minHeight: 0, width: "100%" }}>
        <div style={{ display: "flex", gap: 14, width: "100%", flexShrink: 0 }}>{J10_CL_LADOS.map((l) => riel(l))}</div>
        {/* Mazo de alto FIJO (104): al vaciarse no encoge, así los rieles no se mueven. */}
        <div style={{ position: "relative", width: 300, height: 104, flexShrink: 0 }}>
          {mazo.slice(0, 3).reverse().map((it, n, arr) => {
            const esTop = n === arr.length - 1, dragging = drag && drag.id === it.id;
            const off = (arr.length - 1 - n) * 4;
            return (
              <button key={it.id} onPointerDown={esTop ? ((e) => onDown(e, it.id)) : undefined} onPointerMove={esTop ? onMove : undefined} onPointerUp={esTop ? onUp : undefined} onPointerCancel={endDrag}
                onClick={(e) => e.stopPropagation()} disabled={!esTop || verified}
                style={{ position: "absolute", left: 0, right: 0, top: off, height: 96, boxSizing: "border-box", borderRadius: 15, border: `3px solid ${dragging ? "#4fd8ff" : "#f2c260"}`, background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", display: "flex", alignItems: "center", gap: 11, padding: "8px 14px", textAlign: "left", cursor: esTop && !verified ? "grab" : "default", touchAction: "none", zIndex: dragging ? 60 : (10 + n), opacity: esTop ? 1 : 0.55, transform: dragging ? `translate(${drag.dx}px, ${drag.dy}px) rotate(${Math.max(-14, Math.min(14, drag.dx * 0.07))}deg) scale(1.03)` : "none", boxShadow: dragging ? "0 0 20px rgba(79,216,255,0.65)" : "inset 0 1px 0 rgba(255,255,255,0.75), 0 6px 14px rgba(0,0,0,0.3)", transition: dragging ? "none" : "transform 0.14s ease" }}>
                <span style={{ flexShrink: 0, fontSize: 30, lineHeight: 1 }}>{it.e}</span>
                <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-ui)", fontSize: 13, lineHeight: 1.25 }}>{it.t}</span>
              </button>
            );
          })}
          {allPlaced && !verified && (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>Ya colocaste las cuatro. Toca ¡VERIFICAR!</div>
          )}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "La ruleta de los climas" — GIRAR el aro (verbo nuevo).
// Los 6 tipos de clima van en un aro que se arrastra en círculo; el niño lo gira hasta
// dejar bajo la FLECHA fija el clima que describe la tarjeta, y ¡VERIFICAR! valida.
// UNA jugada por ronda ⇒ vale +3 ⭐ de golpe, igual que la R2 del Tema 1.
//
// ⚠ Las 6 características son LITERALES de la tabla "Tipos de climas alrededor del
// mundo" (p. 49). Los nombres van en singular ("TROPICAL", "ALTA MONTAÑA") porque así
// los escribe el cuaderno en la actividad 3; la tabla los lista en plural.
//
// ⚠ Cada pastilla lleva una CONTRA-ROTACIÓN (`-(ang + i·60)`) para que su texto quede
// siempre horizontal: si girara con el aro, las de abajo se leerían de cabeza. La
// transición es la misma en el aro y en la pastilla, si no se desincronizan al encajar.
//
// ⚠ El aro NUNCA arranca con la respuesta bajo la flecha (se sortea otra posición): la
// ronda se ganaría sin jugar.
// ══════════════════════════════════════════════════════════════════
const J10_CL_CLIMAS = [
  { id: "tropical", n: "TROPICAL", e: "🌴", d: "Temperaturas cálidas durante todo el año y alta humedad, zonas de lluvias constantes y bosques tropicales. Se ubican en torno a la línea ecuatorial." },
  { id: "seco", n: "SECO", e: "🏜️", d: "Escasas precipitaciones, altas temperaturas diurnas y bajas en la noche." },
  { id: "templado", n: "TEMPLADO", e: "🍂", d: "Estaciones de veranos cálidos e inviernos fríos, precipitaciones promedio." },
  { id: "continental", n: "CONTINENTAL", e: "❄️", d: "Inviernos muy fríos con estaciones intermedias (otoño y primavera) muy cortas." },
  { id: "polar", n: "POLAR", e: "🧊", d: "Temperaturas muy frías durante todo el año. Se presentan en las zonas polares del planeta." },
  { id: "montana", n: "ALTA MONTAÑA", e: "🏔️", d: "Climas relacionados con la altitud, característicos de las cordilleras." },
];

const J10_CL_R2_KEY = "edinun_j10_cl_r2_v1";
function j10ClR2Build() {
  // 1 de 6 ⇒ cap alto (banco−1) = máxima variedad al recargar.
  const i = j10PickIdx(J10_CL_CLIMAS, 1, J10_CL_R2_KEY)[0];
  j10Commit(J10_CL_R2_KEY, [i], 5);
  const target = J10_CL_CLIMAS[i];
  const aro = j10Shuffle(J10_CL_CLIMAS);              // el orden del aro cambia cada ronda
  const ok = aro.findIndex((c) => c.id === target.id);
  let k = Math.floor(Math.random() * 6);
  while (k === ok) k = Math.floor(Math.random() * 6);
  return { target, aro, ok, ang0: -k * 60 };
}

function R2Ruleta({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10ClR2Build());
  const [ang, setAng] = useStateG(() => b.ang0);
  const [spin, setSpin] = useStateG(false);
  const [verified, setVerified] = useStateG(false);
  const dialRef = useRefG(null);
  const dragInfo = useRefG(null);
  const pastRefs = useRefG({});
  // Ranura bajo la flecha: la pastilla i se dibuja girada `i·60 + ang` desde arriba, y la
  // flecha está justo arriba ⇒ está seleccionada la que cumple `i·60 + ang ≡ 0`.
  const sel = ((-Math.round(ang / 60)) % 6 + 6) % 6;

  function angDe(e) {
    const r = dialRef.current.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  }
  function onDown(e) {
    if (verified) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    dragInfo.current = { last: angDe(e), moved: false };
    setSpin(true);
  }
  function onMove(e) {
    const di = dragInfo.current; if (!di) return;
    const a = angDe(e);
    // El ángulo de atan2 salta de +180 a −180: el delta se normaliza antes de acumular,
    // si no el aro pega un giro completo al cruzar esa línea.
    let d = a - di.last;
    if (d > 180) d -= 360; else if (d < -180) d += 360;
    di.last = a;
    if (Math.abs(d) > 0.4) di.moved = true;
    setAng((v) => v + d);
  }
  function onUp(e) {
    const di = dragInfo.current; if (!di) return;
    dragInfo.current = null; setSpin(false);
    // ⚠ El RESPALDO TAP se resuelve AQUÍ, no con un onClick en la pastilla. El aro captura
    // el puntero al empezar (`setPointerCapture`, necesario para que el arrastre no se
    // corte al salirse del círculo), y con el puntero capturado el `click` posterior se
    // dispara sobre el aro y NO sobre la pastilla: el toque se perdía y la ruleta se
    // quedaba siempre en su posición inicial —que a propósito nunca es la respuesta—, así
    // que la ronda era imposible de acertar sin arrastrar. Cazado por el e2e (partida
    // "perfecta" que daba 7 ⭐ en vez de 10).
    if (!di.moved) { const i = pastillaEn(e); if (i !== null) { irA(i); return; } }
    setAng((v) => Math.round(v / 60) * 60);          // encaja en la ranura más cercana
  }
  function pastillaEn(e) {
    if (!e || e.clientX === undefined) return null;
    for (let i = 0; i < 6; i++) {
      const el = pastRefs.current[i]; if (!el) continue;
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return i;
    }
    return null;
  }
  // Respaldo tap: tocar una pastilla GIRA el aro hasta ponerla bajo la flecha (por el
  // camino corto), en vez de seleccionarla en seco — así el gesto sigue siendo girar.
  function irA(i) {
    if (verified) return;
    setAng((v) => v + (((-i * 60 - v) % 360 + 540) % 360 - 180));
  }

  function verificar() {
    if (verified) return;
    setSpin(false); dragInfo.current = null;
    setVerified(true);
    const elegido = b.aro[sel];
    const acierto = elegido.id === b.target.id;
    onSolve(acierto, {
      emoji: "🌡️", a: "¿De qué tipo de clima habla la tarjeta?",
      userAnswer: elegido.n, correctAnswer: b.target.n,
    }, acierto ? 3 : 0);
  }
  verifyRef.current = verificar;

  const trans = spin ? "none" : "transform 0.28s cubic-bezier(0.22,1,0.36,1)";
  function pastilla(c, i) {
    const enFlecha = i === sel;
    const esOk = verified && c.id === b.target.id;
    const esFallo = verified && enFlecha && c.id !== b.target.id;
    let border = "#d9c48a", bg = "linear-gradient(180deg,#fffdf6,#f6ecd2)", col = "#3a2608";
    if (!verified && enFlecha) { border = "#4fd8ff"; bg = "linear-gradient(180deg,#eaf9ff,#cdeeff)"; }
    if (esOk) { border = "#2ecc8f"; bg = "linear-gradient(180deg,rgba(72,224,154,0.96),rgba(26,143,95,0.94))"; col = "#06381f"; }
    else if (esFallo) { border = "#ff6b6b"; bg = "linear-gradient(180deg,rgba(255,139,139,0.94),rgba(178,47,47,0.92))"; col = "#fff"; }
    // El brazo lleva la rotación del aro (`i·60 + ang`): es lo que hace que las seis
    // pastillas GIREN de verdad. La pastilla se contra-rota lo mismo para que su texto
    // quede siempre horizontal (si girara con el aro, las de abajo se leerían de cabeza),
    // y ambas transiciones son idénticas para que no se desincronicen al encajar. Los dos
    // `pointerEvents: none` dejan pasar el gesto al aro, que es quien arrastra y quien
    // resuelve el toque.
    return (
      <div key={c.id} style={{ position: "absolute", left: "50%", top: "50%", width: 0, height: 0, pointerEvents: "none", transform: `rotate(${i * 60 + ang}deg) translateY(-83px)`, transition: trans }}>
        <button ref={(el) => { pastRefs.current[i] = el; }} disabled={verified}
          style={{ position: "absolute", left: -42, top: -17, width: 84, height: 34, boxSizing: "border-box", pointerEvents: "none", borderRadius: 10, border: `2.5px solid ${border}`, background: bg, color: col, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, letterSpacing: "-0.01em", lineHeight: 1.05, padding: "2px 3px", cursor: verified ? "default" : "pointer", transform: `rotate(${-(i * 60) - ang}deg)`, transition: trans, boxShadow: enFlecha ? "0 0 16px rgba(79,216,255,0.6), inset 0 1px 0 rgba(255,255,255,0.7)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 3px 8px rgba(0,0,0,0.26)" }}>
          {c.n}
          {(esOk || esFallo) && (
            <span style={{ position: "absolute", top: -8, right: -7, fontSize: 10, fontWeight: 900, color: "#fff", background: esOk ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 18, height: 18, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.35)" }}>{esOk ? "✓" : "✗"}</span>
          )}
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Descubre de qué clima habla la tarjeta.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, minHeight: 0, width: "100%" }}>
        {/* Tarjeta con la característica (literal de la tabla de la p. 49). */}
        <div style={{ width: 446, boxSizing: "border-box", flexShrink: 0, borderRadius: 14, border: "3px solid #f2c260", background: "linear-gradient(180deg, rgba(255,255,255,0.96), rgba(240,235,225,0.92))", padding: "9px 13px", boxShadow: "0 10px 24px rgba(0,0,0,0.4)", fontFamily: "var(--ed-font-ui)", fontSize: 12.5, lineHeight: 1.3, color: "#3a2608", textAlign: "center" }}>
          {b.target.d}
        </div>
        {/* Flecha FIJA: marca la ranura que cuenta. */}
        <div style={{ flexShrink: 0, fontSize: 17, lineHeight: 1, color: "#fce9a8", textShadow: "0 0 10px rgba(252,233,168,0.9)" }}>▼</div>
        <div ref={dialRef} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
          style={{ position: "relative", width: 260, height: 260, flexShrink: 0, borderRadius: "50%", border: "3px solid rgba(242,194,96,0.75)", background: "radial-gradient(circle at 50% 42%, rgba(46,94,150,0.5), rgba(11,38,66,0.62))", boxShadow: "0 10px 26px rgba(0,0,0,0.4)", cursor: verified ? "default" : "grab", touchAction: "none" }}>
          {/* Buje decorativo: el planeta. No lleva el emoji del clima — delataría la
              respuesta antes de girar. */}
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 78, height: 78, marginLeft: -39, marginTop: -39, borderRadius: "50%", border: "2.5px solid rgba(242,194,96,0.55)", background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 36, lineHeight: 1, pointerEvents: "none" }}>🌍</div>
          {b.aro.map((c, i) => pastilla(c, i))}
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "El lugar misterioso" — DESTAPAR pistas y deducir (verbo nuevo).
// Tres sobres cerrados; el niño abre los que necesite y toca el lugar del que hablan.
// ¡VERIFICAR! valida (una ronda = UNA jugada) ⇒ +3 ⭐.
//
// ⚠ Se puede acertar con UNA sola pista: abrirlas todas no es obligatorio y no cuesta
// estrellas. Es lo que hace que la ronda sea investigar y no leer un enunciado largo.
//
// ⚠ CÓMO SE GARANTIZA QUE HAY UNA SOLA RESPUESTA:
//   1. las 4 opciones de la ronda tienen SIEMPRE climas distintos (el banco de lugares
//      tiene un lugar por clima), y
//   2. de las 3 pistas, al menos una está marcada `clave: true` — es decir, describe algo
//      que en la tabla del libro solo cumple ese clima.
//   Sin (2) podían salir tres pistas compartidas (p. ej. "tiene cuatro estaciones", que
//   vale para templado Y continental) y la ronda no tendría solución.
//
// ⚠ Los lugares salen del CUADERNO: la actividad 3 empareja clima tropical→Amazonía,
// alta montaña→cordillera de los Andes, seco→desierto del Sahara y polar→Antártida; la
// actividad 4 da Japón como ejemplo de templado y Siberia de continental.
// ══════════════════════════════════════════════════════════════════
const J10_CL_LUGARES = [
  { id: "amazonia", n: "Amazonía", e: "🌴", clima: "tropical" },
  { id: "andes", n: "Cordillera de los Andes", e: "🏔️", clima: "montana" },
  { id: "sahara", n: "Desierto del Sahara", e: "🏜️", clima: "seco" },
  { id: "antartida", n: "Antártida", e: "🧊", clima: "polar" },
  { id: "siberia", n: "Siberia", e: "🌲", clima: "continental" },
  { id: "japon", n: "Japón", e: "🗾", clima: "templado" },
];

// Pistas por clima — todas de la tabla de la p. 49, del mapa de zonas de la p. 49 o de
// las actividades 3 y 4 del cuaderno. `clave` = dato que solo cumple ESE clima.
const J10_CL_PISTAS = {
  tropical: [
    { t: "Se ubica en torno a la línea ecuatorial.", clave: true },
    { t: "Las lluvias son constantes y hay bosques tropicales.", clave: true },
    { t: "Las temperaturas son cálidas durante todo el año." },
    { t: "La humedad es alta." },
  ],
  seco: [
    { t: "Las precipitaciones son escasas.", clave: true },
    { t: "Las temperaturas son altas durante el día." },
    { t: "Por la noche las temperaturas bajan." },
  ],
  templado: [
    { t: "No tiene temperaturas extremas: los veranos y los inviernos son moderados.", clave: true },
    { t: "Los veranos son cálidos y los inviernos, fríos." },
    { t: "Las precipitaciones son promedio." },
    { t: "Tiene cuatro estaciones." },
  ],
  continental: [
    { t: "El otoño y la primavera son estaciones muy cortas.", clave: true },
    { t: "Los veranos son muy cálidos y los inviernos, muy fríos.", clave: true },
    { t: "Tiene cuatro estaciones." },
  ],
  polar: [
    { t: "Las temperaturas son muy frías durante todo el año.", clave: true },
    { t: "Se presenta en las zonas polares del planeta.", clave: true },
    { t: "Está en la zona fría, más allá del círculo polar." },
  ],
  montana: [
    { t: "Es característico de las cordilleras.", clave: true },
    { t: "Se relaciona con la altitud.", clave: true },
    { t: "La altitud es uno de los factores que hacen variar el clima." },
  ],
};

const J10_CL_R3_KEY = "edinun_j10_cl_r3_v1";
function j10ClR3Build() {
  const i = j10PickIdx(J10_CL_LUGARES, 1, J10_CL_R3_KEY)[0];
  j10Commit(J10_CL_R3_KEY, [i], 5);
  const target = J10_CL_LUGARES[i];
  const otros = j10Shuffle(J10_CL_LUGARES.filter((l) => l.id !== target.id)).slice(0, 3);
  const opciones = j10Shuffle([target].concat(otros));
  // 3 pistas: una `clave` obligatoria + 2 del resto (sin FIFO: el banco por clima tiene
  // 3 o 4 pistas y guardar recientes lo dejaría sin de dónde elegir).
  const banco = J10_CL_PISTAS[target.clima];
  const cl = j10Shuffle(banco.filter((p) => p.clave));
  const resto = j10Shuffle(cl.slice(1).concat(banco.filter((p) => !p.clave)));
  const pistas = j10Shuffle([cl[0]].concat(resto.slice(0, 2)));
  return { target, opciones, pistas };
}

function R3Misterio({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10ClR3Build());
  const [abiertas, setAbiertas] = useStateG({});   // n -> true
  const [sel, setSel] = useStateG(null);
  const [verified, setVerified] = useStateG(false);

  function abrir(n) { if (verified) return; setAbiertas((s) => Object.assign({}, s, { [n]: true })); }
  function elegir(id) { if (verified) return; setSel(id); }

  function verificar() {
    if (verified || sel === null) return;
    setVerified(true);
    const acierto = sel === b.target.id;
    const elegido = b.opciones.find((l) => l.id === sel) || b.target;
    onSolve(acierto, {
      emoji: "🔎", a: "¿De qué lugar hablan las pistas?",
      userAnswer: elegido.n, correctAnswer: b.target.n,
    }, acierto ? 3 : 0);
  }
  verifyRef.current = verificar;

  function sobre(p, n) {
    const open = !!abiertas[n];
    return (
      <button key={n} onClick={() => abrir(n)} disabled={open || verified}
        style={{ flex: "1 1 0", minWidth: 0, height: 146, boxSizing: "border-box", borderRadius: 14, border: `3px solid ${open ? "#d9c48a" : "#f2c260"}`, background: open ? "linear-gradient(180deg,#fffdf6,#f6ecd2)" : "linear-gradient(180deg, rgba(46,94,150,0.5), rgba(11,38,66,0.62))", color: open ? "#3a2608" : "#fce9a8", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: "8px 9px", cursor: (open || verified) ? "default" : "pointer", boxShadow: open ? "inset 0 1px 0 rgba(255,255,255,0.75), 0 4px 12px rgba(0,0,0,0.28)" : "0 4px 12px rgba(0,0,0,0.3)", transition: "all 0.16s ease" }}>
        {open ? (
          <span style={{ fontFamily: "var(--ed-font-ui)", fontSize: 11, lineHeight: 1.28, textAlign: "center", overflowWrap: "anywhere" }}>{p.t}</span>
        ) : (
          <>
            <span style={{ fontSize: 34, lineHeight: 1 }}>✉️</span>
            <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, letterSpacing: "0.04em" }}>PISTA {n + 1}</span>
          </>
        )}
      </button>
    );
  }

  function opcion(l) {
    const chosen = sel === l.id, esOk = verified && l.id === b.target.id;
    const esFallo = verified && chosen && l.id !== b.target.id;
    let border = "#d9c48a", bg = "linear-gradient(180deg,#fffdf6,#f6ecd2)", col = "#3a2608";
    if (!verified && chosen) { border = "#4fd8ff"; bg = "linear-gradient(180deg,#eaf9ff,#cdeeff)"; }
    if (esOk) { border = "#2ecc8f"; bg = "linear-gradient(180deg,rgba(72,224,154,0.96),rgba(26,143,95,0.94))"; col = "#06381f"; }
    else if (esFallo) { border = "#ff6b6b"; bg = "linear-gradient(180deg,rgba(255,139,139,0.94),rgba(178,47,47,0.92))"; col = "#fff"; }
    else if (verified) { bg = "linear-gradient(180deg,rgba(255,253,246,0.45),rgba(246,236,210,0.45))"; col = "rgba(58,38,8,0.4)"; }
    return (
      <button key={l.id} onClick={() => elegir(l.id)} disabled={verified}
        style={{ position: "relative", flex: "1 1 0", minWidth: 0, minHeight: 92, boxSizing: "border-box", borderRadius: 13, border: `2.5px solid ${border}`, background: bg, color: col, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, padding: "6px 5px 15px", cursor: verified ? "default" : "pointer", transform: (!verified && chosen) ? "translateY(-2px)" : "none", boxShadow: (!verified && chosen) ? "0 0 16px rgba(79,216,255,0.55), inset 0 1px 0 rgba(255,255,255,0.7)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 3px 9px rgba(0,0,0,0.24)", transition: "transform 0.12s ease" }}>
        <span style={{ fontSize: 24, lineHeight: 1 }}>{l.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, lineHeight: 1.1, textAlign: "center", overflowWrap: "anywhere" }}>{l.n}</span>
        {/* Al revelar, el lugar correcto muestra ADEMÁS su clima: es el dato que enseña la
            ronda, y la actividad 3 del cuaderno empareja justamente eso. Va sobre la
            franja de 15 px que el `paddingBottom` reserva siempre, así nada salta. */}
        {esOk && (
          <span style={{ position: "absolute", left: 3, right: 3, bottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: "linear-gradient(180deg,#ffe6a1,#f1c153)", border: "1.5px solid #e0a72c", borderRadius: 999, padding: "0 4px", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, color: "#5a3d0a" }}>
            clima {(J10_CL_CLIMAS.find((c) => c.id === l.clima) || J10_CL_CLIMAS[0]).n.toLowerCase()}
          </span>
        )}
        {(esOk || esFallo) && (
          <span style={{ position: "absolute", top: -9, right: -7, fontSize: 11, fontWeight: 900, color: "#fff", background: esOk ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 19, height: 19, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.35)" }}>{esOk ? "✓" : "✗"}</span>
        )}
      </button>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 58 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Descubre de qué lugar hablan las pistas.</span>
      </div>
      {/* Las pistas y los lugares son DOS pasos distintos (primero abrir, luego elegir):
          van separados 32 px, no 14, para que no se lean como una sola parrilla de
          tarjetas. Lo pidió la autora (2026-09-23) y la zona lo permite: el bloque
          quedaba con aire de sobra por debajo. */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 32, minHeight: 0, width: "100%" }}>
        <div style={{ display: "flex", gap: 13, width: "100%", flexShrink: 0 }}>{b.pistas.map((p, n) => sobre(p, n))}</div>
        <div style={{ display: "flex", gap: 10, width: "100%", flexShrink: 0 }}>{b.opciones.map((l) => opcion(l))}</div>
      </div>
    </div>
  );
}

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ TEMA 4 · "Vivir en equilibrio con la Naturaleza" — es el TEMA 6 del libro  ║
// ║ (dos páginas de desarrollo + cuaderno).                                    ║
// ║ Edad objetivo: 13 años (la fija la autora), la mayor del juego.            ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos NUEVOS — el juego queda con DOCE verbos distintos:      ║
// ║   R1 "El artículo mutilado" — ARMAR un texto con palabras sueltas          ║
// ║   R2 "Tres caminos"         — UNIR CON LÍNEAS (actividad 3 del cuaderno)   ║
// ║   R3 "La bodega"            — ATRAPAR a contrarreloj                       ║
// ║                                                                            ║
// ║ ⭐ 4 + 3 + 4 = **11 máximo**.                                               ║
// ║                                                                            ║
// ║ ⚠ REPARTO DE CONTENIDO: R1 se queda con el **artículo 66**, R2 con el      ║
// ║ **cuadro de las tres opciones de vida** (actividad 3) y R3 con las         ║
// ║ **prácticas concretas** que cuidan o dañan la Naturaleza.                  ║
// ║                                                                            ║
// ║ ⚠ Las actividades 2 (dibujo) y 4 (propuesta escrita) del cuaderno son de   ║
// ║ RESPUESTA ABIERTA → no se gamifican, igual que en juego-13 T3.             ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ══════════════════════════════════════════════════════════════════
// R1 · "El artículo mutilado" — ENSAMBLAR un texto (verbo nuevo).
// El artículo 66, numeral 27 sale con cuatro palabras arrancadas y hay que devolverlas
// arrastrándolas (respaldo: tocar la palabra y luego el espacio). ¡VERIFICAR! valida las
// cuatro de una vez — una ronda = UNA jugada.
//
// ⚠ El texto es LITERAL de la cita de la p. 78: "El derecho a vivir en un ambiente sano,
// ecológicamente equilibrado, libre de contaminación y en armonía con la naturaleza",
// con el "Se reconoce y garantiza a todas las personas" que lo encabeza en el libro.
//
// ⚠ VARIEDAD: el artículo es uno solo, así que lo que cambia en cada partida son los
// CUATRO espacios abiertos de los SEIS posibles (15 combinaciones). Sin esto la ronda
// sería idéntica en cada recarga.
//
// ⚠ Los señuelos NO son palabras inventadas: salen de los distractores de la actividad 1
// del cuaderno ("permite" en vez de "reconoce", la opción que habla de una posibilidad de
// escoger en vez de un derecho reconocido y garantizado) o son el cambio de UNA letra que
// vuelve falsa la frase ("económicamente" por "ecológicamente"). Va UN señuelo por espacio
// abierto (8 piezas para 4 espacios): así sobran piezas, la ronda no se resuelve por
// descarte y —a diferencia de la primera versión, con 3 señuelos— quien se equivoca en
// todo puede sacar 0, sin un acierto regalado por falta de piezas falsas.
// ══════════════════════════════════════════════════════════════════
const J10_EQ_ART = [
  { t: "Se " },
  { k: "reconoce", no: "permite" },
  { t: " y " },
  { k: "garantiza", no: "sugiere" },
  { t: " a todas las personas el derecho a vivir en un ambiente " },
  { k: "sano", no: "productivo" },
  { t: ", " },
  { k: "ecológicamente", no: "económicamente" },
  { t: " equilibrado, libre de " },
  { k: "contaminación", no: "impuestos" },
  { t: " y en " },
  { k: "armonía", no: "competencia" },
  { t: " con la naturaleza." },
];

const J10_EQ_R1_KEY = "edinun_j10_eq_r1_v1";
function j10EqR1Build() {
  const huecos = J10_EQ_ART.map((p, i) => (p.k ? i : -1)).filter((i) => i >= 0);
  // 4 de 6 ⇒ cap < pool−k = 2 ⇒ cap 1 (si fuera 2 el banco se partiría en grupos fijos).
  const idx = j10PickIdx(huecos, 4, J10_EQ_R1_KEY);
  j10Commit(J10_EQ_R1_KEY, idx.slice(0, 1), 1);
  const abiertos = idx.map((n) => huecos[n]).sort((a, b) => a - b);
  const buenas = abiertos.map((i) => ({ w: J10_EQ_ART[i].k, ok: true }));
  const falsas = abiertos.map((i) => ({ w: J10_EQ_ART[i].no, ok: false }));
  return { abiertos, piezas: j10Shuffle(buenas.concat(falsas)).map((p, n) => ({ id: "p" + n, w: p.w })) };
}

function EqR1Articulo({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10EqR1Build());
  const [puesto, setPuesto] = useStateG({});     // indice del hueco -> id de pieza
  const [sel, setSel] = useStateG(null);         // respaldo tap: pieza seleccionada
  const [verified, setVerified] = useStateG(false);
  const [drag, setDrag] = useStateG(null);
  const rootRef = useRefG(null);
  const huecoRefs = useRefG({});
  const dragInfo = useRefG(null);

  const usado = {};
  Object.keys(puesto).forEach((h) => { usado[puesto[h]] = true; });
  const libres = b.piezas.filter((p) => !usado[p.id]);
  const completo = b.abiertos.every((i) => puesto[i] !== undefined);
  function palabra(pid) { const p = b.piezas.find((x) => x.id === pid); return p ? p.w : ""; }

  function poner(pid, hueco) {
    setSel(null);
    setPuesto((s) => {
      const n = {};
      Object.keys(s).forEach((h) => { if (s[h] !== pid) n[h] = s[h]; });
      if (hueco !== null && hueco !== undefined) n[hueco] = pid;
      return n;
    });
  }
  function sacar(hueco) { if (verified) return; setPuesto((s) => { const n = Object.assign({}, s); delete n[hueco]; return n; }); }

  function hitHueco(x, y) {
    for (const i of b.abiertos) {
      const el = huecoRefs.current[i]; if (!el) continue;
      const rc = el.getBoundingClientRect(), pad = 14;
      if (x >= rc.left - pad && x <= rc.right + pad && y >= rc.top - pad && y <= rc.bottom + pad) return i;
    }
    return null;
  }
  function onDown(e, pid) {
    if (verified) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    const S = rootRef.current ? (rootRef.current.getBoundingClientRect().width / 470) || 1 : 1;
    dragInfo.current = { pid, x0: e.clientX, y0: e.clientY, scale: S };
    setDrag({ pid, dx: 0, dy: 0, moved: false, over: null });
  }
  function onMove(e) {
    const di = dragInfo.current; if (!di) return;
    const sdx = e.clientX - di.x0, sdy = e.clientY - di.y0, moved = Math.hypot(sdx, sdy) > 6;
    setDrag({ pid: di.pid, dx: sdx / di.scale, dy: sdy / di.scale, moved, over: moved ? hitHueco(e.clientX, e.clientY) : null });
  }
  function onUp(e) {
    const di = dragInfo.current; if (!di) return;
    const moved = Math.hypot(e.clientX - di.x0, e.clientY - di.y0) > 6, pid = di.pid;
    dragInfo.current = null; setDrag(null);
    if (verified) return;
    // Respaldo tap. Si la palabra ya estaba puesta, el toque la SACA y la deja elegida,
    // lista para el siguiente espacio; si estaba en la bandeja, solo la elige.
    if (!moved) {
      const estaba = Object.keys(puesto).find((h) => puesto[h] === pid);
      if (estaba !== undefined) { poner(pid, null); setSel(pid); return; }
      setSel((s) => (s === pid ? null : pid)); return;
    }
    // Soltar sobre un espacio la coloca ahí (venga de la bandeja o de otro espacio);
    // soltarla fuera la devuelve a la bandeja.
    poner(pid, hitHueco(e.clientX, e.clientY));
  }
  function endDrag() { dragInfo.current = null; setDrag(null); }
  function tapHueco(i) {
    if (verified) return;
    if (sel) { poner(sel, i); return; }
    if (puesto[i] !== undefined) sacar(i);
  }

  function verificar() {
    if (verified || !completo) return;
    setVerified(true);
    const aciertos = b.abiertos.filter((i) => palabra(puesto[i]) === J10_EQ_ART[i].k).length;
    onSolve(aciertos === b.abiertos.length, {
      emoji: "📜", a: "Artículo 66, numeral 27 de la Constitución",
      userAnswer: b.abiertos.map((i) => palabra(puesto[i])).join(" · "),
      correctAnswer: b.abiertos.map((i) => J10_EQ_ART[i].k).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  // Hueco dentro del texto. Antes de verificar NO hay juicio: la palabra puesta va en
  // crema. Al verificar, la correcta se escribe SIEMPRE debajo cuando el niño falló, para
  // que el revelado enseñe sin borrar lo que eligió.
  // ⚠ Cada espacio se dimensiona para la palabra MÁS LARGA que puede contener —la
  // correcta o su señuelo—, porque al verificar la correcta se escribe dentro del propio
  // espacio. Con un ancho fijo de 74, "contaminación" se salía del recuadro de "armonía".
  function anchoHueco(i) {
    const p = J10_EQ_ART[i];
    return Math.max(58, Math.ceil(Math.max(p.k.length, p.no.length) * 7.0));
  }
  function hueco(i) {
    const pid = puesto[i], w = pid !== undefined ? palabra(pid) : null;
    const ok = verified && w === J10_EQ_ART[i].k;
    const over = drag && drag.over === i && !verified;
    let border = "#b99a52", bg = "rgba(255,255,255,0.5)";
    if (w) { border = "#d9a441"; bg = "linear-gradient(180deg,#fffdf6,#f6ecd2)"; }
    if (over) { border = "#4fd8ff"; bg = "rgba(205,238,255,0.85)"; }
    if (verified) {
      if (ok) { border = "#2ecc8f"; bg = "linear-gradient(180deg,rgba(72,224,154,0.95),rgba(26,143,95,0.92))"; }
      else { border = "#ff6b6b"; bg = "linear-gradient(180deg,rgba(255,139,139,0.92),rgba(178,47,47,0.9))"; }
    }
    return (
      <span key={"h" + i} ref={(el) => { huecoRefs.current[i] = el; }} data-hueco="1" onClick={() => tapHueco(i)}
        style={{ position: "relative", display: "inline-block", verticalAlign: "baseline", minWidth: anchoHueco(i), margin: "0 2px", padding: "0 6px", borderRadius: 8, border: `2px ${w ? "solid" : "dashed"} ${border}`, background: bg, color: verified && !ok ? "#fff" : "#3a2608", fontFamily: "var(--ed-font-display)", fontWeight: 800, textAlign: "center", cursor: verified ? "default" : "pointer", boxShadow: over ? "0 0 14px rgba(79,216,255,0.6)" : "none", transition: "all 0.12s ease" }}>
        {/* ⚠ La palabra YA COLOCADA se puede volver a arrastrar (pedido de la autora el
            2026-11-17): se lleva a otro espacio o, soltándola fuera, vuelve a la bandeja.
            Tocarla sin moverla la saca y la deja elegida, lista para el siguiente espacio.
            Por eso lleva sus propios manejadores y corta el `click` del hueco, que si no
            la sacaría dos veces. */}
        {w ? (
          <span onPointerDown={verified ? undefined : ((e) => { e.stopPropagation(); onDown(e, pid); })}
            onPointerMove={verified ? undefined : onMove} onPointerUp={verified ? undefined : onUp} onPointerCancel={endDrag}
            onClick={(e) => e.stopPropagation()}
            style={{ position: "relative", display: "inline-block", touchAction: "none", cursor: verified ? "default" : "grab", zIndex: drag && drag.pid === pid ? 60 : 1, transform: drag && drag.pid === pid ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)` : "none", textShadow: drag && drag.pid === pid ? "0 2px 8px rgba(0,0,0,0.45)" : "none" }}>
            {w}
          </span>
        ) : " "}
      </span>
    );
  }

  return (
    <div ref={rootRef} style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 76 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Al artículo le faltan cuatro palabras.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 36, minHeight: 0, width: "100%" }}>
        <div style={{ width: 452, boxSizing: "border-box", background: "linear-gradient(180deg, rgba(255,253,246,0.97), rgba(240,232,214,0.94))", border: "3px solid #f2c260", borderRadius: 16, padding: "10px 16px 13px", boxShadow: "0 12px 28px rgba(0,0,0,0.4)", flexShrink: 0 }}>
          <div style={{ fontFamily: "var(--ed-font-ui)", fontSize: 9.5, letterSpacing: "0.07em", textTransform: "uppercase", color: "#7a5c1e", borderBottom: "2px solid rgba(224,167,44,0.55)", paddingBottom: 6, marginBottom: 9 }}>Constitución del Ecuador, 2008 · Art. 66, numeral 27</div>
          {/* ⚠ El artículo ocupa 3 o 4 renglones según qué palabras toquen, así que el
              reparto vertical varía un poco entre partidas. Se probó fijarle el alto al
              caso de 4 y es peor: con el artículo siempre alto, el bloque se come el aire
              y quedan 12 px arriba y abajo.
              ⚠ NADA de `display: flex` aquí: convierte cada trozo de texto en un ítem y
              se come los espacios entre palabras ("libre decontaminación"). */}
          <div style={{ fontFamily: "var(--ed-font-ui)", fontSize: 14.5, lineHeight: 1.85, color: "#3a2608" }}>
            {J10_EQ_ART.map((p, i) => {
              if (!p.k) return <span key={"t" + i}>{p.t}</span>;
              if (b.abiertos.indexOf(i) === -1) return <span key={"t" + i} style={{ fontWeight: 800 }}>{p.k}</span>;
              return hueco(i);
            })}
          </div>
        </div>
        {/* ⚠ Al verificar, las palabras correctas van en un CARTEL en el sitio que ocupaba
            la bandeja, no dentro de cada espacio: reservar una franja bajo cada hueco los
            convertía en cuadros altos y la autora los vio "muy grandes". Las piezas que
            sobran ya no sirven, así que el cartel las reemplaza y nada se mueve. */}
        {verified ? (
          <div style={{ width: 452, minHeight: 72, boxSizing: "border-box", borderRadius: 14, border: "2.5px solid #f2c260", background: "linear-gradient(180deg, rgba(0,0,0,0.42), rgba(0,0,0,0.3))", padding: "8px 12px 10px", display: "flex", flexDirection: "column", alignItems: "center", gap: 7, flexShrink: 0 }}>
            <span className="ed-label" style={{ color: "#fce9a8", fontSize: 10.5 }}>Iban así</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 7, justifyContent: "center" }}>
              {b.abiertos.map((i) => {
                const acerto = palabra(puesto[i]) === J10_EQ_ART[i].k;
                return (
                  <span key={"c" + i} style={{ display: "inline-flex", alignItems: "center", gap: 5, borderRadius: 999, border: "2px solid " + (acerto ? "#2ecc8f" : "#f2c260"), background: acerto ? "rgba(46,204,143,0.22)" : "linear-gradient(180deg,#ffe6a1,#f1c153)", color: acerto ? "#eafff5" : "#5a3d0a", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, padding: "2px 10px" }}>
                    {acerto && <span style={{ fontSize: 10, fontWeight: 900 }}>✓</span>}
                    {J10_EQ_ART[i].k}
                  </span>
                );
              })}
            </div>
          </div>
        ) : (
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center", width: 452, minHeight: 72, alignContent: "flex-start", flexShrink: 0 }}>
          {libres.map((p) => {
            const dragging = drag && drag.pid === p.id, elegida = sel === p.id;
            return (
              <button key={p.id} onPointerDown={(e) => onDown(e, p.id)} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={endDrag} disabled={verified}
                style={{ padding: "7px 13px", borderRadius: 11, border: `2.5px solid ${dragging || elegida ? "#4fd8ff" : "#d9c48a"}`, background: elegida ? "linear-gradient(180deg,#eaf9ff,#cdeeff)" : "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 14, cursor: verified ? "default" : "grab", touchAction: "none", zIndex: dragging ? 60 : 1, transform: dragging ? `translate(${drag.dx}px, ${drag.dy}px) scale(1.06)` : (elegida ? "translateY(-2px)" : "none"), boxShadow: dragging || elegida ? "0 0 18px rgba(79,216,255,0.6)" : "inset 0 1px 0 rgba(255,255,255,0.75), 0 4px 10px rgba(0,0,0,0.28)", transition: dragging ? "none" : "transform 0.12s ease" }}>
                {p.w}
              </button>
            );
          })}
          {libres.length === 0 && (
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12, color: "rgba(255,255,255,0.5)", alignSelf: "center" }}>Ya usaste todas. Toca ¡VERIFICAR!</div>
          )}
        </div>
        )}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// BANCO DE PRÁCTICAS — lo usa la cinta de la R3. Nació para "El terreno" (la R2 que la
// autora descartó por parecerse a arrastrar) y se conservó entero al cambiarla.
//
// ⚠ Las razones son textuales del tema; las prácticas son la APLICACIÓN concreta de esas
// frases, porque el libro describe prácticas, no objetos. Las malas son negaciones
// evidentes del derecho citado —"libre de contaminación", "en armonía con la naturaleza",
// "abonos NO químicos"—, nunca una práctica discutible (misma regla que dejó al ganado
// fuera de la R2 del Tema 2).
// ══════════════════════════════════════════════════════════════════
const J10_EQ_BUENAS = [
  { id: "huerto", e: "🌱", t: "Huerto de productos orgánicos", r: "La permacultura cultiva productos orgánicos." },
  { id: "abono", e: "🍂", t: "Abono hecho con restos de la cosecha", r: "Se crean abonos y fertilizantes no químicos." },
  { id: "sol", e: "☀️", t: "Energía del sol para la casa", r: "La energía se obtiene de fuentes naturales." },
  { id: "casa", e: "🏡", t: "Vivienda que aprovecha el entorno", r: "Se construyen viviendas que aprovechan el entorno." },
  { id: "semillas", e: "🌾", t: "Semillas guardadas de la última siembra", r: "Es una práctica ancestral de las poblaciones campesinas." },
  { id: "canasta", e: "🧺", t: "Canasta para intercambiar con los vecinos", r: "Los proyectos agroecológicos son economías solidarias." },
  { id: "macetas", e: "🪴", t: "Macetas con perejil, cilantro y romero", r: "Se siembra en el espacio al que puedas acceder." },
  { id: "saberes", e: "🤝", t: "Un sitio para intercambiar conocimientos", r: "Los proyectos ofrecen integración e intercambio de conocimientos." },
  { id: "lluvia", e: "💧", t: "Recoger el agua de lluvia para regar", r: "Se aprovechan las características naturales del espacio." },
];
const J10_EQ_MALAS = [
  { id: "quimico", e: "🧪", t: "Fertilizante químico para que crezca rápido", r: "En equilibrio los abonos y fertilizantes son no químicos." },
  { id: "quema", e: "🔥", t: "Quemar la basura en el terreno", r: "El derecho es a un ambiente libre de contaminación." },
  { id: "desechos", e: "🛢️", t: "Botar los desechos en la quebrada", r: "El derecho es a un ambiente libre de contaminación." },
  { id: "tala", e: "🪓", t: "Talar los árboles que dan sombra", r: "Vivir en equilibrio es estar en armonía con la naturaleza." },
  { id: "diesel", e: "🏭", t: "Un generador a diésel para la bomba", r: "La energía se obtiene de fuentes naturales." },
  { id: "plaga", e: "🧯", t: "Fumigar con plaguicida toda la huerta", r: "Los productos se cultivan de forma orgánica." },
];


// ══════════════════════════════════════════════════════════════════
// R2 · "Tres caminos" — UNIR CON LÍNEAS (verbo nuevo en juego-10).
// Las tres opciones de vida a la izquierda y tres características a la derecha; se toca
// una opción y luego su característica, y queda trazada una curva de color. ¡VERIFICAR!
// valida las tres de una vez ⇒ **+1 ⭐ por pareja, hasta 3**.
//
// ⚠ Es la **actividad 3 del cuaderno tal cual**, con el mismo gesto que pide el libro
// ("Relaciona, utilizando líneas..."). Las características son textuales, recortadas solo
// para que quepan en la tarjeta.
//
// ⚠ SUSTITUYE a "El terreno" (4 fichas a 4 espacios), que la autora descartó el
// 2026-11-17: *"esta mecánica también está parecida a la de arrastrar"*. Tenía razón —
// coger una ficha y soltarla en un cajón es lo que ya hace la R1 del Tema 1; lo único
// distinto era la barra de equilibrio, que es decorado, no otra acción. Las fichas de
// aquel terreno **no se perdieron**: son las que ahora pasan por la cinta de la R3.
//
// ⚠ VARIEDAD: cada opción tiene 4-6 características en el banco y se sortea una por
// partida, así que el tablero cambia aunque las tres opciones sean siempre las mismas
// (son las tres del libro).
//
// ⚠ Patrón calcado de `T2R3SalaDatos` de juego-13 (que a su vez viene de `PR3Empareja` de
// juego-6): anclas por `offsetLeft/Top` + curvas SVG en el hueco entre columnas, sin
// números de pareja. Las anclas se recalculan **al verificar**, porque ahí las tarjetas de
// la derecha crecen con el "va con …" y las líneas quedarían descolocadas.
// ══════════════════════════════════════════════════════════════════
const J10_EQ_PAIR_COLORS = [
  { border: "#e0a72c", dot: "#e0a72c" },
  { border: "#4f8fef", dot: "#4f8fef" },
  { border: "#9b7be8", dot: "#9b7be8" },
];

const J10_EQ_R2_KEY = "edinun_j10_eq_r2_v1";
function j10EqR2Build() {
  // Una característica por opción. Sin FIFO: el banco de cada opción tiene 4-6 y guardar
  // recientes lo dejaría sin de dónde elegir; se baraja en cada montaje (misma decisión
  // que las pistas de la R3 del Tema 3).
  const izq = J10_EQ_OPCIONES.map((o, n) => ({ id: n, t: o.n, e: o.e }));
  const textos = J10_EQ_OPCIONES.map((o) => j10Shuffle(o.rasgos)[0]);
  let der = j10Shuffle(textos.map((t, n) => ({ id: n, t })));
  let guard = 0;
  // Nunca sale ya resuelto: se ganaría sin jugar.
  while (der.every((d, n) => d.id === n) && guard++ < 20) der = j10Shuffle(der);
  return { izq, der };
}

function EqR2Caminos({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10EqR2Build());
  const [sel, setSel] = useStateG(null);        // opción elegida (columna izquierda)
  const [pairs, setPairs] = useStateG({});      // izqId -> derId
  const [verified, setVerified] = useStateG(false);
  const izqRefs = useRefG([]), derRefs = useRefG([]);
  const [anchors, setAnchors] = useStateG(null);
  const completas = b.izq.every((x) => pairs[x.id] !== undefined);

  useEffectG(() => {
    const iz = izqRefs.current.map((el) => (el ? { x: el.offsetLeft + el.offsetWidth, y: el.offsetTop + el.offsetHeight / 2 } : null));
    const de = derRefs.current.map((el) => (el ? { x: el.offsetLeft, y: el.offsetTop + el.offsetHeight / 2 } : null));
    setAnchors({ iz, de });
  }, [verified]);

  function tapIzq(i) { if (verified) return; setSel(i === sel ? null : i); }
  function tapDer(did) {
    if (verified) return;
    if (sel === null) {
      // Tocar una característica ya unida deshace esa línea (todo lo colocado se quita).
      const dueno = Object.keys(pairs).find((k) => pairs[k] === did);
      if (dueno !== undefined) setPairs((prev) => { const n = Object.assign({}, prev); delete n[dueno]; return n; });
      return;
    }
    setPairs((prev) => {                        // una característica, un solo dueño
      const next = {};
      Object.keys(prev).forEach((k) => { if (prev[k] !== did) next[k] = prev[k]; });
      next[sel] = did;
      return next;
    });
    setSel(null);
  }

  function verificar() {
    if (verified || !completas) return;
    setVerified(true);
    const aciertos = b.izq.filter((x) => pairs[x.id] === x.id).length;
    const nom = (did) => (b.der.find((d) => d.id === did) || {}).t || "?";
    onSolve(aciertos === b.izq.length, {
      emoji: "🧭", a: "Une cada opción de vida con lo que la define",
      userAnswer: b.izq.map((x) => `${x.t} → ${nom(pairs[x.id])}`).join(" · "),
      correctAnswer: b.izq.map((x) => `${x.t} → ${nom(x.id)}`).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  function curva(a, c) { const dx = (c.x - a.x) * 0.5; return `M ${a.x} ${a.y} C ${a.x + dx} ${a.y} ${c.x - dx} ${c.y} ${c.x} ${c.y}`; }
  const derPorId = (did) => b.der.findIndex((d) => d.id === did);

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 76 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Une cada opción de vida con lo que la define.</span>
      </div>
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", minHeight: 0, width: "100%" }}>
        <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 46, justifyContent: "center" }}>
          {anchors && (
            <svg style={{ position: "absolute", inset: 0, width: "100%", height: "100%", pointerEvents: "none", overflow: "visible" }}>
              {Object.keys(pairs).map((k) => {
                const ii = Number(k), di = derPorId(pairs[k]);
                const a = anchors.iz[ii], c = anchors.de[di];
                if (!a || !c) return null;
                const bien = verified && pairs[k] === ii;
                const color = verified ? (bien ? "#2ecc8f" : "#ff6b6b") : J10_EQ_PAIR_COLORS[ii].dot;
                const d = curva(a, c);
                return (
                  <g key={"p" + k}>
                    <path d={d} stroke="rgba(0,0,0,0.30)" strokeWidth={8} fill="none" strokeLinecap="round" />
                    <path d={d} stroke={color} strokeWidth={5} fill="none" strokeLinecap="round" />
                    <circle cx={a.x} cy={a.y} r={5.5} fill={color} stroke="#fff" strokeWidth={2} />
                    <circle cx={c.x} cy={c.y} r={5.5} fill={color} stroke="#fff" strokeWidth={2} />
                  </g>
                );
              })}
            </svg>
          )}
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {b.izq.map((x) => {
              const pal = J10_EQ_PAIR_COLORS[x.id], unida = pairs[x.id] !== undefined, elegida = sel === x.id;
              const bien = verified && pairs[x.id] === x.id;
              let border = unida ? pal.border : "#d9c48a";
              if (elegida && !verified) border = "#4fd8ff";
              if (verified) border = bien ? "#2ecc8f" : "#ff6b6b";
              return (
                <button key={x.id} onClick={() => tapIzq(x.id)} disabled={verified}
                  ref={(el) => { izqRefs.current[x.id] = el; }}
                  style={{ position: "relative", width: 168, minHeight: 76, borderRadius: 13, border: `3px solid ${border}`, background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", display: "flex", alignItems: "center", gap: 7, padding: "7px 9px", textAlign: "left", cursor: verified ? "default" : "pointer", transform: (elegida && !verified) ? "translateX(2px) scale(1.03)" : "none", boxShadow: (elegida && !verified) ? "0 0 16px rgba(79,216,255,0.55), inset 0 1px 0 rgba(255,255,255,0.7)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 4px 10px rgba(0,0,0,0.25)", transition: "transform 0.12s ease" }}>
                  <span style={{ flexShrink: 0, fontSize: 19, lineHeight: 1 }}>{x.e}</span>
                  <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, lineHeight: 1.2 }}>{x.t}</span>
                  {verified && <span style={{ position: "absolute", top: -10, left: -8, fontSize: 12, fontWeight: 900, color: "#fff", background: bien ? "#1f8a54" : "#c0392b", borderRadius: "50%", width: 21, height: 21, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 2px 5px rgba(0,0,0,0.35)" }}>{bien ? "✓" : "✗"}</span>}
                </button>
              );
            })}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {b.der.map((d, n) => {
              const dueno = Object.keys(pairs).find((k) => pairs[k] === d.id);
              const pal = dueno !== undefined ? J10_EQ_PAIR_COLORS[Number(dueno)] : null;
              let border = pal ? pal.border : "#d9c48a";
              if (verified) border = (dueno !== undefined && Number(dueno) === d.id) ? "#2ecc8f" : (dueno !== undefined ? "#ff6b6b" : "#d9c48a");
              const clicable = !verified;
              return (
                <button key={d.id} onClick={() => tapDer(d.id)} disabled={verified}
                  ref={(el) => { derRefs.current[n] = el; }}
                  style={{ width: 206, minHeight: 76, borderRadius: 13, border: `3px solid ${border}`, background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11, lineHeight: 1.2, padding: "7px 9px", textAlign: "left", cursor: clicable ? "pointer" : "default", boxShadow: (sel !== null && !verified) ? "0 0 12px rgba(242,194,96,0.45), inset 0 1px 0 rgba(255,255,255,0.7)" : "inset 0 1px 0 rgba(255,255,255,0.7), 0 4px 10px rgba(0,0,0,0.25)", transition: "box-shadow 0.14s ease" }}>
                  {d.t}
                  {/* Revelado: cada característica dice de quién era, junto a la línea del
                      niño (verde o roja), así compara su respuesta con la correcta. */}
                  {verified && (
                    <span style={{ display: "block", marginTop: 5, paddingTop: 4, borderTop: "1.5px dashed rgba(224,167,44,0.7)", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, lineHeight: 1.15, color: "#8a6410" }}>
                      va con {b.izq[d.id].t}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "La bodega" — ATRAPAR a contrarreloj (verbo nuevo).
// Por la cinta pasan ocho prácticas y el niño toca al vuelo las cuatro que cuidan la
// Naturaleza. Tocar una mala marca ✗ pero **no resta** (invariante EDINUN).
// Se cierra sola cuando ya no queda nada que atrapar, y ¡VERIFICAR! la cierra antes con
// lo que lleve en la canasta.
//
// ⚠ PRIMERA VERSIÓN DESCARTADA (2026-11-17): pasaban las características de la actividad 3
// y un cartel decía de qué opción de vida llenar la canasta. La autora, jugando: *"esta
// actividad no está tan claro sobre lo que debo hacer"*. Diagnóstico: el cartel nombraba
// una opción pero nada decía qué hacer con ella, y acertar exigía **recordar el cuadro**
// del cuaderno — lo difícil acababa siendo la memoria, no el juego. Ahora pasan las
// prácticas concretas (las del banco de la R2) y se decide **mirando**, sin tabla que
// recordar; el enunciado nombra el criterio: "Atrapa solo lo que cuida la Naturaleza".
//
// ⚠ El movimiento lo anima CSS (`@keyframes`), no un setInterval: con un temporizador de
// JS la cinta se ve a tirones (lección de la R3 del Tema 3 de juego-13).
// ══════════════════════════════════════════════════════════════════
const J10_EQ_OPCIONES = [
  {
    id: "agro", n: "PROYECTOS AGROECOLÓGICOS", e: "🤝", col: "#f2a93b",
    rasgos: [
      "Se hacen con apoyo de organizaciones nacionales e internacionales",
      "Involucran a los habitantes del sector",
      "Ofrecen un espacio de integración e intercambio de conocimientos",
      "Buscan beneficios sociales, económicos y comunitarios",
      "Son una opción de economías solidarias",
    ],
  },
  {
    id: "perma", n: "PERMACULTURA", e: "🌿", col: "#4fd8ff",
    rasgos: [
      "Crea espacios controlados para hacer entornos ecológicos",
      "Aprovecha las características naturales para la siembra",
      "Cultiva productos orgánicos",
      "Obtiene energía de fuentes naturales",
      "Crea abonos y fertilizantes no químicos",
      "Construye viviendas que aprovechan el entorno",
    ],
  },
  {
    id: "campe", n: "PRÁCTICAS CAMPESINAS", e: "🌾", col: "#9be37d",
    rasgos: [
      "Preservan la mayor cantidad de prácticas agroecológicas del Ecuador",
      "Son una práctica ancestral de las poblaciones campesinas",
      "Cultivan en equilibrio con la comunidad, la familia y la Naturaleza",
      "Las emplea el 60 % de las uniones de pequeños agricultores",
    ],
  },
];

const J10_EQ_R3B_KEY = "edinun_j10_eq_r3b_v1";
const J10_EQ_R3M_KEY = "edinun_j10_eq_r3m_v1";
const J10_EQ_DUR = 7.6;        // segundos que tarda una ficha en cruzar la bodega
const J10_EQ_PASO = 2.3;       // segundos entre una ficha y la siguiente
function j10EqR3Build() {
  const bi = j10PickIdx(J10_EQ_BUENAS, 4, J10_EQ_R3B_KEY);   // 4 de 9 ⇒ cap < 5
  j10Commit(J10_EQ_R3B_KEY, bi, 4);
  const mi = j10PickIdx(J10_EQ_MALAS, 4, J10_EQ_R3M_KEY);    // 4 de 6 ⇒ cap < 2
  j10Commit(J10_EQ_R3M_KEY, mi, 1);
  const items = bi.map((i) => Object.assign({ ok: true }, J10_EQ_BUENAS[i]))
    .concat(mi.map((i) => Object.assign({ ok: false }, J10_EQ_MALAS[i])));
  return { items: j10Shuffle(items).map((it, n) => Object.assign({}, it, { carril: n % 2, delay: n * J10_EQ_PASO })) };
}

const J10_EQ_CSS = "@keyframes j10eq-cinta { from { transform: translateX(470px); } to { transform: translateX(-250px); } }"
  + " @keyframes j10eq-banda { from { background-position: 0 0; } to { background-position: -28px 0; } }";

function EqR3Bodega({ onSolve, verifyRef }) {
  const [b] = useStateG(() => j10EqR3Build());
  const [tocados, setTocados] = useStateG({});     // id -> true
  const [fin, setFin] = useStateG(false);
  const [resta, setResta] = useStateG(0);
  const cerrado = useRefG(false);
  // Espejo en ref: el setTimeout del cierre no ve el estado nuevo de `tocados`.
  const tocadosRef = useRefG({});
  const total = b.items.length * J10_EQ_PASO + J10_EQ_DUR;

  useEffectG(() => {
    const t0 = Date.now();
    const tick = setInterval(() => {
      const q = Math.max(0, Math.ceil(total - (Date.now() - t0) / 1000));
      setResta(q);
    }, 250);
    const fim = setTimeout(() => terminar(), total * 1000);
    return () => { clearInterval(tick); clearTimeout(fim); };
  }, []);

  function terminar() {
    if (cerrado.current) return;
    cerrado.current = true;
    setFin(true);
    const atrapados = b.items.filter((it) => tocadosRef.current[it.id] && it.ok);
    const fallados = b.items.filter((it) => tocadosRef.current[it.id] && !it.ok);
    onSolve(atrapados.length === 4 && fallados.length === 0, {
      emoji: "🧺", a: "Atrapa lo que cuida la Naturaleza",
      userAnswer: atrapados.length ? atrapados.map((it) => it.t).join(" · ") : "(canasta vacía)",
      correctAnswer: b.items.filter((it) => it.ok).map((it) => it.t).join(" · "),
    }, atrapados.length);
  }

  function tocar(it) {
    if (fin || tocados[it.id]) return;
    tocadosRef.current = Object.assign({}, tocadosRef.current, { [it.id]: true });
    setTocados(tocadosRef.current);
    const atrapados = b.items.filter((x) => tocadosRef.current[x.id] && x.ok).length;
    // La ronda se cierra sola cuando ya no queda nada que atrapar: o porque cogió todas
    // las buenas, o porque tocó las ocho. Nunca hay que completar una cuota para seguir.
    const quedan = b.items.filter((x) => !tocadosRef.current[x.id]);
    if (atrapados === b.items.filter((x) => x.ok).length || quedan.length === 0) setTimeout(() => terminar(), 420);
  }

  // ⚠ La ronda lleva ¡VERIFICAR! aunque se autovalide: la autora lo pidió el 2026-11-17
  // —*"aquí debe aparecer el botón verificar sin la necesidad de que termine la
  // actividad"*—. Cierra la ronda con lo que lleve en la canasta, sin esperar a que pase
  // el resto de la cinta. Al cerrarse, el orquestador esconde el botón (estado `busy`).
  verifyRef.current = terminar;

  const canasta = b.items.filter((it) => tocados[it.id]);
  const perdidas = fin ? b.items.filter((it) => it.ok && !tocados[it.id]) : [];

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", height: "100%", width: "100%", paddingTop: 76 }}>
      <style>{J10_EQ_CSS}</style>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 20, color: "#fff" }}>Atrapa solo lo que cuida la Naturaleza.</span>
      </div>
      <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, minHeight: 0, width: "100%" }}>
        <div style={{ width: 452, display: "flex", alignItems: "center", justifyContent: "center", gap: 18, flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 12, color: resta <= 5 ? "#ff9b9b" : "#fce9a8" }}>⏱ {String(resta).padStart(2, "0")}</span>
            {/* ⚠ SIN cuota ("2 / 4"): la autora lo leyó como una obligación —*"me obligas a
                seleccionar las 4 cosas"*—. El marcador cuenta lo que lleva, nada más; el
                criterio está en el enunciado y cada acierto suma por su cuenta. */}
            <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, color: "#fce9a8" }}>🧺 {canasta.filter((it) => it.ok).length}</span>
          </div>
        </div>

        <div style={{ position: "relative", width: 452, height: 186, borderRadius: 14, border: "3px solid rgba(242,194,96,0.45)", background: "linear-gradient(180deg, rgba(30,20,62,0.6), rgba(14,9,38,0.7))", overflow: "hidden", flexShrink: 0 }}>
          {[0, 1].map((c) => (
            <div key={c} style={{ position: "absolute", left: 0, right: 0, top: c === 0 ? 16 : 102, height: 68 }}>
              <div style={{ position: "absolute", left: 0, right: 0, bottom: -9, height: 9, borderRadius: 3, background: "repeating-linear-gradient(90deg, rgba(242,194,96,0.30) 0 14px, rgba(242,194,96,0.08) 14px 28px)", animation: "j10eq-banda 1.1s linear infinite", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)" }} />
              {b.items.filter((it) => it.carril === c).map((it) => {
                if (tocados[it.id]) return null;
                return (
                  <button key={it.id} onClick={() => tocar(it)} disabled={fin}
                    style={{ position: "absolute", left: 0, top: 0, width: 212, minHeight: 64, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #d9c48a", background: "linear-gradient(180deg,#fffdf6,#f6ecd2)", color: "#3a2608", fontFamily: "var(--ed-font-ui)", fontSize: 10.5, lineHeight: 1.2, fontWeight: 700, textAlign: "left", padding: "6px 9px", cursor: fin ? "default" : "pointer", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.75), 0 4px 10px rgba(0,0,0,0.3)", animation: `j10eq-cinta ${J10_EQ_DUR}s linear ${it.delay}s both`, display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ flexShrink: 0, fontSize: 22, lineHeight: 1 }}>{it.e}</span>
                    <span style={{ flex: 1, minWidth: 0 }}>{it.t}</span>
                  </button>
                );
              })}
            </div>
          ))}
          <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: 26, pointerEvents: "none", background: "linear-gradient(90deg, rgba(16,10,42,0.95), rgba(16,10,42,0))", zIndex: 5 }} />
          <div style={{ position: "absolute", right: 0, top: 0, bottom: 0, width: 26, pointerEvents: "none", background: "linear-gradient(270deg, rgba(16,10,42,0.95), rgba(16,10,42,0))", zIndex: 5 }} />
          {fin && (
            <div style={{ position: "absolute", inset: 0, zIndex: 6, background: "rgba(8,5,24,0.82)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, padding: 12 }}>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fce9a8" }}>
                {perdidas.length === 0 ? "No se te escapó ninguna." : "Se te escaparon:"}
              </span>
              {perdidas.map((it) => (
                <span key={it.id} style={{ fontFamily: "var(--ed-font-ui)", fontSize: 10, lineHeight: 1.2, color: "#fff", background: "rgba(46,204,143,0.26)", border: "1.5px solid #2ecc8f", borderRadius: 9, padding: "3px 9px", textAlign: "center", maxWidth: 400 }}>{it.e} {it.t}</span>
              ))}
            </div>
          )}
        </div>

        <div style={{ width: 452, display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", minHeight: 44, alignContent: "flex-start", flexShrink: 0 }}>
          {canasta.map((it) => (
            <span key={it.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, maxWidth: 218, borderRadius: 9, border: `2px solid ${it.ok ? "#2ecc8f" : "#ff6b6b"}`, background: it.ok ? "rgba(46,204,143,0.2)" : "rgba(226,59,59,0.2)", color: "#fff", fontFamily: "var(--ed-font-ui)", fontSize: 9, lineHeight: 1.15, padding: "3px 7px" }}>
              <span style={{ flexShrink: 0, fontWeight: 900, fontSize: 9 }}>{it.ok ? "✓" : "✗"}</span>
              <span style={{ flexShrink: 0, fontSize: 11, lineHeight: 1 }}>{it.e}</span>
              <span style={{ minWidth: 0 }}>{it.t}</span>
            </span>
          ))}
          {canasta.length === 0 && !fin && (
            <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 11, color: "rgba(255,255,255,0.4)" }}>Tu canasta está vacía.</span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Arreglo de rondas del TEMA 4 (3 rondas, 3 verbos: armar un texto · unir con líneas · atrapar) ──
const J10_ROUNDS_EQ = [
  { C: EqR1Articulo, max: 4, verify: true, bubble: (<>Arrastra cada palabra<br />a su espacio.</>) },
  { C: EqR2Caminos, max: 3, verify: true, bubble: (<>Toca una opción<br />y luego lo que<br />la define.</>) },
  { C: EqR3Bodega, max: 4, verify: true, bubble: (<>Tócalas cuando<br />pasen por la cinta.</>) },
];

// ── Arreglo de rondas del TEMA 3 (3 rondas, 3 verbos: lanzar · girar · destapar) ──
const J10_ROUNDS_CLIMA = [
  { C: R1Noticias, max: 4, verify: true, bubble: (<>Arrastra la noticia<br />a CLIMA o a TIEMPO.</>) },
  { C: R2Ruleta, max: 3, verify: true, bubble: (<>Gira la ruleta hasta<br />poner ese clima<br />bajo la flecha.</>) },
  { C: R3Misterio, max: 3, verify: true, bubble: (<>Abre las pistas.<br />Luego toca el lugar.</>) },
];

// ── Arreglo de rondas del TEMA 2 (3 rondas, 3 verbos: ordenar · buscar · estirar) ──
const J10_ROUNDS_S21 = [
  { C: R1Linea, max: 4, verify: true, bubble: (<>Arrastra la tarjeta<br />hasta su lugar.</>) },
  { C: R2Lupa, max: 4, verify: true, bubble: (<>Eres detective.<br />Mira y marca<br />las cuatro.</>) },
  { C: R3Grafico, max: 3, verify: true, bubble: (<>Arrastra los puntos<br />del gráfico.</>) },
];

// ── Arreglo de rondas del TEMA 1 (3 rondas, 3 verbos: arrastrar · tocar · elegir) ──
const J10_ROUNDS = [
  // ⚠ El bocadillo decía "sobre el mapa" y la autora preguntó "¿a qué mapa se refiere?":
  // el panel son 4 zonas de color, no una silueta reconocible del Ecuador. El CÓMO no
  // puede nombrar algo que el niño no ve en pantalla.
  { C: R1Mapa, max: 4, verify: true, bubble: (<>Arrastra la ficha<br />hasta su región.</>) },
  // ⚠ Decía "Toca la franja en el dibujo" cuando la R2 era un corte con la Antártida al
  // costado. Ahora son seis opciones en lista: ya no hay "dibujo" que tocar. Misma regla
  // que el "mapa" de la R1 y el "hueco" de la R3 — el bocadillo solo nombra lo que se ve.
  { C: R2Ascensor, max: 3, verify: false, bubble: (<>Toca la que creas<br />correcta.</>) },
  // ⚠ Decía "Toca la opción correcta en cada hueco" y la autora lo rechazó: "hueco" es
  // vocabulario de diseño (el slot vacío de un formulario), no de un niño de 8 años. El
  // bocadillo no puede nombrar la mecánica con jerga interna. Cortado en 3 renglones para
  // que el más largo sea corto y el globo no se acerque tanto a la ficha.
  { C: R3Ficha, max: 3, verify: true, bubble: (<>Toca las tres<br />respuestas<br />correctas.</>) },
];

// ══════════════════════════════════════════════════════════════════
// ORQUESTADOR compartido por TODOS los temas — chrome EDINUN (HUD, personaje, acciones,
// overlay, modales). Recibe el arreglo de rondas del tema activo.
// ⭐ = +1 por ELEMENTO resuelto bien (R1 hasta 4 fichas · R3 hasta 3 huecos) y +3 de una
// vez en la R2, que se resuelve con un solo toque → **10 máximo**. `isCorrect` de la ronda
// = ronda perfecta. Fallar nunca resta.
// ══════════════════════════════════════════════════════════════════
function J10Game({ app, setApp, go, rounds }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];
  const ROUNDS = rounds || J10_ROUNDS;
  const total = ROUNDS.length;
  // ⚠ LA NOTA ES SIEMPRE SOBRE 10 (autora, 2026-12-08). Los cuatro temas
  //   reparten distinto por dentro (10, 11, 10 y 11), así que el motor suma el
  //   `max` de sus rondas y escala: partida perfecta = 10 exacto.
  const CRUDO = ROUNDS.reduce((a, r) => a + (typeof r.max === "number" ? r.max : 1), 0) || total;
  const aDiez = (crudas) => Math.round((crudas * 10) / CRUDO);
  const [round, setRound] = useStateG(0);
  const [stars, setStars] = useStateG(0);
  const [log, setLog] = useStateG([]);
  const [elapsed, setElapsed] = useStateG(0);
  const [feedback, setFeedback] = useStateG(null);
  const [feedbackMsg, setFeedbackMsg] = useStateG("");
  const [confirmingExit, setConfirmingExit] = useStateG(false);
  const [confirmingRestart, setConfirmingRestart] = useStateG(false);
  const [pendingTema, setPendingTema] = useStateG(null);   // id del tema al que se quiere saltar
  // Una ronda puede REEMPLAZAR su bocadillo (`setBubble`). Lo necesita la R3 del Tema 2:
  // sortea barras o pastel, y con un solo texto para los dos casos el CÓMO salía vago
  // ("arrastra los puntos del gráfico") — la autora no lo entendía. Se resetea al cambiar
  // de ronda para que la siguiente arranque con el suyo.
  const [bubbleOv, setBubbleOv] = useStateG(null);
  const [rk, setRk] = useStateG(0);
  const [busy, setBusy] = useStateG(false);
  const started = useRefG(Date.now());
  const advancing = useRefG(false);
  const verifyRef = useRefG(null);

  useEffectG(() => { const t = setInterval(() => setElapsed(Math.floor((Date.now() - started.current) / 1000)), 500); return () => clearInterval(t); }, []);
  function formatTime(s) { const m = Math.floor(s / 60), ss = s % 60; return `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`; }

  function onSolve(isCorrect, entry, gained) {
    if (advancing.current) return;
    advancing.current = true; setBusy(true);
    if (typeof markFirstAttempt === "function") markFirstAttempt();
    const g = typeof gained === "number" ? gained : (isCorrect ? 1 : 0);
    const newLog = [...log, { idx: round + 1, isCorrect, ...entry }];
    const newStars = stars + g;
    const g10 = aDiez(newStars) - aDiez(stars);
    setLog(newLog); setStars(newStars);
    if (g > 0) setApp((s) => ({ ...s, stars: (s.stars || 0) + g }));
    const showFbAt = isCorrect ? 900 : 2400;
    const advanceAt = showFbAt + (isCorrect ? 1100 : 1000);
    // ⚠ En "¡UPS!" NUNCA se muestran estrellas, aunque la ronda haya dado algunas: se veía
    // "¡UPS!" con "+2 ⭐" debajo, que es contradictorio. Convención de todo el repo:
    // acierto → "+N ⭐" · fallo → frase de ánimo. Lo ganado igual sube en el ⭐ del HUD.
    setTimeout(() => { setFeedback(isCorrect ? "ok" : "err"); setFeedbackMsg(isCorrect ? `+${g10} ⭐` : ANIMOS[round % ANIMOS.length]); }, showFbAt);
    setTimeout(() => {
      setFeedback(null); setFeedbackMsg("");
      if (round + 1 < total) { setBubbleOv(null); setRound((r) => r + 1); advancing.current = false; setBusy(false); }
      else {
        const solved = newLog.filter((e) => e.isCorrect).length;
        setApp((s) => ({ ...s, stars: aDiez(newStars), lastResult: { category: app.currentCatLabel || CAT_LABEL, solved, total, time: Math.floor((Date.now() - started.current) / 1000), starsEarned: aDiez(newStars), starsMax: 10, log: newLog } }));
        if (typeof incrementGamesCompleted === "function") incrementGamesCompleted();
        go("results");
      }
    }, advanceAt);
  }

  function confirmRestart() {
    setConfirmingRestart(false); advancing.current = false; setBusy(false);
    setRound(0); setStars(0); setLog([]); setFeedback(null); setFeedbackMsg(""); setBubbleOv(null); setRk((k) => k + 1);
    started.current = Date.now();
  }

  const Comp = ROUNDS[round].C;
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 10, left: 16, right: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <EdinunLogoMini size={64} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.35)", borderRadius: 999, padding: "6px 12px", border: "1px solid rgba(242,194,96,0.4)", fontFamily: "var(--ed-font-mono)", fontSize: 13, color: "#fce9a8" }}>⏱ {formatTime(elapsed)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.35)", borderRadius: 999, padding: "6px 12px", border: "1px solid rgba(242,194,96,0.4)", fontFamily: "var(--ed-font-display)", fontWeight: 600, color: "#fce9a8" }}>⭐ {aDiez(stars)}</div>
        </div>
      </div>

      {/* Pastillas de TEMA en el HUD (patrón de juego-13): permiten saltar de tema SIN
          volver al Home. Mientras los temas 2 y 3 estén sin material, se ve una sola
          pastilla y funciona como la pastilla estática de catLabel (§1). */}
      <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8 }}>
        {LEVELS_CFG.filter((lv) => lv.enabled).map((lv) => {
          const activo = lv.id === (app.currentCategory || "recursos");
          return (
            <button key={lv.id} onClick={() => { if (!activo && !busy) setPendingTema(lv.id); }} disabled={activo}
              style={{ padding: "6px 13px", borderRadius: 999, background: activo ? lv.grad : "rgba(0,0,0,0.32)", color: activo ? lv.ink : "rgba(255,255,255,0.82)", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, letterSpacing: "0.04em", border: activo ? "2px solid rgba(255,255,255,0.55)" : "2px solid rgba(255,255,255,0.2)", boxShadow: activo ? "0 0 14px rgba(252,233,168,0.45)" : "none", cursor: activo ? "default" : "pointer", transition: "all 0.15s ease" }}>
              {lv.short || lv.label}
            </button>
          );
        })}
      </div>

      {/* ⚠ El bloque Ronda va en `top: 74`, NO en 52. El 52 del estándar se fijó ANTES de
          que existieran las pastillas de tema; con ellas ocupando 14→44, el bloque quedaba
          a 8 px de las pastillas y a 51 px del enunciado — mal repartido, reportado por la
          autora (2026-09-04). En 74 quedan 30 px arriba y 29 abajo.
          Regla nueva: **52 sin pastillas · 74 con pastillas** (el format-lint acepta las
          dos). ⏳ Falta propagarlo a juego-3, juego-4, juego-5 y juego-13, que tienen el
          mismo problema. */}
      <div style={{ position: "absolute", top: 74, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8 }}>
        <span className="ed-label" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>Ronda</span>
        {Array.from({ length: total }).map((_, i) => {
          const done = i < log.length, ok = done && log[i] && log[i].isCorrect;
          return <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: done ? (ok ? "#fce9a8" : "#ff6b6b") : (i === round ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)"), boxShadow: done ? "0 0 8px currentColor" : "none", color: ok ? "#fce9a8" : "#ff6b6b" }} />;
        })}
      </div>

      <div style={{ position: "absolute", left: 8, bottom: 78, width: 220, pointerEvents: "none", textAlign: "center" }}>
        <div className="ed-float-soft" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: 210, background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "10px 14px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fce9a8", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
            {bubbleOv || ROUNDS[round].bubble}
            <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "10px solid rgba(20,12,55,0.95)", filter: "drop-shadow(0 1px 0 rgba(242,194,96,0.55))" }} />
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", width: 140, height: 16, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(242,194,96,0.45), transparent 70%)", filter: "blur(5px)" }} />
          <char.Component size={186} floating />
        </div>
        <div style={{ marginTop: -2, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{char.name}</div>
      </div>

      <div style={{ position: "absolute", top: 60, bottom: 18, left: 215, right: 215 }}>
        <Comp key={`r${round}-${rk}`} onSolve={onSolve} verifyRef={verifyRef} setBubble={setBubbleOv} />
      </div>

      <div style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, width: 150 }}>
        {ROUNDS[round].verify && !busy && (
          <button className="ed-btn" onClick={() => verifyRef.current && verifyRef.current()} style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em", background: "linear-gradient(180deg, #4fe08a, #1f9d57)", color: "#06381f", border: "none" }}>¡VERIFICAR!</button>
        )}
        <button className="ed-btn ed-btn-restart" onClick={() => setConfirmingRestart(true)} style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em" }}>REINICIAR</button>
        <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(true)} style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em" }}>SALIR</button>
      </div>

      {feedback && (
        <PortalToBody>
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)", animation: "ed-pop-in 0.3s" }}>
            <div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(56px, 11vmin, 120px)", color: feedback === "ok" ? "#2ecc8f" : "#ff6b6b", textShadow: "0 4px 0 rgba(0,0,0,0.45), 0 0 60px currentColor" }}>{feedback === "ok" ? "¡EXCELENTE!" : "¡UPS!"}</div>
            {feedbackMsg && (<div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(18px, 2.6vmin, 30px)", color: feedback === "ok" ? "#fce9a8" : "#fff", background: "rgba(0,0,0,0.55)", padding: "8px 26px", borderRadius: 999, textShadow: "0 2px 6px rgba(0,0,0,0.6)", textAlign: "center" }}>{feedback === "err" && feedbackMsg.indexOf("⭐") === -1 ? `${feedbackMsg} — ${char.name}` : feedbackMsg}</div>)}
          </div>
        </PortalToBody>
      )}

      {pendingTema && (() => {
        const cfg = LEVELS_CFG.find((l) => l.id === pendingTema) || LEVELS_CFG[0];
        return (
          <PortalToBody>
            <div onClick={() => setPendingTema(null)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
              <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(79,216,255,0.28)" }}>
                <div className="ed-label" style={{ color: "#4fd8ff", marginBottom: 6 }}>Cambiar de tema</div>
                <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Ir a "{cfg.label}"?</h2>
                <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder lo de esta ronda.</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button className="ed-btn ed-btn-ghost" onClick={() => setPendingTema(null)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR AQUÍ</button>
                  {/* Cambiar `currentCategory` basta: GameScreen monta J10Game con key={cat},
                      así que el tema nuevo entra con el estado en cero (ronda 1, sin ⭐). */}
                  <button className="ed-btn ed-btn-primary" onClick={() => { setPendingTema(null); setApp((s) => ({ ...s, currentCategory: cfg.id, currentCatLabel: cfg.catLabel })); }} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, CAMBIAR</button>
                </div>
              </div>
            </div>
          </PortalToBody>
        );
      })()}

      {confirmingExit && (
        <PortalToBody>
          <div onClick={() => setConfirmingExit(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(255,107,107,0.3)" }}>
              <div className="ed-label" style={{ color: "#ff8b8b", marginBottom: 6 }}>Salir del juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Volver al inicio?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder lo de esta ronda.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(false)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                <button className="ed-btn ed-btn-primary" onClick={() => { setConfirmingExit(false); go("home"); }} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, SALIR</button>
              </div>
            </div>
          </div>
        </PortalToBody>
      )}

      {confirmingRestart && (
        <PortalToBody>
          <div onClick={() => setConfirmingRestart(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(155,123,232,0.3)" }}>
              <div className="ed-label" style={{ color: "#c4a8ff", marginBottom: 6 }}>Reiniciar juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Empezar de nuevo?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a jugar las {total} rondas otra vez.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingRestart(false)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                <button className="ed-btn ed-btn-primary" onClick={confirmRestart} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, REINICIAR</button>
              </div>
            </div>
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// Despacho por tema (estandar-visual §8: N botones = N mini-juegos con mecánicas
// distintas). Los TRES temas están implementados, con NUEVE verbos distintos entre
// ellos. Una categoría desconocida cae en el Tema 1 en vez de romperse.
const J10_ROUNDS_POR_TEMA = { recursos: J10_ROUNDS, siglo21: J10_ROUNDS_S21, clima: J10_ROUNDS_CLIMA, equilibrio: J10_ROUNDS_EQ };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "recursos";
  const rounds = J10_ROUNDS_POR_TEMA[cat] || J10_ROUNDS;
  // `key={cat}`: al saltar de tema desde las pastillas del HUD, J10Game se REMONTA y el
  // tema nuevo arranca limpio (ronda 1, sin ⭐ ni log de la partida anterior).
  return <J10Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}

// ─────────────────────────────────────────────────────────────
// RESULTS — reporte académico imprimible (genérico, lee res.log).
// ─────────────────────────────────────────────────────────────
const printStyles = {
  doc: { padding: 0, margin: 0, color: "#111", background: "#fff" },
  head: { display: "flex", alignItems: "center", gap: 14, borderBottom: "2px solid #d9a441", paddingBottom: 10, marginBottom: 14 },
  logo: { width: 56, height: 56, objectFit: "contain" },
  org: { fontFamily: "'Fredoka','Baloo 2','Nunito',sans-serif", fontWeight: 700, fontSize: "16pt", letterSpacing: "0.03em", lineHeight: 1.1, margin: 0 },
  sub: { fontSize: "9pt", color: "#555", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 4 },
  date: { fontFamily: "ui-monospace,Consolas,monospace", fontSize: "10pt", color: "#555", textAlign: "right", whiteSpace: "nowrap" },
  fields: { display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10, marginBottom: 14 },
  field: { padding: "8px 10px", borderRadius: 6, border: "1px solid #ddd" },
  fieldL: { fontSize: "8pt", textTransform: "uppercase", letterSpacing: "0.08em", color: "#666" },
  fieldV: { fontSize: "12pt", fontWeight: 700, marginTop: 2 },
  table: { width: "100%", borderCollapse: "collapse", fontSize: "11pt" },
  thHead: { borderBottom: "2px solid #111" },
  th: { padding: 8, textAlign: "left", fontSize: "9pt", textTransform: "uppercase", letterSpacing: "0.08em", color: "#555", fontWeight: 700 },
  thC: { textAlign: "center" },
  thR: { textAlign: "right" },
  tr: { borderBottom: "1px solid #ccc" },
  td: { padding: "9px 8px", fontFamily: "'Nunito',sans-serif" },
  tdNum: { color: "#888", width: 36, fontFamily: "ui-monospace,Consolas,monospace" },
  tdOk: { color: "#1e8a5d", textAlign: "center", fontWeight: 700 },
  tdErr: { color: "#c33b3b", textAlign: "center", fontWeight: 700 },
  summary: { marginTop: 16, borderTop: "2px solid #d9a441", paddingTop: 12, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 },
  cell: { padding: 10, borderRadius: 6, border: "1px solid #ddd", textAlign: "center" },
  cellEmp: { background: "#faf3df", borderColor: "#d9a441" },
  cellL: { fontSize: "8pt", textTransform: "uppercase", letterSpacing: "0.08em", color: "#666" },
  cellV: { fontSize: "18pt", fontWeight: 800, marginTop: 4 },
  foot: { marginTop: 16, fontSize: "9pt", color: "#888", textAlign: "center" },
};

function PrintableReport({ studentName, res, dateStr, mm, ss, attemptedCount, accuracy }) {
  const log = res.log || [];
  return (
    <PortalToBody>
      <div className="ed-print-doc" style={printStyles.doc} aria-hidden="true">
        <div style={printStyles.head}>
          <img src="assets/edinun-logo.png" alt="" style={printStyles.logo} />
          <div style={{ flex: 1, minWidth: 0 }}>
            <h1 style={printStyles.org}>EDINUN — Ediciones Nacionales Unidas</h1>
            <div style={printStyles.sub}>Reporte académico · Estudios Sociales</div>
          </div>
          <div style={printStyles.date}>{dateStr}</div>
        </div>
        <div style={printStyles.fields}>
          <div style={printStyles.field}><div style={printStyles.fieldL}>Estudiante</div><div style={printStyles.fieldV}>{studentName || "—"}</div></div>
          <div style={printStyles.field}><div style={printStyles.fieldL}>Tema</div><div style={printStyles.fieldV}>{res.category || "—"}</div></div>
          <div style={printStyles.field}><div style={printStyles.fieldL}>Tiempo total</div><div style={printStyles.fieldV}>{String(mm).padStart(2,"0")}:{String(ss).padStart(2,"0")}</div></div>
        </div>
        <table style={printStyles.table}>
          <thead>
            <tr style={printStyles.thHead}>
              <th style={printStyles.th}>#</th>
              <th style={printStyles.th}>Pregunta</th>
              <th style={{ ...printStyles.th, ...printStyles.thR }}>Respuesta del estudiante</th>
              <th style={{ ...printStyles.th, ...printStyles.thR }}>Respuesta correcta</th>
              <th style={{ ...printStyles.th, ...printStyles.thC }}>Estado</th>
            </tr>
          </thead>
          <tbody>
            {log.map((e) => (
              <tr key={e.idx} style={printStyles.tr}>
                <td style={{ ...printStyles.td, ...printStyles.tdNum }}>{e.idx}</td>
                <td style={{ ...printStyles.td, fontWeight: 700 }}>{e.emoji} {e.a}</td>
                <td style={{ ...printStyles.td, textAlign: "right" }}>{e.userAnswer}</td>
                <td style={{ ...printStyles.td, textAlign: "right" }}>{e.correctAnswer}</td>
                <td style={{ ...printStyles.td, ...(e.isCorrect ? printStyles.tdOk : printStyles.tdErr) }}>{e.isCorrect ? "Correcto" : "Incorrecto"}</td>
              </tr>
            ))}
            {log.length === 0 && (<tr><td colSpan={5} style={{ padding: 24, textAlign: "center", color: "#888", fontStyle: "italic" }}>Sin ejercicios.</td></tr>)}
          </tbody>
        </table>
        <div style={printStyles.summary}>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Preguntas</div><div style={printStyles.cellV}>{attemptedCount} / {res.total}</div></div>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Correctas</div><div style={printStyles.cellV}>{res.solved}</div></div>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Estrellas</div><div style={printStyles.cellV}>{res.starsEarned} / {res.starsMax || 10}</div></div>
          <div style={{ ...printStyles.cell, ...printStyles.cellEmp }}><div style={printStyles.cellL}>Precisión</div><div style={printStyles.cellV}>{accuracy}%</div></div>
        </div>
        <div style={printStyles.foot}>EDINUN GAMES · Reporte generado automáticamente</div>
      </div>
    </PortalToBody>
  );
}

function ReportField({ label, value }) {
  return (
    <div style={{ padding: "8px 10px", borderRadius: 10, background: "rgba(10,6,35,0.45)", border: "1px solid rgba(148,120,255,0.25)" }}>
      <div className="ed-label" style={{ fontSize: 9, color: "var(--ed-ink-soft)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 600, fontSize: 14, color: "var(--ed-ink)" }}>{value}</div>
    </div>
  );
}

function SummaryCell({ label, value, tone = "var(--ed-ink)", emphasis = false }) {
  return (
    <div style={{ padding: "8px 10px", borderRadius: 10, background: emphasis ? "rgba(242,194,96,0.12)" : "rgba(10,6,35,0.4)", border: `1px solid ${emphasis ? "rgba(242,194,96,0.5)" : "rgba(148,120,255,0.25)"}`, textAlign: "center" }}>
      <div className="ed-label" style={{ fontSize: 9, color: "var(--ed-ink-soft)", marginBottom: 2 }}>{label}</div>
      <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: emphasis ? 22 : 18, color: tone, lineHeight: 1 }}>{value}</div>
    </div>
  );
}

function ResultsScreen({ app, setApp, go }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];
  const res = app.lastResult || { category: CAT_LABEL, solved: 0, total: TOTAL, time: 0, starsEarned: 0, log: [] };
  const mm = Math.floor(res.time / 60), ss = res.time % 60;
  const totalEx = res.total || TOTAL;
  const attemptedCount = (res.log || []).length;
  const accuracy = attemptedCount > 0 ? Math.round((res.solved / attemptedCount) * 100) : 0;
  const dateStr = new Date().toLocaleDateString("es-EC", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 14, left: 24, right: 24, display: "flex", justifyContent: "flex-start", alignItems: "center" }}>
        <button className="ed-btn ed-btn-ghost" onClick={() => go("home")} style={{ padding: "8px 14px", fontWeight: 800, letterSpacing: "0.04em" }}>← VOLVER AL INICIO</button>
      </div>

      <div style={{ position: "absolute", inset: "70px 32px 20px 32px", display: "grid", gridTemplateColumns: "0.85fr 1.4fr", gap: 24, alignItems: "stretch" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 34, background: "linear-gradient(180deg, #fce9a8, #d9a441)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1, marginBottom: 4 }}>
            ¡Ronda completa!
          </div>
          <char.Component size={176} />
          <div className="ed-body" style={{ fontStyle: "italic", textAlign: "center", maxWidth: 240, fontSize: 13 }}>
            "{app.studentName || "Campeón"}, acertaste {res.solved} de {totalEx}."
            <div style={{ marginTop: 4, color: "var(--ed-ink-soft)", fontSize: 12 }}>— {char.name}</div>
          </div>
        </div>

        <div className="ed-card" style={{ padding: 16, overflow: "hidden", display: "flex", flexDirection: "column", minHeight: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, borderBottom: "2px solid rgba(242,194,96,0.45)", paddingBottom: 10, marginBottom: 12 }}>
            <EdinunLogoMini size={56} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 17, letterSpacing: "0.04em", lineHeight: 1.1 }}>EDINUN — Ediciones Nacionales Unidas</div>
              <div style={{ fontFamily: "var(--ed-font-ui)", fontSize: 11, color: "var(--ed-ink-soft)", letterSpacing: "0.08em", textTransform: "uppercase", marginTop: 2 }}>Reporte académico · Estudios Sociales</div>
            </div>
            <div style={{ fontFamily: "var(--ed-font-mono)", fontSize: 11, color: "var(--ed-ink-dim)", textAlign: "right" }}>{dateStr}</div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, fontFamily: "var(--ed-font-ui)", fontSize: 12, marginBottom: 10 }}>
            <ReportField label="Estudiante" value={app.studentName || "—"} />
            <ReportField label="Tema" value={res.category} />
            <ReportField label="Tiempo" value={`${String(mm).padStart(2,"0")}:${String(ss).padStart(2,"0")}`} />
          </div>

          <div style={{ flex: 1, minHeight: 0, overflow: "auto", marginBottom: 10 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--ed-font-ui)", fontSize: 12 }}>
              <thead>
                <tr style={{ fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ed-ink-dim)", borderBottom: "1px solid rgba(148,120,255,0.3)" }}>
                  <th style={{ textAlign: "left", padding: "6px 8px", width: 30 }}>#</th>
                  <th style={{ textAlign: "left", padding: "6px 8px" }}>Pregunta</th>
                  <th style={{ textAlign: "right", padding: "6px 8px" }}>Tocó</th>
                  <th style={{ textAlign: "right", padding: "6px 8px" }}>Correcta</th>
                  <th style={{ textAlign: "center", padding: "6px 8px" }}>Estado</th>
                </tr>
              </thead>
              <tbody>
                {(res.log || []).map((e) => (
                  <tr key={e.idx} style={{ borderBottom: "1px solid rgba(148,120,255,0.18)" }}>
                    <td style={{ padding: "7px 8px", color: "var(--ed-ink-soft)" }}>{e.idx}</td>
                    <td style={{ padding: "7px 8px", fontWeight: 600 }}>{e.emoji} {e.a}</td>
                    <td style={{ padding: "7px 8px", textAlign: "right" }}>{e.userAnswer}</td>
                    <td style={{ padding: "7px 8px", textAlign: "right" }}>{e.correctAnswer}</td>
                    <td style={{ padding: "7px 8px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, color: e.isCorrect ? "#2ecc8f" : "#ff6b6b" }}>{e.isCorrect ? "✓" : "✗"}</td>
                  </tr>
                ))}
                {(res.log || []).length === 0 && (<tr><td colSpan={5} style={{ padding: "16px 8px", textAlign: "center", color: "var(--ed-ink-soft)", fontStyle: "italic" }}>Sin preguntas.</td></tr>)}
              </tbody>
            </table>
          </div>

          <div style={{ borderTop: "2px solid rgba(242,194,96,0.45)", paddingTop: 10, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, fontFamily: "var(--ed-font-ui)", fontSize: 11 }}>
            <SummaryCell label="Preguntas" value={`${attemptedCount} / ${totalEx}`} />
            <SummaryCell label="Correctas" value={`${res.solved}`} tone="#2ecc8f" />
            <SummaryCell label="Estrellas" value={`${res.starsEarned} / ${res.starsMax || 10}`} tone="#fce9a8" />
            <SummaryCell label="Precisión" value={`${accuracy}%`} tone="#fce9a8" emphasis />
          </div>

          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button className="ed-btn ed-btn-ghost" onClick={() => window.print()} style={{ padding: "0 10px", fontSize: 13, height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>IMPRIMIR REPORTE</button>
            <button className="ed-btn ed-btn-primary" onClick={() => go("game")} style={{ padding: "0 10px", fontSize: 13, height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>JUGAR OTRA RONDA</button>
          </div>
        </div>
      </div>

      <PrintableReport studentName={app.studentName} res={res} dateStr={dateStr} mm={mm} ss={ss} attemptedCount={attemptedCount} accuracy={accuracy} />
    </div>
  );
}

Object.assign(window, { GameScreen, ResultsScreen });
