// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 7 · TEMA 2 — "Crecimiento de la poblacion del Ecuador" — 11 anos
// D.C.D. CS.3.2.16 · libro pp. 79-82 · cuaderno pp. 71-74
//
// Tres manos distintas: ESTIRAR la barra · TOCAR la provincia y darle su
// franja · ORDENAR las causas en un ranking. Ninguna repite las del Libro 4 de
// este mismo juego (arrastrar la obra · abrir ventanas · girar la rueda).
//
// ⚠ DE DONDE SALE CADA COSA — todo textual del libro, sin inventar una cifra:
//   R1 — tabla "Evolucion demografica del Ecuador en el tiempo" (p. 80).
//   R2 — mapa "Poblacional total por provincias" (p. 79) y su leyenda.
//   R3 — tabla "Principales causas de defuncion" (p. 82), 2021 y 2022.
//
// ⚠ Nada de verde ni rojo antes de ¡VERIFICAR!: lo que esta por responder va en
//   ambar y lo ya respondido en azul. El juicio llega con el revelado.
//
// ⚠ Las tres rondas arrancan a la MISMA altura (estandar §34): el envoltorio no
//   centra en vertical, empieza arriba con un paddingTop fijo.
// ─────────────────────────────────────────────────────────────────────────────

// El cuadro celeste del enunciado, igual en las tres rondas.
const J9_L7T2_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};
// El mismo envoltorio para las tres: arriba del todo, nunca centrado en vertical.
const J9_L7T2_CAJA = {
  position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "flex-start", paddingTop: 50,
  boxSizing: "border-box", gap: 10,
};

// ═════════════════════════════════════════════════════════════════════════════
// R1 — LA TORRE DEL CENSO · se ESTIRA la punta de cada barra hasta su altura
// ═════════════════════════════════════════════════════════════════════════════
const J9_L7T2_CENSOS = [
  { id: "c1950", anio: 1950, hab: 3202000 },
  { id: "c1962", anio: 1962, hab: 4476000 },
  { id: "c1974", anio: 1974, hab: 6521700 },
  { id: "c1982", anio: 1982, hab: 8060700 },
  { id: "c1990", anio: 1990, hab: 9648200 },
  { id: "c2001", anio: 2001, hab: 12090800 },
  { id: "c2010", anio: 2010, hab: 14483499 },
  { id: "c2022", anio: 2022, hab: 17900000 },
];
const J9_L7T2_TOPE = 18000000;
const J9_L7T2_PASO = 500000;
const J9_L7T2_MUESCAS = J9_L7T2_TOPE / J9_L7T2_PASO;
const J9_L7T2_PLOT = 290;
// Se acepta la muesca justa y la de al lado: el eje se lee a ojo, no con regla.
const J9_L7T2_TOLERA = 1;

function j9T2Muesca(hab) { return Math.round(hab / J9_L7T2_PASO); }
function j9T2Millones(m) {
  const v = (m * J9_L7T2_PASO) / 1000000;
  return (Number.isInteger(v) ? String(v) : String(v).replace(".", ",")) + " millones";
}

