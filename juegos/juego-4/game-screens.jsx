// game-screens.jsx — JUEGO-4 · "Ciudadanos en acción" (Estudios Sociales · 6-13 años).
// Juego MULTI-TEMA (3 botones en Home). Este archivo implementa el TEMA 1.
//
// TEMA 1 · "Mi escuela y mi barrio" (categoría "emergencias"):
//   Mecánica ORDENAR/SECUENCIA: salen 3 tarjetas (dibujos de acciones) DESORDENADAS en una
//   bandeja; el niño las ARRASTRA a las 3 casillas numeradas 1·2·3 en el orden correcto y
//   toca VERIFICAR. Cada casilla correcta sale con ✓; las incorrectas con ✗ y se REVELA la
//   acción que iba ahí. Banco de secuencias de seguridad (sismo, ceniza, evacuar) con
//   anti-repetición FIFO → al recargar/reiniciar sale OTRA secuencia (no la misma).
//
// Arrastre: pointer events (mouse + touch). Posición en coords lógicas del lienzo 900×540
// (desplazamiento de pantalla / escala real del contenedor); el "soltar" se resuelve por
// hit-test con getBoundingClientRect de cada casilla — igual que los demás juegos.
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1ª acción; incrementGamesCompleted() al terminar. Salir/reiniciar con modal.
// Los TEMAS 2 y 3 se añadirán como otras categorías cuando la autora mande sus láminas.

const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;

function PortalToBody({ children }) {
  return ReactDOM.createPortal(children, document.body);
}

const CAT_LABEL = "Mi escuela y mi barrio";
const ROUND = 3;        // 3 tarjetas por secuencia (compat. con el reporte)
// ⚠ LA NOTA ES SIEMPRE SOBRE 10 (autora, 2026-12-08). Cada tema reparte 1 ⭐
//   por acierto sobre un total distinto (3 tarjetas, 4 cartas, las actividades
//   de las tres rondas...), así que el reporte decía "3" sin decir sobre cuánto.
//   `aDiez` lo lleva a la escala de 10: perfecto = 10 exacto.
const aDiez = (crudas, maximo) => (maximo > 0 ? Math.round((crudas * 10) / maximo) : 0);
const RECENT_KEY = "edinun_juego4_emergencias_recientes_v1";
const RECENT_CAP = 2;   // no repetir la misma secuencia en partidas seguidas

// Banco de secuencias de seguridad. `pasos` va SIEMPRE en el orden correcto (1→2→3).
// img = dibujo (fondo transparente en assets/); emoji = respaldo y uso en el reporte.
const SEQUENCES = [
  { id: "sismo", titulo: "¿Qué hago en un sismo?", themeEmoji: "🌎",
    pasos: [
      { id: "agachate", label: "Agáchate", img: "sismo-agachate.png", emoji: "🙇" },
      { id: "cubrete",  label: "Cúbrete",  img: "sismo-cubrete.png",  emoji: "🛡️" },
      { id: "sujetate", label: "Sujétate", img: "sismo-sujetate.png", emoji: "✊" },
    ] },
  { id: "ceniza", titulo: "Si cae ceniza, ¿qué me pongo?", themeEmoji: "🌋",
    pasos: [
      { id: "mascarilla", label: "Mascarilla", img: "ceniza-mascarilla.png", emoji: "😷" },
      { id: "gafas",      label: "Gafas",      img: "ceniza-gafas.png",      emoji: "🥽" },
      { id: "gorra",      label: "Gorra",      img: "ceniza-gorra.png",      emoji: "🧢" },
    ] },
  { id: "evacuar", titulo: "Para evacuar, ¿qué hago?", themeEmoji: "🚸",
    pasos: [
      { id: "calma",  label: "Mantén la calma",    img: "evacuar-calma.png",  emoji: "🧘" },
      { id: "camina", label: "Camina sin correr",  img: "evacuar-camina.png", emoji: "🚶" },
      { id: "punto",  label: "Punto de encuentro", img: "evacuar-punto.png",  emoji: "🚩" },
    ] },
];

// Geometría (lienzo 900×540). 3 casillas arriba, bandeja (desordenada) abajo, en 3 columnas.
const SLOT_CX = [280, 450, 620];   // centrado en el eje X del lienzo (450), no en la zona de juego
const SLOT_CY = 220;
const TRAY_CX = [280, 450, 620];
const TRAY_CY = 428;
const SLOT_W = 156, SLOT_H = 182;
const SLOT_HIT_PAD = 26;

function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; }
  return a;
}
function readRecent() {
  try { const a = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(a) ? a : []; }
  catch (e) { return []; }
}
function writeRecent(ids) {
  try {
    const prev = readRecent().filter((id) => ids.indexOf(id) === -1);
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.concat(prev).slice(0, RECENT_CAP)));
  } catch (e) { /* sin localStorage: sin anti-repetición, no crítico */ }
}
// Elige una secuencia evitando las recién vistas → al recargar/reiniciar sale OTRA.
function pickSequence() {
  const recent = readRecent();
  const fresh = shuffle(SEQUENCES.filter((s) => recent.indexOf(s.id) === -1));
  const stale = shuffle(SEQUENCES.filter((s) => recent.indexOf(s.id) !== -1));
  const seq = fresh.concat(stale)[0];
  writeRecent([seq.id]);
  return seq;
}
function buildRoundData() {
  const seq = pickSequence();
  const steps = {};
  seq.pasos.forEach((p, i) => { steps[p.id] = Object.assign({}, p, { order: i }); });
  return { seq, steps, cards: shuffle(seq.pasos.map((p) => p.id)) };
}

const GAME_CSS = `
@keyframes edBinBounce{ 0%{transform:translateY(0)} 35%{transform:translateY(-12px)} 100%{transform:translateY(0)} }
.ed-binBounce{ animation:edBinBounce .5s; }
@keyframes edCheckPop{ 0%{transform:scale(0)} 60%{transform:scale(1.2)} 100%{transform:scale(1)} }
.ed-checkPop{ animation:edCheckPop .34s cubic-bezier(.2,.9,.3,1.4); }
.ed-noselect, .ed-noselect *{ -webkit-user-select:none; -moz-user-select:none; -ms-user-select:none; user-select:none; -webkit-user-drag:none; -webkit-touch-callout:none; -webkit-tap-highlight-color:transparent; }
.ed-noselect img{ -webkit-user-drag:none; pointer-events:none; }
.ed-noselect::selection, .ed-noselect *::selection{ background:transparent; }
`;

// Frases de ánimo para el ¡UPS! (firmadas por el personaje), estilo EDINUN.
const ANIMOS = [
  "¡Casi! Sigue intentándolo.",
  "¡La próxima es tuya!",
  "Equivocarse también es aprender.",
  "¡Vamos, tú puedes!",
];

