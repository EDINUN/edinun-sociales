// ⚠ RONDA RETIRADA — no se concatena en game-screens.jsx.
// "Infla la burbuja" fue la R3 del Libro 8 hasta el 2026-12-01. La autora la
// encontró aburrida: estirar una burbuja hasta una cifra es, para las manos, lo
// mismo que inclinar la balanza de la R2 (mirar dos números y comparar). La
// sustituye "La lupa viajera". Se guarda por si hace falta volver a mirarla.

// ══════════════════════════════════════════════════════════════════
// R3 · "Infla la burbuja" — ESTIRAR hasta una magnitud.
//
// El gráfico de burbujas de la p. 97, tocable. Tres burbujas de referencia ya
// puestas con su cifra y tres vacías: se estiran hasta el tamaño que les toca.
// UNA SOLA JUGADA (regla 8).
//
// ⚠ SE RESUELVE MIRANDO (regla 18): las de referencia dan la escala.
// ⚠ El ÁREA es proporcional a la población, como el gráfico del libro — por eso
//   el radio va con la raíz cuadrada, no con el número.
// ══════════════════════════════════════════════════════════════════

// Los diez países más poblados de la p. 97, en millones de habitantes.
const J11_L8_POBLACION = [
  { n: "Estados Unidos", v: 329.1 }, { n: "Brasil", v: 211.1 }, { n: "México", v: 127.6 },
  { n: "Colombia", v: 50.3 }, { n: "Argentina", v: 44.8 }, { n: "Canadá", v: 37.4 },
  { n: "Venezuela", v: 32.5 }, { n: "Perú", v: 28.5 }, { n: "Chile", v: 19.0 },
  { n: "Guatemala", v: 17.6 },
];
// Radio = K * raiz(poblacion). K sale de que la mayor (329,1) mida 56 px.
const J11_L8_K = 56 / Math.sqrt(329.1);
const j11L8Radio = (v) => J11_L8_K * Math.sqrt(v);
const J11_L8_RMIN = 8, J11_L8_RMAX = 62;
// ⚠ TOLERANCIA sobre el RADIO, no sobre la población: es lo que el chico mueve.
//   Y con un SUELO de 3,5 px: un 12 % de la burbuja más chica del banco
//   (Guatemala, 17,6 millones -> 12,9 px) son 1,5 px de lienzo, que a esa escala
//   es puntería imposible con el dedo. El suelo no la regala: estirar al mínimo
//   (8 px) sigue estando fuera.
const J11_L8_TOL = 0.12, J11_L8_TOL_MIN = 3.5;
const j11L8Acierta = (r, ok) => r !== null && Math.abs(r - ok) <= Math.max(ok * J11_L8_TOL, J11_L8_TOL_MIN);
const J11_L8_R3_KEY = "j11-l8t4-r3";

function j11L8R3Build() {
  const idx = j11PickIdx(J11_L8_POBLACION, 3, J11_L8_R3_KEY);
  j11Commit(J11_L8_R3_KEY, idx, 5);
  const pedidos = idx.map((i) => J11_L8_POBLACION[i]);
  // Las referencias son otras tres, repartidas de grande a pequeña para que la
  // escala se lea de un vistazo.
  const resto = J11_L8_POBLACION.filter((p) => !pedidos.some((q) => q.n === p.n))
    .sort((a, b) => b.v - a.v);
  const refs = [resto[0], resto[Math.floor(resto.length / 2)], resto[resto.length - 1]];
  return { pedidos, refs };
}

