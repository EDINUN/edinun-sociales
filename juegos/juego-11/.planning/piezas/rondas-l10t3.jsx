// ══════════════════════════════════════════════════════════════════════════
// LIBRO 10 · TEMA 3 del juego · TEMA 4 del libro — "Dictaduras en Latinoamérica"
// D.C.D. CS.4.1.56 — Material: libro pp. 125-129 + cuaderno p. 101. Edad 14.
//
// ⭐ 4 + 3 + 3 = 10 JUSTAS. Como el Tema 2, no necesita que el motor escale.
//
// Los tres verbos, distintos entre sí y distintos de los SEIS ya gastados en
// este mismo libro (girar una llave · empujar dos mitades · pintar con un
// pincel · apilar bloques · entregar un territorio · tender un cable):
//    R1  COLGAR una ficha de un gancho
//    R2  ESTIRAR una banda sobre una regla de años
//    R3  INTERCAMBIAR dos fichas de dominó tocándolas
//
// ⚠ PERSONAS REALES: TODAS las fotos de estas páginas son personas reales
//   (Videla, Pinochet, Allende, Bordaberry, Stroessner, Rodríguez Lara, Somoza,
//   Romero, Garzón y las Madres de Plaza de Mayo). Ni se usan ni se generan
//   caras. Los NOMBRES sí: están en el libro y en el cuaderno.
//
// ⚠ EL CUADERNO SE EQUIVOCA Y AQUÍ SE CORRIGE. El ejercicio 1 de la p. 101 une
//   "João Goulart → Brasil", pero Goulart es el presidente DERROCADO en 1964,
//   no el dictador; el propio libro (p. 128) dice que quien tomó el control fue
//   el general Humberto Castelo Branco. Se usa Castelo Branco. Se le avisó a la
//   autora el 2026-12-09 antes de construir, y lo aprobó.
//
// ⚠ EL TEMA ES DURO. Desapariciones, torturas y asesinatos. Las tres mecánicas
//   son de ARCHIVO, CALENDARIO y CADENA DE CAUSAS: se guarda, se fecha y se
//   razona. Ninguna "juega" con la represión. Las frases son del libro, sin
//   detalle gratuito.
//
// ⚠ DATOS: no se inventa ni un año ni un hecho. Argentina NO entra en la R2
//   porque el libro da el año del golpe (1976) pero no el año en que la junta
//   cedió el poder.
//
// ⚠ EL BOCADILLO DE CADA RONDA NO CAMBIA: aquí no se llama a `say()` con texto.
// ⚠ NADA DE TEXTO DEBAJO DEL EJERCICIO: el revelado se hace en el idioma de la
//   mecánica, dentro del propio gancho / banda / eslabón.
// ══════════════════════════════════════════════════════════════════════════

const J11_L10T3_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// El fantasma que sigue al dedo. Va en un portal al body con position:fixed
// porque el lienzo está escalado con transform: scale() y un absolute de dentro
// del lienzo no cae donde está el dedo.
function J11T3Fantasma({ x, y, ancho, children }) {
  return (
    <PortalToBody>
      <div style={{
        position: "fixed", left: x, top: y, zIndex: 900, pointerEvents: "none",
        transform: "translate(-50%,-50%) rotate(-3deg)", width: ancho,
        boxSizing: "border-box", padding: "6px 8px", borderRadius: 8,
        background: "linear-gradient(180deg,#fff3d6,#e8d4a6)", border: "2px solid #a97c15",
        fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, lineHeight: 1.15,
        color: "#2d1f05", textAlign: "center", boxShadow: "0 8px 18px rgba(0,0,0,0.5)",
      }}>{children}</div>
    </PortalToBody>
  );
}

// ══════════════════════════════════════════════════════════════════
// R1 · "El archivo" — COLGAR una ficha de un gancho.
//
// Del cuaderno p. 101, ejercicio 1 (con Goulart corregido a Castelo Branco).
// Cuatro ganchos con el nombre de un país y cuatro fichas con el nombre de un
// dictador. La ficha se cuelga y se queda balanceándose; tocarla la descuelga.
//
// ⚠ NO ES UNIR CON LÍNEAS. El cuaderno lo plantea con flechas, pero tender una
//   línea de un punto a otro YA es la R3 del Tema 2 de este mismo libro, y la
//   regla de la autora manda: dentro de un libro no se repite una sola mano.
// ⚠ Cuatro de un banco de SEIS: 15 repartos posibles. Cap 1, nunca 2 — con
//   cap 2 sobre un banco de 6 para sacar 4 saldría siempre el complemento.
// ══════════════════════════════════════════════════════════════════

// Los seis pares, todos con página. Castelo Branco corrige al cuaderno.
const J11_L10T3_DICTADORES = [
  { id: "ar", quien: "Jorge Rafael Videla", pais: "Argentina" },      // p. 125
  { id: "cl", quien: "Augusto Pinochet", pais: "Chile" },             // p. 126
  { id: "uy", quien: "Juan María Bordaberry", pais: "Uruguay" },      // p. 127
  { id: "py", quien: "Alfredo Stroessner", pais: "Paraguay" },        // p. 128
  { id: "br", quien: "Humberto Castelo Branco", pais: "Brasil" },     // p. 128
  { id: "ec", quien: "Guillermo Rodríguez Lara", pais: "Ecuador" },   // p. 128
];
const J11_L10T3_R1_KEY = "edinun_j11_l10t3_r1_v1";

