// ══════════════════════════════════════════════════════════════════
// LIBRO 10 · TEMA 3 · "Estados nacionales latinoamericanos" — 14 años —
// D.C.D. CS.4.1.42 — L10T1_ROUNDS:
//   R1 "Lo que se abrio y lo que quedo cerrado" — GIRAR UNA LLAVE
//   R2 "Dos raices, una misma fiesta"           — FUNDIR DOS PIEZAS EN UNA
//   R3 "El nombre que nos puso Bilbao"          — ESTIRAR UN CONTORNO
//
// ⚠ El id es `l10-t1` por ser el PRIMER tema que se construye del Libro 10,
// aunque en el libro sea el Tema 3. Mismo criterio que `l9-t1`.
//
// ⚠ Las tres manos son nuevas en el juego entero: ninguna repite a las doce ya
// gastadas (deslizar una linea · trazar una ruta · encajar piezas · colocar
// rotulos · volcar una balanza · buscar con una lupa · estampar un sello ·
// componer una sigla · pintar tocando · mover palancas · ordenar en el tiempo ·
// tirar de un bloque). Regla de la autora: los NUEVE verbos del Libro 10 deben
// diferenciarse entre si, asi que a los otros dos temas les quedan seis.
//
// ⚠ DATOS: todo sale del tema (libro pp. 21-22) y su cuaderno (p. 11). No se
// inventa ni un hecho. Las frases de los cerrojos son citas recortadas.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. Ni Francisco Bilbao.
// Las fotos del Inti Raymi y de la calle de la p. 22 quedan FUERA: son personas
// reales. Tampoco entra el cuestionario Si/No del cuaderno: es un quiz tal cual.
//
// ⚠ EL BOCADILLO DE CADA RONDA NO CAMBIA: aqui no se llama a `say()` con texto.
// ⚠ NADA DE TEXTO DEBAJO DEL EJERCICIO: el revelado se hace en el idioma de la
// mecanica (la llave viaja sola hasta donde iba).
// ══════════════════════════════════════════════════════════════════

