// ══════════════════════════════════════════════════════════════════
// LIBRO 7 · TEMA 3 — "Transformación agraria" (11 años)
// Material: libro pp. 52-58 + cuaderno pp. 49-52.
//
// El tema se llama así en el libro (Unidad 3, Tema 1) y el cuaderno lo confirma. Las
// rondas recorren el arco entero: la guerra de 1941 (p.52) → el boom bananero (p.55) →
// la Reforma Agraria de 1964 (pp.56-57), que es lo que da nombre al tema.
//
// Tres gestos, y ninguno repetido en el juego:
//   R1 poner/quitar y cambiar · R2 apilar · R3 encender/apagar
//
// ⚠ Las ilustraciones pueden no estar todavía. Cada figura cae a un emoji si el archivo
//    falta, para que el tema se pueda jugar y probar sin esperar a las imágenes.
// ══════════════════════════════════════════════════════════════════
function J7T3Fig({ src, emoji, w, h, radius }) {
  const [mal, setMal] = useStateG(false);
  if (mal) return <div style={{ width: w, height: h, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26, lineHeight: 1 }}>{emoji}</div>;
  return <img src={src} alt="" onError={() => setMal(true)} style={{ width: w, height: h, objectFit: "cover", objectPosition: "center top", display: "block", borderRadius: radius || 6 }} />;
}

// ──────────────────────────────────────────────────────────────────
// R1 · "Uno contra ocho" — PONER, QUITAR y CAMBIAR.
// La fila del Perú tiene 8 y no se toca. En la de Ecuador pones los que creas, y dos
// letreros cambian al tocarlos. Acierto: 1 soldado, SIN ARMAS y SIN JEFES.
// Literal de la p.52: "escasos soldados ecuatorianos, mal armados y casi sin jefes,
// luchaban en proporción de uno a ocho".
// ⚠ No varía entre partidas: la respuesta es un hecho único del libro. Avisado a la autora.
// ──────────────────────────────────────────────────────────────────
const J7T3_PERU = 8, J7T3_SW = 42, J7T3_SH = 56;

