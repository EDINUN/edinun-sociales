// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 4 · TEMA 3 — "El bienestar general: trabajo de las autoridades" — 8 años
// D.C.D. CS.2.2.12 y CS.2.3.11 · libro pp. 62-65 · cuaderno pp. 57-60
//
// Las tres mecanicas las aprobo la autora una por una viendo bocetos ASCII
// (2026-12-09). Las tres manos son distintas entre si, como manda la regla del
// juego: ARRASTRAR una obra · ABRIR y ELEGIR tocando · GIRAR una rueda.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — las siete funciones del prefecto, p. 65. Lo que se reescribe es el
//        ROTULO (para que lo lea un nino de 8), no el dato.
//   R2 — los problemas socioeconomicos con su definicion, pp. 63-64. La
//        MORTALIDAD queda FUERA del banco: la autora y yo lo hablamos el
//        2026-12-09 y puesta como "ventanita del pueblo" para 8 anos chirria.
//        Si alguna vez se quiere dentro, se anade a J9_L4T3_PROBLEMAS y ya.
//   R3 — el art. 252 (p. 64) y el art. 263 (p. 65).
//        ⚠ El VICE PREFECTO esta en la rueda pero NUNCA es la respuesta: el
//        libro solo dice que acompaña al Consejo Provincial, no le da
//        ninguna funcion propia. Inventarle una ("reemplaza al prefecto")
//        seria conocimiento mio, no de estas cuatro paginas.
//
// ⚠ El "pueblo" de la R1 es un dibujo esquematico, NO un mapa: no pretende
//   ubicar nada en el territorio, asi que no le aplica la regla de Natural Earth.
// ─────────────────────────────────────────────────────────────────────────────

