// ══════════════════════════════════════════════════════════════════
// LIBRO 9 · TEMA 2 · "El sentido de las revoluciones independentistas de
// América Latina" — 13 años — D.C.D. CS.4.1.35 — L9T2_ROUNDS:
//   R1 "La mesa de Felipe V"      — MOVER CONTROLES (palancas)
//   R2 "1780"                     — ORDENAR EN EL TIEMPO
//   R3 "El muro que quedó en pie" — DERRIBAR bloques
//
// ⚠ Las tres manos son nuevas en este juego: ninguna repite las seis del Libro 4
// (deslizar una línea · trazar una ruta · encajar piezas) ni las del Libro 8
// (colocar rótulos · volcar una balanza · pasear una lupa). Regla de la autora:
// los temas del MISMO libro deben diferenciarse al máximo, y al Libro 9 todavía
// le queda un tema con otras tres manos.
//
// ⚠ DATOS: todo sale del tema (libro pp. 101-103) y su cuaderno (pp. 71-72). No se
// inventa ni una cifra ni un hecho. Los textos de las fichas son citas recortadas.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. Ni Felipe V, ni Túpac
// Amaru II, ni Bolívar. Las figuras de la R2 son siluetas sin rostro.
//
// ⚠ EL BOCADILLO DE CADA RONDA NO CAMBIA (lo pidió la autora): aquí no se llama a
// `say()` con texto. Lo que haya que advertir va en el bocadillo fijo.
// ⚠ NADA DE TEXTO DEBAJO DEL EJERCICIO: el revelado se hace en el idioma de cada
// mecánica (la palanca viaja sola, la ficha se recoloca, el bloque se cae).
// ══════════════════════════════════════════════════════════════════

const J11_L9T2_ENUN = {
  width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff",
  background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// ══════════════════════════════════════════════════════════════════
// R1 · "La mesa de Felipe V" — MOVER CONTROLES.
//
// Las cuatro Reformas Borbónicas, cada una en una palanca. El chico la arrastra
// hacia arriba o hacia abajo y el dibujito de al lado se mueve con ella: las
// monedas se amontonan, la torre del poder local se encoge, el territorio se parte
// en regiones, la corona entra en el barco.
//
// ⚠ NO ES UN TEST: no se elige entre opciones escritas, se mueve la cosa y se ve
// pasar lo que dice el libro mientras se mueve.
//
// ⚠ Las cuatro son TEXTUALES de la p. 102: «un cobro mayor de impuestos y mejor
// gestionado; una reducción de la influencia y autonomía de los poderes locales;
// la división del territorio americano en regiones más pequeñas y de fácil
// control; y en una mayor participación de la Corona en la actividad comercial».
// ══════════════════════════════════════════════════════════════════

// ⚠ Cada palanca lleva una FOTO DE FONDO y, encima, su figura que se mueve con la
// mano. La foto da el ambiente; la figura es la que cuenta lo que está pasando, así
// que no se puede sustituir por la imagen. **El juego funciona sin las fotos**: si
// alguna falta, esa palanca se queda con su fondo liso y nada se rompe.
// ⚠ LA DEL TERRITORIO NO ES UN MAPA, y no puede serlo: en este repo un mapa sale
// SIEMPRE de datos reales, nunca generado como imagen. Son mojones de piedra.
const J11_PALANCAS = [
  { id: "imp", n: "Los impuestos", arriba: "Suben", abajo: "Bajan", bien: "arriba", fig: "monedas", img: "reformas-impuestos.jpg" },
  { id: "pod", n: "Los poderes locales", arriba: "Mandan más", abajo: "Mandan menos", bien: "abajo", fig: "torre", img: "reformas-poderes.jpg" },
  { id: "ter", n: "El territorio", arriba: "De una pieza", abajo: "Partido en regiones", bien: "abajo", fig: "territorio", img: "reformas-territorio.jpg" },
  { id: "com", n: "La Corona en el comercio", arriba: "Entra", abajo: "Se queda fuera", bien: "arriba", fig: "corona", img: "reformas-comercio.jpg" },
];

// Carga la foto solo si existe. Mismo patrón que J11Pieza en el Libro 4: el juego
// no depende de que la autora las haya generado.
function J11FondoPalanca({ img }) {
  const [hay, setHay] = useStateG(false);
  useEffectG(() => {
    if (!img) return;
    const i = new Image();
    i.onload = () => setHay(true);
    i.src = "assets/" + img;
  }, [img]);
  if (!hay) return null;
  return (
    <div style={{ position: "absolute", inset: 0, borderRadius: 14, overflow: "hidden", pointerEvents: "none" }}>
      <img src={"assets/" + img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }} />
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,22,32,0.72), rgba(4,22,32,0.84))" }} />
    </div>
  );
}
const J11_R1_L9_KEY = "edinun_j11_l9t2_r1_v1";
const J11_R1_L9_TOL = 0.25;          // hay que llevar la palanca al cuarto final del carril

