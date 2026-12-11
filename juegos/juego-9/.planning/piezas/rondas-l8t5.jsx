// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 8 · TEMA 5 — "Ecuador: industria y economia" — 12 anos
// D.C.D. CS.4.2.11 · libro pp. 139-140 · cuaderno p. 94
//
// Las tres mecanicas las aprobo la autora una por una viendo bocetos ASCII
// (2026-12-11). Tres manos distintas, y ninguna repetida con el Tema 1 del
// MISMO libro (que se queda con taladrar, encuadrar-y-disparar y la linea del
// tiempo):
//   R1 TRAZAR EL CABLE · R2 SACAR DE LA MESA · R3 REORDENAR LA CADENA
//
// ⚠ POR ESO NO HAY CRONOLOGIA. El ejercicio 2 del cuaderno pide ordenar seis
//   hechos por fecha y es lo mas evidente de estas paginas, pero la linea del
//   tiempo ya es la R3 del Tema 1. El contenido historico entra igual, por la
//   puerta de la causalidad (R3), no de las fechas.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — la caracteristica esencial del sector secundario, p. 139 ("la
//        transformacion de materias primas en bienes de consumo"), con los
//        productos coloniales de la p. 139 (azucar, cerveza, telas, tabaco) y
//        los actuales de la p. 140 (muebles, papel y carton, cauchos,
//        alimentos procesados, plasticos, joyas, productos metalicos, bebidas
//        no alcoholicas).
//   R2 — las condiciones de la ISI: las divisas del auge del banano (p. 139),
//        los contactos de Galo Plaza con la CEPAL y la participacion activa
//        del Estado (p. 140, y respuesta del ejercicio 3 del cuaderno).
//   R3 — las seis relaciones causa-efecto que el texto afirma EXPRESAMENTE en
//        pp. 139-140.
//
// ⚠ LOS PRODUCTOS SON DEL LIBRO; LAS MATERIAS PRIMAS LAS PONE EL JUEGO. Estas
//   dos paginas nombran lo que se fabrica, pero casi nunca de que sale. "Cana
//   → azucar", "madera → muebles", "algodon → telas" es conocimiento general.
//   La autora lo autorizo expresamente el 2026-12-11. Si se discute un par, lo
//   que hay que defender es la materia prima, no el producto.
//
// ⚠ FUERA A PROPOSITO: las dos fotos de personas reales (Galo Plaza Lasso y
//   Guillermo Rodriguez Lara), el QR y los enlaces, los ejercicios 4 y 5 del
//   cuaderno (son un quiz), y el grafico de barras de la p. 140 — sus catorce
//   porcentajes se leen, pero las barras NO llevan rotulo, solo un icono, y
//   sin saber que mide cada una no se puede usar ni una cifra. La R2 empezo
//   siendo una balanza que pesaba dos productos y se cambio por esto.
// ─────────────────────────────────────────────────────────────────────────────

const J9_L8T5_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};
const J9_L8T5_CAJA = {
  position: "absolute", inset: 0, userSelect: "none", WebkitUserSelect: "none", display: "flex", flexDirection: "column",
  // ⚠ El enunciado va CENTRADO entre el bloque RONDA y el tablero (regla 34):
  //   mismo aire arriba (paddingTop) que abajo (gap). Estaba en 50/10, pegado
  //   al juego, y la autora lo cazo el 2026-12-11. Las dos cifras suman lo
  //   mismo que antes, asi que el tablero NO se mueve: solo baja el enunciado.
  alignItems: "center", justifyContent: "flex-start", paddingTop: 30,
  boxSizing: "border-box", gap: 30,
};

// Ambar = esto puse yo · celeste = aqui va a caer. Nada verde ni rojo antes de
// ¡VERIFICAR!, y todo lo colocado se puede quitar.
const J9_L8T5_AMBAR = "#f2c260";
const J9_L8T5_CELESTE = "#4fd8ff";
const J9_L8T5_VERDE = "#2ecc8f";
const J9_L8T5_ROJO = "#ff6b6b";

// ═════════════════════════════════════════════════════════════════════════════
// R1 — LA FABRICA · se TRAZA UNA TUBERIA de la materia prima a su maquina
// ═════════════════════════════════════════════════════════════════════════════
// `prima` la pone el juego (autorizado); `producto` y `pagina` son del libro.
const J9_L8T5_PARES = [
  { id: "cana",     prima: "Caña de azúcar",  producto: "Azúcar",                 pagina: 139 },
  { id: "cebada",   prima: "Cebada",          producto: "Cerveza",                pagina: 139 },
  { id: "algodon",  prima: "Algodón",         producto: "Telas",                  pagina: 139 },
  { id: "tabaco",   prima: "Hojas de tabaco", producto: "Tabaco",                 pagina: 139 },
  { id: "tablones", prima: "Tablones",        producto: "Muebles",                pagina: 140 },
  { id: "troncos",  prima: "Troncos",         producto: "Papel y cartón",         pagina: 140 },
  { id: "latex",    prima: "Látex",           producto: "Cauchos",                pagina: 140 },
  { id: "pescado",  prima: "Pescado",         producto: "Alimentos procesados",   pagina: 140 },
  { id: "petroleo", prima: "Petróleo",        producto: "Plásticos",              pagina: 140 },
  { id: "oro",      prima: "Oro",             producto: "Joyas",                  pagina: 140 },
  { id: "hierro",   prima: "Hierro",          producto: "Productos metálicos",    pagina: 140 },
  { id: "frutas",   prima: "Frutas",          producto: "Bebidas no alcohólicas", pagina: 140 },
];
const J9_L8T5_R1_KEY = "j9-l8t5-r1";
// Geometria del tablero de la R1, en pixeles logicos del lienzo 900x540.
const J9_L8T5_W = 452, J9_L8T5_FILA_H = 78, J9_L8T5_FILA_GAP = 12;
const J9_L8T5_COL_W = 150;
const J9_L8T5_H1 = 4 * J9_L8T5_FILA_H + 3 * J9_L8T5_FILA_GAP; // 348
const j9l8t5Y = (i) => i * (J9_L8T5_FILA_H + J9_L8T5_FILA_GAP) + J9_L8T5_FILA_H / 2;
const J9_L8T5_X_IZQ = J9_L8T5_COL_W;
const J9_L8T5_X_DER = J9_L8T5_W - J9_L8T5_COL_W;
// ⚠ Cada tuberia dobla por SU columna. Con las cuatro doblando por el centro
//   se montaban unas sobre otras y era imposible seguir cual iba a cual.
const j9l8t5Canal = (i) => J9_L8T5_X_IZQ + 18 + i * 34;
// ⚠ Cada cable lleva SU color y SU curvatura. Con los cuatro del mismo
//   ambar y en angulo recto se montaban unos sobre otros y no se sabia cual
//   iba a cual: lo cazo la autora jugando el 2026-12-11 ("se monta encima de
//   la otra... mejor los cables"). Ninguno de estos cuatro colores es el verde,
//   el rojo ni el celeste, que estan reservados al acierto, al fallo y al
//   destino.
const J9_L8T5_CABLES = ["#ffd166", "#b98bff", "#ff8fb0", "#d98b5f"];

