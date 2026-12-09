// game-screens.jsx — juego-9 (Estudios Sociales · multi-LIBRO).
// Juego MULTI-LIBRO: el Home tiene dos niveles (Libro → Tema) y `GameScreen` despacha
// por `app.currentCategory`, que es el id del tema. Cada tema trae su propio arreglo de
// rondas; el chrome EDINUN lo comparten todos vía `J9Game`.
//
// ESTRUCTURA FIJADA POR LA AUTORA (2026-12-09): Libro 4 → 1 tema · Libro 7 → 1 ·
// Libro 8 → 2 · Libro 9 → 3 · Libro 10 → 2. Nueve actividades en total.
// Son temas DISTINTOS de los del juego-11 y el juego-12, que ya ocupan otros temas
// de esos mismos libros. Antes de empezar un tema aquí, comprobar que no esté ya
// jugado allí.
//
// ⚠ REGLA QUE MANDA EN ESTE JUEGO, pedida por la autora: **los juegos del mismo libro
// deben ser diferentes.** Dentro de un libro no se repite una sola mano. Entre libros
// distintos sí se puede reutilizar un gesto con otro contenido.
//
// LIBRO 4 · TEMA 3 · "El bienestar general: trabajo de las autoridades" — 8 años —
// D.C.D. CS.2.2.12 / CS.2.3.11 — libro pp. 62-65, cuaderno pp. 57-60 — L4T3_ROUNDS:
//   R1 "Arreglar el pueblo"      — ARRASTRAR la obra al sitio que la pide
//   R2 "Las ventanas del pueblo" — ABRIR tocando y ELEGIR una
//   R3 "La rueda del Consejo"    — GIRAR la rueda hasta quien corresponde
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1a respuesta; incrementGamesCompleted() al fin. Invariantes EDINUN: fallar NO baja el
// progreso; al fallar se revela la correcta en el lenguaje de la mecánica; salir/reiniciar
// con modal. Enunciado = QUE, bocadillo = COMO. Anti-repeticion por ronda.
//
// ⚠ DATOS: todo sale del tema del libro y su cuaderno. No se inventan cifras ni datos:
// es material escolar. Ver `.planning/juego-9-design.md`.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. La foto de autoridades de
// la p. 65 queda fuera del juego.
//
// ⚠ MAPAS: si alguna ronda llega a necesitar uno, sale de Natural Earth. NUNCA dibujar
// un mapa a ojo ni generarlo como imagen. El "pueblo" de la R1 no es un mapa: es un
// dibujo esquematico en SVG, sin pretension geografica.


const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;

function PortalToBody({ children }) {
  return ReactDOM.createPortal(children, document.body);
}

const CAT_LABEL = "El bienestar general";

const ANIMOS = [
  "¡Casi! Sigue intentándolo.",
  "¡La próxima es tuya!",
  "Equivocarse también es aprender.",
];