function j11L9R1Build() {
  // Tres de las cuatro, y en otro orden. Cap 1: con cuatro combinaciones posibles,
  // basta con no repetir la de la recarga anterior (regla del banco: para un
  // subconjunto de K nunca cap = K).
  const idx = j11PickIdx(J11_PALANCAS, 3, J11_R1_L9_KEY);
  j11Commit(J11_R1_L9_KEY, idx, 1);
  return j11Shuffle(idx).map((i) => J11_PALANCAS[i]);
}

// Los dibujitos. Todos son figuras geométricas: NINGUNO tiene cara (ni las monedas
// ni la corona), que es la regla de los prompts de imagen de este repo.
function J11Figura({ fig, v }) {
  const W = 126, H = 112;
  if (fig === "monedas") {
    const n = 1 + Math.round(v * 4);                  // de 1 a 5 monedas
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        {Array.from({ length: n }).map((_, i) => (
          <g key={i} transform={`translate(63, ${H - 13 - i * 17})`}>
            <ellipse rx={29} ry={9.5} fill="#e8a33d" stroke="#8a5a12" strokeWidth="1.6" />
          </g>
        ))}
      </svg>
    );
  }
  if (fig === "torre") {
    const alto = 16 + v * 80;                          // arriba = mandan más = torre alta
    return (
      <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
        <rect x={44} y={H - alto} width={38} height={alto} rx={4} fill="#9b8ec4" stroke="#4b3f78" strokeWidth="1.8" />
        <rect x={36} y={H - alto - 12} width={54} height={12} rx={3} fill="#c9bdf0" stroke="#4b3f78" strokeWidth="1.8" />
      </svg>
    );
  }
  if (fig === "territorio") {
    // arriba (v=1) = de una pieza · abajo (v=0) = partido en regiones
    const partes = v > 0.66 ? 1 : v > 0.33 ? 2 : 4;
    const sep = (1 - v) * 5;
    const cel = [];
    const cols = partes === 4 ? 2 : partes === 2 ? 2 : 1, filas = partes === 4 ? 2 : 1;
    const aw = (104 - sep * (cols - 1)) / cols, ah = (88 - sep * (filas - 1)) / filas;
    for (let r = 0; r < filas; r++) for (let c = 0; c < cols; c++) {
      cel.push(<rect key={r + "-" + c} x={11 + c * (aw + sep)} y={12 + r * (ah + sep)} width={aw} height={ah} rx={5}
        fill="#6f8f6a" stroke="#2f4a2c" strokeWidth="1.6" />);
    }
    return <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>{cel}</svg>;
  }
  // corona: entra o sale de la caja del comercio
  const y = 18 + v * 66;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <rect x={18} y={58} width={90} height={50} rx={6} fill="none" stroke="#4fd8ff" strokeWidth="2.4" strokeDasharray="7 5" />
      <g transform={`translate(63, ${y})`}>
        <path d="M-23 13 L-23 -7 L-13 4 L0 -13 L13 4 L23 -7 L23 13 Z" fill="#f2c260" stroke="#8a5a12" strokeWidth="2" strokeLinejoin="round" />
      </g>
    </svg>
  );
}