// Baraja las maquinas de modo que NINGUNA caiga en la fila de su materia prima.
// ⚠ Barajando las dos columnas por separado salian filas alineadas y la tuberia
//   quedaba RECTA: el ejercicio se resolvia mirando la fila, sin pensar. Lo cazo
//   la autora jugando el 2026-12-11.
function j9l8t5Desalinear(primas) {
  for (let intento = 0; intento < 60; intento++) {
    const m = j9Shuffle(primas);
    if (m.every((x, i) => x.id !== primas[i].id)) return m;
  }
  // Red de seguridad: rotar una posicion tampoco deja ninguna en su fila.
  return primas.slice(1).concat(primas.slice(0, 1));
}

// ⚠ FUERA del componente de la ronda: dentro se remonta en cada pointermove.
function J9T5Prima({ par, enMano, apagada, unida, onTomar }) {
  // Si falta el .jpg, la ficha se queda solo con su texto y no se rompe nada.
  const [sinIcono, setSinIcono] = useStateG(false);
  const fondo = enMano ? "rgba(242,194,96,0.28)" : (unida ? "rgba(140,96,240,0.42)" : "rgba(255,255,255,0.09)");
  const linea = enMano ? `2px solid ${J9_L8T5_AMBAR}` : (unida ? "2px solid #cdb8ff" : "1.5px solid rgba(242,194,96,0.45)");
  return (
    <div data-qa={`prima-${par.id}`} onPointerDown={onTomar}
      style={{ width: J9_L8T5_COL_W, height: J9_L8T5_FILA_H, boxSizing: "border-box", borderRadius: 10,
        padding: "4px 7px", display: "flex", alignItems: "center", gap: 7,
        cursor: apagada ? "default" : "grab", touchAction: "none",
        background: fondo, border: linea, opacity: apagada ? 0.45 : 1 }}>
      {!sinIcono && (
        <img src={`assets/mp-${par.id}.jpg`} alt="" draggable={false} onError={() => setSinIcono(true)}
          style={{ width: 54, height: 54, flex: "0 0 54px", borderRadius: 8, objectFit: "cover", background: "#fff", pointerEvents: "none" }} />
      )}
      <div style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12.5, lineHeight: 1.15, color: "#fff" }}>{par.prima}</div>
    </div>
  );
}