// ── Anti-repeticion FIFO en localStorage (una clave por ronda) ──
function j9Recent(key) { try { const r = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
function j9Push(key, id, cap) { try { const prev = j9Recent(key).filter((x) => x !== id); localStorage.setItem(key, JSON.stringify([id].concat(prev).slice(0, cap))); } catch (e) {} }
function j9Shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// Devuelve k INDICES de `pool` evitando los recientes de `key`, sin registrarlos todavía
// (registrar luego con j9Commit). ⚠ Cap: para un SUBCONJUNTO de K, nunca cap = K — eso
// parte el banco en grupos fijos que alternan idéntico en cada recarga.
function j9PickIdx(pool, k, key) {
  const recent = new Set(j9Recent(key)), all = pool.map((_, i) => i);
  return j9Shuffle(all.filter((i) => !recent.has(i))).concat(j9Shuffle(all.filter((i) => recent.has(i)))).slice(0, k);
}
function j9Commit(key, idxs, cap) { idxs.forEach((i) => j9Push(key, i, cap)); }
// 25000 → "25 000" (espacio fino, como lo escribe el libro).
function j9Num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }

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

// GENERADO por .planning/gen-mapa-ec.js desde Natural Earth (dominio publico),
// capa ne_10m_admin_1_states_provinces. NO editar a mano: volver a generarlo.
// Las 24 provincias del Ecuador. Galapagos va en su recuadro aparte, como en
// el mapa de la p. 79 del libro.
const J9_EC_MAPA = {"w":250,"h":300,"wg":86,"hg":54,"piezas":{"Esmeraldas":{"d":"M95.4 15.1L97.8 16.8L98.7 18L99.9 19L100.4 19.7L100.8 20.7L101.4 21.5L102.2 22.1L103.2 22.5L104.4 22.2L104.9 23.1L105.9 24.4L106.2 25.1L107.4 24.7L109.7 25.2L109.3 26.1L109.3 27.8L109.4 29.1L109.1 30L108.1 31.6L107.8 32.4L107.7 34.8L108.1 36.3L108.8 36.9L109.9 37.3L110.6 38.1L111.3 38.6L111.5 40.2L111.4 41.6L110.8 42.5L109.4 42.8L108.6 43.1L109.9 46L110.4 47.7L110.8 48.5L111.9 49.9L112.3 50.6L112.2 51.8L111.7 52.3L110.7 52.6L109.6 52.5L108.8 52.7L107.5 53.6L106.6 54.8L105.2 56.3L103.8 58.1L103.1 58.9L102.4 59.4L101.5 59.5L100.6 58.7L99.9 58.3L98.3 58L96.3 57.7L95.1 57.3L94.1 57.5L93.3 58L92.3 59L91.9 59.8L91.4 60.4L90.5 61.3L89.2 63.5L88.7 64L87.1 63.2L86.5 62.8L82.1 61.9L81 61.9L80 61.8L78.9 61.9L77.7 62.7L76.8 63.2L75.5 64.1L74.9 64.5L74.1 64.9L73.5 65.5L74.7 66.7L75.4 67.4L74.9 68.9L74.3 70.2L73.8 71.1L73 73.2L72.2 74.2L70.5 74.7L69.4 75.2L69.8 76.2L70.6 76.6L70.1 77.3L69.2 76.7L67.6 76.2L65 75.9L64.1 75.7L62.6 74.6L62.3 73.5L62.6 72.8L63.1 72.2L64.4 70.4L63.7 70.1L62.6 69.2L62.1 68.7L61.4 69L60.8 68L59.7 68L59 67.5L59.6 65.9L60 65.3L60.8 64.6L58.7 62.7L58.3 62.1L58.6 61.3L59.1 60.8L58.6 60L58 59.5L56.7 59.7L55.4 61L54.7 61.4L53.4 61.8L51.2 61.8L50.7 62.5L50.3 63.4L49.7 64L48.9 64.3L48 64L47.5 63.3L46.4 60.7L46.7 59.9L46.4 59L45.8 58.4L44.8 56.8L44.5 55.9L44.6 54.2L45.2 53.3L45.6 52.6L45.4 50.9L44.9 49L43.9 48.2L42.6 47.9L42 46.7L41.8 44.3L42.3 42.5L43.2 41L44.4 40L45.2 40.4L47.2 40.3L48.6 39.4L49.8 39.1L50.8 38.7L52.1 38.5L52.9 37.9L53.8 37.6L55 36.6L55.9 35.5L57.2 34.7L59.7 33.9L60.8 33.2L61 34L60.2 36.6L60.7 37.6L61.6 38.3L62.2 39.5L61.8 37.9L61.3 37.4L61.3 36.3L61.3 35.3L61.7 33.9L62.5 33.5L64.3 34L66.3 32.9L69.1 30.3L70 30L72.9 30.3L74.3 29.8L75.8 29.7L76.8 29.4L77.8 29.9L79 29.8L80.2 29.4L81.3 29.1L82 28.7L85.2 24.5L86.8 24.6L87.7 25.2L88.2 26.1L88.5 27.1L88.5 28.3L89.3 27.9L89.8 27.3L90 26.5L90.1 24.6L90.7 23.8L91.2 23.1L91.9 23.6L92.7 23.1L92.9 22L93.6 21.2L96 21.7L95 20.9L94.1 20.8L93.1 19.9L93.6 18.9L95.2 17.3L95.4 16.2L95.4 15.1ZM92.3 17.6L92.6 18.8L92.6 20.2L92.4 21.9L91.9 23L90.9 22.6L90 23.4L89.2 22.8L88.5 22.1L89 20.4L92.3 17.6Z","cx":84.8,"cy":33.5,"area":2256},"Carchi":{"d":"M110 25.5L114.4 30.2L115.4 31L116.2 31.4L118.7 32L119.6 32.5L125 36.6L126.8 37.5L129.7 37.6L132.6 38.6L133.9 39L134.1 40.3L135.5 41.1L136.4 41.3L138.1 41.1L141.4 39.9L142.4 39.9L143.7 40.9L144 43.9L144.8 45.2L147.6 47.1L149.1 47.7L150.3 47.5L148.7 48.8L147.2 48.7L145.8 48.6L144.8 48.4L143.8 48.4L143.7 49.3L144.3 49.9L144.7 50.7L144.2 51.2L142.6 52.4L139.4 56.4L138.8 57.5L138.8 58.6L138.7 59.6L137.8 60.7L136.8 60.2L136.1 59.2L133.6 57.8L131.9 56.6L130 55.5L128.5 55.2L127 54.9L126.2 54.3L124.6 54L124.1 53.4L123.8 51.9L123.9 50.7L123 47.9L121.3 45.8L120.2 43.9L119.2 42.7L117.9 41.6L116 40.4L115.3 39.7L114.5 39.3L112.9 39.2L112.1 38.9L111.3 38.6L110.6 38.1L109.9 37.3L109.2 36.9L108.3 36.5L107.8 35.6L107.8 32.4L108.1 31.6L109.1 30L109.4 29.1L109.3 27.8L109.2 26.4L110 25.5Z","cx":128.3,"cy":44,"area":519},"Sucumbíos":{"d":"M150.5 47.5L152.3 47.9L152.8 49.9L153.1 54.3L153.5 55.8L153.7 57L154.1 58.1L155.2 58.9L156.7 59.5L161.1 60.4L161.9 60.7L163.2 61.2L164.1 61.1L166.2 60.3L167.5 60.3L168.4 60.6L170 62.4L171.2 62.8L172.9 62.8L174.1 63.1L175.5 64.4L176.2 64.9L177.4 65.1L180.3 64.7L182.3 65.4L182.9 63.7L184.8 63.9L186.9 64.2L188.1 64.8L189.2 65.8L190 66.1L191.7 65.5L195.9 65L196.6 64.5L196.2 61.7L196.3 58.6L197.6 58.4L198.4 58.1L199.4 56.9L200.6 56L202.7 57.2L203.5 57.8L204.3 58.1L205.2 58.3L206.3 58.4L207.6 58.4L208.2 59L208.5 60.1L209.4 60.4L210.5 60.1L211.4 59.9L211.8 60.6L214.8 64.6L215.2 65.9L215.7 66.6L216.7 67.6L219.3 69.1L221.3 71L222.5 71.6L223.2 71.9L224 72.1L224.9 72.2L225.9 72.1L227.7 71.7L229.3 71.9L230 72.4L230.5 73L231.7 73.6L233.6 75.3L236.1 76.8L237.1 77.2L237.9 77.8L240.2 78.2L242.9 79.2L243.6 79.6L243.2 80.3L242.2 80.9L241.1 81.4L239 81.2L237.5 82L236.5 81.9L233.5 80.3L232.4 80.2L231 80.1L230.2 79.8L228.8 79.8L228.8 81.5L229.2 82.3L230 82.8L230.9 82.7L231.8 83.1L232.7 83.9L234.1 84.5L234.8 84.9L236.6 90.2L237.3 92L238.5 93.7L239.3 94.4L240.2 94.8L241.1 95.1L242.8 96.4L243.2 97.1L244.1 97.2L244.6 97.9L244.8 98.7L244.6 100.3L244.8 101.3L244.4 102.1L243.5 101.8L243.1 101.1L240.9 100.8L240.2 100.5L239.3 100.1L239 99.3L238 98.8L237.2 98.4L234.8 98.2L232.8 97.9L232.1 97.2L231.7 96.2L230.8 95.8L229.9 95.1L229 94.7L228.1 94.2L226.8 94.6L225.7 94.3L225.1 93.4L224.5 92.9L223.4 93.1L221.9 93.2L221.1 93.4L219.8 93L218.4 92.5L217.1 92.4L215.9 92.9L215.7 94L216.1 97.4L216.5 98.2L215.8 98.6L214.9 98.5L213.9 98.3L213 97.8L211.2 96.5L210.4 96.1L210 94.9L209.6 93.8L205.4 93.4L202.2 93.7L200.9 94.2L199.6 94.7L197.5 96L196.5 96.5L195.8 95.5L193.5 95.4L192.7 95L190.5 93.3L189.6 92.1L188.6 92.4L187.7 92.9L187.2 92.3L186.6 91.5L184.3 89.9L183.6 89.2L183 88.3L181.9 86.7L181.6 85.7L180.3 84.6L176 79.5L175.6 78.8L174.7 78.1L173 78.1L171.8 78.6L170.7 79.3L169.8 79.5L168.8 79.4L166.4 78.7L165 78.7L164.1 79L162.4 78.1L161.2 77.5L160 77.1L159.3 77.6L158.2 78.9L157.5 80.3L156.9 80.9L155.5 81L153.5 80.5L153.1 79.9L153.2 78.9L153.2 77.9L153 77L152.7 76.2L151.3 76.7L150.7 77.3L149.3 77.7L147.9 79L147.2 79.3L146.2 78.8L145 78.5L140.9 78.4L139.6 77.9L139.3 77.1L139 75.7L139.2 74.8L137 73.8L136.3 73.4L136.1 72.5L135.1 71.7L134 71.3L132.9 70.8L132 70.6L131.2 70.3L132.3 68.4L133.8 66.9L134.4 66.5L135.1 66.1L136.1 64.8L136.6 64.2L136.3 63.4L136.5 62.4L137.8 60.7L138.7 59.6L138.8 58.6L138.8 57.5L139.4 56.4L142.3 52.7L144.2 51.2L144.7 50.7L144.3 49.9L143.7 49.3L143.8 48.4L144.8 48.4L145.8 48.6L147 48.6L148 49L150.2 47.7Z","cx":189.1,"cy":75.4,"area":2572},"Orellana":{"d":"M244.4 102.1L243.4 102.6L243.3 103.5L243.5 104.7L243.1 105.9L244.9 112.7L244.9 113.8L245.3 114.7L246 115.5L243.6 115.8L241.9 116L240.9 116L240.3 115.2L239.7 114.5L238.5 113.5L237.7 115.9L236.5 120.8L235.2 125.8L234 130.7L232.7 135.6L232.1 138L231.5 139.5L230.8 139L230.6 138.1L230 137.6L229.2 137.4L228.5 137L227 136.3L226.3 135.9L225.5 136.1L224.8 135.1L224.5 134.4L224 133.8L222.9 133.7L222.1 133.5L221.5 133L220.6 132.9L220.2 132L218.9 131.5L218.6 130.7L218.1 131.3L217.2 131.5L215.8 131.4L214.9 130.8L214 130.5L213.5 130L212.5 129.8L211.8 129.4L211.2 128.8L210 128.8L209.2 128.4L208.2 128.4L207.6 129L206.7 129.2L205.1 129.1L203.9 129.2L203 129.3L202.2 129.6L201.2 129.5L199.5 129.1L198.7 128.9L198.5 128L197.5 127.8L196.4 127.8L195.1 127.9L194.3 127.5L193.8 126.8L193.4 126.2L192.8 125.6L192.3 124.9L192 123.3L192 121.7L192.1 120.5L191.4 119.4L190.2 118.9L188.8 118.9L187.8 119.3L186.8 119.5L186.2 120.1L184.6 120.5L182.7 120.7L181.9 121.1L180.9 121L180 120.7L179 121.5L178.6 122.3L178.4 123.2L177.4 123.6L173.3 121.9L170 121.2L169.2 120.5L169 119.3L168.8 118.4L169.7 117.4L170.1 116.5L169.4 115.8L170.1 114.6L169.6 113.5L167.8 113.2L165.2 111.7L164 111.2L163.6 110.1L164 108.8L164.5 108.1L166.5 106.2L167.1 105.2L166.1 104.8L165 105.4L163.1 107.2L162.1 109.2L161.5 109.9L159.7 110.6L153 113.8L151.8 114.3L151 114.7L150.2 114.9L149.1 115L148.2 114.8L147.6 114.1L148.4 113.3L148.8 112.7L149.7 110.4L149.5 108.4L149.8 107.1L150.4 105.8L151 105L151.1 104.1L150.8 103L150.2 102.3L149.4 101.7L149 100.8L147.8 99.3L146.9 98.7L146 98.3L146.2 97.3L147.9 96.2L148.3 95.6L148.4 94.4L149.4 94.5L151.2 95.6L152.1 96.1L153.1 96.4L154.5 96.5L155.3 95.9L156.3 94.3L156.8 93.3L157.4 92.8L158.2 92L159.6 90.8L160.4 90.2L160.5 89.2L161.1 88.4L161.2 87.5L160.8 86.7L161.1 85.8L160.5 84.7L159.9 84L159.4 83.1L159.5 82.1L159.6 81L159.3 77.6L160 77.1L161.2 77.5L162.4 78.1L163.6 78.9L164.6 79L165.7 78.6L168.8 79.4L169.8 79.5L170.7 79.3L171.8 78.6L173 78.1L174.1 77.9L175.3 78.4L176 79.5L180.3 84.6L181.6 85.7L181.8 86.5L182.7 87.9L183.5 88.9L184.3 89.9L186.6 91.5L187.2 92.3L187.7 92.9L188.6 92.4L189.6 92.1L190.5 93.3L192.7 95L193.5 95.4L195.1 95.3L196.1 96.1L197.5 96L199.2 94.8L200.9 94.2L201.8 93.8L205.4 93.4L209.4 93.6L209.8 94.3L210.2 95.9L211.2 96.5L213 97.8L213.9 98.3L214.9 98.5L215.8 98.6L216.5 98.2L216.1 97.4L215.7 94L215.9 92.9L217.1 92.4L218.4 92.5L219.8 93L220.7 93.4L221.5 93.2L222.9 93.2L223.8 92.9L224.9 93.2L225.5 94L226.2 94.6L227.3 94.4L228.5 94.4L229.9 95.1L230.7 95.6L231.5 95.9L231.8 96.6L232.3 97.5L234.2 98.3L236.7 98.3L237.6 98.7L238.6 98.8L239.1 99.7L239.5 100.3L240.9 100.8L242.3 101.2L243.4 101L243.6 102Z","cx":197.5,"cy":107.7,"area":3024},"Pastaza":{"d":"M231.2 139.9L230.6 140.7L228.3 142.8L226.6 144.8L224.5 147.2L222.4 149.6L220.3 152.1L218.2 154.5L216.1 156.9L214 159.4L212 161.8L209.9 164.2L207.4 166.2L204.9 168.1L202.4 170L199.9 171.9L197.4 173.8L194.9 175.7L192.4 177.6L189.9 179.5L187.5 181.3L185.7 182.5L184.2 182.7L183.3 183L181.6 182.1L180.1 181.8L178.9 181L177.2 181.4L175.3 181.5L173.6 181L172.1 180L171.1 178.8L170.6 177.4L170.1 176.6L169.4 175.7L168 174L167.2 172.6L166.7 172L165.4 171.5L155.8 165.3L144.3 160.4L142.8 160L141.6 159.3L141.3 158.6L140.9 157.3L140.3 156.8L139.6 156.5L137.9 156.1L137.2 155.7L136.6 154.6L136.5 153.3L135.7 151.7L135.6 150.2L134.7 148.6L134.1 145.9L133.6 145L133 144.5L130.3 144.8L129.1 144.4L128.7 143.5L128.4 142.1L127.1 138.8L126.7 138.2L126.2 137.5L125.6 136.9L124.6 136.1L122.8 135.7L123.8 134.8L124.9 132.6L125.2 131.3L125.2 126.8L127.3 126.9L128.5 126.8L131.4 126.4L132.5 126.4L133.5 126.7L134.3 126.9L134.8 126.1L136 126.3L137.1 126.3L138.1 125.8L139.7 124.7L141 124.1L142.4 123.5L143.4 123.3L144.4 123.1L145.4 123.3L146.4 123L149 122.7L152.7 121L153.7 120.5L155.1 120.5L156.2 120.3L160.2 119.1L161.2 118.6L162.1 118L169.7 117.4L168.8 118.4L169 119.3L169.2 120.5L170 121.2L173.3 121.9L177.4 123.6L178.4 123.2L178.6 122.3L179 121.5L179.8 120.8L180.9 121L181.9 121.1L182.7 120.7L183.8 120.7L185.5 120.3L186.4 120L187 119.4L188.8 118.9L190.2 118.9L190.9 119.2L192 120L192.1 121.1L192 123.3L192.1 124.2L192.7 125.3L193.1 125.9L193.6 126.4L194.1 127.4L194.9 127.6L195.9 127.9L197 127.6L197.8 128L198.8 128.4L199.5 129.1L200.6 129.4L201.6 129.6L202.5 129.4L203.3 129L204.4 128.9L205.9 129L206.9 129.2L208 128.6L208.8 128.4L210 128.8L210.8 128.6L211.2 129.3L212 129.5L213 129.8L213.8 130.3L214.7 130.7L215.8 131.4L217.2 131.5L218.1 131.3L218.6 130.7L218.9 131.5L219.9 131.8L220.5 132.6L221.2 133L222 133.3L222.9 133.7L224 133.8L224.5 134.4L224.8 135.1L225.3 135.9L226.1 135.6L226.6 136.2L228.2 136.8L229 137.2L229.7 137.6L230.6 138.1L230.8 139L231.2 139.9Z","cx":176.6,"cy":146.6,"area":4145},"Morona Santiago":{"d":"M185.7 182.5L185 182.9L181.2 184.2L175.9 186L170.7 187.9L165.4 189.7L160.2 191.6L154.9 193.4L149.6 195.2L144.4 197.1L139.1 198.9L138 199.3L136.3 199.9L135.6 200.3L132.5 203L128.2 208.6L126.2 210.3L125.6 211L124.3 213.4L123.8 214.2L122.3 215.3L121.8 215.9L122.3 217.6L122.9 218.1L123.5 218.7L123.6 219.8L123.2 220.7L121.8 221.1L121.1 221.6L120.2 221.2L119.6 218.5L118.7 217.4L116.9 216.9L115.4 217L114.9 217.8L115.2 218.9L114.8 221.1L114.3 222.8L109.1 222.8L106 223.4L103.5 223.2L102.6 223.4L101.9 224.5L101.1 224.9L100.4 224.6L98.5 224.2L96.8 223.8L95.6 223.6L94.9 223.1L94.6 222.3L94 221.8L93.7 220.8L93.5 219.5L93.7 218.7L94.3 218L94.5 217L90.8 214.2L90.6 213.1L96 208.6L96.8 207.8L98.4 207.3L99.8 206.5L100.8 205.7L101.9 204.5L102.3 203.8L102.5 203L102.4 201.7L103.6 199L104 197.8L105.9 194.6L106.2 193.6L105.7 192.7L105.1 192L106.3 189L107.1 188.2L111.8 185.9L112.4 185.1L112.1 184L110.5 182.7L109.5 182.7L108.7 183.3L108.3 184.2L108 184.9L107 184.5L106.8 183.7L107.1 182.4L108.4 181.9L109.4 180.3L109.6 179.2L109.8 178L109.7 175.6L109.6 174.3L109 173.8L106.4 172.7L105.8 171.9L107.2 170.9L107.7 169.9L107.8 168.9L109 168L108.9 167L108.8 165.3L109.1 164.2L109.5 163.5L110.1 163L111.3 162.3L111 161.2L110.8 159.7L110.4 158.7L109.7 158.2L109.7 156.9L110.8 155.2L112.5 153.3L112.3 151.5L112.2 150.5L111.8 149.9L111.3 148.6L111.2 147L111.5 146.2L112 145.7L112.6 144.9L113.3 144.3L114.3 143.7L115 143L115.2 142.2L114.8 140.6L115.2 139L116 138.1L117.2 137.3L119.2 137.4L120.3 137.3L121.6 136.9L122.8 135.7L124.6 136.1L125.6 136.9L126.2 137.5L126.7 138.2L127.1 138.8L128.4 142.1L128.7 143.5L129.1 144.4L129.6 145L132.2 144.4L133.6 145L134.1 145.9L134.7 148.6L135.4 149.9L135.6 151.2L136.3 152.8L136.6 154.6L137.2 155.7L137.9 156.1L139.6 156.5L140.3 156.8L140.9 157.3L141.3 158.6L141.6 159.3L142.1 159.8L144.3 160.4L155.8 165.3L165.4 171.5L166.7 172L167.2 172.6L168 174L169.4 175.7L169.8 176.3L170.4 176.8L171.1 178.8L172.1 180L173.6 181L175.3 181.5L177.2 181.4L178.4 181L179.6 181.6L181.6 182.1L183.3 183L184.2 182.7L185.1 182.3Z","cx":129.3,"cy":182.1,"area":3336},"Zamora Chinchipe":{"d":"M114.3 222.8L113.5 224.7L113.2 225.6L113.1 227.9L113.3 229.1L112.4 229.5L112.2 230.3L112.7 233L112.5 233.8L111.5 234.8L110.6 235.2L109.9 236.2L109.6 237L109.2 240.1L108.5 240.9L107.4 241.1L106.5 241.7L106.4 244.9L105.9 246.7L103.4 252.1L103 253.9L102.6 254.7L101.8 255.3L101.5 256.2L101.5 257.8L101.9 259.3L102.4 260.1L103.4 260.8L102.6 262.2L102 263.2L101.9 264.8L101.5 266.3L100.4 267L96.1 268.9L94.3 269.8L92.4 271.6L91.7 272.7L91.2 273.8L91.2 275L92.2 276.9L92.4 277.8L91.9 278.7L91 278.9L89.9 278.9L89 279.1L88.6 279.8L88.1 281.8L87.8 282.7L86.7 283.9L85.5 284.9L84.7 284.1L83.8 283.6L82.7 283.7L81.6 283.5L80.2 283L78.4 283L76.5 283L75.5 282.8L74.9 282.1L74.5 281.2L73.9 280.4L72.7 279.8L72.2 279.2L71.9 278.4L70.9 277.5L70.1 277L69.4 276.4L69.1 275.6L68.9 274.8L71.1 272.7L72.5 270.4L73 269.8L74.3 268L74.8 266.9L74.7 265.7L74.9 264L75.5 263.5L76 262.7L77.1 262.5L78.1 262.8L78.9 263.3L79.6 263.6L80.1 263L81 262.6L81.7 262.2L82.6 260.7L83.1 260.2L83.7 258.3L83.8 257.4L83.7 256.4L84 253.5L83.9 252.4L83.9 251.2L83.3 249.9L82.8 249.4L82.1 249L81.7 247.7L82.4 244.5L82.3 242.6L82.2 241.7L82.4 240.3L82.6 239.4L83 238.5L83.2 237.7L83 236.6L82.5 235.7L81.7 234.7L81.3 234.1L80.7 232.7L80.3 232L80.2 231L81 230.7L81.8 230.4L82 229.3L82.8 228.5L83.9 227.3L84.9 227.1L85.5 226.6L86.1 223.8L85.9 222.3L86 221.4L86.3 220.6L85.9 219.7L85.6 218.7L85.9 217.9L86.8 216.9L87.6 216.3L89.9 215L90.8 214.2L94.2 216.7L94.6 217.3L93.9 218.4L93.5 219L93.6 220.1L93.8 221.2L94.3 222L94.8 222.6L95.2 223.4L96.8 223.8L98.5 224.2L99.9 224.4L101.1 224.9L101.9 224.5L102.3 223.7L103 223.3L105.2 223.4L109.1 222.8L114.3 222.8Z","cx":91.8,"cy":249.5,"area":1464},"Loja":{"d":"M32.8 243.2L33.6 242.8L34.3 241.9L34.9 240.9L35.5 240.2L38.8 238.7L39.5 237.9L40.1 237.5L43.2 237.4L45.8 236.8L48.3 235.6L51.5 235.2L52.9 235.3L53.8 235.6L57.2 235.5L58.7 235L59.8 233.8L61.5 232.7L62.5 232.2L63.4 232.8L64.3 233.8L65.5 234L66.9 233.8L68.2 234.2L69.5 234.4L70.3 234.2L71.2 233.6L71.6 232.7L71.3 231.2L72.2 230L72.6 229.3L72.9 228L72.6 227L72 226.4L71 225.7L69.9 225.5L69.2 226.4L68.7 226.9L68.1 227.3L67.8 226.6L68.5 224.1L68.5 222.6L68.9 221.7L70.3 220L70.3 219L69.5 218.6L68.9 217.4L69.1 214.4L70.1 214.8L71.2 215L72.7 215L73.8 214.9L74.9 215.2L75.6 216.3L75.6 217.5L75.7 218.4L76.4 219.5L77.5 220L78.9 219.9L80.1 219.3L81 220.3L81.5 221.2L82.7 223.2L83 224L83 225L83.2 226.3L83.9 227.3L83.1 228.3L82.2 229L82 229.9L81.6 230.5L80.7 230.7L80.1 231.3L80.7 232.7L81.3 234.1L81.7 234.7L82.5 235.7L83 236.6L83.2 237.7L83 238.5L82.6 239.4L82.4 240.3L82.2 241.7L82.3 242.6L82.5 243.9L81.8 246.9L81.7 248.4L82.2 249.1L83 249.5L83.8 250.5L84 251.9L84 253.5L83.7 255.9L83.8 257.4L83.7 258.3L83.4 259.6L82.6 260.7L82 261.6L81.4 262.4L80.7 262.7L79.9 263.4L78.9 263.3L78.1 262.8L77.1 262.5L76 262.7L75.5 263.5L74.9 264L74.6 265.3L74.9 266.5L74.6 267.5L73 269.8L72.5 270.4L71.1 272.7L69.3 274.6L67.8 272.7L67.3 270.2L66.1 268.4L67.1 265.8L67 264.8L66.1 264.3L65.1 264.3L64.3 263.7L61.8 261.5L60.7 260.9L59.2 261.1L57.7 262L54.9 262.8L53.4 262.6L52.3 261.5L51.4 260.2L50.4 259.2L49.3 258.9L48.2 258.9L47.1 258.8L46 258.2L45.1 257.6L43.8 256.1L43 255.5L42.3 255.2L40.8 254.8L38.7 254.7L37.8 255L37.1 255.9L36.7 257.4L36.3 258L35.7 258.7L32.5 261.2L30.8 262.1L30 262.5L28.6 262.3L26.7 261.2L26.1 260.7L25.8 259.8L31.5 251.8L31.9 250.8L30 251.1L28.2 251.6L26.7 251.5L25.8 249.6L26 248.4L25.8 247.5L25.1 246.6L24.9 245.3L25.3 244.2L25.8 243.2L26.2 242.5L26.9 242L28.5 241.8L30.2 242.1L32 243Z","cx":60.4,"cy":246.5,"area":1632},"El Oro":{"d":"M39.5 237.6L38.8 237L38.4 236.2L38.3 235.1L37.9 234.2L37.1 232.9L36.9 232.1L37.3 231.1L37 229.9L37 228.8L37.3 228L37.1 226.3L36.6 225.3L35.9 224.9L36.2 223.4L36.3 222.2L35.3 221.2L34.9 220.1L35.2 219.3L34.7 218.1L33.1 217.7L32.4 217.3L32 216.6L32.7 215.8L33.1 214.7L33 215.6L33.2 216.4L34 214.7L35.5 215.3L39.1 214.4L40.3 214.6L41.7 213.3L43.4 209.8L43.9 209.2L44.8 209.4L45 210.4L44.7 212.4L45.4 211.7L46 210.8L47.7 209.7L48.3 209L48.7 208.1L49 207.1L49.2 205.5L49.8 204L50.7 202.6L54.3 202.8L56.4 203.4L61.5 206.1L63.1 207.5L63.4 208.6L63.1 209.8L62.2 211.6L62 212.5L61.3 213.2L60.5 213.6L61 214.5L62.5 214.5L64.9 214L66.4 213.8L67.7 213.9L69.1 214.4L68.8 216.6L69.1 218.1L69.8 218.7L70.5 219.3L68.9 221.7L68.5 222.6L68.4 223.6L67.9 226L67.9 227L69.2 226.4L69.6 225.7L70.8 225.5L71.5 226.1L72.3 226.7L72.8 227.5L72.8 228.7L72.4 229.7L71.6 230.6L71.6 232.3L71.2 233.6L70.3 234.2L69.5 234.4L68.2 234.2L67.4 233.9L65.5 234L64.3 233.8L63.6 233.1L63.1 232.3L62.1 232.4L60.2 233.4L58.7 235L58 235.3L54.5 235.7L52.9 235.3L51.5 235.2L49.1 235.4L45.8 236.8L43.2 237.4L40.1 237.5Z","cx":52.8,"cy":221.9,"area":884},"Guayas":{"d":"M43.9 186.6L45.8 186.6L48.6 188.4L50.4 188.9L50.1 189.8L49.4 190.4L47.3 191.3L46.6 192.2L46.2 193.1L45.8 193.8L45 194.9L44.5 195.9L43.9 196.8L43 197.8L42.4 198.4L42.4 199.4L41.8 200L40.9 201.6L39.4 201.4L38.6 201.9L36.8 202L35.8 201.8L35 200.5L35.3 199.1L35.4 194L37 190.9L37.6 189.2L40.7 188L43 186.9L43.9 186.6ZM50.7 202.6L51.2 201.8L51.6 200.9L51.2 200.2L51.3 199.2L51.9 197.6L53.3 192.6L54.2 191L54.7 189.9L54.8 188.9L55.7 186.4L56.2 185.7L57.5 184.4L57.8 183.7L57.9 182.7L57.6 180.8L57 179.4L56 179.2L54.7 178.2L53.9 176L53.3 175.1L53 174L53 171.6L52.8 169.6L53 168.2L52.8 167.2L52.3 166.5L51.9 165.6L52.1 164.6L52.5 163.9L52.8 162.7L54 162.2L54.2 161.2L55.2 160.4L55.9 160L56.2 159.1L53.7 160.5L53.3 161.8L51.6 162L51.2 162.7L50.9 163.7L50.5 165.4L50.5 166.6L50.7 167.8L52 170L52.1 171.3L51.5 179.4L51 181.1L49.6 182.9L48.5 183.3L47 184.2L46 184.1L45.4 183.4L44.2 183.4L43.5 182.3L44 181.7L45.3 180.8L45.7 179.9L46.3 178.9L47.4 178.8L47.9 179.4L48.7 179.7L49.3 179.1L49 178.2L48.8 179.1L47.3 178L45.5 178.5L44.7 178.1L44.9 177.2L45.7 175.4L45.8 174.4L46.4 173.7L47.3 173.4L48.5 171.7L47.4 172.4L46.2 172.5L45.4 172.8L43.2 178L40.3 182L39 183.4L37.7 184L37.1 184.9L36.3 185.2L35.7 184.4L34.7 184.5L34.7 186L36 187.3L36.1 189L34.7 189.3L33 188.6L31.2 187.1L30.6 186.7L30 186.2L28.8 185.8L26.8 184.7L23.7 181L26.7 178.1L29.2 176.3L32.8 175.4L34.8 174.2L36.7 171.4L37.3 167.2L37.4 163.5L35.8 161L34.3 159.6L31.8 158.1L28.5 157.3L26.4 156L25.2 154L24.8 152.2L26.5 152.2L27.7 152.1L28.3 151.5L28.5 150.5L28.9 149.6L29.6 148.7L30.1 147.9L31 147.3L31.9 146.8L32.3 146.1L32.9 145.6L33.6 146L34.9 145.5L36.5 145.7L37.3 145.1L36.9 143.8L36.8 142.8L35.7 142.4L35.2 141.9L34.7 141.4L37.1 140.4L38.5 139.5L38.2 138.1L37.9 137.1L38.1 135.5L38.6 134.7L39.7 134.1L40.7 133.8L40.8 132.4L41.2 131L42.5 130.2L44.2 128.9L45.4 126.1L45.7 124.8L46.1 124L46.4 123L47.1 122L47.4 122.8L48.6 122.9L49.8 122.8L52.5 120.7L53 120.1L53.7 119L54.2 118.4L54.8 117.6L54.9 116.6L55.8 115.7L56.2 114.7L58 112L58.9 111.4L62.3 110.7L63.7 110.4L65.1 110.2L66.3 110.5L66.6 111.2L66.4 112.5L65.7 114.4L65.9 115.3L65.3 115.9L64.7 116.4L64.4 117.3L64.1 118.7L63.6 119.4L62.5 119.7L61.6 120.7L61.2 121.4L60.3 121.7L59.8 122.6L59.2 123.3L58.6 123.7L58.1 124.4L57.3 124.7L57.1 126L56.9 126.8L54.6 131.3L53.5 132.5L53 133.3L52.1 135.6L51.8 138.7L52.4 141L52.1 142L52.1 143.1L52.4 143.8L55.9 145.6L56.5 146.2L56.9 147L57.2 147.9L57.6 148.6L58.6 150L59.5 151.9L60.4 153.6L60.7 154.6L62 155.1L63.4 154.9L65.6 154.1L67.2 154.1L68 154.6L69.9 155.9L70.8 156.3L72.6 157.6L73.1 158.1L76.2 163.4L78.3 165.3L80 165.6L81 165.6L81.6 165.2L82.7 165.3L82.8 167.4L82.4 168.2L81.7 169L81.1 169.5L80.2 170L79.2 170.4L73.4 171.5L72.4 172.1L71.2 173L70.4 173.9L70.4 175L70.3 176L69 177.4L66.7 179.6L67.1 180.4L68.7 180L69.9 179.6L70.4 180.7L70.7 181.7L69.5 183.1L68.9 183.6L59.3 193.4L58.9 194.4L58.8 195.5L59.1 197.4L59.2 198.6L56.9 201.7L56.4 202.6L54.7 202.9L51.1 202.6ZM53.9 179.2L54.4 180.3L55.4 180.6L55.9 181.5L55 182.9L53.5 183.6L53.3 185.5L52.3 186.1L51.3 185.1L51.9 183.5L52.8 181.2L53.9 179.2Z","cx":48.7,"cy":178.8,"area":2129},"Santa Elena":{"d":"M23.7 181L22.4 179.5L18.9 176.2L17.6 175.8L16.3 175.2L15 175.3L12.8 174.5L12 174.2L10.2 172.6L9.3 172.3L8.2 172.2L7.6 170.4L6.6 168.8L6 168.2L4.5 167L4.1 166.2L5.9 166.5L6.9 167.4L7.4 167.9L8.5 167.9L10 167.4L12.1 165.6L13.7 164.8L15.2 163.2L15.5 160.7L14.9 159.4L14.6 158.1L15.1 157.2L15.8 155.9L15.7 154.8L14.6 150.4L13.9 148.6L13.3 147.2L12.4 145.9L13.3 145.1L14.4 145.1L18 145.1L20.2 144.4L22.2 144.6L23 145.3L23.5 146.7L23.8 147.4L23.6 148.7L23.1 149.7L22.8 150.4L23.2 151.7L23.9 152L24.8 152.2L25.2 154L26.4 156L28.5 157.3L31.8 158.1L34.3 159.6L35.8 161L37.4 163.5L37.3 167.2L36.7 171.4L34.8 174.2L32.8 175.4L29.2 176.3L26.7 178.1L23.7 181Z","cx":22.8,"cy":164.3,"area":592},"Manabí":{"d":"M12.1 145.3L11.4 143.5L10.8 142.8L10.6 141.6L12.2 140.1L12 139.1L12.1 137.9L12.9 137.1L14.1 137L14.3 135.9L14.4 135L14.4 133.4L15.3 132.4L15.2 131.4L14 129.7L11.5 126.7L9.5 123.1L8.6 121L8.1 119.7L8.8 118.4L9.4 117.9L10 117.3L10.6 116.5L11.1 115.9L11.6 115.3L12.2 114.8L13.4 114.9L14.5 114.3L15.7 114.3L16.8 114.8L18 114.5L18.6 113.9L19.5 114.4L20.6 114.6L21.6 114.1L22.5 113.3L23.5 112.3L24.1 109.7L24.8 106.2L25.6 104.1L26.5 102.2L27 101L27.6 100.5L28.7 100.2L28.8 101.3L29.4 102.2L30.5 102.7L31.6 102.8L33.9 102.9L32.7 102.1L31.4 101.8L30 101.3L29.5 100.2L29 99.2L28.1 98.5L28 97.5L27.6 96.3L27.5 95.1L26.9 93.8L26.1 92.9L25.6 91.1L26.1 90.5L28.3 89.3L29.6 87.4L30 86.6L30.5 85.2L30.8 84.5L31.7 84.2L32.3 83.3L32.8 82.4L33.6 83.1L34.5 82.6L35.5 81.9L36.7 81L39.2 78.3L41.1 75.7L41.9 74.9L42.2 74L42.7 73.2L43.6 73L44.2 71.4L44.6 70L44.8 67.8L44.8 66.8L44.4 65L44.3 61.8L44.7 60.7L45.6 60.9L46.2 61.6L46.4 60.7L47.5 63.3L48 64L48.9 64.3L49.7 64L50.2 63.5L50.7 62.5L51 61.8L52.6 61.8L54.1 61.7L54.9 61.3L56.2 60L57.2 59.5L58.2 59.6L58.9 60.3L58.6 61.3L58.3 62L58.7 62.7L60.6 63.9L60.5 64.9L59.8 65.6L58.8 67L59.4 67.9L60.4 67.8L60.9 68.7L61.9 68.7L62.6 69.2L63.4 69.9L64.2 70.2L63.3 71.6L63.1 72.4L62.5 72.9L62.5 73.9L63.3 75.7L62.9 76.4L63 77.7L63.5 78.4L64.4 79L65.3 79.6L66.3 80.9L67.4 81.9L69.2 82.5L70.4 82.5L71 83L71.2 91.2L70.8 92.4L69.4 94.5L69.4 95.5L68.8 97L68.1 97.9L67.6 99.9L67.2 100.7L66.3 102.6L65.8 104.1L65.2 104.6L64.4 104.9L63.7 106.1L63.1 109L62.3 110.7L59.6 111.2L58.4 111.7L56.4 114.3L56 115.3L55.2 116.1L54.9 116.9L54.6 118L53.7 119L53 120.1L52.5 120.7L50.4 122.4L49 123L47.6 122.9L47.5 121.9L46.7 122.4L46.1 124L45.7 124.8L45.4 126.1L44.6 128.4L42.5 130.2L41.6 130.6L40.9 131.6L41 133.4L39.7 134.1L39.1 134.5L38.3 135L37.9 136.6L38 137.6L38.7 138.8L37.1 140.4L34.5 140.8L35.2 141.9L35.7 142.4L36.5 142.7L36.8 143.4L37.3 145.1L36.5 145.7L34.9 145.5L34.1 146.1L33.3 145.8L32.3 146.1L31.9 146.8L31 147.3L30.1 147.9L29.6 148.7L28.9 149.6L28.5 150.5L28.3 151.5L27.7 152.1L26.5 152.2L24.8 152.2L23.9 152L23.2 151.7L22.8 150.8L23.1 149.7L23.5 148.9L23.8 147.4L23.5 146.7L23 146.2L22.8 144.9L21 144.4L18.8 145L15 145L14.1 145.2L12.2 145.3Z","cx":40.8,"cy":105.9,"area":2740},"Azuay":{"d":"M69.9 179.6L71.3 179.7L72 180.1L72.5 180.6L73.2 182.3L74.1 182.9L75.2 183L75.9 183.5L76.4 184.3L77 185.2L80.8 189.1L81.4 189.5L82.4 189L82.7 188L83.9 187.4L84.4 186.9L84.9 186.1L86.2 186.6L86.8 187.1L87.4 187.7L88.6 189.3L89.3 189.8L90.2 190.7L90.7 191.6L90.9 192.6L91.7 193.3L93.3 193.4L94.4 193.3L95.4 193.3L95.9 192.3L96.9 190.7L97.1 189.8L96.8 188.9L97.2 188.1L98 187.6L99.4 187.8L100.1 187.5L101.4 186.5L102.8 186L103.9 185.3L104.3 184.3L104.9 183.4L106.4 182.4L106.8 183.7L107 184.5L107.7 185L108.3 184.2L108.7 183.3L109.5 182.7L110.5 182.7L111.8 183.7L112.3 184.4L112.2 185.5L107.1 188.2L106.3 189L105 191.5L105.4 192.4L106 193.2L106.2 194L104 197.8L103.6 199L102.6 201.1L102.4 202.4L102.3 203.8L101.9 204.5L100.8 205.7L99.8 206.5L98.4 207.3L96.8 207.8L96 208.6L90.8 212.7L90.5 213.5L89.9 215L87.6 216.3L86.8 216.9L86.3 217.4L85.7 218.4L85.9 219.7L86.3 220.6L86 221.4L85.9 222.3L86.1 223.8L85.6 226.2L85.2 227L83.9 227.3L83.2 226.3L83 225L83 224L82.7 223.2L81.5 221.2L81 220.3L80.7 219.5L78.9 219.9L77.5 220L76.4 219.5L75.9 219L75.6 217.5L75.6 216.3L74.9 215.2L73.8 214.9L72.7 215L71.2 215L70.1 214.8L69.1 214.4L67.7 213.9L66.4 213.8L64.9 214L62.5 214.5L61 214.5L60.3 214.1L61.3 213.2L62 212.5L62.2 211.6L63.1 209.8L63.4 208.6L63.1 207.5L61.5 206.1L56.4 203.4L56.6 202.2L59.1 198.9L59.1 197.4L58.8 196.2L58.9 194.4L59.3 193.4L68.5 183.8L69.2 183.4L70.4 182.1L70.7 181.2L69.9 179.6Z","cx":81.1,"cy":200.6,"area":1228},"Cañar":{"d":"M81.8 189.6L80.8 189.1L77 185.2L76.4 184.3L75.9 183.5L75.2 183L74.1 182.9L73.2 182.3L72.5 180.6L72 180.1L71.3 179.7L69.9 179.6L68.7 180L67.7 180.5L66.7 180.1L69 177.4L70.4 176.5L70.2 175.6L70.4 173.9L71.2 173L72.4 172.1L73.4 171.5L78.4 170.6L80.2 170L81.1 169.5L81.7 169L82.4 168.2L82.8 167.4L82.9 168.5L83.5 169.3L84.2 169.7L84.6 170.7L85.3 171.1L87 173.3L87.6 173.9L88.3 174.3L89.1 174.7L90 175.2L91.4 175.6L92.6 175.5L94 175.2L95.4 174.4L96.1 173.8L97.1 172.9L98.2 172.5L99.7 172.1L105 171.5L105.8 171.9L106.4 172.7L109 173.8L109.6 174.3L109.8 175.2L109.8 178L109.6 178.8L109.5 180L108.4 181.9L107.9 182.4L106.4 182.4L104.9 183.4L104.3 184.3L103.9 185.3L103.3 185.8L101.9 186.2L100.6 187.2L99.7 187.8L98.5 187.6L97.6 187.8L96.9 188.5L97.1 189.8L96.9 190.7L96.1 191.6L95.9 193L95.1 193.2L93.9 193.4L91.7 193.3L90.9 192.6L90.7 191.6L90.2 190.7L89.3 189.8L88.6 189.3L87.4 187.7L86.8 187.1L86.2 186.6L85.2 186L84.5 186.6L83.9 187.4L83 187.8L82.4 188.3L82.2 189.3Z","cx":89.6,"cy":179.9,"area":575},"Tungurahua":{"d":"M113.7 115.5L114.5 116.9L115.6 118.2L116 118.9L116.1 121.5L116 122.5L115.6 123.2L115.9 123.9L117.3 123L118.4 122.9L119.3 123.1L120.3 122.9L121.1 123.3L121.8 123.7L122.7 124.7L124.7 125.1L125.1 125.8L125.2 126.8L125.2 131.3L124.9 132.6L123.8 134.8L122.8 135.7L122 136.5L120.9 137.2L119.2 137.4L117.8 137.2L116.4 137.8L115.2 139L114.8 137.8L113.7 137.3L112.8 136.8L112 136.6L110.5 135.7L109.5 135.5L108.8 136.6L108 137.2L106.6 137L105.1 137.3L104.1 137.5L103 137.5L100.8 137L99.8 136.6L99 136.1L97.7 135.2L96.6 134.8L95.4 135.1L94.1 135.9L93.2 136.2L92.4 135.1L91.4 133.6L91.7 130.9L92 130.2L92.5 129L92.8 126.7L93.8 124.5L95 124L96.1 123L97.1 122.7L97.9 122.5L100.7 122.9L101.7 123L103.1 122.5L104.1 121.7L105.6 121.5L106.3 121.1L106.4 120.2L106.9 119.6L108 119.6L108.6 120L109.4 120.4L110.5 120.4L111.4 119.7L111.9 118.9L111.9 117.7L112.3 116.9L113.7 115.5Z","cx":109,"cy":129.1,"area":481},"Napo":{"d":"M115.9 123.9L115.6 123.2L116 122.5L116.1 121.5L116.2 119.5L115.6 118.2L114.5 116.9L113.7 115.5L113 115.1L112 114.9L111.7 114.1L112.4 113.5L112.5 112.5L112.7 111.5L113.2 110.9L113.7 110L113.8 108.3L113.5 106.8L113.1 105.3L113.4 103.8L114.3 103.4L115.9 103L116.5 102.5L116.8 100.8L117.4 99.7L118.2 98.9L118.7 98.2L119.1 97.4L119.1 96.4L119.4 95.5L119.9 94.6L120.1 93.7L119.6 92.5L120.2 91.1L121.4 89.5L121.9 88.5L122.2 87.6L122.3 83.8L122.6 82.7L123.4 82.5L124.4 82.2L125.5 82.8L126.5 82.6L127.4 81.5L127.8 80.6L129.1 80.9L130.2 79.9L130.8 79.4L131.1 77.8L131.5 77.2L133 76.6L136 75.1L137 73.8L138.9 74.3L139 75.3L139.3 77.1L139.6 77.9L140.9 78.4L145 78.5L146.2 78.8L147.2 79.3L147.9 79L148.8 78L150 77.6L150.8 77.1L151.9 76.3L152.8 76.6L153.3 77.5L153 78.3L153.2 79.3L153.2 80.4L155.5 81L156.7 81L157.5 80.3L157.9 79.4L159.3 77.6L159.7 80.6L159.5 82.1L159.4 83.1L159.9 84L160.5 84.7L161 85.5L160.9 86.5L161.2 87.5L161.1 88.4L160.6 88.9L160.6 89.9L160.1 90.6L158.3 91.4L158.2 92.6L157.1 92.8L156.3 94.3L155.3 95.9L154.5 96.5L153.1 96.4L152.1 96.1L151.2 95.6L149.4 94.5L148.4 94.4L148.3 95.6L147.9 96.2L146.6 97L145.9 97.6L146.5 98.6L147.3 98.9L149 100.8L149.4 101.7L150.2 102.3L150.8 103L151.1 104.1L151 105L150.4 105.8L149.8 107.1L149.5 107.8L149.8 109.7L148.8 112.7L148.4 113.3L147.6 114.1L148.2 114.8L149.1 115L150.2 114.9L151 114.7L151.8 114.3L153 113.8L159.7 110.6L161.2 110L162.1 109.2L163.1 107.2L165 105.4L166.1 104.8L167 105L166.5 106.2L164.5 108.1L164 108.8L163.7 109.5L163.8 110.8L164.5 111.4L167.1 113L169.6 113.5L170.3 113.9L169.4 115.2L169.7 116L169.7 117.4L162.7 117.9L161.6 118.2L160.2 119.1L156.2 120.3L155.1 120.5L153.7 120.5L152.7 121L149 122.7L147 122.9L145.9 123.2L144.4 123.1L143.4 123.3L142.4 123.5L141.5 124L140.2 124.4L138.1 125.8L137.1 126.3L136 126.3L135.2 125.9L134.6 126.7L133.5 126.7L132.5 126.4L131.4 126.4L128.5 126.8L127.3 126.9L125.2 126.8L125.1 125.8L124.7 125.1L123.3 124.9L122.2 123.9L121.4 123.7L121 123L119.6 123.1L118.4 122.9L117.3 123L115.9 123.9Z","cx":137.5,"cy":102.5,"area":1788},"Chimborazo":{"d":"M91.4 175.6L90.5 175.5L89.1 174.7L88.3 174.3L87.6 173.9L87 173.3L85.7 171.4L84.9 170.9L84.4 170.3L84 169.5L83.3 169.1L82.8 167.4L85 166.2L86.5 164.7L87.3 163.5L87.6 162.5L87.3 161.7L87.1 160.8L88.2 155.4L87.9 154.1L87.8 152.7L88 150.9L88.1 149.7L88.7 149.1L90.7 148.6L92.8 147.2L93.6 145.9L94.1 144.8L94.2 143.7L94.1 142.3L94.2 141.3L94.4 140.3L94.1 139.1L93.5 138L93.2 137.1L94.1 135.9L95.4 135.1L96.6 134.8L97.7 135.2L99 136.1L99.8 136.6L100.8 137L103 137.5L104.1 137.5L105.1 137.3L106.6 137L108 137.2L108.8 136.6L109.5 135.5L110.5 135.7L111.5 136.4L112.8 136.8L113.7 137.3L114.6 137.6L114.9 138.6L114.8 139.7L115.1 141.8L115 143L114.3 143.7L113.3 144.3L112.6 144.9L112 145.7L111.5 146.2L111.2 147L111.3 148.6L111.6 149.7L112.2 150.5L112.3 151.5L112.6 152.8L110.8 155.2L109.7 156.9L109.6 157.9L110 158.5L110.7 159.1L110.8 160.7L111.4 162L110.7 162.7L109.5 163.5L109.1 164.2L108.8 165.3L108.9 167L109 168L108.3 168.5L107.7 169.5L107.5 170.5L105.8 171.9L105 171.5L99.7 172.1L98.2 172.5L97.1 172.9L96.1 173.8L95.4 174.4L94 175.2L92.6 175.5L91.4 175.6Z","cx":99.7,"cy":155.4,"area":818},"Bolívar":{"d":"M93.8 124.5L92.9 126.1L92.7 128.3L92 130.2L91.7 130.9L91.2 133L92.4 135.1L92.9 135.6L93.2 137.1L93.5 138L94.1 139.1L94.4 140.3L94.2 141.3L94.1 142.3L94.2 143.7L94.1 144.8L93.6 145.9L92.8 147.2L91.3 148.5L89.2 148.8L88.3 149.4L88 150.9L87.8 152.7L87.9 154.1L88.2 155L87.1 160.8L87.3 161.7L87.6 162.5L87.3 163.5L86.5 164.7L85 166.2L82.8 167.4L82.9 165.7L82.3 165L81.3 165.5L80 165.6L78.3 165.3L79 164L79.3 162.6L79.6 161.6L77.9 158.7L76.6 156.9L77.2 155.9L78.1 152.9L78.5 152L78.4 151L77.8 150L77.6 149L77.8 148.2L76.5 146L76 145L75.4 144.5L74.7 144.2L73.8 143.7L74.5 143.1L76 141.5L76.9 141.7L77.5 140.8L77.7 139.6L77.1 138.7L75.8 137.9L75.2 137.3L74.9 136.6L74.7 135.7L74.8 132.5L75.2 131.7L76 131.2L74.8 130.1L74.4 129.4L73 130.2L72.4 130.6L72.1 129.8L72.7 129.1L73.7 127.5L74.5 126.4L76.5 125.5L78.4 125.4L81.5 123.8L82.4 123.5L83.6 123.4L84.8 123.5L85.5 124.3L86.8 125.1L87.6 125.5L88.6 125.8L89.5 125.7L91.4 124.5L92.6 124.1L93.8 124.5Z","cx":83.8,"cy":142.1,"area":583},"Imbabura":{"d":"M137.8 60.7L136.5 62.4L136.2 63.2L136.9 63.6L136.1 64.8L135.3 65.9L134.6 66.4L133.8 66.9L132.3 68.4L127.5 66.9L126.2 67.2L125.3 68L124.6 68.4L122.7 69.3L121.6 69.5L120.5 69.6L119.4 69.2L118.6 68.8L117.1 67.6L116.2 67.2L115 68.1L115 66.9L114.9 66L114.5 65.3L112.7 64.9L110.5 65L108.3 65.4L106.8 65.7L104.6 65.9L103.6 66.2L102.7 66.1L98.5 65.2L97.5 65.1L93.9 65.5L92.2 66L91.4 66.2L90.2 66.3L88.9 65.9L87.8 64L88.9 63.8L90.5 61.3L91.4 60.4L91.9 59.8L92.3 59L92.8 58.4L94.1 57.5L95.1 57.3L96.3 57.7L97.8 57.9L99.1 58.2L100.3 58.5L101.2 59.2L102.1 59.5L103.1 58.9L103.8 58.1L105.2 56.3L106.6 54.8L107.1 54L108.8 52.7L109.6 52.5L110.7 52.6L111.7 52.3L112.2 51.8L112.3 50.6L111.9 49.9L110.8 48.5L110.4 47.7L110.1 46.4L108.6 43.7L109 42.9L110.2 42.7L111.2 42.1L111.5 41L111.5 38.7L112.9 39.2L114.5 39.3L115.3 39.7L116 40.4L117.9 41.6L119.2 42.7L120.2 43.9L121.3 45.8L123 47.9L123.8 50.3L123.8 51.9L124.1 53.4L124.6 54L126.2 54.3L127 54.9L127.8 55.1L130 55.5L131.9 56.6L133.6 57.8L135.6 58.9L136.8 60.2L137.8 60.7Z","cx":115.5,"cy":58,"area":653},"Cotopaxi":{"d":"M113.4 103.8L113.1 104.9L113.5 106.8L113.8 108.3L113.7 110L113.2 110.9L112.7 111.5L112.5 112.5L112.4 113.5L111.9 114L112 114.9L113 115.1L113.7 115.5L112.5 116.5L112 117.3L111.9 118.9L111.4 119.7L110.5 120.4L109.4 120.4L108.6 120L108 119.6L106.9 119.6L106.4 120.2L106.3 121.1L105.6 121.5L104.5 121.5L103.1 122.5L101.7 123L100.7 122.9L98.7 122.5L97.1 122.7L96.1 123L95 124L93.8 124.5L92.6 124.1L91.4 124.5L90.2 125.5L88.6 125.8L87.6 125.5L86.8 125.1L85.5 124.3L85 123.7L84.2 123.4L82.4 123.5L81.5 123.8L78.4 125.4L76.5 125.5L76.2 124.1L75.1 122.7L74.7 122.1L74.7 121.1L74.8 120L75.4 117.1L75.4 115.6L76 113.4L76.4 112.8L77.3 112L78.9 109.5L79.7 108.8L80.4 108.4L81.3 106.9L84.1 100.1L84.6 98.3L85.2 99.2L85.9 99.6L86.9 99.2L87.2 98.2L88.1 97.7L88.6 97.2L88.3 96.5L87.8 95.9L87.1 95.6L87.4 94.1L87.9 92.9L88.5 92.4L89.2 92.1L89.6 91.4L90 90.5L90.8 90.1L91.5 89.6L92 90.1L93.6 93L94.3 94.1L94.8 94.9L95.2 96.3L95.9 97.2L98.6 99.1L99.3 100.1L99.7 101L99.9 102.1L100.4 102.6L101.9 101.7L102.9 101.3L103.7 100.8L104.6 100.5L105.1 101L106.9 100.4L108 100.3L109 100.5L110.7 100.9L113.4 103.8Z","cx":94.2,"cy":111.1,"area":853},"Los Ríos":{"d":"M76.5 125.5L74.5 126.4L73.7 127.5L72.7 129.1L72.1 129.8L72.4 130.6L73 130.2L73.6 129.4L74.8 130.1L76 131L75.4 131.7L74.8 132.5L74.7 135.7L74.9 136.6L75.2 137.3L75.8 137.9L77.1 138.7L77.7 139.6L77.5 140.8L77.1 141.5L76 141.5L74.8 142.8L74.2 143.3L74.5 144.1L75.1 144.5L76 145L76.5 146L77.7 147.8L77.6 149L77.8 150L78.4 151L78.5 152L78.1 152.9L77.4 155.6L76.7 156.2L77.9 158.7L79.3 161L79.6 161.9L79 164L78.3 165.3L76.2 163.4L73.1 158.1L72.6 157.6L71.4 156.6L69.9 155.9L68 154.6L67.2 154.1L66.3 154L63.4 154.9L62 155.1L61 154.9L60.4 153.6L59.5 151.9L58.9 150.5L57.6 148.6L57.2 147.9L56.9 147L56.5 146.2L55.9 145.6L52.4 143.8L52.1 143.1L52.1 142L52.4 141L51.8 139.2L52 136.1L52.8 133.7L53.5 132.5L54.2 131.7L56.9 126.8L57.1 126L57.2 124.9L58.1 124.4L58.6 123.7L59.2 123.3L59.8 122.6L60 121.8L60.9 121.6L61.6 120.7L62.1 120.2L62.9 119.6L63.9 119.1L64.4 117.3L64.7 116.4L65.3 115.9L65.9 115.3L65.7 114.4L66.4 112.5L66.6 111.2L66.3 110.5L65.1 110.2L63.7 110.4L62.3 110.7L63.1 109L63.7 106.1L64.4 104.9L65.2 104.6L65.8 104.1L66.3 102.6L67.2 100.7L67.6 99.9L68.1 97.9L69.4 98L72.6 98L73.5 98.1L73.3 99.3L73.6 100.6L73.5 101.7L73.1 102.6L73.3 103.4L73.9 104L75 104.3L76.1 104.1L77 103.3L77.5 102.8L79.2 101.8L82.7 98.4L83.4 98L84.6 98.3L84.1 100.1L81.3 106.9L80.6 108L80 108.6L79.2 109.1L77.8 111.6L76.8 112.4L76 113.4L75.5 114.9L75.4 116.4L74.8 120L74.7 121.1L74.7 122.1L75.1 122.7L76.2 124.1L76.5 125.5Z","cx":67.9,"cy":131.1,"area":1015},"Pichincha":{"d":"M137 73.8L136.5 74.8L133 76.6L131.5 77.2L131.1 77.8L131 78.9L130.7 79.6L129.7 80.7L128.2 80.6L127.5 81L126.9 82.3L126 82.9L125 82.4L123.4 82.5L122.6 82.7L122.3 83.8L122.2 87.6L121.9 88.5L121.4 89.5L120.2 91.1L119.7 91.9L120.1 93.7L119.9 94.6L119.4 95.5L119.1 96.4L119.1 97.4L118.7 98.2L118.2 98.9L117.4 99.7L116.8 100.8L116.6 101.9L116.2 102.8L114.8 103.2L113.4 103.8L110.7 100.9L109.5 100.4L108 100.3L106.9 100.4L105.8 101L104.9 100.8L104.2 100.5L103.2 101.1L102.3 101.5L100.8 102.5L99.9 102.1L99.7 101L99.3 100.1L98.6 99.1L95.9 97.2L95.3 96.7L94.9 95.2L94.3 94.1L93.6 93L92.1 90.9L91.8 89.9L92.8 87.6L98.1 87.1L98.8 84.2L96.7 81.8L92.8 79.7L91.4 78.3L84 78.6L83.7 75.1L75.3 74.9L73 73.2L73.8 71.1L74.3 70.2L74.9 68.9L75.4 68.2L75.1 67.1L73.6 66L73.7 65.1L74.9 64.5L75.5 64.1L76.4 63.4L77.3 63L78.9 61.9L80 61.8L81 61.9L82.1 61.9L86.5 62.8L87.1 63.2L87.8 64L88.5 65.6L89.5 66.1L90.8 66.3L92.2 66L93.9 65.5L97.5 65.1L98.5 65.2L102.7 66.1L103.6 66.2L104.6 65.9L106.8 65.7L107.7 65.4L110.5 65L112.7 64.9L113.9 65L114.8 65.6L115 66.5L114.7 67.7L115.7 67.4L116.6 67.3L118 68.4L119.4 69.2L120.5 69.6L121.6 69.5L122.7 69.3L124.6 68.4L125.3 68L126.2 67.2L127.5 66.9L132.3 68.4L131.3 70.1L132 70.6L132.8 70.8L134 71.3L134.9 71.6L135.7 72.1L136.2 72.8L136.5 73.6Z","cx":105.5,"cy":79.6,"area":1334},"Santo Domingo":{"d":"M91.5 89.6L90.8 90.1L90 90.5L89.6 91.1L89.3 91.9L88.5 92.4L87.9 92.9L87.4 94.1L87 94.8L87.8 95.9L88.3 96.5L88.6 97.2L88.1 97.7L87.2 98.2L86.9 99.2L86.2 99.6L85.2 99.2L84.6 98.3L83.8 98L82.7 98.4L79.6 101.5L78.1 102.4L77 103.3L76.5 103.8L75.5 104.3L74.4 104.2L73.5 103.7L73.2 103L73.5 101.7L73.6 100.6L73.3 99.3L73.7 98.6L72.6 98L70.3 98.1L68.1 97.9L68.8 97L69.3 95.8L69.4 94.5L70.8 92.4L71.2 91.2L70.9 83.7L70.8 82.6L69.4 82.6L67.7 82.1L66.3 80.9L65.3 79.6L64.4 79L63.8 78.5L63 77.7L62.8 76.9L63 76.1L64.1 75.7L65 75.9L67.6 76.2L68.8 76.5L69.5 76.9L70.6 76.8L69.8 76.2L69.3 75.4L70.1 74.9L71.6 74.5L72.7 73.6L75.3 74.9L83.7 75.1L84 78.6L91.4 78.3L92.8 79.7L96.7 81.8L98.8 84.2L98.1 87.1L92.8 87.6L91.5 89.6Z","cx":80.2,"cy":87,"area":560}},"galapagos":{"d":"M58.2 50L58.9 50.5L58 50.9L56.7 50.4L58 50.1ZM47 48.7L46.7 49.5L46.1 50.1L45.2 49.9L45 49.1L45.3 48.2L46.4 48.3L47 48.7ZM63.7 39.8L64.6 40.3L64.3 41L63.8 41.5L62.8 42L62.5 42.7L62 43.4L61.3 43.7L60.3 44L59.4 43.7L58.7 43.4L59.7 42.6L60.1 41.9L61.1 41.5L61.5 40.8L62 40.3L62.7 40L63.6 39.7ZM49.9 37.5L49.8 38.7L49.8 39.7L49.2 40.4L48 40.7L47.4 41.3L46.5 41.1L45.8 40.7L45.4 40.1L44.6 39.9L44.4 38.8L44.7 38L45.1 37.4L45.9 37.1L46.9 37L48.4 36.8L49.1 37.2L49.9 37.5ZM31 36.1L29.7 36.7L28.8 36.5L28 36.2L27.4 35.7L27.1 35L26.7 33.7L28.2 33.6L29.5 33.1L30.7 33.6L31 34.8L31 36.1ZM44.1 33.5L43.8 34.4L43.1 34.8L41.3 34.6L40.5 34.2L39.8 33.7L39.2 33.3L39.9 32.4L40.2 31.4L41.1 31.6L42.1 32L43 32.2L43.8 33.1ZM40.2 40.5L39.9 41.2L39.4 42.7L38.9 43.5L38.4 44.2L37.4 44.1L36.6 44.6L34.8 45.2L32.8 45L31 45L30.4 44.5L30.1 43.8L29.4 43.1L30 41.7L32.3 40.1L33 39.6L33.8 39.4L34.5 39.7L35.1 39.3L35.5 38.6L35.4 37.7L34.4 37.1L33.7 36.1L33.6 35.1L33 34.7L31.7 33.9L31.4 33L30.9 32.4L30.9 31.4L30.8 30.4L30.6 29.5L29.8 29.2L28.7 29.8L27.8 29.3L29.1 28.3L29.5 27.4L30.5 27.3L31.2 26.9L32.2 26.9L32.6 27.9L33 28.7L33.7 29.1L34.1 29.9L34.4 32.4L35.2 33.2L35.6 33.9L37.2 34.9L37.6 35.6L38 36.6L37.5 37.9L37.9 38.6L38.9 38.9L39.5 39.5L40.2 40.5ZM44.9 24.6L44.4 23.8L45 23.4L46.1 23.6L46.4 24.4L45.8 24.9L44.9 24.6ZM40.4 18.8L41.1 19.2L41 20.4L40.3 20.1L40.3 19.1ZM24.4 7.4L24.5 7.4L24.6 7.5L24.5 7.6L24.5 7.6L24.4 7.6L24.3 7.5L24.3 7.4L24.4 7.4ZM24.4 7.2L24.5 7.2L24.4 7.3L24.4 7.2ZM21.4 3.1L21.5 3L21.6 3.1L21.6 3.2L21.5 3.2L21.4 3.1ZM53.6 23.7L53.7 23.7L53.8 23.7L53.9 23.9L53.9 24.2L53.8 24.3L53.8 24.1L53.7 24.1L53.5 24.2L53.5 24.3L53.4 24.2L53.3 24L53.4 23.8L53.6 23.7Z","cx":44.9,"cy":36.7,"area":148}};

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 7 · TEMA 2 — "Crecimiento de la poblacion del Ecuador" — 11 anos
// D.C.D. CS.3.2.16 · libro pp. 79-82 · cuaderno pp. 71-74
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — la tabla "Evolucion demografica del Ecuador en el tiempo" (p. 80) y su
//        grafico de barras. Los ocho pares ano/habitantes son TEXTUALES del
//        libro; no se anade ni se redondea ninguno en el banco.
//
// ⚠ El eje esta rotulado en MILLONES y la tabla en habitantes: relacionar
//   "6 521 700" con "6,5 millones" es parte del ejercicio, no un descuido.
//
// ⚠ Nada de verde ni rojo antes de ¡VERIFICAR!: la barra sin tocar va en ambar
//   (por responder) y la ya movida en azul (respondida).
// ─────────────────────────────────────────────────────────────────────────────

// El cuadro celeste del enunciado, igual en las tres rondas.
const J9_L7T2_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// ═════════════════════════════════════════════════════════════════════════════
// R1 — LA TORRE DEL CENSO · se ESTIRA la punta de cada barra hasta su altura
// ═════════════════════════════════════════════════════════════════════════════
// Los ocho censos de la p. 80. La ronda reparte CUATRO y los ordena por ano.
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

// El eje llega a 18 millones, como el del libro, y se mueve de medio en medio.
const J9_L7T2_TOPE = 18000000;      // alto del eje
const J9_L7T2_PASO = 500000;        // una muesca = medio millon
const J9_L7T2_MUESCAS = J9_L7T2_TOPE / J9_L7T2_PASO;   // 36
const J9_L7T2_PLOT = 250;           // alto del area de barras, en px del lienzo
// Se acepta la muesca justa y la de al lado: el eje se lee a ojo, no con regla.
const J9_L7T2_TOLERA = 1;

function j9T2Muesca(hab) { return Math.round(hab / J9_L7T2_PASO); }
// 13 muescas → "6,5 millones" (coma decimal, como escribe el libro).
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
  // Ambar = por responder · azul = respondida. El juicio llega con el revelado.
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
      {/* La altura correcta, solo despues de verificar y solo si no la acerto. */}
      {verificado && !ok && (
        <div data-qa={`buena-${censo.id}`} style={{ position: "absolute", left: -6, right: -6, bottom: altoBueno - 2, height: 4, borderRadius: 2, background: "#2ecc8f", boxShadow: "0 0 12px rgba(46,204,143,0.9)" }} />
      )}
      <div data-qa={`barra-${censo.id}`} data-muescas={muescas}
        style={{ position: "absolute", bottom: 0, width: 38, height: Math.max(alto, 3), borderRadius: "6px 6px 0 0", background: relleno, border: `2px solid ${borde}`, borderBottom: "none", boxSizing: "border-box", transition: verificado ? "height 0.25s" : "none" }} />
      {/* El mango: se agarra la punta y se sube o se baja. */}
      {!verificado && (
        <div data-qa={`mango-${censo.id}`} onPointerDown={(e) => onGrab(e, censo.id)}
          style={{ position: "absolute", bottom: Math.max(alto, 3) - 9, width: 48, height: 18, borderRadius: 9, background: "rgba(252,233,168,0.95)", border: "2px solid #c98a1e", boxSizing: "border-box", cursor: "ns-resize", touchAction: "none", boxShadow: "0 2px 6px rgba(0,0,0,0.45)" }} />
      )}
      {/* Lo que marca la barra ahora mismo, para poder compararlo con la tabla. */}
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
  const [alturas, setAlturas] = useStateG({});     // id → muescas
  const [verificado, setVerificado] = useStateG(false);
  const plotRef = useRefG(null);
  const arrastre = useRefG(null);

  const tocadas = censos.filter((c) => alturas[c.id] !== undefined).length;
  const esOk = (c) => Math.abs((alturas[c.id] === undefined ? -99 : alturas[c.id]) - j9T2Muesca(c.hab)) <= J9_L7T2_TOLERA;

  // El hueco no se queda mudo: hasta que las cuatro esten levantadas, ¡VERIFICAR!
  // esta apagado y el panel dice cuantas faltan.
  useEffectG(() => {
    if (verificado) return;
    listo(tocadas < censos.length ? "faltan" : null);
  }, [tocadas, verificado]);

  function desdeY(clientY) {
    const r = plotRef.current.getBoundingClientRect();
    // El lienzo va escalado con transform, asi que se mide sobre el rect real.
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

  // Las rayas del eje: una rotulada cada 3 millones.
  const rayas = [];
  for (let m = 0; m <= J9_L7T2_MUESCAS; m += 1) {
    const y = (m / J9_L7T2_MUESCAS) * J9_L7T2_PLOT;
    const gorda = m % 6 === 0;
    rayas.push(
      <div key={m} style={{ position: "absolute", left: 0, right: 0, bottom: y, height: gorda ? 1.5 : 1, background: gorda ? "rgba(255,255,255,0.22)" : "rgba(255,255,255,0.07)" }} />
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 50, boxSizing: "border-box", gap: 12 }}>
      <div style={J9_L7T2_ENUN}>
        Cada barra tiene que llegar a los habitantes que tuvo el Ecuador ese año.
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        {/* ── El grafico ── */}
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

        {/* ── La tabla del libro ── */}
        <div style={{ width: 154, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "8px 8px 6px" }}>
          <div className="ed-label" style={{ fontSize: 10, color: "rgba(255,255,255,0.75)", marginBottom: 6, textAlign: "center" }}>Censos del Ecuador</div>
          {censos.map((c) => (
            <div key={c.id} data-qa={`fila-${c.id}`} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 6, padding: "6px 7px", marginBottom: 5, borderRadius: 8, background: "rgba(255,255,255,0.07)" }}>
              <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 12, fontWeight: 700, color: "#fce9a8" }}>{c.anio}</span>
              <span style={{ fontFamily: "var(--ed-font-mono)", fontSize: 11.5, color: "#fff" }}>{j9Num(c.hab)}</span>
            </div>
          ))}
          {!verificado && (
            <div data-qa="aviso" style={{ marginTop: 6, padding: "5px 6px", borderRadius: 8, background: "rgba(242,194,96,0.16)", border: "1px solid rgba(242,194,96,0.45)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, lineHeight: 1.25, color: "#f2c260", textAlign: "center" }}>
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
// Las 24 cifras salen del mapa "Poblacional total por provincias" de la p. 79.
// ⚠ COMPROBADAS CONTRA EL PROPIO LIBRO: con estas cifras, Guayas da 25,9 %,
//   Pichincha 18,2 % y Manabi 9,4 %, que son los numeros que la p. 80 escribe
//   con letras. Si alguien cambia una cifra, ese cuadre se rompe y la sonda lo
//   canta.
// La FRANJA de cada provincia no se copia del color del mapa: se calcula con la
// leyenda del libro (su parte del total del pais), que es de donde sale el color.
const J9_L7T2_PROV = {
  "Esmeraldas": 553900, "Carchi": 172828, "Imbabura": 469879, "Pichincha": 3089473,
  "Sucumbíos": 199014, "Santo Domingo": 492969, "Manabí": 1592840, "Napo": 131675,
  "Orellana": 182166, "Cotopaxi": 470210, "Tungurahua": 563532, "Los Ríos": 898652,
  "Pastaza": 111915, "Bolívar": 199078, "Santa Elena": 385735, "Chimborazo": 471933,
  "Guayas": 4391923, "Cañar": 227578, "Morona Santiago": 192508, "Azuay": 801609,
  "El Oro": 714592, "Zamora Chinchipe": 110973, "Loja": 485421, "Galápagos": 28583,
};
const J9_L7T2_PAIS = Object.keys(J9_L7T2_PROV).reduce((a, k) => a + J9_L7T2_PROV[k], 0);
// Las cuatro franjas de la leyenda de la p. 79, en su orden y con sus azules.
const J9_L7T2_FRANJAS = [
  { id: 0, rotulo: "Menos del 3 %",             color: "#cfe6f7", tinta: "#123" },
  { id: 1, rotulo: "Del 3 % a menos del 6 %",   color: "#8fc5e8", tinta: "#123" },
  { id: 2, rotulo: "Del 6 % a menos del 10 %",  color: "#3f6fd0", tinta: "#fff" },
  { id: 3, rotulo: "10 % o más",                color: "#10233f", tinta: "#fff" },
];


function j9T2Franja(hab) {
  const pc = (hab * 100) / J9_L7T2_PAIS;
  return pc < 3 ? 0 : pc < 6 ? 1 : pc < 10 ? 2 : 3;
}
// El limite de cada franja en PERSONAS. Es la misma leyenda del libro, dicha en
// habitantes: sin esto, un chico de 11 anos tendria que sacar porcentajes de
// diecisiete millones de cabeza y la ronda seria irresoluble.
function j9T2Tope(f) { return Math.round((J9_L7T2_PAIS * [3, 6, 10][f]) / 100); }

// ⚠ FUERA del componente de la ronda: dentro, React remonta las 24 provincias
//   en cada toque y el mapa va a tirones.
function J9T2Mapa({ pintado, objetivo, sel, verificado, onTocar }) {
  const M = J9_EC_MAPA;
  const nombres = Object.keys(M.piezas);
  function relleno(n) {
    const f = pintado[n];
    if (f !== undefined) return J9_L7T2_FRANJAS[f].color;
    return objetivo.indexOf(n) >= 0 ? "rgba(255,255,255,0.10)" : "rgba(255,255,255,0.045)";
  }
  return (
    <div style={{ position: "relative", width: M.w, height: M.h }}>
      <svg width={M.w} height={M.h} style={{ display: "block", overflow: "visible" }}>
        {nombres.map((n) => {
          const es = objetivo.indexOf(n) >= 0;
          return (
            <path key={n} d={M.piezas[n].d} data-qa={`prov-${n}`}
              onPointerDown={() => onTocar(n)}
              fill={relleno(n)}
              stroke={sel === n ? "#fce9a8" : (es ? "rgba(242,194,96,0.75)" : "rgba(255,255,255,0.22)")}
              strokeWidth={sel === n ? 2.4 : (es ? 1.6 : 0.7)}
              strokeDasharray={es && pintado[n] === undefined && !verificado ? "3 2" : "none"}
              style={{ cursor: "pointer" }} />
          );
        })}
      </svg>
      {/* El recuadro de Galapagos, como en el mapa del libro. */}
      <div style={{ position: "absolute", left: 0, top: 6, width: M.wg, height: M.hg, border: "1px solid rgba(255,255,255,0.3)", borderRadius: 6 }}>
        <svg width={M.wg} height={M.hg} style={{ display: "block" }}>
          {/* ⚠ Galapagos va en su recuadro, pero se comporta IGUAL que las del
              continente: mismo punteado cuando toca pintarla y misma marca al
              verificar. Si no, es la unica provincia que no avisa de que entra
              en el ejercicio. */}
          <path d={M.galapagos.d} data-qa="prov-Galápagos" onPointerDown={() => onTocar("Galápagos")}
            fill={relleno("Galápagos")} stroke={sel === "Galápagos" ? "#fce9a8" : (objetivo.indexOf("Galápagos") >= 0 ? "rgba(242,194,96,0.75)" : "rgba(255,255,255,0.22)")}
            strokeWidth={sel === "Galápagos" ? 2.2 : (objetivo.indexOf("Galápagos") >= 0 ? 1.6 : 1.2)}
            strokeDasharray={objetivo.indexOf("Galápagos") >= 0 && pintado["Galápagos"] === undefined && !verificado ? "3 2" : "none"}
            style={{ cursor: "pointer" }} />
        </svg>
      </div>
      {/* Las marcas del revelado van en divs, no dentro del SVG: asi las ve el
          medidor de solapes y se pueden leer encima del mapa. */}
      {verificado && objetivo.map((n) => {
        // La de Galapagos se coloca sobre su recuadro (left 0, top 6).
        const pz = n === "Galápagos" ? { cx: M.galapagos.cx, cy: M.galapagos.cy + 6 } : M.piezas[n];
        if (!pz) return null;
        const ok = pintado[n] === j9T2Franja(J9_L7T2_PROV[n]);
        const puesta = pintado[n] !== undefined;
        return (
          <div key={n} data-qa={`marca-${n}`} style={{ position: "absolute", left: pz.cx - 9, top: pz.cy - 9, width: 18, height: 18, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 900, background: "rgba(0,0,0,0.72)", color: ok ? "#2ecc8f" : (puesta ? "#ff6b6b" : "#f2c260"), border: `2px solid ${ok ? "#2ecc8f" : (puesta ? "#ff6b6b" : "#f2c260")}` }}>{ok ? "✓" : "✗"}</div>
        );
      })}
    </div>
  );
}

function L7T2R2Mapa({ onSolve, verifyRef, onClear, listo }) {
  const [objetivo] = useStateG(() => {
    // Reparto por franjas: si se sacaran seis al azar saldrian casi siempre
    // seis de la franja mas poblada de provincias (16 de 24) y la ronda seria
    // pintar seis veces el mismo color.
    const porFranja = [[], [], [], []];
    Object.keys(J9_L7T2_PROV).forEach((n) => porFranja[j9T2Franja(J9_L7T2_PROV[n])].push(n));
    const grandes = porFranja[2].concat(porFranja[3]);
    const saca = (pool, k, key, cap) => { const i = j9PickIdx(pool, k, key); j9Commit(key, i, cap); return i.map((x) => pool[x]); };
    return j9Shuffle(
      saca(porFranja[0], 3, "j9-l7t2-r2a", 6)
        .concat(saca(porFranja[1], 2, "j9-l7t2-r2b", 3))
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
    if (objetivo.indexOf(sel) < 0) return;   // las de contexto no se pintan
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

  const elegida = sel ? { n: sel, hab: J9_L7T2_PROV[sel], es: objetivo.indexOf(sel) >= 0 } : null;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 50, boxSizing: "border-box", gap: 10 }}>
      <div style={J9_L7T2_ENUN}>
        Cada provincia marcada tiene que quedar con la franja de población que le toca.
      </div>

      <div style={{ display: "flex", gap: 6, alignItems: "flex-start" }}>
        <J9T2Mapa pintado={pintado} objetivo={objetivo} sel={sel} verificado={verificado} onTocar={tocar} />

        <div style={{ width: 196, boxSizing: "border-box", borderRadius: 12, border: "1.5px solid rgba(242,194,96,0.35)", background: "rgba(0,0,0,0.3)", padding: "7px 8px" }}>
          {/* Lo que dice la provincia tocada: su nombre y sus habitantes. */}
          <div data-qa="ficha" style={{ minHeight: 40, borderRadius: 8, background: "rgba(255,255,255,0.08)", padding: "5px 7px", marginBottom: 7, textAlign: "center" }}>
            {elegida ? (
              <div>
                <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, color: elegida.es ? "#fce9a8" : "rgba(255,255,255,0.75)" }}>{elegida.n}</div>
                <div style={{ fontFamily: "var(--ed-font-mono)", fontSize: 12, color: "#fff" }}>{j9Num(elegida.hab)} habitantes</div>
              </div>
            ) : (
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.3, color: "rgba(255,255,255,0.65)", paddingTop: 4 }}>Toca una provincia del mapa</div>
            )}
          </div>

          <div className="ed-label" style={{ fontSize: 9.5, color: "rgba(255,255,255,0.7)", marginBottom: 4 }}>Población del Ecuador</div>
          {J9_L7T2_FRANJAS.map((f) => {
            const activa = elegida && elegida.es && pintado[elegida.n] === f.id;
            return (
              <button key={f.id} data-qa={`franja-${f.id}`} onClick={() => pintar(f.id)} disabled={verificado || !elegida || !elegida.es}
                style={{ display: "flex", alignItems: "center", gap: 6, width: "100%", textAlign: "left", marginBottom: 4, padding: "4px 6px", borderRadius: 8, boxSizing: "border-box", background: activa ? "rgba(242,194,96,0.22)" : "rgba(255,255,255,0.06)", border: activa ? "1.5px solid #fce9a8" : "1.5px solid rgba(255,255,255,0.14)", cursor: verificado || !elegida || !elegida.es ? "default" : "pointer", opacity: verificado || !elegida || !elegida.es ? 0.45 : 1 }}>
                <span style={{ width: 16, height: 16, borderRadius: 4, flex: "0 0 auto", background: f.color, border: "1px solid rgba(255,255,255,0.4)" }} />
                <span style={{ flex: 1 }}>
                  <span style={{ display: "block", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, color: "#fff", lineHeight: 1.15 }}>{f.rotulo}</span>
                  <span style={{ display: "block", fontFamily: "var(--ed-font-mono)", fontSize: 9, color: "rgba(255,255,255,0.72)" }}>
                    {f.id === 0 ? `menos de ${j9Num(j9T2Tope(0))}` : f.id === 3 ? `${j9Num(j9T2Tope(2))} o más` : `de ${j9Num(j9T2Tope(f.id - 1))} a ${j9Num(j9T2Tope(f.id))}`}
                  </span>
                </span>
              </button>
            );
          })}

          {!verificado ? (
            <div data-qa="aviso" style={{ marginTop: 5, padding: "4px 6px", borderRadius: 8, background: "rgba(242,194,96,0.16)", border: "1px solid rgba(242,194,96,0.45)", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 10.5, color: "#f2c260", textAlign: "center" }}>
              {puestas < objetivo.length ? (objetivo.length - puestas === 1 ? "Te falta 1 provincia" : `Te faltan ${objetivo.length - puestas} provincias`) : "Ya puedes verificar"}
            </div>
          ) : (
            <div data-qa="revelado" style={{ marginTop: 5, maxHeight: 74, overflow: "hidden" }}>
              {objetivo.filter((n) => pintado[n] !== j9T2Franja(J9_L7T2_PROV[n])).map((n) => (
                <div key={n} style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 3, padding: "3px 5px", borderRadius: 7, background: "#1f9d57", border: "1.5px solid #7df0b4" }}>
                  <span style={{ width: 12, height: 12, borderRadius: 3, flex: "0 0 auto", background: J9_L7T2_FRANJAS[j9T2Franja(J9_L7T2_PROV[n])].color, border: "1px solid rgba(255,255,255,0.6)" }} />
                  <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#eafff4", lineHeight: 1.1 }}>{n} va en {J9_L7T2_FRANJAS[j9T2Franja(J9_L7T2_PROV[n])].rotulo}</span>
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
// R3 — LAS DIEZ DEL 2022 · se ORDENAN cuatro causas por su cifra de 2022
// ═════════════════════════════════════════════════════════════════════════════
// La tabla "Principales causas de defuncion" de la p. 82, con sus dos columnas.
// ⚠ "Otras causas" (43 033 / 38 885) se queda FUERA del banco: no es una causa,
//   es el cajon de sastre de la tabla, y puesta a competir ganaria siempre.
// ⚠ La columna de 2021 NO sobra: es lo que hace pensar. El COVID-19 era la
//   primera en 2021 y en 2022 cae a la novena; quien ordene mirando la columna
//   vieja se equivoca, y de eso se trata.
const J9_L7T2_CAUSAS = [
  { id: "corazon",  rotulo: "Enfermedades del corazón",      a2021: 13129, a2022: 13508 },
  { id: "diabetes", rotulo: "Diabetes Mellitus",             a2021: 5564,  a2022: 5051 },
  { id: "cerebro",  rotulo: "Enfermedades cerebrovasculares", a2021: 5099, a2022: 4970 },
  { id: "agres",    rotulo: "Agresiones (homicidios)",       a2021: 1332,  a2022: 4451 },
  { id: "hiper",    rotulo: "Enfermedades hipertensivas",    a2021: 4082,  a2022: 4093 },
  { id: "gripe",    rotulo: "Influenza y neumonía",          a2021: 4353,  a2022: 3893 },
  { id: "transito", rotulo: "Accidentes de tránsito",        a2021: 3279,  a2022: 3593 },
  { id: "urinario", rotulo: "Enfermedades del sistema urinario", a2021: 2688, a2022: 2877 },
  { id: "covid",    rotulo: "COVID-19",                      a2021: 16610, a2022: 2835 },
  { id: "higado",   rotulo: "Cirrosis y otras enfermedades del hígado", a2021: 2481, a2022: 2719 },
];
const J9_L7T2_PUESTOS = ["1.ª", "2.ª", "3.ª", "4.ª"];

// El fantasma del arrastre va en position:fixed sobre el body: el lienzo esta
// escalado con transform y, dentro, se despegaria del dedo.
function J9T2Fantasma({ x, y, children }) {
  return (
    <PortalToBody>
      <div style={{ position: "fixed", left: x, top: y, width: 106, transform: "translate(-50%, -50%)", zIndex: 1200, pointerEvents: "none", opacity: 0.95, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.55))" }}>{children}</div>
    </PortalToBody>
  );
}

// ⚠ FUERA del componente de la ronda: dentro, se remonta en cada pointermove.
function J9T2Ficha({ causa, enMano, apagada, onTomar }) {
  return (
    <div data-qa={`ficha-${causa.id}`} onPointerDown={onTomar}
      style={{ width: 106, boxSizing: "border-box", borderRadius: 10, padding: "5px 6px", textAlign: "center", cursor: apagada ? "default" : "grab", touchAction: "none",
        background: enMano ? "rgba(242,194,96,0.28)" : "rgba(255,255,255,0.08)",
        border: enMano ? "2px solid #fce9a8" : "1.5px solid rgba(242,194,96,0.45)",
        opacity: apagada ? 0.25 : 1 }}>
      <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.15, color: "#fff", minHeight: 33 }}>{causa.rotulo}</div>
      <div style={{ marginTop: 3, fontFamily: "var(--ed-font-mono)", fontSize: 9, color: "rgba(255,255,255,0.6)" }}>2021 · {j9Num(causa.a2021)}</div>
      <div style={{ fontFamily: "var(--ed-font-mono)", fontSize: 11, fontWeight: 700, color: "#fce9a8" }}>2022 · {j9Num(causa.a2022)}</div>
    </div>
  );
}

function L7T2R3Puestos({ onSolve, verifyRef, onClear, listo }) {
  const [causas] = useStateG(() => {
    const idx = j9PickIdx(J9_L7T2_CAUSAS, 4, "j9-l7t2-r3");
    j9Commit("j9-l7t2-r3", idx, 6);
    return j9Shuffle(idx.map((i) => J9_L7T2_CAUSAS[i]));
  });
  // El orden bueno: de mas a menos muertes en 2022.
  const bueno = causas.slice().sort((a, b) => b.a2022 - a.a2022).map((c) => c.id);
  const [puestos, setPuestos] = useStateG([null, null, null, null]);
  const [mano, setMano] = useStateG(null);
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
    setPuestos((p) => {
      const q = p.map((x) => (x === mano ? null : x));
      q[i] = mano;
      return q;
    });
    setMano(null);
  }
  function tomar(e, id) {
    if (verificado) return;
    e.preventDefault();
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
      // Si no cayo en un hueco, la ficha se queda EN LA MANO para poder tocarlo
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

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start", paddingTop: 50, boxSizing: "border-box", gap: 12 }}>
      <div style={J9_L7T2_ENUN}>
        Las cuatro tienen que quedar de la que causó más muertes en 2022 a la que menos.
      </div>

      <div style={{ display: "flex", gap: 8 }}>
        {J9_L7T2_PUESTOS.map((rot, i) => {
          const id = puestos[i], c = id ? deId(id) : null;
          const ok = verificado && id === bueno[i];
          return (
            <div key={i} style={{ width: 106 }}>
              <div className="ed-label" style={{ fontSize: 10, textAlign: "center", marginBottom: 3, color: "#fce9a8" }}>{rot}</div>
              <div ref={(el) => { huecosRef.current[i] = el; }} data-qa={`hueco-${i}`} onPointerUp={() => soltarEn(i)}
                onClick={() => { if (!mano && id && !verificado) { setPuestos((p) => { const q = p.slice(); q[i] = null; return q; }); setMano(id); } }}
                style={{ height: 86, borderRadius: 10, boxSizing: "border-box", display: "flex", alignItems: "center", justifyContent: "center",
                  border: verificado ? `2.5px solid ${ok ? "#2ecc8f" : "#ff6b6b"}` : (mano ? "2.5px dashed #4fd8ff" : "2px dashed rgba(242,194,96,0.5)"),
                  background: verificado ? (ok ? "rgba(46,204,143,0.16)" : "rgba(255,107,107,0.14)") : (mano ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.25)") }}>
                {c ? <J9T2Ficha causa={c} enMano={false} apagada={false} onTomar={() => {}} /> : <span style={{ fontSize: 20, color: "rgba(255,255,255,0.25)" }}>+</span>}
              </div>
              {verificado && !ok && (
                <div data-qa={`buena-${i}`} style={{ marginTop: 3, padding: "3px 5px", borderRadius: 7, background: "#1f9d57", border: "1.5px solid #7df0b4", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, lineHeight: 1.1, color: "#eafff4", textAlign: "center" }}>
                  Va {J9_L7T2_CAUSAS.find((x) => x.id === bueno[i]).rotulo}
                </div>
              )}
              {verificado && ok && (
                <div data-qa={`marca-${i}`} style={{ marginTop: 3, textAlign: "center", fontSize: 15, fontWeight: 900, color: "#2ecc8f" }}>✓</div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ display: "flex", gap: 8, minHeight: 86 }}>
        {causas.map((c) => {
          const colocada = puestos.indexOf(c.id) >= 0;
          if (colocada) return <div key={c.id} style={{ width: 106 }} />;
          return <J9T2Ficha key={c.id} causa={c} enMano={mano === c.id} apagada={verificado}
            onTomar={(e) => tomar(e, c.id)} />;
        })}
      </div>

      {raton && enMano && (
        <J9T2Fantasma x={raton.x} y={raton.y}><J9T2Ficha causa={enMano} enMano apagada={false} onTomar={() => {}} /></J9T2Fantasma>
      )}
    </div>
  );
}

// ── Las tres rondas del Libro 7 · Tema 2 ─────────────────────────────────────
// 4 + 6 + 4 = 14 crudas; el motor las escala y una partida perfecta da 10 ⭐.
const L7T2_ROUNDS = [
  { C: L7T2R1Torre, max: 4, verify: true, lento: true,
    bubble: ["Agarra la punta de cada barra", "y súbela o bájala."].join(String.fromCharCode(10)) },
  { C: L7T2R2Mapa, max: 6, verify: true, lento: true,
    bubble: ["Toca una provincia y luego", "toca la franja que le toca."].join(String.fromCharCode(10)) },
  { C: L7T2R3Puestos, max: 4, verify: true, lento: true,
    bubble: ["Arrastra cada ficha a su puesto.", "También vale tocarla y tocar el hueco."].join(String.fromCharCode(10)) },
];

function J9Game({ app, setApp, go, rounds }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];
  const catLabel = app.currentCatLabel || CAT_LABEL;
  const ROUNDS = rounds || L4T3_ROUNDS;
  const TOTAL = ROUNDS.length;
  // ⚠ LA NOTA SIEMPRE ES SOBRE 10 (autora, 2026-12-08). Cada tema reparte lo
  //   suyo por dentro —12 el Libro 4, 9 el 8, 9 y 11 los del 9— y eso se
  //   convertía en un reporte que decía "3 ⭐" sin decir sobre cuánto. El motor
  //   suma el `max` de cada ronda y escala el total; en una partida perfecta
  //   da 10 exacto, porque 10·CRUDO/CRUDO = 10.
  const CRUDO = ROUNDS.reduce((a, r) => a + (typeof r.max === "number" ? r.max : 1), 0) || TOTAL;
  const aDiez = (crudas) => Math.round((crudas * 10) / CRUDO);
  const [round, setRound] = useStateG(0);
  const [stars, setStars] = useStateG(0);
  const [log, setLog] = useStateG([]);
  const [elapsed, setElapsed] = useStateG(0);
  const [feedback, setFeedback] = useStateG(null);
  const [feedbackMsg, setFeedbackMsg] = useStateG("");
  const [confirmingExit, setConfirmingExit] = useStateG(false);
  const [confirmingRestart, setConfirmingRestart] = useStateG(false);
  const [rk, setRk] = useStateG(0);
  const [busy, setBusy] = useStateG(false);
  // Lo que la ronda quiera decir por el bocadillo (acuses del tipo "Elegiste Quito").
  // Si no dice nada, el bocadillo lleva el CÓMO fijo de la ronda.
  const [dice, setDice] = useStateG(null);
  // La ronda que tenga algo que borrar pasa aquí su función; si no, no hay botón.
  const [limpiar, setLimpiar] = useStateG(null);
  // Si la ronda pide esperar, ¡VERIFICAR! se apaga y el texto dice qué falta.
  const [falta, setFalta] = useStateG(null);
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
    // Lo que SUBE la nota de 10 con esta ronda (puede no ser el mismo número
    // que repartió la ronda por dentro: 3 de 9 son 3, pero 6 de 9 son 7).
    const g10 = aDiez(newStars) - aDiez(stars);
    setLog(newLog); setStars(newStars);
    if (g10 > 0) setApp((s) => ({ ...s, stars: (s.stars || 0) + g10 }));
    // ⚠ El revelado dura MÁS SOLO EN LAS RONDAS QUE LO PIDEN, con  en su
    //   entrada del arreglo de rondas. Lo decidió así la autora el 2026-11-24: subirlo a
    //   todas alargaba partidas que ya estaban bien. Normal: 2 s acertando y 3,4 s
    //   fallando. Lenta: 4 s y 5,6 s.
    const lento = !!(ROUNDS[round] && ROUNDS[round].lento);
    const showFbAt = lento ? (isCorrect ? 1200 : 2600) : (isCorrect ? 900 : 2400);
    const advanceAt = showFbAt + (lento ? (isCorrect ? 2800 : 3000) : (isCorrect ? 1100 : 1000));
    // ⚠ En "¡UPS!" NUNCA se muestran estrellas, aunque la ronda haya dado algunas.
    setTimeout(() => { setFeedback(isCorrect ? "ok" : "err"); setFeedbackMsg(isCorrect ? `+${g10} ⭐` : ANIMOS[round % ANIMOS.length]); }, showFbAt);
    setTimeout(() => {
      setFeedback(null); setFeedbackMsg("");
      // ⚠ Aquí, NO en un efecto con [round]: un efecto del padre corre después del efecto
      // del hijo y le borraba a la ronda recién montada su bocadillo y su botón BORRAR.
      setDice(null); setLimpiar(null); setFalta(null);
      if (round + 1 < TOTAL) { setRound((r) => r + 1); advancing.current = false; setBusy(false); }
      else {
        const solved = newLog.filter((e) => e.isCorrect).length;
        setApp((s) => ({ ...s, stars: aDiez(newStars), lastResult: { category: catLabel, solved, total: TOTAL, time: Math.floor((Date.now() - started.current) / 1000), starsEarned: aDiez(newStars), starsMax: 10, log: newLog } }));
        if (typeof incrementGamesCompleted === "function") incrementGamesCompleted();
        go("results");
      }
    }, advanceAt);
  }

  function confirmRestart() {
    setConfirmingRestart(false); advancing.current = false; setBusy(false);
    setRound(0); setStars(0); setLog([]); setFeedback(null); setFeedbackMsg(""); setRk((k) => k + 1);
    setDice(null); setLimpiar(null); setFalta(null);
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

      <div style={{ position: "absolute", top: 52, left: "50%", transform: "translateX(-50%)", display: "flex", alignItems: "center", gap: 8 }}>
        <span className="ed-label" style={{ color: "rgba(255,255,255,0.7)", fontSize: 11 }}>Ronda</span>
        {Array.from({ length: TOTAL }).map((_, i) => {
          const done = i < log.length, ok = done && log[i] && log[i].isCorrect;
          return <div key={i} style={{ width: 11, height: 11, borderRadius: "50%", background: done ? (ok ? "#fce9a8" : "#ff6b6b") : (i === round ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.2)"), boxShadow: done ? "0 0 8px currentColor" : "none", color: ok ? "#fce9a8" : "#ff6b6b" }} />;
        })}
      </div>

      <div style={{ position: "absolute", left: 8, bottom: 78, width: 220, pointerEvents: "none", textAlign: "center" }}>
        <div className="ed-float-soft" style={{ position: "absolute", left: 0, right: 0, bottom: "100%", display: "flex", justifyContent: "center" }}>
          <div style={{ position: "relative", display: "inline-block", maxWidth: 188, background: "linear-gradient(180deg, rgba(20,12,55,0.95), rgba(10,6,35,0.95))", border: "1.5px solid rgba(242,194,96,0.65)", borderRadius: 16, padding: "10px 14px", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14, lineHeight: 1.3, color: "#fce9a8", textAlign: "center", whiteSpace: "pre-line", boxShadow: "inset 0 1px 0 rgba(255,255,255,0.08)" }}>
            {dice || ROUNDS[round].bubble}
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
        <Comp key={`r${round}-${rk}`} onSolve={onSolve} verifyRef={verifyRef} say={setDice} onClear={setLimpiar} listo={setFalta} />
      </div>

      <div style={{ position: "absolute", right: 18, top: "50%", transform: "translateY(-50%)", display: "flex", flexDirection: "column", gap: 12, width: 150 }}>
        {ROUNDS[round].verify && !busy && (
          <button className="ed-btn" disabled={!!falta} onClick={() => { if (!falta && verifyRef.current) verifyRef.current(); }}
            style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em", background: "linear-gradient(180deg, #4fe08a, #1f9d57)", color: "#06381f", border: "none", opacity: falta ? 0.4 : 1, cursor: falta ? "default" : "pointer" }}>¡VERIFICAR!</button>
        )}
        <button className="ed-btn ed-btn-restart" onClick={() => setConfirmingRestart(true)} style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em" }}>REINICIAR</button>
        <button className="ed-btn ed-btn-ghost" onClick={() => setConfirmingExit(true)} style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em" }}>SALIR</button>
        {/* ⚠ BORRAR va AQUÍ, con los demás botones, no suelto bajo la mecánica: lo pidió
            la autora. Solo aparece cuando la ronda tiene algo que borrar. */}
        {limpiar && !busy && (
          <button className="ed-btn" onClick={() => limpiar.puede && limpiar.fn()} disabled={!limpiar.puede}
            style={{ fontSize: 13, padding: "0 10px", height: 40, fontWeight: 800, letterSpacing: "0.06em", background: "rgba(0,0,0,0.35)", color: "#fce9a8", border: "1.5px solid rgba(242,194,96,0.55)", opacity: limpiar.puede ? 1 : 0.35, cursor: limpiar.puede ? "pointer" : "default" }}>BORRAR</button>
        )}
      </div>

      {feedback && (
        <PortalToBody>
          <div style={{ position: "fixed", inset: 0, zIndex: 1000, pointerEvents: "none", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14, background: "rgba(0,0,0,0.55)", backdropFilter: "blur(3px)", animation: "ed-pop-in 0.3s" }}>
            <div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(56px, 11vmin, 120px)", color: feedback === "ok" ? "#2ecc8f" : "#ff6b6b", textShadow: "0 4px 0 rgba(0,0,0,0.45), 0 0 60px currentColor" }}>{feedback === "ok" ? "¡EXCELENTE!" : "¡UPS!"}</div>
            {feedbackMsg && (<div style={{ fontFamily: "'Fredoka','Baloo 2',system-ui,sans-serif", fontWeight: 700, fontSize: "clamp(18px, 2.6vmin, 30px)", color: feedback === "ok" ? "#fce9a8" : "#fff", background: "rgba(0,0,0,0.55)", padding: "8px 26px", borderRadius: 999, textShadow: "0 2px 6px rgba(0,0,0,0.6)", textAlign: "center" }}>{feedback === "err" && feedbackMsg.indexOf("⭐") === -1 ? `${feedbackMsg} — ${char.name}` : feedbackMsg}</div>)}
          </div>
        </PortalToBody>
      )}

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
              <p className="ed-body" style={{ marginBottom: 16, fontSize: 14 }}>Vas a jugar las {TOTAL} rondas otra vez.</p>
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


// ── Despacho por TEMA ───────────────────────────────────────────────────────
// De los nueve temas que fijó la autora solo esta hecho el del Libro 4 por ahora;
// los demas libros salen apagados en el Home ("Próximamente", estandar §8). Al
// estrenar un tema se añade aqui su arreglo y se enciende su libro en screens.jsx.
// Una categoria desconocida cae en el primer tema, en vez de romperse.
const J9_ROUNDS_POR_TEMA = { "l4-t3": L4T3_ROUNDS, "l7-t2": L7T2_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t3";
  const rounds = J9_ROUNDS_POR_TEMA[cat] || L4T3_ROUNDS;
  return <J9Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
}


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
  const res = app.lastResult || { category: CAT_LABEL, solved: 0, total: ROUNDS, time: 0, starsEarned: 0, log: [] };
  const mm = Math.floor(res.time / 60), ss = res.time % 60;
  const totalEx = res.total || ROUNDS;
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