function L8T4R3Burbujas({ onSolve, verifyRef, say, onClear, listo }) {
  const [{ pedidos, refs }] = useStateG(j11L8R3Build);
  const [radios, setRadios] = useStateG(() => pedidos.map(() => null));
  const [estirando, setEstirando] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const cajaRef = useRefG(null);

  const faltan = radios.filter((r) => r === null).length;

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta estirar " + faltan : null));
  }, [faltan, verificado, listo]);
  useEffectG(() => { if (onClear) onClear(null); }, [onClear]);

  // Cada burbuja editable vive en su celda; el radio es la distancia del dedo al
  // centro de la celda. ⚠ Por el scale() del lienzo, todo pasa por el rect real.
  function radioDesde(i, clientX, clientY) {
    const celda = cajaRef.current.querySelector('[data-celda="' + i + '"]');
    if (!celda) return null;
    const r = celda.getBoundingClientRect();
    const escala = r.width / 142;  // 142 = ancho lógico de la celda
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const d = Math.hypot(clientX - cx, clientY - cy) / escala;
    return Math.max(J11_L8_RMIN, Math.min(J11_L8_RMAX, d));
  }
  function abajo(i, e) {
    if (verificado) return;
    e.preventDefault();
    setEstirando(i);
    const r = radioDesde(i, e.clientX, e.clientY);
    if (r !== null) setRadios((rs) => rs.map((x, j) => (j === i ? r : x)));
    if (say) say("Estirando\n" + pedidos[i].n);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mueve(e) {
    if (estirando === null || verificado) return;
    const r = radioDesde(estirando, e.clientX, e.clientY);
    if (r !== null) setRadios((rs) => rs.map((x, j) => (j === estirando ? r : x)));
  }
  function arriba() { setEstirando(null); if (say) say(null); }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    const bien = pedidos.filter((p, i) => j11L8Acierta(radios[i], j11L8Radio(p.v))).length;
    setTimeout(() => {
      onSolve(bien === pedidos.length, {
        emoji: "🫧", a: "Qué tamaño le toca a cada país por su población",
        userAnswer: pedidos.map((p, i) => {
          const ok = j11L8Radio(p.v);
          if (radios[i] === null) return p.n + " (sin estirar)";
          if (j11L8Acierta(radios[i], ok)) return p.n + " (bien)";
          return p.n + (radios[i] > ok ? " (se pasó)" : " (se quedó corto)");
        }).join(" · "),
        correctAnswer: pedidos.map((p) => p.n + " " + String(p.v).replace(".", ",") + " millones").join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  function Celda({ p, i, editable }) {
    const ok = j11L8Radio(p.v);
    const r = editable ? radios[i] : ok;
    const dentro = editable && j11L8Acierta(r, ok);
    // Ámbar mientras se juega (regla 20); verde/rojo solo al verificar.
    const col = !editable ? "#4a7fb5"
      : verificado ? (dentro ? "#2ecc8f" : "#ff6b6b")
      : r === null ? "rgba(255,255,255,0.22)" : "#f2c260";
    return (
      <div data-celda={editable ? i : undefined} data-qa={editable ? "burbuja" : "referencia"}
        onPointerDown={editable ? (e) => abajo(i, e) : undefined}
        onPointerMove={editable ? mueve : undefined}
        onPointerUp={editable ? arriba : undefined}
        style={{
          position: "relative", width: 142, height: 136, touchAction: "none",
          cursor: editable && !verificado ? "ew-resize" : "default",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
        <svg width={142} height={136} viewBox="0 0 142 136" style={{ position: "absolute", inset: 0 }}>
          {/* ⚠ Al verificar, el contorno DORADO enseña el tamaño que tocaba: de un
              vistazo se ve si se quedó corto o se pasó (regla 33). */}
          {editable && verificado && (
            <circle cx={71} cy={62} r={ok} fill="none" stroke="#fce9a8" strokeWidth="2" strokeDasharray="5 4" />
          )}
          <circle cx={71} cy={62} r={r === null ? J11_L8_RMIN : r}
            fill={col} fillOpacity={editable ? 0.55 : 0.4}
            stroke={col} strokeWidth="2"
            style={{ transition: estirando === i ? "none" : "r 0.18s ease, fill 0.2s, stroke 0.2s" }} />
          {/* ⚠ Si es tocable, TIENE que parecerlo (regla 32): la burbuja sin
              estirar es un punto de 8 px que no invita a nada. Se le pone un aro
              de agarre con la flecha de estirar, en blanco neutro — nunca verde
              ni rojo, que eso solo sale al verificar (regla 20). */}
          {editable && !verificado && r === null && (
            <g style={{ pointerEvents: "none" }}>
              <circle cx={71} cy={62} r={22} fill="none" stroke="rgba(255,255,255,0.55)" strokeWidth="1.6" strokeDasharray="4 4" />
              <text x={71} y={67} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 15, fill: "rgba(255,255,255,0.8)" }}>↔</text>
            </g>
          )}
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 2, textAlign: "center", pointerEvents: "none" }}>
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, color: editable ? "#fce9a8" : "rgba(255,255,255,0.7)", lineHeight: 1.1 }}>{p.n}</div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#fff", lineHeight: 1.15 }}>{String(p.v).replace(".", ",")}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Dale a cada país el tamaño que le corresponde.
      </div>

      {/* ⚠ Las seis burbujas iban en una sola rejilla y no se veía cuáles se
          tocan: la autora abrió la ronda y no supo por dónde empezar. Ahora cada
          fila lleva su rótulo y una línea las separa. */}
      <div ref={cajaRef} style={{ width: 452, borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "1.5px solid rgba(242,194,96,0.3)", padding: "6px 4px 8px" }}>
        <div style={{ textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, letterSpacing: "0.05em", color: "rgba(255,255,255,0.65)", textTransform: "uppercase", marginBottom: 2 }}>
          Estas ya están puestas · mírales el tamaño
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", justifyItems: "center" }}>
          {refs.map((p, i) => <Celda key={"ref" + i} p={p} i={i} editable={false} />)}
        </div>
        <div style={{ height: 1, background: "rgba(242,194,96,0.3)", margin: "6px 10px" }} />
        <div style={{ textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.05em", color: "#9fe8ff", textTransform: "uppercase", marginBottom: 2 }}>
          Estira estas tres con el dedo
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", justifyItems: "center" }}>
          {pedidos.map((p, i) => <Celda key={"ped" + i} p={p} i={i} editable={true} />)}
        </div>
      </div>

      {/* ⚠ 410 y no 452: a 452 esta línea llega a 224 px del borde izquierdo del
          lienzo y roza el nombre de la guía, que acaba en 228. Se vio al meter el
          cuadro celeste del enunciado, que baja el bloque ~17 px. Mismo arreglo que
          el pie de las rondas del Libro 4. */}
      <div style={{ width: 410, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 10, letterSpacing: "0.05em", color: "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>
        millones de habitantes
      </div>
    </div>
  );
}