function L9T2R1Mesa({ onSolve, verifyRef, say, listo }) {
  const [palancas] = useStateG(j11L9R1Build);
  const [val, setVal] = useStateG({});        // id de palanca -> 0 (abajo) .. 1 (arriba)
  const [verificado, setVerificado] = useStateG(false);
  const [agarrada, setAgarrada] = useStateG(null);
  const pistasRef = useRefG({});
  const carriles = useRefG({});

  // Todas arrancan en el medio: hay que mover las tres.
  const v = (id) => (val[id] === undefined ? 0.5 : val[id]);
  const movidas = palancas.filter((p) => Math.abs(v(p.id) - 0.5) > 0.12).length;
  useEffectG(() => {
    if (listo) listo(movidas < palancas.length ? "Mueve las tres palancas" : null);
  }, [movidas, palancas.length, listo]);

  function desde(id, e) {
    const r = carriles.current[id];
    if (!r) return 0.5;
    const caja = r.getBoundingClientRect();
    const t = 1 - (e.clientY - caja.top) / caja.height;
    return Math.max(0, Math.min(1, t));
  }
  function onDown(id, e) {
    if (verificado) return;
    e.preventDefault();
    setAgarrada(id);
    setVal((o) => ({ ...o, [id]: desde(id, e) }));
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(id, e) {
    if (agarrada !== id || verificado) return;
    setVal((o) => ({ ...o, [id]: desde(id, e) }));
  }
  function onUp() { setAgarrada(null); }

  const acertada = (p) => (p.bien === "arriba" ? v(p.id) >= 1 - J11_R1_L9_TOL : v(p.id) <= J11_R1_L9_TOL);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    pistasRef.current = {};
    palancas.forEach((p) => { pistasRef.current[p.id] = acertada(p); });
    const aciertos = palancas.filter((p) => pistasRef.current[p.id]).length;
    setTimeout(() => {
      onSolve(aciertos === palancas.length, {
        emoji: "👑", a: "Qué hizo cada Reforma Borbónica",
        userAnswer: palancas.map((p) => p.n + ": " + (v(p.id) > 0.5 ? p.arriba.toLowerCase() : p.abajo.toLowerCase())).join(" · "),
        correctAnswer: palancas.map((p) => p.n + ": " + (p.bien === "arriba" ? p.arriba.toLowerCase() : p.abajo.toLowerCase())).join(" · "),
      }, aciertos);
    }, 1600);
  }
  verifyRef.current = verificar;

  // ⚠ La ronda tiene que LLENAR el carril de 462. Medía 250 y sobraban 105 px arriba
  // y otros tantos abajo —la autora lo cazó en una captura—, porque el contenido va
  // centrado y era pequeño. La cuenta ahora: enunciado 29 + 12 de hueco + la caja de
  // la palanca (8+30+4+15+4+CARRIL+4+15+8). Con CARRIL 176 da 399 de 462.
  const ANCHO = 146, CARRIL = 168, FIG = 112;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div data-qa="enunciado" style={J11_L9T2_ENUN}>
        ¿Qué hizo cada Reforma Borbónica en América?
      </div>

      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "center", gap: 7 }}>
        {palancas.map((p) => {
          const vv = v(p.id);                                  // lo que puso el chico, siempre
          const ok = verificado && pistasRef.current[p.id];
          const vBien = p.bien === "arriba" ? 1 : 0;            // dónde iba
          const col = verificado ? (ok ? "#2ecc8f" : "#ff6b6b") : "#e8a33d";
          const arribaBien = verificado && p.bien === "arriba";
          const abajoBien = verificado && p.bien === "abajo";
          return (
            <div key={p.id} data-qa={"palanca-" + p.id} style={{ position: "relative", width: ANCHO, boxSizing: "border-box", padding: "8px 6px", borderRadius: 14, background: "rgba(0,0,0,0.3)", border: "1.5px solid rgba(255,255,255,0.14)", display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
              <J11FondoPalanca img={p.img} />
              <div style={{ position: "relative", height: 30, display: "flex", alignItems: "center", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, lineHeight: 1.15, color: "#fff" }}>
                {p.n}
              </div>
              {/* la figura, ENCIMA del carril y no a su lado: al lado no cabía */}
              <div style={{ position: "relative", height: FIG, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <J11Figura fig={p.fig} v={vv} />
              </div>

              <div data-qa={"arriba-" + p.id} style={{ position: "relative", fontFamily: "var(--ed-font-ui)", fontWeight: verificado && arribaBien ? 800 : 700, fontSize: 11, color: verificado ? (arribaBien ? "#2ecc8f" : "rgba(255,255,255,0.4)") : (vv > 0.5 ? col : "rgba(255,255,255,0.55)") }}>{p.arriba}</div>

              <div style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <div data-qa={"carril-" + p.id} ref={(el) => { carriles.current[p.id] = el; }}
                  onPointerDown={(e) => onDown(p.id, e)} onPointerMove={(e) => onMove(p.id, e)}
                  onPointerUp={onUp} onPointerCancel={onUp}
                  style={{ position: "relative", width: 34, height: CARRIL, borderRadius: 17, background: "rgba(0,0,0,0.5)", border: "1.5px solid rgba(255,255,255,0.28)", touchAction: "none", cursor: verificado ? "default" : "ns-resize" }}>
                  <div style={{ position: "absolute", left: 15, top: 12, bottom: 12, width: 4, borderRadius: 2, background: "rgba(255,255,255,0.18)" }} />
                  {/* el que iba: solo cuando el chico no acertó, para no repetir */}
                  {verificado && !ok && (
                    <div data-qa={"bien-" + p.id} style={{ position: "absolute", left: "50%", top: (1 - vBien) * (CARRIL - 32) + 4, width: 30, height: 24, marginLeft: -15, borderRadius: 8, background: "rgba(46,204,143,0.25)", border: "2px dashed #2ecc8f" }} />
                  )}
                  {/* el que puso él, donde lo dejó */}
                  <div style={{ position: "absolute", left: "50%", top: (1 - vv) * (CARRIL - 32) + 4, width: 30, height: 24, marginLeft: -15, borderRadius: 8, background: col, border: "1.5px solid rgba(0,0,0,0.45)", boxShadow: "0 2px 6px rgba(0,0,0,0.45)" }} />
                </div>
              </div>

              <div data-qa={"abajo-" + p.id} style={{ position: "relative", fontFamily: "var(--ed-font-ui)", fontWeight: verificado && abajoBien ? 800 : 700, fontSize: 11, color: verificado ? (abajoBien ? "#2ecc8f" : "rgba(255,255,255,0.4)") : (vv <= 0.5 ? col : "rgba(255,255,255,0.55)") }}>{p.abajo}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "1780" — ORDENAR EN EL TIEMPO.
//
// La rebelión de Túpac Amaru II, hecho a hecho, entre 1780 y 1781. Los dos extremos
// de la línea llevan el año escrito, así que no hay que recordarlos: se leen.
//
// ⚠ LO QUE LA LEVANTA POR ENCIMA DE "ORDENA ESTAS TARJETAS": a la derecha hay una
// columna de siluetas —QUIENES LA SOSTIENEN— que se mueve sola con lo que se va
// colocando. Al poner "se integran todas las clases" se llena; al poner "los criollos
// retiran su apoyo" una se apaga; con la ejecución se apagan todas. Es el corazón del
// tema y se VE pasar, no se lee.
//
// ⚠ Son SILUETAS SIN ROSTRO. En este juego no se dibuja ninguna cara de persona real.
//
// ⚠ Los seis hechos son de la p. 103 y están todos DENTRO de 1780-1781, que es lo que
// hace ciertos los dos anclajes de la línea. Los dos que vienen después (los criollos
// inician sus propios procesos · las élites se suman) NO entran aquí: son de otro
// momento y de otro asunto.
// ══════════════════════════════════════════════════════════════════

const J11_L9_HECHOS = [
  { id: "h1", t: "Estalla la rebelión en territorio peruano", ano: "1780", sost: 1 },
  { id: "h2", t: "Se integran en ella todas las clases sociales", sost: 4 },
  { id: "h3", t: "Los criollos ven que la rebelión es popular", sost: 4 },
  { id: "h4", t: "Los criollos retiran su apoyo", sost: 3 },
  { id: "h5", t: "Ejecutan a Túpac Amaru II", ano: "1781", sost: 0 },
  { id: "h6", t: "Termina la rebelión", sost: 0 },
];
const J11_R2_L9_KEY = "edinun_j11_l9t2_r2_v1";
const J11_L9_HUECOS = 4;

function j11L9R2Build() {
  // Cuatro de los seis, SIN cambiarles el orden: el orden es la historia y no se toca.
  // Quince combinaciones posibles; cap 2 para que no salga ninguna de las dos recargas
  // anteriores (banco de 15, muy por encima del cap: no se parte en grupos fijos).
  const combos = [];
  for (let a = 0; a < 6; a++) for (let b = a + 1; b < 6; b++) for (let c = b + 1; c < 6; c++) for (let d = c + 1; d < 6; d++) combos.push([a, b, c, d]);
  const idx = j11PickIdx(combos, 1, J11_R2_L9_KEY);
  j11Commit(J11_R2_L9_KEY, idx, 2);
  const fichas = combos[idx[0]].map((i) => J11_L9_HECHOS[i]);
  return { fichas, orden: j11Shuffle(fichas.map((f) => f.id)) };
}

// Las siluetas: cuántas sostienen la rebelión según el ÚLTIMO hecho colocado en orden.
function J11Siluetas({ n, apagadas }) {
  return (
    <div data-qa="sostienen" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
      <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, lineHeight: 1.15, textAlign: "center", color: "rgba(255,255,255,0.8)" }}>
        Quienes la sostienen
      </div>
      <svg width={92} height={176} viewBox="0 0 92 176" style={{ display: "block" }}>
        {[0, 1, 2, 3].map((i) => {
          const dentro = i < n && !apagadas;
          const x = 8 + (i % 2) * 44, y = 10 + Math.floor(i / 2) * 84;
          return (
            <g key={i} transform={"translate(" + x + ", " + y + ")"} opacity={dentro ? 1 : 0.22}
              style={{ transition: "opacity 0.45s ease" }}>
              <circle cx={14} cy={14} r={11} fill={dentro ? "#e8a33d" : "#5b6b74"} />
              <path d="M-2 64 C-2 38, 30 38, 30 64 Z" fill={dentro ? "#e8a33d" : "#5b6b74"} />
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function L9T2R2Linea({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11L9R2Build);
  const [huecos, setHuecos] = useStateG([null, null, null, null]);
  const [historial, setHistorial] = useStateG([]);
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const estado = useRefG([]);
  estado.current = huecos;

  const ficha = (id) => cfg.fichas.find((f) => f.id === id);
  const enBandeja = cfg.orden.filter((id) => huecos.indexOf(id) === -1);
  const faltan = huecos.filter((h) => !h).length;

  useEffectG(() => { if (listo) listo(faltan > 0 ? "Coloca las cuatro fichas" : null); }, [faltan, listo]);
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : {
      puede: historial.length > 0,
      fn: () => {
        setHistorial((h) => {
          const ult = h[h.length - 1];
          if (ult === undefined) return h;
          setHuecos((q) => { const r = q.slice(); r[ult] = null; return r; });
          return h.slice(0, -1);
        });
      },
    });
    return () => { if (onClear) onClear(null); };
  }, [historial, verificado, onClear]);

  function onDown(id, e) {
    if (verificado) return;
    e.preventDefault();
    const i = estado.current.indexOf(id);
    if (i !== -1) {                       // una ficha ya puesta se vuelve a arrastrar
      setHuecos((q) => { const r = q.slice(); r[i] = null; return r; });
      setHistorial((h) => h.filter((x) => x !== i));
    }
    setArrastre({ id: id, desde: i === -1 ? null : i, x: e.clientX, y: e.clientY });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMoveGlobal(e) { if (arrastre) setArrastre((a) => (a ? { id: a.id, desde: a.desde, x: e.clientX, y: e.clientY } : a)); }
  function onUpGlobal(e) {
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    const bajo = document.elementFromPoint(e.clientX, e.clientY);
    const g = bajo && bajo.closest ? bajo.closest("[data-qa^=hueco-]") : null;
    if (!g) return;                       // soltada fuera: se queda en la bandeja
    const i = parseInt(g.getAttribute("data-qa").replace("hueco-", ""), 10);
    const ocupa = estado.current[i];
    // Hueco ocupado + la ficha venía de otro hueco = se cambian las dos de sitio.
    // Si venía de la bandeja no hay con qué cambiarla, así que no se hace nada.
    if (ocupa && a.desde === null) return;
    setHuecos((q) => {
      const r = q.slice();
      if (ocupa && a.desde !== null) r[a.desde] = ocupa;
      r[i] = a.id;
      return r;
    });
    setHistorial((h) => h.concat(ocupa && a.desde !== null ? [i, a.desde] : [i]));
  }

  // Cuántas siluetas sostienen: manda el último hecho colocado, leyendo de arriba abajo.
  const colocados = huecos.filter(Boolean);
  const ultima = colocados.length ? ficha(colocados[colocados.length - 1]) : null;
  const sost = ultima ? ultima.sost : 0;
  const apagadas = !!(ultima && ultima.sost === 0);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (onClear) onClear(null);
    const q = estado.current;
    const aciertos = cfg.fichas.filter((f, i) => q[i] === f.id).length;
    setTimeout(() => {
      onSolve(aciertos === J11_L9_HUECOS, {
        emoji: "🕰️", a: "El orden de la rebelión de 1780",
        userAnswer: q.map((id) => (id ? ficha(id).t : "(vacío)")).join(" → "),
        correctAnswer: cfg.fichas.map((f) => f.t).join(" → "),
      }, aciertos);
    }, 2000);
  }
  verifyRef.current = verificar;

  const ALTO = verificado ? 82 : 56;
  return (
    <div onPointerMove={onMoveGlobal} onPointerUp={onUpGlobal} onPointerCancel={() => setArrastre(null)}
      style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, touchAction: "none" }}>
      <div data-qa="enunciado" style={J11_L9T2_ENUN}>
        La rebelión de Túpac Amaru II duró un año.
      </div>

      <div style={{ position: "relative", display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 16, background: "rgba(0,0,0,0.28)", border: "1.5px solid rgba(255,255,255,0.12)" }}>
        <J11FondoPalanca img="rebelion-plaza.jpg" />
        {/* la línea, con los dos años anclados: los extremos se LEEN, no se recuerdan */}
        <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "flex-end", justifyContent: "space-between", height: J11_L9_HUECOS * ALTO + (J11_L9_HUECOS - 1) * 6, fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 14, color: "#fce9a8" }}>
          <div>1780</div>
          <div>1781</div>
        </div>
        <div style={{ position: "relative", width: 4, borderRadius: 2, background: "linear-gradient(180deg,#fce9a8,rgba(252,233,168,0.3))", alignSelf: "stretch" }} />

        <div style={{ position: "relative", display: "flex", flexDirection: "column", gap: 6 }}>
          {[0, 1, 2, 3].map((i) => {
            const id = huecos[i];
            const f = id ? ficha(id) : null;
            const correcta = cfg.fichas[i];
            const bien = verificado && id === correcta.id;
            const mal = verificado && !!id && !bien;
            return (
              <div key={i} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <div data-qa={"hueco-" + i}
                  style={{ width: verificado ? 178 : 262, minHeight: ALTO, boxSizing: "border-box", borderRadius: 9, padding: "4px 9px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
                    background: f ? (bien ? "#2ecc8f" : mal ? "#ff6b6b" : "#e8a33d") : "rgba(0,0,0,0.3)",
                    border: f ? "1.5px solid rgba(0,0,0,0.45)" : "1.5px dashed rgba(255,255,255,0.3)",
                    fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, lineHeight: 1.25,
                    color: f ? "#06303f" : "rgba(255,255,255,0.45)", cursor: f && !verificado ? "grab" : "default",
                    opacity: arrastre && arrastre.id === id ? 0.3 : 1 }}
                  onPointerDown={(e) => { if (f) onDown(id, e); }}>
                  {f ? f.t : "·"}
                </div>
                {/* Al verificar, al lado sale la que iba ahí, SIN borrar lo que eligió el
                    chico (regla 6). La columna de siluetas se retira para dejarle sitio. */}
                {verificado && (
                  <div data-qa={"correcta-" + i}
                    style={{ width: 178, minHeight: ALTO, boxSizing: "border-box", borderRadius: 9, padding: "4px 9px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
                      background: "rgba(46,204,143,0.18)", border: "1.5px dashed #2ecc8f",
                      fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, lineHeight: 1.25, color: "#9ff0cd" }}>
                    {correcta.ano ? correcta.ano + " · " + correcta.t : correcta.t}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {!verificado && <J11Siluetas n={sost} apagadas={apagadas} />}
      </div>

      {!verificado && <div data-qa="bandeja" style={{ width: 452, minHeight: 92, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, flexWrap: "wrap" }}>
        {enBandeja.map((id) => {
          const f = ficha(id);
          return (
            <div key={id} data-qa={"ficha-" + id} onPointerDown={(e) => onDown(id, e)}
              style={{ width: 218, minHeight: 42, boxSizing: "border-box", borderRadius: 9, padding: "5px 10px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", background: "rgba(0,0,0,0.4)", border: "1.5px solid rgba(242,194,96,0.6)", color: "#fce9a8", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, lineHeight: 1.25, cursor: verificado ? "default" : "grab", opacity: arrastre && arrastre.id === id ? 0.3 : 1 }}>
              {f.t}
            </div>
          );
        })}
        {enBandeja.length === 0 && (
          <div data-qa="listo" style={{ padding: "7px 18px", borderRadius: 10, background: "rgba(0,0,0,0.35)", border: "1.5px solid rgba(252,233,168,0.55)", color: "#fce9a8", fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 15 }}>
            ¡Listo!
          </div>
        )}
      </div>}

      {arrastre && (() => {
        const f = ficha(arrastre.id);
        if (!f) return null;
        return (
          <PortalToBody>
            <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", width: 218, boxSizing: "border-box", borderRadius: 9, padding: "5px 10px", textAlign: "center", background: "#e8a33d", color: "#06303f", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, lineHeight: 1.25, boxShadow: "0 6px 18px rgba(0,0,0,0.45)" }}>
              {f.t}
            </div>
          </PortalToBody>
        );
      })()}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "El muro que quedó en pie" — DERRIBAR.
//
// Cierra el tema con su frase: «Los procesos de independencia en América Latina
// terminaron con el dominio español, sin embargo no fueron capaces de eliminar el
// orden colonial ni la forma en que se relacionaba la sociedad, cuyos privilegios y
// desigualdades se mantendrían aún tras la independencia» (p. 103).
//
// Se tira de los bloques. Al verificar, el del dominio español SE CAE y los demás
// se sacuden y siguen en su sitio: la imagen final es el muro todavía en pie con un
// hueco arriba. Eso es el revelado — no hay ni una línea de texto explicándolo.
//
// ⚠ EL MURO NO ES UNA PILA. Es una pared de piedras sueltas, y las posiciones se
// barajan en cada partida. Si el bloque que cae fuera siempre el de arriba, se
// acertaría por postura y no por historia; y si fuera abajo, la pared tendría que
// desplomarse entera para ser creíble.
//
// ⚠ A la autora se le advirtió que esta ronda, por debajo, decide "cuál cae y cuál
// no" — dos montones con buen disfraz. Lo eligió igual, sabiéndolo, porque la mano
// y la imagen final valen la pena. No hace falta volver a discutirlo.
// ══════════════════════════════════════════════════════════════════

const J11_L9_QUEDARON = [
  "El orden colonial",
  "Los privilegios de unos pocos",
  "Las desigualdades",
  "Los abusos",
  "La forma de relacionarse la sociedad",
];
const J11_L9_CAYO = "El dominio español";
const J11_R3_L9_KEY = "edinun_j11_l9t2_r3_v1";

function j11L9R3Build() {
  // El que se cayó va siempre; los otros tres salen de los cinco que el libro dice
  // que se mantuvieron. Diez combinaciones; cap 2.
  const idx = j11PickIdx(J11_L9_QUEDARON, 3, J11_R3_L9_KEY);
  j11Commit(J11_R3_L9_KEY, idx, 2);
  const bloques = [{ id: "cayo", t: J11_L9_CAYO, cae: true }].concat(
    idx.map((i, k) => ({ id: "q" + i, t: J11_L9_QUEDARON[i], cae: false }))
  );
  return { bloques: j11Shuffle(bloques) };
}

function L9T2R3Muro({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11L9R3Build);
  const [fuera, setFuera] = useStateG({});       // id -> true si el chico tiró de él
  const [historial, setHistorial] = useStateG([]);
  const [verificado, setVerificado] = useStateG(false);
  const [arrastre, setArrastre] = useStateG(null);
  const estado = useRefG({});
  estado.current = fuera;
  const refs = useRefG({});
  const inicio = useRefG(null);

  const tirados = cfg.bloques.filter((b) => fuera[b.id]).length;
  useEffectG(() => { if (listo) listo(tirados === 0 ? "Tira de algún bloque" : null); }, [tirados, listo]);
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : {
      puede: historial.length > 0,
      fn: () => {
        setHistorial((h) => {
          const ult = h[h.length - 1];
          if (!ult) return h;
          setFuera((f) => { const q = Object.assign({}, f); delete q[ult]; return q; });
          return h.slice(0, -1);
        });
      },
    });
    return () => { if (onClear) onClear(null); };
  }, [historial, verificado, onClear]);

  // ⚠ SE TIRA DEL BLOQUE: se arrastra fuera del muro y cae al suelo. El toque seco
  // (sin mover, umbral de 7 px) vale de respaldo, como en el Libro 8 — pero la mano
  // de esta ronda es TIRAR, y no puede ser "tocar para marcar": ese gesto ya es el de
  // la R3 del Tema 1 de este mismo libro, y los seis verbos del Libro 9 tienen que
  // ser distintos entre sí.
  function onDownBloque(id, e) {
    if (verificado) return;
    e.preventDefault();
    inicio.current = { id: id, x: e.clientX, y: e.clientY };
    setArrastre({ id: id, x: e.clientX, y: e.clientY });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMoveBloque(e) { if (arrastre) setArrastre((a) => (a ? { id: a.id, x: e.clientX, y: e.clientY } : a)); }
  function onUpBloque(e) {
    const ini = inicio.current;
    inicio.current = null;
    if (!arrastre || !ini) { setArrastre(null); return; }
    const id = arrastre.id;
    setArrastre(null);
    const seco = Math.hypot(e.clientX - ini.x, e.clientY - ini.y) < 7;
    const bajo = document.elementFromPoint(e.clientX, e.clientY);
    const enSuelo = !!(bajo && bajo.closest && bajo.closest("[data-qa=suelo]"));
    const enMuro = !!(bajo && bajo.closest && bajo.closest("[data-qa=muro]"));
    if (seco) { tocar(id); return; }
    if (estado.current[id] && enMuro) { tocar(id); return; }      // devolverlo a la pared
    if (!estado.current[id] && enSuelo) { tocar(id); return; }    // tirarlo al suelo
  }
  function tocar(id) {
    if (verificado) return;
    if (fuera[id]) {
      setFuera((f) => { const q = Object.assign({}, f); delete q[id]; return q; });
      setHistorial((h) => h.filter((x) => x !== id));
      return;
    }
    setFuera((f) => Object.assign({}, f, { [id]: true }));
    setHistorial((h) => h.concat([id]));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (onClear) onClear(null);
    const f = estado.current;
    const aciertos = cfg.bloques.filter((b) => !!f[b.id] === b.cae).length;
    // El revelado es físico: el que se cayó sale volando y los demás se sacuden.
    // ⚠ Con element.animate(), no con una transición CSS: React vuelve a pintar y la
    // transición no llega a arrancar (es la misma piedra con la que ya se tropezó el
    // arrastre de juego-12).
    setTimeout(() => {
      cfg.bloques.forEach((b) => {
        const el = refs.current[b.id];
        if (!el || !el.animate) return;
        // ⚠ El que se cae se va DEL TODO (opacity 0). Dejándolo a 0,15 seguía ocupando
        // sitio encima del bloque de abajo y el medidor de espacios lo cazaba como
        // solape en los tres viewports. Y la imagen que cierra el tema es el muro CON
        // UN HUECO, no un bloque traslúcido tapando a otro.
        // Si el chico ya había tirado de él, no hay nada que tirar: está en el suelo.
        if (b.cae) {
          if (f[b.id]) return;
          el.animate([{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(96px) rotate(9deg)", opacity: 0 }],
            { duration: 750, easing: "cubic-bezier(.4,0,.9,.4)", fill: "forwards" });
        } else {
          el.animate([{ transform: "translateX(0)" }, { transform: "translateX(-3px)" }, { transform: "translateX(3px)" }, { transform: "translateX(0)" }],
            { duration: 360, iterations: 2 });
        }
      });
    }, 120);
    setTimeout(() => {
      onSolve(aciertos === cfg.bloques.length, {
        emoji: "🧱", a: "Qué derribó de verdad la independencia",
        userAnswer: cfg.bloques.filter((b) => f[b.id]).map((b) => b.t).join(" · ") || "(no tiró de ninguno)",
        correctAnswer: J11_L9_CAYO,
      }, aciertos);
    }, 2000);
  }
  verifyRef.current = verificar;

  const ANCHO = 216, ALTO = 124;
  return (
    <div onPointerMove={onMoveBloque} onPointerUp={onUpBloque} onPointerCancel={() => { inicio.current = null; setArrastre(null); }}
      style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12, touchAction: "none" }}>
      <div data-qa="enunciado" style={J11_L9T2_ENUN}>
        ¿Qué derribó de verdad la independencia?
      </div>

      {/* el muro */}
      <div data-qa="muro" style={{ position: "relative", width: ANCHO * 2 + 8, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, padding: 10, borderRadius: 12, background: "rgba(0,0,0,0.28)", border: "1.5px solid rgba(255,255,255,0.14)" }}>
        <J11FondoPalanca img="muro-colonial.jpg" />
        {cfg.bloques.map((b) => {
          const sacado = !!fuera[b.id];
          const ok = verificado && sacado === b.cae;
          const falto = verificado && !sacado && b.cae;       // se cayó y no lo sacaste
          const sobra = verificado && sacado && !b.cae;       // lo sacaste y seguía en pie
          // ⚠ LO PIDIO LA AUTORA el 2026-12-09, repasando todo el juego tras
          //   arreglar el Libro 10 Tema 2: un bloque que hacia bien en QUEDARSE en
          //   el muro salia con borde VERDE, y ese verde premiaba algo que ella no
          //   habia hecho. Solo habla lo que necesita explicacion:
          //     - lo que se quedo y hacia bien en quedarse -> borde neutro, sin nada
          //     - lo que se quedo y DEBIA caer             -> rojo, ✗ y "Te falto"
          //     - lo que saco                             -> se juzga abajo, en el
          //       suelo, que es donde esta su ficha: aqui queda su hueco, neutro.
          // ⚠ AMBAR para lo que falto (asi estaba antes y asi lo mando unificar la
          //   autora el 2026-12-09): olvidarse no es equivocarse. Lo que saco mal se
          //   ve rojo abajo, en el suelo.
          const borde = falto ? "#f1c40f" : "rgba(255,255,255,0.20)";
          return (
            <div key={b.id} data-qa={"bloque-" + b.id} ref={(el) => { refs.current[b.id] = el; }}
              onPointerDown={(e) => onDownBloque(b.id, e)}
              style={{ position: "relative", minHeight: ALTO, opacity: arrastre && arrastre.id === b.id ? 0.3 : 1, boxSizing: "border-box", borderRadius: 7, padding: "6px 10px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
                background: sacado ? "rgba(0,0,0,0.35)" : "linear-gradient(180deg,#8c8378,#6b6359)",
                border: verificado ? "2.5px solid " + borde : sacado ? "2px dashed rgba(232,163,61,0.9)" : "2px solid rgba(0,0,0,0.4)",
                boxShadow: sacado ? "none" : "inset 0 2px 0 rgba(255,255,255,0.18), inset 0 -3px 0 rgba(0,0,0,0.25)",
                fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 14, lineHeight: 1.25,
                color: sacado ? "rgba(255,255,255,0.5)" : "#1d1812",
                cursor: verificado ? "default" : "pointer", userSelect: "none" }}>
              {verificado && falto ? "✗ Te faltó: " : ""}{b.t}
            </div>
          );
        })}
      </div>

      {/* el suelo: donde van a parar los bloques de los que se ha tirado */}
      <div data-qa="suelo" style={{ width: ANCHO * 2 + 8, minHeight: 74, display: "flex", alignItems: "center", justifyContent: "center", gap: 7, flexWrap: "wrap", borderRadius: 10, border: "1.5px dashed rgba(255,255,255,0.22)", padding: 6 }}>
        {cfg.bloques.filter((b) => fuera[b.id]).map((b) => {
          const ok = verificado && b.cae;                     // tirarlo estaba bien solo si se cayó
          return (
            <div key={b.id} data-qa={"caido-" + b.id} onPointerDown={(e) => onDownBloque(b.id, e)}
              style={{ opacity: arrastre && arrastre.id === b.id ? 0.3 : 1, padding: "9px 13px", borderRadius: 7,
                background: verificado ? (ok ? "#2ecc8f" : "#ff6b6b") : "rgba(232,163,61,0.9)",
                border: verificado ? "2px solid rgba(0,0,0,0.35)" : "2px solid transparent",
                color: "#1d1812", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13,
                cursor: verificado ? "default" : "pointer", userSelect: "none" }}>
              {verificado ? (ok ? "✓ " : "✗ ") : ""}{b.t}
            </div>
          );
        })}
        {tirados === 0 && (
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11, color: "rgba(255,255,255,0.4)" }}>· · ·</div>
        )}
      </div>

      {arrastre && (() => {
        const b = cfg.bloques.find((x) => x.id === arrastre.id);
        if (!b) return null;
        return (
          <PortalToBody>
            <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", padding: "10px 14px", borderRadius: 7, background: "linear-gradient(180deg,#8c8378,#6b6359)", border: "2px solid rgba(0,0,0,0.4)", color: "#1d1812", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
              {b.t}
            </div>
          </PortalToBody>
        );
      })()}
    </div>
  );
}

// ── Las tres rondas del tema ────────────────────────────────────────────────
// ⚠ El bocadillo de cada ronda es FIJO y no cambia durante la partida (lo pidió la
// autora): ninguna de las tres llama a say() con texto.
const L9T2_ROUNDS = [
  { C: L9T2R1Mesa, max: 3, verify: true, bubble: ["Arrastra hasta arriba", "o hasta abajo."].join(String.fromCharCode(10)) },
  { C: L9T2R2Linea, max: 4, verify: true, bubble: ["Ordena los hechos", "de 1780 a 1781."].join(String.fromCharCode(10)), lento: true },
  { C: L9T2R3Muro, max: 4, verify: true, bubble: ["Toca el bloque que", "la independencia tiró."].join(String.fromCharCode(10)), lento: true },
];