// ⚠ FUERA del componente de la ronda a proposito: definida dentro, React la
//   remonta en cada pointermove y el arrastre va a tirones.
function J9T2Barra({ censo, muescas, tocada, verificado, ok, onGrab }) {
  const alto = (muescas / J9_L7T2_MUESCAS) * J9_L7T2_PLOT;
  const buena = j9T2Muesca(censo.hab);
  const altoBueno = (buena / J9_L7T2_MUESCAS) * J9_L7T2_PLOT;
  let relleno = "linear-gradient(180deg, rgba(242,194,96,0.30), rgba(242,194,96,0.16))";
  let borde = "rgba(242,194,96,0.55)";
  if (tocada) { relleno = "linear-gradient(180deg, #5bbcf0, #2b7fc0)"; borde = "#8fd8ff"; }
  if (verificado) {
    if (ok) { relleno = "linear-gradient(180deg, #4fe08a, #1f9d57)"; borde = "#7df0b4"; }
    else if (!tocada) { relleno = "linear-gradient(180deg, #f2c260, #c98a1e)"; borde = "#c98a1e"; }
    else { relleno = "linear-gradient(180deg, #ff8b8b, #d1443f)"; borde = "#ffb3b3"; }
  }
  return (
    <div style={{ width: 58, height: J9_L7T2_PLOT, position: "relative", display: "flex", justifyContent: "center" }}>
      {verificado && !ok && (
        <div data-qa={`buena-${censo.id}`} style={{ position: "absolute", left: -6, right: -6, bottom: altoBueno - 2, height: 4, borderRadius: 2, background: "#2ecc8f", boxShadow: "0 0 12px rgba(46,204,143,0.9)" }} />
      )}
      <div data-qa={`barra-${censo.id}`} data-muescas={muescas}
        style={{ position: "absolute", bottom: 0, width: 38, height: Math.max(alto, 3), borderRadius: "6px 6px 0 0", background: relleno, border: `2px solid ${borde}`, borderBottom: "none", boxSizing: "border-box", transition: verificado ? "height 0.25s" : "none" }} />
      {!verificado && (
        <div data-qa={`mango-${censo.id}`} onPointerDown={(e) => onGrab(e, censo.id)}
          style={{ position: "absolute", bottom: Math.max(alto, 3) - 9, width: 48, height: 18, borderRadius: 9, background: "rgba(252,233,168,0.95)", border: "2px solid #c98a1e", boxSizing: "border-box", cursor: "ns-resize", touchAction: "none", boxShadow: "0 2px 6px rgba(0,0,0,0.45)" }} />
      )}
      {(tocada || verificado) && (
        <div data-qa={`lee-${censo.id}`} style={{ position: "absolute", bottom: Math.max(alto, 3) + 13, fontFamily: "var(--ed-font-mono)", fontSize: 10.5, fontWeight: 700, color: verificado && !ok ? "#ffd9d9" : "#fce9a8", whiteSpace: "nowrap", textShadow: "0 2px 6px rgba(0,0,0,0.85)" }}>
          {j9T2Millones(muescas)}
        </div>
      )}
      {verificado && (
        <div data-qa={`marca-${censo.id}`} style={{ position: "absolute", bottom: -2, fontSize: 17, fontWeight: 900, color: ok ? "#2ecc8f" : (tocada ? "#ff6b6b" : "#f2c260"), textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}>{ok ? "✓" : "✗"}</div>
      )}
    </div>
  );
}

function L7T2R1Torre({ onSolve, verifyRef, listo }) {
  const [censos] = useStateG(() => {
    const idx = j9PickIdx(J9_L7T2_CENSOS, 4, "j9-l7t2-r1");
    j9Commit("j9-l7t2-r1", idx, 5);
    return idx.map((i) => J9_L7T2_CENSOS[i]).sort((a, b) => a.anio - b.anio);
  });
  const [alturas, setAlturas] = useStateG({});
  const [verificado, setVerificado] = useStateG(false);
  const plotRef = useRefG(null);
  const arrastre = useRefG(null);

  const tocadas = censos.filter((c) => alturas[c.id] !== undefined).length;
  const esOk = (c) => Math.abs((alturas[c.id] === undefined ? -99 : alturas[c.id]) - j9T2Muesca(c.hab)) <= J9_L7T2_TOLERA;

  useEffectG(() => {
    if (verificado) return;
    listo(tocadas < censos.length ? "faltan" : null);
  }, [tocadas, verificado]);

  function desdeY(clientY) {
    const r = plotRef.current.getBoundingClientRect();
    const frac = (r.bottom - clientY) / r.height;
    return Math.max(0, Math.min(J9_L7T2_MUESCAS, Math.round(frac * J9_L7T2_MUESCAS)));
  }
  function onGrab(e, id) {
    if (verificado) return;
    e.preventDefault();
    arrastre.current = id;
    setAlturas((a) => ({ ...a, [id]: desdeY(e.clientY) }));
  }
  useEffectG(() => {
    function mover(e) { if (arrastre.current) setAlturas((a) => ({ ...a, [arrastre.current]: desdeY(e.clientY) })); }
    function soltar() { arrastre.current = null; }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); window.removeEventListener("pointercancel", soltar); };
  }, [verificado]);

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true);
    const buenas = censos.filter(esOk).length;
    listo(null);
    onSolve(buenas === censos.length, {
      a: "Evolución demográfica del Ecuador", emoji: "📊",
      userAnswer: `${buenas} de ${censos.length} barras a su altura`,
      correctAnswer: censos.map((c) => `${c.anio}: ${j9Num(c.hab)}`).join(" · "),
    }, buenas);
  };

  const rayas = [];
  for (let m = 0; m <= J9_L7T2_MUESCAS; m += 1) {
    const y = (m / J9_L7T2_MUESCAS) * J9_L7T2_PLOT;
    const gorda = m % 6 === 0;
    rayas.push(<div key={m} style={{ position: "absolute", left: 0, right: 0, bottom: y, height: gorda ? 1.5 : 1, background: gorda ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.07)" }} />);
  }

  return (
    <div style={J9_L7T2_CAJA}>
      <div style={J9_L7T2_ENUN}>
        Levanta cada barra hasta los habitantes que tuvo el Ecuador ese año.
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "stretch" }}>
        <div style={{ width: 288, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "8px 8px 6px" }}>
          <div className="ed-label" style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginBottom: 4, textAlign: "center" }}>Habitantes del Ecuador</div>
          <div style={{ display: "flex" }}>
            <div style={{ width: 34, height: J9_L7T2_PLOT, position: "relative" }}>
              {[0, 3, 6, 9, 12, 15, 18].map((mm) => (
                <div key={mm} style={{ position: "absolute", right: 4, bottom: (mm / 18) * J9_L7T2_PLOT - 6, fontFamily: "var(--ed-font-mono)", fontSize: 9.5, color: "rgba(255,255,255,0.72)" }}>{mm} M</div>
              ))}
            </div>
            <div ref={plotRef} style={{ position: "relative", height: J9_L7T2_PLOT, display: "flex", alignItems: "flex-end", borderLeft: "2px solid rgba(255,255,255,0.35)", borderBottom: "2px solid rgba(255,255,255,0.35)" }}>
              {rayas}
              {censos.map((c) => (
                <J9T2Barra key={c.id} censo={c} muescas={alturas[c.id] === undefined ? 0 : alturas[c.id]}
                  tocada={alturas[c.id] !== undefined} verificado={verificado} ok={esOk(c)} onGrab={onGrab} />
              ))}
            </div>
          </div>
          <div style={{ display: "flex", marginLeft: 36 }}>
            {censos.map((c) => (
              <div key={c.id} style={{ width: 58, textAlign: "center", marginTop: 3, fontFamily: "var(--ed-font-mono)", fontSize: 11, fontWeight: 700, color: "#fce9a8" }}>{c.anio}</div>
            ))}
          </div>
        </div>

        <div style={{ width: 154, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "8px 8px 8px", display: "flex", flexDirection: "column" }}>
          <div className="ed-label" style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginBottom: 6, textAlign: "center" }}>Censos del Ecuador</div>
          {/* flex:1 + space-between: las cuatro filas REPARTEN el alto de la
              columna en vez de amontonarse arriba y dejar un hueco debajo. */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {censos.map((c, k) => (
            <div key={c.id} data-qa={`fila-${c.id}`} style={{ flex: 1, marginBottom: k === 3 ? 0 : 5, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "0 7px", borderRadius: 8, background: "rgba(255,255,255,0.07)" }}>
              <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 12, fontWeight: 700, color: "#fce9a8" }}>{c.anio}</span>
              <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 11.5, color: "#fff" }}>{j9Num(c.hab)}</span>
            </div>
          ))}
          </div>
          {!verificado && (
            <div data-qa="aviso" style={{ marginTop: 8, padding: "5px 6px", borderRadius: 8, background: "rgba(242,194,96,0.16)", border: "1px solid rgba(242,194,96,0.45)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, lineHeight: 1.25, color: "#f2c260", textAlign: "center" }}>
              {tocadas < censos.length ? (censos.length - tocadas === 1 ? "Te falta 1 barra" : `Te faltan ${censos.length - tocadas} barras`) : "Ya puedes verificar"}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL MAPA DE LA POBLACION · se TOCA una provincia y se le da su FRANJA
// ═════════════════════════════════════════════════════════════════════════════
// Las 24 cifras salen del mapa de la p. 79.
// ⚠ COMPROBADAS CONTRA EL PROPIO LIBRO: con ellas Guayas da 25,9 %, Pichincha
//   18,2 % y Manabi 9,4 %, los numeros que la p. 80 escribe con letras. Si
//   alguien cambia una cifra ese cuadre se rompe y el e2e lo canta.
// La FRANJA no se copia del color del mapa: se calcula con la leyenda del libro
// (la parte que le toca del total del pais), que es de donde sale ese color.
const J9_L7T2_PROV = {
  "Esmeraldas": 553900, "Carchi": 172828, "Imbabura": 469879, "Pichincha": 3089473,
  "Sucumbíos": 199014, "Santo Domingo": 492969, "Manabí": 1592840, "Napo": 131675,
  "Orellana": 182166, "Cotopaxi": 470210, "Tungurahua": 563532, "Los Ríos": 898652,
  "Pastaza": 111915, "Bolívar": 199078, "Santa Elena": 385735, "Chimborazo": 471933,
  "Guayas": 4391923, "Cañar": 227578, "Morona Santiago": 192508, "Azuay": 801609,
  "El Oro": 714592, "Zamora Chinchipe": 110973, "Loja": 485421, "Galápagos": 28583,
};
const J9_L7T2_PAIS = Object.keys(J9_L7T2_PROV).reduce((a, k) => a + J9_L7T2_PROV[k], 0);
const J9_L7T2_FRANJAS = [
  { id: 0, rotulo: "Menos del 3 %",            color: "#cfe6f7" },
  { id: 1, rotulo: "Del 3 % al 6 %",          color: "#8fc5e8" },
  { id: 2, rotulo: "Del 6 % al 10 %",         color: "#3f6fd0" },
  { id: 3, rotulo: "10 % o más",               color: "#10233f" },
];
function j9T2Franja(hab) {
  const pc = (hab * 100) / J9_L7T2_PAIS;
  return pc < 3 ? 0 : pc < 6 ? 1 : pc < 10 ? 2 : 3;
}
// El limite de cada franja en PERSONAS: la misma leyenda del libro, dicha en
// habitantes. Sin esto habria que sacar porcentajes de diecisiete millones de
// cabeza y la ronda seria irresoluble a los 11 anos.
function j9T2Tope(f) { return Math.round((J9_L7T2_PAIS * [3, 6, 10][f]) / 100); }

// ⚠ FUERA del componente de la ronda: dentro, React remonta las 24 provincias
//   en cada toque y el mapa va a tirones.
// ⚠ El recuadro de Galapagos NO va encima del mapa: al agrandarlo se comia la
//   costa de Esmeraldas (comprobado: 22 puntos del continente caian dentro).
//   Vive en la columna de al lado, enmarcado y con su nombre, como en el libro.
function J9T2Mapa({ pintado, objetivo, sel, verificado, onTocar }) {
  const M = J9_EC_MAPA;
  function relleno(n) {
    const f = pintado[n];
    if (f !== undefined) return J9_L7T2_FRANJAS[f].color;
    // Tierra solida: con el relleno casi transparente de antes el mapa se
    // perdia sobre el fondo del juego y no se leia como un mapa.
    // Las dos de pintar van en AMBAR claro y el resto en un gris apagado: a
    // simple vista tiene que verse CUALES son sin leer nada.
    return objetivo.indexOf(n) >= 0 ? "rgba(242,194,96,0.42)" : "rgba(255,255,255,0.10)";
  }
  function borde(n) {
    if (sel === n) return { c: "#fff6d8", w: 4 };
    if (objetivo.indexOf(n) >= 0) return { c: "#f2c260", w: 3.2 };
    return { c: "rgba(255,255,255,0.28)", w: 1 };
  }
  return (
    <div style={{ position: "relative", width: M.w, height: M.h, borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", boxSizing: "border-box" }}>
      <svg width={M.w} height={M.h} style={{ display: "block" }}>
        {Object.keys(M.piezas).map((n) => {
          const b = borde(n), es = objetivo.indexOf(n) >= 0;
          return (
            <path key={n} d={M.piezas[n].d} data-qa={`prov-${n}`} onPointerDown={() => onTocar(n)}
              fill={relleno(n)} stroke={b.c} strokeWidth={b.w}
              strokeDasharray={es && pintado[n] === undefined && !verificado ? "6 4" : "none"}
              style={{ cursor: "pointer", filter: es && !verificado ? "drop-shadow(0 0 7px rgba(242,194,96,0.95))" : "none" }} />
          );
        })}
      </svg>
      {verificado && objetivo.filter((n) => n !== "Galápagos").map((n) => {
        const pz = M.piezas[n];
        const ok = pintado[n] === j9T2Franja(J9_L7T2_PROV[n]);
        const puesta = pintado[n] !== undefined;
        const color = ok ? "#2ecc8f" : (puesta ? "#ff6b6b" : "#f2c260");
        return (
          <div key={n} data-qa={`marca-${n}`} style={{ position: "absolute", left: pz.cx - 10, top: pz.cy - 10, width: 20, height: 20, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 900, background: "rgba(0,0,0,0.75)", color: color, border: `2px solid ${color}` }}>{ok ? "✓" : "✗"}</div>
        );
      })}
    </div>
  );
}

function L7T2R2Mapa({ onSolve, verifyRef, onClear, listo }) {
  const [objetivo] = useStateG(() => {
    // Reparto por franjas: al azar salian casi siempre seis de la franja baja
    // (son 16 de 24) y la ronda era pintar seis veces el mismo color.
    const porFranja = [[], [], [], []];
    Object.keys(J9_L7T2_PROV).forEach((n) => porFranja[j9T2Franja(J9_L7T2_PROV[n])].push(n));
    const chicas = porFranja[0].concat(porFranja[1]);
    const grandes = porFranja[2].concat(porFranja[3]);
    const saca = (pool, k, key, cap) => { const i = j9PickIdx(pool, k, key); j9Commit(key, i, cap); return i.map((x) => pool[x]); };
    // Una CHICA y una GRANDE: asi las dos nunca caen en la misma franja y la
    // ronda ensena el contraste en vez de pedir dos veces el mismo color.
    return j9Shuffle(
      saca(chicas, 1, "j9-l7t2-r2a", chicas.length - 1)
        .concat(saca(grandes, 1, "j9-l7t2-r2c", grandes.length - 1))
    );
  });
  const [pintado, setPintado] = useStateG({});
  const [sel, setSel] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);

  const puestas = objetivo.filter((n) => pintado[n] !== undefined).length;
  useEffectG(() => {
    if (verificado) return;
    listo(puestas < objetivo.length ? "faltan" : null);
    onClear(sel && pintado[sel] !== undefined
      ? { puede: true, fn: () => setPintado((p) => { const q = { ...p }; delete q[sel]; return q; }) }
      : { puede: false, fn: () => {} });
  }, [puestas, sel, verificado]);

  function tocar(n) { if (!verificado) setSel(n); }
  function pintar(f) {
    if (verificado || !sel) return;
    if (objetivo.indexOf(sel) < 0) return;
    setPintado((p) => ({ ...p, [sel]: f }));
  }

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true); listo(null); onClear(null);
    const buenas = objetivo.filter((n) => pintado[n] === j9T2Franja(J9_L7T2_PROV[n])).length;
    onSolve(buenas === objetivo.length, {
      a: "Población por provincias", emoji: "🗺️",
      userAnswer: `${buenas} de ${objetivo.length} provincias en su franja`,
      correctAnswer: objetivo.map((n) => `${n}: ${J9_L7T2_FRANJAS[j9T2Franja(J9_L7T2_PROV[n])].rotulo}`).join(" · "),
    }, buenas);
  };

  const M = J9_EC_MAPA;
  const elegida = sel ? { n: sel, hab: J9_L7T2_PROV[sel], es: objetivo.indexOf(sel) >= 0 } : null;
  const esGal = objetivo.indexOf("Galápagos") >= 0;
  const galOk = verificado && pintado["Galápagos"] === j9T2Franja(J9_L7T2_PROV["Galápagos"]);

  return (
    <div style={J9_L7T2_CAJA}>
      <div style={J9_L7T2_ENUN}>
        Pon cada provincia marcada en su franja de población.
      </div>

      <div style={{ display: "flex", gap: 6, alignItems: "stretch" }}>
        <J9T2Mapa pintado={pintado} objetivo={objetivo} sel={sel} verificado={verificado} onTocar={tocar} />

        <div style={{ width: 130, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "6px 6px", display: "flex", flexDirection: "column" }}>
          {/* Galapagos, en su recuadro aparte, como en el mapa del libro. */}
          <div onPointerDown={() => tocar("Galápagos")} style={{ cursor: esGal ? "pointer" : "default", position: "relative", border: esGal ? "1.5px solid rgba(242,194,96,0.9)" : "1px solid rgba(255,255,255,0.3)", borderRadius: 7, marginBottom: 6, background: "rgba(0,0,0,0.25)" }}>
            <svg width={M.wg} height={M.hg} style={{ display: "block", margin: "0 auto" }}>
              <path d={M.galapagos.d} data-qa="prov-Galápagos"
                fill={pintado["Galápagos"] !== undefined ? J9_L7T2_FRANJAS[pintado["Galápagos"]].color : (esGal ? "rgba(255,255,255,0.26)" : "rgba(255,255,255,0.13)")}
                stroke={sel === "Galápagos" ? "#fce9a8" : (esGal ? "rgba(242,194,96,0.9)" : "rgba(255,255,255,0.4)")}
                strokeWidth={sel === "Galápagos" ? 2.6 : (esGal ? 1.8 : 1)}
                strokeDasharray={esGal && pintado["Galápagos"] === undefined && !verificado ? "4 3" : "none"}
                style={{ cursor: "pointer" }} />
            </svg>
            <div style={{ textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 8.5, color: "rgba(255,255,255,0.7)", paddingBottom: 2 }}>Galápagos</div>
            {verificado && esGal && (
              <div data-qa="marca-Galápagos" style={{ position: "absolute", right: 2, top: 2, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, background: "rgba(0,0,0,0.75)", color: galOk ? "#2ecc8f" : "#ff6b6b", border: `2px solid ${galOk ? "#2ecc8f" : "#ff6b6b"}` }}>{galOk ? "✓" : "✗"}</div>
            )}
          </div>

          <div data-qa="ficha" style={{ minHeight: 42, borderRadius: 8, background: "rgba(255,255,255,0.08)", padding: "4px 5px", marginBottom: 6, textAlign: "center" }}>
            {elegida ? (
              <div>
                <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, lineHeight: 1.15, color: elegida.es ? "#fce9a8" : "rgba(255,255,255,0.75)" }}>{elegida.n}</div>
                <div style={{ fontFamily: "var(--ed-font-mono)", fontSize: 11, color: "#fff" }}>{j9Num(elegida.hab)}</div>
                <div style={{ fontFamily: "var(--ed-font-display)", fontSize: 8.5, color: "rgba(255,255,255,0.6)" }}>habitantes</div>
              </div>
            ) : (
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, lineHeight: 1.25, color: "rgba(255,255,255,0.65)", paddingTop: 4 }}>Toca una provincia del mapa</div>
            )}
          </div>

          <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
          {J9_L7T2_FRANJAS.map((f) => {
            const activa = elegida && elegida.es && pintado[elegida.n] === f.id;
            const apagada = verificado || !elegida || !elegida.es;
            return (
              <button key={f.id} data-qa={`franja-${f.id}`} onClick={() => pintar(f.id)} disabled={apagada}
                style={{ flex: 1, display: "flex", alignItems: "center", gap: 5, width: "100%", textAlign: "left", marginBottom: f.id === 3 ? 0 : 4, padding: "3px 5px", borderRadius: 7, boxSizing: "border-box", background: activa ? "rgba(242,194,96,0.22)" : "rgba(255,255,255,0.06)", border: activa ? "1.5px solid #fce9a8" : "1.5px solid rgba(255,255,255,0.14)", cursor: apagada ? "default" : "pointer", opacity: apagada ? 0.78 : 1, minHeight: verificado ? 0 : 28 }}>
                <span style={{ width: 15, height: 15, borderRadius: 4, flex: "0 0 auto", background: f.color, border: "1px solid rgba(255,255,255,0.45)" }} />
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 9, color: "#fff", lineHeight: 1.1 }}>{f.rotulo}</span>
                  {!verificado && (<span style={{ display: "block", fontFamily: "var(--ed-font-mono)", fontSize: 8, color: "rgba(255,255,255,0.88)" }}>
                    {f.id === 0 ? `menos de ${j9Num(j9T2Tope(0))}` : f.id === 3 ? `${j9Num(j9T2Tope(2))} o más` : `de ${j9Num(j9T2Tope(f.id - 1))} a ${j9Num(j9T2Tope(f.id))}`}
                  </span>)}
                </span>
              </button>
            );
          })}
          </div>

          {!verificado ? (
            <div data-qa="aviso" style={{ marginTop: 4, padding: "4px 5px", borderRadius: 7, background: "rgba(242,194,96,0.16)", border: "1px solid rgba(242,194,96,0.45)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.2, color: "#f2c260", textAlign: "center" }}>
              {puestas < objetivo.length ? (objetivo.length - puestas === 1 ? "Te falta 1 provincia" : `Te faltan ${objetivo.length - puestas} provincias`) : "Ya puedes verificar"}
            </div>
          ) : (
            <div data-qa="revelado" style={{ marginTop: 4 }}>
              {objetivo.filter((n) => pintado[n] !== j9T2Franja(J9_L7T2_PROV[n])).slice(0, 4).map((n) => (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 4, marginBottom: 2, padding: "2px 4px", borderRadius: 6, background: "#1f9d57", border: "1.5px solid #7df0b4" }}>
                  <span style={{ width: 11, height: 11, borderRadius: 3, flex: "0 0 auto", background: J9_L7T2_FRANJAS[j9T2Franja(J9_L7T2_PROV[n])].color, border: "1px solid rgba(255,255,255,0.6)" }} />
                  <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8, color: "#eafff4", lineHeight: 1.1 }}>{n} → {J9_L7T2_FRANJAS[j9T2Franja(J9_L7T2_PROV[n])].rotulo}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LAS DIEZ DEL 2022 · se ORDENAN cuatro causas en un RANKING vertical
// ═════════════════════════════════════════════════════════════════════════════
// La tabla "Principales causas de defuncion" de la p. 82, con sus dos columnas.
// ⚠ "Otras causas" (43 033 / 38 885) se queda FUERA del banco: no es una causa,
//   es el cajon de sastre de la tabla, y puesta a competir ganaria siempre.
// ⚠ La columna de 2021 NO sobra: es lo que hace pensar. El COVID-19 era la
//   primera en 2021 y en 2022 cae a la novena; quien ordene mirando la columna
//   vieja se equivoca, y de eso se trata.
// ⚠ El ranking va EN VERTICAL (la autora, 2026-12-09): tumbado dejaba media
//   pantalla vacia y se leia como cuatro cajas sueltas en vez de un orden.
// ⚠ Sin dibujos ni emojis: son causas de muerte, y adornarlas para un chico de
//   11 anos queda macabro o frivolo. Aqui lo que importa son las cifras.
const J9_L7T2_CAUSAS = [
  { id: "corazon",  rotulo: "Enfermedades del corazón",      a2021: 13129, a2022: 13508 },
  { id: "diabetes", rotulo: "Diabetes Mellitus",             a2021: 5564,  a2022: 5051 },
  { id: "cerebro",  rotulo: "Enfermedades cerebrovasculares", a2021: 5099, a2022: 4970 },
  { id: "hiper",    rotulo: "Enfermedades hipertensivas",    a2021: 4082,  a2022: 4093 },
  { id: "gripe",    rotulo: "Influenza y neumonía",          a2021: 4353,  a2022: 3893 },
  { id: "transito", rotulo: "Accidentes de tránsito",        a2021: 3279,  a2022: 3593 },
  { id: "urinario", rotulo: "Enfermedades del sistema urinario", a2021: 2688, a2022: 2877 },
  { id: "covid",    rotulo: "COVID-19",                      a2021: 16610, a2022: 2835 },
  { id: "higado",   rotulo: "Cirrosis y otras enfermedades del hígado", a2021: 2481, a2022: 2719 },
];
const J9_L7T2_PUESTOS = ["1.ª", "2.ª", "3.ª", "4.ª"];
const J9_L7T2_ANCHO_FICHA = 185;

// El fantasma del arrastre va en position:fixed sobre el body: el lienzo esta
// escalado con transform y, dentro, se despegaria del dedo.
function J9T2Fantasma({ x, y, children }) {
  return (
    <PortalToBody>
      <div style={{ position: "fixed", left: x, top: y, width: J9_L7T2_ANCHO_FICHA, transform: "translate(-50%, -50%)", zIndex: 1200, pointerEvents: "none", opacity: 0.95, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.55))" }}>{children}</div>
    </PortalToBody>
  );
}

// ⚠ FUERA del componente de la ronda: dentro, se remonta en cada pointermove.
function J9T2Ficha({ causa, ancho, enMano, apagada, colocada, onTomar }) {
  const fondo = enMano ? "rgba(242,194,96,0.28)" : (colocada ? "rgba(140,96,240,0.52)" : "rgba(255,255,255,0.09)");
  const linea = enMano ? "2px solid #fce9a8" : (colocada ? "2px solid #cdb8ff" : "1.5px solid rgba(242,194,96,0.45)");
  // Si falta el .jpg, la ficha se queda solo con su texto y no se rompe nada.
  const [sinIcono, setSinIcono] = useStateG(false);
  return (
    <div data-qa={`ficha-${causa.id}`} onPointerDown={onTomar}
      style={{ width: ancho, height: 56, boxSizing: "border-box", borderRadius: 9, padding: "4px 6px", display: "flex", flexDirection: "row", alignItems: "center", gap: 6, cursor: apagada ? "default" : "grab", touchAction: "none",
        background: fondo, border: linea,
        opacity: apagada ? 0.3 : 1 }}>
      {!sinIcono && (
        <img src={`assets/causa-${causa.id}.jpg`} alt="" draggable={false} onError={() => setSinIcono(true)}
          style={{ width: 40, height: 40, flex: "0 0 40px", borderRadius: 7, objectFit: "cover", background: "#fff", pointerEvents: "none" }} />
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.1, color: "#fff" }}>{causa.rotulo}</div>
        <div style={{ display: "flex", gap: 6, marginTop: 3, alignItems: "baseline", flexWrap: "wrap" }}>
          <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 8, whiteSpace: "nowrap", color: "rgba(255,255,255,0.58)" }}>2021 · {j9Num(causa.a2021)}</span>
          <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 10, fontWeight: 700, whiteSpace: "nowrap", color: "#fce9a8" }}>2022 · {j9Num(causa.a2022)}</span>
        </div>
      </div>
    </div>
  );
}