function j11L10T3R1Build() {
  const idx = j11PickIdx(J11_L10T3_DICTADORES, 4, J11_L10T3_R1_KEY);
  j11Commit(J11_L10T3_R1_KEY, idx, 1);
  const pares = idx.map((i) => J11_L10T3_DICTADORES[i]);
  // Los ganchos en un orden y las fichas en otro: si coincidieran fila a fila
  // no habría nada que decidir.
  let fichas = j11Shuffle(pares.map((p) => p.id));
  if (fichas.every((id, i) => id === pares[i].id) && fichas.length > 1) fichas = fichas.slice(1).concat(fichas[0]);
  return { ganchos: j11Shuffle(pares), fichas: fichas };
}

// El gancho del archivo. Geometría pura, sin nada que no sea un alambre.
function J11T3Gancho({ col }) {
  return (
    <svg width="26" height="22" viewBox="0 0 26 22" style={{ display: "block" }}>
      <path d="M13 1 L13 8 Q13 15 7 15 Q3 15 3 11" fill="none" stroke={col} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="13" cy="2" r="2.2" fill={col} />
    </svg>
  );
}

function L10T3R1Archivo({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11L10T3R1Build);
  // colgado[idDelGancho] = idDeLaFicha  (el id es el del par, "ar", "cl"...)
  const [colgado, setColgado] = useStateG({});
  const [arrastre, setArrastre] = useStateG(null);
  const [enMano, setEnMano] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const [aterriza, setAterriza] = useStateG(null);
  const huecoRef = useRefG({});

  const nombreDe = (id) => (J11_L10T3_DICTADORES.find((d) => d.id === id) || {}).quien || "";
  const puestas = Object.keys(colgado).filter((k) => colgado[k]).length;
  const enBandeja = cfg.fichas.filter((id) => Object.keys(colgado).every((k) => colgado[k] !== id));
  const todoPuesto = puestas === cfg.ganchos.length;

  useEffectG(() => {
    if (listo) listo(verificado || todoPuesto ? null : "Cuelga las cuatro fichas");
  }, [todoPuesto, verificado, listo]);

  // ⚠ onClear espera un OBJETO {puede, fn}: la función suelta la toma React por
  //   un updater de estado y la ejecuta en cada render.
  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({
      puede: puestas > 0,
      fn: () => { setColgado({}); setEnMano(null); },
    });
  }, [puestas, verificado, onClear]);

  // El aterrizaje: la ficha viaja desde donde la soltó el dedo hasta el gancho.
  // Con `element.animate()`, porque una transición CSS no arranca en el render
  // en que React acaba de montar el nodo.
  useEffectG(() => {
    if (!aterriza) return;
    const el = huecoRef.current[aterriza.gancho];
    const hijo = el && el.querySelector("[data-qa='ficha-colgada']");
    if (hijo) {
      hijo.animate(
        [{ transform: `translate(${aterriza.dx}px, ${aterriza.dy}px) rotate(-6deg)` }, { transform: "translate(0,0) rotate(0deg)" }],
        { duration: 240, easing: "cubic-bezier(.2,.75,.3,1)" }
      );
    }
    setAterriza(null);
  }, [aterriza]);

  function ganchoEn(cx, cy) {
    let hit = null;
    cfg.ganchos.forEach((g) => {
      const el = huecoRef.current[g.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) hit = g.id;
    });
    return hit;
  }
  function tomar(e, ficha, desdeGancho) {
    if (verificado) return;
    e.preventDefault();
    setEnMano(ficha);
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, ficha: ficha, desde: desdeGancho || null });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) {
    if (!arrastre) return;
    setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY, sobre: ganchoEn(e.clientX, e.clientY) } : a));
  }
  function soltar(e) {
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    // Toque seco sobre una ficha ya colgada: la descuelga. El umbral de 7 px es
    // el mismo que usan los otros temas para separar el toque del arrastre.
    const quieto = a.desde && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 7;
    const destino = quieto ? null : ganchoEn(e.clientX, e.clientY);
    setColgado((o) => {
      const q = { ...o };
      Object.keys(q).forEach((k) => { if (q[k] === a.ficha) q[k] = null; });
      if (destino) q[destino] = a.ficha;
      return q;
    });
    setEnMano(null);
    if (destino) {
      const el = huecoRef.current[destino];
      if (el) {
        const r = el.getBoundingClientRect();
        setAterriza({ gancho: destino, dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) });
      }
    }
  }
  // Respaldo táctil: ficha en la mano + toque en el gancho.
  function tocarGancho(e, id) {
    if (verificado) return;
    if (colgado[id]) { tomar(e, colgado[id], id); return; }
    if (!enMano) return;
    e.preventDefault();
    const f = enMano;
    setColgado((o) => {
      const q = { ...o };
      Object.keys(q).forEach((k) => { if (q[k] === f) q[k] = null; });
      q[id] = f;
      return q;
    });
    setEnMano(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true); setArrastre(null); setEnMano(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = cfg.ganchos.filter((g) => colgado[g.id] === g.id).length;
    setTimeout(() => {
      onSolve(bien === cfg.ganchos.length, {
        emoji: "🗂️", a: "Qué dictador gobernó en cada país",
        userAnswer: cfg.ganchos.map((g) => g.pais + ": " + (colgado[g.id] ? nombreDe(colgado[g.id]) : "sin colgar")).join(" · "),
        correctAnswer: cfg.ganchos.map((g) => g.pais + ": " + g.quien).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  // Alto medido con `huecos-l10t3.js`: 400 de los 462 del carril, 452 de los
  // 470 de ancho. El hueco es alto a propósito — un tablero vacío se ve feo.
  const COL = 108, HUECO_H = 152;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div data-qa="enunciado" style={{ ...J11_L10T3_ENUN, borderColor: verificado ? "#f2c260" : "#4fd8ff" }}>
        ¿En qué país gobernó cada uno de estos dictadores?
      </div>

      <div data-qa="archivo" style={{ width: 452, boxSizing: "border-box", padding: "6px 4px 10px", borderRadius: 14, background: "linear-gradient(180deg, rgba(56,40,26,0.55), rgba(30,21,13,0.65))", border: "2px solid rgba(214,178,122,0.4)" }}>
        {/* La barra de la que cuelgan los ganchos. */}
        <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
          {cfg.ganchos.map((g) => (
            <div key={g.id} style={{ width: COL, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 900, fontSize: 11, letterSpacing: "0.05em", color: "#ffeec2", padding: "2px 0 3px" }}>
              {g.pais.toUpperCase()}
            </div>
          ))}
        </div>
        <div style={{ height: 7, background: "linear-gradient(180deg,#caa26a,#8a6a3e)", borderRadius: 3, border: "1px solid rgba(0,0,0,0.35)" }} />

        <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
          {cfg.ganchos.map((g) => {
            const f = colgado[g.id] || null;
            const apuntado = !verificado && arrastre && arrastre.sobre === g.id;
            const ok = verificado && f === g.id;
            const mal = verificado && f && f !== g.id;
            const vacio = verificado && !f;
            const colGancho = apuntado ? "#4fd8ff" : f ? "#e8c88a" : "rgba(255,255,255,0.35)";
            return (
              <div key={g.id} style={{ width: COL, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <J11T3Gancho col={colGancho} />
                <div data-qa="gancho" data-pais={g.pais} data-ficha={f ? nombreDe(f) : ""} data-apuntado={apuntado ? "1" : "0"}
                  ref={(el) => { huecoRef.current[g.id] = el; }}
                  onPointerDown={(e) => { e.stopPropagation(); tocarGancho(e, g.id); }}
                  onPointerMove={(e) => { e.stopPropagation(); mover(e); }}
                  onPointerUp={(e) => { e.stopPropagation(); soltar(e); }}
                  style={{
                    width: COL - 6, minHeight: HUECO_H, boxSizing: "border-box", padding: "5px 4px",
                    marginTop: -3, borderRadius: 9, display: "flex", flexDirection: "column",
                    alignItems: "center", justifyContent: "flex-start", gap: 3,
                    border: (f || apuntado ? "2px solid " : "2px dashed ") + (mal ? "#c4392f" : ok ? "#1b9c6c" : apuntado ? "#4fd8ff" : f ? "rgba(242,194,96,0.75)" : "rgba(255,255,255,0.2)"),
                    background: apuntado ? "rgba(79,216,255,0.22)" : "rgba(0,0,0,0.22)",
                    boxShadow: apuntado ? "0 0 0 3px rgba(79,216,255,0.3)" : "none",
                    touchAction: "none", cursor: verificado ? "default" : (f || enMano ? "pointer" : "default"),
                  }}>
                  {f && (
                    <div data-qa="ficha-colgada" style={{
                      width: "100%", boxSizing: "border-box", padding: "6px 5px", borderRadius: 7,
                      background: mal ? "linear-gradient(180deg,#ffc9c9,#ff8f8f)" : ok ? "linear-gradient(180deg,#9ff2cd,#4fd8a0)" : "linear-gradient(180deg,#fff3d6,#e8d4a6)",
                      border: "2px solid " + (mal ? "#c4392f" : ok ? "#1b9c6c" : "#a97c15"),
                      fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, lineHeight: 1.15,
                      color: mal ? "#4a0f0f" : ok ? "#06381f" : "#2d1f05", textAlign: "center",
                      textDecoration: mal ? "line-through" : "none",
                      boxShadow: "0 3px 7px rgba(0,0,0,0.4)",
                    }}>{(ok ? "✓ " : "") + nombreDe(f)}</div>
                  )}
                  {/* El revelado habla el idioma de la mecánica: debajo de lo que
                      colgó el niño aparece quién iba ahí. Se ven los dos. */}
                  {(mal || vacio) && (
                    <div data-qa="revelado" style={{
                      width: "100%", boxSizing: "border-box", padding: "5px 4px", borderRadius: 6,
                      background: "linear-gradient(180deg,#8ef0c4,#2ecc8f)", border: "1.5px solid #1b9c6c",
                      fontFamily: "var(--ed-font-ui)", fontWeight: 900, fontSize: 10, lineHeight: 1.15,
                      color: "#06381f", textAlign: "center",
                    }}>{g.quien}</div>
                  )}
                  {!f && !verificado && (
                    <div style={{ marginTop: 28, fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9.5, color: "rgba(255,255,255,0.35)" }}>cuelga aquí</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* La bandeja. Cuando se vacía, ya se puede verificar: el hueco vacío
          avisa, no corrige. */}
      <div data-qa="bandeja" style={{ width: 410, minHeight: 124, boxSizing: "border-box", borderRadius: 12, border: "1.5px dashed rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.2)", padding: "8px 10px", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center", justifyContent: "center" }}>
        {enBandeja.length === 0 ? (
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, color: "rgba(255,255,255,0.5)" }}>
            {verificado ? "" : "Ya puedes verificar"}
          </div>
        ) : enBandeja.map((id) => (
          <div key={id} data-qa="ficha" data-nombre={nombreDe(id)}
            onPointerDown={(e) => tomar(e, id, null)} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
            style={{
              width: 136, boxSizing: "border-box", padding: "9px 7px", borderRadius: 8,
              background: enMano === id ? "linear-gradient(180deg,#ffe8b8,#e0c489)" : "linear-gradient(180deg,#fff3d6,#e8d4a6)",
              border: "2px solid " + (enMano === id ? "#4fd8ff" : "#a97c15"),
              fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, lineHeight: 1.15,
              color: "#2d1f05", textAlign: "center", touchAction: "none",
              cursor: verificado ? "default" : "grab", boxShadow: "0 3px 7px rgba(0,0,0,0.35)",
            }}>{nombreDe(id)}</div>
        ))}
      </div>

      {arrastre && arrastre.ficha && (
        <J11T3Fantasma x={arrastre.x} y={arrastre.y} ancho={136}>{nombreDe(arrastre.ficha)}</J11T3Fantasma>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "Cuánto duró" — ESTIRAR una banda sobre una regla de años.
//
// NO HAY OPCIONES QUE ELEGIR: la respuesta es CUÁNTO, no CUÁL — igual de
// honesto que la R1 del Libro 4 y lo contrario de un test. Se coge la banda
// por un extremo y se estira hasta el año; el extremo salta de año en año.
//
// ⚠ LAS CINCO DICTADURAS TIENEN SUS DOS FECHAS EN EL LIBRO. Argentina queda
//   fuera a propósito: la p. 125 da el golpe de 1976, pero del final solo dice
//   que "finalmente cedió el poder", sin año. No se inventa.
//
// ⚠ TODAS ARRANCAN EN EL MISMO TROZO (1974-1978). Un arranque distinto por
//   banda sería una pista, y 1974 y 1978 no son el año de ninguna respuesta.
// ══════════════════════════════════════════════════════════════════

const J11_L10T3_AÑO_MIN = 1950, J11_L10T3_AÑO_MAX = 2000;
const J11_L10T3_STUB = { ini: 1974, fin: 1978 };
const J11_L10T3_MARGEN = 1;   // ±1 año en cada extremo

const J11_L10T3_BANDAS = [
  { id: "cl", pais: "CHILE", ini: 1973, fin: 1990, nota: "Del golpe contra Allende hasta que Pinochet dejó el cargo" },
  { id: "py", pais: "PARAGUAY", ini: 1954, fin: 1989, nota: "Los 35 años de Stroessner, hasta que otro golpe lo derrocó" },
  { id: "uy", pais: "URUGUAY", ini: 1973, fin: 1985, nota: "La dictadura cívico-militar uruguaya" },
  { id: "br", pais: "BRASIL", ini: 1964, fin: 1984, nota: "Del golpe contra Goulart a las elecciones" },
  { id: "ec", pais: "ECUADOR", ini: 1972, fin: 1979, nota: "De Rodríguez Lara hasta que se restauró la democracia" },
];
const J11_L10T3_R2_KEY = "edinun_j11_l10t3_r2_v1";

function j11L10T3R2Build() {
  // Tres de cinco: 10 repartos. Cap 1 — con cap 2 (banco 5, k 3) quedarían
  // justo los 3 que faltan y la ronda alternaría entre dos grupos fijos.
  const idx = j11PickIdx(J11_L10T3_BANDAS, 3, J11_L10T3_R2_KEY);
  j11Commit(J11_L10T3_R2_KEY, idx, 1);
  // Salen en el orden del banco (cronológico por inicio no, por banco): que no
  // sea siempre el mismo orden en pantalla lo da el propio reparto.
  return idx.map((i) => J11_L10T3_BANDAS[i]);
}

// ⚠ LAS ETIQUETAS DE AÑO VAN FUERA DE LA BANDA, UNA A CADA LADO — nunca
//   centradas bajo su tirador ni repartidas dentro. Lo cazó la autora el
//   2026-12-09 con Ecuador (1972-1979): siete años miden 50 px, los dos
//   números no caben dentro y se leía «19721979». Puestas fuera, el hueco
//   entre ellas es el ancho de la banda MÁS su propio ancho, así que no pueden
//   pisarse por corta que sea — ni siquiera con una banda de un solo año.
//   Contra los bordes de la regla se da la vuelta y entran hacia dentro.
//   Lo vigila `.planning/etiquetas-l10t3.js`.
// ⚠ LA REGLA NO EMPIEZA EN EL BORDE: 1950 cae al 9 % y 2000 al 91 %. Ese margen
//   es lo que deja sitio a la etiqueta de año de los extremos. Probé primero a
//   darle la vuelta a la etiqueta cuando se acercaba al borde, y
//   `etiquetas-l10t3.js` cantó el caso que faltaba: con la banda en 1998-1999
//   las DOS se volteaban al mismo lado y se pisaban 28 px. Con margen no hay
//   que voltear nada: la de la izquierda va siempre a la izquierda y la de la
//   derecha, a la derecha.
const J11_L10T3_MARGEN_REGLA = 9;
function j11T3Pct(año) {
  const t = (año - J11_L10T3_AÑO_MIN) / (J11_L10T3_AÑO_MAX - J11_L10T3_AÑO_MIN);
  return J11_L10T3_MARGEN_REGLA + t * (100 - 2 * J11_L10T3_MARGEN_REGLA);
}
function j11T3Etiqueta(año, lado) {
  return {
    position: "absolute", left: j11T3Pct(año) + "%",
    transform: lado === "ini" ? "translateX(calc(-100% - 4px))" : "translateX(4px)",
  };
}

function L10T3R2Bandas({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11L10T3R2Build);
  const [pos, setPos] = useStateG(() => {
    const o = {};
    cfg.forEach((b) => { o[b.id] = { ini: J11_L10T3_STUB.ini, fin: J11_L10T3_STUB.fin, tocada: false }; });
    return o;
  });
  const [tira, setTira] = useStateG(null);        // {id, parte, año0, ini0, fin0}
  const [verificado, setVerificado] = useStateG(false);
  const reglaRef = useRefG({});

  const RANGO = J11_L10T3_AÑO_MAX - J11_L10T3_AÑO_MIN;
  const pct = j11T3Pct;   // ⚠ uno solo: la regla y las etiquetas tienen que usar el mismo
  const tocadas = cfg.filter((b) => pos[b.id].tocada).length;

  useEffectG(() => {
    if (listo) listo(verificado || tocadas === cfg.length ? null : "Estira las tres bandas");
  }, [tocadas, cfg.length, verificado, listo]);

  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({
      puede: tocadas > 0,
      fn: () => setPos(() => {
        const o = {};
        cfg.forEach((b) => { o[b.id] = { ini: J11_L10T3_STUB.ini, fin: J11_L10T3_STUB.fin, tocada: false }; });
        return o;
      }),
    });
  }, [tocadas, verificado, onClear]);

  // El lienzo va escalado: el año se saca del rect REAL de la regla, no de
  // píxeles de maquetación.
  function añoEn(id, clientX) {
    const el = reglaRef.current[id];
    if (!el) return J11_L10T3_AÑO_MIN;
    const r = el.getBoundingClientRect();
    if (!r.width) return J11_L10T3_AÑO_MIN;
    // Se deshace el margen de la regla, o el año bajo el dedo no coincide con
    // el punto donde se dibuja.
    const m = J11_L10T3_MARGEN_REGLA / 100;
    const t = ((clientX - r.left) / r.width - m) / (1 - 2 * m);
    const a = J11_L10T3_AÑO_MIN + Math.round(t * RANGO);
    return Math.max(J11_L10T3_AÑO_MIN, Math.min(J11_L10T3_AÑO_MAX, a));
  }
  function agarrar(e, id, parte) {
    if (verificado) return;
    e.preventDefault(); e.stopPropagation();
    const p = pos[id];
    setTira({ id: id, parte: parte, año0: añoEn(id, e.clientX), ini0: p.ini, fin0: p.fin });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) {
    if (!tira || verificado) return;
    const t = tira;
    const a = añoEn(t.id, e.clientX);
    setPos((o) => {
      const q = { ...o };
      let ini = q[t.id].ini, fin = q[t.id].fin;
      if (t.parte === "ini") ini = Math.min(a, fin - 1);
      else if (t.parte === "fin") fin = Math.max(a, ini + 1);
      else {
        const d = a - t.año0;
        const largo = t.fin0 - t.ini0;
        ini = Math.max(J11_L10T3_AÑO_MIN, Math.min(J11_L10T3_AÑO_MAX - largo, t.ini0 + d));
        fin = ini + largo;
      }
      q[t.id] = { ini: ini, fin: fin, tocada: true };
      return q;
    });
  }
  function soltar() { setTira(null); }

  const aciertaLado = (b, lado) => Math.abs(pos[b.id][lado] - b[lado]) <= J11_L10T3_MARGEN;
  const acierta = (b) => aciertaLado(b, "ini") && aciertaLado(b, "fin");

  function verificar() {
    if (verificado) return;
    setVerificado(true); setTira(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = cfg.filter(acierta).length;
    setTimeout(() => {
      onSolve(bien === cfg.length, {
        emoji: "📏", a: "Cuánto duró cada dictadura",
        userAnswer: cfg.map((b) => b.pais + ": " + pos[b.id].ini + "-" + pos[b.id].fin).join(" · "),
        correctAnswer: cfg.map((b) => b.pais + ": " + b.ini + "-" + b.fin).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  const DECADAS = [1950, 1960, 1970, 1980, 1990, 2000];
  // Alto: enunciado 42 + 12 + panel (regla 40 + 3 filas de 94 + 20) = 42+12+342 = 396.
  const FILA = 101;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}
      onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <div data-qa="enunciado" style={{ ...J11_L10T3_ENUN, borderColor: verificado ? "#f2c260" : "#4fd8ff" }}>
        ¿Cuánto duró cada una de estas dictaduras?
      </div>

      <div data-qa="regla-panel" style={{ width: 452, boxSizing: "border-box", padding: "8px 10px 10px", borderRadius: 14, background: "rgba(0,0,0,0.3)", border: "2px solid rgba(242,194,96,0.35)" }}>
        {/* La cabecera de años. El mismo carril horizontal que las bandas. */}
        <div style={{ display: "flex", alignItems: "flex-end", gap: 6, paddingBottom: 6 }}>
          <div style={{ width: 72, flex: "0 0 auto" }} />
          <div style={{ flex: "1 1 auto", position: "relative", height: 26 }}>
            {DECADAS.map((d) => (
              <div key={d} style={{ position: "absolute", left: pct(d) + "%", transform: "translateX(-50%)", textAlign: "center" }}>
                <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 10, color: "rgba(255,255,255,0.75)" }}>{d}</div>
                <div style={{ width: 1.5, height: 6, margin: "1px auto 0", background: "rgba(255,255,255,0.4)" }} />
              </div>
            ))}
          </div>
        </div>

        {cfg.map((b) => {
          const p = pos[b.id];
          const ok = verificado && acierta(b);
          const mal = verificado && !acierta(b);
          const col = verificado ? (ok ? "#2ecc8f" : "#ff6b6b") : (p.tocada ? "#e8a33d" : "rgba(205,187,154,0.7)");
          const tirando = tira && tira.id === b.id;
          return (
            <div key={b.id} data-qa="banda-fila" data-pais={b.pais} data-ini={p.ini} data-fin={p.fin}
              style={{ display: "flex", alignItems: "center", gap: 6, height: FILA, borderTop: "1px solid rgba(255,255,255,0.08)" }}>
              <div style={{ width: 72, flex: "0 0 auto" }}>
                <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 900, fontSize: 11, letterSpacing: "0.04em", color: "#ffeec2", lineHeight: 1.1 }}>{b.pais}</div>
                <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 8.5, lineHeight: 1.2, color: "rgba(255,255,255,0.55)", marginTop: 2 }}>{b.nota}</div>
              </div>

              <div data-qa="regla" ref={(el) => { reglaRef.current[b.id] = el; }}
                style={{ flex: "1 1 auto", position: "relative", height: 70, touchAction: "none" }}>
                {/* El carril de los años. */}
                <div style={{ position: "absolute", left: 0, right: 0, top: 33, height: 4, borderRadius: 2, background: "rgba(255,255,255,0.14)" }} />
                {DECADAS.map((d) => (
                  <div key={d} style={{ position: "absolute", left: pct(d) + "%", top: 28, width: 1, height: 14, background: "rgba(255,255,255,0.18)" }} />
                ))}

                {/* El revelado: la banda de verdad, encima y en verde. */}
                {verificado && !ok && (
                  <React.Fragment>
                    <div data-qa="revelado" style={{ position: "absolute", left: pct(b.ini) + "%", width: (pct(b.fin) - pct(b.ini)) + "%", top: 4, height: 18, borderRadius: 9, border: "2px dashed #2ecc8f", background: "rgba(46,204,143,0.18)", boxSizing: "border-box" }} />
                    {["ini", "fin"].map((lado) => (
                      <div key={lado} data-qa={"revelado-año-" + lado} style={{
                        ...j11T3Etiqueta(b[lado], lado), top: 5,
                        fontFamily: "var(--ed-font-mono)", fontWeight: 700, fontSize: 9.5, color: "#8ef0c4",
                        textShadow: "0 1px 4px rgba(0,0,0,0.8)", whiteSpace: "nowrap",
                      }}>{b[lado]}</div>
                    ))}
                  </React.Fragment>
                )}

                {/* La banda del niño. */}
                <div data-qa="banda" onPointerDown={(e) => agarrar(e, b.id, "cuerpo")}
                  style={{
                    position: "absolute", left: pct(p.ini) + "%", width: (pct(p.fin) - pct(p.ini)) + "%",
                    top: 26, height: 18, borderRadius: 9, boxSizing: "border-box",
                    background: verificado ? (ok ? "linear-gradient(180deg,#8ef0c4,#2ecc8f)" : "linear-gradient(180deg,#ffb3b3,#ff6b6b)") : (p.tocada ? "linear-gradient(180deg,#f6c87a,#e8a33d)" : "linear-gradient(180deg,#d9cdb3,#b9ab8c)"),
                    border: "2px solid " + (verificado ? (ok ? "#1b9c6c" : "#c4392f") : "rgba(0,0,0,0.4)"),
                    cursor: verificado ? "default" : "grab", touchAction: "none",
                    boxShadow: tirando ? "0 0 0 3px rgba(79,216,255,0.35)" : "0 2px 5px rgba(0,0,0,0.35)",
                  }} />

                {/* Los dos tiradores. Encendidos en CELESTE mientras se tira:
                    celeste es "aquí va a caer", nunca acierto ni fallo. */}
                {!verificado && ["ini", "fin"].map((lado) => (
                  <div key={lado} data-qa={"tirador-" + lado} onPointerDown={(e) => agarrar(e, b.id, lado)}
                    style={{
                      position: "absolute", left: pct(p[lado]) + "%", top: 20, width: 20, height: 30,
                      marginLeft: -10, borderRadius: 6, boxSizing: "border-box",
                      background: tirando && tira.parte === lado ? "#4fd8ff" : "rgba(255,243,214,0.95)",
                      border: "2px solid " + (tirando && tira.parte === lado ? "#1a9ec4" : "#8a6a3e"),
                      cursor: "ew-resize", touchAction: "none", boxShadow: "0 2px 5px rgba(0,0,0,0.4)",
                    }} />
                ))}

                {/* Los dos años que marcan los tiradores, debajo. */}
                {["ini", "fin"].map((lado) => (
                  <div key={lado} data-qa={"año-" + lado} style={{
                    ...j11T3Etiqueta(p[lado], lado), top: 52,
                    fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 11, whiteSpace: "nowrap",
                    color: verificado ? (aciertaLado(b, lado) ? "#8ef0c4" : "#ffb3b3") : (p.tocada ? "#f6c87a" : "rgba(255,255,255,0.5)"),
                    textShadow: "0 1px 4px rgba(0,0,0,0.8)",
                  }}>{p[lado]}</div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "El dominó de las causas" — INTERCAMBIAR DOS FICHAS TOCÁNDOLAS.
//
// Los tres primeros párrafos de la p. 125 son una cadena de causas: la
// Revolución cubana y la presencia soviética → gobiernos socialistas en el
// poder → EE. UU. teme perder el control → nace el Plan Cóndor → dictaduras
// militares → persecuciones, torturas y desapariciones.
//
// ⚠ SEGUNDA VERSIÓN. La primera ENGANCHABA un eslabón traído de una bandeja, y
//   la autora la tumbó el 2026-12-09 mirando la captura: *"es lo mismo de
//   arrastrar así como la 1"*. Tenía razón y el fallo fue mío — la bauticé
//   "enganchar" y la defendí como mano nueva, pero los dedos hacían lo mismo
//   que en la R1 (coger de la bandeja, soltar en un hueco). **AQUÍ NO SE
//   ARRASTRA NADA**: se toca una ficha y se toca otra, y cambian de sitio. Si
//   alguien vuelve a meter una bandeja con arrastre, el choque vuelve.
//
// ⚠ NO ES UNA LÍNEA DE TIEMPO (que es la R2 del Libro 9 · Tema 2): aquí no se
//   ordena por fecha, sino por CAUSA. Y allí se ordena ARRASTRANDO, que es otro
//   libro y otra mano.
// ⚠ EL ENUNCIADO DICE QUE HAY QUE ORDENAR. Decía «Una cosa llevó a la
//   siguiente: así llegaron las dictaduras», que es un HECHO, no una tarea, y
//   la autora lo cazó el 2026-12-09: *"aquí debería aclarar sobre poner en
//   orden"*. Enunciado = QUÉ, bocadillo = CÓMO.
// ⚠ Tres fichas vienen ya en su sitio y no se pueden tocar; las otras tres
//   llegan BARAJADAS SIN NINGUNA ACERTADA (es un desarreglo, no una mezcla al
//   azar): si no, el reparto podría regalar una ficha ya puesta.
// ⚠ Tres libres de las posiciones 1-5: 10 repartos distintos.
// ══════════════════════════════════════════════════════════════════

const J11_L10T3_CADENA = [
  "La Revolución cubana y la presencia soviética",
  "Llegan al poder gobiernos socialistas en varios países",
  "EE. UU. teme perder el control de la región",
  "Nace el Plan Cóndor, con generales formados en la Escuela de las Américas",
  "Se instalan dictaduras militares en Latinoamérica",
  "Detenciones, torturas y desapariciones de opositores",
];
const J11_L10T3_R3_KEY = "edinun_j11_l10t3_r3_v1";
// Las tres libres salen de las posiciones 1..5: el eslabón 0 viene siempre puesto.
const J11_L10T3_LIBRES = [
  [1, 2, 3], [1, 2, 4], [1, 2, 5], [1, 3, 4], [1, 3, 5],
  [1, 4, 5], [2, 3, 4], [2, 3, 5], [2, 4, 5], [3, 4, 5],
];

function j11L10T3R3Build() {
  const idx = j11PickIdx(J11_L10T3_LIBRES, 1, J11_L10T3_R3_KEY);
  j11Commit(J11_L10T3_R3_KEY, idx, 4);
  const libres = J11_L10T3_LIBRES[idx[0]];
  // Desarreglo de tres: las dos rotaciones son las únicas permutaciones de 3
  // elementos que no dejan ninguno en su sitio. Barajar sin más dejaría a veces
  // una ficha ya acertada de regalo.
  const giro = Math.random() < 0.5 ? 1 : 2;
  const orden = [0, 1, 2, 3, 4, 5];
  libres.forEach((pos, k) => { orden[pos] = libres[(k + giro) % 3]; });
  return { libres: libres, inicial: orden };
}

function L10T3R3Domino({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11L10T3R3Build);
  const [orden, setOrden] = useStateG(() => cfg.inicial.slice());
  const [sel, setSel] = useStateG(null);
  const [movs, setMovs] = useStateG(0);
  const [verificado, setVerificado] = useStateG(false);
  const fichaRef = useRefG({});

  const libre = (i) => cfg.libres.indexOf(i) >= 0;
  const acierta = (i) => orden[i] === i;

  useEffectG(() => {
    if (listo) listo(verificado || movs > 0 ? null : "Cambia alguna ficha de sitio");
  }, [movs, verificado, listo]);

  // ⚠ onClear espera un OBJETO {puede, fn}: la función suelta la toma React por
  //   un updater de estado y la ejecuta en cada render.
  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({ puede: movs > 0, fn: () => { setOrden(cfg.inicial.slice()); setSel(null); setMovs(0); } });
  }, [movs, verificado, onClear]);

  // ⚠ TOCAR UNA FICHA CLAVADA NO PUEDE SER UN SILENCIO. La autora se atascó
  //   aquí el 2026-12-09: *"no me deja tocar las dos fichas, no sé qué pasa"*.
  //   Había elegido una ficha suelta y luego tocaba una de las clavadas, que no
  //   respondía nada. Ahora se SACUDE — es un aviso, no una corrección: dice
  //   "esta no se mueve", no "te equivocaste".
  function tocar(i) {
    if (verificado) return;
    if (!libre(i)) {
      const el = fichaRef.current[i];
      if (el) el.animate(
        [{ transform: "translateX(0)" }, { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "translateX(0)" }],
        { duration: 240, easing: "ease-in-out" }
      );
      return;
    }
    if (sel === null) { setSel(i); return; }
    if (sel === i) { setSel(null); return; }
    setOrden((o) => { const q = o.slice(); const t = q[sel]; q[sel] = q[i]; q[i] = t; return q; });
    setMovs((m) => m + 1);
    setSel(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true); setSel(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = cfg.libres.filter(acierta).length;
    // La cascada: las que están en su sitio se vencen una tras otra, de arriba
    // abajo, como fichas de dominó. Las que no, se quedan de pie.
    // ⚠ CAE HACIA ATRÁS (rotateX), NO DE LADO. Primero la volqué con un
    //   `rotate()` de 5°: en una ficha de 404 px de ancho, eso sube y baja las
    //   esquinas 17 px, más que el hueco de 7 que hay entre filas, y
    //   `espacios-l10t3.js` cantó CINCO solapes. Girando sobre el eje X la
    //   ficha solo puede MENGUAR de alto, así que no puede pisar a su vecina.
    // ⚠ Con `element.animate()`, no con una transición CSS.
    setTimeout(() => {
      let k = 0;
      for (let i = 0; i < 6; i++) {
        if (!acierta(i)) continue;
        const el = fichaRef.current[i];
        if (!el) continue;
        el.animate(
          [{ transform: "perspective(460px) rotateX(0deg)" }, { transform: "perspective(460px) rotateX(-66deg)" }],
          { duration: 320, delay: k * 115, fill: "forwards", easing: "cubic-bezier(.45,.05,.55,1)" }
        );
        k++;
      }
    }, 120);
    setTimeout(() => {
      onSolve(bien === cfg.libres.length, {
        emoji: "⛓️", a: "Por qué llegaron las dictaduras",
        userAnswer: cfg.libres.map((i) => (i + 1) + "º: " + J11_L10T3_CADENA[orden[i]]).join(" · "),
        correctAnswer: cfg.libres.map((i) => (i + 1) + "º: " + J11_L10T3_CADENA[i]).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  // Alto medido con `huecos-l10t3.js`. El estado más alto es el REVELADO: cada
  // ficha fallada añade debajo la frase que iba en su sitio.
  const ANCHO = 404, ALTO = 46;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div data-qa="enunciado" style={{ ...J11_L10T3_ENUN, borderColor: verificado ? "#f2c260" : "#4fd8ff" }}>
        Ordena las causas: cada una llevó a la siguiente.
      </div>

      <div data-qa="domino" style={{ width: 452, boxSizing: "border-box", padding: "10px 8px", borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "2px solid rgba(242,194,96,0.3)", display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const e = orden[i];
          const esLibre = libre(i);
          const elegida = !verificado && sel === i;
          const ok = verificado && esLibre && acierta(i);
          const mal = verificado && esLibre && !acierta(i);
          const fondo = mal ? "linear-gradient(180deg,#ffc9c9,#ff8f8f)"
            : ok ? "linear-gradient(180deg,#9ff2cd,#4fd8a0)"
            : !esLibre ? "linear-gradient(180deg,rgba(66,52,92,0.75),rgba(40,30,60,0.75))"
            : elegida ? "linear-gradient(180deg,#d6f4ff,#a8e4f7)"
            : "linear-gradient(180deg,#fff3d6,#e8d4a6)";
          const borde = mal ? "#c4392f" : ok ? "#1b9c6c" : !esLibre ? "rgba(196,168,255,0.5)" : elegida ? "#4fd8ff" : "#a97c15";
          const tinta = mal ? "#4a0f0f" : ok ? "#06381f" : !esLibre ? "rgba(239,230,255,0.72)" : "#2d1f05";
          return (
            <div key={i} data-qa={esLibre ? "ficha" : "ficha-fija"} data-pos={i} data-texto={J11_L10T3_CADENA[e]}
              data-elegida={elegida ? "1" : "0"}
              style={{ width: ANCHO, display: "flex", flexDirection: "column", gap: 2 }}>
              <div ref={(el) => { fichaRef.current[i] = el; }}
                onPointerDown={(ev) => { ev.preventDefault(); tocar(i); }}
                style={{
                  width: "100%", minHeight: ALTO, boxSizing: "border-box", borderRadius: 9,
                  background: fondo, border: "2px solid " + borde,
                  display: "flex", alignItems: "stretch", overflow: "hidden",
                  cursor: verificado || !esLibre ? "default" : "pointer", touchAction: "none",
                  transformOrigin: "50% 100%",
                  boxShadow: elegida ? "0 0 0 3px rgba(79,216,255,0.4), 0 3px 7px rgba(0,0,0,0.4)" : "0 3px 7px rgba(0,0,0,0.35)",
                }}>
                {/* El lomo. La ficha SUELTA lleva los dos puntos del dominó; la
                    CLAVADA, un clavo — se tiene que ver de un vistazo cuál se
                    puede mover, porque tocar una clavada no hace nada. */}
                <div data-qa={esLibre ? "lomo-suelta" : "lomo-clavada"}
                  style={{ flex: "0 0 auto", width: 24, background: "rgba(0,0,0,0.16)", borderRight: "2px solid " + borde, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4 }}>
                  {esLibre ? (
                    <React.Fragment>
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: tinta, opacity: 0.6 }} />
                      <div style={{ width: 5, height: 5, borderRadius: "50%", background: tinta, opacity: 0.6 }} />
                    </React.Fragment>
                  ) : (
                    <svg width="13" height="16" viewBox="0 0 13 16" style={{ display: "block", opacity: 0.75 }}>
                      <circle cx="6.5" cy="4" r="3.6" fill="none" stroke={tinta} strokeWidth="1.7" />
                      <line x1="6.5" y1="7.6" x2="6.5" y2="14.5" stroke={tinta} strokeWidth="1.7" strokeLinecap="round" />
                    </svg>
                  )}
                </div>
                <div style={{ flex: "1 1 auto", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", padding: "3px 9px", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, lineHeight: 1.15, color: tinta, textDecoration: mal ? "line-through" : "none" }}>
                  {J11_L10T3_CADENA[e]}
                </div>
              </div>
              {/* El revelado habla el idioma de la mecánica: debajo de la ficha
                  que quedó fuera de sitio, la que iba ahí. Se ven las dos. */}
              {mal && (
                <div data-qa="revelado" style={{
                  width: "100%", boxSizing: "border-box", padding: "2px 6px", borderRadius: 6,
                  background: "linear-gradient(180deg,#8ef0c4,#2ecc8f)", border: "1.5px solid #1b9c6c",
                  fontFamily: "var(--ed-font-ui)", fontWeight: 900, fontSize: 9, lineHeight: 1.1,
                  color: "#06381f", textAlign: "center",
                }}>{J11_L10T3_CADENA[i]}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
// ══════════════════════════════════════════════════════════════════
// ⭐ 4 + 3 + 3 = 10 JUSTAS.
// ⚠ LOS BOCADILLOS VAN CORTOS. Lo pidió la autora el 2026-12-09 mirando las
//   capturas: el de la R1 decía además «Tócala otra vez para descolgarla» («eso
//   está feo») y el de la R2 ocupaba cuatro líneas. Quitar cómo se deshace una
//   jugada es decisión suya; deshacer sigue funcionando igual, y BORRAR está ahí.
// ══════════════════════════════════════════════════════════════════
const L10T3_ROUNDS = [
  { C: L10T3R1Archivo, max: 4, verify: true, lento: true,
    bubble: "Cuelga cada ficha del gancho de su país." },
  { C: L10T3R2Bandas, max: 3, verify: true, lento: true,
    bubble: ["Estira cada banda desde que empezó", "hasta que terminó."].join(String.fromCharCode(10)) },
  { C: L10T3R3Domino, max: 3, verify: true, lento: true,
    bubble: ["Toca dos fichas claras", "para cambiarlas de sitio."].join(String.fromCharCode(10)) },
];