function L7T3R1Frontera({ onSolve, verifyRef, onClear, listo }) {
  const [n, setN] = useStateG(0);
  const [armas, setArmas] = useStateG(true);
  const [jefes, setJefes] = useStateG(true);
  const [verified, setVerified] = useStateG(false);

  function tocarRanura(k) { if (!verified) setN(k < n ? k : k + 1); }
  function borrar() { if (verified) return; if (n > 0) { setN(n - 1); return; } if (!armas) { setArmas(true); return; } if (!jefes) setJefes(true); }
  useEffectG(() => {
    if (!onClear) return undefined;
    onClear(verified ? null : { fn: borrar, puede: n > 0 || !armas || !jefes });
    return () => onClear(null);
  }, [n, armas, jefes, verified]);
  useEffectG(() => {
    if (!listo) return undefined;
    listo(verified ? null : (n === 0 ? "Pon al menos un soldado" : null));
    return () => listo(null);
  }, [n, verified]);

  function verificar() {
    if (verified || n === 0) return;
    setVerified(true);
    const aciertos = (n === 1 ? 1 : 0) + (!armas ? 1 : 0) + (!jefes ? 1 : 0);
    onSolve(aciertos === 3, {
      emoji: "🪖", a: "La frontera de 1941",
      userAnswer: n + (n === 1 ? " soldado" : " soldados") + " · " + (armas ? "con armas" : "sin armas") + " · " + (jefes ? "con jefes" : "sin jefes"),
      correctAnswer: "1 soldado por cada 8 peruanos, sin armas y sin jefes.",
    }, aciertos);
  }
  verifyRef.current = verificar;

  const nVer = verified ? 1 : n;
  const letrero = (txt, on, fn, okEsperado) => {
    const bien = verified && on === okEsperado;
    const col = verified ? (bien ? "#2ecc8f" : "#ff6b6b") : null;
    return (
      <button data-qa="letrero" className="ed-btn" onClick={() => { if (!verified) fn(); }}
        style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 12.5, padding: "8px 14px", borderRadius: 11, border: "3px solid " + (verified ? col : "rgba(255,255,255,0.5)"), background: verified ? col : (on ? "rgba(255,255,255,0.14)" : "linear-gradient(180deg,#4fd8ff,#1f9fd1)"), color: verified ? "#06240f" : (on ? "#fff" : "#04222e"), cursor: verified ? "default" : "pointer", whiteSpace: "nowrap", boxShadow: verified ? "none" : "0 3px 0 rgba(0,0,0,0.3)" }}>{txt}</button>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", width: "100%", paddingTop: 34 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>Arma la frontera de 1941 como fue de verdad</span>
      </div>

      {/* PERÚ — fijos */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 14, flexShrink: 0 }}>
        <div style={{ width: 58, textAlign: "right", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 10, color: "rgba(255,255,255,0.72)", letterSpacing: "0.08em" }}>PERÚ</div>
        <div style={{ display: "flex", gap: 3 }}>
          {Array.from({ length: J7T3_PERU }).map((_, k) => (
            <div key={k} style={{ width: J7T3_SW, height: J7T3_SH, borderRadius: 7, overflow: "hidden", background: "rgba(255,255,255,0.08)", border: "2px solid rgba(255,255,255,0.3)" }}>
              <J7T3Fig src="assets/j7t3-soldado-peru.jpg" emoji="🪖" w="100%" h="100%" radius={5} />
            </div>
          ))}
        </div>
      </div>

      <div style={{ width: 420, height: 2, background: "rgba(255,255,255,0.22)", marginTop: 9, flexShrink: 0 }} />

      {/* ECUADOR — los pones tú */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 9, flexShrink: 0 }}>
        <div style={{ width: 58, textAlign: "right", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 10, color: "#ffe79a", letterSpacing: "0.08em" }}>ECUADOR</div>
        <div style={{ display: "flex", gap: 3 }}>
          {Array.from({ length: J7T3_PERU }).map((_, k) => {
            const puesto = k < nVer;
            const bd = verified ? (k === 0 ? "#2ecc8f" : "rgba(255,255,255,0.18)") : (puesto ? "#ffe79a" : "rgba(255,255,255,0.28)");
            return (
              <div key={k} data-qa="ranura" onClick={() => tocarRanura(k)}
                style={{ width: J7T3_SW, height: J7T3_SH, borderRadius: 7, overflow: "hidden", cursor: verified ? "default" : "pointer", background: puesto ? "rgba(255,231,154,0.1)" : "rgba(0,0,0,0.28)", border: (puesto ? "2px solid " : "2px dashed ") + bd, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {puesto
                  ? <J7T3Fig src="assets/j7t3-soldado-ecuador.jpg" emoji="🪖" w="100%" h="100%" radius={5} />
                  : <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 15, color: "rgba(255,255,255,0.3)" }}>+</span>}
              </div>
            );
          })}
        </div>
      </div>

      {/* LOS DOS LETREROS */}
      <div style={{ display: "flex", gap: 12, marginTop: 14, flexShrink: 0 }}>
        {letrero(armas ? "⚔ CON ARMAS" : "⚔ SIN ARMAS", armas, () => setArmas(!armas), false)}
        {letrero(jefes ? "👤 CON JEFES" : "👤 SIN JEFES", jefes, () => setJefes(!jefes), false)}
      </div>

      {/* REVELADO */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: 0, marginTop: 8 }}>
        {verified && (
          <div style={{ width: 440, boxSizing: "border-box", borderRadius: 14, border: "3px solid #2ecc8f", background: "linear-gradient(180deg, rgba(46,204,143,0.96), rgba(22,120,80,0.96))", color: "#eafff4", padding: "9px 13px", boxShadow: "0 0 28px rgba(46,204,143,0.55)" }}>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11, letterSpacing: "0.1em", color: "#06381f", marginBottom: 4 }}>ASÍ FUE: UNO CONTRA OCHO</div>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12.5, lineHeight: 1.3 }}>Arroyo del Río dedicó los mejores recursos bélicos a combatir el descontento popular, no la frontera. En 1942 el Ecuador firmó el Protocolo de Río de Janeiro y perdió más de 200 000 km² en la Amazonía.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// R2 · "La bodega del banano" — APILAR (mano nueva).