const J11_L10T1_ENUN = {
  width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff",
  background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// ══════════════════════════════════════════════════════════════════
// R1 · "Lo que se abrio y lo que quedo cerrado" — GIRAR UNA LLAVE.
//
// Cuatro cerrojos en la puerta de la republica nueva. La llave arranca RECTA
// (sin decidir): se gira a la izquierda si eso siguio igual que en la colonia, y
// a la derecha si la independencia lo cambio. El pestillo se mueve con ella.
//
// ⚠ NO ES UN TEST: no hay opciones escritas que elegir, se gira la cosa y el
// cerrojo se abre o se cierra delante de los ojos.
//
// ⚠ LA LECCION ESTA EN EL CONTENIDO, no en un rotulo: el libro dice que la
// mayoria de las estructuras coloniales SIGUIERON, y por eso el banco de los
// cerrados es mas grande que el de los abiertos. Cada partida saca dos de cada
// uno, para que la proporcion no se pueda adivinar de memoria.
// ══════════════════════════════════════════════════════════════════

// SIGUIO IGUAL (la llave va a la izquierda). Todas de la p. 21.
const J11_L10_IGUAL = [
  { id: "g1", t: "Las tierras siguen en manos de minorias criollas y de la Iglesia" },
  { id: "g2", t: "Se conservan formas de explotación esclavistas y serviles" },
  { id: "g3", t: "Las relaciones coloniales persisten en el nuevo Estado" },
  { id: "g4", t: "Europa se sigue tomando por superior, y lo indígena por inferior" },
  { id: "g5", t: "Se mantienen los sistemas económicos de la época colonial" },
];
// CAMBIO (la llave va a la derecha). Todas de la p. 21.
const J11_L10_CAMBIO = [
  { id: "c1", t: "Nace una entidad política nueva: el Estado-nación" },
  { id: "c2", t: "Se delimitan los territorios sobre los que gobernar" },
  { id: "c3", t: "El continente queda fragmentado en varios países" },
  { id: "c4", t: "Empieza la construccion de identidades nacionales" },
];

const J11_R1_L10_KEY_I = "edinun_j11_l10t1_r1_igual_v1";
const J11_R1_L10_KEY_C = "edinun_j11_l10t1_r1_cambio_v1";
const J11_L10_GIRO = 76;          // grados de giro a cada lado
const J11_L10_SNAP = 0.34;        // a partir de aqui la llave cae a un lado

function j11L10R1Build() {
  // Dos de cada banco: 10 x 6 = 60 ejercicios posibles.
  // ⚠ Cap del FIFO = banco - 1, NUNCA = K (regla del banco): con cap 2 sobre un
  // banco de 4 la ronda se partiria en grupos fijos que alternan igual siempre.
  const ii = j11PickIdx(J11_L10_IGUAL, 2, J11_R1_L10_KEY_I);
  j11Commit(J11_R1_L10_KEY_I, ii, 4);
  const ic = j11PickIdx(J11_L10_CAMBIO, 2, J11_R1_L10_KEY_C);
  j11Commit(J11_R1_L10_KEY_C, ic, 3);
  const sale = ii.map((i) => ({ ...J11_L10_IGUAL[i], bien: -1 }))
    .concat(ic.map((i) => ({ ...J11_L10_CAMBIO[i], bien: 1 })));
  return j11Shuffle(sale);
}

// La llave y su cerradura. Sin cara, sin nada que no sea geometria.
function J11Llave({ g, col, fantasma }) {
  const R = 27;
  const ang = g * J11_L10_GIRO;
  return (
    <svg width={R * 2 + 6} height={R * 2 + 6} viewBox={`0 0 ${R * 2 + 6} ${R * 2 + 6}`} style={{ display: "block" }}>
      <g transform={`translate(${R + 3}, ${R + 3})`}>
        <circle r={R} fill="rgba(0,0,0,0.45)" stroke="rgba(255,255,255,0.3)" strokeWidth="1.8" />
        <circle r={R - 5} fill="none" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
        {fantasma !== null && fantasma !== undefined && (
          <g transform={`rotate(${fantasma * J11_L10_GIRO})`} opacity="0.95">
            <rect x={-2.5} y={-R + 4} width={5} height={R - 2} rx={2} fill="none" stroke="#2ecc8f" strokeWidth="2" strokeDasharray="4 3" />
            <circle cy={-R + 6} r={6.5} fill="none" stroke="#2ecc8f" strokeWidth="2" strokeDasharray="4 3" />
          </g>
        )}
        <g transform={`rotate(${ang})`}>
          <rect x={-3} y={-R + 3} width={6} height={R + 4} rx={3} fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth="1.2" />
          <circle cy={-R + 6} r={7.5} fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth="1.4" />
          <circle cy={-R + 6} r={3} fill="rgba(0,0,0,0.5)" />
          <rect x={3} y={6} width={7} height={4} rx={1.5} fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth="1" />
          <rect x={3} y={13} width={5} height={4} rx={1.5} fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth="1" />
        </g>
      </g>
    </svg>
  );
}

function L10T1R1Cerrojos({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(() => j11L10R1Build());
  const [val, setVal] = useStateG({});                 // id -> -1 .. 1 (0 = recta)
  const [agarrada, setAgarrada] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const platos = useRefG({});
  const gesto = useRefG(null);
  const pistasRef = useRefG({});

  const v = (id) => (val[id] === undefined ? 0 : val[id]);
  const decididas = cfg.filter((c) => Math.abs(v(c.id)) > 0.5).length;

  useEffectG(() => {
    if (listo) listo(decididas < cfg.length ? "Gira las cuatro llaves" : null);
  }, [decididas, cfg.length, listo]);

  // BORRAR deja las llaves rectas otra vez (regla 19: todo se puede deshacer).
  useEffectG(() => {
    if (!onClear) return;
    // ⚠ El contrato de onClear es un OBJETO {puede, fn}, no la funcion suelta:
    // pasarla suelta hace que React la tome por un updater de setLimpiar y la
    // EJECUTE en cada render, borrando el estado de la ronda sin tocar nada.
    onClear(verificado ? null : { puede: decididas > 0, fn: () => setVal({}) });
  }, [decididas, verificado, onClear]);

  function anguloDesde(id, e) {
    const p = platos.current[id];
    if (!p) return 0;
    const c = p.getBoundingClientRect();
    const dx = e.clientX - (c.left + c.width / 2);
    const dy = e.clientY - (c.top + c.height / 2);
    const a = Math.atan2(dx, -dy) * 180 / Math.PI;      // 0 = arriba
    return Math.max(-1, Math.min(1, a / J11_L10_GIRO));
  }
  function onDown(id, e) {
    if (verificado) return;
    e.preventDefault();
    setAgarrada(id);
    gesto.current = { x: e.clientX, y: e.clientY, movido: false };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(id, e) {
    if (agarrada !== id || verificado) return;
    const g = gesto.current;
    if (g && !g.movido && Math.abs(e.clientX - g.x) + Math.abs(e.clientY - g.y) > 7) g.movido = true;
    if (g && g.movido) setVal((o) => ({ ...o, [id]: anguloDesde(id, e) }));
  }
  // Al soltar: si fue un toque seco, la llave CICLA (cerrado -> abierto -> recta);
  // si se arrastro, cae al lado mas cercano. El umbral de 7 px es el mismo que usa
  // el Libro 8 para distinguir un toque de un arrastre.
  function onUp(id) {
    const g = gesto.current;
    setAgarrada(null);
    gesto.current = null;
    if (verificado) return;
    if (!g || !g.movido) {
      setVal((o) => { const a = o[id] === undefined ? 0 : o[id]; return { ...o, [id]: a === 0 ? -1 : a === -1 ? 1 : 0 }; });
      return;
    }
    setVal((o) => {
      const a = o[id] === undefined ? 0 : o[id];
      return { ...o, [id]: a > J11_L10_SNAP ? 1 : a < -J11_L10_SNAP ? -1 : 0 };
    });
  }

  const acertada = (c) => (v(c.id) > 0.5 ? 1 : v(c.id) < -0.5 ? -1 : 0) === c.bien;

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    pistasRef.current = {};
    cfg.forEach((c) => { pistasRef.current[c.id] = acertada(c); });
    const aciertos = cfg.filter((c) => pistasRef.current[c.id]).length;
    setTimeout(() => {
      onSolve(aciertos === cfg.length, {
        emoji: "🔑", a: "Qué cambió con la independencia y qué siguió igual",
        userAnswer: cfg.map((c) => c.t + ": " + (v(c.id) > 0.5 ? "cambió" : v(c.id) < -0.5 ? "siguió igual" : "sin girar")).join(" · "),
        correctAnswer: cfg.map((c) => c.t + ": " + (c.bien === 1 ? "cambió" : "siguió igual")).join(" · "),
      }, aciertos);
    }, 1800);
  }
  verifyRef.current = verificar;

  // La cuenta del alto: enunciado 29 + 12 + panel (26 de cabecera + 4 filas de 78
  // + 20 de aire) = 41 + 358 = 399 de los 462 del carril.
  const FILA = 78;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div data-qa="enunciado" style={J11_L10T1_ENUN}>
        ¿Qué cambió con la independencia y qué siguió igual que en la colonia?
      </div>

      <div data-qa="puerta" style={{ width: 452, boxSizing: "border-box", padding: "8px 10px 12px", borderRadius: 16, background: "linear-gradient(180deg, rgba(60,42,28,0.55), rgba(32,22,14,0.65))", border: "2px solid rgba(214,178,122,0.4)" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, paddingBottom: 6, fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, color: "rgba(255,255,255,0.72)" }}>
          <span>◀ Siguió igual</span>
          <span style={{ opacity: 0.45 }}>·</span>
          <span>Cambió ▶</span>
        </div>

        {cfg.map((c) => {
          const g = v(c.id);
          const puesta = g > 0.5 ? 1 : g < -0.5 ? -1 : 0;
          const ok = verificado && pistasRef.current[c.id];
          const col = verificado ? (ok ? "#2ecc8f" : "#ff6b6b") : (puesta === 0 ? "#cdbb9a" : "#e8a33d");
          // El pestillo cruza cuando la llave esta a la izquierda y se retira a la derecha.
          const ext = (1 - g) / 2;
          return (
            <div key={c.id} data-qa={"cerrojo-" + c.id} style={{ display: "flex", alignItems: "center", gap: 9, height: FILA, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <div data-qa={"llave-" + c.id} ref={(el) => { platos.current[c.id] = el; }}
                onPointerDown={(e) => onDown(c.id, e)} onPointerMove={(e) => onMove(c.id, e)}
                onPointerUp={() => onUp(c.id)} onPointerCancel={() => onUp(c.id)}
                style={{ flex: "0 0 auto", touchAction: "none", cursor: verificado ? "default" : "grab" }}>
                <J11Llave g={g} col={col} fantasma={verificado && !ok ? c.bien : null} />
              </div>

              <svg data-qa={"pestillo-" + c.id} width={44} height={26} viewBox="0 0 44 26" style={{ flex: "0 0 auto", display: "block" }}>
                <rect x="1" y="4" width="42" height="18" rx="4" fill="rgba(0,0,0,0.4)" stroke="rgba(255,255,255,0.18)" strokeWidth="1.4" />
                <rect x={4} y="8" width={6 + ext * 32} height="10" rx="3" fill={col} stroke="rgba(0,0,0,0.45)" strokeWidth="1.2" />
              </svg>

              <div style={{ flex: "1 1 auto", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 13, lineHeight: 1.25, color: verificado && !ok ? "rgba(255,255,255,0.72)" : "#fff" }}>
                {c.t}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "Dos raices, una misma fiesta" — FUNDIR DOS PIEZAS EN UNA.
//
// El sincretismo de la p. 22: "una mezcla entre el catolicismo impuesto por los
// conquistadores espanoles y portugueses y las religiones precolombinas". Se
// arrastra una raiz encima de la otra y las dos se convierten en UNA SOLA pieza.
//
// ⚠ NO ES EMPAREJAR EN DOS COLUMNAS: la pieza fundida sustituye a las dos y lleva
// dentro lo que nacio. Tocarla la vuelve a partir (regla 19).
//
// ⚠ NADA DE JUICIO ANTES DE VERIFICAR (regla 20): mientras se juega, la pieza
// fundida solo dice las dos raices que lleva dentro. El nombre de lo que nacio
// —que es dato del libro— aparece al verificar. Asi no se inventa un resultado
// para una union que el libro no describe.
//
// ⚠ La variedad es CORTA y esta avisado: el libro solo da cuatro fusiones y cada
// partida saca tres. No se puede estirar sin inventar.
// ══════════════════════════════════════════════════════════════════

// ⚠ Las imagenes son opcionales: si la autora no las ha generado, la pieza se
// queda con su fondo liso y no se rompe nada (mismo patron que el Libro 4).
const J11_L10_FUSIONES = [
  { id: "f1", izq: { t: "El sol, en las religiones precolombinas", img: "l10t1-sol.jpg" },
              der: { t: "El retablo católico de los conquistadores", img: "l10t1-retablo.jpg" },
              res: { t: "Soles y lunas en pan de oro en las iglesias de Quito", img: "l10t1-luna.jpg" } },
  { id: "f2", izq: { t: "Los ritos precolombinos a los muertos", img: null },
              der: { t: "El día católico de los fieles difuntos", img: null },
              res: { t: "La celebración de difuntos", img: "l10t1-difuntos.jpg" } },
  { id: "f3", izq: { t: "La fiesta del sol y de la cosecha", img: null },
              der: { t: "El calendario católico de fiestas", img: null },
              res: { t: "El Inti Raymi, que recobró su nombre original", img: null } },
  { id: "f4", izq: { t: "Los pueblos originarios de América", img: null },
              der: { t: "Los pueblos llegados de Europa", img: null },
              res: { t: "El mestizaje: nuevos pueblos y fenotipos diversos", img: null } },
];
const J11_R2_L10_KEY = "edinun_j11_l10t1_r2_v1";

function j11L10R2Build() {
  // Tres de las cuatro: solo hay cuatro combinaciones, asi que el cap es 2 (no 3,
  // que partiria el banco en grupos fijos).
  const combos = [[0, 1, 2], [0, 1, 3], [0, 2, 3], [1, 2, 3]];
  const idx = j11PickIdx(combos, 1, J11_R2_L10_KEY);
  j11Commit(J11_R2_L10_KEY, idx, 2);
  const pares = combos[idx[0]].map((i) => J11_L10_FUSIONES[i]);
  // Las raices de la izquierda salen en otro orden que las de la derecha: si no,
  // la pareja seria la de la misma fila y no habria nada que decidir.
  let izq = j11Shuffle(pares.map((p) => p.id));
  if (izq.every((id, i) => id === pares[i].id) && izq.length > 1) izq = izq.slice(1).concat(izq[0]);
  return { pares, izq };
}

// La foto de una pieza, si existe. Si no, no se dibuja nada.
function J11FotoPieza({ img, h }) {
  const [hay, setHay] = useStateG(false);
  useEffectG(() => {
    if (!img) { setHay(false); return; }
    const i = new Image();
    i.onload = () => setHay(true);
    i.src = "assets/" + img;
  }, [img]);
  if (!hay) return null;
  return <img src={"assets/" + img} alt="" style={{ width: h, height: h, objectFit: "cover", borderRadius: 8, display: "block", flex: "0 0 auto" }} />;
}

// ⚠ LAS DOS MITADES DE LA MÁSCARA — EMPUJAR, no unir ni soltar encima.
//
// Tercera versión de esta ronda, y las dos anteriores las tumbó la autora el mismo día
// (2026-12-08):
//   · "fundir" (soltar una pieza encima de otra) → "no me agrada eso de poner encima,
//     no lo tengo claro".
//   · "unir con líneas" → ella misma cazó que TIRAR DE UN BORNE HASTA EL OTRO ya es la
//     R3 del Tema 2 de este mismo libro. Yo lo construí sin avisarla. La regla
//     "mecánicas distintas dentro del mismo libro" vale también cuando lo pide ella.
//
// El gesto que queda es EMPUJAR EN HORIZONTAL: la mitad sigue el dedo solo en X, y si
// pasa de medio camino aterriza sola en su hueco del marco (element.animate, que la
// transición CSS no arranca con React). Ningún otro tema del Libro 10 empuja: la R1 de
// aquí gira, la R3 pinta, y el Tema 2 apila, entrega y tiende cables.
const J11_L10_R2 = { W: 462, COL: 148, GAP: 9, ALTO_A: 236, ALTO_B: 120, CARTA: 74, GAP_C: 7 };

// La silueta de media máscara. lado "i" = mitad izquierda, "d" = derecha.
function J11MediaMascara({ lado, col, w, h, tenue }) {
  const d = lado === "i"
    ? "M50 4 Q16 10 12 44 Q6 76 20 92 L50 96 Z"
    : "M50 4 Q84 10 88 44 Q94 76 80 92 L50 96 Z";
  return (
    <svg width={w} height={h} viewBox="0 0 100 100" style={{ display: "block", flex: "0 0 auto" }}>
      <path d={d} fill={tenue ? "rgba(255,255,255,0.07)" : col}
        stroke={tenue ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.45)"}
        strokeWidth="3" strokeDasharray={tenue ? "5 4" : undefined} strokeLinejoin="round" />
      {!tenue && lado === "i" && <circle cx="33" cy="42" r="6" fill="rgba(0,0,0,0.45)" />}
      {!tenue && lado === "d" && <circle cx="67" cy="42" r="6" fill="rgba(0,0,0,0.45)" />}
    </svg>
  );
}

function L10T1R2Raices({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(() => j11L10R2Build());
  const [dentro, setDentro] = useStateG({ i: null, d: null }); // lo que hay en el marco
  const [hechas, setHechas] = useStateG([]);                   // [{ i, d }] ya encajadas
  const [empuje, setEmpuje] = useStateG(null);                 // { lado, id, dx }
  const [verificado, setVerificado] = useStateG(false);
  const pistasRef = useRefG({});
  const marcoRef = useRefG(null);
  const cartasRef = useRefG({});

  const G = J11_L10_R2;
  const N = cfg.pares.length;
  const ALTO_S = Math.round((G.ALTO_B - 18) / 1);

  const gastada = (lado, id) =>
    dentro[lado] === id || hechas.some((h) => h[lado] === id);

  useEffectG(() => {
    if (listo) listo(hechas.length < N ? "Junta las " + (N === 3 ? "tres" : N) + " máscaras" : null);
  }, [hechas.length, N, listo]);

  // Las dos mitades dentro del marco se encajan solas y pasan al estante.
  useEffectG(() => {
    if (!dentro.i || !dentro.d || verificado) return;
    const t = setTimeout(() => {
      setHechas((h) => h.concat([{ i: dentro.i, d: dentro.d }]));
      setDentro({ i: null, d: null });
    }, 430);
    return () => clearTimeout(t);
  }, [dentro.i, dentro.d, verificado]);

  // ⚠ TODO LO QUE SE PONE SE PUEDE QUITAR. BORRAR deshace primero lo que haya suelto
  // en el marco y, si no hay nada, la última máscara encajada.
  function deshacer() {
    if (dentro.d) return setDentro((x) => ({ ...x, d: null }));
    if (dentro.i) return setDentro((x) => ({ ...x, i: null }));
    setHechas((h) => h.slice(0, -1));
  }
  useEffectG(() => {
    if (!onClear) return;
    const algo = !!(dentro.i || dentro.d || hechas.length);
    onClear(verificado ? null : { puede: algo, fn: deshacer });
  }, [dentro.i, dentro.d, hechas.length, verificado, onClear]);

  // ── EL EMPUJE ──────────────────────────────────────────────────────────
  useEffectG(() => {
    if (!empuje) return;
    const x0 = empuje.x0, signo = empuje.lado === "i" ? 1 : -1;
    function mover(e) {
      const bruto = (e.clientX - x0) * signo;
      setEmpuje((p) => (p ? { ...p, dx: Math.max(0, Math.min(p.tope, bruto)) } : p));
    }
    function soltar() {
      setEmpuje((p) => {
        if (!p) return null;
        const el = cartasRef.current[p.lado + p.id];
        const llega = p.dx >= p.tope * 0.5;
        if (el) {
          const de = "translateX(" + (p.dx * signo) + "px)";
          const a = llega ? "translateX(" + (p.tope * signo) + "px)" : "translateX(0px)";
          try { el.animate([{ transform: de }, { transform: a }], { duration: 200, easing: "cubic-bezier(.2,.75,.3,1)" }); } catch (err) { /* sin animación, igual encaja */ }
        }
        if (llega) setTimeout(() => setDentro((x) => ({ ...x, [p.lado]: p.id })), 150);
        return null;
      });
    }
    document.addEventListener("pointermove", mover);
    document.addEventListener("pointerup", soltar);
    document.addEventListener("pointercancel", soltar);
    return () => {
      document.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerup", soltar);
      document.removeEventListener("pointercancel", soltar);
    };
  }, [empuje]);

  function empezar(lado, id, e) {
    if (verificado || gastada(lado, id) || dentro[lado]) return;
    e.preventDefault();
    const carta = cartasRef.current[lado + id];
    const marco = marcoRef.current;
    if (!carta || !marco) return;
    const rc = carta.getBoundingClientRect(), rm = marco.getBoundingClientRect();
    // Cuánto le falta para tocar su lado del marco, medido en píxeles de pantalla.
    const tope = empuje === null
      ? Math.max(40, lado === "i" ? rm.left + rm.width / 4 - rc.left - rc.width / 2
                                  : rc.left + rc.width / 2 - (rm.left + rm.width * 0.75))
      : 40;
    setEmpuje({ lado, id, dx: 0, x0: e.clientX, tope });
  }
  // Tocar una mitad que ya está dentro del marco la devuelve a su banco.
  function sacar(lado) {
    if (verificado) return;
    setDentro((x) => ({ ...x, [lado]: null }));
  }
  // Tocar una máscara del estante la parte en dos otra vez.
  function partir(k) {
    if (verificado) return;
    setHechas((h) => h.filter((_, j) => j !== k));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    pistasRef.current = {};
    hechas.forEach((h, k) => { pistasRef.current[k] = h.i === h.d; });
    const aciertos = hechas.filter((h) => h.i === h.d).length;
    setTimeout(() => {
      onSolve(aciertos === N, {
        emoji: "🤝", a: "Qué nació del encuentro de las dos raíces",
        userAnswer: hechas.map((h) => {
          const a = cfg.pares.find((x) => x.id === h.i), b = cfg.pares.find((x) => x.id === h.d);
          return (a ? a.izq.t : "?") + " + " + (b ? b.der.t : "?");
        }).join(" · "),
        correctAnswer: cfg.pares.map((p) => p.res.t).join(" · "),
      }, aciertos);
    }, 1800);
  }
  verifyRef.current = verificar;

  const COL_I = "rgba(93,74,138,0.62)", COL_D = "rgba(176,132,56,0.55)";
  const carta = (col, brd) => ({ boxSizing: "border-box", width: G.COL, height: G.CARTA, borderRadius: 11, padding: "5px 7px", display: "flex", alignItems: "center", gap: 6, background: col, border: "1.5px solid " + brd, fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 10, lineHeight: 1.2, color: "#fff", overflow: "hidden" });

  function banco(lado) {
    const ids = lado === "i" ? cfg.izq : cfg.pares.map((p) => p.id);
    return (
      <div style={{ display: "flex", flexDirection: "column", gap: G.GAP_C }}>
        {ids.map((id) => {
          const pz = cfg.pares.find((x) => x.id === id);
          if (!pz) return null;
          const t = lado === "i" ? pz.izq : pz.der;
          const fuera = gastada(lado, id);
          const dx = empuje && empuje.lado === lado && empuje.id === id ? empuje.dx * (lado === "i" ? 1 : -1) : 0;
          return (
            <div key={id} data-qa={(lado === "i" ? "izq-" : "der-") + id}
              ref={(el) => { cartasRef.current[lado + id] = el; }}
              onPointerDown={(e) => empezar(lado, id, e)}
              style={{ ...carta(fuera ? "rgba(70,62,96,0.5)" : (lado === "i" ? COL_I : COL_D), lado === "i" ? "rgba(201,189,240,0.6)" : "rgba(243,214,150,0.6)"),
                opacity: fuera ? 0.45 : 1, touchAction: "none", transform: "translateX(" + dx + "px)",
                cursor: verificado || fuera ? "default" : (lado === "i" ? "e-resize" : "w-resize"),
                flexDirection: lado === "i" ? "row" : "row-reverse", zIndex: dx ? 5 : 1, position: "relative" }}>
              <J11FotoPieza img={t.img} h={46} />
              <span style={{ minWidth: 0 }}>{t.t}</span>
            </div>
          );
        })}
      </div>
    );
  }

  function medio(lado) {
    const id = dentro[lado];
    const pz = id ? cfg.pares.find((x) => x.id === id) : null;
    const juntas = dentro.i && dentro.d;
    if (!pz) return (
      <div style={{ width: G.COL / 2, height: G.ALTO_A, display: "flex", alignItems: "center", justifyContent: lado === "i" ? "flex-end" : "flex-start" }}>
        <J11MediaMascara lado={lado} w={G.COL / 2 - 6} h={G.COL / 2 - 6} tenue />
      </div>
    );
    const t = lado === "i" ? pz.izq : pz.der;
    return (
      <div data-qa={"medio-" + lado} onPointerDown={() => sacar(lado)}
        style={{ width: G.COL / 2, height: G.ALTO_A, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, cursor: verificado ? "default" : "pointer" }}>
        <J11MediaMascara lado={lado} col={lado === "i" ? "#8a74c8" : "#d8a24a"} w={G.COL / 2 - 6} h={G.COL / 2 - 6} />
        <span style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9, lineHeight: 1.18, textAlign: "center", color: "#fff", padding: "0 3px", opacity: juntas ? 0.5 : 1 }}>{t.t}</span>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J11_L10T1_ENUN}>
        Dos creencias se encontraron y nació una tercera.
      </div>

      {/* ⚠ LOS RÓTULOS SON LA RONDA: sin ellos se ven cartas parecidas y nada dice
          según qué van juntas. */}
      <div style={{ display: "flex", gap: G.GAP, width: G.W }}>
        {["LO PRECOLOMBINO", "SE ENCUENTRAN", "LO CATÓLICO"].map((t) => (
          <div key={t} style={{ width: G.COL, textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.05em", color: "rgba(255,255,255,0.75)" }}>{t}</div>
        ))}
      </div>

      <div style={{ display: "flex", gap: G.GAP, width: G.W, height: G.ALTO_A }}>
        {banco("i")}
        <div ref={marcoRef} data-qa="marco"
          style={{ width: G.COL, height: G.ALTO_A, boxSizing: "border-box", borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center",
            background: dentro.i && dentro.d ? "rgba(79,216,255,0.16)" : "rgba(255,255,255,0.06)",
            border: dentro.i || dentro.d ? "2px solid #4fd8ff" : "1.5px dashed rgba(255,255,255,0.3)" }}>
          {medio("i")}
          {medio("d")}
        </div>
        {banco("d")}
      </div>

      {/* El estante: aquí se ve QUÉ NACIÓ, que es la idea del libro. */}
      <div style={{ display: "flex", gap: G.GAP, width: G.W, height: G.ALTO_B }}>
        {Array.from({ length: N }).map((_, k) => {
          const h = hechas[k];
          if (!h) return (
            <div key={k} style={{ width: G.COL, height: G.ALTO_B, boxSizing: "border-box", borderRadius: 11, border: "1.5px dashed rgba(255,255,255,0.22)", background: "rgba(255,255,255,0.035)" }} />
          );
          const a = cfg.pares.find((x) => x.id === h.i), b = cfg.pares.find((x) => x.id === h.d);
          const ok = verificado && pistasRef.current[k];
          const col = verificado ? (ok ? "rgba(46,204,143,0.92)" : "rgba(255,107,107,0.9)") : "rgba(79,216,255,0.22)";
          return (
            <div key={k} data-qa={"mascara-" + k} onPointerDown={() => partir(k)}
              style={{ width: G.COL, height: G.ALTO_B, boxSizing: "border-box", borderRadius: 11, padding: "6px 7px", background: col,
                border: verificado ? "2px solid rgba(255,255,255,0.8)" : "1.5px solid #4fd8ff",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
                fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9.5, lineHeight: 1.18,
                color: verificado ? "#132018" : "#fff", textAlign: "center", cursor: verificado ? "default" : "pointer", overflow: "hidden" }}>
              {verificado ? (
                <React.Fragment>
                  <span style={{ fontSize: 10 }}>{(ok ? "\u2713 " : "\u2717 ") + (ok && a ? a.res.t : (a ? a.izq.t : "?") + " + " + (b ? b.der.t : "?"))}</span>
                  {!ok && a && (
                    <span data-qa={"bien-" + k} style={{ fontSize: 9, color: "#0d2a1c", background: "#2ecc8f", borderRadius: 6, padding: "2px 5px" }}>
                      {"\u2713 Con esta iba: " + a.der.t}
                    </span>
                  )}
                </React.Fragment>
              ) : (
                <React.Fragment>
                  <span>{a ? a.izq.t : "?"}</span>
                  <span style={{ opacity: 0.55, fontSize: 11 }}>+</span>
                  <span>{b ? b.der.t : "?"}</span>
                </React.Fragment>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "El nombre que nos puso Bilbao" — VERTER EL NOMBRE SOBRE EL MAPA.
//
// p. 22: "El primero que se refirio de esa manera a nuestro continente fue el
// escritor chileno Francisco Bilbao, quien lo utilizo para abarcar aquella parte
// del continente que comprende America del Sur, America Central y Mexico. Otros
// pensadores tambien darian cuenta de la importancia geopolitica de esta
// distincion para poder separar America Latina de la anglosajona (Estados Unidos
// y Canada)".
//
// ⚠ SUSTITUYE AL LAZO que la autora habia aprobado en el boceto (2026-12-08). El
// lazo elastico era UNA SOLA DECISION disfrazada de tres: Mexico, Centro y Sur
// estan los tres al sur de Estados Unidos, asi que parar el borde de arriba en la
// frontera acertaba la ronda entera de un gesto. Y ese gesto —subir y bajar un
// borde— es la mano de la R1 del Libro 4. Se le explico y lo cambio ella.
//
// ⚠ EL MAPA ES REAL: sale de `J11_L8_LUPA` (Natural Earth, el mismo de la lupa del
// Libro 8). Nunca se dibuja un mapa a ojo ni se genera como imagen.
//
// ⚠ LAS ANTILLAS Y GROENLANDIA VAN PINTADAS EN EL FONDO y no se pueden verter:
// el libro no las nombra en la definicion de Bilbao, asi que meterlas en un bando
// seria inventar. Mismo criterio que Groenlandia en la R3 del Libro 4.
//
// ⚠ VARIEDAD: dos ejercicios, los dos textuales — verter "America Latina" (tres
// regiones) o verter "la anglosajona" (dos). Es poco y esta avisado; el libro no
// da mas donde elegir sin inventar.
// ══════════════════════════════════════════════════════════════════

const J11_L10_REGIONES = {
  MEX: { reg: "mex", n: "México" },
  GTM: { reg: "cen" }, BLZ: { reg: "cen" }, SLV: { reg: "cen" }, HND: { reg: "cen" },
  NIC: { reg: "cen" }, CRI: { reg: "cen" }, PAN: { reg: "cen" },
  COL: { reg: "sur" }, VEN: { reg: "sur" }, ECU: { reg: "sur" }, PER: { reg: "sur" },
  BOL: { reg: "sur" }, BRA: { reg: "sur" }, PRY: { reg: "sur" }, URY: { reg: "sur" },
  ARG: { reg: "sur" }, CHL: { reg: "sur" }, GUY: { reg: "sur" }, SUR: { reg: "sur" },
  USA: { reg: "usa" }, CAN: { reg: "can" },
};
const J11_L10_NOMBRE_REG = { mex: "México", cen: "América Central", sur: "América del Sur", usa: "Estados Unidos", can: "Canadá" };
// Las que van de fondo: el libro no las mete en ningun bando.
const J11_L10_FONDO = ["GRL", "CUB", "JAM", "HTI", "DOM", "PRI", "TTO", "BHS", "FLK"];

// ⚠ LAS ZONAS SE DIBUJAN Y SE ROTULAN, Y ESTO ES LA RONDA. La autora vertó sobre
// Estados Unidos y leyó que "se pintó todo lo de arriba" (2026-12-08): el mapa era una
// mancha uniforme, así que no había forma de ver que la unidad es la ZONA y no el país,
// ni que ese trozo suelto del noroeste es Alaska, que también es Estados Unidos.
// Cada zona lleva ahora su color, su contorno y su nombre encima.
//
// ⚠ La POSICIÓN de cada rótulo sale de la media de las anclas reales de sus países
// (las que calcula gen-mapa-lupa-l8.js muestreando el interior), no de un ojo:
//   méxico 151,113 · centro 184,136 · sur 232,190 · ee.uu. 161,82 · canadá 116,38.
// La ÚNICA movida a mano es América Central: su rótulo mide más que el istmo entero, así
// que se saca al Pacífico con una línea que lo une a su sitio.
const J11_L10_ZONAS = [
  { reg: "can", n: "CANADÁ", paises: ["CAN"], x: 116, y: 38 },
  { reg: "usa", n: "ESTADOS UNIDOS", paises: ["USA"], x: 161, y: 82 },
  { reg: "mex", n: "MÉXICO", paises: ["MEX"], x: 151, y: 113 },
  { reg: "cen", n: "AMÉRICA CENTRAL", paises: ["GTM", "BLZ", "SLV", "HND", "NIC", "CRI", "PAN"], x: 118, y: 152, hacia: [181, 139] },
  { reg: "sur", n: "AMÉRICA DEL SUR", paises: ["COL", "VEN", "ECU", "PER", "BOL", "BRA", "PRY", "URY", "ARG", "CHL", "GUY", "SUR"], x: 232, y: 190 },
];

const J11_L10_VERTIDOS = [
  { id: "latina", nombre: "América Latina", enun: "Bilbao llamó \u00abAmérica Latina\u00bb solo a una parte del continente. ¿Cuál?", regs: ["mex", "cen", "sur"], color: "#e8a33d" },
  { id: "anglo", nombre: "la América anglosajona", enun: "La América anglosajona tampoco es todo el continente. ¿Qué zonas son?", regs: ["usa", "can"], color: "#9b5de5" },
];
const J11_R3_L10_KEY = "edinun_j11_l10t1_r3_v1";

function j11L10R3Build() {
  // Solo hay dos ejercicios: cap 1 basta para no repetir el de la recarga anterior.
  const idx = j11PickIdx(J11_L10_VERTIDOS, 1, J11_R3_L10_KEY);
  j11Commit(J11_R3_L10_KEY, idx, 1);
  return J11_L10_VERTIDOS[idx[0]];
}

// El pincel cargado de pintura. Lo pidió la autora el 2026-12-08 en lugar del bote:
// «aquí en lugar del bote quiero que haya un pincel». Un pincel dice solo que lo que
// se hace es PINTAR; el bote había que explicarlo.
function J11Pincel({ col, w, h }) {
  return (
    <svg width={w} height={h} viewBox="0 0 54 58" style={{ display: "block" }}>
      <ellipse cx="27" cy="55" rx="13" ry="3" fill="rgba(0,0,0,0.3)" />
      <rect x="22" y="2" width="10" height="27" rx="5" fill="#d8a76a" stroke="rgba(0,0,0,0.45)" strokeWidth="1.6" />
      <rect x="18.5" y="27" width="17" height="10" rx="2.5" fill="#c3ccd6" stroke="rgba(0,0,0,0.45)" strokeWidth="1.6" />
      <path d="M20 37 L34 37 L30.5 48 Q27 55 23.5 48 Z" fill={col} stroke="rgba(0,0,0,0.5)" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

function L10T1R3Cantaro({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(() => j11L10R3Build());
  const [vertidas, setVertidas] = useStateG([]);        // ids de region, en orden
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const pistasRef = useRefG({});
  const CUANTOS = cfg.regs.length;

  useEffectG(() => {
    if (listo) listo(vertidas.length < CUANTOS ? "Pinta las " + (CUANTOS === 3 ? "tres" : "dos") + " zonas" : null);
  }, [vertidas.length, CUANTOS, listo]);

  function quitarUltima() { setVertidas((v) => v.slice(0, -1)); }
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : { puede: vertidas.length > 0, fn: quitarUltima });
  }, [vertidas.length, verificado, onClear]);

  useEffectG(() => {
    if (!arrastre) return;
    function mover(e) { setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a)); }
    function soltar(e) {
      const el = document.elementFromPoint(e.clientX, e.clientY);
      const pais = el && el.getAttribute ? el.getAttribute("data-pais") : null;
      const reg = pais && J11_L10_REGIONES[pais] ? J11_L10_REGIONES[pais].reg : null;
      if (reg) {
        setVertidas((v) => {
          if (v.indexOf(reg) >= 0) return v.filter((x) => x !== reg);   // volver a verter lo quita
          if (v.length >= CUANTOS) return v;                            // no mas de los que pide
          return v.concat(reg);
        });
      }
      setArrastre(null);
    }
    document.addEventListener("pointermove", mover);
    document.addEventListener("pointerup", soltar);
    document.addEventListener("pointercancel", soltar);
    return () => {
      document.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerup", soltar);
      document.removeEventListener("pointercancel", soltar);
    };
  }, [arrastre, CUANTOS]);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const bien = vertidas.filter((r) => cfg.regs.indexOf(r) >= 0).length;
    const mal = vertidas.length - bien;
    pistasRef.current = { bien, mal };
    // La ronda vale 3 ⭐ pida dos regiones o tres, para que el tema sume siempre lo
    // mismo (igual que el tramo de los Andes del Libro 4). Lo vertido de mas resta.
    const crudo = Math.max(0, bien - mal);
    const estrellas = Math.round((3 * crudo) / CUANTOS);
    setTimeout(() => {
      onSolve(bien === CUANTOS && mal === 0, {
        emoji: "🗺️", a: "Hasta dónde llega el nombre que puso Bilbao",
        userAnswer: vertidas.length ? vertidas.map((r) => J11_L10_NOMBRE_REG[r]).join(" · ") : "nada",
        correctAnswer: cfg.regs.map((r) => J11_L10_NOMBRE_REG[r]).join(" · "),
      }, estrellas);
    }, 1800);
  }
  verifyRef.current = verificar;

  // ⚠ LA ESCALA DEL MAPA LA MANDA EL ANCHO DEL CARRIL, no el gusto. Con K=1.42 el
  // conjunto medía 518 de los 470 y se salía 24 px por cada lado — lo cazó
  // huecos-l10t1.js. La cuenta: bote 84 + hueco 8 + mapa 300·K ≤ 470, o sea K ≤ 1,26.
  const K = 1.22, W = Math.round(J11_L8_LUPA.w * K), H = Math.round(J11_L8_LUPA.h * K);
  const puesta = (reg) => vertidas.indexOf(reg) >= 0;
  const debia = (reg) => cfg.regs.indexOf(reg) >= 0;
  // Sin pintar, cada zona lleva su propio tono para que se vean SEPARADAS. Ninguno es
  // verde ni rojo: nada de juicio antes de ¡VERIFICAR! (regla 20).
  // ⚠ Las cinco zonas se distinguen por CLARIDAD, no por matiz: dos zonas vecinas
  // nunca comparten tono. Con los cinco azules parecidos la autora no veía dónde
  // acababa una zona y empezaba la otra (2026-12-08). Ningún tono es verde, rojo
  // ni ámbar: esos tres significan acierto, fallo y "lo pusiste tú".
  const TONO = { can: "rgba(238,244,250,0.58)", usa: "rgba(132,158,186,0.60)", mex: "rgba(216,226,238,0.58)", cen: "rgba(108,136,168,0.62)", sur: "rgba(188,206,226,0.55)" };
  function colorZona(reg) {
    if (!puesta(reg)) return TONO[reg] || "rgba(255,255,255,0.2)";
    if (!verificado) return cfg.color;
    return debia(reg) ? "#2ecc8f" : "#ff6b6b";
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J11_L10T1_ENUN}>
        {cfg.enun}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {/* El bote. Más grande que antes y con su peana: así suelto y pequeño parecía
            un adorno y no una cosa que se agarra (2026-12-08). */}
        <div data-qa="cantaro"
          onPointerDown={(e) => { if (verificado) return; e.preventDefault(); setArrastre({ x: e.clientX, y: e.clientY }); }}
          style={{ flex: "0 0 auto", width: 84, touchAction: "none", cursor: verificado ? "default" : "grab", display: "flex", flexDirection: "column", alignItems: "center", gap: 3, opacity: arrastre ? 0.3 : 1 }}>
          <J11Pincel col={cfg.color} w={74} h={78} />
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, lineHeight: 1.15, textAlign: "center", color: "#fff" }}>
            {cfg.nombre}
          </div>
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.15, textAlign: "center", color: "rgba(255,255,255,0.6)" }}>
            arrástralo y pinta
          </div>
        </div>

        <svg data-qa="mapa" width={W} height={H} viewBox={`0 0 ${J11_L8_LUPA.w} ${J11_L8_LUPA.h}`} style={{ display: "block", borderRadius: 12, background: "rgba(10,38,52,0.55)", border: "1.5px solid rgba(255,255,255,0.18)" }}>
          {/* Fondo: lo que el libro no mete en ningún bando. No se puede pintar. */}
          {J11_L10_FONDO.map((cod) => (J11_L8_LUPA.paises[cod] ? (
            <path key={cod} d={J11_L8_LUPA.paises[cod]} fill="rgba(255,255,255,0.08)" stroke="rgba(255,255,255,0.14)" strokeWidth="0.5" style={{ pointerEvents: "none" }} />
          ) : null))}

          {/* Una zona = un grupo. Los países de dentro van sin línea entre ellos y la zona
              entera lleva un contorno claro: así se ve que México es una y América Central
              es otra, aunque estén pegadas. */}
          {J11_L10_ZONAS.map((z) => (
            <g key={z.reg} data-qa={"zona-" + z.reg} style={{ cursor: verificado ? "default" : "pointer" }}>
              {z.paises.map((cod) => (J11_L8_LUPA.paises[cod] ? (
                <path key={cod} data-pais={cod} data-qa={"pais-" + cod} d={J11_L8_LUPA.paises[cod]}
                  fill={colorZona(z.reg)} stroke="rgba(255,255,255,0.5)" strokeWidth="0.9" strokeLinejoin="round"
                  style={{ transition: "fill 0.25s ease" }} />
              ) : null))}
            </g>
          ))}

          {/* Al verificar, la zona que faltaba por pintar se marca con su contorno. */}
          {verificado && J11_L10_ZONAS.filter((z) => debia(z.reg) && !puesta(z.reg)).map((z) => (
            z.paises.map((cod) => (J11_L8_LUPA.paises[cod] ? (
              <path key={"f" + cod} d={J11_L8_LUPA.paises[cod]} fill="none" stroke="#2ecc8f" strokeWidth="1.8" strokeDasharray="3 2" style={{ pointerEvents: "none" }} />
            ) : null))
          ))}

          {/* Los nombres de las zonas, encima de todo y sin estorbar al dedo. */}
          {J11_L10_ZONAS.map((z) => {
            const ancho = z.n.length * 3.5 + 7;
            return (
              <g key={"r" + z.reg} data-qa={"rotulo-" + z.reg} style={{ pointerEvents: "none" }}>
                {z.hacia && <line x1={z.x + ancho / 2 - 2} y1={z.y} x2={z.hacia[0]} y2={z.hacia[1]} stroke="rgba(255,255,255,0.55)" strokeWidth="0.7" />}
                <rect x={z.x - ancho / 2} y={z.y - 5} width={ancho} height={10} rx={4} fill="rgba(6,26,36,0.82)" stroke="rgba(255,255,255,0.35)" strokeWidth="0.6" />
                <text x={z.x} y={z.y + 2.6} textAnchor="middle" fill="#fff" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 6.2, letterSpacing: "0.04em" }}>{z.n}</text>
              </g>
            );
          })}
        </svg>
      </div>

      {arrastre && (
        <PortalToBody>
          <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-92%) rotate(-14deg)", transformOrigin: "50% 92%", zIndex: 900, pointerEvents: "none" }}>
            <J11Pincel col={cfg.color} w={54} h={58} />
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ── Las rondas del tema ─────────────────────────────────────────────────────
// ⚠ El bocadillo es FIJO y no cambia durante la partida.
const L10T1_ROUNDS = [
  { C: L10T1R1Cerrojos, max: 4, verify: true, bubble: ["Gira la llave a la izquierda si siguió igual", "y a la derecha si cambió."].join(String.fromCharCode(10)), lento: true },
  { C: L10T1R2Raices, max: 3, verify: true, bubble: ["Empuja una mitad desde cada lado", "hasta que se encuentren."].join(String.fromCharCode(10)), lento: true },
  { C: L10T1R3Cantaro, max: 3, verify: true, bubble: ["Arrastra el pincel y pinta", "cada zona que lleva ese nombre."].join(String.fromCharCode(10)), lento: true },
];