function L8T5R1Fabrica({ onSolve, verifyRef, onClear, listo }) {
  const [elegidos] = useStateG(() => {
    // ⚠ Cap 7 y no 4: con banco de 12 y cuatro por ronda, un cap = K (=4)
    //   parte el banco en grupos fijos que alternan igual en cada recarga.
    const idx = j9PickIdx(J9_L8T5_PARES, 4, J9_L8T5_R1_KEY);
    j9Commit(J9_L8T5_R1_KEY, idx, 7);
    return idx.map((i) => J9_L8T5_PARES[i]);
  });
  // Las dos columnas van en ORDEN DISTINTO, y ademas desalineadas: ninguna
  // maquina cae en la fila de su materia prima, asi que no hay tuberia recta.
  const [primas] = useStateG(() => j9Shuffle(elegidos));
  const [maquinas] = useStateG(() => j9l8t5Desalinear(primas));
  // tuberias: { [idPrima]: idMaquina }
  const [tubos, setTubos] = useStateG({});
  const [mano, setMano] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const [punta, setPunta] = useStateG(null);   // punta de la tuberia en vuelo
  const [sobre, setSobre] = useStateG(null);   // maquina bajo el dedo
  const arrastrando = useRefG(false);
  const cajaRef = useRefG(null);
  const maqRef = useRefG([]);

  const hechas = Object.keys(tubos).length;
  useEffectG(() => {
    if (verificado) return;
    listo(hechas < 4 ? "faltan" : null);
    onClear(hechas > 0
      ? { puede: true, fn: () => setTubos((t) => { const q = Object.assign({}, t); const k = Object.keys(q); delete q[k[k.length - 1]]; return q; }) }
      : { puede: false, fn: () => {} });
  }, [hechas, verificado]);

  // client → coordenadas logicas de la caja (el lienzo va escalado).
  function aLocal(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = r.width / J9_L8T5_W;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  function unir(idPrima, idMaq) {
    setTubos((t) => {
      const q = {};
      // Una tuberia por materia prima Y una por maquina: lo anterior se suelta.
      Object.keys(t).forEach((k) => { if (k !== idPrima && t[k] !== idMaq) q[k] = t[k]; });
      q[idPrima] = idMaq;
      return q;
    });
    setMano(null);
  }
  function tomar(e, id) {
    if (verificado) return;
    e.preventDefault();
    // Tocar una materia prima ya unida le QUITA la tuberia (todo se puede quitar).
    if (tubos[id]) { setTubos((t) => { const q = Object.assign({}, t); delete q[id]; return q; }); setMano(null); return; }
    setMano(id); arrastrando.current = true;
    const p = aLocal(e); if (p) setPunta(p);
  }
  useEffectG(() => {
    function cual(e) {
      return maqRef.current.findIndex((h) => {
        if (!h) return false;
        const r = h.getBoundingClientRect();
        return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      });
    }
    function mover(e) {
      if (!arrastrando.current) return;
      const p = aLocal(e); if (p) setPunta(p);
      const i = cual(e);
      setSobre(i >= 0 ? maquinas[i].id : null);
    }
    function soltar(e) {
      if (!arrastrando.current) return;
      arrastrando.current = false; setPunta(null); setSobre(null);
      const i = cual(e);
      // Si no cayo en una maquina, la materia prima se queda EN LA MANO: asi
      // funciona igual arrastrando que a toques.
      if (i >= 0 && mano) unir(mano, maquinas[i].id);
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => { window.removeEventListener("pointermove", mover); window.removeEventListener("pointerup", soltar); window.removeEventListener("pointercancel", soltar); };
  }, [mano, verificado, maquinas]);

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true); listo(null); onClear(null);
    const buenas = primas.filter((p) => tubos[p.id] === p.id).length;
    onSolve(buenas === 4, {
      a: "Cada materia prima con la máquina que la transforma", emoji: "🏭",
      userAnswer: primas.map((p) => `${p.prima} → ${tubos[p.id] ? elegidos.find((x) => x.id === tubos[p.id]).producto : "sin tubería"}`).join(" · "),
      correctAnswer: primas.map((p) => `${p.prima} → ${p.producto}`).join(" · "),
    }, buenas);
  };

  const yPrima = {}, yMaq = {};
  primas.forEach((p, i) => { yPrima[p.id] = j9l8t5Y(i); });
  maquinas.forEach((m, i) => { yMaq[m.id] = j9l8t5Y(i); });
  // ⚠ Cada cable sale y entra a SU ALTURA dentro de la ficha (desvio por
  //   indice) y dobla por SU corredor. Sin el desvio, el tramo de ENTRADA de un
  //   cable caia justo sobre el tramo de SALIDA del cable de esa misma fila, y
  //   se veian montados aunque los corredores fuesen distintos.
  const desvio = (i) => (i - (primas.length - 1) / 2) * 18;
  const camino = (y1, y2, i) => {
    const d = desvio(i), c = j9l8t5Canal(i);
    return `M ${J9_L8T5_X_IZQ} ${y1 + d} L ${c} ${y1 + d} L ${c} ${y2 + d} L ${J9_L8T5_X_DER} ${y2 + d}`;
  };

  return (
    <div style={J9_L8T5_CAJA}>
      <div data-qa="enunciado" style={J9_L8T5_ENUN}>
        Cada máquina de la fábrica transforma una materia prima.
      </div>

      <div ref={cajaRef} style={{ position: "relative", width: J9_L8T5_W, height: J9_L8T5_H1 }}>
        {/* Las tuberias, por debajo de las fichas. */}
        <svg width={J9_L8T5_W} height={J9_L8T5_H1} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {Object.keys(tubos).map((idP) => {
            const idM = tubos[idP];
            const i = primas.findIndex((x) => x.id === idP);
            const ok = verificado && idP === idM;
            const color = verificado ? (ok ? J9_L8T5_VERDE : J9_L8T5_ROJO) : J9_L8T5_CABLES[i % J9_L8T5_CABLES.length];
            const d = camino(yPrima[idP], yMaq[idM], i);
            return (
              <g key={idP}>
                {/* Funda oscura: donde dos cables se cruzan, el de arriba se lee. */}
                <path d={d} fill="none" stroke="rgba(0,0,0,0.55)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
                <path data-qa={`tubo-${idP}`} d={d} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                <circle cx={J9_L8T5_X_IZQ} cy={yPrima[idP] + desvio(i)} r="5.5" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
                <circle cx={J9_L8T5_X_DER} cy={yMaq[idM] + desvio(i)} r="5.5" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
              </g>
            );
          })}
          {punta && mano && (
            <path data-qa="tubo-en-vuelo" d={`M ${J9_L8T5_X_IZQ} ${yPrima[mano] + desvio(primas.findIndex((x) => x.id === mano))} L ${Math.max(punta.x, J9_L8T5_X_IZQ)} ${yPrima[mano] + desvio(primas.findIndex((x) => x.id === mano))} L ${Math.max(punta.x, J9_L8T5_X_IZQ)} ${punta.y}`}
              fill="none" stroke={J9_L8T5_CELESTE} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="7 5" />
          )}
        </svg>

        {/* Columna izquierda: materias primas. */}
        {primas.map((p, i) => (
          <div key={p.id} style={{ position: "absolute", left: 0, top: i * (J9_L8T5_FILA_H + J9_L8T5_FILA_GAP) }}>
            <J9T5Prima par={p} enMano={mano === p.id} apagada={verificado} unida={!!tubos[p.id]} onTomar={(e) => tomar(e, p.id)} />
          </div>
        ))}

        {/* Columna derecha: las maquinas, con su producto. */}
        {maquinas.map((m, i) => {
          const idP = Object.keys(tubos).find((k) => tubos[k] === m.id);
          const ok = verificado && idP === m.id;
          const unida = !!idP;
          const borde = verificado ? (ok ? J9_L8T5_VERDE : J9_L8T5_ROJO) : (sobre === m.id ? J9_L8T5_CELESTE : (unida ? "#cdb8ff" : "rgba(242,194,96,0.5)"));
          const fondo = verificado ? (ok ? "rgba(46,204,143,0.16)" : "rgba(255,107,107,0.14)") : (sobre === m.id ? "rgba(79,216,255,0.16)" : (unida ? "rgba(140,96,240,0.42)" : "rgba(0,0,0,0.3)"));
          return (
            <div key={m.id} ref={(el) => { maqRef.current[i] = el; }} data-qa={`maquina-${m.id}`}
              onPointerUp={() => { if (mano) unir(mano, m.id); }}
              onClick={() => { if (mano) unir(mano, m.id); }}
              style={{ position: "absolute", right: 0, top: i * (J9_L8T5_FILA_H + J9_L8T5_FILA_GAP),
                width: J9_L8T5_COL_W, height: J9_L8T5_FILA_H, boxSizing: "border-box", borderRadius: 10,
                border: `2px ${verificado || sobre === m.id || unida ? "solid" : "dashed"} ${borde}`, background: fondo,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, padding: "3px 6px", textAlign: "center" }}>
              <span style={{ fontSize: 17, lineHeight: 1 }}>{verificado && ok ? "📦" : "⚙"}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12, lineHeight: 1.15, color: "#fff" }}>{m.producto}</span>
              {verificado && !ok && (
                <span data-qa={`buena-${m.id}`} style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, lineHeight: 1.1, color: "#eafff4", background: "#1f9d57", border: "1.5px solid #7df0b4", borderRadius: 6, padding: "1px 6px" }}>
                  Va {m.prima}
                </span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — APARTAR DE LA MESA · se EMPUJA FUERA lo que no puso en marcha la industria
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ Esta ronda se REHIZO el 2026-12-11. Antes era "tocar una pieza y luego su
//   hueco", que es la MISMA mano que la R3 de este tema y casi la misma que la
//   R3 del Tema 4 del mismo Libro 8. La autora lo cazo jugando: "la ronda 2 y 3
//   son de tocar... no se puede repetir las mecanicas entre los temas de un
//   mismo libro". El verbo ahora es DESCARTAR: se saca de la mesa lo que no
//   hizo falta, que obliga a pensar en las seis y no solo en tres.
// Los rotulos van en palabras del chico: sin jerga.
const J9_L8T5_PIEZAS = [
  { id: "divisas", texto: "Las divisas del banano", glifo: "\uD83D\uDCB5", arranca: true, pagina: 139 },
  { id: "estado",  texto: "El Estado dentro de la economía", glifo: "\uD83C\uDFDB\uFE0F", arranca: true, pagina: 140 },
  { id: "cepal",   texto: "La CEPAL y su modelo industrial", glifo: "\uD83D\uDCD0", arranca: true, pagina: 140 },
  { id: "guerras", texto: "Las guerras mundiales", glifo: "\u2694\uFE0F", arranca: false, pagina: 139 },
  { id: "crisis",  texto: "La Gran Depresión de 1929", glifo: "\uD83D\uDCC9", arranca: false, pagina: 139 },
  { id: "neolib",  texto: "Las políticas neoliberales", glifo: "\uD83D\uDCCA", arranca: false, pagina: 140 },
];
const J9_L8T5_SOBRAN = 3;   // cuantas hay que sacar de la mesa

function J9T5Baldosa({ pieza, lado, apagada }) {
  const [sinFoto, setSinFoto] = useStateG(false);
  const comun = { width: lado, height: lado, flex: `0 0 ${lado}px`, borderRadius: 8,
    opacity: apagada ? 0.5 : 1, pointerEvents: "none" };
  if (sinFoto) {
    return (
      <span aria-hidden="true" style={Object.assign({}, comun, { background: "rgba(255,255,255,0.1)",
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: Math.round(lado * 0.52) })}>{pieza.glifo}</span>
    );
  }
  return (
    <img src={`assets/pz-${pieza.id}.jpg`} alt="" draggable={false} onError={() => setSinFoto(true)}
      style={Object.assign({}, comun, { objectFit: "cover", background: "#fff" })} />
  );
}

function L8T5R2Mesa({ onSolve, verifyRef, onClear, listo }) {
  // El banco es fijo (tres que arrancan y tres que no, y no hay mas en el
  // libro): la variedad la da el ORDEN, que se baraja en cada partida.
  const [piezas] = useStateG(() => j9Shuffle(J9_L8T5_PIEZAS));
  const [fuera, setFuera] = useStateG([]);        // ids sacados, en orden
  const [verificado, setVerificado] = useStateG(false);
  const [sobre, setSobre] = useStateG(false);     // el dedo esta sobre la bandeja
  const mesaRef = useRefG(null);
  const bandejaRef = useRefG(null);
  const arrastre = useRefG(null);
  const sobreRef = useRefG(false);

  const n = fuera.length;
  useEffectG(() => {
    if (verificado) return;
    listo(n < J9_L8T5_SOBRAN ? "faltan" : null);
    onClear(n > 0
      ? { puede: true, fn: () => setFuera((f) => f.slice(0, f.length - 1)) }
      : { puede: false, fn: () => {} });
  }, [n, verificado]);

  // ⚠ El lienzo esta escalado con transform: los px del dedo hay que dividirlos
  //   por la escala para que la ficha siga al dedo y no vaya al doble.
  function escala() {
    const r = mesaRef.current && mesaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / 452 : 1;
  }
  function enBandeja(e) {
    const r = bandejaRef.current && bandejaRef.current.getBoundingClientRect();
    return !!r && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  }
  function bajar(e, id) {
    if (verificado || n >= J9_L8T5_SOBRAN) return;
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    arrastre.current = { id: id, el: el, x: e.clientX, y: e.clientY, movido: false };
  }
  function mover(e) {
    const a = arrastre.current;
    if (!a) return;
    const k = escala();
    const dx = (e.clientX - a.x) / k, dy = (e.clientY - a.y) / k;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) a.movido = true;
    a.el.style.transform = "translate(" + dx + "px, " + dy + "px)";
    a.el.style.zIndex = "5";
    const dentro = enBandeja(e);
    if (dentro !== sobreRef.current) { sobreRef.current = dentro; setSobre(dentro); }
  }
  function soltar(e) {
    const a = arrastre.current;
    if (!a) return;
    arrastre.current = null;
    sobreRef.current = false; setSobre(false);
    const limpiar = () => { a.el.style.transform = ""; a.el.style.zIndex = ""; };
    // Tocar sin mover tambien saca la ficha (respaldo tap). Arrastrar solo
    // cuenta si se suelta DENTRO de la bandeja.
    if (!(enBandeja(e) || !a.movido)) { limpiar(); return; }
    // ⚠ La ficha tiene que ATERRIZAR: viaja hasta la bandeja con animate(),
    //   porque una transicion CSS no arranca estando React a punto de re-render.
    const sacar = () => { limpiar(); setFuera((f) => f.concat([a.id])); };
    const rb = bandejaRef.current && bandejaRef.current.getBoundingClientRect();
    const rf = a.el.getBoundingClientRect();
    if (!rb || !rf.width) { sacar(); return; }
    const k = escala();
    const dx = ((rb.left + rb.width / 2) - (rf.left + rf.width / 2)) / k;
    const dy = ((rb.top + rb.height / 2) - (rf.top + rf.height / 2)) / k;
    try {
      const an = a.el.animate(
        [{ transform: a.el.style.transform || "translate(0px, 0px)", opacity: 1 },
         { transform: "translate(" + dx + "px, " + dy + "px) scale(0.7)", opacity: 0.25 }],
        { duration: 170, easing: "ease-out" });
      an.onfinish = sacar;
      an.oncancel = sacar;
    } catch (err) { sacar(); }
  }

  // ⚠ Al verificar la bandeja desaparece y soltaba 96 px: la mesa se quedaba
  //   arriba y debajo del ejercicio quedaba un hueco muerto. Lo cazo la autora
  //   jugando el 2026-12-11. Ahora las fichas CRECEN lo mismo que suelta la
  //   bandeja, asi que la ronda mide igual antes y despues de revisar.
  const altoFicha = verificado ? 98 : 60;
  const sacada = (id) => fuera.indexOf(id) >= 0;
  const dePieza = (id) => J9_L8T5_PIEZAS.find((x) => x.id === id);
  // Acierta por cada pieza SACADA que de verdad no hacia falta.
  const aciertos = fuera.filter((id) => !dePieza(id).arranca).length;

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true); listo(null); onClear(null);
    onSolve(aciertos === J9_L8T5_SOBRAN, {
      a: "Lo que hizo falta para fabricar aquí lo que se importaba", emoji: "🏭",
      userAnswer: "Sacó de la mesa: " + fuera.map((id) => dePieza(id).texto).join(" · "),
      correctAnswer: "Sobraban: " + J9_L8T5_PIEZAS.filter((x) => !x.arranca).map((x) => x.texto).join(" · "),
    }, aciertos);
  };

  return (
    <div style={J9_L8T5_CAJA}>
      <div data-qa="enunciado" style={J9_L8T5_ENUN}>
        Tres de estas seis cosas pusieron en marcha la industria del Ecuador. Las otras tres, no.
      </div>

      {/* La mesa. ⚠ Los seis sitios se dibujan SIEMPRE: la ficha sacada deja su
          hueco a la vista, para que la mesa no se descoloque ni se vacie. */}
      <div ref={mesaRef} data-qa="mesa" style={{ position: "relative", width: 452, boxSizing: "border-box", borderRadius: 12,
        border: "2px solid rgba(242,194,96,0.45)", background: "rgba(0,0,0,0.32)", padding: "7px 10px 9px" }}>
        <div className="ed-label" style={{ fontSize: 9.5, color: "rgba(255,255,255,0.72)", marginBottom: 6 }}>La mesa</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          {piezas.map((p) => {
            const esta = !sacada(p.id);
            // Al verificar solo HABLA lo que necesita explicacion:
            //  · sacada y sobraba  → verde ✓ (eso es lo que habia que hacer)
            //  · sacada y hacia falta → ambar (olvidarse no es equivocarse)
            //  · se quedo y sobraba → rojo ✗
            //  · se quedo y hacia falta → callado, sin premio
            let borde = esta ? "1.5px solid rgba(242,194,96,0.5)" : "2px dashed rgba(255,255,255,0.22)";
            let fondo = esta ? "rgba(255,255,255,0.09)" : "rgba(0,0,0,0.22)";
            let color = esta ? "#fff" : "rgba(255,255,255,0.45)";
            let marca = null, qa = esta ? "mesa-" + p.id : "sacada-" + p.id;
            if (verificado) {
              if (!esta && !p.arranca) { borde = "2px solid " + J9_L8T5_VERDE; fondo = "rgba(46,204,143,0.16)"; color = "#eafff4"; marca = { t: "✓", c: J9_L8T5_VERDE }; qa = "bien-" + p.id; }
              else if (!esta && p.arranca) { borde = "2px solid " + J9_L8T5_AMBAR; fondo = "rgba(242,194,96,0.16)"; color = "#fce9a8"; marca = { t: "hacía falta", c: J9_L8T5_AMBAR }; qa = "falto-" + p.id; }
              else if (esta && !p.arranca) { borde = "2px solid " + J9_L8T5_ROJO; fondo = "rgba(255,107,107,0.14)"; color = "#ffe3e3"; marca = { t: "✗", c: J9_L8T5_ROJO }; qa = "mal-" + p.id; }
              else { borde = "1.5px solid rgba(255,255,255,0.18)"; fondo = "rgba(0,0,0,0.22)"; color = "rgba(255,255,255,0.55)"; }
            }
            return (
              <div key={p.id} data-qa={qa}
                onPointerDown={esta && !verificado ? (e) => bajar(e, p.id) : undefined}
                onPointerMove={esta && !verificado ? mover : undefined}
                onPointerUp={esta && !verificado ? soltar : undefined}
                onPointerCancel={esta && !verificado ? soltar : undefined}
                style={{ position: "relative", width: 210, minHeight: altoFicha, boxSizing: "border-box", borderRadius: 9,
                  padding: "4px 8px", border: borde, background: fondo, touchAction: "none",
                  display: "flex", alignItems: "center", gap: 8,
                  justifyContent: esta || verificado ? "flex-start" : "center",
                  textAlign: "left",
                  cursor: esta && !verificado && n < J9_L8T5_SOBRAN ? "grab" : "default",
                  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.2, color: color }}>
                {esta || verificado ? (
                  <React.Fragment>
                    <J9T5Baldosa pieza={p} lado={verificado ? 54 : 40} apagada={!esta} />
                    <span style={{ flex: 1, minWidth: 0 }}>{p.texto}</span>
                  </React.Fragment>
                ) : (
                  // Sitio vacio: solo la baldosa apagada. El texto ya esta
                  // abajo, en la bandeja: repetirlo hacia un listado doble.
                  <J9T5Baldosa pieza={p} lado={40} apagada={true} />
                )}
                {marca && (
                  <span style={{ position: "absolute", right: 6, bottom: 3, fontSize: marca.t.length > 2 ? 8.5 : 13,
                    fontWeight: 900, color: marca.c }}>{marca.t}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* La bandeja de fuera. ⚠ El destino se ENCIENDE en celeste mientras el
          dedo esta encima: celeste nunca es acierto ni fallo. */}
      <div ref={bandejaRef} data-qa="bandeja" style={{ width: 452, minHeight: verificado ? 0 : 76, boxSizing: "border-box",
        borderRadius: 11, padding: verificado ? 0 : "5px 8px", overflow: "hidden",
        border: verificado ? "0" : ("2px dashed " + (sobre ? J9_L8T5_CELESTE : "rgba(255,255,255,0.22)")),
        background: sobre ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.18)",
        display: "flex", flexWrap: "wrap", gap: 6, justifyContent: "center", alignContent: "center" }}>
        {!verificado && (
          <div className="ed-label" style={{ flexBasis: "100%", textAlign: "center", fontSize: 9.5, color: "rgba(255,255,255,0.6)" }}>
            Fuera de la mesa
          </div>
        )}
        {!verificado && fuera.map((id) => (
          <div key={id} data-qa={"fuera-" + id} onClick={() => setFuera((f) => f.filter((x) => x !== id))}
            style={{ width: 142, minHeight: 44, boxSizing: "border-box", borderRadius: 9, padding: "3px 6px",
              display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", cursor: "pointer",
              background: "rgba(242,194,96,0.22)", border: "2px solid " + J9_L8T5_AMBAR,
              gap: 5, fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, lineHeight: 1.15, color: "#fff" }}>
            <J9T5Baldosa pieza={dePieza(id)} lado={30} apagada={false} />
            <span style={{ flex: 1, minWidth: 0 }}>{dePieza(id).texto}</span>
          </div>
        ))}
        {!verificado && n === J9_L8T5_SOBRAN && (
          <div data-qa="aviso" style={{ flexBasis: "100%", textAlign: "center", fontFamily: "var(--ed-font-display)",
            fontWeight: 700, fontSize: 11, color: J9_L8T5_AMBAR }}>Ya puedes verificar</div>
        )}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA CADENA · se REORDENA intercambiando una ficha con otra
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ Esta ronda se REHIZO el 2026-12-11. Antes era "tocar una mitad y su hueco",
//   la MISMA mano que la R2 de este tema. La autora lo cazo jugando: "no se
//   puede repetir las mecanicas entre los temas de un mismo libro". Eligio esta
//   (la cadena) sobre los rodillos. La mano es INTERCAMBIAR: se arrastra una
//   ficha sobre otra y se cambian de sitio.
// ⚠ Se ordena por CAUSA, no por fecha, y el orden se puede razonar leyendo las
//   fichas (regla 18): cada texto dice de donde sale lo siguiente. Que ademas
//   coincida con el orden del libro es inevitable —los hechos pasaron en ese
//   orden—, pero la mano no es la de la linea del tiempo del Tema 4.
const J9_L8T5_CADENA = [
  { id: "crisis",  texto: "Las guerras mundiales y la crisis de 1929 frenan la producción: hay que comprar fuera vehículos y radios", pagina: 139 },
  { id: "divisas", texto: "El auge del banano deja divisas acumuladas", pagina: 139 },
  { id: "isi",     texto: "Con esas divisas se empieza a fabricar aquí lo que antes se importaba", pagina: 139 },
  { id: "cepal",   texto: "Galo Plaza busca a la CEPAL y el Estado entra dentro de la economía", pagina: 140 },
  { id: "autos",   texto: "El país llega a ensamblar automóviles y a fabricar sus chasis", pagina: 140 },
  { id: "neolib",  texto: "En los ochenta las políticas neoliberales desplazan a la industria", pagina: 140 },
];
const J9_L8T5_R3_KEY = "j9-l8t5-r3";
const J9_L8T5_ESLABONES = 4;
const J9_L8T5_ALTO_R3 = 68;   // alto de un eslabon
const J9_L8T5_PASO_R3 = 92;   // de un eslabon al siguiente (68 + la flecha)

function L8T5R3Cadena({ onSolve, verifyRef, onClear, listo }) {
  // ⚠ Cap 5 y no 4: con banco de 6 y cuatro por ronda, un cap = K (=4) parte el
  //   banco en grupos fijos que se alternan igual en cada recarga.
  const [buena] = useStateG(() => {
    const idx = j9PickIdx(J9_L8T5_CADENA, J9_L8T5_ESLABONES, J9_L8T5_R3_KEY);
    j9Commit(J9_L8T5_R3_KEY, idx, 5);
    // El orden bueno es el de la cadena, no el del sorteo.
    return idx.slice().sort((a, b) => a - b).map((i) => J9_L8T5_CADENA[i]);
  });
  const [orden, setOrden] = useStateG(() => {
    // Nunca empezar con la cadena ya resuelta, ni con una sola pareja girada.
    const ids = buena.map((x) => x.id);
    for (let i = 0; i < 60; i++) {
      const m = j9Shuffle(ids);
      const bien = m.filter((x, k) => x === ids[k]).length;
      if (bien === 0) return m;
    }
    return ids.slice(1).concat(ids.slice(0, 1));
  });
  const [mano, setMano] = useStateG(null);
  const [hueco, setHueco] = useStateG(null);      // sitio donde va a entrar
  const [llevando, setLlevando] = useStateG(null);
  const [tocado, setTocado] = useStateG(false);   // ya movio algo
  const [verificado, setVerificado] = useStateG(false);
  const [inicial] = useStateG(() => orden.slice());
  const cajaRef = useRefG(null);
  const arrastre = useRefG(null);
  const sobreRef = useRefG(null);
  const flip = useRefG(null);

  React.useLayoutEffect(() => {
    const f = flip.current;
    if (!f) return;
    flip.current = null;
    const el = cajaRef.current && cajaRef.current.querySelector(`[data-qa="eslabon-${f.id}"]`);
    if (!el) return;
    const d = f.top - el.getBoundingClientRect().top;
    if (Math.abs(d) < 1) return;
    const k = escala() || 1;
    try {
      el.animate([{ transform: `translateY(${d / k}px)` }, { transform: "none" }],
        { duration: 160, easing: "ease-out" });
    } catch (err) {}
  }, [orden]);

  useEffectG(() => {
    if (verificado) return;
    // El aviso de "ya puedes verificar" no vale aqui: la cadena siempre esta
    // completa. Se puede verificar desde el principio.
    listo(null);
    onClear(tocado
      ? { puede: true, fn: () => { setOrden(inicial.slice()); setMano(null); setTocado(false); } }
      : { puede: false, fn: () => {} });
  }, [tocado, verificado]);

  const dePieza = (id) => J9_L8T5_CADENA.find((x) => x.id === id);
  const ideal = buena.map((x) => x.id);
  // Una estrella por cada UNION bien hecha: cuatro fichas, tres uniones.
  const uniones = [];
  for (let i = 0; i < orden.length - 1; i++) {
    uniones.push(ideal.indexOf(orden[i + 1]) === ideal.indexOf(orden[i]) + 1);
  }
  const aciertos = uniones.filter(Boolean).length;

  // ⚠ NO se intercambian: la ficha se METE EN MEDIO y las demas se apartan
  //   una arriba y otra abajo para hacerle sitio. Lo pidio la autora el
  //   2026-12-11: "si quiero mover una opcion las otras dos deberian moverse
  //   una hacia arriba y otra hacia abajo para que ahi entre".
  function meterEn(id, destino) {
    setOrden((o) => {
      const sin = o.filter((x) => x !== id);
      const i = Math.max(0, Math.min(sin.length, destino));
      return sin.slice(0, i).concat([id], sin.slice(i));
    });
    setMano(null); setTocado(true);
  }

  function escala() {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / J9_L8T5_W : 1;
  }
  // En que sitio de la fila caeria la ficha si se soltase ahora.
  function sitioBajoElDedo(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.height) return 0;
    const paso = r.height / orden.length;
    const i = Math.floor((e.clientY - r.top) / paso);
    return Math.max(0, Math.min(orden.length - 1, i));
  }
  function bajar(e, id) {
    if (verificado) return;
    const el = e.currentTarget;
    try { el.setPointerCapture(e.pointerId); } catch (err) {}
    arrastre.current = { id: id, el: el, x: e.clientX, y: e.clientY, movido: false };
  }
  function mover(e) {
    const a = arrastre.current;
    if (!a) return;
    const k = escala();
    const dx = (e.clientX - a.x) / k, dy = (e.clientY - a.y) / k;
    if (!a.movido && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) { a.movido = true; setLlevando(a.id); }
    a.el.style.transform = "translate(0px, " + dy + "px)";
    a.el.style.zIndex = "6";
    if (!a.movido) return;
    const d = sitioBajoElDedo(e);
    if (d !== sobreRef.current) { sobreRef.current = d; setHueco(d); }
  }
  function soltar(e) {
    const a = arrastre.current;
    if (!a) return;
    arrastre.current = null;
    const destino = sobreRef.current;
    sobreRef.current = null;
    const limpiar = () => { a.el.style.transform = ""; a.el.style.zIndex = ""; setHueco(null); setLlevando(null); };
    if (!a.movido) {
      // Respaldo a toques: la primera queda en la mano y la segunda dice DONDE
      // se mete. Tocar la que ya esta en la mano la suelta.
      limpiar();
      if (mano === a.id) setMano(null);
      else if (mano) meterEn(mano, orden.indexOf(a.id));
      else setMano(a.id);
      return;
    }
    if (destino === null) { limpiar(); return; }
    // ⚠ La ficha tiene que ATERRIZAR en el hueco que dejaron las otras.
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    const rf = a.el.getBoundingClientRect();
    // ⚠ Soltar daba un SALTO (lo cazo la autora el 2026-12-11): se animaba la
    //   ficha hasta el destino y LUEGO se reordenaba la fila, asi que entre las
    //   dos cosas la ficha aparecia un instante donde ya no estaba.
    //   Ahora va al reves (FLIP): se reordena YA —la fila queda definitiva— y
    //   despues se la hace volar desde donde la solto el dedo hasta su sitio,
    //   todo en el mismo repintado. Sin salto y sigue aterrizando.
    flip.current = { id: a.id, top: rf.top };
    limpiar();
    meterEn(a.id, destino);
  }

  verifyRef.current = () => {
    if (verificado) return;
    setVerificado(true); listo(null); onClear(null);
    onSolve(aciertos === orden.length - 1, {
      a: "Cómo una cosa llevó a la otra en la industria del Ecuador", emoji: "⛓️",
      userAnswer: orden.map((id, i) => `${i + 1}. ${dePieza(id).texto}`).join(" · "),
      correctAnswer: ideal.map((id, i) => `${i + 1}. ${dePieza(id).texto}`).join(" · "),
    }, aciertos);
  };

  return (
    <div style={J9_L8T5_CAJA}>
      <div data-qa="enunciado" style={J9_L8T5_ENUN}>
        Cada una de estas cosas llevó a la siguiente, pero están desordenadas.
      </div>

      <div ref={cajaRef} style={{ width: J9_L8T5_W, display: "flex", flexDirection: "column", alignItems: "stretch" }}>
        {orden.map((id, i) => {
          const p = dePieza(id);
          const enMano = mano === id;
          // Mientras una ficha viaja, las demas se corren arriba o abajo para
          // dejarle el sitio: asi se ve DONDE va a entrar antes de soltarla.
          let corrimiento = 0;
          if (llevando && llevando !== id && hueco !== null) {
            const sin = orden.filter((x) => x !== llevando);
            const k = sin.indexOf(id);
            corrimiento = ((k < hueco ? k : k + 1) - i) * J9_L8T5_PASO_R3;
          }
          const sitio = ideal.indexOf(id);
          const enSuSitio = verificado && sitio === i;
          // ⚠ Fichas SOLIDAS: con el blanco al 9 % "casi no se notaban"
          //   sobre el fondo del juego (la autora, 2026-12-11).
          let borde = "2px solid rgba(196,210,255,0.6)", fondo = "rgba(96,116,178,0.72)";
          if (!verificado && enMano) { borde = `2px solid ${J9_L8T5_AMBAR}`; fondo = "rgba(242,194,96,0.4)"; }
          if (!verificado && llevando === id) { borde = `2px solid ${J9_L8T5_CELESTE}`; fondo = "rgba(79,216,255,0.3)"; }
          if (verificado) {
            borde = enSuSitio ? `2px solid ${J9_L8T5_VERDE}` : `2px solid ${J9_L8T5_ROJO}`;
            fondo = enSuSitio ? "rgba(46,204,143,0.14)" : "rgba(255,107,107,0.12)";
          }
          return (
            <React.Fragment key={id}>
              <div data-qa={`eslabon-${id}`}
                onPointerDown={verificado ? undefined : (e) => bajar(e, id)}
                onPointerMove={verificado ? undefined : mover}
                onPointerUp={verificado ? undefined : soltar}
                onPointerCancel={verificado ? undefined : soltar}
                style={{ position: "relative", height: J9_L8T5_ALTO_R3, boxSizing: "border-box", borderRadius: 10,
                  padding: "4px 9px", border: borde, background: fondo, touchAction: "none",
                  transform: corrimiento ? `translateY(${corrimiento}px)` : undefined,
                  transition: llevando && llevando !== id ? "transform .14s ease-out" : undefined,
                  boxShadow: llevando === id ? "0 6px 16px rgba(0,0,0,0.45)" : "none",
                  display: "flex", alignItems: "center", gap: 9, cursor: verificado ? "default" : "grab" }}>
                <span style={{ width: 26, height: 26, flex: "0 0 26px", borderRadius: 13,
                  background: "rgba(0,0,0,0.35)", border: "1.5px solid rgba(255,255,255,0.3)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, color: "#fce9a8" }}>{i + 1}</span>
                <span style={{ flex: 1, minWidth: 0, fontFamily: "var(--ed-font-display)", fontWeight: 700,
                  fontSize: 11.5, lineHeight: 1.2, color: "#fff" }}>{p.texto}</span>
                {/* Al revelar, la correcta GRITA: la ficha fuera de sitio dice
                    en verde el numero que le tocaba. La que acerto no dice nada
                    mas que su borde: no hay que explicar lo que ya esta bien. */}
                {verificado && !enSuSitio && (
                  <span data-qa={`sitio-${id}`} style={{ flex: "0 0 auto", padding: "2px 7px", borderRadius: 9,
                    background: "#1f9d57", border: "1.5px solid #7df0b4", fontFamily: "var(--ed-font-display)",
                    fontWeight: 800, fontSize: 10.5, color: "#eafff4" }}>va {sitio + 1}ª</span>
                )}
              </div>
              {i < orden.length - 1 && (
                <div data-qa={`union-${i}`} style={{ height: 24, display: "flex", alignItems: "center",
                  justifyContent: "center", gap: 5,
                  color: verificado ? (uniones[i] ? J9_L8T5_VERDE : J9_L8T5_ROJO) : "rgba(255,255,255,0.4)" }}>
                  <span style={{ fontSize: 14, lineHeight: 1 }}>↓</span>
                  {verificado && <span style={{ fontSize: 13, fontWeight: 900 }}>{uniones[i] ? "✓" : "✗"}</span>}
                </div>
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}

const L8T5_ROUNDS = [
  { C: L8T5R1Fabrica, max: 4, verify: true, lento: true,
    bubble: ["Traza la tubería desde", "la materia prima", "hasta su máquina."].join(String.fromCharCode(10)) },
  { C: L8T5R2Mesa, max: 3, verify: true, lento: true,
    bubble: ["Arrastra fuera de la mesa", "lo que no hizo falta."].join(String.fromCharCode(10)) },
  { C: L8T5R3Cadena, max: 3, verify: true, lento: true,
    bubble: ["Arrastra una ficha", "sobre otra para", "cambiarlas de sitio."].join(String.fromCharCode(10)) },
];