// Chips de tema (arriba, centrados) — permiten cambiar de tema SIN volver al Home.
// Cambiar es destructivo (se pierde el avance del tema) → pasa por modal de confirmación.
function TemaChipsBar({ app, setApp }) {
  const current = app.currentCategory;
  const levels = (typeof LEVELS_CFG !== "undefined" && LEVELS_CFG) || (window.LEVELS_CFG || []);
  const [pending, setPending] = useStateG(null);
  function confirmSwitch() {
    const cfg = levels.find((l) => l.id === pending);
    setPending(null);
    if (cfg) setApp((s) => ({ ...s, level: cfg.id, currentCategory: cfg.id, currentCatLabel: cfg.catLabel }));
  }
  return (
    <>
      <div style={{ position: "absolute", top: 14, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 6, zIndex: 6 }}>
        {levels.map((lv) => {
          const active = lv.id === current;
          return (
            <button key={lv.id} onClick={() => { if (lv.enabled && !active) setPending(lv.id); }} disabled={!lv.enabled}
              title={active ? "Tema actual" : (lv.enabled ? `Cambiar a "${lv.label}"` : "Próximamente")}
              style={{ padding: "5px 12px", borderRadius: 999, background: active ? lv.grad : "rgba(0,0,0,0.35)", color: active ? lv.ink : "rgba(252,233,168,0.85)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 11, letterSpacing: "0.02em", border: active ? "1px solid rgba(255,255,255,0.55)" : "1px solid rgba(242,194,96,0.35)", boxShadow: active ? "inset 0 1px 0 rgba(255,255,255,0.45), 0 0 12px rgba(255,255,255,0.18)" : "none", cursor: (lv.enabled && !active) ? "pointer" : "default", opacity: lv.enabled ? 1 : 0.55, whiteSpace: "nowrap" }}>
              {lv.label}
            </button>
          );
        })}
      </div>
      {pending && (() => {
        const cfg = levels.find((l) => l.id === pending);
        if (!cfg) return null;
        return (
          <PortalToBody>
            <div onClick={() => setPending(null)} style={{ position: "fixed", inset: 0, zIndex: 1100, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
              <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 460, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(148,120,255,0.3)" }}>
                <div className="ed-label" style={{ color: "#a78bfa", marginBottom: 6 }}>Cambiar de tema</div>
                <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Ir a "{cfg.label}"?</h2>
                <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder tu avance en este tema. No habrá reporte de esta sesión.</p>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                  <button className="ed-btn ed-btn-ghost" onClick={() => setPending(null)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                  <button className="ed-btn ed-btn-primary" onClick={confirmSwitch} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, CAMBIAR</button>
                </div>
              </div>
            </div>
          </PortalToBody>
        );
      })()}
    </>
  );
}

function OrdenarGame({ app, setApp, go }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];

  const rootRef = useRefG(null);
  const slotRefs = useRefG([null, null, null]);

  const initRef = useRefG(null);
  if (!initRef.current) initRef.current = buildRoundData();
  const { seq, steps, cards } = initRef.current;

  const [slots, setSlots] = useStateG([null, null, null]);   // slotIndex -> cardId
  const [dragId, setDragId] = useStateG(null);
  const [dragXY, setDragXY] = useStateG({ x: 0, y: 0 });
  const [verdict, setVerdict] = useStateG(null);   // slotIndex -> 'ok' | 'wrong'
  const [done, setDone] = useStateG(false);
  const [confirmingExit, setConfirmingExit] = useStateG(false);
  const [confirmingRestart, setConfirmingRestart] = useStateG(false);

  const started = useRefG(Date.now());
  const firstDone = useRefG(false);
  const logRef = useRefG([]);
  const dragRef = useRefG(null);

  function trayIndexOf(id) { return cards.indexOf(id); }
  function restPos(id) {
    const si = slots.indexOf(id);
    if (si !== -1) return { x: SLOT_CX[si], y: SLOT_CY };
    const ti = trayIndexOf(id);
    return { x: TRAY_CX[ti] != null ? TRAY_CX[ti] : 450, y: TRAY_CY };
  }

  function onPointerDown(e, id) {
    if (done || verdict) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    const rect = rootRef.current ? rootRef.current.getBoundingClientRect() : { width: 900 };
    const scale = rect.width / 900 || 1;
    const cur = restPos(id);
    dragRef.current = { id, sx: e.clientX, sy: e.clientY, cx: cur.x, cy: cur.y, scale, moved: false };
    setDragId(id); setDragXY(cur);
    if (!firstDone.current) { firstDone.current = true; if (typeof markFirstAttempt === "function") markFirstAttempt(); }
  }
  function onPointerMove(e) {
    const d = dragRef.current; if (!d) return;
    if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 4) d.moved = true;
    setDragXY({ x: d.cx + (e.clientX - d.sx) / d.scale, y: d.cy + (e.clientY - d.sy) / d.scale });
  }
  function onPointerUp(e) {
    const d = dragRef.current; if (!d) return;
    dragRef.current = null; setDragId(null);
    const id = d.id;
    let hit = -1;
    for (let i = 0; i < 3; i++) {
      const el = slotRefs.current[i]; if (!el) continue;
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left - SLOT_HIT_PAD && e.clientX <= r.right + SLOT_HIT_PAD &&
          e.clientY >= r.top - SLOT_HIT_PAD && e.clientY <= r.bottom + SLOT_HIT_PAD) { hit = i; break; }
    }
    if (hit !== -1) {
      setSlots((prev) => {
        const n = prev.slice();
        const from = n.indexOf(id);
        const occ = n[hit];
        if (from !== -1) n[from] = null;
        n[hit] = id;
        if (occ && occ !== id && from !== -1) n[from] = occ; // intercambio si venía de otra casilla
        return n;
      });
    } else if (d.moved) {
      setSlots((prev) => { const n = prev.slice(); const from = n.indexOf(id); if (from !== -1) n[from] = null; return n; });
    }
  }

  const allPlaced = slots.every((s) => s !== null);
  const placedCount = slots.filter((s) => s !== null).length;

  function onVerify() {
    if (!allPlaced || verdict || done) return;
    const vd = {};
    logRef.current = [];
    slots.forEach((cardId, i) => {
      const st = steps[cardId];
      const ok = st.order === i;
      vd[i] = ok ? "ok" : "wrong";
      logRef.current.push({ idx: i + 1, id: cardId, label: st.label, emoji: st.emoji, binLabel: `${i + 1}° lugar`, ok });
    });
    const aciertos = slots.filter((cardId, i) => steps[cardId].order === i).length;
    const perfecto = aciertos === 3;
    setVerdict(vd);
    setApp((s) => ({ ...s, stars: aciertos }));
    // 1) Verificación limpia (✓/✗ + revelar el correcto) ~3 s → 2) cartel ¡EXCELENTE!/¡UPS!
    //    → 3) reporte. (Patrón estándar EDINUN de los juegos de arrastrar.)
    const revealMs = perfecto ? 700 : 3000;
    const bannerMs = 1700;
    setTimeout(() => {
      if (perfecto) { setBanner("ok"); setBannerMsg(`+${aciertos} ⭐`); }
      else { setBanner("err"); setBannerMsg(ANIMOS[Math.floor(Math.random() * ANIMOS.length)]); }
    }, revealMs);
    setTimeout(() => {
        setApp((s) => ({
        ...s,
        lastResult: {
          category: seq.titulo, cols: ["Acción", "Lo pusiste en"], themeEmoji: seq.themeEmoji,
          praise: "¡aprendiste el orden correcto para cuidarte!",
          solved: aciertos, total: 3,
          time: Math.floor((Date.now() - started.current) / 1000),
          starsEarned: aDiez(aciertos, 3), starsMax: 10, log: logRef.current.slice(), success: true,
        },
      }));
      if (typeof incrementGamesCompleted === "function") incrementGamesCompleted();
      go("results");
    }, revealMs + bannerMs);
  }

  function confirmRestart() {
    setConfirmingRestart(false);
    initRef.current = buildRoundData();
    setSlots([null, null, null]); setDragId(null); setVerdict(null); setBanner(null); setBannerMsg(""); setDone(false);
    firstDone.current = false; dragRef.current = null; logRef.current = []; started.current = Date.now();
  }

  return (
    <div ref={rootRef} className="ed-noselect" style={{ position: "absolute", inset: 0, overflow: "hidden", WebkitTapHighlightColor: "transparent" }}>
      <style>{GAME_CSS}</style>
      <TemaChipsBar app={app} setApp={setApp} />

      {/* ── HUD ── */}
      <div style={{ position: "absolute", top: 10, left: 16, right: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <EdinunLogoMini size={64} />
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(242,194,96,0.45)", borderRadius: 999, padding: "6px 16px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em" }}>
          📋 {placedCount} / 3
        </div>
      </div>

      {/* ── Enunciado (QUÉ) — más abajo que el estándar (top 44-46) a pedido de la
           autora: las casillas empiezan en y≈112 y quedaba un hueco arriba ── */}
      <div style={{ position: "absolute", left: 150, right: 150, top: 76, textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 20, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.55)", pointerEvents: "none" }}>
        {seq.titulo} <span style={{ color: "#fce9a8" }}>Ordena del 1 al 3.</span>
      </div>

      {/* ── 3 casillas numeradas ── */}
      {[0, 1, 2].map((i) => {
        const v = verdict && verdict[i];
        const correctStep = seq.pasos[i];
        return (
          <div key={i} ref={(el) => { slotRefs.current[i] = el; }}
            style={{ position: "absolute", left: SLOT_CX[i], top: SLOT_CY, transform: "translate(-50%,-50%)", width: SLOT_W, height: SLOT_H, borderRadius: 18,
              border: v === "ok" ? "3px solid #2ecc71" : v === "wrong" ? "3px solid #e74c3c" : "3px dashed rgba(255,255,255,0.42)",
              background: "rgba(10,6,35,0.32)", zIndex: 2, pointerEvents: "none",
              boxShadow: v === "ok" ? "0 0 0 3px rgba(46,204,113,0.22)" : "none" }}>
            {v === "wrong" && (
              // El div de fuera POSICIONA y el de dentro ANIMA: si se juntan, el keyframe
              // de ed-checkPop (transform:scale) pisa al translateX y el reveal da un salto.
              <div style={{ position: "absolute", left: "50%", top: "calc(100% + 12px)", transform: "translateX(-50%)", zIndex: 5 }}>
                <div className="ed-checkPop" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, letterSpacing: "0.03em", color: "#8affcf", textShadow: "0 1px 3px rgba(0,0,0,0.7)" }}>
                    <span style={{ width: 17, height: 17, borderRadius: "50%", background: "#2ecc71", color: "#fff", fontSize: 12, fontWeight: 900, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: "0 1px 3px rgba(0,0,0,0.4)" }}>✓</span>
                    Aquí va
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 7, width: 150, background: "linear-gradient(180deg,#eafff4,#c6f3dd)", border: "2px solid #2ecc71", borderRadius: 13, padding: "5px 8px", boxShadow: "0 5px 12px rgba(0,0,0,0.32)" }}>
                    <img src={`assets/${correctStep.img}`} alt={correctStep.label} draggable="false" style={{ width: 46, height: 46, objectFit: "contain", flexShrink: 0, pointerEvents: "none" }} />
                    <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 13, color: "#0b3a2d", lineHeight: 1.08, textAlign: "left" }}>{correctStep.label}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        );
      })}

      {/* ── Tarjetas (bandeja abajo / colocadas en su casilla) ── */}
      {cards.map((id) => {
        const st = steps[id];
        const dragging = dragId === id;
        const pos = dragging ? dragXY : restPos(id);
        const si = slots.indexOf(id);
        const v = verdict && si !== -1 ? verdict[si] : null;
        const locked = done || !!verdict;
        return (
          <div key={id}
            onPointerDown={(e) => onPointerDown(e, id)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onDragStart={(e) => e.preventDefault()}
            style={{ position: "absolute", left: pos.x, top: pos.y, transform: "translate(-50%,-50%)",
              width: 150, zIndex: dragging ? 60 : (si !== -1 ? 12 : 15), touchAction: "none",
              cursor: locked ? "default" : (dragging ? "grabbing" : "grab"),
              transition: dragging ? "none" : "left 0.18s ease, top 0.18s ease",
              filter: dragging ? "drop-shadow(0 10px 12px rgba(0,0,0,0.4))" : "drop-shadow(0 5px 7px rgba(0,0,0,0.3))" }}>
            <div style={{ position: "relative", background: "linear-gradient(180deg, rgba(255,255,255,0.97), rgba(224,231,242,0.97))", borderRadius: 16, border: "2px solid rgba(255,255,255,0.9)", padding: "8px 6px 6px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <img src={`assets/${st.img}`} alt={st.label} draggable="false" style={{ width: 124, height: 124, objectFit: "contain", display: "block", pointerEvents: "none" }} />
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 13, color: "#1a1030", textAlign: "center", lineHeight: 1.05 }}>{st.label}</div>
              {v === "ok" && (<div className="ed-checkPop" style={{ position: "absolute", top: -8, right: -8, width: 26, height: 26, borderRadius: "50%", background: "#2ecc71", color: "#fff", fontWeight: 900, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff", boxShadow: "0 2px 5px rgba(0,0,0,0.4)" }}>✓</div>)}
              {v === "wrong" && (<div className="ed-checkPop" style={{ position: "absolute", top: -8, right: -8, width: 26, height: 26, borderRadius: "50%", background: "#e74c3c", color: "#fff", fontWeight: 900, fontSize: 15, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff", boxShadow: "0 2px 5px rgba(0,0,0,0.4)" }}>✗</div>)}
            </div>
          </div>
        );
      })}

      {/* ── Números de casilla (1·2·3) — capa POR ENCIMA de las tarjetas ── */}
      {[0, 1, 2].map((i) => (
        <div key={`num-${i}`} style={{ position: "absolute", left: SLOT_CX[i], top: SLOT_CY - SLOT_H / 2, transform: "translate(-50%,-50%)", width: 34, height: 34, borderRadius: "50%", background: "linear-gradient(180deg,#fce9a8,#d9a441)", color: "#3a2608", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid rgba(255,255,255,0.9)", boxShadow: "0 2px 5px rgba(0,0,0,0.4)", zIndex: 40, pointerEvents: "none" }}>{i + 1}</div>
      ))}

      {/* ── Personaje guía + bocadillo (izquierda, tamaño estándar EDINUN) ── */}
      <div style={{ position: "absolute", left: 8, bottom: 78, width: 220, pointerEvents: "none", textAlign: "center" }}>
        <div className="ed-float-soft" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: 176, background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "10px 14px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fce9a8", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
            Arrastra las tarjetas.
            <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "10px solid rgba(20,12,55,0.95)", filter: "drop-shadow(0 1px 0 rgba(242,194,96,0.55))" }} />
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", width: 140, height: 16, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(242,194,96,0.45), transparent 70%)", filter: "blur(5px)" }} />
          <char.Component size={186} floating />
        </div>
        <div style={{ marginTop: -2, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{char.name}</div>
      </div>

      {/* ── Acciones (derecha) ── */}
      <div style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, width: 150 }}>
        <button className="ed-btn ed-btn-verify" onClick={onVerify} disabled={!allPlaced || !!verdict}
          style={{ height: 56, fontSize: 16, fontWeight: 800, letterSpacing: "0.04em", opacity: (allPlaced && !verdict) ? 1 : 0.5, cursor: (allPlaced && !verdict) ? "pointer" : "not-allowed" }}>
          ¡VERIFICAR!
        </button>
        <button className="ed-btn ed-btn-restart" onClick={() => setConfirmingRestart(true)} style={{ fontSize: 14, height: 48, fontWeight: 800, letterSpacing: "0.04em" }}>REINICIAR</button>
        <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(true)} style={{ fontSize: 14, height: 48, fontWeight: 800, letterSpacing: "0.04em" }}>SALIR</button>
      </div>

      {/* ── Banner ── */}

      {/* ── Modal SALIR ── */}
      {confirmingExit && (
        <PortalToBody>
          <div onClick={() => setConfirmingExit(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(255,107,107,0.3)" }}>
              <div className="ed-label" style={{ color: "#ff8b8b", marginBottom: 6 }}>Salir del juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Volver al inicio?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder tu avance.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(false)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                <button className="ed-btn ed-btn-primary" onClick={() => { setConfirmingExit(false); go("home"); }} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, SALIR</button>
              </div>
            </div>
          </div>
        </PortalToBody>
      )}

      {/* ── Modal REINICIAR ── */}
      {confirmingRestart && (
        <PortalToBody>
          <div onClick={() => setConfirmingRestart(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(155,123,232,0.3)" }}>
              <div className="ed-label" style={{ color: "#c4a8ff", marginBottom: 6 }}>Reiniciar juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Empezar de nuevo?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Sale otra secuencia para ordenar.</p>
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

// ─────────────────────────────────────────────────────────────
// TEMA 2 · "Amigos y compañeros" (categoría "convivencia", 6 años).
// Mecánica CLASIFICAR: 4 tarjetas de acciones (de un banco de 8 con anti-repetición FIFO
// → al reiniciar salen otras) se arrastran desde la bandeja (2×2, arriba) a 2 cajas:
// 😊 Está bien / 😞 No está bien (abajo). El reparto NO es fijo: puede ser 1+3, 2+2 o 3+1
// (garantizando ≥1 de cada tipo para que ninguna caja quede vacía).
// Con las 4 puestas se habilita ¡VERIFICAR!: ✓ en aciertos; en los errores ✗ + flecha
// hacia la caja correcta, dejando la tarjeta DONDE la puso el niño (invariante EDINUN:
// revelar el correcto sin ocultar lo que eligió). Geometría heredada del juego de basura.
// ─────────────────────────────────────────────────────────────
const CONV_RECENT_KEY = "edinun_juego4_convivencia_recientes_v1";
const CONV_RECENT_CAP = 4;
const CONV_PER_ROUND = 4;  // 4 tarjetas por partida; el reparto NO es fijo (1+3, 2+2 o 3+1)

const CONV_CARDS = [
  { id: "compartir", label: "Compartir",        img: "conviv-compartir.png", emoji: "🖍️", bien: true },
  { id: "ayudar",    label: "Ayudar",           img: "conviv-ayudar.png",    emoji: "🤝", bien: true },
  { id: "turno",     label: "Esperar mi turno", img: "conviv-turno.png",     emoji: "🧍", bien: true },
  { id: "saludar",   label: "Saludar",          img: "conviv-saludar.png",   emoji: "👋", bien: true },
  { id: "burla",     label: "Burlarse",         img: "conviv-burla.png",     emoji: "😢", bien: false },
  { id: "empujar",   label: "Empujar",          img: "conviv-empujar.png",   emoji: "💢", bien: false },
  { id: "gritar",    label: "Gritar",           img: "conviv-gritar.png",    emoji: "😠", bien: false },
  { id: "quitar",    label: "Quitar las cosas", img: "conviv-quitar.png",    emoji: "✋", bien: false },
];

// Caja 0 = "Está bien" (izquierda) · Caja 1 = "No está bien" (derecha).
const CONV_BOXES = [
  { id: "bien", titulo: "Está bien",    emoji: "😊", color: "#2ecc71" },
  { id: "mal",  titulo: "No está bien", emoji: "😞", color: "#e74c3c" },
];

// Geometría (lienzo 900×540). Bandeja arriba (2×3) · cajas abajo, centradas en x=450.
// Bandeja 2×2 arriba (4 tarjetas GRANDES) · cajas abajo, bajitas (caben las 4 en
// una sola fila de miniaturas, así que no hacen falta 2 filas → sobra alto arriba).
const CONV_CARD_W = 142, CONV_CARD_IMG = 130;
const CONV_GRID_X = [375, 525];
const CONV_GRID_Y = [165, 330];
const CONV_BOX_CX = [335, 565];
const CONV_BOX_TOP = 420;
const CONV_BOX_W = 210, CONV_BOX_H = 90;
const CONV_BOX_HIT_PAD = 24;
const CONV_THUMB = 46;

// Posición de una tarjeta ya soltada: miniatura dentro de la caja, 1 fila de hasta 4.
// La fila se CENTRA según cuántas haya en esa caja (n): con 1 va al medio, con 3
// reparte -50/0/+50, etc. Al añadir/quitar, las demás se re-centran solas (hay
// transition en left/top). El +62 deja libre el rótulo (😊 Está bien) de arriba.
function convThumbPos(bi, k, n) {
  return { x: CONV_BOX_CX[bi] + (k - (n - 1) / 2) * 50, y: CONV_BOX_TOP + 62 };
}

function convReadRecent() {
  try { const a = JSON.parse(localStorage.getItem(CONV_RECENT_KEY) || "[]"); return Array.isArray(a) ? a : []; }
  catch (e) { return []; }
}
function convWriteRecent(ids) {
  try {
    const prev = convReadRecent().filter((id) => ids.indexOf(id) === -1);
    localStorage.setItem(CONV_RECENT_KEY, JSON.stringify(ids.concat(prev).slice(0, CONV_RECENT_CAP)));
  } catch (e) { /* sin localStorage: sin anti-repetición, no crítico */ }
}
// Toma n de un grupo priorizando las que NO salieron la partida pasada.
function convPick(pool, n, recent) {
  const fresh = shuffle(pool.filter((c) => recent.indexOf(c.id) === -1));
  const stale = shuffle(pool.filter((c) => recent.indexOf(c.id) !== -1));
  return fresh.concat(stale).slice(0, n);
}
// Reparto al azar y NO fijo: puede salir 1+3, 2+2 o 3+1. Se garantiza al menos
// 1 de cada tipo para que ninguna caja quede vacía (seguiría siendo clasificar).
function convBuildRound() {
  const recent = convReadRecent();
  const nBuenas = 1 + Math.floor(Math.random() * (CONV_PER_ROUND - 1)); // 1..3
  const buenas = convPick(CONV_CARDS.filter((c) => c.bien), nBuenas, recent);
  const malas  = convPick(CONV_CARDS.filter((c) => !c.bien), CONV_PER_ROUND - nBuenas, recent);
  const picked = buenas.concat(malas);
  convWriteRecent(picked.map((c) => c.id));
  const byId = {};
  picked.forEach((c) => { byId[c.id] = c; });
  return { byId, cards: shuffle(picked.map((c) => c.id)) };
}

function ClasificaGame({ app, setApp, go }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];

  const rootRef = useRefG(null);
  const boxRefs = useRefG([null, null]);

  const initRef = useRefG(null);
  if (!initRef.current) initRef.current = convBuildRound();
  const { byId, cards } = initRef.current;

  const [placed, setPlaced] = useStateG({});   // cardId -> 0 | 1 (índice de caja)
  const [dragId, setDragId] = useStateG(null);
  const [dragXY, setDragXY] = useStateG({ x: 0, y: 0 });
  const [verdict, setVerdict] = useStateG(null);   // cardId -> 'ok' | 'wrong'
  const [banner, setBanner] = useStateG(null);
  const [bannerMsg, setBannerMsg] = useStateG("");
  const [confirmingExit, setConfirmingExit] = useStateG(false);
  const [confirmingRestart, setConfirmingRestart] = useStateG(false);

  const started = useRefG(Date.now());
  const firstDone = useRefG(false);
  const logRef = useRefG([]);
  const dragRef = useRefG(null);

  function restPos(id) {
    const bi = placed[id];
    // En la CORRECCIÓN las tarjetas vuelven a la bandeja a tamaño GRANDE (aprovechando
    // el hueco) para poder mirar bien la escena; el chip de cada una dice en qué caja
    // la puso el niño y, si falló, a cuál iba.
    if (bi != null && !verdict) {
      // Las que están en ESA caja, en el orden estable de la bandeja → hueco + centrado.
      const inBox = cards.filter((c) => placed[c] === bi);
      return convThumbPos(bi, Math.max(0, inBox.indexOf(id)), inBox.length);
    }
    const ti = cards.indexOf(id);
    const col = ti % 2, row = Math.floor(ti / 2);
    return { x: CONV_GRID_X[col] != null ? CONV_GRID_X[col] : 450, y: CONV_GRID_Y[row] != null ? CONV_GRID_Y[row] : 165 };
  }

  function onPointerDown(e, id) {
    if (verdict) return;
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* noop */ }
    const rect = rootRef.current ? rootRef.current.getBoundingClientRect() : { width: 900 };
    const scale = rect.width / 900 || 1;
    const cur = restPos(id);
    dragRef.current = { id, sx: e.clientX, sy: e.clientY, cx: cur.x, cy: cur.y, scale, moved: false };
    setDragId(id); setDragXY(cur);
    if (!firstDone.current) { firstDone.current = true; if (typeof markFirstAttempt === "function") markFirstAttempt(); }
  }
  function onPointerMove(e) {
    const d = dragRef.current; if (!d) return;
    if (Math.abs(e.clientX - d.sx) + Math.abs(e.clientY - d.sy) > 4) d.moved = true;
    setDragXY({ x: d.cx + (e.clientX - d.sx) / d.scale, y: d.cy + (e.clientY - d.sy) / d.scale });
  }
  function onPointerUp(e) {
    const d = dragRef.current; if (!d) return;
    dragRef.current = null; setDragId(null);
    const id = d.id;
    let hit = -1;
    for (let i = 0; i < 2; i++) {
      const el = boxRefs.current[i]; if (!el) continue;
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left - CONV_BOX_HIT_PAD && e.clientX <= r.right + CONV_BOX_HIT_PAD &&
          e.clientY >= r.top - CONV_BOX_HIT_PAD && e.clientY <= r.bottom + CONV_BOX_HIT_PAD) { hit = i; break; }
    }
    if (hit !== -1) setPlaced((prev) => Object.assign({}, prev, { [id]: hit }));
    else if (d.moved) setPlaced((prev) => { const n = Object.assign({}, prev); delete n[id]; return n; });
  }

  const placedCount = cards.filter((id) => placed[id] != null).length;
  const allPlaced = placedCount === cards.length;

  function onVerify() {
    if (!allPlaced || verdict) return;
    const vd = {};
    logRef.current = [];
    cards.forEach((id, i) => {
      const c = byId[id];
      const ok = (placed[id] === 0) === !!c.bien;
      vd[id] = ok ? "ok" : "wrong";
      logRef.current.push({ idx: i + 1, id, label: c.label, emoji: c.emoji, binLabel: CONV_BOXES[placed[id]].titulo, ok });
    });
    const aciertos = cards.filter((id) => vd[id] === "ok").length;
    const perfecto = aciertos === cards.length;
    setVerdict(vd);
    setApp((s) => ({ ...s, stars: aciertos }));
    // Verificación limpia (✓/✗ + flecha al correcto) → cartel → reporte. Patrón EDINUN.
    const revealMs = perfecto ? 700 : 3000;
    const bannerMs = 1700;
    setTimeout(() => {
      if (perfecto) { setBanner("ok"); setBannerMsg(`+${aciertos} ⭐`); }
      else { setBanner("err"); setBannerMsg(ANIMOS[Math.floor(Math.random() * ANIMOS.length)]); }
    }, revealMs);
    setTimeout(() => {
      setBanner(null); setBannerMsg("");
      setApp((s) => ({
        ...s,
        lastResult: {
          category: "Amigos y compañeros", cols: ["Acción", "Lo pusiste en"], themeEmoji: "🤝",
          praise: "¡aprendiste a tratar bien a tus amigos!",
          solved: aciertos, total: cards.length,
          time: Math.floor((Date.now() - started.current) / 1000),
          starsEarned: aDiez(aciertos, cards.length), starsMax: 10, log: logRef.current.slice(), success: true,
        },
      }));
      if (typeof incrementGamesCompleted === "function") incrementGamesCompleted();
      go("results");
    }, revealMs + bannerMs);
  }

  function confirmRestart() {
    setConfirmingRestart(false);
    initRef.current = convBuildRound();
    setPlaced({}); setDragId(null); setVerdict(null); setBanner(null); setBannerMsg("");
    firstDone.current = false; dragRef.current = null; logRef.current = []; started.current = Date.now();
  }

  return (
    <div ref={rootRef} className="ed-noselect" style={{ position: "absolute", inset: 0, overflow: "hidden", WebkitTapHighlightColor: "transparent" }}>
      <style>{GAME_CSS}</style>
      <TemaChipsBar app={app} setApp={setApp} />

      {/* ── HUD ── */}
      <div style={{ position: "absolute", top: 10, left: 16, right: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <EdinunLogoMini size={64} />
        <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(242,194,96,0.45)", borderRadius: 999, padding: "6px 16px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em" }}>
          📋 {placedCount} / {cards.length}
        </div>
      </div>

      {/* ── Enunciado (QUÉ) ── */}
      <div style={{ position: "absolute", left: 150, right: 150, top: 46, textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 20, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.55)", pointerEvents: "none" }}>
        Las siguientes acciones <span style={{ color: "#fce9a8" }}>¿están bien o no?</span>
      </div>

      {/* ── 2 cajas ── */}
      {[0, 1].map((i) => {
        const box = CONV_BOXES[i];
        // Durante el reveal, la caja se ilumina si le faltaban tarjetas que van aquí.
        const missing = verdict && cards.some((id) => verdict[id] === "wrong" && ((byId[id].bien ? 0 : 1) === i));
        return (
          <div key={box.id} ref={(el) => { boxRefs.current[i] = el; }}
            style={{ position: "absolute", left: CONV_BOX_CX[i], top: CONV_BOX_TOP, transform: "translateX(-50%)", width: CONV_BOX_W, height: CONV_BOX_H, borderRadius: 18,
              border: `3px solid ${box.color}`, background: "rgba(10,6,35,0.42)", zIndex: 2, pointerEvents: "none",
              boxShadow: missing ? `0 0 0 4px ${box.color}55, 0 0 22px ${box.color}88` : "none",
              transition: "box-shadow 0.25s ease" }}>
            <div style={{ position: "absolute", top: 6, left: 0, right: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 5, fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: box.color, letterSpacing: "0.02em", textShadow: "0 1px 3px rgba(0,0,0,0.7)" }}>
              <span style={{ fontSize: 15 }}>{box.emoji}</span> {box.titulo}
            </div>
          </div>
        );
      })}

      {/* ── Tarjetas (bandeja arriba / miniatura dentro de la caja) ── */}
      {cards.map((id) => {
        const c = byId[id];
        const dragging = dragId === id;
        const isPlaced = placed[id] != null;
        const pos = dragging ? dragXY : restPos(id);
        const v = verdict ? verdict[id] : null;
        const mini = isPlaced && !dragging && !verdict;   // en la caja → miniatura; al corregir vuelve grande
        const correctBox = c.bien ? 0 : 1;
        return (
          <div key={id}
            onPointerDown={(e) => onPointerDown(e, id)}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
            onDragStart={(e) => e.preventDefault()}
            style={{ position: "absolute", left: pos.x, top: pos.y, transform: "translate(-50%,-50%)",
              width: mini ? CONV_THUMB : CONV_CARD_W, zIndex: dragging ? 60 : (mini ? 12 : 15), touchAction: "none",
              cursor: verdict ? "default" : (dragging ? "grabbing" : "grab"),
              transition: dragging ? "none" : "left 0.18s ease, top 0.18s ease, width 0.18s ease",
              filter: dragging ? "drop-shadow(0 10px 12px rgba(0,0,0,0.4))" : "drop-shadow(0 5px 7px rgba(0,0,0,0.3))" }}>
            <div style={{ position: "relative", background: "linear-gradient(180deg, rgba(255,255,255,0.97), rgba(224,231,242,0.97))", borderRadius: mini ? 9 : 14, border: v === "ok" ? "2px solid #2ecc71" : v === "wrong" ? "2px solid #e74c3c" : "2px solid rgba(255,255,255,0.9)", padding: mini ? 2 : "6px 6px 4px", display: "flex", flexDirection: "column", alignItems: "center", gap: 2 }}>
              <img src={`assets/${c.img}`} alt={c.label} draggable="false" style={{ width: mini ? 40 : CONV_CARD_IMG, height: mini ? 40 : CONV_CARD_IMG, objectFit: "cover", borderRadius: mini ? 7 : 10, display: "block", pointerEvents: "none" }} />
              {!mini && (<div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 13, color: "#1a1030", textAlign: "center", lineHeight: 1.05 }}>{c.label}</div>)}
              {v === "ok" && (<div className="ed-checkPop" style={{ position: "absolute", top: -7, right: -7, width: 21, height: 21, borderRadius: "50%", background: "#2ecc71", color: "#fff", fontWeight: 900, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff", boxShadow: "0 2px 5px rgba(0,0,0,0.4)" }}>✓</div>)}
              {v === "wrong" && (<div className="ed-checkPop" style={{ position: "absolute", top: -7, right: -7, width: 21, height: 21, borderRadius: "50%", background: "#e74c3c", color: "#fff", fontWeight: 900, fontSize: 12, display: "flex", alignItems: "center", justifyContent: "center", border: "2px solid #fff", boxShadow: "0 2px 5px rgba(0,0,0,0.4)" }}>✗</div>)}
              {/* Reveal: chip al pie de la tarjeta GRANDE. Si acertó, confirma la caja;
                  si falló, muestra la que eligió (apagada) ➜ la correcta (invariante:
                  revelar el correcto SIN ocultar lo que eligió el niño). */}
              {v && !mini && (
                // top:112 = apoyado sobre el borde inferior de la imagen (que va de 6 a 136),
                // así NO tapa el nombre de la acción que va debajo.
                <div style={{ position: "absolute", top: 112, left: "50%", transform: "translateX(-50%)", zIndex: 6 }}>
                  <div className="ed-checkPop" style={{ display: "flex", alignItems: "center", gap: 3, background: "rgba(10,6,35,0.96)", border: `1.5px solid ${v === "ok" ? "#2ecc71" : "#e74c3c"}`, borderRadius: 999, padding: "2px 7px", whiteSpace: "nowrap", boxShadow: "0 3px 8px rgba(0,0,0,0.4)" }}>
                    {v === "ok" ? (
                      <>
                        <span style={{ fontSize: 13 }}>{CONV_BOXES[correctBox].emoji}</span>
                        <span style={{ fontFamily: "var(--ed-font-display)", fontSize: 10, fontWeight: 800, color: "#8affcf" }}>{CONV_BOXES[correctBox].titulo}</span>
                      </>
                    ) : (
                      <>
                        <span style={{ fontSize: 12, filter: "grayscale(1)", opacity: 0.5 }}>{CONV_BOXES[placed[id]].emoji}</span>
                        <span style={{ fontSize: 11, fontWeight: 900, color: "#ffd27a" }}>➜</span>
                        <span style={{ fontSize: 13 }}>{CONV_BOXES[correctBox].emoji}</span>
                        <span style={{ fontFamily: "var(--ed-font-display)", fontSize: 10, fontWeight: 800, color: "#8affcf" }}>{CONV_BOXES[correctBox].titulo}</span>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* ── Al colocar las 4: aviso en el hueco de la bandeja (si no, queda un vacío
             raro y no se entiende que ya solo falta tocar ¡VERIFICAR!). ── */}
      {allPlaced && !verdict && (
        // OJO: el div de fuera POSICIONA (translate) y el de dentro ANIMA. Si se juntan,
        // el keyframe de ed-checkPop (transform:scale) pisa al translate y el aviso
        // aparece descentrado hasta que acaba la animación.
        <div style={{ position: "absolute", left: 450, top: 245, transform: "translate(-50%,-50%)", pointerEvents: "none", zIndex: 8 }}>
          <div className="ed-checkPop" style={{ background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "12px 20px", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08), 0 6px 16px rgba(0,0,0,0.35)" }}>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 19, color: "#fce9a8", lineHeight: 1.2 }}>¡Ya están todas!</div>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fff", marginTop: 3 }}>Ahora toca ¡VERIFICAR!</div>
          </div>
        </div>
      )}

      {/* ── Personaje guía + bocadillo (izquierda, tamaño estándar EDINUN) ── */}
      <div style={{ position: "absolute", left: 8, bottom: 78, width: 220, pointerEvents: "none", textAlign: "center" }}>
        <div className="ed-float-soft" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: 176, background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "10px 14px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fce9a8", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
            Arrastra las acciones según corresponda.
            <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "10px solid rgba(20,12,55,0.95)", filter: "drop-shadow(0 1px 0 rgba(242,194,96,0.55))" }} />
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", width: 140, height: 16, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(242,194,96,0.45), transparent 70%)", filter: "blur(5px)" }} />
          <char.Component size={186} floating />
        </div>
        <div style={{ marginTop: -2, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{char.name}</div>
      </div>

      {/* ── Acciones (derecha) ── */}
      <div style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, width: 150 }}>
        <button className="ed-btn ed-btn-verify" onClick={onVerify} disabled={!allPlaced || !!verdict}
          style={{ height: 56, fontSize: 16, fontWeight: 800, letterSpacing: "0.04em", opacity: (allPlaced && !verdict) ? 1 : 0.5, cursor: (allPlaced && !verdict) ? "pointer" : "not-allowed" }}>
          ¡VERIFICAR!
        </button>
        <button className="ed-btn ed-btn-restart" onClick={() => setConfirmingRestart(true)} style={{ fontSize: 14, height: 48, fontWeight: 800, letterSpacing: "0.04em" }}>REINICIAR</button>
        <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(true)} style={{ fontSize: 14, height: 48, fontWeight: 800, letterSpacing: "0.04em" }}>SALIR</button>
      </div>

      {/* ── Banner ── */}
      {banner && (
        <PortalToBody>
          <div style={{
            position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none",
            display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)", animation: "ed-pop-in 0.3s",
          }}>
            <div style={{
              fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700,
              fontSize: "clamp(56px, 11vmin, 120px)",
              color: banner === "ok" ? "#2ecc8f" : "#ff6b6b",
              textShadow: "0 4px 0 rgba(0,0,0,0.45), 0 0 60px currentColor", textAlign: "center",
            }}>
              {banner === "ok" ? "¡EXCELENTE!" : "¡UPS!"}
            </div>
            {bannerMsg && (
              <div style={{
                fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700,
                fontSize: "clamp(18px, 2.6vmin, 30px)",
                color: banner === "ok" ? "#fce9a8" : "#fff",
                background: "rgba(0,0,0,0.55)", padding: "8px 26px", borderRadius: 999,
                textShadow: "0 2px 6px rgba(0,0,0,0.6)", textAlign: "center",
              }}>
                {banner === "err" ? `${bannerMsg} — ${char.name}` : bannerMsg}
              </div>
            )}
          </div>
        </PortalToBody>
      )}

      {/* ── Modal SALIR ── */}
      {confirmingExit && (
        <PortalToBody>
          <div onClick={() => setConfirmingExit(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(255,107,107,0.3)" }}>
              <div className="ed-label" style={{ color: "#ff8b8b", marginBottom: 6 }}>Salir del juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Volver al inicio?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder tu avance.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(false)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                <button className="ed-btn ed-btn-primary" onClick={() => { setConfirmingExit(false); go("home"); }} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, SALIR</button>
              </div>
            </div>
          </div>
        </PortalToBody>
      )}

      {/* ── Modal REINICIAR ── */}
      {confirmingRestart && (
        <PortalToBody>
          <div onClick={() => setConfirmingRestart(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(155,123,232,0.3)" }}>
              <div className="ed-label" style={{ color: "#c4a8ff", marginBottom: 6 }}>Reiniciar juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Empezar de nuevo?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Salen otras acciones para clasificar.</p>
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

// ─────────────────────────────────────────────────────────────
// TEMA 3 · "Sistema educativo ecuatoriano" (categoría "sistemaeducativo", 13 años).
// 3 RONDAS ENCADENADAS con mecánicas distintas (patrón de juego-3 · Tema 2):
//   R1 AdivinaDatoRound     — deslizador: adivina la cifra. Puntúa por CERCANÍA.
//   R2 MitosDatosRound      — V/F contrarreloj con racha.
//   R3 CompletaTitularRound — arrastrar palabras a los huecos (con trampas).
// `Tema3Controller` monta cada ronda por turno (key) y acumula el log → reporte combinado.
//
// ⚠ TODAS las cifras y afirmaciones salen TEXTUALES del libro (láminas de la autora).
//   NO se inventa ningún dato: es material escolar. Para ampliar los bancos hay que
//   pedirle más datos a la autora, no deducirlos.
// ─────────────────────────────────────────────────────────────
const SE_CSS = `
.se-range{ -webkit-appearance:none; appearance:none; width:100%; height:16px; border-radius:999px;
  background:rgba(0,0,0,0.45); border:1px solid rgba(255,255,255,0.22); outline:none; }
.se-range::-webkit-slider-thumb{ -webkit-appearance:none; appearance:none; width:34px; height:34px;
  border-radius:50%; background:linear-gradient(180deg,#ffffff,#cfe4f7); border:3px solid #2a7fd7;
  box-shadow:0 4px 10px rgba(0,0,0,0.45); cursor:grab; }
.se-range:active::-webkit-slider-thumb{ cursor:grabbing; }
.se-range::-moz-range-thumb{ width:30px; height:30px; border-radius:50%;
  background:#ffffff; border:3px solid #2a7fd7; box-shadow:0 4px 10px rgba(0,0,0,0.45); cursor:grab; }
.se-range:disabled{ opacity:0.75; }
`;

// Formatea con coma decimal (es-EC).
function seFmt(v, dec) { return Number(v).toFixed(dec).replace(".", ","); }
// mm:ss para la pill ⏱ del HUD (igual que juego-3).
function seTime(s) { const m = Math.floor(s / 60), r = s % 60; return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`; }

// ── RONDA 1 · banco de datos (todos salen del libro) ──
// ⚠ Cada pregunta debe entenderse SOLA: el banco se baraja, así que no puede referirse
//   a otro dato ("ese máximo…") porque puede salir primera y quedar sin sentido.
//
// PUNTUACIÓN EXACTA (decisión de la autora): 2013 NO es acierto de 2014. Por eso todo
// `ans` tiene que ser CLAVABLE con el `step` del deslizador. Se quitó del banco el
// "3,98 % del PIB": con step 0,02 en un rango 0-10 son 500 posiciones y clavarlo
// arrastrando es imposible → habría sido siempre fallo.
const SE_DATOS = [
  { id: "pib_minimo", q: "¿Qué mínimo del PIB para educación manda la Constitución?",
    min: 0, max: 10, step: 0.1, dec: 1, unit: " %", ans: 6,
    nota: "La Constitución fija ese mínimo… y todavía no se alcanza." },
  { id: "pib_crece", q: "¿Cuánto debe crecer cada año el gasto en educación?",
    min: 0, max: 2, step: 0.05, dec: 2, unit: " % del PIB", ans: 0.5,
    nota: "Es un mandato de la Constitución (disposición transitoria)." },
  { id: "pib_max", q: "¿Cuál fue la máxima inversión en educación que alcanzó Ecuador?",
    min: 0, max: 10, step: 0.1, dec: 1, unit: " %", ans: 5.3,
    nota: "Fue en 2014; desde ahí bajó hasta 3,98 % en 2021." },
  { id: "anio_max", q: "¿En qué año Ecuador alcanzó su máxima inversión en educación?",
    min: 2000, max: 2024, step: 1, dec: 0, unit: "", ans: 2014,
    nota: "En 2014 el gasto llegó a 5,3 % del PIB." },
  { id: "horas", q: "En la zona rural de Azuay, ¿cuántas horas caminan los niños hasta su escuela?",
    min: 0, max: 4, step: 0.5, dec: 1, unit: " h", ans: 2,
    nota: "Ese camino afecta su aprendizaje y su permanencia en la escuela." },
  { id: "decada", q: "¿En qué década empezaron las luchas por el derecho a la educación?",
    min: 1950, max: 2010, step: 10, dec: 0, unit: "", ans: 1970,
    nota: "Fueron las luchas de 1970-1990; el acceso era limitado, sobre todo en el sector rural." },
];
const SE_DATOS_KEY = "edinun_juego4_se_datos_recientes_v1";
// 1 SOLA actividad por ronda (pedido de la autora): la ronda es una jugada, no una
// tanda. La variedad la da el banco + la anti-repetición (recuerda los últimos 4).
const SE_DATOS_POR_PARTIDA = 1;
const SE_DATOS_CAP = 4;

function sePickRecent(pool, n, key, cap) {
  let recent = [];
  try { const a = JSON.parse(localStorage.getItem(key) || "[]"); if (Array.isArray(a)) recent = a; } catch (e) { /* noop */ }
  const fresh = shuffle(pool.filter((x) => recent.indexOf(x.id) === -1));
  const stale = shuffle(pool.filter((x) => recent.indexOf(x.id) !== -1));
  const picked = fresh.concat(stale).slice(0, n);
  try {
    const prev = recent.filter((id) => picked.every((p) => p.id !== id));
    localStorage.setItem(key, JSON.stringify(picked.map((p) => p.id).concat(prev).slice(0, cap)));
  } catch (e) { /* sin localStorage: sin anti-repetición, no crítico */ }
  return picked;
}

// Chrome común de las 3 rondas. NO se inventa nada: copia la matriz fija de
// `.claude/skills/edinun-game-builder/references/estandar-visual.md` §1–§3, tal como
// la implementan las rondas del Tema 2 de juego-3 (chips 14 → Ronda 52 → enunciado 88).
// `overlay` = capa suelta HIJA DEL ROOT (fuera de la banda). Necesaria para lo que se
// posiciona en coords del LIENZO (p. ej. la palabra que se arrastra): dentro de la banda
// esas coords quedarían desplazadas 215/78 px.
function SEShell({ app, setApp, go, ronda, startedAt, enunciado, enunciadoG, bocadillo, actions, onRestart, rootRef, overlay, feedback, feedbackMsg, children }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];
  const [confirmingExit, setConfirmingExit] = useStateG(false);
  const [confirmingRestart, setConfirmingRestart] = useStateG(false);
  const [elapsed, setElapsed] = useStateG(0);

  useEffectG(() => {
    const t0 = startedAt || Date.now();
    const id = setInterval(() => setElapsed(Math.floor((Date.now() - t0) / 1000)), 500);
    return () => clearInterval(id);
  }, [startedAt]);

  return (
    <div ref={rootRef} className="ed-noselect" style={{ position: "absolute", inset: 0, overflow: "hidden", WebkitTapHighlightColor: "transparent" }}>
      <style>{GAME_CSS + SE_CSS}</style>
      <TemaChipsBar app={app} setApp={setApp} />

      {/* ── HUD (§1): logo 60 · pills ⏱ y ⭐ con el estilo fijo ── */}
      <div style={{ position: "absolute", top: 10, left: 16, right: 16, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12 }}>
        <EdinunLogoMini size={64} />
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.35)", borderRadius: 999, padding: "6px 12px", border: "1px solid rgba(242,194,96,0.4)", fontFamily: "var(--ed-font-mono)", fontSize: 13, color: "#fce9a8" }}>⏱ {seTime(elapsed)}</div>
          <div style={{ display: "flex", alignItems: "center", gap: 6, background: "rgba(0,0,0,0.35)", borderRadius: 999, padding: "6px 12px", border: "1px solid rgba(242,194,96,0.4)", fontFamily: "var(--ed-font-display)", fontWeight: 600, color: "#fce9a8" }}>⭐ {app.stars || 0}</div>
        </div>
      </div>

      {/* ── RONDA con dots (§1.1): top 52, ed-label, dots 11×11 ── */}
      <div style={{ position: "absolute", top: 52, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8 }}>
        <span className="ed-label" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>Ronda</span>
        {[0, 1, 2].map((i) => (
          <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", color: "#fce9a8",
            background: i < ronda ? "#fce9a8" : (i === ronda ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)"),
            boxShadow: i < ronda ? "0 0 8px currentColor" : "none" }} />
        ))}
      </div>

      {/* ── Banda central (§4): top 78 → bottom 22, left/right 215, space-evenly.
             El ENUNCIADO (QUÉ hacer) va DENTRO como primer hijo — así el reparto
             cubre toda la altura y no quedan huecos muertos (patrón de juego-3).
             El CÓMO va en el bocadillo. ── */}
      <div style={{ position: "absolute", top: 78, bottom: 22, left: 215, right: 215, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-evenly" }}>
        <div style={{ textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 20, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.55)", pointerEvents: "none" }}>
          {enunciado}{enunciadoG ? <span style={{ color: "#fce9a8" }}> {enunciadoG}</span> : null}
        </div>
        {children}
      </div>

      {overlay}

      {/* Personaje guía + bocadillo (CÓMO hacerlo) */}
      <div style={{ position: "absolute", left: 8, bottom: 78, width: 220, pointerEvents: "none", textAlign: "center" }}>
        <div className="ed-float-soft" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: 210, background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "10px 14px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fce9a8", textAlign: "center", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
            {bocadillo}
            <div style={{ position: "absolute", bottom: -10, left: "50%", transform: "translateX(-50%)", width: 0, height: 0, borderLeft: "9px solid transparent", borderRight: "9px solid transparent", borderTop: "10px solid rgba(20,12,55,0.95)", filter: "drop-shadow(0 1px 0 rgba(242,194,96,0.55))" }} />
          </div>
        </div>
        <div style={{ position: "relative", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "absolute", bottom: 14, left: "50%", transform: "translateX(-50%)", width: 140, height: 16, borderRadius: "50%", background: "radial-gradient(ellipse, rgba(242,194,96,0.45), transparent 70%)", filter: "blur(5px)" }} />
          <char.Component size={186} floating />
        </div>
        <div style={{ marginTop: -2, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, color: "#fce9a8", letterSpacing: "0.04em", textShadow: "0 2px 6px rgba(0,0,0,0.6)" }}>{char.name}</div>
      </div>

      {/* Acciones (§3). Sin botón primario → variante A (2 botones, 56/15);
          con ¡VERIFICAR! → variante B (56/16 + 48/14). */}
      <div style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, width: 150 }}>
        {actions}
        <button className="ed-btn ed-btn-restart" onClick={() => setConfirmingRestart(true)} style={{ fontSize: actions ? 14 : 15, height: actions ? 48 : 56, fontWeight: 800, letterSpacing: "0.04em" }}>REINICIAR</button>
        <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(true)} style={{ fontSize: actions ? 14 : 15, height: actions ? 48 : 56, fontWeight: 800, letterSpacing: "0.04em" }}>SALIR</button>
      </div>

      {/* Overlay ¡EXCELENTE! / ¡UPS! — estándar EDINUN: va en CADA ronda (como los Temas
          1 y 2 de este juego y las rondas del Tema 2 de juego-3). Copiado textual. */}
      {feedback && (
        <PortalToBody>
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)", animation: "ed-pop-in 0.3s" }}>
            <div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(56px, 11vmin, 120px)", color: feedback === "ok" ? "#2ecc8f" : "#ff6b6b", textShadow: "0 4px 0 rgba(0,0,0,0.45), 0 0 60px currentColor", textAlign: "center" }}>
              {feedback === "ok" ? "¡EXCELENTE!" : "¡UPS!"}
            </div>
            {feedbackMsg && (
              <div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(18px, 2.6vmin, 30px)", color: feedback === "ok" ? "#fce9a8" : "#fff", background: "rgba(0,0,0,0.55)", padding: "8px 26px", borderRadius: 999, textShadow: "0 2px 6px rgba(0,0,0,0.6)", textAlign: "center" }}>
                {feedback === "err" ? `${feedbackMsg} — ${char.name}` : feedbackMsg}
              </div>
            )}
          </div>
        </PortalToBody>
      )}

      {confirmingExit && (
        <PortalToBody>
          <div onClick={() => setConfirmingExit(false)} style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.62)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", animation: "ed-pop-in 0.18s", padding: 16 }}>
            <div onClick={(e) => e.stopPropagation()} className="ed-card" style={{ padding: 24, maxWidth: 440, textAlign: "center", boxShadow: "var(--ed-shadow-card), 0 0 40px rgba(255,107,107,0.3)" }}>
              <div className="ed-label" style={{ color: "#ff8b8b", marginBottom: 6 }}>Salir del juego</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Volver al inicio?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a perder tu avance.</p>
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
              <div className="ed-label" style={{ color: "#c4a8ff", marginBottom: 6 }}>Reiniciar tema</div>
              <h2 className="ed-h1" style={{ fontSize: 22, lineHeight: 1.15, marginBottom: 8 }}>¿Empezar de nuevo?</h2>
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vuelves a la Ronda 1 y salen otras preguntas.</p>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingRestart(false)} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SEGUIR JUGANDO</button>
                <button className="ed-btn ed-btn-primary" onClick={() => { setConfirmingRestart(false); onRestart(); }} style={{ height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>SÍ, REINICIAR</button>
              </div>
            </div>
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ── RONDA 1 · "¿Cuánto crees que…?" (deslizador, puntúa por cercanía) ──
function AdivinaDatoRound({ app, setApp, go, ronda, startedAt, onDone, onRestart }) {
  const initRef = useRefG(null);
  if (!initRef.current) initRef.current = sePickRecent(SE_DATOS, SE_DATOS_POR_PARTIDA, SE_DATOS_KEY, SE_DATOS_CAP);
  const datos = initRef.current;

  const d = datos[0];   // 1 sola actividad por ronda
  const [val, setVal] = useStateG(() => Math.round(((d.min + d.max) / 2) / d.step) * d.step);
  const [shown, setShown] = useStateG(false);   // ya confirmó → se revela
  const [feedback, setFeedback] = useStateG(null);
  const [feedbackMsg, setFeedbackMsg] = useStateG("");
  const logRef = useRefG([]);
  const firstDone = useRefG(false);

  // EXACTO: hay que caer en la muesca correcta. Se compara con medio `step` y no con
  // `=== 0` porque el deslizador calcula el valor como min + n*step y la coma flotante
  // devuelve cosas como 5.300000000000001 → un `=== 0` fallaría siempre.
  const ok = Math.abs(val - d.ans) < d.step / 2;

  function confirmar() {
    if (shown) return;
    if (!firstDone.current) { firstDone.current = true; if (typeof markFirstAttempt === "function") markFirstAttempt(); }
    logRef.current.push({
      id: d.id, label: d.q, emoji: "🎯",
      binLabel: `dijiste ${seFmt(val, d.dec)}${d.unit} · real ${seFmt(d.ans, d.dec)}${d.unit}`,
      ok,
    });
    setShown(true);
    // reveal (deja leer el dato real) → overlay ¡EXCELENTE!/¡UPS! → avanza SOLA
    // (§6: "en quiz, avanzar automático"; no hay botón SIGUIENTE en el estándar).
    const revealMs = ok ? 1800 : 2600;
    setTimeout(() => {
      if (ok) { setFeedback("ok"); setFeedbackMsg("+1 ⭐"); }
      else { setFeedback("err"); setFeedbackMsg(ANIMOS[Math.floor(Math.random() * ANIMOS.length)]); }
    }, revealMs);
    setTimeout(() => { setFeedback(null); setFeedbackMsg(""); onDone(logRef.current.slice()); }, revealMs + 1700);
  }

  const pct = ((val - d.min) / (d.max - d.min)) * 100;
  const ansPct = ((d.ans - d.min) / (d.max - d.min)) * 100;

  return (
    <SEShell app={app} setApp={setApp} go={go} ronda={ronda || 0} startedAt={startedAt} onRestart={onRestart}
      enunciado={d.q} enunciadoG=""
      bocadillo="Mueve el deslizador."
      feedback={feedback} feedbackMsg={feedbackMsg}
      actions={
        <button className="ed-btn ed-btn-verify" onClick={confirmar} disabled={shown}
          style={{ height: 56, fontSize: 16, fontWeight: 800, letterSpacing: "0.04em", opacity: shown ? 0.5 : 1, cursor: shown ? "not-allowed" : "pointer" }}>
          ¡VERIFICAR!
        </button>
      }
    >
      {/* Sin imágenes (decisión de la autora). La banda y el enunciado los pone SEShell. */}
      <>
        {/* Marcador: "Tu respuesta: N" */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 10, background: "rgba(0,0,0,0.42)", border: `2px solid ${shown ? (ok ? "#2ecc71" : "#e74c3c") : "rgba(126,200,255,0.6)"}`, borderRadius: 999, padding: "12px 34px", boxShadow: "0 5px 14px rgba(0,0,0,0.35)" }}>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 17, color: "#bfe4ff" }}>Tu respuesta:</span>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 42, lineHeight: 1, color: shown ? (ok ? "#6ef0a8" : "#ff9b9b") : "#fff" }}>{seFmt(val, d.dec)}</span>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 19, color: "#bfe4ff" }}>{d.unit.trim()}</span>
        </div>

        {/* Deslizador */}
        <div style={{ width: "100%" }}>
          <div style={{ position: "relative" }}>
            <input className="se-range" type="range" min={d.min} max={d.max} step={d.step} value={val}
              disabled={shown}
              onChange={(e) => setVal(parseFloat(e.target.value))} />
            {shown && (
              <div style={{ position: "absolute", left: `${ansPct}%`, top: -9, transform: "translateX(-50%)", pointerEvents: "none" }}>
                <div style={{ width: 4, height: 34, borderRadius: 2, background: "#2ecc71", boxShadow: "0 0 10px rgba(46,204,113,0.9)" }} />
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontFamily: "var(--ed-font-mono)", fontSize: 11, color: "#bfe4ff" }}>
            <span>{seFmt(d.min, d.dec)}{d.unit}</span>
            <span>{seFmt(d.max, d.dec)}{d.unit}</span>
          </div>
        </div>

        {/* Reveal (solo tras verificar) */}
        {shown && (
          <div className="ed-checkPop" style={{ width: "100%", background: "rgba(10,6,35,0.9)", border: `2px solid ${ok ? "#2ecc71" : "#e74c3c"}`, borderRadius: 14, padding: "11px 14px", textAlign: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 16, color: ok ? "#6ef0a8" : "#ff9b9b", marginBottom: 3 }}>
              {ok ? "¡Exacto! Es" : "El dato real es"} <span style={{ color: "#fff" }}>{seFmt(d.ans, d.dec)}{d.unit}</span>
            </div>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12.5, color: "#bfe4ff", lineHeight: 1.35 }}>{d.nota}</div>
          </div>
        )}
      </>
    </SEShell>
  );
}

// ── RONDA 2 · "Mitos y datos" (V/F contrarreloj con racha) ──
// Banco TEXTUAL de la actividad 3 del libro (ya viene con su V/F resuelto).
const SE_MITOS = [
  { id: "m1", txt: "Trabajar por la calidad del sistema educativo en el Ecuador es un objetivo prioritario.", v: true,
    nota: "Es un objetivo prioritario y una política de Estado." },
  { id: "m2", txt: "Las instituciones educativas no están llamadas a mejorar la educación que ofrecen.", v: false,
    nota: "Sí lo están: se les ha hecho un llamado a crear los cambios oportunos." },
  { id: "m3", txt: "El gasto público en educación debe crecer un 0,5 % del PIB anualmente.", v: true,
    nota: "Lo manda la Constitución, hasta llegar a un mínimo del 6 %." },
  { id: "m4", txt: "Constitucionalmente, el gasto público en educación no tiene un objetivo mínimo.", v: false,
    nota: "Sí lo tiene: un mínimo del 6 % del PIB." },
  { id: "m5", txt: "Ecuador es considerado un país con una baja inversión por estudiante.", v: true,
    nota: "Así se lo considera en el ámbito internacional." },
  { id: "m6", txt: "Las obligaciones burocráticas y administrativas son prioritarias en la educación.", v: false,
    nota: "Se debe priorizar el aprendizaje por sobre las obligaciones burocráticas." },
  { id: "m7", txt: "Es necesario financiar la entrega de mayores recursos al sistema educativo.", v: true,
    nota: "Es una de las necesidades que se deben atender." },
  { id: "m8", txt: "Se debe adaptar el currículo nacional a las distintas realidades de todo el país.", v: true,
    nota: "El país tiene realidades muy distintas; el currículo debe adaptarse." },
];
const SE_MITOS_KEY = "edinun_juego4_se_mitos_recientes_v1";
const SE_MITOS_POR_PARTIDA = 1;   // 1 sola afirmación por ronda
const SE_MITOS_CAP = 4;
const SE_MITO_SEGS = 12;

function MitosDatosRound({ app, setApp, go, ronda, startedAt, onDone, onRestart }) {
  const initRef = useRefG(null);
  if (!initRef.current) initRef.current = sePickRecent(SE_MITOS, SE_MITOS_POR_PARTIDA, SE_MITOS_KEY, SE_MITOS_CAP);
  const mitos = initRef.current;

  const [i, setI] = useStateG(0);
  const [answered, setAnswered] = useStateG(null);   // null · true(V) · false(F) · "timeout"
  // Se guardan MILISEGUNDOS, no segundos: la barra necesita valor continuo para moverse
  // fluida. El número de la etiqueta se redondea aparte.
  const [msLeft, setMsLeft] = useStateG(SE_MITO_SEGS * 1000);
  const [feedback, setFeedback] = useStateG(null);
  const [feedbackMsg, setFeedbackMsg] = useStateG("");
  const logRef = useRefG([]);
  const firstDone = useRefG(false);
  const m = mitos[i];

  function responder(elige) {   // true=VERDADERO · false=FALSO · null=se acabó el tiempo
    if (answered !== null) return;
    if (!firstDone.current) { firstDone.current = true; if (typeof markFirstAttempt === "function") markFirstAttempt(); }
    const ok = elige !== null && elige === m.v;
    logRef.current.push({
      id: m.id, label: m.txt, emoji: "⏱️",
      binLabel: elige === null ? "se acabó el tiempo" : (elige ? "Verdadero" : "Falso"),
      ok,
    });
    setAnswered(elige === null ? "timeout" : elige);
  }
  function siguiente() {
    if (i + 1 < mitos.length) { setI(i + 1); setAnswered(null); }
    else onDone(logRef.current.slice());
  }

  // Cuenta atrás: sólo corre mientras no haya respondido. Va por requestAnimationFrame
  // (~60 fps) para que la barra baje CONTINUA; con un setInterval de 1 s daba saltos
  // de ~8 % del ancho.
  useEffectG(() => {
    if (answered !== null) return undefined;
    const total = SE_MITO_SEGS * 1000;
    setMsLeft(total);
    const t0 = Date.now();
    let raf = 0;
    const tick = () => {
      const rest = total - (Date.now() - t0);
      if (rest <= 0) { setMsLeft(0); responder(null); return; }
      setMsLeft(rest);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [i, answered]);

  // Tras responder: overlay ¡EXCELENTE!/¡UPS! y avance automático. Tiempos COPIADOS de
  // juego-3 (CausaEfectoRound): acierto → overlay ya, avanza a 1050 ms; fallo → 2000 ms
  // de reveal para leer el dato real, luego ¡UPS! y avanza a 2700 ms.
  useEffectG(() => {
    if (answered === null) return undefined;
    const l = logRef.current[logRef.current.length - 1];
    const acerto = !!(l && l.ok);
    const ts = [];
    if (acerto) {
      setFeedback("ok"); setFeedbackMsg("+1 ⭐");
      ts.push(setTimeout(() => { setFeedback(null); siguiente(); }, 1050));
    } else {
      ts.push(setTimeout(() => { setFeedback("err"); setFeedbackMsg(ANIMOS[Math.floor(Math.random() * ANIMOS.length)]); }, 2000));
      ts.push(setTimeout(() => { setFeedback(null); siguiente(); }, 2700));
    }
    return () => ts.forEach(clearTimeout);
  }, [answered]);

  const last = logRef.current[logRef.current.length - 1];
  const ok = !!(answered !== null && last && last.ok);
  const left = Math.ceil(msLeft / 1000);                 // etiqueta: segundos enteros
  const pct = (msLeft / (SE_MITO_SEGS * 1000)) * 100;    // barra: continua
  const urgente = msLeft <= 3000 && answered === null;

  return (
    <SEShell app={app} setApp={setApp} go={go} ronda={ronda || 0} startedAt={startedAt} onRestart={onRestart}
      enunciado="Mito o dato" enunciadoG="¿Verdadero o falso?"
      feedback={feedback} feedbackMsg={feedbackMsg}
      // §2: el bocadillo se encoge al renglón más largo → se corta con <br /> a mano,
      // si no se estira hasta 210 y se monta sobre la tarjeta de la mecánica.
      bocadillo={<>Toca antes de que<br />acabe el tiempo.</>}
      actions={null}
    >
      {/* La banda y el enunciado los pone SEShell. La cuenta atrás es de la MECÁNICA
          y va aquí; el HUD lleva las pills fijas ⏱ (tiempo total) y ⭐ del estándar. */}
      <>
      {/* Afirmación */}
      <div style={{ width: "100%" }}>
        <div style={{ background: "linear-gradient(180deg,#ffffff,#e3e9f4)", borderRadius: 18, border: "3px solid rgba(255,255,255,0.9)", padding: "20px 22px", textAlign: "center", boxShadow: "0 10px 22px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#1a1030", lineHeight: 1.32 }}>“{m.txt}”</div>
        </div>
      </div>

      {/* Cuenta atrás de la ronda */}
      <div style={{ width: "100%", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ flex: 1, height: 8, borderRadius: 999, background: "rgba(0,0,0,0.4)", overflow: "hidden", border: "1px solid rgba(255,255,255,0.15)" }}>
          {/* Sin `transition`: la anchura ya se recalcula cada frame; una transición
              encima haría que la barra "persiga" al valor y se vería con lag. */}
          <div style={{ height: "100%", width: `${pct}%`, background: urgente ? "linear-gradient(90deg,#ff9b9b,#e74c3c)" : "linear-gradient(90deg,#7ec8ff,#2a7fd7)" }} />
        </div>
        <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 13, color: urgente ? "#ff9b9b" : "#bfe4ff", minWidth: 30, textAlign: "right" }}>{left}s</span>
      </div>

      {/* Botones V / F */}
      <div style={{ width: "100%", display: "flex", gap: 16, justifyContent: "center" }}>
        <button onClick={() => responder(true)} disabled={answered !== null}
          style={{ flex: 1, maxWidth: 185, height: 66, borderRadius: 16, border: "none", cursor: answered === null ? "pointer" : "default",
            background: "linear-gradient(180deg,#7ff0b0,#25a35f)", color: "#05341c",
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 19, letterSpacing: "0.04em",
            opacity: answered === null || answered === true ? 1 : 0.45,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(0,0,0,0.2), 0 7px 16px -4px rgba(0,0,0,0.5)" }}>
          VERDADERO
        </button>
        <button onClick={() => responder(false)} disabled={answered !== null}
          style={{ flex: 1, maxWidth: 185, height: 66, borderRadius: 16, border: "none", cursor: answered === null ? "pointer" : "default",
            background: "linear-gradient(180deg,#ff9d9d,#d63c3c)", color: "#3d0505",
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 19, letterSpacing: "0.04em",
            opacity: answered === null || answered === false ? 1 : 0.45,
            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -3px 0 rgba(0,0,0,0.2), 0 7px 16px -4px rgba(0,0,0,0.5)" }}>
          FALSO
        </button>
      </div>

      {/* Resultado + dato real */}
      {answered !== null && (
        <div className="ed-checkPop" style={{ width: "100%", background: "rgba(10,6,35,0.92)", border: `2px solid ${ok ? "#2ecc71" : "#e74c3c"}`, borderRadius: 14, padding: "10px 14px", textAlign: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15, color: ok ? "#6ef0a8" : "#ff9b9b", marginBottom: 3 }}>
            {ok ? "✓ ¡Correcto! " : answered === "timeout" ? "✗ Se acabó el tiempo. " : "✗ "}
            <span style={{ color: "#fff" }}>Es {m.v ? "VERDADERO" : "FALSO"}.</span>
          </div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12.5, color: "#bfe4ff", lineHeight: 1.35 }}>{m.nota}</div>
        </div>
      )}
      </>
    </SEShell>
  );
}

// ── RONDA 3 · "Completa el titular" (arrastrar palabras, con trampas) ──
// Frases TEXTUALES del libro (actividad 1 + párrafos de "Construcción del aprendizaje").
// `partes` tiene siempre un elemento MÁS que `sol`: el hueco k va tras la parte k.
const SE_FRASES = [
  { id: "f1",
    partes: ["La educación es un ", ", esto es resultado de ", " que se dieron durante las décadas 1970-1990, en que el acceso a la educación era ", "."],
    sol: ["derecho", "luchas sociales", "limitado"],
    trampas: ["privilegio", "acuerdos", "accesible"] },
  { id: "f2",
    partes: ["El gasto público en educación debe crecer un ", " del PIB anualmente, hasta llegar a un mínimo del ", "."],
    sol: ["0,5 %", "6 %"],
    trampas: ["5,3 %", "3,98 %"] },
  { id: "f3",
    partes: ["Ecuador es considerado un país con una ", " inversión por estudiante."],
    sol: ["baja"],
    trampas: ["alta", "media"] },
  { id: "f4",
    partes: ["Se debe adaptar el ", " nacional a las distintas ", " de todo el país."],
    sol: ["currículo", "realidades"],
    trampas: ["presupuesto", "obligaciones"] },
  { id: "f5",
    partes: ["Según la UNESCO, la educación hace posible sacar a las personas de la ", " y superar las ", "."],
    sol: ["pobreza", "desigualdades"],
    trampas: ["burocracia", "competencias"] },
];
const SE_FRASES_KEY = "edinun_juego4_se_frases_recientes_v1";
const SE_HUECO_PAD = 22;

// Paleta de opciones YA EXISTENTE en el repo (juego-3 · OPTION_COLORS). El patrón del
// ecosistema es: el color distingue por el BORDE, con fondo crema y tinta oscura.
// NO inventar colores nuevos: si hacen falta más, se acuerdan con la autora.
const SE_OPT_COLORS = ["#ef5a5a", "#4fa0ff", "#2ecc8f"];

function SEWord({ txt, onPointerDown, dim, ghost, color }) {
  return (
    <span onPointerDown={onPointerDown}
      style={{ display: "inline-block", background: "linear-gradient(180deg, #fff8e6 0%, #f7e3a8 100%)",
        border: `2px solid ${color || "#d9a441"}`, borderRadius: 9, padding: "2px 10px",
        fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 14, lineHeight: 1.5, color: "#3a2608",
        boxShadow: ghost ? "0 10px 18px rgba(0,0,0,0.45)" : "inset 0 1px 0 rgba(255,255,255,0.8), 0 4px 9px rgba(0,0,0,0.3)",
        cursor: onPointerDown ? "grab" : "default", touchAction: "none", whiteSpace: "nowrap",
        opacity: dim ? 0.28 : 1, userSelect: "none" }}>
      {txt}
    </span>
  );
}

function CompletaTitularRound({ app, setApp, go, ronda, startedAt, onDone, onRestart }) {
  const rootRef = useRefG(null);
  const blankRefs = useRefG([]);

  const initRef = useRefG(null);
  if (!initRef.current) {
    const f = sePickRecent(SE_FRASES, 1, SE_FRASES_KEY, 3)[0];
    initRef.current = { f, words: shuffle(f.sol.concat(f.trampas).map((w, k) => ({ id: "w" + k, txt: w }))) };
  }
  const { f, words } = initRef.current;
  const nHuecos = f.sol.length;

  const [filled, setFilled] = useStateG({});     // hueco -> wordId
  const [dragId, setDragId] = useStateG(null);
  const [dragXY, setDragXY] = useStateG({ x: 0, y: 0 });
  const [verdict, setVerdict] = useStateG(null); // hueco -> 'ok' | 'wrong'
  const [feedback, setFeedback] = useStateG(null);
  const [feedbackMsg, setFeedbackMsg] = useStateG("");
  const dragRef = useRefG(null);
  const firstDone = useRefG(false);

  function wordById(id) { for (let k = 0; k < words.length; k++) if (words[k].id === id) return words[k]; return null; }
  // Color por posición en la bandeja (rota la paleta del repo, igual que juego-3).
  function wordColor(id) {
    for (let k = 0; k < words.length; k++) if (words[k].id === id) return SE_OPT_COLORS[k % SE_OPT_COLORS.length];
    return SE_OPT_COLORS[0];
  }
  const usados = Object.keys(filled).map((k) => filled[k]);

  function startDrag(e, id, fromHueco) {
    if (verdict) return;
    if (!firstDone.current) { firstDone.current = true; if (typeof markFirstAttempt === "function") markFirstAttempt(); }
    if (fromHueco != null) setFilled((prev) => { const n = Object.assign({}, prev); delete n[fromHueco]; return n; });
    const root = rootRef.current; if (!root) return;
    const rr = root.getBoundingClientRect();
    const scale = rr.width / 900 || 1;
    dragRef.current = { id, rr, scale };
    setDragId(id);
    setDragXY({ x: (e.clientX - rr.left) / scale, y: (e.clientY - rr.top) / scale });
  }

  // Los listeners van en window (no en la palabra): al sacarla de un hueco su nodo se
  // desmonta y se perdería el pointer capture a media arrastrada.
  useEffectG(() => {
    if (!dragId) return undefined;
    function mv(e) {
      const d = dragRef.current; if (!d) return;
      setDragXY({ x: (e.clientX - d.rr.left) / d.scale, y: (e.clientY - d.rr.top) / d.scale });
    }
    function up(e) {
      const d = dragRef.current; if (!d) { setDragId(null); return; }
      dragRef.current = null; setDragId(null);
      let hit = -1;
      for (let k = 0; k < nHuecos; k++) {
        const el = blankRefs.current[k]; if (!el) continue;
        const r = el.getBoundingClientRect();
        if (e.clientX >= r.left - SE_HUECO_PAD && e.clientX <= r.right + SE_HUECO_PAD &&
            e.clientY >= r.top - SE_HUECO_PAD && e.clientY <= r.bottom + SE_HUECO_PAD) { hit = k; break; }
      }
      // Si el hueco ya tenía palabra, esa vuelve sola a la bandeja (deja de estar en `filled`).
      if (hit !== -1) setFilled((prev) => Object.assign({}, prev, { [hit]: d.id }));
    }
    window.addEventListener("pointermove", mv);
    window.addEventListener("pointerup", up);
    return () => { window.removeEventListener("pointermove", mv); window.removeEventListener("pointerup", up); };
  }, [dragId]);

  const completo = Object.keys(filled).length === nHuecos;

  function verificar() {
    if (!completo || verdict) return;
    const vd = {}; const entries = [];
    for (let k = 0; k < nHuecos; k++) {
      const w = wordById(filled[k]);
      const ok = !!(w && w.txt === f.sol[k]);
      vd[k] = ok ? "ok" : "wrong";
      entries.push({ id: f.id + "-" + k, label: `Hueco ${k + 1} del titular`, emoji: "🧩",
        binLabel: `pusiste “${w ? w.txt : "—"}” · va “${f.sol[k]}”`, ok });
    }
    setVerdict(vd);
    // reveal (deja leer las correctas) → overlay ¡EXCELENTE!/¡UPS! → reporte.
    const todas = entries.every((e) => e.ok);
    const revealMs = todas ? 1800 : 2600;
    setTimeout(() => {
      if (todas) { setFeedback("ok"); setFeedbackMsg(`+${entries.length} ⭐`); }
      else { setFeedback("err"); setFeedbackMsg(ANIMOS[Math.floor(Math.random() * ANIMOS.length)]); }
    }, revealMs);
    setTimeout(() => { setFeedback(null); setFeedbackMsg(""); onDone(entries); }, revealMs + 1700);
  }

  return (
    <SEShell app={app} setApp={setApp} go={go} ronda={ronda || 0} startedAt={startedAt} onRestart={onRestart} rootRef={rootRef}
      enunciado="Completa el titular." enunciadoG=""
      feedback={feedback} feedbackMsg={feedbackMsg}
      bocadillo={<>Arrastra las palabras<br />a los espacios.</>}
      overlay={dragId ? (() => {
        const w = wordById(dragId); if (!w) return null;
        return (
          <div style={{ position: "absolute", left: dragXY.x, top: dragXY.y, transform: "translate(-50%,-50%) scale(1.06)", zIndex: 60, pointerEvents: "none" }}>
            <SEWord txt={w.txt} color={wordColor(w.id)} ghost />
          </div>
        );
      })() : null}
      actions={
        <button className="ed-btn ed-btn-verify" onClick={verificar} disabled={!completo || !!verdict}
          style={{ height: 56, fontSize: 16, fontWeight: 800, letterSpacing: "0.04em", opacity: (completo && !verdict) ? 1 : 0.5, cursor: (completo && !verdict) ? "pointer" : "not-allowed" }}>
          ¡VERIFICAR!
        </button>
      }
    >
      {/* La banda y el enunciado los pone SEShell. */}
      <>
      {/* Frase con huecos. Ancho acotado (la banda da 470 y quedaba muy ancho): el
          texto cae a más renglones, que es lo que pidió la autora. */}
      <div style={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <div style={{ maxWidth: 380, background: "linear-gradient(180deg,#ffffff,#e3e9f4)", borderRadius: 18, border: "3px solid rgba(255,255,255,0.9)", padding: "16px 20px", textAlign: "center", boxShadow: "0 10px 22px rgba(0,0,0,0.4)", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 17, color: "#1a1030", lineHeight: 2.0 }}>
          {f.partes.map((p, k) => (
            <React.Fragment key={k}>
              <span>{p}</span>
              {k < nHuecos && (
                // El cajón mide IGUAL vacío que lleno (alto fijo 32 + la ficha, ya compacta,
                // cabe dentro). Si el cajón crece al soltar, el renglón se estira y la
                // tarjeta entera pega un salto — que es justo lo que la autora rechazó.
                <span ref={(el) => { blankRefs.current[k] = el; }}
                  style={{ display: "inline-flex", alignItems: "center", justifyContent: "center",
                    minWidth: 128, height: 32, padding: "0 3px", margin: "0 4px", verticalAlign: "middle", borderRadius: 10,
                    border: verdict ? `2px solid ${verdict[k] === "ok" ? "#2ecc71" : "#e74c3c"}` : "2px dashed #9b7be8",
                    background: filled[k] ? "transparent" : "rgba(155,123,232,0.10)" }}>
                  {filled[k] ? (
                    <SEWord txt={(wordById(filled[k]) || {}).txt} color={wordColor(filled[k])}
                      onPointerDown={verdict ? null : (e) => startDrag(e, filled[k], k)}
                      dim={dragId === filled[k]} />
                  ) : null}
                </span>
              )}
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* Bandeja de palabras */}
      <div style={{ width: "100%", display: "flex", flexWrap: "wrap", gap: 9, justifyContent: "center" }}>
        {words.map((w) => (
          usados.indexOf(w.id) !== -1 ? null : (
            <SEWord key={w.id} txt={w.txt} color={wordColor(w.id)} dim={dragId === w.id}
              onPointerDown={verdict ? null : (e) => startDrag(e, w.id, null)} />
          )
        ))}
      </div>

      {/* Reveal: se dejan las palabras que puso el niño y se muestran las correctas */}
      {verdict && (
        <div className="ed-checkPop" style={{ width: "100%", background: "rgba(10,6,35,0.92)", border: "2px solid #2ecc71", borderRadius: 14, padding: "10px 14px", textAlign: "center", boxShadow: "0 6px 16px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#8affcf", letterSpacing: "0.04em", marginBottom: 4 }}>✓ LAS CORRECTAS ERAN</div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15, color: "#fff", lineHeight: 1.4 }}>
            {f.sol.join("  ·  ")}
          </div>
        </div>
      )}
      </>
    </SEShell>
  );
}

// ── Controlador: encadena las rondas y arma el reporte combinado ──
// Añadir una ronda = sumar su componente a SE_ROUNDS (recibe {app,setApp,go,ronda,onDone,onRestart}
// y llama onDone(entries) al terminar). La `key` incluye la ronda → cada una remonta limpia.
const SE_ROUNDS = [AdivinaDatoRound, MitosDatosRound, CompletaTitularRound];

function Tema3Controller({ app, setApp, go }) {
  const [ronda, setRonda] = useStateG(0);
  const [nonce, setNonce] = useStateG(0);   // fuerza remontaje al reiniciar
  const accRef = useRefG([]);
  const started = useRefG(Date.now());

  function restart() {
    accRef.current = []; started.current = Date.now();
    setApp((s) => ({ ...s, stars: 0 }));
    setRonda(0); setNonce((n) => n + 1);
  }
  function finish(entries) {
    accRef.current = accRef.current.concat(entries || []);
    // La pill ⭐ del HUD lee app.stars → se actualiza al cerrar cada ronda.
    setApp((s) => ({ ...s, stars: accRef.current.filter((e) => e.ok).length }));
    if (ronda < SE_ROUNDS.length - 1) { setRonda(ronda + 1); return; }

    const log = accRef.current.map((e, k) => Object.assign({}, e, { idx: k + 1 }));
    const aciertos = log.filter((e) => e.ok).length;
    // El overlay ¡EXCELENTE!/¡UPS! lo muestra CADA ronda (incluida la última) antes de
    // llamar aquí; si el controlador pusiera otro, se verían dos seguidos.
    setApp((s) => ({
      ...s,
      lastResult: {
        category: "Sistema educativo ecuatoriano", cols: ["Actividad", "Tu respuesta"], themeEmoji: "🎓",
        praise: "¡ahora conoces el sistema educativo que te toca defender!",
        solved: aciertos, total: log.length,
        time: Math.floor((Date.now() - started.current) / 1000),
        starsEarned: aDiez(aciertos, log.length), starsMax: 10, log, success: true,
      },
    }));
    if (typeof incrementGamesCompleted === "function") incrementGamesCompleted();
    go("results");
  }

  const Comp = SE_ROUNDS[ronda] || SE_ROUNDS[0];
  return (
    <>
      <Comp key={`r${ronda}-${nonce}`} app={app} setApp={setApp} go={go} ronda={ronda} startedAt={started.current} onDone={finish} onRestart={restart} />
    </>
  );
}

// ─────────────────────────────────────────────────────────────
// RESULTS — reporte académico imprimible (generalizado: res.cols/praise/themeEmoji).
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
  tr: { borderBottom: "1px solid #ccc" },
  td: { padding: "9px 8px", fontFamily: "'Nunito',sans-serif" },
  tdNum: { color: "#888", width: 36, fontFamily: "ui-monospace,Consolas,monospace" },
  tdOk: { textAlign: "center", fontWeight: 700 },
  summary: { marginTop: 16, borderTop: "2px solid #d9a441", paddingTop: 12, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 },
  cell: { padding: 10, borderRadius: 6, border: "1px solid #ddd", textAlign: "center" },
  cellEmp: { background: "#faf3df", borderColor: "#d9a441" },
  cellL: { fontSize: "8pt", textTransform: "uppercase", letterSpacing: "0.08em", color: "#666" },
  cellV: { fontSize: "18pt", fontWeight: 800, marginTop: 4 },
  foot: { marginTop: 16, fontSize: "9pt", color: "#888", textAlign: "center" },
};

function PrintableReport({ studentName, res, dateStr, mm, ss, aciertos, errores }) {
  const log = res.log || [];
  const pcols = res.cols || ["Acción", "Posición"];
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
          <div style={printStyles.field}><div style={printStyles.fieldL}>Tiempo total</div><div style={printStyles.fieldV}>{String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}</div></div>
        </div>
        <table style={printStyles.table}>
          <thead>
            <tr style={printStyles.thHead}>
              <th style={printStyles.th}>#</th>
              <th style={printStyles.th}>{pcols[0]}</th>
              <th style={printStyles.th}>{pcols[1]}</th>
              <th style={{ ...printStyles.th, ...printStyles.thC }}>Resultado</th>
            </tr>
          </thead>
          <tbody>
            {log.map((e) => (
              <tr key={e.idx} style={printStyles.tr}>
                <td style={{ ...printStyles.td, ...printStyles.tdNum }}>{e.idx}</td>
                <td style={{ ...printStyles.td, fontWeight: 700 }}>{e.emoji} {e.label}</td>
                <td style={printStyles.td}>{e.binLabel}</td>
                <td style={{ ...printStyles.td, ...printStyles.tdOk, color: e.ok ? "#1e8a5d" : "#c0392b" }}>{e.ok ? "Correcto" : "Incorrecto"}</td>
              </tr>
            ))}
            {log.length === 0 && (<tr><td colSpan={4} style={{ padding: 24, textAlign: "center", color: "#888", fontStyle: "italic" }}>Sin datos.</td></tr>)}
          </tbody>
        </table>
        <div style={printStyles.summary}>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Aciertos</div><div style={printStyles.cellV}>{aciertos} / {res.total}</div></div>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Errores</div><div style={printStyles.cellV}>{errores}</div></div>
          <div style={printStyles.cell}><div style={printStyles.cellL}>Estrellas</div><div style={printStyles.cellV}>{res.starsEarned} / {res.starsMax || 10}</div></div>
          <div style={{ ...printStyles.cell, ...printStyles.cellEmp }}><div style={printStyles.cellL}>Tema</div><div style={printStyles.cellV}>{res.themeEmoji || "🛡️"}</div></div>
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
  const res = app.lastResult || { category: CAT_LABEL, solved: 0, total: ROUND, time: 0, starsEarned: 0, log: [] };
  const cols = res.cols || ["Acción", "Posición"]; // encabezados de la tabla según la mecánica
  const mm = Math.floor(res.time / 60), ss = res.time % 60;
  const log = res.log || [];
  const aciertos = res.solved != null ? res.solved : log.filter((e) => e.ok).length;
  const errores = Math.max(0, (res.total || log.length) - aciertos);
  const dateStr = new Date().toLocaleDateString("es-EC", { year: "numeric", month: "long", day: "numeric" });

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden" }}>
      <div style={{ position: "absolute", top: 14, left: 24, right: 24, display: "flex", justifyContent: "flex-start", alignItems: "center" }}>
        <button className="ed-btn ed-btn-ghost" onClick={() => go("home")} style={{ padding: "8px 14px", fontWeight: 800, letterSpacing: "0.04em" }}>← VOLVER AL INICIO</button>
      </div>

      <div style={{ position: "absolute", inset: "70px 32px 20px 32px", display: "grid", gridTemplateColumns: "0.85fr 1.4fr", gap: 24, alignItems: "stretch" }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 34, background: "linear-gradient(180deg, #fce9a8, #d9a441)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", lineHeight: 1, marginBottom: 4 }}>¡Muy bien!</div>
          <char.Component size={176} />
          <div className="ed-body" style={{ fontStyle: "italic", textAlign: "center", maxWidth: 240, fontSize: 13 }}>
            {`"${app.studentName || "Campeón"}, ${res.praise || "¡lo hiciste muy bien!"}"`}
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
            <ReportField label="Tiempo" value={`${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`} />
          </div>

          <div style={{ flex: 1, minHeight: 0, overflow: "auto", marginBottom: 10 }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: "var(--ed-font-ui)", fontSize: 12 }}>
              <thead>
                <tr style={{ fontWeight: 700, fontSize: 10, letterSpacing: "0.08em", textTransform: "uppercase", color: "var(--ed-ink-dim)", borderBottom: "1px solid rgba(148,120,255,0.3)" }}>
                  <th style={{ textAlign: "left", padding: "6px 8px", width: 30 }}>#</th>
                  <th style={{ textAlign: "left", padding: "6px 8px" }}>{cols[0]}</th>
                  <th style={{ textAlign: "left", padding: "6px 8px" }}>{cols[1]}</th>
                  <th style={{ textAlign: "center", padding: "6px 8px" }}>Resultado</th>
                </tr>
              </thead>
              <tbody>
                {log.map((e) => (
                  <tr key={e.idx} style={{ borderBottom: "1px solid rgba(148,120,255,0.18)" }}>
                    <td style={{ padding: "7px 8px", color: "var(--ed-ink-soft)" }}>{e.idx}</td>
                    <td style={{ padding: "7px 8px", fontWeight: 600 }}>{e.emoji} {e.label}</td>
                    <td style={{ padding: "7px 8px" }}>{e.binLabel}</td>
                    <td style={{ padding: "7px 8px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, color: e.ok ? "#2ecc8f" : "#e74c3c" }}>{e.ok ? "✓" : "✗"}</td>
                  </tr>
                ))}
                {log.length === 0 && (<tr><td colSpan={4} style={{ padding: "16px 8px", textAlign: "center", color: "var(--ed-ink-soft)", fontStyle: "italic" }}>Sin datos.</td></tr>)}
              </tbody>
            </table>
          </div>

          <div style={{ borderTop: "2px solid rgba(242,194,96,0.45)", paddingTop: 10, display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10, fontFamily: "var(--ed-font-ui)", fontSize: 11 }}>
            <SummaryCell label="Aciertos" value={`${aciertos} / ${res.total}`} />
            <SummaryCell label="Errores" value={`${errores}`} tone="#ff9b9b" />
            <SummaryCell label="Estrellas" value={`${res.starsEarned} / ${res.starsMax || 10}`} tone="#fce9a8" />
            <SummaryCell label="Tema" value={res.themeEmoji || "🛡️"} tone="#fce9a8" emphasis />
          </div>

          <div style={{ marginTop: 12, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            <button className="ed-btn ed-btn-ghost" onClick={() => window.print()} style={{ padding: "0 10px", fontSize: 13, height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>IMPRIMIR REPORTE</button>
            <button className="ed-btn ed-btn-primary" onClick={() => go("game")} style={{ padding: "0 10px", fontSize: 13, height: 44, fontWeight: 800, letterSpacing: "0.04em" }}>JUGAR OTRA VEZ</button>
          </div>
        </div>
      </div>

      <PrintableReport studentName={app.studentName} res={res} dateStr={dateStr} mm={mm} ss={ss} aciertos={aciertos} errores={errores} />
    </div>
  );
}

// GameScreen: despacha la mecánica según el tema elegido (app.currentCategory).
//   "convivencia"      → Tema 2 (CLASIFICAR)
//   "sistemaeducativo" → Tema 3 (3 rondas encadenadas, 13 años)
//   resto              → Tema 1 (ORDENAR)
function GameScreen(props) {
  if (props.app.currentCategory === "convivencia") return <ClasificaGame {...props} />;
  if (props.app.currentCategory === "sistemaeducativo") return <Tema3Controller {...props} />;
  return <OrdenarGame {...props} />;
}

Object.assign(window, { GameScreen, ResultsScreen });