// Cada año es una columna vacía: tocas y sube una caja; tocas una caja y la columna baja
// hasta ahí. Una caja = 100 mil toneladas, y las cifras son las de la tabla de la p.55.
// ⭐ +1 por año que quede a una caja o menos de la cifra real.
// ──────────────────────────────────────────────────────────────────
const J7T3_ANIOS = [
  { id: "a1948", y: 1948, v: "99", c: 1 },
  { id: "a1950", y: 1950, v: "169,6", c: 2 },
  { id: "a1955", y: 1955, v: "612,6", c: 6 },
  { id: "a1960", y: 1960, v: "895,1", c: 9 },
];
const J7T3_R2_KEY = "edinun_j12_l7t3_r2_v1";
const J7T3_MAXC = 10, J7T3_CW = 60, J7T3_PASO = 26, J7T3_CH = 42;
function j7t3R2Build() {
  // ⚠ Cap 2, nunca 3 (= K): con cap = K se alternarían dos grupos fijos.
  const idx = j12PickIdx(J7T3_ANIOS, 3, J7T3_R2_KEY);
  j12Commit(J7T3_R2_KEY, idx, 2);
  const sel = J7T3_ANIOS.filter((_, i) => idx.indexOf(i) !== -1);
  return { anios: sel.slice().sort((a, b) => a.y - b.y) };   // los años siempre en orden
}