// El cuadro celeste del enunciado, igual en las tres rondas.
const J9_L4T3_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// El lienzo se dibuja con transform:scale(), asi que el fantasma del arrastre va
// en position:fixed sobre el body; si no, se desplaza respecto del dedo.
function J9T3Fantasma({ x, y, ancho, children }) {
  return (
    <PortalToBody>
      <div style={{ position: "fixed", left: x, top: y, width: ancho, transform: "translate(-50%, -50%)", zIndex: 1200, pointerEvents: "none", opacity: 0.95, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.55))" }}>
        {children}
      </div>
    </PortalToBody>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — ARREGLAR EL PUEBLO · se ARRASTRA la obra al sitio que la pide
// ═════════════════════════════════════════════════════════════════════════════
// Las seis obras salen de las vinetas de la p. 65. Queda fuera "supervisar los
// servicios publicos y enfrentar emergencias", que no es una obra que se pueda
// soltar en un sitio; esa se usa en la R3.
const J9_L4T3_OBRAS = [
  { id: "via",   obra: "Vía",          oe: "🛣️", lugar: "El camino al campo",  le: "🚜", falta: "está lleno de huecos" },
  { id: "luz",   obra: "Luz",          oe: "💡", lugar: "La escuela",          le: "🏫", falta: "se queda a oscuras" },
  { id: "agua",  obra: "Agua potable", oe: "🚰", lugar: "El barrio nuevo",     le: "🏘️", falta: "no tiene agua en los grifos" },
  { id: "aguas", obra: "Alcantarilla", oe: "🕳️", lugar: "La calle del mercado", le: "🧺", falta: "tiene las aguas sucias por fuera" },
  { id: "tel",   obra: "Teléfono",     oe: "📞", lugar: "El centro de salud",  le: "🏥", falta: "no tiene señal para llamar" },
  { id: "verde", obra: "Área verde",   oe: "🌳", lugar: "El barrio de abajo",  le: "🏠", falta: "no tiene dónde jugar" },
];

const J9_L4T3_R1_KEY = "j9-l4t3-r1";
// ⚠ Cap 1, no 2: con banco 6 y reparto de 4, un cap de 2 deja EXACTAMENTE 4
//   libres y el juego serviria siempre el mismo grupo.
function j9L4T3R1Build() {
  const idx = j9PickIdx(J9_L4T3_OBRAS, 4, J9_L4T3_R1_KEY);
  j9Commit(J9_L4T3_R1_KEY, idx, 1);
  const sitios = idx.map((i) => J9_L4T3_OBRAS[i]);
  return { sitios: sitios, bandeja: j9Shuffle(sitios.map((s) => s.id)) };
}

function L4T3R1Pueblo({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L4T3R1Build);
  const [puesto, setPuesto] = useStateG({});      // lugarId -> obraId
  const [arrastra, setArrastra] = useStateG(null); // {id, x, y}
  const [sobre, setSobre] = useStateG(null);       // lugarId bajo el dedo
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});
  const sobreRef = useRefG(null);

  const LUGAR_W = 214, LUGAR_H = 118, CHIP_W = 104, CHIP_H = 62;
  const libres = datos.bandeja.filter((id) => Object.keys(puesto).every((l) => puesto[l] !== id));
  const completo = Object.keys(puesto).length === datos.sitios.length;

  useEffectG(() => { listo(verificado || completo ? null : "faltan obras"); }, [completo, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puesto).length > 0, fn: () => setPuesto({}) });
  }, [puesto, verificado]);

  function hueco(clientX, clientY) {
    let hit = null;
    datos.sitios.forEach((s) => {
      const el = huecoRef.current[s.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) hit = s.id;
    });
    return hit;
  }

  // ⚠ desde = el sitio del que sale la ficha (null si viene de la bandeja).
  // Sin eso no se puede distinguir un TOQUE para devolverla de un ARRASTRE a otro
  // cuadro, que es lo que pidio la autora el 2026-12-09: "si ya coloco una opcion
  // me debe dejar mover luego a otro cuadro".
  function bajar(e, id, desde) {
    if (verificado) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastra({ id: id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, desde: desde || null });
  }
  function mover(e) {
    if (!arrastra) return;
    setArrastra(Object.assign({}, arrastra, { x: e.clientX, y: e.clientY }));
    const h = hueco(e.clientX, e.clientY);
    sobreRef.current = h; setSobre(h);
  }
  function soltar(e) {
    if (!arrastra) return;
    const destino = hueco(e.clientX, e.clientY);
    const id = arrastra.id;
    setArrastra(null); setSobre(null); sobreRef.current = null;
    const movido = Math.abs(e.clientX - arrastra.x0) > 6 || Math.abs(e.clientY - arrastra.y0) > 6;
    // Un toque sin mover sobre una ficha ya puesta la devuelve a la bandeja.
    if (!movido && arrastra.desde) { quitar(arrastra.desde); return; }
    // Soltarla fuera de todo cuadro tambien la devuelve.
    if (!destino) { if (arrastra.desde) quitar(arrastra.desde); return; }
    if (destino === arrastra.desde) return;
    const el = huecoRef.current[destino];
    setPuesto((p) => {
      const q = Object.assign({}, p);
      const ocupante = q[destino];
      Object.keys(q).forEach((k) => { if (q[k] === id) delete q[k]; });
      q[destino] = id;
      // Destino ocupado: la que estaba se va al cuadro que deja libre esta.
      if (ocupante && ocupante !== id && arrastra.desde) q[arrastra.desde] = ocupante;
      return q;
    });
    // ⚠ La pieza ATERRIZA: viaja desde donde se solto hasta su casilla. Con una
    //   transicion CSS no arranca, porque el nodo lo acaba de montar React.
    if (el) {
      const r = el.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      requestAnimationFrame(() => {
        const hijo = el.firstChild;
        if (hijo && hijo.animate) hijo.animate(
          [{ transform: "translate(" + dx + "px," + dy + "px) scale(1.06)" }, { transform: "translate(0,0) scale(1)" }],
          { duration: 230, easing: "cubic-bezier(.2,.8,.3,1)" }
        );
      });
    }
  }
  function quitar(lugarId) {
    if (verificado) return;
    setPuesto((p) => { const q = Object.assign({}, p); delete q[lugarId]; return q; });
  }

  verifyRef.current = function () {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.sitios.filter((s) => puesto[s.id] === s.id).length;
    const nombre = (oid) => { const o = J9_L4T3_OBRAS.filter((x) => x.id === oid)[0]; return o ? o.obra : "—"; };
    onSolve(aciertos === datos.sitios.length, {
      emoji: "🏘️",
      a: "Arreglar el pueblo",
      userAnswer: datos.sitios.map((s) => s.lugar + " → " + (puesto[s.id] ? nombre(puesto[s.id]) : "—")).join(", "),
      correctAnswer: datos.sitios.map((s) => s.lugar + " → " + s.obra).join(", "),
    }, aciertos);
  };

  const chip = (o, mini) => (
    <div style={{ width: mini ? CHIP_W - 14 : CHIP_W, height: mini ? CHIP_H - 14 : CHIP_H, borderRadius: 11, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1, background: "linear-gradient(180deg, rgba(252,233,168,0.96), rgba(228,186,96,0.96))", border: "2px solid rgba(255,255,255,0.75)", boxShadow: "0 3px 8px rgba(0,0,0,0.3)", color: "#2a1c05", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: mini ? 10.5 : 11.5, textAlign: "center", lineHeight: 1.1 }}>
      <span style={{ fontSize: mini ? 17 : 21, lineHeight: 1 }}>{o.oe}</span>
      {o.obra}
    </div>
  );

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}
         onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <div data-qa="enunciado" style={J9_L4T3_ENUN}>¿Qué le falta a cada lugar del pueblo?</div>

      {/* EL PUEBLO */}
      <div data-qa="pueblo" style={{ position: "relative", width: 452, height: 252, borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,255,255,0.22)", background: "linear-gradient(180deg, #16244a 0%, #1d3358 55%, #1a3a2e 100%)" }}>
        <svg viewBox="0 0 452 252" width="452" height="252" style={{ position: "absolute", inset: 0 }} aria-hidden="true">
          <path d="M0 96 Q 70 62 140 92 T 290 86 T 452 100 L452 0 L0 0 Z" fill="rgba(255,255,255,0.045)" />
          <path d="M0 252 L0 196 Q 110 176 226 198 T 452 192 L452 252 Z" fill="rgba(93,214,146,0.10)" />
          <path d="M-10 150 Q 120 134 232 156 T 462 146" stroke="rgba(79,216,255,0.28)" strokeWidth="7" fill="none" strokeLinecap="round" />
        </svg>
        <div style={{ position: "absolute", inset: 6, display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: 10 }}>
          {datos.sitios.map((s) => {
            const dentro = puesto[s.id];
            const obra = dentro ? J9_L4T3_OBRAS.filter((x) => x.id === dentro)[0] : null;
            const bien = verificado && dentro === s.id;
            const mal = verificado && dentro && dentro !== s.id;
            const vacio = verificado && !dentro;
            const apuntado = sobre === s.id && !verificado && !!arrastra && arrastra.desde !== s.id;
            const saliendo = !!arrastra && arrastra.id === dentro;
            return (
              <div key={s.id} data-qa="lugar" data-lugar={s.id} data-obra={dentro || ""} style={{ position: "relative", width: LUGAR_W, height: LUGAR_H, boxSizing: "border-box", borderRadius: 12, padding: "5px 6px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "space-between", background: "rgba(8,14,32,0.62)", border: "1.5px solid rgba(255,255,255,0.18)" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 5, maxWidth: "100%" }}>
                  <span style={{ fontSize: 17, lineHeight: 1 }}>{s.le}</span>
                  <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#fff" }}>{s.lugar}</span>
                </div>
                {/* ⚠ Al verificar, esta misma linea pasa a ser la del RESULTADO. Antes la
                    correcta salia en una pastilla flotando arriba a la derecha y tapaba el
                    nombre del lugar — lo cazo la autora jugando (2026-12-09). La
                    descripcion ya cumplio su papel, asi que cede el sitio. */}
                {!verificado ? (
                  <div style={{ fontSize: 10.5, lineHeight: 1.15, color: "rgba(255,255,255,0.78)", textAlign: "center", padding: "0 2px" }}>{s.falta}</div>
                ) : bien ? (
                  <div data-qa="bien" style={{ fontSize: 11.5, lineHeight: 1.15, color: "#7df0b4", fontFamily: "var(--ed-font-display)", fontWeight: 800 }}>✓ bien</div>
                ) : (
                  <div data-qa="revelado" style={{ maxWidth: "100%", display: "flex", alignItems: "center", gap: 4, padding: "2px 9px", borderRadius: 999, background: "#1f9d57", border: "1.5px solid #7df0b4", color: "#032616", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, lineHeight: 1.2, boxShadow: "0 0 12px rgba(46,204,143,0.5)" }}>
                    <span style={{ fontSize: 12 }}>{s.oe}</span>{"va " + s.obra}
                  </div>
                )}
                <div ref={(el) => { huecoRef.current[s.id] = el; }}
                     onPointerDown={(e) => { if (dentro) bajar(e, dentro, s.id); }}
                     data-qa="hueco" data-apuntado={apuntado ? "1" : ""}
                     style={{ width: CHIP_W + 6, height: CHIP_H - 8, borderRadius: 11, display: "flex", alignItems: "center", justifyContent: "center", boxSizing: "border-box", touchAction: "none", opacity: saliendo ? 0.35 : 1, cursor: dentro && !verificado ? "grab" : "default", border: dentro ? "2px solid " + (bien ? "#2ecc8f" : mal ? "#ff6b6b" : "rgba(242,194,96,0.95)") : apuntado ? "2.5px dashed #4fd8ff" : "2px dashed rgba(255,255,255,0.3)", background: dentro ? (bien ? "rgba(46,204,143,0.22)" : mal ? "rgba(255,107,107,0.2)" : "rgba(242,194,96,0.14)") : apuntado ? "rgba(79,216,255,0.18)" : "rgba(255,255,255,0.05)" }}>
                  {obra ? chip(obra, true) : vacio ? <span style={{ fontSize: 10.5, color: "rgba(255,255,255,0.55)" }}>vacío</span> : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BANDEJA */}
      <div data-qa="bandeja" style={{ width: 452, minHeight: 78, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.2)", background: "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, padding: 7 }}>
        {libres.length === 0 ? (
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 12.5, color: "rgba(255,255,255,0.72)" }}>
            {verificado ? "Mira cómo quedó el pueblo." : "Ya colocaste todas las obras."}
          </div>
        ) : libres.map((id) => {
          const o = J9_L4T3_OBRAS.filter((x) => x.id === id)[0];
          const llevando = arrastra && arrastra.id === id;
          return (
            <div key={id} data-qa="obra" data-obra={id}
                 onPointerDown={(e) => bajar(e, id)}
                 style={{ touchAction: "none", cursor: verificado ? "default" : "grab", opacity: llevando ? 0.35 : 1 }}>
              {chip(o)}
            </div>
          );
        })}
      </div>

      {arrastra && <J9T3Fantasma x={arrastra.x} y={arrastra.y} ancho={CHIP_W}>{chip(J9_L4T3_OBRAS.filter((x) => x.id === arrastra.id)[0])}</J9T3Fantasma>}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — LAS VENTANAS DEL PUEBLO · se ABRE tocando y se ELIGE tocando
// ═════════════════════════════════════════════════════════════════════════════
// Los problemas y sus definiciones son los de las pp. 63-64. La definicion que
// se ensena esta reescrita para 8 anos, pero no dice nada que el libro no diga.
// ⚠ Falta a proposito la MORTALIDAD (ver cabecera de este archivo).
const J9_L4T3_PROBLEMAS = [
  { id: "pobreza",      nombre: "Pobreza",                 e: "🏚️", img: "assets/prob-pobreza.jpg",
    def: "A la familia no le alcanza para lo que necesita: comida, salud, escuela o una casa." },
  { id: "urbana",       nombre: "Concentración urbana",    e: "🏙️", img: "assets/prob-urbana.jpg",
    def: "Mucha gente del campo se va a la ciudad, y la ciudad no alcanza a darles luz, agua ni seguridad." },
  { id: "analfabetismo", nombre: "Analfabetismo",          e: "📖", img: "assets/prob-analfabetismo.jpg",
    def: "Hay personas que no saben leer ni escribir." },
  { id: "campo",        nombre: "Despoblamiento del campo", e: "🌾", img: "assets/prob-campo.jpg",
    def: "Tanta gente se va del campo a la ciudad que la zona rural se queda sin habitantes." },
  { id: "infantil",     nombre: "Trabajo infantil",        e: "🧒", img: "assets/prob-infantil.jpg",
    def: "Hay niños y niñas que trabajan, y eso les impide estudiar." },
];

const J9_L4T3_R2_KEY = "j9-l4t3-r2";
function j9L4T3R2Build() {
  const idx = j9PickIdx(J9_L4T3_PROBLEMAS, 1, J9_L4T3_R2_KEY);
  j9Commit(J9_L4T3_R2_KEY, idx, 4);              // banco 5, 1 por partida → cap banco−1
  const bueno = J9_L4T3_PROBLEMAS[idx[0]];
  const resto = j9Shuffle(J9_L4T3_PROBLEMAS.filter((p) => p.id !== bueno.id)).slice(0, 3);
  return { bueno: bueno, ventanas: j9Shuffle([bueno].concat(resto)) };
}

// A nivel de modulo, NO dentro de la ronda: un componente definido dentro de otro
// se vuelve a montar en cada render y la ventana perderia su estado al tocarla.
function J9T3Ventana({ p, abierta, elegida, estado, onTocar }) {
  const [hayImg, setHayImg] = useStateG(!!p.img);
  const borde = estado === "bien" ? "#2ecc8f" : estado === "mal" ? "#ff6b6b" : elegida ? "rgba(242,194,96,0.95)" : "rgba(255,255,255,0.22)";
  const fondo = estado === "bien" ? "rgba(46,204,143,0.2)" : estado === "mal" ? "rgba(255,107,107,0.18)" : elegida ? "rgba(242,194,96,0.14)" : "rgba(8,14,32,0.6)";
  return (
    <div data-qa="ventana" data-prob={p.id} data-abierta={abierta ? "1" : ""} data-elegida={elegida ? "1" : ""}
         onClick={onTocar}
         style={{ position: "relative", width: 214, height: 140, boxSizing: "border-box", borderRadius: 12, overflow: "hidden", cursor: "pointer", border: "2.5px solid " + borde, background: fondo, boxShadow: elegida || estado ? "0 0 14px rgba(0,0,0,0.4)" : "none" }}>
      {!abierta ? (
        <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", background: "linear-gradient(180deg, rgba(120,84,44,0.95), rgba(78,52,26,0.95))" }}>
          <div style={{ position: "absolute", inset: 0, display: "flex" }}>
            <div style={{ flex: 1, borderRight: "2px solid rgba(0,0,0,0.35)", background: "repeating-linear-gradient(180deg, rgba(255,255,255,0.06) 0 9px, rgba(0,0,0,0.05) 9px 18px)" }} />
            <div style={{ flex: 1, background: "repeating-linear-gradient(180deg, rgba(255,255,255,0.06) 0 9px, rgba(0,0,0,0.05) 9px 18px)" }} />
          </div>
          <div style={{ position: "relative", width: 13, height: 13, borderRadius: "50%", background: "#fce9a8", boxShadow: "0 0 8px rgba(252,233,168,0.7)" }} />
        </div>
      ) : (
        // ⚠ El dibujo LLENA la ventana: a 86 px las ilustraciones de la autora
        //   perdian todo el detalle (la del campo se quedaba en un campo vacio).
        //   El nombre va en una banda encima, no debajo, para no robarle alto.
        <div style={{ position: "absolute", inset: 0 }}>
          {hayImg ? (
            <img src={p.img} alt="" onError={() => setHayImg(false)}
                 style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
          ) : (
            <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 52 }}>{p.e}</div>
          )}
          <div data-qa={estado === "bien" ? "revelado" : "nombre"} style={{ position: "absolute", left: 0, right: 0, bottom: 0, padding: "4px 6px", background: estado === "bien" ? "#1f9d57" : "rgba(0,0,0,0.66)", color: estado === "bien" ? "#032616" : "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, lineHeight: 1.15, textAlign: "center" }}>
            {estado === "bien" ? "✓ " : ""}{p.nombre}
          </div>
        </div>
      )}
      {estado === "mal" && <div style={{ position: "absolute", right: 5, top: 5, color: "#ff6b6b", fontWeight: 900, fontSize: 16 }}>✗</div>}
    </div>
  );
}

function L4T3R2Ventanas({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L4T3R2Build);
  const [abiertas, setAbiertas] = useStateG({});
  const [elegida, setElegida] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);

  useEffectG(() => { listo(verificado || elegida ? null : "falta elegir"); }, [elegida, verificado]);
  useEffectG(() => { onClear({ puede: !verificado && !!elegida, fn: () => setElegida(null) }); }, [elegida, verificado]);

  function tocar(id) {
    if (verificado) return;
    if (!abiertas[id]) { setAbiertas((a) => { const b = Object.assign({}, a); b[id] = true; return b; }); return; }
    setElegida((e) => (e === id ? null : id));
  }

  verifyRef.current = function () {
    if (verificado) return;
    setVerificado(true);
    setAbiertas(function () { const todas = {}; datos.ventanas.forEach((p) => { todas[p.id] = true; }); return todas; });
    const ok = elegida === datos.bueno.id;
    const nom = (id) => { const p = J9_L4T3_PROBLEMAS.filter((x) => x.id === id)[0]; return p ? p.nombre : "—"; };
    onSolve(ok, { emoji: "🪟", a: "¿En qué ventana está pasando esto?", userAnswer: elegida ? nom(elegida) : "—", correctAnswer: datos.bueno.nombre }, ok ? 3 : 0);
  };

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={J9_L4T3_ENUN}>¿En qué ventana está pasando esto?</div>

      <div data-qa="definicion" style={{ width: 452, minHeight: 56, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(252,233,168,0.45)", background: "rgba(0,0,0,0.34)", display: "flex", alignItems: "center", justifyContent: "center", padding: "7px 14px", textAlign: "center", fontSize: 13, lineHeight: 1.3, color: "#fce9a8" }}>
        {datos.bueno.def}
      </div>

      <div data-qa="ventanas" style={{ display: "grid", gridTemplateColumns: "214px 214px", gridTemplateRows: "140px 140px", gap: 10 }}>
        {datos.ventanas.map((p) => (
          <J9T3Ventana key={p.id} p={p} abierta={!!abiertas[p.id]} elegida={elegida === p.id}
            estado={!verificado ? null : p.id === datos.bueno.id ? "bien" : elegida === p.id ? "mal" : null}
            onTocar={() => tocar(p.id)} />
        ))}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA RUEDA DEL CONSEJO · se GIRA hasta dejar bajo la flecha a quien le toca
// ═════════════════════════════════════════════════════════════════════════════
// El acta de la izquierda esta SIEMPRE en pantalla: un nino de 8 no tiene por
// que saberse de memoria que hace un Consejo Provincial. La ronda se resuelve
// leyendo lo que se ve (regla 18 de la skill).
const J9_L4T3_AUTORIDADES = [
  { id: "consejo",  corto: "CONSEJO",      largo: "Consejo Provincial",            e: "🏛️",
    acta: "los ríos y el riego, los cultivos y los animales; y busca ayuda fuera del país" },
  { id: "prefecto", corto: "PREFECTA",     largo: "Prefecta o Prefecto",           e: "🎖️",
    acta: "manda en la provincia: planifica, construye y responde cuando algo va mal" },
  { id: "vice",     corto: "VICE",         largo: "Vice prefecta o Vice prefecto", e: "🤝",
    acta: "forma parte del Consejo Provincial" },
  { id: "concejal", corto: "CONCEJALAS",   largo: "Concejalas y Concejales",       e: "🗳️",
    acta: "hablan por su cantón" },
];

// ⚠ Ninguna tarea responde "vice": el libro no le da funcion propia. Esta en la
//   rueda como opcion real del art. 252, no como respuesta.
const J9_L4T3_TAREAS = [
  { t: "Ayudar cuando hay una emergencia o una catástrofe", r: "prefecto" },
  { t: "Planificar cómo va a crecer la provincia",          r: "prefecto" },
  { t: "Cuidar los ríos y el agua de la provincia",         r: "consejo" },
  { t: "Ayudar a quienes cultivan la tierra y crían animales", r: "consejo" },
  { t: "Pedir ayuda a otros países para la provincia",      r: "consejo" },
  { t: "Representar a su cantón en la provincia",           r: "concejal" },
];

const J9_L4T3_R3_KEY = "j9-l4t3-r3";
function j9L4T3R3Build() {
  const idx = j9PickIdx(J9_L4T3_TAREAS, 1, J9_L4T3_R3_KEY);
  j9Commit(J9_L4T3_R3_KEY, idx, 5);              // banco 6, 1 por partida → cap banco−1
  const tarea = J9_L4T3_TAREAS[idx[0]];
  // Arranca en una posicion que NO sea la correcta: acertar sin mover no se premia.
  const iBueno = J9_L4T3_AUTORIDADES.map((a) => a.id).indexOf(tarea.r);
  const giros = j9Shuffle([1, 2, 3])[0];
  return { tarea: tarea, rot0: -90 * ((iBueno + giros) % 4) };
}

function L4T3R3Rueda({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L4T3R3Build);
  const [rot, setRot] = useStateG(() => datos.rot0);
  const [movs, setMovs] = useStateG(0);
  const [verificado, setVerificado] = useStateG(false);
  const ruedaRef = useRefG(null);
  const giroRef = useRefG(null);
  const R = 88, D = 238;

  const bajo = J9_L4T3_AUTORIDADES[(((Math.round(-rot / 90) % 4) + 4) % 4)];
  const bueno = J9_L4T3_AUTORIDADES.filter((a) => a.id === datos.tarea.r)[0];

  useEffectG(() => { listo(verificado || movs > 0 ? null : "falta girar"); }, [movs, verificado]);
  useEffectG(() => { onClear({ puede: !verificado && movs > 0, fn: () => { setRot(datos.rot0); setMovs(0); } }); }, [movs, verificado]);

  function angulo(e) {
    const el = ruedaRef.current; if (!el) return 0;
    const r = el.getBoundingClientRect();
    return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI;
  }
  function bajar(e) {
    if (verificado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    giroRef.current = { a0: angulo(e), rot0: rot };
  }
  function mover(e) {
    if (!giroRef.current) return;
    let d = angulo(e) - giroRef.current.a0;
    while (d > 180) d -= 360;
    while (d < -180) d += 360;
    setRot(giroRef.current.rot0 + d);
  }
  function soltar() {
    if (!giroRef.current) return;
    giroRef.current = null;
    setRot((r) => Math.round(r / 90) * 90);
    setMovs((m) => m + 1);
  }
  function paso(signo) {
    if (verificado) return;
    setRot((r) => Math.round(r / 90) * 90 + 90 * signo);
    setMovs((m) => m + 1);
  }

  verifyRef.current = function () {
    if (verificado) return;
    setVerificado(true);
    const ok = bajo.id === datos.tarea.r;
    onSolve(ok, { emoji: "🎡", a: datos.tarea.t, userAnswer: bajo.largo, correctAnswer: bueno.largo }, ok ? 3 : 0);
  };

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 9 }}>
      <div data-qa="enunciado" style={J9_L4T3_ENUN}>¿Quién se encarga de esto en la provincia?</div>

      <div data-qa="tarea" style={{ width: 452, minHeight: 58, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(252,233,168,0.45)", background: "rgba(0,0,0,0.34)", display: "flex", alignItems: "center", justifyContent: "center", padding: "7px 14px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 13.5, lineHeight: 1.25, color: "#fce9a8" }}>
        {datos.tarea.t}
      </div>

      <div style={{ width: 452, display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        {/* EL ACTA — lo que hace cada uno, siempre visible */}
        <div data-qa="acta" style={{ width: 196, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.2)", background: "rgba(0,0,0,0.32)", padding: "7px 9px" }}>
          <div className="ed-label" style={{ fontSize: 10, color: "rgba(255,255,255,0.6)", marginBottom: 4 }}>El acta del Consejo</div>
          {J9_L4T3_AUTORIDADES.map((a) => (
            <div key={a.id} style={{ marginBottom: 8 }}>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, lineHeight: 1.2, color: "#fce9a8" }}>{a.e} {a.largo}</div>
              <div style={{ fontSize: 10, lineHeight: 1.22, color: "rgba(255,255,255,0.8)", paddingLeft: 2 }}>{a.acta}</div>
            </div>
          ))}
        </div>

        {/* LA RUEDA */}
        <div style={{ position: "relative", width: 250, height: 272, display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ fontSize: 17, lineHeight: 1, color: "#4fd8ff", textShadow: "0 0 10px rgba(79,216,255,0.8)" }}>▼</div>
          <div ref={ruedaRef} data-qa="rueda" data-bajo={bajo.id}
               onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
               style={{ position: "relative", width: D, height: D, borderRadius: "50%", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: verificado ? "default" : "grab", background: "radial-gradient(circle at 50% 42%, rgba(79,216,255,0.16), rgba(8,14,32,0.9) 70%)", border: "2.5px solid rgba(255,255,255,0.28)", transform: "rotate(" + rot + "deg)", transition: giroRef.current ? "none" : "transform 0.3s cubic-bezier(.2,.8,.3,1)" }}>
            <div style={{ position: "absolute", left: "50%", top: "50%", width: 24, height: 24, marginLeft: -12, marginTop: -12, borderRadius: "50%", background: "rgba(255,255,255,0.22)" }} />
            {J9_L4T3_AUTORIDADES.map((a, i) => {
              const esBajo = bajo.id === a.id;
              const marca = verificado && a.id === bueno.id ? "bien" : verificado && esBajo ? "mal" : esBajo ? "sel" : null;
              return (
                <div key={a.id} style={{ position: "absolute", left: "50%", top: "50%", width: 96, marginLeft: -48, marginTop: -28, transform: "rotate(" + (i * 90) + "deg) translateY(-" + R + "px) rotate(" + (-i * 90 - rot) + "deg)" }}>
                  <div data-qa="sector" data-aut={a.id} style={{ borderRadius: 10, padding: "4px 3px", textAlign: "center", border: "2px solid " + (marca === "bien" ? "#7df0b4" : marca === "mal" ? "#ff6b6b" : marca === "sel" ? "rgba(242,194,96,0.95)" : "rgba(255,255,255,0.2)"), background: marca === "bien" ? "#1f9d57" : marca === "mal" ? "rgba(255,107,107,0.22)" : marca === "sel" ? "rgba(242,194,96,0.18)" : "rgba(8,14,32,0.75)", color: marca === "bien" ? "#032616" : "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10, lineHeight: 1.1 }}>
                    <div style={{ fontSize: 17, lineHeight: 1.1 }}>{a.e}</div>
                    {a.corto}
                  </div>
                </div>
              );
            })}
          </div>
          {!verificado && (
            <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
              {[-1, 1].map((s) => (
                <button key={s} data-qa={s < 0 ? "gira-izq" : "gira-der"} onClick={() => paso(s)}
                  style={{ width: 42, height: 26, borderRadius: 8, border: "1.5px solid rgba(242,194,96,0.55)", background: "rgba(0,0,0,0.4)", color: "#fce9a8", fontSize: 14, fontWeight: 800, cursor: "pointer" }}>{s < 0 ? "↺" : "↻"}</button>
              ))}
            </div>
          )}
          {verificado && bajo.id !== bueno.id && (
            <div data-qa="revelado" style={{ marginTop: 5, padding: "4px 11px", borderRadius: 999, background: "#1f9d57", border: "1.5px solid #7df0b4", color: "#032616", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, textAlign: "center", boxShadow: "0 0 12px rgba(46,204,143,0.5)" }}>
              Es {bueno.largo}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Las tres rondas del Libro 4 · Tema 3 ─────────────────────────────────────
// 4 + 3 + 3 = 10 crudas → una partida perfecta da 10 ⭐ clavadas.
const L4T3_ROUNDS = [
  { C: L4T3R1Pueblo, max: 4, verify: true, lento: true,
    bubble: ["Arrastra cada obra", "al sitio que la pide."].join(String.fromCharCode(10)) },
  { C: L4T3R2Ventanas, max: 3, verify: true, lento: true,
    bubble: ["Abre las ventanas tocándolas.", "Elige la que responde."].join(String.fromCharCode(10)) },
  { C: L4T3R3Rueda, max: 3, verify: true, lento: true,
    bubble: ["Gira la rueda y deja bajo", "la flecha a quien le toca."].join(String.fromCharCode(10)) },
];