function L7T2R3Puestos({ onSolve, verifyRef, onClear, listo }) {
  const [causas] = useStateG(() => {
    const idx = j9PickIdx(J9_L7T2_CAUSAS, 4, "j9-l7t2-r3");
    // ⚠ Tope 6, MEDIDO y no supuesto: con el banco en 9 y cuatro por ronda da
    //   11,8 combinaciones distintas por cada 12 partidas. El que hay que
    //   esquivar es el 4 (= K), que se hunde a 9,5: la trampa de "cap = K".
    j9Commit("j9-l7t2-r3", idx, 6);
    return j9Shuffle(idx.map((i) => J9_L7T2_CAUSAS[i]));
  });
  const bueno = causas.slice().sort((a, b) => b.a2022 - a.a2022).map((c) => c.id);
  const [puestos, setPuestos] = useStateG([null, null, null, null]);
  const [mano, setMano] = useStateG(null);
  // De DONDE salio lo que va en la mano: un puesto (0-3) o la bandeja (null).
  // Hace falta para INTERCAMBIAR cuando se suelta encima de un puesto ocupado.
  const manoDe = useRefG(null);
  const [verificado, setVerificado] = useStateG(false);
  const [raton, setRaton] = useStateG(null);
  const arrastrando = useRefG(false);
  const huecosRef = useRefG([]);

  const puestas = puestos.filter((x) => x).length;
  useEffectG(() => {
    if (verificado) return;
    listo(puestas < 4 ? "faltan" : null);
    onClear(puestas > 0
      ? { puede: true, fn: () => setPuestos((p) => { const q = p.slice(); for (let i = q.length - 1; i >= 0; i--) if (q[i]) { q[i] = null; break; } return q; }) }
      : { puede: false, fn: () => {} });
  }, [puestas, verificado]);

  function soltarEn(i) {
    if (!mano) return;
    const desde = manoDe.current;
    setPuestos((p) => {
      const q = p.map((x) => (x === mano ? null : x));
      const ocupaba = p[i];
      q[i] = mano;
      // Si el puesto estaba ocupado y la ficha venia de OTRO puesto, se
      // intercambian. Si venia de la bandeja, la desalojada vuelve a la bandeja.
      if (ocupaba && ocupaba !== mano && desde !== null && desde !== i) q[desde] = ocupaba;
      return q;
    });
    setMano(null); manoDe.current = null;
  }
  function tomar(e, id) {
    if (verificado) return;
    e.preventDefault();
    manoDe.current = null;
    setMano(id); arrastrando.current = true;
    setRaton({ x: e.clientX, y: e.clientY });
  }
  function tomarDePuesto(e, id, i) {
    if (verificado) return;
    e.preventDefault(); e.stopPropagation();
    manoDe.current = i;
    setPuestos((p) => { const q = p.slice(); q[i] = null; return q; });
    setMano(id); arrastrando.current = true;
    setRaton({ x: e.clientX, y: e.clientY });
  }
  useEffectG(() => {
    function mover(e) { if (arrastrando.current) setRaton({ x: e.clientX, y: e.clientY }); }
    function soltar(e) {
      if (!arrastrando.current) return;
      arrastrando.current = false; setRaton(null);
      const i = huecosRef.current.findIndex((h) => {
        if (!h) return false;
        const r = h.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
      // Si no cayo en un puesto, la ficha se queda EN LA MANO para poder tocarlo
      // despues: asi funciona igual arrastrando que a toques.
      if (i >= 0) soltarEn(i);
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); window.removeEventListener("pointercancel", soltar); };
  }, [mano, verificado]);

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true); listo(null); onClear(null);
    const buenas = puestos.filter((id, i) => id === bueno[i]).length;
    onSolve(buenas === 4, {
      a: "Principales causas de defunción en 2022", emoji: "📋",
      userAnswer: puestos.map((id, i) => `${J9_L7T2_PUESTOS[i]} ${id ? J9_L7T2_CAUSAS.find((c) => c.id === id).rotulo : "vacío"}`).join(" · "),
      correctAnswer: bueno.map((id, i) => `${J9_L7T2_PUESTOS[i]} ${J9_L7T2_CAUSAS.find((c) => c.id === id).rotulo}`).join(" · "),
    }, buenas);
  };

  const deId = (id) => causas.find((c) => c.id === id);
  const enMano = mano ? deId(mano) : null;
  const sueltas = causas.filter((c) => puestos.indexOf(c.id) < 0);

  return (
    <div style={J9_L7T2_CAJA}>
      <div style={J9_L7T2_ENUN}>
        Ordena las cuatro causas, de la que causó más muertes en 2022 a la que menos.
      </div>

      <div style={{ display: "flex", gap: 8, alignItems: "stretch" }}>
        {/* El ranking, de arriba abajo. */}
        <div style={{ width: 249 }}>
          {J9_L7T2_PUESTOS.map((rot, i) => {
            const id = puestos[i], c = id ? deId(id) : null;
            const ok = verificado && id === bueno[i];
            return (
              <div key={i} style={{ marginBottom: i === 3 ? 0 : 7 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <div style={{ width: 30, textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fce9a8" }}>{rot}</div>
                  <div ref={(el) => { huecosRef.current[i] = el; }} data-qa={`hueco-${i}`} onPointerUp={() => soltarEn(i)}
                    onClick={() => { if (!mano && id && !verificado) { manoDe.current = i; setPuestos((p) => { const q = p.slice(); q[i] = null; return q; }); setMano(id); } }}
                    style={{ flex: 1, height: 80, borderRadius: 10, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, padding: 3,
                      border: verificado ? `2.5px solid ${ok ? "#2ecc8f" : "#ff6b6b"}` : (mano ? "2.5px dashed #4fd8ff" : "2px dashed rgba(242,194,96,0.5)"),
                      background: verificado ? (ok ? "rgba(46,204,143,0.16)" : "rgba(255,107,107,0.14)") : (mano ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.25)") }}>
                    {c ? <J9T2Ficha causa={c} ancho={183} enMano={false} apagada={false} colocada onTomar={(e) => tomarDePuesto(e, id, i)} /> : <span style={{ fontSize: 20, color: "rgba(255,255,255,0.25)" }}>+</span>}
                    {verificado && !ok && (
                      <div data-qa={`buena-${i}`} style={{ padding: "1px 7px", borderRadius: 6, background: "#1f9d57", border: "1.5px solid #7df0b4", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, lineHeight: 1.1, color: "#eafff4" }}>
                        Va {J9_L7T2_CAUSAS.find((x) => x.id === bueno[i]).rotulo}
                      </div>
                    )}
                  </div>
                  {verificado && (
                    <div data-qa={ok ? `marca-${i}` : `fallo-${i}`} style={{ width: 18, textAlign: "center", fontSize: 15, fontWeight: 900, color: ok ? "#2ecc8f" : "#ff6b6b" }}>{ok ? "✓" : "✗"}</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Las que quedan por colocar. */}
        <div style={{ width: 195, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "6px 3px", display: "flex", flexDirection: "column" }}>
          <div className="ed-label" style={{ fontSize: 9.5, color: "rgba(255,255,255,0.75)", marginBottom: 5, textAlign: "center" }}>Por colocar</div>
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: sueltas.length === 0 ? "center" : "space-around", alignItems: "center", paddingBottom: 2 }}>
          {sueltas.map((c) => (
            <div key={c.id} style={{ display: "flex", justifyContent: "center" }}>
              <J9T2Ficha causa={c} ancho={J9_L7T2_ANCHO_FICHA} enMano={mano === c.id} apagada={verificado} onTomar={(e) => tomar(e, c.id)} />
            </div>
          ))}
          {sueltas.length === 0 && !verificado && (
            <div data-qa="aviso" style={{ padding: "5px 6px", borderRadius: 7, background: "rgba(242,194,96,0.16)", border: "1px solid rgba(242,194,96,0.45)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10, color: "#f2c260", textAlign: "center" }}>Ya puedes verificar</div>
          )}
          </div>
        </div>
      </div>

      {raton && enMano && (
        <J9T2Fantasma x={raton.x} y={raton.y}><J9T2Ficha causa={enMano} ancho={J9_L7T2_ANCHO_FICHA} enMano apagada={false} onTomar={() => {}} /></J9T2Fantasma>
      )}
    </div>
  );
}

// ── Las tres rondas del Libro 7 · Tema 2 ─────────────────────────────────────
// 4 + 6 + 4 = 14 crudas; el motor las escala y una partida perfecta da 10 ⭐.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
const L7T2_ROUNDS = [
  { C: L7T2R1Torre, max: 4, verify: true, lento: true,
    bubble: ["Toca la punta de una barra", "y deslízala arriba o abajo."].join(String.fromCharCode(10)) },
  { C: L7T2R2Mapa, max: 2, verify: true, lento: true,
    bubble: ["Toca una provincia", "y luego su franja."].join(String.fromCharCode(10)) },
  { C: L7T2R3Puestos, max: 4, verify: true, lento: true,
    bubble: ["Arrastra cada ficha a su puesto.", "También vale tocarla", "y tocar el puesto."].join(String.fromCharCode(10)) },
];