function L7T3R2Banano({ onSolve, verifyRef, onClear, listo }) {
  const [b] = useStateG(() => j7t3R2Build());
  const anios = b.anios;
  const [pila, setPila] = useStateG(() => { const o = {}; anios.forEach((a) => { o[a.id] = 0; }); return o; });
  const [ultima, setUltima] = useStateG(null);
  const [verified, setVerified] = useStateG(false);

  function subir(id) { if (verified) return; setPila((p) => { if (p[id] >= J7T3_MAXC) return p; const o = Object.assign({}, p); o[id] = p[id] + 1; return o; }); setUltima(id); }
  function bajarHasta(id, k) { if (verified) return; setPila((p) => { const o = Object.assign({}, p); o[id] = k; return o; }); setUltima(id); }
  function borrar() {
    if (verified) return;
    const id = ultima && pila[ultima] > 0 ? ultima : (anios.map((a) => a.id).filter((x) => pila[x] > 0).pop() || null);
    if (id) bajarHasta(id, pila[id] - 1);
  }
  const algo = anios.some((a) => pila[a.id] > 0);
  useEffectG(() => {
    if (!onClear) return undefined;
    onClear(verified ? null : { fn: borrar, puede: algo });
    return () => onClear(null);
  }, [pila, verified, ultima]);
  useEffectG(() => {
    if (!listo) return undefined;
    const faltan = anios.filter((a) => pila[a.id] === 0).length;
    listo(verified ? null : (faltan ? "Sube cajas en los " + anios.length + " años" : null));
    return () => listo(null);
  }, [pila, verified]);

  function verificar() {
    if (verified || anios.some((a) => pila[a.id] === 0)) return;
    setVerified(true);
    const bien = (a) => Math.abs(pila[a.id] - a.c) <= 1;
    const aciertos = anios.filter(bien).length;
    onSolve(aciertos === anios.length, {
      emoji: "🍌", a: "Cuánto banano salió del Ecuador",
      userAnswer: anios.map((a) => a.y + ": " + pila[a.id] + (pila[a.id] === 1 ? " caja" : " cajas")).join(" · "),
      correctAnswer: anios.map((a) => a.y + ": " + a.v + " mil toneladas").join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", width: "100%", paddingTop: 34 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>¿Cuánto banano salió del Ecuador en cada año?</span>
      </div>
      <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9.5, color: "rgba(255,255,255,0.62)", letterSpacing: "0.08em", marginTop: 3, flexShrink: 0 }}>1 CAJA = 100 MIL TONELADAS</div>

      {/* LAS COLUMNAS */}
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "center", gap: 30, marginTop: 6, flexShrink: 0 }}>
        {anios.map((a) => {
          const n = pila[a.id];
          const ok = verified && Math.abs(n - a.c) <= 1;
          return (
            <div key={a.id} style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
              {/* la cifra de arriba: mientras juegas, tus cajas; al verificar, la real */}
              <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 10.5, color: verified ? (ok ? "#8fffcb" : "#ffb3b3") : "#ffe79a", marginBottom: 4, whiteSpace: "nowrap" }}>
                {verified ? a.v + " mil t" : n + (n === 1 ? " caja" : " cajas")}
              </div>
              {/* la pila. ⚠ Las cajas se montan unas sobre otras para que diez quepan. */}
              <div data-qa="columna" onClick={() => subir(a.id)}
                style={{ position: "relative", width: J7T3_CW, height: J7T3_MAXC * J7T3_PASO + 20, cursor: verified ? "default" : "pointer", borderRadius: 10, border: "2px dashed " + (verified ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.2)"), background: "rgba(0,0,0,0.2)" }}>
                {Array.from({ length: n }).map((_, k) => (
                  <div key={k} data-qa="caja" onClick={(e) => { e.stopPropagation(); bajarHasta(a.id, k); }}
                    style={{ position: "absolute", left: 2, bottom: 4 + k * J7T3_PASO, width: J7T3_CW - 4, height: J7T3_CH }}>
                    <J7T3Fig src="assets/j7t3-caja-banano.jpg" emoji="📦" w="100%" h="100%" radius={6} />
                  </div>
                ))}
                {/* al verificar, la raya de la altura verdadera */}
                {verified && (
                  <div style={{ position: "absolute", left: -5, right: -5, bottom: 4 + a.c * J7T3_PASO, height: 3, background: "#2ecc8f", boxShadow: "0 0 10px rgba(46,204,143,0.9)", borderRadius: 2 }} />
                )}
              </div>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 13, color: verified ? (ok ? "#2ecc8f" : "#ff6b6b") : "#fff", marginTop: 5 }}>{a.y}</div>
            </div>
          );
        })}
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: 0, marginTop: 4 }}>
        {verified && (
          <div style={{ width: 440, boxSizing: "border-box", borderRadius: 14, border: "3px solid #2ecc8f", background: "linear-gradient(180deg, rgba(46,204,143,0.96), rgba(22,120,80,0.96))", color: "#eafff4", padding: "8px 13px", boxShadow: "0 0 28px rgba(46,204,143,0.55)" }}>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11, letterSpacing: "0.1em", color: "#06381f", marginBottom: 3 }}>EL BOOM BANANERO</div>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12.5, lineHeight: 1.3 }}>En doce años la exportación se multiplicó por nueve. Con esa plata se hicieron carreteras, escuelas y obras públicas, y mucha gente de la Sierra bajó a la Costa a trabajar.</div>
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// R3 · "Lo que cambió y lo que no" — ENCENDER y APAGAR.
// Cinco frases sobre la Reforma Agraria de 1964: tres pasaron y dos no. Todas salen de
// las pp.56-57; las falsas son lo que el libro dice EXPRESAMENTE que no ocurrió.
// ⭐ +1 por cada frase verdadera encendida.
// ──────────────────────────────────────────────────────────────────
const J7T3_SI = [
  { id: "huasipungo", t: "Se eliminó el huasipungo en las haciendas.", p: "El IERAC se creó para eliminar las formas de trabajo serviles en las haciendas serranas." },
  { id: "tierras", t: "Se repartieron tierras de las haciendas del Estado.", p: "Tierras de colegios, universidades, bancos y la Caja del Seguro, que no eran precisamente agrícolas." },
  { id: "migracion", t: "Mucha gente tuvo que migrar a las ciudades.", p: "Su situación económica siguió siendo precaria y se vieron obligados a buscar empleo en las grandes ciudades." },
  { id: "produccion", t: "Bajó la producción de alimentos en el país.", p: "Hubo desabastecimiento, sobre todo en la Costa con la producción de arroz." },
  { id: "leche", t: "Las haciendas de la Sierra se tecnificaron.", p: "Se fueron desarrollando en la industria ganadera para producir leche y sus derivados." },
];
const J7T3_NO = [
  { id: "creditos", t: "Los campesinos recibieron créditos del gobierno.", p: "No recibieron apoyo del gobierno con créditos ni préstamos." },
  { id: "vida", t: "Los indígenas mejoraron su calidad de vida.", p: "La Reforma Agraria no brindó una mejor calidad de vida a los campesinos ni a las comunidades indígenas." },
  { id: "herramientas", t: "Pudieron comprar herramientas y frenar las plagas.", p: "No pudieron tecnificar sus herramientas de trabajo ni combatir las heladas o plagas." },
];
const J7T3_R3_SI = "edinun_j12_l7t3_r3si_v1", J7T3_R3_NO = "edinun_j12_l7t3_r3no_v1";
function j7t3R3Build() {
  const iS = j12PickIdx(J7T3_SI, 3, J7T3_R3_SI); j12Commit(J7T3_R3_SI, iS, 2);   // ⚠ cap 2, nunca 3
  const iN = j12PickIdx(J7T3_NO, 2, J7T3_R3_NO); j12Commit(J7T3_R3_NO, iN, 1);   // ⚠ cap 1, nunca 2
  const si = iS.map((i) => Object.assign({ si: true }, J7T3_SI[i]));
  const no = iN.map((i) => Object.assign({ si: false }, J7T3_NO[i]));
  return { frases: j12Shuffle(si.concat(no)) };
}

function L7T3R3Lamparas({ onSolve, verifyRef, onClear, listo }) {
  const [b] = useStateG(() => j7t3R3Build());
  const frases = b.frases;
  const [on, setOn] = useStateG([]);
  const [verified, setVerified] = useStateG(false);
  const CUANTAS = frases.filter((f) => f.si).length;

  function tocar(id) { if (verified) return; setOn((v) => (v.indexOf(id) >= 0 ? v.filter((x) => x !== id) : v.concat([id]))); }
  function borrar() { if (!verified) setOn((v) => v.slice(0, -1)); }
  useEffectG(() => {
    if (!onClear) return undefined;
    onClear(verified ? null : { fn: borrar, puede: on.length > 0 });
    return () => onClear(null);
  }, [on.length, verified]);
  useEffectG(() => {
    if (!listo) return undefined;
    listo(verified ? null : (on.length === CUANTAS ? null : "Enciende " + CUANTAS + " (llevas " + on.length + ")"));
    return () => listo(null);
  }, [on.length, verified]);

  function verificar() {
    if (verified || on.length !== CUANTAS) return;
    setVerified(true);
    const aciertos = frases.filter((f) => f.si && on.indexOf(f.id) >= 0).length;
    onSolve(aciertos === CUANTAS, {
      emoji: "💡", a: "Lo que de verdad cambió con la Reforma Agraria",
      userAnswer: frases.filter((f) => on.indexOf(f.id) >= 0).map((f) => f.t).join(" · ") || "(ninguna)",
      correctAnswer: frases.filter((f) => f.si).map((f) => f.t).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", height: "100%", width: "100%", paddingTop: 34 }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>La Reforma Agraria de 1964: ¿qué pasó de verdad?</span>
        <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12.5, color: "#ffe79a", marginTop: 2 }}>Son {CUANTAS}.</div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, width: 440, flexShrink: 0 }}>
        {/* el campesino: a quién le pasó todo esto */}
        <div style={{ width: 96, height: 128, borderRadius: 10, overflow: "hidden", border: "2px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.07)", flexShrink: 0 }}>
          <J7T3Fig src="assets/j7t3-campesino.jpg" emoji="🧑‍🌾" w="100%" h="100%" radius={8} />
        </div>
        <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 }}>
          {frases.map((f) => {
            const enc = on.indexOf(f.id) >= 0;
            const caso = !verified ? null : (enc ? (f.si ? "bien" : "mal") : (f.si ? "falto" : "fuera"));
            let bd = enc ? "#ffd980" : "rgba(255,255,255,0.26)";
            let bg = enc ? "linear-gradient(180deg,#fff6d8,#f6e3a8)" : "rgba(0,0,0,0.3)";
            let col = enc ? "#3a2608" : "rgba(255,255,255,0.86)";
            if (caso === "bien") { bd = "#2ecc8f"; bg = "linear-gradient(180deg,#d8ffee,#a8f0cf)"; col = "#06381f"; }
            if (caso === "mal") { bd = "#ff6b6b"; bg = "linear-gradient(180deg,#ffdede,#ffb3b3)"; col = "#4a0d0d"; }
            if (caso === "falto") { bd = "#f2b84b"; bg = "rgba(242,184,75,0.2)"; col = "#ffe79a"; }
            if (caso === "fuera") { bd = "rgba(255,255,255,0.16)"; bg = "rgba(0,0,0,0.26)"; col = "rgba(255,255,255,0.6)"; }
            return (
              <div key={f.id} data-qa="lampara" onClick={() => tocar(f.id)}
                style={{ display: "flex", alignItems: "center", gap: 8, boxSizing: "border-box", borderRadius: 11, border: "2px solid " + bd, background: bg, color: col, padding: "6px 9px", cursor: verified ? "default" : "pointer", boxShadow: enc && !verified ? "0 0 16px rgba(255,217,128,0.5)" : "none" }}>
                <span style={{ flexShrink: 0, fontSize: 15, lineHeight: 1, filter: enc ? "none" : "grayscale(1) brightness(0.7)" }}>💡</span>
                <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.2 }}>
                  {f.t}
                  {caso === "falto" && <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 8.5, background: "#f2b84b", color: "#2a1a00", borderRadius: 999, padding: "1px 6px", marginLeft: 6, whiteSpace: "nowrap" }}>ESTA SÍ PASÓ</span>}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", width: "100%", minHeight: 0, marginTop: 6 }}>
        {verified && (
          <div style={{ width: 440, boxSizing: "border-box", borderRadius: 14, border: "3px solid #2ecc8f", background: "linear-gradient(180deg, rgba(46,204,143,0.96), rgba(22,120,80,0.96))", color: "#eafff4", padding: "8px 13px", boxShadow: "0 0 28px rgba(46,204,143,0.55)" }}>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11, letterSpacing: "0.1em", color: "#06381f", marginBottom: 3 }}>LO QUE DICE EL LIBRO</div>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.25 }}>
              {frases.filter((f) => !f.si).map((f) => f.p).join(" ")}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const L7T3_ROUNDS = [
  { C: L7T3R1Frontera, verify: true, bubble: (<>Toca la fila para poner<br />o quitar soldados.<br />Y toca los dos letreros.</>) },
  { C: L7T3R2Banano, verify: true, bubble: (<>Toca una columna<br />y sube una caja.<br />Toca una caja y baja.</>) },
  { C: L7T3R3Lamparas, verify: true, bubble: (<>Toca una lámpara<br />y se enciende. Tócala<br />otra vez y se apaga.</>) },
];
