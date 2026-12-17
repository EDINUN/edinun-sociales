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
const J9_EC_MAPA = {"w":316,"h":344,"wg":74,"hg":46,"piezas":{"Esmeraldas":{"d":"M121.1 4L124.1 6.1L125.2 7.6L126.8 8.9L127.3 9.7L127.8 10.9L128.6 11.9L129.6 12.7L130.8 13.1L132.4 12.8L133 13.9L134.3 15.6L134.6 16.4L135.3 16L139 16.6L138.4 17.7L138.4 18.8L138.5 21.4L138.2 22.6L136.9 24.5L136.6 25.5L136.4 28.5L136.5 29.5L137 30.4L137.8 31.2L139.2 31.6L140.1 32.6L141 33.2L141.1 35.3L141.2 36.2L140.8 37.6L140 38.2L138.6 38.4L137.6 38.8L139.2 42.5L139.8 44.5L140.3 45.6L141.7 47.3L142.2 48.2L142 49.7L141.4 50.3L140.2 50.7L138.8 50.5L137.8 50.7L136.2 51.9L135 53.4L133.3 55.3L131.6 57.6L130.7 58.5L129.8 59.2L128.8 59.3L127.6 58.2L126.8 57.8L125.7 57.7L124.7 57.4L122.2 57L120.7 56.5L119.5 56.7L118.5 57.3L117.9 57.9L117.2 58.6L116.8 59.3L116.1 60.4L115 61.6L113.4 64.3L112.8 64.8L111.6 64.8L110.8 63.8L110.1 63.4L104.6 62.2L103.2 62.2L102 62.1L100.6 62.3L99.1 63.3L97.9 63.8L96.4 65L95.6 65.5L94.6 66L93.8 66.7L95.3 68.3L96.2 69.1L96.2 70.1L95.5 71L94.9 72.6L94.2 73.8L93.2 76.3L92.2 77.6L91.5 77.9L90.1 78.2L88.7 78.8L89.3 80.1L90.1 80.3L89.7 81.2L88.9 81L88 80.5L86.5 80.1L83.3 79.7L82.2 79.4L81.1 79.5L80.2 78.1L80.1 77.2L80 76.2L80.6 75.7L81 74.8L82.6 72.9L82 72.5L81.2 72.3L80.2 71.3L79.6 70.7L78.7 71.1L78 69.9L77 69.9L75.8 69.2L76.6 67.3L77.1 66.5L77.7 66L78.2 65.4L77.8 64.8L75.4 63.3L74.9 62.6L75.3 61.5L75.8 61L75.3 59.9L74.8 59.4L73.9 59.2L72.9 59.5L72.4 60L71.3 61.1L70.4 61.7L68.8 62.1L66.1 62.1L65.5 63L65 64.1L64.4 64.7L63.7 65.2L62.4 65.1L61.4 63.9L60.1 60.8L60.5 59.7L60.1 58.6L59.4 57.9L58.2 55.9L57.8 54.8L57.6 53.8L57.8 52.6L58.2 52L59.1 50.7L59.2 49.6L58.9 48.6L58.5 47.7L58.2 46.2L57.7 45.6L57 45.2L56 45L54.9 44.1L54.6 43.3L54.4 42.5L54.4 40.3L55 38.1L56.1 36.2L57.6 35L58.5 35.4L61 35.4L62.8 34.2L64.3 33.9L65.6 33.4L67.2 33.1L68.2 32.3L69.3 32L70.8 30.7L71.9 29.4L73.5 28.4L76.6 27.4L78 26.5L78.3 27.5L77.2 30.7L77.5 31.5L78.5 32.3L79.1 32.9L79.8 34.3L79.3 32.4L78.6 31.8L78.6 30.7L78.6 29.1L78.7 28.1L79.2 27.4L80.1 26.8L82.4 27.5L84.8 26.1L88.4 22.9L89.5 22.6L93.2 22.9L94.8 22.3L96.7 22.2L98 21.8L99.2 22.5L100.7 22.2L102.2 21.7L103.5 21.4L104.5 20.9L108.4 15.7L109.2 15.3L110.5 15.7L111.5 16.6L112.1 17.7L112.5 18.9L112.6 20.4L113.6 19.9L114.1 19.1L114.4 18.1L114.5 15.8L115.3 14.8L115.9 14L116.8 14.6L117.8 13.9L118 12.5L118.8 11.6L119.7 11.4L121.9 12.2L121.5 11.4L120.6 11.2L119.5 11.1L118.7 10.7L118.3 10L118.9 8.7L120.9 6.8L121.2 5.3L121.1 4ZM117.3 7.1L117.4 8L117.7 10.3L117.4 12.5L116.7 13.9L115.5 13.3L115 13.8L114.4 14.3L113.3 13.5L112.6 12.7L112.4 11.7L113.2 10.6L117.3 7.1Z","cx":107.9,"cy":26.9,"area":3500},"Carchi":{"d":"M139.3 16.9L144.8 22.8L146.1 23.7L147.1 24.2L150.2 25.1L151.2 25.6L158 30.7L160.2 31.8L163.9 31.9L167.4 33.3L168.3 33.2L169 33.7L169.2 34.8L169.9 35.9L171.1 36.3L172.2 36.6L173.2 36.6L174.3 36.4L178.4 34.8L179.7 34.8L181.3 36L181.6 39.8L182.7 41.4L186.2 43.8L188.1 44.5L189.6 44.3L187.5 46L186.7 46.2L185.6 45.8L183.9 45.7L182.6 45.4L181.7 45.3L181.2 46.3L182 47.3L182.5 48.1L181.9 49L180 50.4L176 55.4L175.5 56.1L175.1 57.6L175.3 58.8L173.9 60.7L172.7 60.1L171.8 58.9L171.2 58.5L168.7 57.2L166.6 55.7L164.2 54.3L162.4 53.9L161.5 53.8L160.4 53.6L159.8 53.1L157.4 52.4L156.9 51.6L156.6 50.7L156.5 49.8L156.6 48.3L155.5 44.8L153.4 42.2L152.1 39.9L150.8 38.3L149.2 37L146.8 35.4L145.9 34.6L144.9 34.2L143 34L141.9 33.7L141.2 33.3L140.1 32.6L139.2 31.6L138.3 31.1L137.2 30.6L136.5 29.5L136.4 28.5L136.6 25.5L136.9 24.5L138.2 22.6L138.5 21.4L138.5 19.7L138.4 18.1L139.3 16.9Z","cx":162.1,"cy":40,"area":808},"Sucumbíos":{"d":"M189.8 44.3L192 44.8L192.7 47.4L193 52.8L193.5 54.6L193.7 56.2L194.3 57.5L195.7 58.6L197.5 59.2L203 60.4L204 60.7L204.8 61.1L206.7 61.3L209.3 60.3L210.2 60.1L211 60.3L212 60.6L214 62.8L215.6 63.4L217.7 63.4L219.2 63.8L220.8 65.3L221.7 66L222.5 66.2L226.9 65.7L229.4 66.6L230.1 64.5L232.5 64.8L235.1 65.1L236.6 65.9L238 67.2L239 67.5L241.1 66.7L246.3 66.1L247.2 65.5L246.7 62L246.8 58.2L248.4 57.8L249.4 57.6L250.7 56L251.3 55.6L252.2 54.9L253.3 54.9L254.8 56.5L255.8 57.1L256.8 57.6L257.9 57.8L259.2 57.9L260.3 57.9L261.4 58.1L262 60L263.2 60.4L264.5 60L265.7 59.8L266.2 60.6L269.9 65.6L270.2 66.3L270.4 67.3L271 68.1L272.3 69.3L275.4 71.3L275.9 72L278 73.5L279.4 74.4L280.3 74.7L281.3 75L282.4 75.1L283.6 74.9L285.9 74.4L286.9 74.3L287.9 74.7L288.7 75.4L289.4 76.1L290.9 76.8L293.3 79L296.3 80.8L297.6 81.3L298.6 82L301.5 82.6L304.8 83.8L305.8 84.3L305.2 85.1L304 86L302.6 86.5L300 86.3L298.2 87.3L296.8 87.2L293.2 85.2L291.7 85L290 85L289 84.6L288.1 84.3L287.3 84.6L287.1 85.5L287.3 86.6L287.8 87.7L288.3 88.2L289.9 88.2L291 88.7L292.1 89.7L293.9 90.4L294.7 90.9L295.3 91.7L297 97.6L297.9 99.8L299.4 101.8L300.4 102.7L301 103.1L302.2 103.1L302.7 103.6L304.7 105.2L305.2 106L306.2 106.1L307 107.1L307.2 108.1L307 110.1L307.2 110.9L306.7 112.3L305.7 112.2L305.7 111.1L304.1 111.2L302.3 110.7L301.5 110.3L300.6 110.1L300.2 109.4L299.8 108.4L298.7 108.2L297.7 107.8L294.8 107.5L292.3 107L291.7 106.5L291.2 105.9L290.9 105L289.9 104.8L289.3 103.9L287.6 103.1L287 102.7L286 102.6L284.7 102.9L283.5 102.6L282.7 101.5L282 100.9L281 100.9L279.9 101.2L278.7 101.2L277.7 101.5L276.7 101.4L276 101L275.3 100.6L274.4 100.3L272.7 100.3L271.8 100.5L271 101.4L271.5 106.5L272 107.4L271.1 108L269.9 107.9L268.8 107.6L267.6 106.9L265.4 105.4L264.4 104.9L263.9 103.3L263.4 102.1L258.2 101.5L254.2 101.9L252.6 102.6L250.9 103.1L248.3 104.8L247.1 105.4L246.5 104.9L246.2 104.1L245.3 103.9L243.3 103.9L242.3 103.5L239.6 101.4L238.5 99.9L237.2 100.2L236.1 100.9L235.5 100.2L234.8 99.2L231.9 97.1L231.3 96.6L230.8 95.9L230.3 95.1L229.8 94.6L228.9 93.2L228.7 92.4L226.9 90.5L221.5 84.2L221 83.3L219.9 82.4L217.8 82.4L217 82.7L216.3 83.1L215.7 83.5L214.9 83.9L213.8 84.1L212.5 84.1L209.6 83.2L208.7 83.1L207.3 83.5L206.1 83.5L204.5 82.4L203.1 81.7L202.3 81.4L200.8 81.8L199.4 83.4L199 84.1L198.4 85.2L197.8 85.9L196.9 86.1L196 86L193.6 85.5L193 85L193.1 84L192.9 83L193.2 82.2L192.8 81.1L192.4 80.1L191.5 80.2L190.8 80.7L190.2 81.2L189.6 81.7L188.3 82L187.7 82.4L186.6 83.5L186 83.9L185.1 83.6L183 83L177.8 82.9L176.8 82.7L176.1 82.2L175.8 81.2L175.5 79.5L175.6 78.6L175.3 77.7L173 77.1L172.1 76.7L171.8 75.4L170.6 74.5L169.2 74L167.8 73.3L166.7 73.1L165.9 72.8L167.1 70.4L168.9 68.4L169.7 67.9L170.4 67.6L171.8 65.8L172.5 65.1L172.8 64.3L172 64L172.3 62.9L173.9 60.7L175.1 59.4L175.2 58.1L175.2 56.7L176 55.4L179.6 50.8L181.9 49L182.5 48.3L182 47.3L181.3 46.6L181.5 45.5L182.6 45.4L183.4 45.7L185.3 45.7L186.7 46.2L187.5 46L189.4 44.6Z","cx":237.9,"cy":79.1,"area":3994},"Orellana":{"d":"M306.7 112.3L305.5 113L305.3 114.1L305.5 115.1L305.4 116.1L305.1 117.1L307.4 125.6L307.3 126.9L307.8 128L308.3 128.5L308.7 129.3L305.8 129.4L303.6 129.6L302.4 129.6L301.6 128.6L300.9 127.8L299.4 126.5L298.4 129.5L296.8 135.6L295.3 141.8L293.7 147.9L292.2 154.1L291.4 157.1L290.7 158.9L289.7 158.4L289.5 157.2L288.8 156.6L287.8 156.3L287.2 155.9L285 155L284.3 154.7L283.9 154.1L283.2 154.6L282.3 153.4L281.9 152.6L281.4 151.8L280 151.7L279 151.5L278.1 150.9L277 150.8L276.6 149.5L275 149L274.8 148.2L274 148L273.9 148.9L272.9 149L271.9 149L270.4 148.5L269.8 148L268.9 147.8L268.2 147.1L267 146.8L266.1 146.4L265.4 145.9L265 145.2L264.4 145.6L262.9 145.1L262.1 145.4L260.8 145.8L260 146.1L259.1 145.8L257.8 146L256.9 145.8L255.8 145.6L255.1 146.2L254.1 146.6L253.6 147.1L252.9 146.4L250.8 145.9L249.8 145.7L249.7 144.8L248.6 144.5L247.9 144.1L247 144.3L245.8 144.3L245.1 143.9L244 143.8L243.6 143.1L243.2 142.3L242.5 141.6L241.8 140.7L241.6 139.9L241.4 138.8L241.5 136.7L241.6 135.3L240.8 133.9L240 133.6L239.2 133.3L238.2 133.2L236.2 133.7L235.2 133.9L234.5 134.6L233.8 134.9L232.3 135.3L231.2 135.5L229.9 135.5L228.8 136L227.6 135.9L226.5 135.5L225.3 136.5L224.8 137.5L224.5 138.6L223.2 139.1L218.2 137L214 136.1L213.1 135.2L212.7 133.7L212.6 132.6L213.7 131.4L214.1 130.3L213.7 129.7L213.1 129L214.2 127.9L214.5 127L213.5 126.6L211.3 126.2L210.4 125.9L208 124.3L207.2 123.9L206.3 123.2L206.1 122.3L206.6 120.6L207.2 119.8L209.7 117.4L210.2 116.8L210.3 115.9L209.1 115.6L208.5 116.1L207.8 116.4L205.4 118.6L204.2 121.1L203.5 122L201.2 122.9L192.9 126.8L192.4 127.3L191.4 127.5L190.4 128L189.3 128.3L188 128.4L186.9 128.1L186.2 127.8L186.7 126.8L187.2 126.3L187.6 125.5L188.8 122.6L188.5 120.2L188.9 118.5L189.3 117.6L190.4 116L190.5 114.8L190.1 113.5L189.4 112.6L188.7 112.1L187.8 110.7L186.4 108.8L185.3 108.1L184.1 107.6L184.3 106.3L186.5 105L187.1 104.2L187 103.1L187.6 102.6L188.4 102.9L190.6 104.3L191.7 104.8L193 105.2L194 105.4L195.3 105L197 102.6L197.6 101.3L198.3 100.8L199.4 100.6L199.4 99.3L201.1 98.3L202.1 97.6L202.3 96.3L202.9 95.3L203.1 94.1L202.6 93.2L202.9 92.4L202.2 90.7L201.5 89.8L200.8 88.7L201 87.4L201.2 86L200.8 81.8L201.6 81.2L203.1 81.7L204.5 82.4L206.1 83.5L207.3 83.5L208.7 83.1L209.6 83.2L212.5 84.1L213.8 84.1L214.9 83.9L215.7 83.5L216.3 83.1L217 82.7L217.8 82.4L219.2 82.2L220.7 82.9L221.5 84.2L226.9 90.5L228.5 91.9L228.8 92.9L229.8 94.6L230.3 95.1L230.8 95.9L231.3 96.6L231.9 97.1L234.8 99.2L235.5 100.2L236.1 100.9L237.2 100.2L238.5 99.9L239.6 101.4L242.3 103.5L243.3 103.9L245.3 103.9L246.2 104.1L246.5 104.9L247.1 105.4L248.3 104.8L250.4 103.3L252.6 102.6L253.7 102L258.2 101.5L263.1 101.8L263.7 102.6L264.1 104.6L265.4 105.4L267.6 106.9L268.8 107.6L269.9 107.9L271.1 108L272.1 107.7L271.5 106.5L271 102.2L271.2 100.8L272.7 100.3L274.4 100.3L275.3 100.6L276 101L276.7 101.4L277.7 101.5L278.7 101.2L279.9 101.2L281 100.9L282 100.9L282.7 101.5L283.2 102.3L284.1 103L285.5 102.8L286.5 102.5L287.6 103.1L288.7 103.6L289.7 104.2L290.1 104.8L291 105.5L291.4 106.2L292.3 107L294 107.5L297.1 107.5L298.3 108.1L299.6 108.2L300 108.9L300.3 109.8L301 110.2L302.3 110.7L304.1 111.2L305.2 111.1L305.6 111.9L306.6 112.3Z","cx":248.3,"cy":119.3,"area":4690},"Pastaza":{"d":"M290.3 159.4L289.5 160.4L286.6 163L284.5 165.5L281.9 168.5L279.3 171.5L276.7 174.6L274.1 177.6L271.5 180.6L268.9 183.7L266.3 186.7L263.7 189.7L260.6 192.1L257.5 194.5L254.4 196.9L251.3 199.3L248.2 201.6L245.1 204L241.9 206.4L238.8 208.8L235.9 211.1L233.6 212.5L231.8 212.8L230.6 213.1L228.5 212L226.7 211.7L226 211.3L225.1 210.6L223 211.1L220.6 211.2L218.5 210.6L216.7 209.4L215.5 207.9L214.8 206.1L214.2 205.1L213.4 204L211.5 201.8L210.6 200.2L209.9 199.4L209.2 199L208.3 198.8L196.3 191.1L182 185L180.2 184.5L179.3 184.2L178.7 183.6L178.3 182.8L178.1 181.9L177.8 181.1L177.1 180.5L176.2 180.1L174 179.6L173.1 179.1L172.7 178.5L172.5 177.7L172.4 176.2L172.1 175.5L171.3 174.2L171.1 172.3L170 170.3L169.4 166.9L168.7 165.7L167.9 165.2L166.9 165.1L164.6 165.6L163.2 165.1L162.6 163.9L162.2 162.1L160.6 158L160.2 157.3L159.5 156.5L158.8 155.7L157.5 154.7L155.3 154.2L156.5 153L157.9 150.3L158.2 149.5L158.2 143.1L160.8 143.2L162.3 143.2L166 142.5L167.3 142.6L168.6 142.9L169.6 143.3L170.2 142.2L171.2 142.2L172.3 142.6L174.3 141.8L176.3 140.4L177.9 139.8L179.6 139L180.9 138.7L182.2 138.5L183.5 138.7L184.7 138.4L187.9 138L192.5 135.8L193.1 135.4L195.5 135.3L196.9 135L201.9 133.5L203 132.8L203.6 132.4L205 132.1L213.7 131.4L212.6 132.6L212.7 133.7L213.1 135.2L214 136.1L218.2 137L223.2 139.1L224.2 139.1L224.7 138.1L224.9 136.9L226.2 135.6L227.6 135.9L228.4 136.1L229.6 135.6L231.2 135.5L232.3 135.3L233.3 135L234.3 134.8L234.9 134L236.2 133.7L237.5 133.3L239.2 133.3L240 133.6L240.8 133.9L241.4 134.7L241.6 136L241.4 138.8L241.6 139.9L241.8 140.7L242.3 141.3L242.8 142L243.5 142.6L243.7 143.4L244.3 144L245.1 143.7L245.8 144.3L247 144.3L247.9 144.1L248.6 144.5L249.6 144.6L250 145.3L250.8 145.9L252.1 146.3L253.4 146.5L253.9 147L254.5 146.4L255.4 146L256.3 146.1L257.2 145.7L258.7 145.8L259.5 146.2L260.5 146.1L261.4 145.3L262.4 145.1L263.9 145.6L264.9 145.3L265.4 145.9L265.9 146.4L267 146.8L268.2 147.1L268.9 147.8L269.8 148L270.4 148.5L271.1 148.9L272.9 149L273.9 148.9L274 148L274.8 148.2L275 149L276.2 149.3L277 150.4L277.8 150.8L278.6 151.1L279.2 151.6L280.7 151.9L281.6 152L282.3 153.4L282.8 154.1L283.5 154.5L284.3 154.7L285 155L286.6 155.5L287.5 156L288.4 156.5L289.2 156.8L289.7 158.4L290.3 159.4Z","cx":222.2,"cy":167.8,"area":6431},"Morona Santiago":{"d":"M233.6 212.5L232.8 212.9L228 214.6L221.4 216.9L214.9 219.2L208.3 221.5L201.8 223.8L195.2 226.1L188.7 228.4L182.1 230.6L175.6 232.9L174.1 233.4L172.1 234.1L171.1 234.6L167.3 238L162 245.1L159.5 247.1L158.8 247.9L157.2 251L156.5 252L154.6 253.4L154 254.1L154 255.3L154.6 256.2L155.4 256.8L156.1 257.5L156.2 259L155.7 260L154.9 260.4L154 260.6L153.2 261.2L152.5 261.6L152 260.6L151.3 257.3L150.9 256.5L150.2 256L148 255.3L146.9 255.2L146 255.5L145.4 256.4L145.8 257.8L145.3 260.6L144.7 262.7L138.1 262.7L134.3 263.4L133.3 263.4L131.3 263.2L130.2 263.4L129.2 264.8L128.6 265.3L127.3 264.9L125 264.5L122.9 263.9L121.4 263.7L120.5 263.1L120.1 262.1L119.4 261.4L119.1 260.7L118.9 259.3L118.7 258.2L119.2 257.3L119.8 256.7L120.2 255.8L119.7 255L115.3 252L115.1 251L115.4 250.2L121.8 245L122.9 244L124.8 243.4L126.6 242.4L127.9 241.4L129.3 239.9L129.8 239L130 238L129.9 236.4L130.1 235.6L131.3 233L131.8 231.6L134.2 227.5L134.6 226.8L134.3 225.8L133.5 224.8L133.1 224L134.7 220.6L135.2 220L141.5 216.7L142.1 216.2L142.3 215.3L142 214.4L140 212.8L139.2 212.6L138.2 213.1L137.4 214.1L137.1 215.2L136 215.3L135.4 214.4L135.6 212.4L136.4 212.6L137.3 211.7L138.5 209.8L138.8 209L138.8 207.9L139 206.9L139 203.9L139.2 202.9L138.1 201.7L134.8 200.3L134.1 199.8L135.9 198L136.4 196.8L136.6 195.6L137.1 195.1L138 194.4L138.3 193.7L137.9 191.1L138.2 189.6L138.7 188.8L139.4 188.2L140.2 187.8L140.9 187.3L140.5 186L140.3 184L139.8 182.9L139 182.2L138.8 181.2L140.4 178.4L142.5 176.1L142.2 173.8L142.1 172.6L141.6 171.9L141.1 171.1L140.8 169.4L140.8 168.3L141.2 167.2L141.8 166.6L142.6 165.7L143.4 164.9L144.6 164.1L145.5 163.3L145.8 162.3L145.2 160.3L145.3 159.1L145.8 158.3L146.7 157.2L147.3 156.7L148.3 156.2L150.8 156.3L152.1 156.2L152.9 156L153.8 155.6L155.3 154.2L157.5 154.7L158.8 155.7L159.5 156.5L160.2 157.3L160.6 158L162.2 162.1L162.6 163.9L163.2 165.1L163.8 165.7L166.9 165.1L167.9 165.2L168.7 165.7L169.4 166.9L170 170.3L171 171.8L171.2 173.4L172.1 175.5L172.4 176.2L172.5 177.7L172.7 178.5L173.1 179.1L174 179.6L176.2 180.1L177.1 180.5L177.8 181.1L178.1 181.9L178.3 182.8L178.7 183.6L179.3 184.2L180.2 184.5L182 185L196.3 191.1L208.3 198.8L209.2 199L209.9 199.4L210.6 200.2L211.5 201.8L213.4 204L213.8 204.8L214.6 205.4L215.5 207.9L216.7 209.4L218.5 210.6L220.6 211.2L223 211.1L224.5 210.6L226 211.3L226.7 211.7L228.5 212L230.6 213.1L231.8 212.8L232.8 212.3Z","cx":163.4,"cy":212,"area":5175},"Zamora Chinchipe":{"d":"M144.7 262.7L143.6 265.1L143.3 266.1L143.2 267.1L143.2 269L143.4 270.1L143 270.9L142.1 271.1L142.7 275.4L142.4 276.4L141.1 277.6L140.1 278.2L139.2 279.4L138.8 280.4L138.3 284.3L137.4 285.3L136.1 285.5L135 286.2L134.7 287.1L134.8 290.2L134.2 292.5L131 299.1L130.5 301.4L130.1 302.4L129.1 303.2L128.7 304.3L128.8 306.3L129.2 308.2L129.8 309.2L131.1 310L130.9 310.8L130.1 311.8L129.4 313L129.2 314L129.3 315L129.2 316L128.7 316.8L127.3 317.8L122 320.1L119.8 321.3L117.4 323.5L116.5 324.8L115.9 326.2L115.9 327.7L117.1 330L117.4 331.3L116.8 332.3L115.6 332.6L114.2 332.6L113.2 332.8L112.6 333.7L112 336.2L111.7 337.3L110.3 338.8L108.8 340L107.9 339L106.7 338.4L105.3 338.5L103.9 338.3L102.2 337.7L100 337.6L97.6 337.7L96.4 337.4L95.6 336.5L95.1 335.4L94.4 334.4L92.9 333.7L92.2 333L91.8 331.9L90.7 330.8L89.6 330.2L88.7 329.5L88.3 328.4L88.1 327.4L90.9 324.8L92.6 322L93.3 321.3L94.9 319L95.5 317.6L95.3 316.1L95.6 314L96.3 313.4L97 312.4L97.7 312L98.9 312.4L100 312.7L100.6 313.1L101.5 313.5L102.1 312.7L102.8 312.3L103.7 312.1L104.4 311L105.2 309.9L105.9 309.3L106.2 308.5L106.5 306.9L106.6 305.8L106.6 304.5L106.9 301L106.8 299.6L106.8 298L106.6 297.2L106 296.5L105.4 295.8L104.7 295.5L104.2 294.9L104.1 293.7L104.2 292.6L105 289.7L104.8 287.4L104.7 286.2L104.9 284.5L105.2 283.4L105.7 282.3L105.9 281.2L105.7 279.8L105.1 278.8L104.1 277.6L103.5 276.8L102.8 275.1L102.3 274.2L102.1 273.3L102.6 272.5L103.7 272.5L104.4 271.9L104.5 270.8L105.4 269.8L106.8 268.3L107.7 268.2L108.5 267.9L109 266.9L109.5 263.9L109.2 262.1L109.4 260.9L109.7 259.9L109.3 258.8L109 258L109.3 256.6L109.8 256L110.4 255.3L111.4 254.6L114.3 253L115.3 252L119.7 255L120.2 255.8L119.8 256.7L119.2 257.3L118.7 258.2L118.9 259.3L119.1 260.7L119.4 261.4L120.1 262.1L120.5 263.1L121.4 263.7L122.9 263.9L125 264.5L126.8 264.7L128.3 265.3L129.2 264.8L129.7 263.8L130.6 263.3L133.3 263.4L134.3 263.4L138.1 262.7L144.6 262.7Z","cx":116.7,"cy":295.9,"area":2271},"Loja":{"d":"M43.1 288.1L44.2 287.5L45.1 286.5L45.8 285.3L46.6 284.3L50.6 282.5L51.4 281.5L52.2 281L56 280.8L59.3 280.1L62.4 278.6L63.4 278.4L66.5 278.1L68.2 278.3L69.3 278.7L73.5 278.6L74.6 278.3L75.4 277.9L76.7 276.4L77.3 275.9L78.9 275L79.6 274.7L80.6 274.3L81.2 275.2L82.4 276.3L83.9 276.7L85.6 276.4L87.3 276.9L88.9 277.1L89.8 276.9L90.5 276.5L91.3 275.5L91.5 274.5L91.1 273.1L91.5 272.4L92.2 271.7L92.7 270.8L93 270L93 268.5L92.4 267.5L91.4 266.8L90.8 266.3L89.9 265.9L89 266.3L88.4 267.2L87.8 267.8L87.1 268.3L86.7 267.4L87.6 264.3L87.6 262.4L88.1 261.3L89.9 259.2L90.1 258.3L89.6 257.8L88.9 257.5L88.4 256.8L88.1 255.9L88 255L88.3 252.3L89.6 252.8L91 253L92.9 253L94.3 252.9L95.6 253.2L96.2 253.8L96.5 254.6L96.4 256.1L96.5 257.3L97.5 258.6L98.8 259.2L99.8 259.2L102.1 258.3L103.2 259.5L103.8 260.6L105.4 263.2L105.7 264.2L105.7 265.4L105.9 267L106.8 268.3L105.8 269.6L104.7 270.4L104.5 271.5L104 272.3L103.1 272.5L102.2 272.9L102.3 274.2L102.8 275.1L103.5 276.8L104.1 277.6L105.1 278.8L105.7 279.8L105.9 281.2L105.7 282.3L105.2 283.4L104.9 284.5L104.7 286.2L104.8 287.4L105.1 289L104.2 292.6L104.1 293.7L104.2 294.9L104.7 295.5L105.4 295.8L106 296.5L106.6 297.2L106.8 298L106.8 299.6L106.9 301L106.5 303.9L106.6 305.8L106.5 306.9L106.2 308.5L105.9 309.3L105.2 309.9L104.4 311L104 311.8L103.3 312.2L102.4 312.5L101.8 313.2L101 313.5L100 312.7L98.9 312.4L97.7 312L97 312.4L96.3 313.4L95.6 314L95.3 315.6L95.5 317.1L95.2 318.3L93.3 321.3L92.6 322L90.9 324.8L88.6 327.2L86.8 324.8L86.2 321.7L84.7 319.5L84.7 318.4L85.9 316.2L85.7 315L84.7 314.4L83.4 314.4L82.4 313.7L79.3 310.9L77.9 310.2L76 310.4L74.2 311.5L70.7 312.5L68.8 312.2L67.5 310.9L66.4 309.3L65.1 308.1L63.7 307.7L62.3 307.7L61 307.5L59.6 306.8L58.5 306L56.8 304.2L55.9 303.4L55 303.1L53.9 302.9L53.1 302.6L52.7 302L50.5 302.4L49.4 302.8L48.5 303.9L48 305.7L47.6 306.6L46.7 307.4L42.7 310.5L40.6 311.7L39.7 312.1L37.9 311.9L35.6 310.5L34.9 309.9L34.4 308.8L34.6 307.9L41.5 298.8L42.1 297.6L39.7 297.9L37.4 298.6L35.6 298.4L34.5 296.1L34.7 294.6L34.4 293.5L33.5 292.3L33.4 290.7L33.8 289.3L34.4 288.1L35 287.2L35.8 286.7L36.7 286.4L37.8 286.3L38.8 286.4L39.9 286.7L42.1 287.9L43.1 288.1Z","cx":77.5,"cy":292.2,"area":2534},"El Oro":{"d":"M51.5 281.1L50.7 280.4L50.2 279.9L50.1 278.4L49.6 276.9L48.5 275.3L48.3 274.2L48.8 273L48.4 271.6L48.3 270.6L48.8 269.2L48.8 268.1L48.5 267.1L48.3 266L47.4 265.6L47 264.9L47.4 263.5L47.5 262.5L47.4 261.5L46.2 260.8L45.8 259.4L46.1 258.3L46.2 257.4L45.5 256.8L43.5 256.3L42.7 255.8L42.2 255.3L42.3 254.4L43 253.9L43.6 252.6L44.1 251.9L43.5 253.3L43.7 254.8L44.3 254.3L44.6 252.6L45.1 251.9L46.6 253.3L47.3 253L51 252.2L52.1 252.4L53 252.2L54.2 250.8L56.4 246.5L56.9 245.8L58.1 246L58.3 247.3L58 249.7L58.9 248.9L59.6 247.8L61.7 246.3L62.5 245.4L63 244.4L63.3 243.2L63.5 241.2L64.4 239.3L65.5 237.5L69.9 237.8L72.5 238.5L78.9 241.9L80.9 243.6L81.3 245L80.9 246.5L79.8 248.7L79.5 249.8L78.7 250.7L77.7 251.2L78.3 252.3L80.1 252.3L83.1 251.7L85 251.4L86.6 251.6L88.3 252.3L88 255L88.1 255.9L88.4 256.8L88.9 257.5L89.6 257.8L90.1 258.3L89.9 259.2L88.1 261.3L87.6 262.4L87.5 263.7L86.8 266.7L86.8 267.9L87.8 267.8L88.4 267.2L89 266.3L89.9 265.9L90.8 266.3L91.4 266.8L92.4 267.5L93 268.5L93 270L92.7 270.8L92.2 271.7L91.5 272.4L91.1 273.1L91.5 274.5L91.3 275.5L90.9 276.1L89.8 276.9L88.9 277.1L87.9 277.1L86.3 276.5L83.9 276.7L82.4 276.3L81.5 275.6L80.8 274.5L79.6 274.7L78.9 275L77.3 275.9L76.7 276.4L75.4 277.9L74.6 278.3L73.5 278.6L70.1 278.7L68.2 278.3L66.5 278.1L63.4 278.4L62.4 278.6L59.3 280.1L56 280.8L52.2 281Z","cx":68.1,"cy":261.5,"area":1372},"Guayas":{"d":"M56.9 217.6L59.3 217.6L62.9 219.9L65.1 220.4L64.7 221.5L63.8 222.3L61.2 223.5L60.3 224.6L59.8 225.7L59.4 226.5L58.9 227L58.3 227.9L57.7 229.2L57 230.4L56.7 231.2L55.8 231.5L55.1 232.3L55.2 233.5L54.4 234.3L53.2 236.2L51.4 236.1L50.3 236.7L49.4 236.9L48.2 236.8L46.9 236.5L46.2 236.1L45.9 235L46.2 233.1L46.4 226.9L48.3 222.9L49.1 220.8L49.8 220.3L53 219.4L55.8 217.9L56.9 217.6ZM65.5 237.5L66.1 236.5L66.6 235.4L66.1 234.5L66.2 233.3L66.9 231.3L67 230.4L68.7 225.1L69.8 223.1L70.4 221.6L70.6 220.4L71.7 217.4L72.3 216.5L73.9 214.9L74.3 214L74.4 212.7L74 210.4L73.3 208.6L72 208.4L71 208.1L70.4 207.1L69.4 204.3L68.7 203.3L68.3 201.9L68.4 198.9L68 196.5L68.3 194.7L68.2 193.6L67.4 192.5L67 191.8L66.9 190.8L67.5 189.8L67.3 188.7L68.1 187.8L68.9 187.6L69.5 187.2L69.8 186L70.2 185.4L71 185L71.9 184.4L72.3 183.3L69.2 185L68.7 185.8L68.3 186.8L66.6 187L66.1 187.8L65.7 189.1L65.2 191.2L65.2 192.7L65.5 194.2L67.1 196.9L67.2 198.5L66.4 208.7L65.8 210.8L64 212.9L62.7 213.5L60.9 214.6L59.6 214.5L58.9 213.6L57.8 213.8L56.7 213.1L57.2 211.4L58.7 210.4L59.2 209.3L59.4 208.5L60 208.1L61.4 207.9L62 208.6L63 209L63.7 208.3L63.4 207.2L63.1 208.3L62.4 208L61.2 206.8L60.1 207L59 207.5L58 207L58.2 205.9L59.2 203.6L59.4 202.4L60.1 201.5L61.2 201.1L62.7 199L61.9 199.3L61.4 199.9L59.9 200L58.8 200.4L58.3 201.1L56.1 206.9L52.5 211.9L50.9 213.6L49.2 214.3L48.8 215L48 215.8L47.2 215.6L46.7 214.9L46 214.6L45.3 215.8L45.5 216.9L47.1 218.5L47.3 219.5L47.3 220.6L46.7 221.1L45.5 220.9L43.4 220.1L41.2 218.2L40.4 217.8L39.7 217.1L38.2 216.6L35.7 215.2L31.8 210.6L35.5 207L38.7 204.7L43.1 203.7L45.6 202.2L48 198.7L48.8 193.4L48.9 188.8L46.9 185.7L45 183.9L42 182.1L37.8 181.1L35.1 179.4L33.6 177L33.2 174.7L35.3 174.8L36.8 174.6L37.5 174.2L37.8 173.1L37.9 172.1L38.7 171L39.4 169.8L40.4 168.8L41.7 168.3L42.5 167.1L43.3 166.5L44.1 167.1L45.1 166.8L45.8 166.5L47.8 166.6L48.8 165.9L48.3 164.3L48.2 163.4L47.3 162.8L46.1 161.9L45.5 161.3L45.3 160.5L48.5 160.1L50.3 158.9L50.5 158L49.9 157.1L49.5 156L49.8 154L50.4 153L51.8 152.2L52.9 151.8L53.1 150.1L53.2 149L53.6 148.3L54.2 147.8L55.3 147.3L57.4 145.7L58.8 142.2L59.3 140.6L59.7 139.6L60.1 138.4L60.4 137.6L60.9 137.1L61.3 137.8L62.5 138.1L63.3 138.3L64.3 138.1L65 137.7L67.7 135.5L68.3 134.8L69.2 133.4L69.9 132.7L70.5 131.6L70.7 130.4L71 129.7L71.8 129.2L72.3 128.1L74.5 124.7L75.1 124.2L76.5 123.6L79.9 123.1L81.6 122.6L83.4 122.4L84.9 122.8L85.2 123.6L85 125.3L84.1 127.6L84.3 128.5L83.7 129.5L82.9 130.2L82.5 131.2L82.2 133L81.5 133.9L80.6 134.2L79.8 134.6L79 135.6L78.5 136.3L77.4 136.7L76.8 137.2L76.6 138.2L76.1 138.7L75.3 139L75 140L74.1 140.3L73.5 140.8L73.4 142.1L73.2 143.2L70.3 148.7L69.8 149.2L68.9 150.2L68.3 151.2L67.2 154.1L66.8 158L67.6 160.8L67.2 162.1L67.2 163.4L67.6 164.3L71.9 166.5L72.6 167.2L73.2 168.3L73.6 169.4L74 170.2L75.3 172L75.7 172.6L76.4 174.4L77.6 176.5L77.9 177.7L79.5 178.4L81.3 178.1L83.9 177.1L84.9 177L86 177.2L87 177.7L89.4 179.3L90.5 179.9L91.2 180.3L92.7 181.5L93.4 182.1L97.3 188.6L99.9 191.1L102 191.5L103.2 191.5L103.9 190.9L104.9 190.7L105.5 191.5L105.4 193.6L104.9 194.7L104.1 195.7L103.4 196.3L102.2 196.9L101 197.4L99.9 197.7L93.8 198.8L92.4 199.5L91 200.6L90.5 201.2L90 201.8L90 203.1L89.7 203.9L90.1 204.7L88.3 206.1L85.4 208.8L85.9 209.9L87.9 209.4L89.4 208.9L90 210.3L90.4 210.9L90 212L88.9 213.2L88.1 213.8L76.2 226.1L75.7 227.3L75.5 228.6L75.6 229.6L75.9 231L76 232.5L73.1 236.4L72.6 237.5L72.5 238.5L70.4 237.9L65.9 237.6ZM69.5 208.4L70 209.7L71.3 210.2L71.9 211.3L70.8 212.9L69 213.9L68.7 216.2L67.5 217L66.5 216.9L66.2 215.7L66.9 213.7L68 210.9L69.5 208.4Z","cx":62.9,"cy":207.9,"area":3309},"Santa Elena":{"d":"M31.8 210.6L30.1 208.7L25.8 204.7L24.2 204.2L22.6 203.4L21 203.5L18.2 202.6L17.2 202.1L15 200.2L13.9 199.8L12.5 199.6L11.7 197.4L11.3 196.6L10.5 195.4L9.8 194.7L7.8 193.1L7.4 192.2L7.9 191.6L8.4 192.2L9.7 192.5L10.6 192.7L10.9 193.6L11.5 194.4L12.8 194.3L14.7 193.6L17.3 191.5L19.4 190.5L21.2 188.4L21.6 185.3L20.9 183.7L20.5 182.1L20.6 181.1L21.9 180.6L22 179.3L21.9 178L20.4 172.5L19.6 170.3L19.3 169.3L18.8 168.5L17.7 166.9L17.4 166.2L18.8 165.9L19.8 166L20.9 165.7L24.7 165.9L25.7 165.7L27.5 165.1L30 165.3L30.7 165.7L30.9 166.6L31.6 167.9L31.9 168.8L31.7 170.3L31 171.6L30.7 172.5L30.8 173.5L31.3 174.1L32.1 174.5L33.2 174.7L33.6 177L35.1 179.4L37.8 181.1L42 182.1L45 183.9L46.9 185.7L48.9 188.8L48.8 193.4L48 198.7L45.6 202.2L43.1 203.7L38.7 204.7L35.5 207L31.8 210.6Z","cx":30.7,"cy":189.8,"area":921},"Manabí":{"d":"M17.4 166.2L16.5 163.9L15.8 163L15.5 161.6L17.5 159.7L17.3 158.5L17.3 157L17.8 156.5L18.4 156L19.9 155.8L20.1 154.4L20.2 153.4L20.5 152.5L20.2 151.3L20.5 150.5L21.4 150.1L21.3 148.8L19.7 146.7L16.6 142.9L14.1 138.5L13 135.8L12.3 134.3L12.7 133.2L13.3 132.6L14 132L14.7 131.3L15.1 130.7L16.2 129.5L16.8 128.8L17.5 128.1L18.3 128.3L19.7 127.9L20.4 127.6L21.2 127.8L22.4 127.3L23.3 128.2L24.7 127.7L25.5 127.1L26.5 127.6L27.9 127.8L29.2 127.3L30.4 126.3L31.5 125.1L32.3 121.8L32.5 120.8L33.2 117.5L34.1 114.9L35.3 112.5L36 111L36.7 110.4L38.1 110L38.2 111.4L38.9 112.4L40.3 113.1L41.7 113.2L44.5 113.3L43 112.3L41.4 111.9L40.4 111.9L39.6 111.4L39.1 109.9L38.4 108.7L37.3 107.8L37.2 106.6L36.7 105.1L36.5 103.6L35.8 102L34.8 100.8L34.2 98.6L34.8 97.9L35.8 97.8L37.5 96.4L39.1 94L39.7 93.1L40.3 91.2L40.7 90.4L41.8 90L42.5 88.9L43.2 87.8L44.1 88.6L45.3 88.1L46.5 87.1L48 86L51.1 82.7L53.6 79.5L54.4 78.4L54.8 77.4L55.2 76.5L56.6 76L57.4 74.1L57.8 72.3L58.1 69.6L58.1 68.3L57.6 66.1L57.5 62.2L58 60.8L58.7 60.4L59.2 61.1L59.8 61.9L60.1 60.8L61.4 63.9L62.1 64.9L63.2 65.2L64.2 64.8L64.9 64.3L65.5 63L65.7 62.2L67.9 62.2L69.7 61.9L70.7 61.5L72.4 60L72.9 59.5L73.9 59.2L74.8 59.4L75.3 59.9L75.8 60.4L75.3 61.5L74.9 62.2L75.2 63.1L77.8 64.8L78.2 65.4L77.7 66L77.1 66.5L76.6 67.3L75.6 68.7L76.3 69.7L77.2 69.8L78.1 70.8L79.1 70.8L80.2 71.3L81.2 72.3L82 72.5L82.6 72.9L81.2 74.3L80.9 75.1L80.4 75.8L79.9 76.4L80.1 77.4L81.1 79.5L80.6 80.3L80.7 81.9L81.4 82.9L82.6 83.5L83.2 83.9L84.9 85.9L86.3 87.2L88.5 87.9L89.6 87.9L90.5 88.1L90.6 89.4L91 98.8L90.4 100.3L88.8 102.9L88.7 104.1L88 106L87.1 107.1L86.5 109.5L86 110.6L84.9 113L84.2 114.8L83.5 115.4L82.5 115.9L82 116.5L81.6 117.4L80.9 121L79.9 123.1L76.5 123.6L75.7 123.9L74.5 124.7L72.5 127.5L72.1 128.7L71 129.7L70.7 130.4L70.5 131.6L69.9 132.7L69.2 133.4L68.3 134.8L67.7 135.5L65 137.7L64.3 138.1L63.3 138.3L62.5 138.1L61.3 138.1L61.4 137L60.4 137.6L60.1 138.4L59.7 139.6L59.3 140.6L58.8 142.2L57.8 145.1L55.3 147.3L54.2 147.8L53.6 148.3L53.2 149L53.1 150.1L53.3 151.3L51.8 152.2L51 152.7L50.1 153.4L49.6 155.3L49.7 156.6L50.5 158L50.3 158.9L48.5 160.1L45.3 160.5L45.5 161.3L46.1 161.9L46.8 162.5L47.8 162.9L48.2 163.8L48.8 165.9L47.8 166.6L45.8 166.5L45.1 166.8L44.4 167.3L43.7 166.7L42.5 167.1L42 168L40.9 168.6L39.8 169.3L39.1 170.4L38.3 171.5L37.8 172.6L37.7 173.5L37.3 174.5L35.3 174.8L33.2 174.7L32.1 174.5L31.3 174.1L30.8 173.5L30.7 172.5L31 171.6L31.6 170.6L31.9 168.8L31.6 167.9L30.9 167.3L31 166.1L30 165.3L28.4 165.1L25.7 165.7L24.7 165.9L20.9 165.7L19.8 166L18.8 165.9L17.4 166.2Z","cx":53.2,"cy":117.1,"area":4250},"Azuay":{"d":"M89.4 208.9L91.1 209L91.9 209.5L92.5 210.2L93.5 212.2L94 212.7L94.7 213L96 213.1L96.8 213.7L97.3 214.2L97.8 215.3L98.3 215.9L102.9 220.7L103.6 221.2L104.7 221L105 220.1L105.7 219L106.7 218.6L107.5 217.9L107.8 217.2L109 217.1L109.7 217.6L110.4 218.2L111.1 219L112.6 220.9L113.6 221.6L114.7 222.8L115.3 223.8L115.5 225.1L116.6 225.9L118.5 226.1L119.8 226L120.7 225.8L121.7 225.9L121.7 224.7L122 223.9L123 222.6L123.2 221.6L122.9 220.5L123.4 219.5L124.3 218.8L126.1 219.1L126.9 218.8L127.7 218.3L128.7 217.4L130.4 216.8L131.8 216L132.2 214.7L133 213.6L134.9 212.3L135.3 213.9L135.6 215L136.5 215.5L137.2 214.6L137.7 213.5L138.7 212.8L139.7 212.6L141.6 214L142.2 214.8L142.3 215.7L141.5 216.7L135.7 219.6L134.7 220.6L133.1 223.6L133.5 224.8L134 225.3L134.5 226.3L134.2 227.5L131.8 231.6L131.5 232.4L130.1 235.6L129.9 236.4L130 238L129.8 239L129.3 239.9L127.9 241.4L126.6 242.4L124.8 243.4L122.9 244L121.8 245L115.4 250.2L115.1 251L115.3 252L114.3 253L111.4 254.6L110.4 255.3L109.8 256L109.3 256.6L109 257.6L109.3 258.8L109.7 259.5L109.4 260.9L109.2 262.1L109.5 263.9L109 266.9L108.5 267.9L107.7 268.2L106.8 268.3L105.9 267L105.7 265.4L105.7 264.2L105.4 263.2L103.8 260.6L103.2 259.5L102.8 258.5L100.6 259L98.8 259.2L97.5 258.6L96.9 257.9L96.4 256.1L96.5 255.1L96.2 253.8L95.6 253.2L94.3 252.9L92.9 253L91 253L89.6 252.8L88.3 252.3L86.6 251.6L85 251.4L83.1 251.7L80.1 252.3L78.3 252.3L77.4 251.8L78.7 250.7L79.5 249.8L79.8 248.7L80.9 246.5L81.3 245L80.9 243.6L78.9 241.9L72.5 238.5L72.6 237.5L73.1 236.4L76 232.9L75.9 231L75.6 229.6L75.5 228.6L75.7 227.3L76.2 226.1L87.6 214.2L88.4 213.6L90 212L90.4 210.9L90 210.3L89.4 208.9Z","cx":103.3,"cy":235.1,"area":1906},"Cañar":{"d":"M104.2 221.3L102.9 220.7L98.3 215.9L97.8 215.3L97.3 214.2L96.8 213.7L96 213.1L94.7 213L94 212.7L93.5 212.2L92.5 210.2L91.9 209.5L91.1 209L89.4 208.9L87.9 209.4L86.6 210L85.4 209.5L88.3 206.1L90 205L89.7 203.9L90 203.1L90 201.8L90.5 201.2L91 200.6L92.4 199.5L93.2 199.1L99.9 197.7L101 197.4L102.2 196.9L103.4 196.3L104.1 195.7L104.6 195.1L105.4 193.6L105.6 195L106.1 195.8L107 196.3L107.5 197.3L108 198L109 198.7L110.7 201L111.5 201.7L112.2 202.3L113.3 202.7L114.4 203.4L116.2 203.9L117.7 203.7L119.3 203.4L121.1 202.4L122 201.7L123.2 200.5L124.6 200L126.5 199.6L133.1 198.8L134 199.3L134.8 200.3L138.1 201.7L138.8 202.3L139.1 203.3L139 206.9L138.8 207.9L138.8 209L138.5 209.8L137.3 211.7L136.7 212.3L135.6 212.4L133 213.6L132.4 214.2L132.1 215.3L131 216.6L129.2 217.1L127.7 218.3L126.9 218.8L126.1 219.1L125 218.9L123.8 219.1L123.1 220L123 221.1L123.3 222L122 223.9L121.7 224.7L121.8 225.6L120.7 225.8L119.8 226L118.5 226.1L116.6 225.9L115.8 225.6L115.3 223.8L114.7 222.8L113.6 221.6L112.6 220.9L111.1 219L110.4 218.2L109.7 217.6L109 217.1L108.1 217L107.6 217.6L107.2 218.3L105.7 219L105 219.7L104.9 220.6L104.2 221.3Z","cx":113.9,"cy":209.3,"area":891},"Tungurahua":{"d":"M143.9 129L145 130.8L146.3 132.3L146.8 133.3L147 136.5L146.8 137.7L146.3 138.7L146.6 139.5L148.4 138.4L149.8 138.2L150.9 138.4L152.2 138.3L153.1 138.7L153.5 139.3L154.4 139.2L155.1 140.5L155.9 140.8L157.7 141L158.2 141.8L158.2 143.1L158.3 148.8L157.9 150.3L156.5 153L155.3 154.2L154.2 155.2L152.9 156L152.1 156.2L150.8 156.3L149 156L147.3 156.7L146.7 157.2L145.8 158.3L145.3 156.8L144.7 156.4L143.4 155.8L141.9 155.3L141.2 155L139.9 154.2L139.2 153.9L138.2 154.5L137.9 155.3L137.4 155.9L135.9 155.9L134.1 155.9L133.2 156.2L132 156.4L130.6 156.4L127.9 155.8L126.6 155.3L125.6 154.7L124 153.6L123.2 153.2L121.9 153.1L121.2 153.4L119.5 154.5L118.4 154.8L118 154.1L117.4 153.4L116.1 151.6L116.5 148.2L116.8 147.3L117.6 145.8L117.8 144.9L117.9 142.9L119.1 140.2L120.6 139.6L122 138.4L123.3 138L124.3 137.8L125.2 137.7L127.7 138.3L129 138.3L129.8 138.1L130.7 137.7L131.9 136.7L133.8 136.4L134.7 135.9L134.9 134.9L135.4 134.1L136.5 134L137.3 134.4L138 135L139.9 135.1L141 134.3L141.6 133.2L141.7 131.7L142.2 130.7L143.9 129Z","cx":138,"cy":145.9,"area":747},"Napo":{"d":"M146.6 139.5L146.3 138.7L146.8 137.7L147 136.5L147 134L146.3 132.3L145 130.8L143.9 129L143 128.5L141.8 128.3L141.3 127.7L142 126.9L142.4 126L142.5 124.8L143.3 123.3L143.9 122.2L144.1 121.2L144 120L143.7 118.2L143.2 116.3L143.6 114.4L144.7 113.9L146.6 113.5L147.4 112.8L147.8 110.7L148.6 109.3L149.5 108.3L150.1 107.5L150.6 106.5L150.6 105.2L151 104.1L151.6 103L152 101.8L151.2 100.4L151.5 99.6L152 98.6L153.5 96.7L154.1 95.4L154.5 94.2L154.7 89.5L155 88.2L156 88L157.2 87.6L158.1 87.7L158.6 88.3L159.9 88.1L160.4 87.6L161 86.6L161.3 85.7L163.1 85.9L163.9 85.6L164.4 84.7L165.1 84.3L165.4 83.4L165.6 82.1L166.1 81.3L168 80.6L171.7 78.7L172.3 78.3L173 77.1L175.3 77.7L175.8 78.2L175.5 79L175.8 81.2L176.1 82.2L176.8 82.7L177.8 82.9L183 83L184.4 83.3L185.7 84L186.6 83.5L187.7 82.4L188.3 82L189.6 81.7L190.2 81.2L190.8 80.7L191.5 80.2L192.4 80.1L192.8 81.1L193.2 81.9L192.9 82.7L193.2 83.7L193 84.6L193.6 85.5L196 86L196.9 86.1L197.8 85.9L198.4 85.2L199 84.1L199.4 83.4L200.8 81.8L201.3 85.5L201 87.4L200.8 88.7L201.5 89.8L202.2 90.7L202.8 91.6L202.8 92.7L203.1 94.1L202.9 95.3L202.4 95.9L202.3 97.1L201.7 98L199.5 99L199.4 100.6L198.3 100.8L197.6 101.3L197 102.6L195.8 104.7L194.7 105.3L193 105.2L191.7 104.8L190.6 104.3L188.4 102.9L187.6 102.6L187 103.1L187.1 104.2L186.5 105L184.9 105.9L184 106.7L184.7 107.9L185.8 108.4L187.8 110.7L188.4 111.8L189.4 112.6L190.1 113.5L190.5 114.8L190.4 116L189.6 117L188.9 118.5L188.6 119.5L189 121.8L187.6 125.5L187.2 126.3L186.7 126.8L186.2 127.3L186.9 128.1L188 128.4L189.3 128.3L190.4 128L191.2 127.7L192.4 127.3L192.9 126.8L201.2 122.9L203.1 122.2L204.2 121.1L205.4 118.6L207.8 116.4L208.5 116.1L209.1 115.6L210.3 115.9L210.2 116.8L209.7 117.4L207.2 119.8L206.6 120.6L206.2 121.5L206.3 123.2L207.2 123.9L208 124.3L210.4 125.9L211.3 126.2L213.5 126.6L214.5 127L214.2 127.9L213.3 128.7L213.7 129.7L214.1 130.3L213.7 131.4L205 132.1L203.6 132.4L203 132.8L201.9 133.5L196.9 135L195.5 135.3L193.7 135.3L192.5 135.8L187.9 138L185.4 138.2L184 138.7L182.9 138.6L181.5 138.5L180.1 138.8L178.6 139.6L176.9 140.2L174.3 141.8L173.1 142.5L171.6 142.5L170.7 142L169.9 143L169.1 143.2L168.1 142.7L166 142.5L162.3 143.2L160.8 143.2L158.2 143.1L158.2 141.8L157.7 141L155.9 140.8L155.1 140.5L154.6 139.4L153.5 139.3L153.1 138.7L152.2 138.3L151.3 138.5L149.8 138.2L148.4 138.4L146.6 139.5Z","cx":173.6,"cy":112.8,"area":2776},"Chimborazo":{"d":"M116.2 203.9L115 203.7L113.3 202.7L112.2 202.3L111.5 201.7L110.7 201L109 198.7L108 198L107.5 197.3L107.2 196.5L106.4 196L105.7 195.3L105.4 193.6L108.2 192.2L110 190.3L111.1 188.8L111.4 187.6L111 186.6L110.8 185.5L112.2 178.8L111.8 177.1L111.7 175.4L111.9 173.1L112.1 171.7L112.8 170.9L113.4 170.5L115.3 170.3L117.9 168.5L118.9 166.9L119.5 165.5L119.7 164.1L119.6 162.4L119.6 161.2L119.8 159.9L119.6 158.4L118.7 157.1L118.4 155.9L118.4 154.8L119.5 154.5L121.2 153.4L121.9 153.1L123.2 153.2L124 153.6L125.6 154.7L126.6 155.3L127.9 155.8L130.6 156.4L132 156.4L133.2 156.2L134.1 155.9L135.1 155.8L136.8 156.1L137.9 155.3L138.2 154.5L138.7 153.9L139.9 154.2L141.2 155L141.9 155.3L142.8 155.6L144 156.2L145 156.6L145.4 157.8L145.3 159.1L145.2 160.3L145.7 161.7L145.7 162.8L145.1 163.8L143.4 164.9L142.6 165.7L142.2 166.3L141.5 166.9L140.9 167.7L140.8 169.4L140.9 170.3L141.3 171.6L141.9 172.2L142.2 173.8L142.6 175.4L140.4 178.4L139 180.6L138.8 181.8L139.4 182.6L140.1 183.4L140.3 185.3L141 186.9L140.2 187.8L139.4 188.2L138.7 188.8L138.2 189.6L137.9 191.1L138 193.1L138.3 194L137.1 195.1L136.6 195.6L136.4 196.8L135.9 198L134 199.3L133.1 198.8L126.5 199.6L124.6 200L123.2 200.5L122 201.7L121.1 202.4L119.3 203.4L117.7 203.7L116.2 203.9Z","cx":126.4,"cy":178.7,"area":1269},"Bolívar":{"d":"M119.1 140.2L118 142.3L117.8 144.9L117.6 145.8L116.8 147.3L116.5 148.2L115.9 150.9L117.4 153.4L118 154.1L118.4 154.8L118.4 155.9L118.7 157.1L119.6 158.4L119.8 159.9L119.6 161.2L119.6 162.4L119.7 164.1L119.5 165.5L118.9 166.9L117.9 168.5L116 170.1L113.4 170.5L112.8 170.9L112.1 171.7L111.9 173.1L111.7 175.4L111.8 177.1L112.2 178.2L110.8 185.5L111 186.6L111.4 187.6L111.1 188.8L110 190.3L108.2 192.2L105.4 193.6L105.5 191.5L104.9 190.7L103.9 190.9L103.2 191.5L102 191.5L99.9 191.1L100.7 189.5L101.1 187.7L101.5 186.8L101.1 185.7L99.3 182.8L97.7 180.6L97.8 179.7L98.5 179.3L99.6 175.6L100.1 174.5L100 173.2L99.2 172L99 170.7L99.2 169.7L97.5 167L97 165.8L96.2 165.1L95.4 164.8L94.7 164.5L95.1 163.4L96.9 161.4L97.8 161.6L98.6 161L99 159.8L98.9 158.4L96.7 156.9L96 156.2L95.6 155.3L95.4 154.2L95.4 150.2L95.8 149.3L96.8 148.9L95.4 147.2L95 146.3L93.9 146.4L93.3 147.3L92.5 147.9L91.9 147.5L92.9 145.9L94.1 143.9L95.1 142.6L97.5 141.5L99.9 141.3L103.8 139.4L105 139L106.5 138.8L107.9 139L108.5 139.6L110.4 141L111.4 141.5L112.6 141.8L113.8 141.8L114.7 141.5L116.1 140.3L117 139.8L119.1 140.2Z","cx":106.7,"cy":162.2,"area":905},"Imbabura":{"d":"M173.9 60.7L172.3 62.9L171.9 63.5L172.4 64.2L171.8 65.8L170.8 67.2L170.2 67.8L168.9 68.4L167.1 70.4L161.1 68.5L159.5 68.8L158.4 69.8L157.5 70.4L155.1 71.4L153.7 71.7L152.4 71.8L151 71.4L150.1 70.9L149.2 70.3L148.1 69.4L147.6 68.9L146.5 69.1L145.5 70L145.5 68.5L145.5 67.4L145 66.5L144.1 66.1L142.7 66L139.9 66.1L137.2 66.7L135.4 66.9L132.6 67.2L131.4 67.6L130.3 67.5L125 66.4L123.7 66.3L119.2 66.8L117.2 67.4L116.1 67.6L114.7 67.8L113.7 67.5L113 67.2L111.6 64.8L112.5 64.9L113.4 64.3L115 61.6L116.1 60.4L116.8 60L116.9 59L117.9 57.9L118.5 57.3L119.5 56.7L120.7 56.5L122.2 57L124.1 57.2L125.7 57.7L126.8 57.8L127.6 58.2L128.3 58.9L129.1 59.4L130.7 58.5L131.6 57.6L133.3 55.3L135 53.4L135.8 52.4L137.8 50.7L138.8 50.5L140.2 50.7L141.4 50.3L142 49.7L142.2 48.2L141.7 47.3L140.3 45.6L139.8 44.5L139.4 43L137.6 39.6L138.1 38.5L139.6 38.4L140.3 38L141.1 37L141.1 35.3L141.2 33.3L141.9 33.7L143 34L144.9 34.2L145.9 34.6L146.8 35.4L149.2 37L150.8 38.3L152.1 39.9L153.4 42.2L155.5 44.8L156.6 47.8L156.5 49.8L156.6 50.7L156.9 51.6L157.4 52.4L159.4 52.8L160.4 53.6L161.5 53.8L162.4 53.9L164.2 54.3L166.6 55.7L168.7 57.2L171.2 58.5L171.8 58.9L172.7 60.1L173.9 60.7Z","cx":146.1,"cy":57.3,"area":1013},"Cotopaxi":{"d":"M143.6 114.4L143.2 115.8L143.7 118.2L144 120L144.1 121.2L143.9 122.2L143.3 123.3L142.7 124.1L142.4 125.3L142.3 126.5L141.7 127.1L141.4 128L143 128.5L143.9 129L142.4 130.3L141.9 131.2L141.6 132.3L141 134.3L140.5 134.8L138.6 135.2L137.5 134.7L136.9 134.1L136 133.9L134.9 134.5L134.9 135.6L134.3 136.3L132.4 136.5L130.7 137.7L129.8 138.1L129 138.3L127.7 138.3L125.2 137.7L124.3 137.8L123.3 138L122 138.4L120.6 139.6L119.1 140.2L117.6 139.8L116.1 140.3L114.7 141.5L113.8 141.8L112.6 141.8L111.4 141.5L110.4 141L108.8 140L108.2 139.2L107.2 138.9L105 139L103.8 139.4L99.9 141.3L97.5 141.5L97.2 139.8L95.8 138L95.3 137.2L95.3 136L95.5 134.7L96.3 131L96.2 130.1L96.3 128.2L97 126.4L97.5 125.7L98 125.1L98.6 124.6L99.2 124.1L100.6 121.5L101.5 120.7L102.4 120.1L103.5 118.3L107.1 109.9L107.6 107.5L108.4 108.8L109.3 109.3L110.2 109L110.7 108.2L111.1 107.2L112.1 106.8L112.6 106.2L112.3 105.4L111.7 104.7L110.8 104.3L110.5 103.6L111.2 102.4L111.8 100.9L112.5 100.2L113.3 99.8L113.9 99L114.3 97.9L115.4 97.4L115.9 96.9L116.8 97.4L117 98.4L118.9 100.9L119.7 102.4L120.3 103.3L120.8 105.1L121.7 106.3L125.1 108.6L125.9 109.8L126.4 110.9L126.7 112.3L127.4 113L129.3 111.8L130.1 111.5L130.9 111.1L132.1 110.4L132.9 110.7L133.5 111.2L135.5 110.2L136.8 110.2L138.1 110.4L140.2 110.8L143.6 114.4Z","cx":119.6,"cy":123.6,"area":1322},"Los Ríos":{"d":"M97.5 141.5L95.1 142.6L94.1 143.9L92.9 145.9L92 146.8L92.1 147.8L93.3 147.3L93.9 146.4L94.6 146.1L95.4 147.2L96.9 148.3L96.5 149.1L95.5 149.6L95.4 154.2L95.6 155.3L96 156.2L96.7 156.9L98.4 158L99.1 159.1L98.8 160.5L98.3 161.4L97.2 161.3L95.5 163L94.7 163.6L94.2 164.2L95.1 164.6L95.6 165.1L96.6 165.3L97.5 167L99.1 169.3L99 170.7L99.2 172L99.6 172.7L100.2 173.8L99.6 175.6L98.7 179L97.8 179.7L97.7 180.6L99.3 182.8L101.1 185.7L101.4 186.4L101.1 187.7L100.7 189.5L99.9 191.1L97.3 188.6L93.4 182.1L92.7 181.5L91.2 180.3L90.5 179.9L89.4 179.3L87 177.7L86 177.2L84.9 177L83.9 177.1L81.3 178.1L79.5 178.4L78.3 178.2L77.6 176.5L76.4 174.4L75.7 172.6L75.3 172L74 170.2L73.6 169.4L73.2 168.3L72.6 167.2L71.9 166.5L67.6 164.3L67.2 163.4L67.2 162.1L67.5 161.1L66.8 158.5L67.1 154.7L68 151.7L68.9 150.2L69.8 149.2L70.3 148.7L73.2 143.2L73.4 142.1L73.5 141.1L73.9 140.4L74.7 140.2L75.3 139.2L76.1 138.7L76.6 138.2L76.8 137.2L77.4 136.7L78.5 136.3L79 135.6L79.6 134.9L80.1 134.3L81.1 134.1L81.9 133.5L82.5 131.2L82.9 130.2L83.7 129.5L84.4 128.8L84.1 128.1L85 125.3L85.2 123.6L84.9 122.8L84.2 122.4L81.6 122.6L79.9 123.1L80.9 121L81.6 117.4L82 116.5L82.5 115.9L83.5 115.4L84.2 114.8L84.9 113L86 110.6L86.5 109.5L87.1 107.1L88.7 107.2L89.8 107.3L92.7 107.2L93.8 107.4L93.8 108.4L93.7 109.6L93.9 110.4L93.9 111.8L93.5 112.5L93.5 113.5L93.9 114.3L95 114.9L96.4 115L97.6 114.5L98.1 113.8L98.8 113.2L99.5 112.7L100.9 112L101.5 111.6L105.3 107.7L106.1 107.3L107.6 107.5L107.1 109.9L103.5 118.3L102.7 119.7L102 120.4L101 121.1L99.2 124.1L98.6 124.6L98 125.1L97.5 125.7L97 126.4L96.3 128.2L96.2 129.2L96.3 131L95.5 134.7L95.3 136L95.3 137.2L95.8 138L97.2 139.8L97.5 141.5Z","cx":86.8,"cy":148.4,"area":1571},"Pichincha":{"d":"M173 77.1L172.3 78.3L171.7 78.7L168 80.6L166.1 81.3L165.6 82.1L165.4 83.4L165.1 84.3L164.4 84.7L163.9 85.6L163.1 85.9L162 85.6L161.1 86.1L160.4 87.6L159.9 88.1L158.9 88.4L158.1 87.7L157.2 87.6L156 88L155 88.2L154.6 89L154.5 94.2L154.1 95.4L153.5 96.7L152 98.6L151.5 99.6L151.2 100.4L152 101.8L151.6 103L151 104.1L150.6 105.2L150.6 106.5L150.1 107.5L149.5 108.3L148.6 109.3L148.1 110L147.6 112.1L147.1 113.2L145.3 113.7L143.6 114.4L140.2 110.8L138.7 110.3L136.8 110.2L135.5 110.2L134.1 111L132.9 110.7L132.1 110.4L130.9 111.1L130.1 111.5L129.3 111.8L127.9 112.8L126.7 112.3L126.4 110.9L125.9 109.8L125.1 108.6L121.7 106.3L121 105.6L120.5 103.8L119.7 102.4L118.9 100.9L117 98.4L116.8 97.4L116.2 96.8L117.8 94.3L124.4 93.6L125.4 90L122.8 87L117.8 84.4L116.2 82.7L106.9 83L106.6 78.8L96 78.4L93.2 76.3L94.2 73.8L94.9 72.6L95.5 71L96.2 70.1L96.2 69.1L95.3 68.3L94 67.3L94.1 66.3L95.6 65.5L96.4 65L97.5 64.1L98.6 63.6L100.6 62.3L102 62.1L103.2 62.2L104.6 62.2L110.1 63.4L110.8 63.8L111.6 64.8L112.5 66.8L113.7 67.5L114.7 67.8L116.1 67.6L117.2 67.4L119.2 66.8L123.7 66.3L125 66.4L130.3 67.5L131.4 67.6L132.6 67.2L135.4 66.9L136.5 66.6L139.9 66.1L142.7 66L144.1 66.1L145 66.5L145.5 67.4L145.5 68.5L145.2 69.4L146.5 69.1L147.6 68.9L148.1 69.4L149.2 70.3L150.1 70.9L151 71.4L152.4 71.8L153.7 71.7L155.1 71.4L157.5 70.4L158.4 69.8L159.5 68.8L161.1 68.5L167.1 70.4L165.8 72.5L166.7 73.1L167.4 73.4L169.2 74L169.9 74.3L171.4 74.9L171.9 75.9L172.3 76.9Z","cx":133.7,"cy":84.3,"area":2070},"Santo Domingo":{"d":"M116.2 96.8L115.6 97.2L114.8 97.5L114.1 98.2L113.7 99.4L112.5 100.2L111.8 100.9L111.2 102.4L110.7 103.3L110.8 104.3L111.7 104.7L112.3 105.4L112.6 106.2L112.1 106.8L111.1 107.2L110.7 108.2L110.2 109L109.3 109.3L108.6 108.9L107.6 107.5L106.7 107.2L105.3 107.7L101.5 111.6L100.9 112L99.5 112.7L98.8 113.2L98.1 113.8L97.6 114.5L96.4 115L95 114.9L93.9 114.3L93.5 113.5L93.5 112.5L93.9 111.8L93.9 110.4L93.7 109.6L93.8 108.4L94.3 107.7L92.7 107.2L89.8 107.3L88.7 107.2L87.1 107.1L88 106L88.6 104.5L88.8 102.9L90.4 100.3L90.8 99.5L90.6 89.4L90.5 88.1L89.6 87.9L88.5 87.9L86.6 87.4L84.9 85.9L83.6 84.3L82.6 83.5L81.8 83L81 82.5L80.5 80.9L80.7 79.9L82.2 79.4L83.3 79.7L86.5 80.1L88 80.5L88.9 81L89.6 81.4L90.2 80.8L89.7 80.2L88.7 79.4L89.6 78.5L91.5 77.9L92.2 77.6L92.9 76.9L96 78.4L106.6 78.8L106.9 83L116.2 82.7L117.8 84.4L122.8 87L125.4 90L124.4 93.6L117.8 94.3L116.2 96.8Z","cx":102.2,"cy":93.5,"area":868}},"galapagos":{"d":"M49.7 42.2L50.3 42.9L48.4 42.5L49.5 42.2ZM40.3 41.1L40.1 42L39.1 42.2L38.4 41.8L38.8 40.9L39.8 40.8ZM54.3 33.7L55 34.1L54.4 35.1L53.5 35.5L53 36.5L52.4 36.9L51.4 37.2L50.7 36.9L50.3 36.3L51.1 35.9L51.9 35.3L52.4 34.5L52.9 34L53.7 33.7ZM42.8 31.7L42.7 32.7L42.4 33.7L41.9 34.4L41 34.7L39.9 34.7L39.1 34L38.3 33.7L38.2 32.8L38.6 31.9L39.3 31.4L40.2 31.3L41.5 31.2L42.1 31.6ZM27 30.6L26 31.1L25.2 30.9L24.4 30.7L23.8 30L23.6 29.1L24.6 28.5L25.7 28.1L26.7 28.5L27 29.5L27 30.6ZM37.9 28.4L37.6 29.5L36.5 29.3L35.4 29.3L34.4 28.9L33.9 28.3L34.4 27.5L34.7 26.7L36.3 27.1L37.7 28.1ZM34.7 34.2L34 36.1L33.6 36.8L33.1 37.4L32 37.4L30.1 38.2L28.5 38L27 38L26.4 37.5L26 36.9L25.8 35.8L26.5 34.9L28.1 33.9L29.2 33.3L29.9 33.6L30.4 33.1L31.1 32.5L30.6 31.9L29.8 31.5L29.2 30.6L29.1 29.6L28.4 29.1L27.6 28.7L27.3 28L26.9 27.3L26.9 26L26.7 25.1L25.5 25L24.9 25.4L24.3 24.9L25.4 24.1L25.7 23.3L26.6 23.2L27.4 22.7L28.1 23.2L28.5 24.3L29 24.8L29.6 25.4L29.8 27.5L30.5 28.2L32.1 29.6L32.6 30.2L32.9 31.5L32.4 32.1L33.3 32.7L33.8 33.2L34.2 33.8ZM38.6 21L38.2 20.4L39 19.9L39.8 20.4L39.3 21.2ZM34.9 16.2L35.5 17.1L34.8 16.4ZM21.5 6.6L21.6 6.6L21.6 6.7L21.6 6.8L21.5 6.9L21.5 6.8L21.4 6.7L21.4 6.7L21.5 6.6ZM21.5 6.5L21.5 6.5L21.5 6.6L21.5 6.5ZM19 3.1L19.1 3L19.2 3.1L19.2 3.2L19.1 3.2L19 3.1ZM45.8 20.3L45.9 20.2L46 20.3L46.1 20.4L46.1 20.7L46 20.7L46 20.6L45.9 20.6L45.8 20.6L45.8 20.7L45.6 20.7L45.6 20.5L45.6 20.3L45.8 20.3Z","cx":39,"cy":32.8,"area":102}};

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
    bubble: ["Arrastra cada ficha", "a su puesto."].join(String.fromCharCode(10)) },
];

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 8 · TEMA 4 — "Ecuador: recursos naturales y economía" — 12 años
// D.C.D. CS.4.2.9 · libro pp. 116-118 · cuaderno pp. 80-81
//
// ⚠ La clave es `l8-t1` (PRIMERO que se construye del Libro 8), no `l8-t4`.
//   En el juego-11 ya existe una clave `l8-t4` con OTRO contenido ("Las
//   Américas y su geografía", pp. 94-98): son juegos distintos y no chocan,
//   pero conviene no repetir el nombre de la clave para no confundirlos.
//
// Las tres mecanicas las aprobo la autora una por una viendo bocetos ASCII
// (2026-12-11). Tres manos distintas, ninguna repetida dentro del Libro 8:
//   R1 TALADRAR (pulsacion sostenida) · R2 ENCUADRAR Y DISPARAR · R3 COLOCAR
//   EN UNA LINEA DEL TIEMPO.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — el "donde" de cada yacimiento, p. 117 (petroleo en la Amazonia, gas
//        en el Campo Amistad de Santa Elena) y p. 118 (carbon en el Azuay,
//        proyectos mineros en Zamora, Azuay, Loja, Morona-Santiago, Cotopaxi,
//        Bolivar e Imbabura). Las CIFRAS no se usan aqui: esta ronda ensena
//        DONDE, y el cuanto es cosa de la R2.
//   R2 — los cinco tipos de recursos con su definicion, pp. 117-118, y una
//        cifra corta de cada uno, literal del libro.
//   R3 — la historia economica: cacao (siglo XIX) y banano (siglo XX) de la
//        p. 116, el primer pozo de Ancon en 1911 (p. 116), el petroleo como
//        principal fuente de ingresos desde los setenta (p. 117) y el
//        posextractivismo del recuadro "Mi experiencia" (p. 118).
//
// ⚠ EL EJE RENOVABLE / NO RENOVABLE NO ES NINGUNA MECANICA, a proposito. Es el
//   corazon del tema, pero con dos opciones acertar a ciegas vale la mitad, y
//   la autora tiene dicho que "divertido != clasificar". Aparece SOLO como
//   consecuencia: al verificar la R2 cada polaroid dice si ese recurso se
//   repone o no.
//
// ⚠ El "corte del subsuelo" de la R1 NO es un mapa: es un perfil esquematico
//   Costa-Sierra-Oriente, como el "pueblo" del Libro 4. No situa nada en el
//   territorio, asi que no le aplica la regla de Natural Earth.
//
// ⚠ FUERA A PROPOSITO: el mapa de bloques petroleros de la p. 118 (no tengo su
//   geometria y dibujarlo a ojo esta prohibido), la foto del pozo de Ancon y
//   la de las dos estudiantes (personas reales), el QR y los enlaces, y el
//   ejercicio 4 del cuaderno (el petroleo desde la Quimica: es otra materia).
// ─────────────────────────────────────────────────────────────────────────────

// El cuadro celeste del enunciado, igual en las tres rondas.
const J9_L8T1_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// El lienzo va con transform:scale(), asi que el fantasma del arrastre vive en
// position:fixed sobre el body; si no, se despega del dedo.
function J9L8Fantasma({ x, y, ancho, children }) {
  return (
    <PortalToBody>
      <div style={{ position: "fixed", left: x, top: y, width: ancho, transform: "translate(-50%, -50%)", zIndex: 1200, pointerEvents: "none", opacity: 0.95, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.55))" }}>
        {children}
      </div>
    </PortalToBody>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — PERFORA EL SUBSUELO · se MANTIENE PULSADA la zona hasta que baja el taladro
// ═════════════════════════════════════════════════════════════════════════════
// Las cinco franjas del corte van de la Costa al Oriente. Los yacimientos estan
// DIBUJADOS en ellas: la ronda se resuelve mirando el corte, no recordando.
const J9_L8T1_ZONAS = [
  { id: "stelena",  nombre: "Santa Elena", region: "Costa" },
  { id: "bolivar",  nombre: "Bolívar",     region: "Sierra" },
  { id: "azuay",    nombre: "Azuay",       region: "Sierra" },
  { id: "zamora",   nombre: "Zamora",      region: "Oriente" },
  { id: "amazonia", nombre: "Amazonía",    region: "Oriente" },
];

// ⚠ "metales" tiene TRES zonas buenas, y las tres cuentan: el libro nombra
//   siete provincias con proyectos mineros, no una. Dar por mala Bolivar
//   porque yo esperaba Zamora seria castigar una respuesta que el libro avala.
const J9_L8T1_YACIMIENTOS = [
  { id: "petroleo", nombre: "Petróleo",          e: "🛢️", zonas: ["amazonia"] },
  { id: "gas",      nombre: "Gas natural",       e: "🔥", zonas: ["stelena"] },
  { id: "carbon",   nombre: "Carbón",            e: "⚫", zonas: ["azuay"] },
  { id: "metales",  nombre: "Oro, plata y cobre", e: "⛏️", zonas: ["zamora", "azuay", "bolivar"] },
];

// Lo que se ve ENTERRADO en cada franja del corte, con su profundidad (0 = la
// superficie, 1 = el fondo). ⚠ La autora rechazo el 2026-12-11 la primera
// version, que ponia los iconos arriba del todo y dejaba la franja vacia por
// debajo: "los espacios de las provincias estan muy desperdiciados". Ahora la
// altura ES la profundidad, que es de lo que habla la ronda.
const J9_L8T1_ICONOS = {
  stelena: [{ e: "🔥", d: 0.30 }],
  bolivar: [{ e: "⛏️", d: 0.52 }],
  azuay: [{ e: "⚫", d: 0.34 }, { e: "⛏️", d: 0.72 }],
  zamora: [{ e: "⛏️", d: 0.60 }],
  amazonia: [{ e: "🛢️", d: 0.42 }, { e: "🛢️", d: 0.78 }],
};
// Las capas de roca del corte, de arriba abajo. Son decorativas: lo que importa
// es que la franja se vea LLENA y que la profundidad se lea de un vistazo.
const J9_L8T1_CAPAS = ["#6b4a30", "#5a3c27", "#4a3220", "#3d2a1c", "#302014"];

const J9_L8T1_R1_KEY = "j9-l8t1-r1";
const J9_L8T1_TALADRO_MS = 750;

// ⚠ El banco tiene 4 y se juegan 3: lo que se sortea es CUAL SE QUEDA FUERA
//   (1 de 4 → cap = banco-1 = 3), asi la recarga nunca sirve el mismo trio.
function j9L8T1R1Build() {
  const fuera = j9PickIdx(J9_L8T1_YACIMIENTOS, 1, J9_L8T1_R1_KEY);
  j9Commit(J9_L8T1_R1_KEY, fuera, 3);
  const pedidos = j9Shuffle(J9_L8T1_YACIMIENTOS.filter((_, i) => i !== fuera[0]));
  return { pedidos: pedidos };
}

function L8T1R1Perfora({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L8T1R1Build);
  const [pozos, setPozos] = useStateG({});        // yacimientoId -> zonaId
  const [taladra, setTaladra] = useStateG(null);  // {zona, pct}
  const [verificado, setVerificado] = useStateG(false);
  const rafRef = useRefG(null);
  const t0Ref = useRefG(0);
  const activoRef = useRefG(null);

  const ZONA_W = 86, ZONA_GAP = 5, CORTE_H = 280, CIELO_H = 46;
  const activo = datos.pedidos.filter((p) => !pozos[p.id])[0] || null;
  activoRef.current = activo;
  const completo = datos.pedidos.every((p) => !!pozos[p.id]);

  useEffectG(() => { listo(verificado || completo ? null : "faltan perforaciones"); }, [completo, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(pozos).length > 0, fn: () => setPozos({}) });
  }, [pozos, verificado]);
  useEffectG(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  function parar() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setTaladra(null);
  }

  function empezar(e, zonaId) {
    if (verificado || !activoRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    t0Ref.current = Date.now();
    setTaladra({ zona: zonaId, pct: 0 });
    const tic = () => {
      const pct = Math.min(1, (Date.now() - t0Ref.current) / J9_L8T1_TALADRO_MS);
      if (pct >= 1) {
        const pedido = activoRef.current;
        rafRef.current = null;
        setTaladra(null);
        if (pedido) setPozos((p) => Object.assign({}, p, { [pedido.id]: zonaId }));
        return;
      }
      setTaladra({ zona: zonaId, pct: pct });
      rafRef.current = requestAnimationFrame(tic);
    };
    rafRef.current = requestAnimationFrame(tic);
  }

  function quitar(yacId) {
    if (verificado) return;
    setPozos((p) => { const q = Object.assign({}, p); delete q[yacId]; return q; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pedidos.filter((p) => p.zonas.indexOf(pozos[p.id]) >= 0).length;
    const nomZona = (zid) => { const z = J9_L8T1_ZONAS.filter((x) => x.id === zid)[0]; return z ? z.nombre : "—"; };
    setTimeout(() => {
      onSolve(aciertos === datos.pedidos.length, {
        emoji: "🛠️", a: "¿Dónde hay que perforar para sacar cada recurso?",
        userAnswer: datos.pedidos.map((p) => p.nombre + ": " + nomZona(pozos[p.id])).join(" · "),
        correctAnswer: datos.pedidos.map((p) => p.nombre + ": " + nomZona(p.zonas[0])).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const nomZona = (zid) => { const z = J9_L8T1_ZONAS.filter((x) => x.id === zid)[0]; return z ? z.nombre : "—"; };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿Dónde hay que perforar para sacar cada recurso?</div>

      {/* Las ordenes de perforacion. La activa va encendida; tocar una hecha la borra. */}
      <div data-qa="ordenes" style={{ width: 452, display: "flex", gap: 7 }}>
        {datos.pedidos.map((p) => {
          const z = pozos[p.id];
          const bien = verificado && p.zonas.indexOf(z) >= 0;
          const esActivo = !verificado && activo && activo.id === p.id;
          return (
            <div key={p.id} data-qa="orden" data-yac={p.id} data-zona={z || ""} data-activo={esActivo ? "1" : "0"}
              onClick={() => { if (z) quitar(p.id); }}
              style={{
                flex: 1, minHeight: 72, boxSizing: "border-box", borderRadius: 11, padding: "5px 6px",
                border: esActivo ? "2px solid #4fd8ff" : "1.5px solid rgba(255,255,255,0.22)",
                background: esActivo ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.38)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
                cursor: z && !verificado ? "pointer" : "default",
              }}>
              <div style={{ fontSize: 16, lineHeight: 1 }}>{p.e}</div>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{p.nombre}</div>
              {!verificado ? (
                <div style={{ fontSize: 9.5, fontWeight: 700, color: z ? "#f2c260" : "rgba(255,255,255,0.4)" }}>
                  {z ? nomZona(z) : "sin perforar"}
                  {z ? <span data-qa="quita" style={{ marginLeft: 4, opacity: 0.8 }}>✕</span> : null}
                </div>
              ) : bien ? (
                <div data-qa="bien" style={{ fontSize: 10, fontWeight: 800, color: "#7df0b4" }}>✓ {nomZona(z)}</div>
              ) : z ? (
                /* Perforo donde no era: rojo. */
                <div data-qa="revelado" data-mal="1" style={{ padding: "2px 6px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
                  ✗ Va en {nomZona(p.zonas[0])}
                </div>
              ) : (
                /* Ni perforo: ambar. Olvidarse no es equivocarse. */
                <div data-qa="revelado" style={{ padding: "2px 6px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
                  Va en {nomZona(p.zonas[0])}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* El corte del subsuelo. NO es un mapa: es un perfil esquematico. */}
      <div data-qa="corte" style={{ width: 452, height: CORTE_H, position: "relative", borderRadius: 12, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.18)", background: "linear-gradient(180deg, #2b1b4d 0%, #3a2140 42%, #4a2c22 100%)" }}>
        {/* cielo */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: CIELO_H, background: "linear-gradient(180deg, rgba(79,216,255,0.22), rgba(79,216,255,0.02))", display: "flex", alignItems: "center", justifyContent: "space-around", fontSize: 10, fontWeight: 800, fontFamily: "var(--ed-font-display)", color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>
          <span>COSTA</span><span>SIERRA</span><span>ORIENTE</span>
        </div>
        {/* la silueta del relieve, decorativa */}
        <svg width="452" height={CORTE_H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path d={"M0 " + (CIELO_H + 6) + " L120 " + (CIELO_H + 4) + " L175 " + (CIELO_H - 26) + " L210 " + (CIELO_H + 2) + " L250 " + (CIELO_H - 20) + " L300 " + (CIELO_H + 6) + " L452 " + (CIELO_H + 10) + " L452 " + CORTE_H + " L0 " + CORTE_H + " Z"}
            fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        </svg>

        {/* las cinco franjas */}
        <div style={{ position: "absolute", top: CIELO_H + 14, bottom: 8, left: 0, right: 0, display: "flex", gap: ZONA_GAP, padding: "0 6px" }}>
          {J9_L8T1_ZONAS.map((z) => {
            const perforando = taladra && taladra.zona === z.id;
            const mios = datos.pedidos.filter((p) => pozos[p.id] === z.id);
            return (
              <div key={z.id} data-qa="zona" data-zona={z.id} data-pozos={mios.length}
                onPointerDown={(e) => empezar(e, z.id)}
                onPointerUp={parar} onPointerCancel={parar} onPointerLeave={parar}
                style={{
                  flex: 1, position: "relative", borderRadius: 9, boxSizing: "border-box",
                  border: perforando ? "2px solid #4fd8ff" : "1.5px solid rgba(255,255,255,0.16)",
                  background: perforando ? "rgba(79,216,255,0.16)" : "rgba(0,0,0,0.3)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start",
                  padding: "6px 2px", gap: 4, touchAction: "none", cursor: verificado ? "default" : "pointer", userSelect: "none", WebkitUserSelect: "none",
                }}>
                <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#fff", textAlign: "center", lineHeight: 1.05, flexShrink: 0 }}>{z.nombre}</div>

                {/* EL SUBSUELO. La altura es la PROFUNDIDAD: las capas de roca lo
                    llenan y cada yacimiento esta enterrado donde le toca. */}
                <div style={{ position: "relative", alignSelf: "stretch", flex: 1, marginTop: 4, borderRadius: 6, overflow: "hidden", border: "1px solid rgba(0,0,0,0.45)" }}>
                  {J9_L8T1_CAPAS.map((c, k) => (
                    <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k * 100) / J9_L8T1_CAPAS.length + "%", height: 100 / J9_L8T1_CAPAS.length + "%", background: c }} />
                  ))}
                  {/* vetas y piedrecitas, para que la roca no sea un plano liso */}
                  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} preserveAspectRatio="none" viewBox="0 0 80 180">
                    {[22, 58, 96, 134].map((y, k) => (
                      <path key={k} d={"M0 " + y + " q 20 " + (k % 2 ? -6 : 6) + " 40 0 t 40 0"} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="2" />
                    ))}
                    {[[14, 40], [60, 72], [26, 112], [56, 150], [34, 168]].map((pt, k) => (
                      <circle key={"p" + k} cx={pt[0]} cy={pt[1]} r="2.6" fill="rgba(255,255,255,0.10)" />
                    ))}
                  </svg>
                  {/* lo que hay enterrado */}
                  {(J9_L8T1_ICONOS[z.id] || []).map((ic, k) => (
                    <span key={k} style={{ position: "absolute", left: "50%", top: ic.d * 100 + "%", transform: "translate(-50%,-50%)", fontSize: 17, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }}>{ic.e}</span>
                  ))}
                  {/* el agujero que esta abriendo el taladro ahora mismo */}
                  {perforando && (
                    <div data-qa="avance" data-pct={Math.round(taladra.pct * 100)} style={{ position: "absolute", left: "50%", top: 0, width: 7, height: Math.round(taladra.pct * 100) + "%", transform: "translateX(-50%)", background: "#4fd8ff", borderRadius: "0 0 4px 4px", boxShadow: "0 0 10px rgba(79,216,255,0.8)" }}>
                      <span style={{ position: "absolute", left: "50%", bottom: -9, transform: "translateX(-50%)", fontSize: 12 }}>🛠️</span>
                    </div>
                  )}
                  {/* los pozos ya perforados: el tubo baja desde la superficie */}
                  {mios.map((p, k) => (
                    <div key={p.id} data-qa="pozo" data-yac={p.id}
                      style={{ position: "absolute", left: "50%", top: 0, width: 6, height: "64%", transform: "translateX(calc(-50% + " + (k - (mios.length - 1) / 2) * 17 + "px))", background: "rgba(242,194,96,0.95)", borderRadius: "0 0 3px 3px" }}>
                      <span style={{ position: "absolute", left: "50%", bottom: -8, transform: "translateX(-50%)", fontSize: 13, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.7))" }}>{p.e}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — LA CAMARA DEL NATURALISTA · se ENCUADRA con el visor y se DISPARA
// ═════════════════════════════════════════════════════════════════════════════
// Los cinco tipos de recurso, pp. 117-118. La escena es SVG TOCABLE: una imagen
// generada no se puede tocar por zonas con precision. Las ilustraciones entran
// despues, en la polaroid que sale al disparar.
// Las cajas de los cinco son DISJUNTAS a proposito: si se solapasen habria
// disparos con dos respuestas buenas.
// ⚠ La escena era un dibujo SVG mio y la autora lo rechazo el 2026-12-11:
//   "¿no crees que seria bueno usar imagenes generadas, no asi como las pones?".
//   Tenia razon. Ahora la escena es un MURAL con sus cinco ilustraciones: una
//   grande a la izquierda y cuatro en un 2x2 a la derecha. Son casi cuadradas,
//   asi que se recortan poquisimo. Eligio esta opcion sobre generar un paisaje
//   ancho nuevo, para no tener que generar nada mas.
// ⚠ Los HUECOS del mural viven aparte de los tipos (J9_L8T1_HUECOS) porque en
//   cada partida se BARAJAN: la autora lo pidio el 2026-12-11 para que no se
//   pueda memorizar "el rio siempre a la izquierda". Quien quiera saber donde
//   esta un recurso mira `datos.mural`, NUNCA una posicion fija.
// ⚠ Un hueco es el rectangulo TOCABLE y NO lleva separacion: los cinco se tocan
//   entre si y cubren los 452 x 242 enteros, para que un disparo en la juntura
//   no caiga en tierra de nadie. Los marcos que se ven llevan 4 px de aire por
//   dentro, que es puro adorno.
const J9_L8T1_HUECOS = [
  { x: 0, y: 0, w: 224, h: 242 },
  { x: 224, y: 0, w: 114, h: 121 },
  { x: 338, y: 0, w: 114, h: 121 },
  { x: 224, y: 121, w: 114, h: 121 },
  { x: 338, y: 121, w: 114, h: 121 },
];
const J9_L8T1_TIPOS = [
  { id: "hidricos", nombre: "Hídricos", e: "💧", img: "assets/rec-hidricos.jpg",
    donde: "en la foto del río", dato: "28º del mundo en agua dulce", renov: true },
  { id: "biologicos", nombre: "Biológicos", e: "🦜", img: "assets/rec-biologicos.jpg",
    donde: "en la foto del bosque", dato: "16 000 especies de plantas", renov: true },
  { id: "energeticos", nombre: "Energéticos", e: "🛢️", img: "assets/rec-energeticos.jpg",
    donde: "en la foto del pozo", dato: "92 % de la luz es hidráulica", renov: false },
  { id: "mineros", nombre: "Mineros", e: "⛏️", img: "assets/rec-mineros.jpg",
    donde: "en la foto de la mina", dato: "Oro, plata, cobre, hierro y plomo", renov: false },
  { id: "atmosfericos", nombre: "Atmosféricos", e: "🌦️", img: "assets/rec-atmosfericos.jpg",
    donde: "en la foto del cielo", dato: "2 274 mm de lluvia al año", renov: true },
];

const J9_L8T1_R2_KEY = "j9-l8t1-r2";
const J9_L8T1_ESC_W = 452, J9_L8T1_ESC_H = 242;

// ⚠ Cap 1 y no 2: con banco 5 y reparto de 3, un cap de 2 deja EXACTAMENTE 3
//   libres y el juego serviria siempre el mismo trio.
function j9L8T1R2Build() {
  const idx = j9PickIdx(J9_L8T1_TIPOS, 3, J9_L8T1_R2_KEY);
  j9Commit(J9_L8T1_R2_KEY, idx, 1);
  // El mural se baraja entero: cada tipo cae en un hueco distinto cada partida.
  const huecos = j9Shuffle(J9_L8T1_HUECOS.slice());
  const mural = J9_L8T1_TIPOS.map((t, i) => ({ tipo: t, caja: huecos[i] }));
  return { pedidos: idx.map((i) => J9_L8T1_TIPOS[i]), mural: mural };
}

// ⚠ A nivel de modulo, NO dentro de L8T1R2Camara: un componente definido dentro
//   de otro se remonta en cada render y pierde el estado de la imagen.
function J9L8Polaroid({ tipo, disparo, verificado, ancho }) {
  const [hayImg, setHayImg] = useStateG(!!tipo.img);
  const bien = verificado && disparo === tipo.id;
  return (
    <div data-qa="polaroid" data-tipo={tipo.id} data-disparo={disparo || ""} style={{
      width: ancho, height: 88, boxSizing: "border-box", borderRadius: 8, padding: 4,
      background: verificado ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.42)",
      border: disparo ? "1.8px solid #f2c260" : "1.5px solid rgba(255,255,255,0.22)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, overflow: "hidden",
    }}>
      {!verificado ? (
        <>
          <div style={{ fontSize: 17, lineHeight: 1 }}>{tipo.e}</div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{tipo.nombre}</div>
          <div style={{ fontSize: 9.5, fontWeight: 700, color: disparo ? "#f2c260" : "rgba(255,255,255,0.4)" }}>{disparo ? "📸 foto tomada ✕" : "sin foto"}</div>
        </>
      ) : (
        <>
          <div style={{ width: "100%", height: 40, borderRadius: 5, overflow: "hidden", background: "#123", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {hayImg ? (
              <img src={tipo.img} alt="" onError={() => setHayImg(false)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (<span style={{ fontSize: 20 }}>{tipo.e}</span>)}
          </div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#1a1030", textAlign: "center", lineHeight: 1.05 }}>{tipo.dato}</div>
          {bien ? (
            <div data-qa="bien" style={{ fontSize: 9, fontWeight: 800, color: "#157a46" }}>✓ {tipo.renov ? "renovable" : "no renovable"}</div>
          ) : disparo ? (
            /* Disparo a la foto equivocada: rojo, como en la R3. */
            <div data-qa="revelado" data-mal="1" style={{ padding: "1px 6px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, textAlign: "center" }}>
              ✗ Estaba {tipo.donde}
            </div>
          ) : (
            /* Ni lo intento: ambar. Olvidarse no es equivocarse. */
            <div data-qa="revelado" style={{ padding: "1px 6px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, textAlign: "center" }}>
              Estaba {tipo.donde}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Un cuadro del mural. A nivel de modulo, NO dentro de L8T1R2Camara: un
// componente definido dentro de otro se remonta en cada render y la imagen
// parpadearia en cada movimiento del visor.
function J9L8Panel({ tipo, caja }) {
  const [hayImg, setHayImg] = useStateG(!!tipo.img);
  const c = caja;
  return (
    <div data-qa="panel" data-tipo={tipo.id} style={{
      position: "absolute", left: c.x + 2, top: c.y + 2, width: c.w - 4, height: c.h - 4,
      borderRadius: 8, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.3)",
      background: "#14223d", pointerEvents: "none",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hayImg ? (
        <img src={tipo.img} alt="" draggable={false} onError={() => setHayImg(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
      ) : (<span style={{ fontSize: 34 }}>{tipo.e}</span>)}
    </div>
  );
}
function L8T1R2Camara({ onSolve, verifyRef, onClear, listo, onAccion }) {
  const [datos] = useStateG(j9L8T1R2Build);
  const [fotos, setFotos] = useStateG({});       // tipoId pedido -> tipoId acertado por el disparo
  const [visor, setVisor] = useStateG({ x: 226, y: 121 });
  const [agarra, setAgarra] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const escRef = useRefG(null);

  const VIS_W = 96, VIS_H = 74;
  const activo = datos.pedidos.filter((p) => !fotos[p.id])[0] || null;
  const completo = datos.pedidos.every((p) => !!fotos[p.id]);

  useEffectG(() => { listo(verificado || completo ? null : "faltan fotos"); }, [completo, verificado]);
  // ⚠ Esta ronda NO pone BORRAR: en su sitio va DISPARAR, y para cambiar una foto
  //   se vuelve a tocar la foto del carrete. Lo pidio asi la autora el 2026-12-11.
  useEffectG(() => {
    onAccion({ label: "📸 DISPARAR", puede: !verificado && !!activo, fn: disparar });
  }, [fotos, verificado, visor]);

  function aEscena(e) {
    const el = escRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const sx = J9_L8T1_ESC_W / r.width, sy = J9_L8T1_ESC_H / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  }
  function clamp(p) {
    return {
      x: Math.max(VIS_W / 2, Math.min(J9_L8T1_ESC_W - VIS_W / 2, p.x)),
      y: Math.max(VIS_H / 2, Math.min(J9_L8T1_ESC_H - VIS_H / 2, p.y)),
    };
  }
  function bajar(e) {
    if (verificado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = aEscena(e); if (p) setVisor(clamp(p));
    setAgarra(true);
  }
  function mover(e) { if (!agarra || verificado) return; const p = aEscena(e); if (p) setVisor(clamp(p)); }
  function soltar() { setAgarra(false); }

  function disparar() {
    if (verificado || !activo) return;
    const dentro = datos.mural.filter((m) => visor.x >= m.caja.x && visor.x < m.caja.x + m.caja.w && visor.y >= m.caja.y && visor.y < m.caja.y + m.caja.h)[0];
    setFotos((f) => Object.assign({}, f, { [activo.id]: dentro ? dentro.tipo.id : "nada" }));
  }
  function quitarFoto(pedidoId) {
    if (verificado) return;
    setFotos((f) => { const g = Object.assign({}, f); delete g[pedidoId]; return g; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pedidos.filter((p) => fotos[p.id] === p.id).length;
    setTimeout(() => {
      onSolve(aciertos === datos.pedidos.length, {
        emoji: "📸", a: "¿En qué foto está cada tipo de recurso?",
        userAnswer: datos.pedidos.map((p) => p.nombre + ": " + (fotos[p.id] === p.id ? "bien" : "mal")).join(" · "),
        correctAnswer: datos.pedidos.map((p) => p.nombre + " " + p.donde).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿En qué foto está cada tipo de recurso?</div>

      <div ref={escRef} data-qa="escena" onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
        style={{ width: J9_L8T1_ESC_W, height: J9_L8T1_ESC_H, position: "relative", borderRadius: 12, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.18)", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: verificado ? "default" : "grab", background: "#101a33" }}>
        {/* el mural: las cinco ilustraciones, una grande y cuatro en 2x2 */}
        {datos.mural.map((m) => (
          <J9L8Panel key={m.tipo.id} tipo={m.tipo} caja={m.caja} />
        ))}

        {/* el visor */}
        <div data-qa="visor" data-x={Math.round(visor.x)} data-y={Math.round(visor.y)} style={{
          position: "absolute", left: visor.x - VIS_W / 2, top: visor.y - VIS_H / 2, width: VIS_W, height: VIS_H,
          border: "2.5px solid #4fd8ff", borderRadius: 7, boxShadow: "0 0 0 2000px rgba(0,0,0,0.42)", pointerEvents: "none",
        }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 12, height: 2, background: "#4fd8ff", transform: "translate(-50%,-50%)" }} />
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 2, height: 12, background: "#4fd8ff", transform: "translate(-50%,-50%)" }} />
        </div>
      </div>

      {/* ⚠ El "Busca:" iba en letra pequeña al lado del boton y la autora no lo veia
          (2026-12-11). Ahora es un cartel propio, centrado y del ancho del mural. */}
      <div data-qa="busca" style={{
        width: 452, height: 36, boxSizing: "border-box", borderRadius: 10,
        border: "2px solid rgba(242,194,96,0.75)", background: "rgba(242,194,96,0.16)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15,
        color: "#fce9a8", letterSpacing: "0.04em",
      }}>
        {verificado ? "Mira lo que saliste a buscar" : activo ? (
          <>
            <span style={{ fontSize: 18 }}>{activo.e}</span>
            <span>BUSCA: {activo.nombre.toUpperCase()}</span>
          </>
        ) : "Ya tienes las tres fotos"}
      </div>
      <div data-qa="carrete" style={{ width: 452, display: "flex", gap: 8 }}>
        {datos.pedidos.map((p) => (
          <div key={p.id} onClick={() => { if (fotos[p.id]) quitarFoto(p.id); }} style={{ flex: 1, cursor: fotos[p.id] && !verificado ? "pointer" : "default" }}>
            <J9L8Polaroid tipo={p} disparo={fotos[p.id] || null} verificado={verificado} ancho="100%" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — EL MUELLE DE GUAYAQUIL · se COLOCA cada hito en su tramo de la linea
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ Los cinco hitos salen de las pp. 116-118 y NINGUNO lleva fecha inventada:
//   el libro dice "siglo XIX" para el cacao, "siglo XX" para el banano, "1911"
//   para el pozo de Ancon y "desde los anos setenta" para el petroleo como
//   principal fuente de ingresos. El posextractivismo no lleva fecha en el
//   libro: su tramo es "HOY", que es como lo escribe el recuadro.
// ⚠ `img`: la autora encontro la ronda "aburrida" el 2026-12-11 (tres tarjetas de
//   texto, la unica ronda del tema sin nada que mirar) y pidio ilustraciones.
//   Si falta un .jpg, ese hito cae a su emoji y no se rompe nada.
// ⚠ La de POSEX es la delicada: el posextractivismo es una idea, no una foto. Se
//   dibujo con las palabras del libro ("no supone abandonar del todo las actividades
//   extractivas sino abrir otras posibilidades"), por eso el pozo sigue ahi, pequeno.
const J9_L8T1_HITOS = [
  { id: "cacao",  e: "🍫", img: "assets/hito-cacao.jpg",  titulo: "El cacao",              tramo: "SIGLO XIX",    orden: 1, pie: "Se exporta como producto primario." },
  { id: "ancon",  e: "⛽", img: "assets/hito-ancon.jpg",  titulo: "El primer pozo de Ancón", tramo: "1911",       orden: 2, pie: "El hallazgo de petróleo en Santa Elena." },
  { id: "banano", e: "🍌", img: "assets/hito-banano.jpg", titulo: "El banano",             tramo: "SIGLO XX",     orden: 3, pie: "El otro gran producto de exportación." },
  { id: "crudo",  e: "🛢️", img: "assets/hito-crudo.jpg",  titulo: "El petróleo manda",      tramo: "AÑOS SETENTA", orden: 4, pie: "Pasa a ser la principal fuente de ingresos." },
  { id: "posex",  e: "🌱", img: "assets/hito-posex.jpg",  titulo: "El posextractivismo",   tramo: "HOY",          orden: 5, pie: "Abrir otras posibilidades sin dejarlo todo." },
];

// La estampa de un hito. A nivel de modulo, NO dentro de la ronda: un componente
// definido dentro de otro se remonta en cada render y la imagen parpadearia en
// cada movimiento del arrastre.
function J9L8Estampa({ hito, ancho, alto }) {
  const [hayImg, setHayImg] = useStateG(!!hito.img);
  return (
    <div style={{ width: ancho, height: alto, flexShrink: 0, borderRadius: 7, overflow: "hidden", background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {hayImg ? (
        <img src={hito.img} alt="" draggable={false} onError={() => setHayImg(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
      ) : (<span style={{ fontSize: Math.round(alto * 0.5) }}>{hito.e}</span>)}
    </div>
  );
}

const J9_L8T1_R3_KEY = "j9-l8t1-r3";

// ⚠ Cap 1 y no 2: con banco 5 y reparto de 3, un cap de 2 deja EXACTAMENTE 3
//   libres y la recarga serviria siempre el mismo trio.
function j9L8T1R3Build() {
  const idx = j9PickIdx(J9_L8T1_HITOS, 3, J9_L8T1_R3_KEY);
  j9Commit(J9_L8T1_R3_KEY, idx, 1);
  const elegidos = idx.map((i) => J9_L8T1_HITOS[i]).sort((a, b) => a.orden - b.orden);
  return { tramos: elegidos, bandeja: j9Shuffle(elegidos.map((h) => h.id)) };
}

function L8T1R3Muelle({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L8T1R3Build);
  const [puesto, setPuesto] = useStateG({});       // tramoId (= hitoId del tramo) -> hitoId
  const [arrastra, setArrastra] = useStateG(null);
  const [sobre, setSobre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const CHIP_W = 140, CHIP_H = 58;
  const libres = datos.bandeja.filter((id) => Object.keys(puesto).every((t) => puesto[t] !== id));
  const completo = Object.keys(puesto).length === datos.tramos.length;
  const hito = (id) => J9_L8T1_HITOS.filter((h) => h.id === id)[0];

  useEffectG(() => { listo(verificado || completo ? null : "faltan hitos"); }, [completo, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puesto).length > 0, fn: () => setPuesto({}) });
  }, [puesto, verificado]);

  function hueco(cx, cy) {
    let hit = null;
    datos.tramos.forEach((t) => {
      const el = huecoRef.current[t.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) hit = t.id;
    });
    return hit;
  }
  // ⚠ `desde` = el tramo del que sale la ficha (null si viene de la bandeja). Sin
  //   eso no se distingue un TOQUE para devolverla de un ARRASTRE a otro tramo,
  //   que es lo que pidio la autora el 2026-12-09 para el Libro 4.
  function bajar(e, id, desde) {
    if (verificado) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastra({ id: id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, desde: desde || null });
  }
  function mover(e) {
    if (!arrastra) return;
    setArrastra(Object.assign({}, arrastra, { x: e.clientX, y: e.clientY }));
    setSobre(hueco(e.clientX, e.clientY));
  }
  function quitar(tramoId) {
    setPuesto((p) => { const q = Object.assign({}, p); delete q[tramoId]; return q; });
  }
  function soltar(e) {
    if (!arrastra) return;
    const destino = hueco(e.clientX, e.clientY);
    const id = arrastra.id;
    const movido = Math.abs(e.clientX - arrastra.x0) > 6 || Math.abs(e.clientY - arrastra.y0) > 6;
    setArrastra(null); setSobre(null);
    if (!movido && arrastra.desde) { quitar(arrastra.desde); return; }
    if (!destino) { if (arrastra.desde) quitar(arrastra.desde); return; }
    if (destino === arrastra.desde) return;
    setPuesto((p) => {
      const q = Object.assign({}, p);
      const ocupante = q[destino];
      Object.keys(q).forEach((k) => { if (q[k] === id) delete q[k]; });
      q[destino] = id;
      if (ocupante && ocupante !== id && arrastra.desde) q[arrastra.desde] = ocupante;
      return q;
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.tramos.filter((t) => puesto[t.id] === t.id).length;
    setTimeout(() => {
      onSolve(aciertos === datos.tramos.length, {
        emoji: "⚓", a: "¿Cuándo pasó cada cosa en nuestra economía?",
        userAnswer: datos.tramos.map((t) => t.tramo + ": " + (puesto[t.id] ? hito(puesto[t.id]).titulo : "—")).join(" · "),
        correctAnswer: datos.tramos.map((t) => t.tramo + ": " + t.titulo).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const enMano = arrastra ? hito(arrastra.id) : null;

  return (
    <div onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, touchAction: "none" }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿Cuándo pasó cada cosa en nuestra economía?</div>

      {/* la bodega */}
      {/* ⚠ La bodega NO es un cuadro grande que se queda vacio: la autora rechazo el
          2026-12-11 el rectangulo de 110 px con una sola frase dentro ("centrado no es
          lleno"). Cuando se vacia, encoge a una barra con el aviso. */}
      <div data-qa="bodega" style={{ width: 452, height: libres.length === 0 ? 26 : CHIP_H + 12, boxSizing: "border-box", borderRadius: 11, border: libres.length === 0 ? "1.5px solid rgba(242,194,96,0.45)" : "1.5px dashed rgba(255,255,255,0.28)", background: libres.length === 0 ? "rgba(242,194,96,0.14)" : "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: libres.length === 0 ? 0 : 6, transition: "height 0.18s" }}>
        {libres.length === 0 ? (
          <div data-qa="aviso" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#f2c260", letterSpacing: "0.04em" }}>Ya puedes verificar</div>
        ) : libres.map((id) => {
          const h = hito(id);
          return (
            <div key={id} data-qa="hito" data-hito={id} onPointerDown={(e) => bajar(e, id, null)}
              style={{ width: CHIP_W, height: CHIP_H, boxSizing: "border-box", borderRadius: 9, border: "1.5px solid rgba(242,194,96,0.5)", background: "rgba(242,194,96,0.12)", display: "flex", alignItems: "center", gap: 6, padding: "0 6px", cursor: "grab", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", opacity: arrastra && arrastra.id === id ? 0.35 : 1 }}>
              <J9L8Estampa hito={h} ancho={42} alto={42} />
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", lineHeight: 1.05 }}>{h.titulo}</div>
            </div>
          );
        })}
      </div>

      {/* la linea del tiempo */}
      <div data-qa="linea" style={{ width: 452, height: libres.length === 0 ? 320 : 276, position: "relative", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.18)", background: "linear-gradient(180deg, rgba(79,216,255,0.08), rgba(0,0,0,0.34))", padding: "10px 8px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", transition: "height 0.18s" }}>
        {/* ⚠ El hilo que une los puntos. Sin el eran tres puntos sueltos y la "linea
            del tiempo" no se leia como una linea. Va DETRAS de las filas. */}
        <div style={{ position: "absolute", left: 130.5, top: 22, bottom: 22, width: 3, borderRadius: 999, background: "linear-gradient(180deg, rgba(79,216,255,0.15), #4fd8ff, rgba(79,216,255,0.15))", zIndex: 0 }} />
        {datos.tramos.map((t) => {
          const dentro = puesto[t.id];
          const h = dentro ? hito(dentro) : null;
          const bien = verificado && dentro === t.id;
          const apuntado = !verificado && sobre === t.id;
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, position: "relative", zIndex: 1 }}>
              <div style={{ width: 108, textAlign: "right", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#4fd8ff", letterSpacing: 0.5 }}>{t.tramo}</div>
              <div style={{ width: 11, height: 11, borderRadius: 999, background: "#4fd8ff", flexShrink: 0, boxShadow: "0 0 10px rgba(79,216,255,0.7)" }} />
              <div ref={(el) => { huecoRef.current[t.id] = el; }} data-qa="tramo" data-tramo={t.id} data-hito={dentro || ""} data-apuntado={apuntado ? "1" : "0"}
                onPointerDown={(e) => { if (dentro) bajar(e, dentro, t.id); }}
                style={{
                  flex: 1, height: 70, position: "relative", overflow: "hidden", boxSizing: "border-box", borderRadius: 9, padding: "4px 8px",
                  border: apuntado ? "2px solid #4fd8ff" : h ? "1.8px solid rgba(242,194,96,0.6)" : "1.5px dashed rgba(255,255,255,0.26)",
                  background: apuntado ? "rgba(79,216,255,0.16)" : h ? "rgba(242,194,96,0.12)" : "rgba(0,0,0,0.26)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
                  cursor: h && !verificado ? "grab" : "default", touchAction: "none", userSelect: "none", WebkitUserSelect: "none",
                  opacity: arrastra && arrastra.desde === t.id ? 0.35 : 1,
                }}>
                {h && (
                  <>
                    <div style={{ position: "absolute", inset: 0, opacity: 0.9, pointerEvents: "none" }}>
                      <J9L8Estampa hito={h} ancho="100%" alto="100%" />
                    </div>
                    {/* ⚠ El velo no es adorno: sin el, el pie de la tarjeta no se lee
                        sobre la ilustracion. */}
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,10,24,0.42), rgba(4,10,24,0.72))", pointerEvents: "none" }} />
                  </>
                )}
                {h ? (
                  <>
                    <div style={{ position: "relative", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}>{h.e} {h.titulo}</div>
                    {!verificado ? (
                      <div style={{ position: "relative", fontSize: 10, color: "#e9f2ff", textAlign: "center", lineHeight: 1.1, textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}>{h.pie}</div>
                    ) : bien ? (
                      <div data-qa="bien" style={{ position: "relative", fontSize: 11, fontWeight: 800, color: "#7df0b4", textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}>✓ bien</div>
                    ) : (
                      <div data-qa="revelado" data-mal="1" style={{ position: "relative", padding: "2px 8px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, textAlign: "center" }}>
                        ✗ Aquí va: {t.titulo}
                      </div>
                    )}
                  </>
                ) : verificado ? (
                  <div data-qa="revelado" style={{ position: "relative", padding: "2px 8px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, textAlign: "center" }}>
                    Aquí va: {t.titulo}
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontWeight: 700 }}>suelta aquí un hito</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {arrastra && enMano && (
        <J9L8Fantasma x={arrastra.x} y={arrastra.y} ancho={CHIP_W}>
          <div style={{ width: CHIP_W, height: CHIP_H, boxSizing: "border-box", borderRadius: 9, border: "1.8px solid rgba(242,194,96,0.8)", background: "rgba(42,26,0,0.95)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1 }}>
            <div style={{ fontSize: 15, lineHeight: 1 }}>{enMano.e}</div>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{enMano.titulo}</div>
          </div>
        </J9L8Fantasma>
      )}
    </div>
  );
}

// ── Las tres rondas del Libro 8 · Tema 4 ─────────────────────────────────────
// 3 + 3 + 3 = 9 crudas; el motor las escala y una partida perfecta da 10 ⭐.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
const L8T1_ROUNDS = [
  // ⚠ Bocadillos CORTOS: la autora rechazo el 2026-12-11 los de tres frases
  //   ("el bocadillo es muy largo y ni me explica como jugar"). Cada linea cabe
  //   entera en los 188 px del globo, y dice el GESTO, no la tarea. Lo de borrar
  //   salio del texto y se resolvio con una ✕ en la propia ficha.
  { C: L8T1R1Perfora, max: 3, verify: true, lento: true,
    bubble: ["Pulsa una provincia", "y no sueltes hasta", "que baje el taladro."].join(String.fromCharCode(10)) },
  { C: L8T1R2Camara, max: 3, verify: true, lento: true,
    bubble: ["Arrastra el visor", "y pulsa DISPARAR."].join(String.fromCharCode(10)) },
  { C: L8T1R3Muelle, max: 3, verify: true, lento: true,
    bubble: ["Arrastra cada hito", "a su tramo de la línea."].join(String.fromCharCode(10)) },
];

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

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 9 · TEMA 1 — "La participación del Estado en la economía y la sociedad"
// D.C.D. CS.4.2.15 · libro pp. 22-23 · cuaderno p. 14 · 13 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 6". NO SE TOCA. La autora lo
//   fijo el 2026-12-11: "este va a ser el primer tema del libro 9; en el texto
//   fisico se ve que es otro tema, eso debes ignorarlo". Va en el PRIMER boton
//   del Libro 9, su clave es `l9-t1` y el numero del libro no aparece en
//   ninguna parte de la pantalla. Si alguien abre el libro y "corrige" esto,
//   esta deshaciendo una decision suya, no un error.
//
// ⚠ No choca con el juego-11, que del Libro 9 tiene las revoluciones
//   independentistas y la Gran Colombia. Esto es otro tema entero.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-11): R1 "B · la fabrica del valor agregado", R3 "3-a · la balanza".
//   R1 PULSAR MAQUINAS que transforman un mismo producto (y verlo cambiar)
//   R2 REPARTIR una bolsa de fondos que no da para todo (+ / −)
//   R3 COLGAR de una balanza que se inclina de verdad
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — el GLOSARIO de la p. 23: "Valor agregado: es el valor economico que se
//        suma a cualquier producto que haya sido modificado, mejorado o al que
//        se le haya anadido algo durante su produccion", y el objetivo
//        "Promocionar la incorporacion del valor agregado" del art. 284 (p. 23).
//        Los cuatro productos son ejemplos corrientes, no datos del libro: por
//        eso la ronda NO afirma ni un precio ni una cifra de ninguno.
//   R2 — art. 286 (p. 23): Salud, Educacion y Justicia son los sectores
//        prioritarios de los egresos permanentes del Estado. Y p. 22: el modelo
//        economico pone las necesidades humanas por encima del mercado.
//        ⚠ Los 10 fondos son REGLA DE JUEGO, no presupuesto real: no hay
//          ninguna cifra en el libro y no se inventa ninguna. Por eso en
//          pantalla son fichas sin moneda ni cantidad.
//   R3 — art. 283 (p. 22): el ser humano es el fin del sistema economico, que
//        busca el equilibrio entre SOCIEDAD, ESTADO y MERCADO.
//
// ⚠ EL CUADERNO (p. 14) NO DA NINGUNA RONDA: sus cuatro ejercicios son de
//   respuesta abierta ("respuesta abierta; se debe constar una opinion propia").
//   No hay respuesta que corregir, asi que no se juega.
//
// ⚠ FUERA A PROPOSITO: las fotos del libro (personas reales), el QR, y los
//   nueve objetivos del art. 284 como lista para elegir — elegir 3 de 9 es el
//   quiz disfrazado que la autora tiene prohibido.
//
// ⚠ PARECIDO CON EL LIBRO 8 · TEMA 5: aquel tambien habla de materias primas y
//   maquinas. Se aviso a la autora antes de construir. Lo que lo separa es la
//   MANO: alli se traza una tuberia de una cosa a otra; aqui se le hacen cosas
//   a UN MISMO producto y se ve cambiar. Si aun asi se le hace repetido, lo que
//   se cambia es esta R1, no el tema del Libro 8.

// El enunciado va SIEMPRE en su cuadro celeste (modelo del juego-12).
const J9_L9T1_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};

// La banda ambar que lleva la regla o el aviso de la ronda. Sale del Libro 8:
// la autora rechazo un rotulo pequeno porque "casi no se nota".
const J9_L9T1_BANDA = {
  width: 452, boxSizing: "border-box", padding: "5px 10px", borderRadius: 10,
  border: "1.5px solid rgba(247,216,122,0.55)", background: "rgba(215,154,43,0.18)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
  color: "#f7d87a", textAlign: "center", lineHeight: 1.15,
};

// ⚠ A nivel de modulo: un componente definido dentro de otro se remonta en cada
//   render y la imagen parpadearia en cada pulsacion.
function J9L9Foto({ src, emoji, alto, ancho }) {
  const [hay, setHay] = useStateG(!!src);
  return (
    <div style={{
      width: ancho, height: alto, borderRadius: 12, overflow: "hidden",
      background: "#14223d", border: "1.5px solid rgba(255,255,255,0.22)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hay ? (
        <img src={src} alt="" draggable={false} onError={() => setHay(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (<span style={{ fontSize: Math.round(alto * 0.45) }}>{emoji}</span>)}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — EL OBRADOR DEL VALOR AGREGADO · se PULSAN las maquinas
// ═════════════════════════════════════════════════════════════════════════════
// Cada producto tiene TRES pasos que lo transforman y DOS que solo lo mueven o
// lo guardan. La foto cambia con cada paso que transforma; con los otros el
// producto se queda igual, y ahi esta la leccion: se descubre con la mano, no
// se lee en un cartel.
// ⚠ Nada se pinta de verde ni de rojo hasta ¡VERIFICAR!: la foto cambia porque
//   el producto cambia, que es un ESTADO, no un veredicto.
const J9_L9T1_PRODUCTOS = [
  // ⚠ DOS pasos que transforman y TRES que no, en los cuatro. Empezo con tres
  //   que transformaban y solo habia tres fotos, asi que el ultimo estado
  //   repetia la foto del anterior con otro rotulo: la foto decia una cosa y el
  //   texto otra. Si se le anade un tercer paso de valor a un producto, hay que
  //   anadirle TAMBIEN su cuarta foto, o vuelve el desajuste.
  { id: "cacao", nombre: "Cacao",
    rotulos: ["Cacao en grano", "Pasta de cacao", "Chocolate en barra"],
    emojis: ["🫘", "🟤", "🍫"],
    fotos: ["assets/va-cacao-1.jpg", "assets/va-cacao-2.jpg", "assets/va-cacao-3.jpg"],
    pasos: [
      { id: "moler", label: "MOLER", e: "⚙️", valor: true },
      { id: "ensacar", label: "ENSACAR", e: "🧺", valor: false },
      { id: "moldear", label: "MOLDEAR", e: "🍫", valor: true },
      { id: "apilar", label: "APILAR", e: "📦", valor: false },
      { id: "llevar", label: "LLEVAR", e: "🚚", valor: false },
    ] },
  { id: "madera", nombre: "Madera",
    rotulos: ["Troncos", "Tablones", "Silla terminada"],
    emojis: ["🪵", "🪚", "🪑"],
    fotos: ["assets/va-madera-1.jpg", "assets/va-madera-2.jpg", "assets/va-madera-3.jpg"],
    pasos: [
      { id: "aserrar", label: "ASERRAR", e: "🪚", valor: true },
      { id: "llevar2", label: "LLEVAR", e: "🚚", valor: false },
      { id: "armar", label: "ARMAR", e: "🔩", valor: true },
      { id: "apilar2", label: "APILAR", e: "📦", valor: false },
      { id: "pesar2", label: "PESAR", e: "⚖️", valor: false },
    ] },
  { id: "leche", nombre: "Leche",
    rotulos: ["Leche cruda", "Cuajada", "Queso"],
    emojis: ["🥛", "🧫", "🧀"],
    fotos: ["assets/va-leche-1.jpg", "assets/va-leche-2.jpg", "assets/va-leche-3.jpg"],
    pasos: [
      { id: "cuajar", label: "CUAJAR", e: "🥄", valor: true },
      { id: "envasar", label: "ENVASAR", e: "🧺", valor: false },
      { id: "prensar", label: "PRENSAR", e: "🧀", valor: true },
      { id: "guardar", label: "GUARDAR", e: "❄️", valor: false },
      { id: "llevar3", label: "LLEVAR", e: "🚚", valor: false },
    ] },
  { id: "algodon", nombre: "Algodón",
    rotulos: ["Copos de algodón", "Hilo", "Camisetas"],
    emojis: ["🌾", "🧵", "👕"],
    fotos: ["assets/va-algodon-1.jpg", "assets/va-algodon-2.jpg", "assets/va-algodon-3.jpg"],
    pasos: [
      { id: "hilar", label: "HILAR", e: "🧵", valor: true },
      { id: "pesar", label: "PESAR", e: "⚖️", valor: false },
      { id: "coser", label: "COSER", e: "🪡", valor: true },
      { id: "embalar", label: "EMBALAR", e: "📦", valor: false },
      { id: "llevar4", label: "LLEVAR", e: "🚚", valor: false },
    ] },
];

const J9_L9T1_R1_KEY = "j9-l9t1-r1";
// ⚠ DOS huecos, los que hacen falta y ni uno mas. La autora lo pidio el
//   2026-12-14: "solo me debe dejar elegir la cantidad necesaria". Si algun dia
//   un producto tuviera tres pasos de valor, esto deja de ser una constante.
const J9_L9T1_HUECOS_R1 = 2;

// ⚠ Banco 4 y se reparten 2: el cap tiene que ser 1. Con cap 2 quedarian
//   EXACTAMENTE 2 libres y saldria siempre la misma pareja.
function j9L9T1R1Build() {
  // Banco 4 → 1 producto: cap 3, el de la partida anterior queda bloqueado.
  // ⚠ UNO, no dos. La autora corto el boton de pasar de producto el 2026-12-14:
  //   "si hacemos solo el cacao entonces la ronda es solo del cacao".
  const idx = j9PickIdx(J9_L9T1_PRODUCTOS, 1, J9_L9T1_R1_KEY);
  // ⚠ CAP 2, no 3. Con 3 bloqueados de un banco de 4 solo queda UN candidato
  //   y la rueda sale siempre en el mismo orden: leche → madera → algodon →
  //   cacao, una y otra vez. Con 2 quedan dos y el turno deja de ser adivinable.
  j9Commit(J9_L9T1_R1_KEY, idx, 2);
  return {
    productos: idx.map((i) => J9_L9T1_PRODUCTOS[i]).map((p) => Object.assign({}, p, {
      // ⚠ El orden bueno se guarda ANTES de barajar los botones: es el orden en
      //   que estan escritos en el banco, y es el mismo de las tres fotos.
      orden: p.pasos.filter((x) => x.valor).map((x) => x.id),
      pasos: j9Shuffle(p.pasos),
    })),
  };
}

function L9T1R1Obrador({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R1Build);
  const [puestos, setPuestos] = useStateG([]);   // [pasoId] en el ORDEN elegido
  const [verificado, setVerificado] = useStateG(false);

  const prod = datos.productos[0];
  const paso = (id) => prod.pasos.filter((s) => s.id === id)[0];
  // ⚠ LA FOTO SOLO AVANZA MIENTRAS EL ORDEN SE CUMPLE. La autora lo cazo el
  //   2026-12-14: puso ARMAR antes que ASERRAR y la silla salio terminada.
   //   No es un veredicto: es el producto. No se puede armar lo que aun no se ha
  //   aserrado, asi que mientras el primer paso este mal la madera sigue cruda.
  //   Se cuenta el TRAMO INICIAL que coincide con el orden bueno, no cuantos
  //   pasos de valor hay sueltos.
  let nValor = 0;
  while (nValor < puestos.length && puestos[nValor] === prod.orden[nValor]) nValor++;
  const lleno = puestos.length >= J9_L9T1_HUECOS_R1;

  useEffectG(() => { listo(verificado || lleno ? null : "faltan pasos por elegir"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puestos.length > 0, fn: () => setPuestos([]) });
  }, [puestos, verificado]);

  function pulsar(pasoId) {
    if (verificado) return;
    setPuestos((l) => {
      const i = l.indexOf(pasoId);
      if (i >= 0) { const c = l.slice(); c.splice(i, 1); return c; }   // quitarlo
      if (l.length >= J9_L9T1_HUECOS_R1) return l;                    // ya no caben
      return l.concat([pasoId]);
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    // Una ⭐ por hueco con el paso que le toca, EN SU SITIO.
    const aciertos = prod.orden.filter((id, i) => puestos[i] === id).length;
    setTimeout(() => {
      onSolve(aciertos === J9_L9T1_HUECOS_R1, {
        emoji: "🏭", a: "¿Cuál es el primer paso y cuál viene después?",
        userAnswer: prod.nombre + ": " + (puestos.map((id) => paso(id).label).join(" → ") || "nada"),
        correctAnswer: prod.nombre + ": " + prod.orden.map((id) => paso(id).label).join(" → "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7 }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿Cuál es el primer paso y cuál viene después?</div>

      {/* El producto, tal como ha quedado con lo que le han hecho. */}
      <div data-qa="producto" data-prod={prod.id} data-estado={String(nValor)}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
        <J9L9Foto src={prod.fotos[nValor]} emoji={prod.emojis[nValor]} alto={206} ancho={260} />
        <div data-qa="rotulo" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 16, color: "#fff" }}>
          {prod.rotulos[nValor]}
        </div>
      </div>

      {/* LOS HUECOS. Son DOS y no mas: el ejercicio es decir cual va antes y
          cual despues, no marcar todo lo que suene bien. Ambar = "esto pusiste
          tu", nunca un veredicto. */}
      <div data-qa="huecos" style={{ width: 452, display: "flex", gap: 9, justifyContent: "center", alignItems: "center" }}>
        {Array.apply(null, { length: J9_L9T1_HUECOS_R1 }).map((_, i) => {
          const id = puestos[i];
          const s = id ? paso(id) : null;
          const bien = verificado && id === prod.orden[i];
          const mal = verificado && id && !bien;
          const vacio = verificado && !id;
          return (
            <div key={i} data-qa="hueco" data-puesto={i + 1} data-paso={id || ""}
              onClick={() => { if (id) pulsar(id); }}
              style={{
                width: 196, minHeight: 44, boxSizing: "border-box", borderRadius: 11, padding: "4px 8px",
                border: bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : vacio ? "2px solid #f7d87a"
                  : id ? "2px solid #f7d87a" : "1.5px dashed rgba(255,255,255,0.3)",
                background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)"
                  : id ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.3)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
                cursor: id && !verificado ? "pointer" : "default",
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#4fd8ff" }}>
                  {i === 0 ? "1.º" : "2.º"}
                </span>
                {s ? (
                  <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fff" }}>
                    {s.e} {s.label}{verificado ? "" : " ✕"}
                  </span>
                ) : (
                  <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)" }}>
                    {i === 0 ? "¿qué se hace primero?" : "¿y luego?"}
                  </span>
                )}
              </div>
              {/* ⚠ LA RESPUESTA SE ESCRIBE AQUI. La autora la pidio el 2026-12-14:
                  "no me muestra cual es la respuesta correcta". */}
              {mal || vacio ? (
                <span data-qa="revelado" style={{ fontSize: 9.5, fontWeight: 800, color: mal ? "#ff9a9a" : "#f7d87a" }}>
                  {(mal ? "✗ " : "") + "aquí va " + paso(prod.orden[i]).label}
                </span>
              ) : bien ? (
                <span data-qa="bien" style={{ fontSize: 9.5, fontWeight: 800, color: "#7df0b4" }}>✓ bien</span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Los cinco pasos del obrador. Solo DOS transforman: los otros tres
          mueven o guardan, y por eso la foto no cambia con ellos. */}
      <div data-qa="maquinas" style={{ width: 452, display: "flex", gap: 6 }}>
        {prod.pasos.map((s) => {
          const puesto = puestos.indexOf(s.id) >= 0;
          // ⚠ Cuando los dos huecos estan llenos, lo demas se APAGA: la autora
          //   pidio el 2026-12-14 que solo deje elegir los que hacen falta.
          const apagado = verificado || (lleno && !puesto);
          return (
            <button key={s.id} data-qa="maquina" data-paso={s.id} data-puesto={puesto ? "1" : "0"}
              onClick={() => pulsar(s.id)} disabled={apagado}
              style={{
                flex: 1, height: 80, boxSizing: "border-box", borderRadius: 12, padding: 4,
                border: puesto ? "2px solid #f7d87a" : "1.5px solid rgba(255,255,255,0.22)",
                background: puesto ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)",
                color: "#fff", cursor: apagado ? "default" : "pointer",
                opacity: apagado && !puesto ? 0.35 : 1,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
              }}>
              <span style={{ fontSize: 23, lineHeight: 1 }}>{s.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, letterSpacing: 0.2 }}>{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL PRESUPUESTO DEL ESTADO · se REPARTE una bolsa que no da para todo
// ═════════════════════════════════════════════════════════════════════════════
// No se elige la respuesta buena: se reparte, y lo que queda al final ES la
// respuesta. La regla va escrita en la banda, no hay que adivinarla.
// ⚠ Las fichas NO llevan cantidad ni moneda, a proposito: el libro no da ni una
//   cifra de presupuesto y aqui no se inventa ninguna.
const J9_L9T1_PRIORITARIOS = [
  { id: "salud", nombre: "Salud", e: "🏥" },
  { id: "educacion", nombre: "Educación", e: "📚" },
  { id: "justicia", nombre: "Justicia", e: "⚖️" },
];
// Los demas NO son "malos": simplemente el art. 286 no los nombra prioritarios.
const J9_L9T1_OTROS = [
  { id: "deporte", nombre: "Deporte", e: "⚽" },
  { id: "turismo", nombre: "Turismo", e: "✈️" },
  { id: "cultura", nombre: "Cultura", e: "🎭" },
  { id: "carreteras", nombre: "Carreteras", e: "🛣️" },
  // Tres mas, 2026-12-14: con cuatro solo salian 4 repartos y al quinto repaso
  // ya los habia visto todos. La autora los aprobo antes de escribirlos.
  { id: "ambiente", nombre: "Ambiente", e: "🌳" },
  { id: "vivienda", nombre: "Vivienda", e: "🏠" },
  { id: "transporte", nombre: "Transporte", e: "🚌" },
];

const J9_L9T1_R2_KEY = "j9-l9t1-r2";
const J9_L9T1_FONDOS = 10;
// ⚠ UN reparto que cumple la regla, para poder ENSEÑAR la respuesta al
//   revelar. La autora lo pidio el 2026-12-14: "aqui no me dice cual era la
//   opcion correcta y deberia decirmelo". No es "la" respuesta —hay muchas—,
//   por eso se escribe como ejemplo. Sale de los propios numeros: no se teclea.
const J9_L9T1_CADA_PRIO = Math.floor((J9_L9T1_FONDOS - 1) / J9_L9T1_PRIORITARIOS.length);
const J9_L9T1_SOBRA = J9_L9T1_FONDOS - J9_L9T1_CADA_PRIO * J9_L9T1_PRIORITARIOS.length;

// ⚠ Banco 7 de "otros" y se reparten 3: cap 3, que deja 4 candidatos. NUNCA
//   un cap que deje exactamente 3 libres: el trio se volveria fijo.
function j9L9T1R2Build() {
  const idx = j9PickIdx(J9_L9T1_OTROS, 3, J9_L9T1_R2_KEY);
  j9Commit(J9_L9T1_R2_KEY, idx, 3);
  const otros = idx.map((i) => Object.assign({}, J9_L9T1_OTROS[i], { prio: false }));
  const prio = J9_L9T1_PRIORITARIOS.map((s) => Object.assign({}, s, { prio: true }));
  return { sectores: j9Shuffle(prio.concat(otros)) };
}

function L9T1R2Presupuesto({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R2Build);
  const [dado, setDado] = useStateG({});   // sectorId -> n
  const [verificado, setVerificado] = useStateG(false);

  const puesto = datos.sectores.reduce((a, s) => a + (dado[s.id] || 0), 0);
  const quedan = J9_L9T1_FONDOS - puesto;
  const maxOtros = datos.sectores.filter((s) => !s.prio).reduce((m, s) => Math.max(m, dado[s.id] || 0), 0);
  // Contra QUIEN se compite. Solo se nombra AL REVELAR, en la tarjeta del
  // prioritario que fallo: un marcador en vivo lo rechazo la autora el
  // 2026-12-14 en cuanto lo vio ("eso no deberia ir").
  const lider = datos.sectores.filter((s) => !s.prio && (dado[s.id] || 0) === maxOtros)[0];

  useEffectG(() => { listo(verificado || quedan === 0 ? null : "aún te quedan fondos"); }, [dado, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puesto > 0, fn: () => setDado({}) });
  }, [dado, verificado]);

  function mover(sectorId, d) {
    if (verificado) return;
    setDado((f) => {
      const n = (f[sectorId] || 0) + d;
      if (n < 0) return f;
      if (d > 0 && quedan <= 0) return f;
      return Object.assign({}, f, { [sectorId]: n });
    });
  }

  // ⚠ ESTRICTO, no >=. La banda dice "mas que cualquier otro" y empatar NO es
//   mas: con >= un prioritario con 2 y Carreteras con 2 salia "✓ prioritario",
//   que es justo lo que la autora cazo el 2026-12-14. La regla que se lee en
//   pantalla y la que corrige el juego tienen que ser la misma.
  function bienDe(s) { return s.prio && (dado[s.id] || 0) > maxOtros; }
  // El prioritario mas bajo, para poder decirle a un NO prioritario a quien paso.
  const minPrio = datos.sectores.filter((s) => s.prio).reduce((m, s) => Math.min(m, dado[s.id] || 0), 99);
  const victima = datos.sectores.filter((s) => s.prio && (dado[s.id] || 0) === minPrio)[0];

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.sectores.filter(bienDe).length;
    setTimeout(() => {
      onSolve(aciertos === 3, {
        emoji: "🏛️", a: "¿En qué gasta primero el Estado?",
        userAnswer: datos.sectores.map((s) => s.nombre + ": " + (dado[s.id] || 0)).join(" · "),
        correctAnswer: "Salud, Educación y Justicia nunca en cero y nunca por debajo de los demás",
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿En qué gasta primero el Estado?</div>

      <div data-qa="banda" style={J9_L9T1_BANDA}>
        {!verificado
          ? "Salud, Educación y Justicia tienen que quedar con más que cualquier otro"
          : "Así sí: " + J9_L9T1_CADA_PRIO + " a Salud, " + J9_L9T1_CADA_PRIO + " a Educación, "
            + J9_L9T1_CADA_PRIO + " a Justicia y " + J9_L9T1_SOBRA + " para otro"}
      </div>

      {/* La bolsa comun, que se vacia a la vista. */}
      <div data-qa="bolsa" style={{ width: 452, display: "flex", gap: 5, alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#e9f2ff", marginRight: 4 }}>
          SIN REPARTIR
        </span>
        {Array.apply(null, { length: J9_L9T1_FONDOS }).map((_, i) => (
          <span key={i} data-qa="fondo" data-lleno={i < quedan ? "1" : "0"} style={{
            width: 13, height: 13, borderRadius: 999,
            background: i < quedan ? "#f7d87a" : "rgba(255,255,255,0.14)",
            border: "1.2px solid " + (i < quedan ? "#f7d87a" : "rgba(255,255,255,0.25)"),
          }} />
        ))}
      </div>

      {/* Los seis sectores. */}
      <div data-qa="sectores" style={{ width: 452, display: "flex", flexWrap: "wrap", gap: 7 }}>
        {datos.sectores.map((s) => {
          const n = dado[s.id] || 0;
          const bien = verificado && bienDe(s);
          // ⚠ El marco rojo es SOLO del prioritario que no llego. El no prioritario
          //   que se paso lo dice en ambar y en voz baja: el error es uno solo
          //   —los prioritarios no quedaron arriba— y no se repite seis veces.
          const mal = verificado && s.prio && !bien;
          const seAlargo = verificado && !s.prio && n >= minPrio;
          return (
            <div key={s.id} data-qa="sector" data-sector={s.id} data-prio={s.prio ? "1" : "0"} data-n={String(n)}
              style={{
                width: 146, height: 160, boxSizing: "border-box", borderRadius: 12, padding: "8px 6px",
                border: bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : "1.5px solid rgba(255,255,255,0.22)",
                background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)" : "rgba(0,0,0,0.38)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5,
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 22, lineHeight: 1 }}>{s.e}</span>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5, color: "#fff" }}>{s.nombre}</span>
              </div>
              <div data-qa="fichas" style={{ minHeight: 38, display: "flex", gap: 3, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
                {n === 0 ? (
                  <span style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.35)" }}>sin fondos</span>
                ) : Array.apply(null, { length: n }).map((_, i) => (
                  <span key={i} style={{ width: 15, height: 15, borderRadius: 999, background: "#f7d87a", border: "1.2px solid #ffeab0" }} />
                ))}
              </div>
              {!verificado ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <button data-qa="menos" onClick={() => mover(s.id, -1)} disabled={n === 0}
                    style={{ width: 44, height: 32, borderRadius: 8, border: "1.3px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 800, fontSize: 17, cursor: n === 0 ? "default" : "pointer", opacity: n === 0 ? 0.35 : 1 }}>−</button>
                  <button data-qa="mas" onClick={() => mover(s.id, 1)} disabled={quedan === 0}
                    style={{ width: 44, height: 32, borderRadius: 8, border: "1.3px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 800, fontSize: 17, cursor: quedan === 0 ? "default" : "pointer", opacity: quedan === 0 ? 0.35 : 1 }}>+</button>
                </div>
              ) : s.prio ? (
                <div data-qa={bien ? "bien" : "revelado"} style={{
                  padding: "1px 7px", borderRadius: 999,
                  background: bien ? "#1f9d57" : "#c0392b",
                  border: "1.2px solid " + (bien ? "#7df0b4" : "#ff9a9a"),
                  color: bien ? "#032616" : "#fff",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center",
                }}>{bien ? "✓ prioritario"
                  : n === 0 ? "✗ se quedó en cero"
                    : "✗ necesitaba más"}</div>
              ) : seAlargo ? (
                /* ⚠ Un no prioritario NO es "malo" por llevarse fondos: lo es por
                   llevarse tanto como un prioritario. Y aun asi no grita: va en
                   AMBAR y sin ✗, porque el fallo que cuenta ya lo dicen los tres
                   de arriba. */
                <div data-qa="revelado" style={{
                  fontSize: 9, fontWeight: 800, color: "#f7d87a", textAlign: "center",
                }}>{"se llevó tanto como " + victima.nombre}</div>
              ) : (
                <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.45)" }}>no prioritario</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA BALANZA DEL ARTICULO 283 · se CUELGA y la balanza se inclina
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ POR QUE SE JUEGAN TRES Y NO MAS, uno de cada sitio: asi la balanza queda
//   recta en cuanto los tres sitios tienen algo, SE HAYA ACERTADO O NO. Si la
//   balanza solo se nivelase con la respuesta buena seria un veredicto antes de
//   ¡VERIFICAR!, que esta prohibido. La inclinacion dice "te falta repartir",
//   nunca "has acertado".
// ⚠ El "que" NO es adorno: sin el, la ronda exige saberse el tema de antes y
//   queda ROTA (regla 18). La autora la jugo el 2026-12-14 y no entendio de
//   que iba, con razon: el tablero ponia tres nombres y ninguna definicion.
const J9_L9T1_BRAZOS = [
  { id: "sociedad", nombre: "SOCIEDAD", que: "las personas y sus familias", donde: "izq" },
  { id: "estado", nombre: "ESTADO", que: "lo que es de todos", donde: "base" },
  { id: "mercado", nombre: "MERCADO", que: "donde se compra y se vende", donde: "der" },
];
const J9_L9T1_COSAS = [
  { id: "familias", nombre: "Las familias", e: "👨‍👩‍👧", brazo: "sociedad" },
  { id: "vecinos", nombre: "Los vecinos del barrio", e: "🤝", brazo: "sociedad" },
  { id: "hospital", nombre: "El hospital público", e: "🏥", brazo: "estado" },
  { id: "escuela", nombre: "La escuela pública", e: "📚", brazo: "estado" },
  { id: "tiendas", nombre: "Las tiendas", e: "🏪", brazo: "mercado" },
  { id: "empresas", nombre: "Las empresas", e: "🏭", brazo: "mercado" },
  // ⚠ TRES por brazo y no dos. Con dos y cap 1 el turno es forzado: salian
  //   SIEMPRE los mismos dos tableros alternandose. Con tres hay dos candidatos
  //   libres en cada brazo y el tablero cambia de verdad al recargar.
  { id: "personas", nombre: "Las personas del país", e: "🧑‍🤝‍🧑", brazo: "sociedad" },
  { id: "juzgados", nombre: "Los juzgados", e: "⚖️", brazo: "estado" },
  { id: "precios", nombre: "Los precios de las cosas", e: "💲", brazo: "mercado" },
  // ⚠ CUATRO por brazo desde el 2026-12-14: con tres, la autora recargaba y
  //   veia salir las mismas cosas una y otra vez. Con cuatro y cap 2 quedan dos
  //   candidatos libres en cada brazo y nada vuelve hasta tres partidas despues.
  { id: "comunidades", nombre: "Las comunidades", e: "🏘️", brazo: "sociedad" },
  { id: "parques", nombre: "Los parques públicos", e: "🌳", brazo: "estado" },
  { id: "bancos", nombre: "Los bancos", e: "🏦", brazo: "mercado" },
];

const J9_L9T1_R3_KEY = "j9-l9t1-r3";

// Se saca UNA cosa de cada brazo. Banco 2 por brazo → cap 1: la de la partida
// anterior queda bloqueada y sale la otra.
function j9L9T1R3Build() {
  const cosas = J9_L9T1_BRAZOS.map((b) => {
    const pool = J9_L9T1_COSAS.filter((c) => c.brazo === b.id);
    const key = J9_L9T1_R3_KEY + "-" + b.id;
    const i = j9PickIdx(pool, 1, key);
    j9Commit(key, i, 2);   // banco 4 por brazo → cap 2: quedan 2 candidatos
    return pool[i[0]];
  });
  return { cosas: j9Shuffle(cosas) };
}

function L9T1R3Balanza({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R3Build);
  const [puesto, setPuesto] = useStateG({});     // brazoId -> cosaId
  const [arrastra, setArrastra] = useStateG(null);
  const [sobre, setSobre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const libres = datos.cosas.filter((c) => J9_L9T1_BRAZOS.every((b) => puesto[b.id] !== c.id));
  const completo = J9_L9T1_BRAZOS.every((b) => !!puesto[b.id]);
  const cosa = (id) => J9_L9T1_COSAS.filter((c) => c.id === id)[0];

  // La inclinacion sale SOLO de cuantas cosas cuelgan a cada lado.
  const nIzq = puesto.sociedad ? 1 : 0;
  const nDer = puesto.mercado ? 1 : 0;
  const giro = (nDer - nIzq) * 9;

  useEffectG(() => { listo(verificado || completo ? null : "la balanza aún está coja"); }, [puesto, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puesto).length > 0, fn: () => setPuesto({}) });
  }, [puesto, verificado]);

  function hueco(cx, cy) {
    let hit = null;
    J9_L9T1_BRAZOS.forEach((b) => {
      const el = huecoRef.current[b.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) hit = b.id;
    });
    return hit;
  }
  function bajar(e, id, desde) {
    if (verificado) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastra({ id: id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, desde: desde || null });
  }
  function mover(e) {
    if (!arrastra) return;
    setArrastra(Object.assign({}, arrastra, { x: e.clientX, y: e.clientY }));
    setSobre(hueco(e.clientX, e.clientY));
  }
  function quitar(brazoId) {
    setPuesto((p) => { const q = Object.assign({}, p); delete q[brazoId]; return q; });
  }
  function soltar(e) {
    if (!arrastra) return;
    const destino = hueco(e.clientX, e.clientY);
    const id = arrastra.id;
    const movido = Math.abs(e.clientX - arrastra.x0) > 6 || Math.abs(e.clientY - arrastra.y0) > 6;
    setArrastra(null); setSobre(null);
    if (!movido && arrastra.desde) { quitar(arrastra.desde); return; }
    if (!destino) { if (arrastra.desde) quitar(arrastra.desde); return; }
    if (destino === arrastra.desde) return;
    setPuesto((p) => {
      const q = Object.assign({}, p);
      const ocupante = q[destino];
      Object.keys(q).forEach((k) => { if (q[k] === id) delete q[k]; });
      q[destino] = id;
      if (ocupante && ocupante !== id && arrastra.desde) q[arrastra.desde] = ocupante;
      return q;
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = J9_L9T1_BRAZOS.filter((b) => { const c = cosa(puesto[b.id]); return c && c.brazo === b.id; }).length;
    const nom = (bid) => { const c = cosa(puesto[bid]); return c ? c.nombre : "—"; };
    setTimeout(() => {
      onSolve(aciertos === J9_L9T1_BRAZOS.length, {
        emoji: "⚖️", a: "¿A cuál de los tres pertenece cada cosa?",
        userAnswer: J9_L9T1_BRAZOS.map((b) => b.nombre + ": " + nom(b.id)).join(" · "),
        correctAnswer: J9_L9T1_BRAZOS.map((b) => b.nombre + ": " + datos.cosas.filter((c) => c.brazo === b.id)[0].nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const PLATO_W = 150, PLATO_H = 82;

  function Plato({ brazo }) {
    const id = puesto[brazo.id];
    const c = id ? cosa(id) : null;
    const buena = datos.cosas.filter((x) => x.brazo === brazo.id)[0];
    const bien = verificado && c && c.brazo === brazo.id;
    const mal = verificado && c && c.brazo !== brazo.id;
    const vacio = verificado && !c;
    return (
      <div ref={(el) => { huecoRef.current[brazo.id] = el; }}
        data-qa="plato" data-brazo={brazo.id} data-cosa={id || ""} data-apuntado={sobre === brazo.id ? "1" : "0"}
        onPointerDown={(e) => { if (id) bajar(e, id, brazo.id); }}
        style={{
          width: PLATO_W, minHeight: PLATO_H, boxSizing: "border-box", borderRadius: 11, padding: "4px 5px",
          border: sobre === brazo.id ? "2.5px solid #4fd8ff"
            : bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : vacio ? "2px solid #f7d87a"
              : "1.5px solid rgba(255,255,255,0.25)",
          background: sobre === brazo.id ? "rgba(79,216,255,0.2)" : "rgba(0,0,0,0.42)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
          cursor: id && !verificado ? "grab" : "default",
        }}>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#4fd8ff", letterSpacing: 0.4 }}>{brazo.nombre}</div>
        <div data-qa="que" style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.55)", textAlign: "center", lineHeight: 1.05 }}>{brazo.que}</div>
        {c ? (
          <>
            <div style={{ fontSize: 23, lineHeight: 1 }}>{c.e}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{c.nombre}</div>
          </>
        ) : !verificado ? (
          <div style={{ fontSize: 9.5, fontWeight: 700, color: "rgba(255,255,255,0.35)" }}>cuelga aquí</div>
        ) : null}
        {bien ? (
          <div data-qa="bien" style={{ fontSize: 9.5, fontWeight: 800, color: "#7df0b4" }}>✓ bien</div>
        ) : mal ? (
          <div data-qa="revelado" data-mal="1" style={{ padding: "1px 7px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
            ✗ Aquí va: {buena.nombre}
          </div>
        ) : vacio ? (
          <div data-qa="revelado" style={{ padding: "1px 7px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
            Aquí va: {buena.nombre}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, touchAction: "none" }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿A cuál de los tres pertenece cada cosa?</div>

      <div data-qa="balanza" style={{ width: 452, height: verificado ? 352 : 300, position: "relative" }}>
        {/* el brazo, que se inclina de verdad */}
        <div style={{
          position: "absolute", left: 46, right: 46, top: 52, height: 7, borderRadius: 999,
          background: "linear-gradient(90deg, #4fd8ff, #a8e8ff, #4fd8ff)",
          transform: "rotate(" + giro + "deg)", transformOrigin: "50% 50%",
          transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)",
        }} />
        {/* las cuerdas: sin ellas los platos parecen tres cajas sueltas */}
        {[-1, 1].map((lado) => (
          <div key={lado} style={{
            position: "absolute", left: lado < 0 ? 74 : "auto", right: lado < 0 ? "auto" : 74,
            top: 57 + lado * giro * 2.65, width: 2.5, height: 14,
            background: "rgba(79,216,255,0.7)", borderRadius: 999,
            transition: "top 420ms cubic-bezier(.3,1.4,.5,1)",
          }} />
        ))}
        {/* el fiel */}
        <div style={{ position: "absolute", left: "50%", top: 36, width: 14, height: 14, marginLeft: -7, borderRadius: 999, background: "#4fd8ff" }} />
        {/* la columna, que es el ESTADO */}
        <div style={{ position: "absolute", left: "50%", top: 50, width: 7, marginLeft: -3.5, height: verificado ? 182 : 128, background: "rgba(79,216,255,0.45)", borderRadius: 999 }} />

        <div style={{ position: "absolute", left: 0, top: 70, transform: "translateY(" + (-giro * 2.65) + "px)", transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)" }}>
          <Plato brazo={J9_L9T1_BRAZOS[0]} />
        </div>
        <div style={{ position: "absolute", right: 0, top: 70, transform: "translateY(" + (giro * 2.65) + "px)", transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)" }}>
          <Plato brazo={J9_L9T1_BRAZOS[2]} />
        </div>
        <div style={{ position: "absolute", left: "50%", top: verificado ? 240 : 186, marginLeft: -PLATO_W / 2 }}>
          <Plato brazo={J9_L9T1_BRAZOS[1]} />
        </div>
      </div>

      {/* la bandeja; cuando se vacia se encoge y avisa de que ya se puede
          verificar. Al verificar desaparece: ya no tiene nada que decir. */}
      {!verificado ? (
      /* ⚠ Vacia NO se queda muda (sigue avisando de que ya se puede
          verificar) pero TAMPOCO sigue siendo una barra de 452 px con el borde
          de rayas: la autora lo corto el 2026-12-14 ("esta feo eso asi"). Al
          vaciarse se queda en una pastilla pequena, sin caja. */
      <div data-qa="bandeja" style={{
        width: libres.length === 0 ? "auto" : 452, minHeight: libres.length === 0 ? 0 : 70, boxSizing: "border-box",
        borderRadius: 11,
        border: libres.length === 0 ? "none" : "1.5px dashed rgba(255,255,255,0.22)",
        background: libres.length === 0 ? "transparent" : "rgba(0,0,0,0.25)",
        display: "flex", gap: 7, alignItems: "center", justifyContent: "center", padding: libres.length === 0 ? 0 : 5,
      }}>
        {libres.length === 0 ? (
          <div data-qa="aviso" style={{
            padding: "4px 14px", borderRadius: 999, background: "rgba(215,154,43,0.9)",
            border: "1.3px solid #f7d87a", color: "#3a2500",
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
          }}>ya puedes verificar</div>
        ) : libres.map((c) => (
          <div key={c.id} data-qa="ficha" data-cosa={c.id}
            onPointerDown={(e) => bajar(e, c.id, null)}
            style={{
              width: 150, minHeight: 58, boxSizing: "border-box", borderRadius: 11, padding: "4px 6px",
              border: "1.5px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.08)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
              cursor: "grab", opacity: arrastra && arrastra.id === c.id ? 0.35 : 1,
            }}>
            <div style={{ fontSize: 22, lineHeight: 1 }}>{c.e}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{c.nombre}</div>
          </div>
        ))}
      </div>
      ) : null}

      {arrastra ? (
        <PortalToBody>
          <div style={{
            position: "fixed", left: arrastra.x, top: arrastra.y, transform: "translate(-50%,-50%)",
            pointerEvents: "none", zIndex: 9999,
            padding: "4px 9px", borderRadius: 10, background: "rgba(10,20,40,0.95)",
            border: "2px solid #4fd8ff", color: "#fff",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
          }}>
            <div style={{ fontSize: 16, lineHeight: 1 }}>{cosa(arrastra.id).e}</div>
            <div style={{ fontSize: 9.5, fontWeight: 700 }}>{cosa(arrastra.id).nombre}</div>
          </div>
        </PortalToBody>
      ) : null}
    </div>
  );
}

// ── Las tres rondas del Libro 9 · Tema 1 ─────────────────────────────────────
// 2 + 3 + 3 = 8 crudas; el motor las escala y una partida perfecta da 10 ⭐.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
// ⚠ Bocadillos CORTOS, de gesto: cada linea cabe entera en los 188 px del globo.
const L9T1_ROUNDS = [
  { C: L9T1R1Obrador, max: 2, verify: true, lento: true,
    // ⚠ Nada de "las maquinas": tres de los cinco pasos NO son maquinas, y son
    //   justo la mitad del ejercicio. Lo canto la autora el 2026-12-14.
    bubble: ["Pulsa el paso que va", "primero y luego el", "siguiente."].join(String.fromCharCode(10)) },
  { C: L9T1R2Presupuesto, max: 3, verify: true, lento: true,
    bubble: ["Pulsa + y − hasta", "repartir todos", "los fondos."].join(String.fromCharCode(10)) },
  { C: L9T1R3Balanza, max: 3, verify: true, lento: true,
    bubble: ["Arrastra cada uno", "a su sitio", "de la balanza."].join(String.fromCharCode(10)) },
];

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 9 · TEMA 2 — "Ecuador: problemas economicos y alternativas de solucion"
// D.C.D. CS.4.2.16 · libro pp. 41-42 · cuaderno p. 23 · 13 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 4". NO SE TOCA. La autora lo
//   fijo el 2026-12-11: "este va a ser el segundo tema del libro 9; en el texto
//   fisico se ve que es otro tema, eso debes ignorar". Va en el SEGUNDO boton
//   del Libro 9, su clave es `l9-t2` y el numero del libro no aparece en
//   ninguna parte de la pantalla. Es la misma situacion del Tema 1, que
//   impreso dice "TEMA 6".
//
// ⚠ No choca con el juego-11, que del Libro 9 tiene los proyectos de
//   integracion y las revoluciones independentistas.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-11):
//   R1 DESLIZAR tres agujas hasta la cifra que dice el libro
//   R2 REORDENAR metiendo la ficha en medio (las demas se apartan)
//   R3 TACHAR lo que esta mal dicho en un cartel
//
// ⚠ NINGUNA MANO SE REPITE CON EL LIBRO 9 · TEMA 1, que se queda con pulsar las
//   maquinas, repartir con + y − y colgar en la balanza. La regla que fijo la
//   autora el 2026-12-11 es DENTRO DEL MISMO LIBRO: repetir una mano de un
//   libro anterior (aqui *reordenar*, que ya esta en el Libro 8 · Tema 5) esta
//   expresamente permitido — "no importa si en el libro 9 se repiten mecanicas
//   de libros anteriores con que en el mismo libro no se repitan".
//
// ⚠ FUERA A PROPOSITO: los 12 indicadores como ejercicio de clasificar (es el
//   "pon cada cosa en su grupo" que la autora rechaza en bloque), las fotos de
//   personas de las paginas, y los ejercicios 1 y 4 del cuaderno, que son de
//   respuesta abierta y no tienen respuesta que corregir.

const J9_L9T2_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};

const J9_L9T2_BANDA = {
  width: 452, boxSizing: "border-box", padding: "6px 11px", borderRadius: 10,
  border: "1.5px solid #f2c260", background: "#2a1d06",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
  color: "#ffe9ae", textAlign: "center", lineHeight: 1.25,
};

// ⚠ A nivel de modulo: un componente definido dentro de otro se remonta en cada
//   pointermove y el arrastre va a tirones.
function J9L9T2Foto({ src, emoji, lado }) {
  const [hay, setHay] = useStateG(!!src);
  return (
    <div style={{
      width: lado, height: lado, flex: "0 0 auto", borderRadius: 9, overflow: "hidden",
      background: "#14223d", border: "1.2px solid rgba(255,255,255,0.2)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hay ? (
        <img src={src} alt="" draggable={false} onError={() => setHay(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (<span style={{ fontSize: Math.round(lado * 0.52) }}>{emoji}</span>)}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — LAS TRES AGUJAS · se DESLIZA cada aguja hasta su cifra
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ LA RONDA SE RESUELVE LEYENDO LO QUE SE VE. Nadie tiene por que saberse de
//   memoria la pobreza de un año: la frase del cuaderno esta en pantalla, en la
//   banda ambar, con las tres cifras. El trabajo es repartir cada cifra en su
//   aguja y afinar el deslizamiento, no recordar nada.
//
// ⚠⚠ BANCO INCOMPLETO — LEER ANTES DE TOCAR ESTO ⚠⚠
//   El grafico del cuaderno p. 23 trae QUINCE años (dic-09 … dic-23) con sus
//   tres series rotuladas, y el banco de esta ronda deberia ser esos quince:
//   cada partida sortearia un año distinto con anti-repeticion FIFO.
//   Aqui solo hay UNO (2023) porque es el unico cuyas cifras constan escritas
//   con letra en el propio cuaderno ("la tasa de pobreza multidimensional fue
//   de 37,3% a nivel nacional; 23,0% en el area urbana y 67,9% en el sector
//   rural"). Las de los otros catorce años estan en el grafico, pero en la
//   captura que mando la autora no se leen con seguridad, y la regla 10 es
//   absoluta: NO SE INVENTA NI UNA CIFRA en material escolar.
//   MIENTRAS HAYA UN SOLO AÑO, ESTA RONDA NO TIENE VARIEDAD: siempre sale el
//   mismo ejercicio. En cuanto lleguen las cifras, se añaden filas a
//   J9_L9T2_ANOS y la variedad se enciende sola (el sorteo ya esta escrito).
const J9_L9T2_ANOS = [
  // { anio, nacional, urbano, rural, frase } — la frase es la del cuaderno.
  { anio: 2023, nacional: 37.3, urbano: 23.0, rural: 67.9,
    frase: "En diciembre de 2023, la tasa de pobreza multidimensional fue del 37,3 % a nivel nacional; 23,0 % en el área urbana y 67,9 % en el sector rural." },
];

const J9_L9T2_SERIES = [
  // ⚠ La bandera 🇪🇨 NO se dibuja en Windows: sale el texto "EC" al lado del
  //   rotulo. La autora lo canto el 2026-12-14 (*"que es eso que dice EC NACIONAL"*).
  //   Nada de banderas de dos letras en los rotulos: un mapa se ve en todas partes.
  { id: "nacional", nombre: "NACIONAL", color: "#4fd8ff", e: "🗺️" },
  { id: "urbano", nombre: "URBANO", color: "#b98bff", e: "🏙️" },
  { id: "rural", nombre: "RURAL", color: "#ffd166", e: "🌾" },
];

const J9_L9T2_R1_KEY = "j9-l9t2-r1";
// ⚠ Una casa = 10 %. Las diez casas del barrio son el 100 % de sus familias, y
//   el porcentaje se apaga REDONDEANDO a la casa mas cercana: 37,3 % → 4 casas,
//   23,0 % → 2 y 67,9 % → 7. Redondear no es inventar un dato: el porcentaje de
//   verdad sigue escrito en la banda y vuelve a salir en el revelado.
const J9_L9T2_CASAS = 10;
const J9_L9T2_ANCHO_CASA = 38;
const J9_L9T2_ALTO_CASA = 46;
// El hueco entre casas: las diez se reparten a lo ancho de los 434 utiles.
const J9_L9T2_PASO_CASA = Math.round((434 - J9_L9T2_CASAS * J9_L9T2_ANCHO_CASA) / (J9_L9T2_CASAS - 1));

function j9L9T2R1Build() {
  // Con un solo año el sorteo no reparte nada, pero queda escrito para cuando
  // el banco crezca: cap = N − 1 (para 1 de N), y nunca cap = N.
  const i = j9PickIdx(J9_L9T2_ANOS, 1, J9_L9T2_R1_KEY);
  j9Commit(J9_L9T2_R1_KEY, i, Math.max(1, J9_L9T2_ANOS.length - 1));
  return { ano: J9_L9T2_ANOS[i[0]] };
}

function j9L9T2Casas(pc) { return Math.round(pc / (100 / J9_L9T2_CASAS)); }

function L9T2R1Barrio({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T2R1Build);
  const [apagadas, setApagadas] = useStateG({});   // serieId -> { indice: true }
  const [verificado, setVerificado] = useStateG(false);

  const cuantas = (sid) => {
    const b = apagadas[sid] || {};
    return Object.keys(b).filter((k) => b[k]).length;
  };
  const meta = (sid) => j9L9T2Casas(datos.ano[sid]);
  const acierta = (sid) => cuantas(sid) === meta(sid);
  const tocados = J9_L9T2_SERIES.filter((s) => cuantas(s.id) > 0).length;

  useEffectG(() => { listo(verificado || tocados > 0 ? null : "aún no has apagado ninguna casa"); }, [apagadas, verificado]);
  useEffectG(() => { onClear({ puede: !verificado && tocados > 0, fn: () => setApagadas({}) }); }, [apagadas, verificado]);

  function tocar(sid, i) {
    if (verificado) return;
    setApagadas((a) => {
      const todo = Object.assign({}, a);
      const barrio = Object.assign({}, todo[sid] || {});
      barrio[i] = !barrio[i];
      todo[sid] = barrio;
      return todo;
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = J9_L9T2_SERIES.filter((s) => acierta(s.id)).length;
    setTimeout(() => {
      onSolve(aciertos === J9_L9T2_SERIES.length, {
        emoji: "🏠", a: "¿Cuántas de cada diez familias eran pobres en " + datos.ano.anio + "?",
        userAnswer: J9_L9T2_SERIES.map((s) => s.nombre + ": " + cuantas(s.id)).join(" · "),
        correctAnswer: J9_L9T2_SERIES.map((s) => s.nombre + ": " + meta(s.id) + " (" + j9Pc(datos.ano[s.id]) + ")").join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "flex-start", paddingTop: 26, gap: 26,
      boxSizing: "border-box", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>

      <div data-qa="enunciado" style={J9_L9T2_ENUN}>
        ¿Cuántas de cada diez familias eran pobres en {datos.ano.anio}?
      </div>

      <div style={{ width: 452, display: "flex", flexDirection: "column", alignItems: "center", gap: 9 }}>
        <div data-qa="fuente" style={J9_L9T2_BANDA}>
          {datos.ano.frase}
          <div style={{ marginTop: 3, opacity: 0.95 }}>Cada barrio tiene 10 casas: una casa es el 10 %.</div>
        </div>

        {J9_L9T2_SERIES.map((s) => {
          const n = cuantas(s.id);
          const bien = verificado && acierta(s.id);
          const mal = verificado && n > 0 && !acierta(s.id);
          const vacio = verificado && n === 0;
          return (
            <div key={s.id} data-qa="barrio" data-serie={s.id} data-apagadas={n} style={{
              width: 452, boxSizing: "border-box", borderRadius: 12, padding: "6px 9px 11px",
              border: bien ? "2px solid #2ecc8f" : mal ? "2px solid #ff6b6b"
                : vacio ? "2px solid #f2c260"
                  : n > 0 ? "2px solid #f2c260" : "1.5px solid rgba(196,210,255,0.45)",
              background: bien ? "rgba(46,204,143,0.14)" : mal ? "rgba(255,107,107,0.14)"
                : vacio ? "rgba(215,154,43,0.14)" : "rgba(13,28,54,0.6)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6, height: 18 }}>
                <span style={{ fontSize: 12 }}>{s.e}</span>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: s.color, letterSpacing: 0.4 }}>
                  {s.nombre}
                </span>
                <span style={{ flex: 1 }} />
                {/* El marcador y el revelado comparten sitio: asi el barrio mide
                    lo mismo antes y despues de ¡VERIFICAR! */}
                {!verificado ? (
                  <span data-qa="marcador" style={{
                    fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5,
                    color: n > 0 ? "#f7d87a" : "rgba(255,255,255,0.4)",
                  }}>{n} de {J9_L9T2_CASAS} apagadas · {n * (100 / J9_L9T2_CASAS)} %</span>
                ) : (
                  <span data-qa="revelado" data-serie={s.id} style={{
                    fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10,
                    padding: "2px 8px", borderRadius: 999,
                    background: bien ? "#1e8c62" : mal ? "#c0392b" : "#d79a2b",
                    color: bien || mal ? "#fff" : "#3a2500",
                  }}>
                    {bien ? "✓ " + meta(s.id) + " de 10 · " + j9Pc(datos.ano[s.id])
                      : (vacio ? "te faltó: " : "✗ eran ") + meta(s.id) + " de 10 · " + j9Pc(datos.ano[s.id])}
                  </span>
                )}
              </div>

              {/* ⚠ Al fallar hay que ver CUALES iban, no solo cuantas: el numero
                  solo no es una respuesta en el idioma de la mecanica. La barra
                  verde abarca las casas que tenian que estar apagadas, y lo que
                  hizo el chico (las oscuras) se sigue viendo encima. */}
              <div style={{ position: "relative", display: "flex", gap: 3, marginTop: 4, justifyContent: "space-between" }}>
                {verificado && !bien ? (
                  <div data-qa="iban" style={{
                    position: "absolute", left: 0, bottom: -5, height: 4, borderRadius: 2,
                    width: meta(s.id) * J9_L9T2_ANCHO_CASA + (meta(s.id) - 1) * J9_L9T2_PASO_CASA,
                    background: "#2ecc8f", boxShadow: "0 0 6px rgba(46,204,143,0.8)",
                  }} />
                ) : null}
                {Array.apply(null, { length: J9_L9T2_CASAS }).map((_, i) => {
                  const off = !!(apagadas[s.id] || {})[i];
                  return (
                    <div key={i} data-qa="casa" data-off={off ? "1" : "0"}
                      onPointerDown={(ev) => { if (ev.preventDefault) ev.preventDefault(); tocar(s.id, i); }}
                      style={{
                        width: J9_L9T2_ANCHO_CASA, height: J9_L9T2_ALTO_CASA, position: "relative",
                        cursor: verificado ? "default" : "pointer",
                        filter: off ? "none" : "drop-shadow(0 2px 4px rgba(0,0,0,0.4))",
                      }}>
                      {/* tejado */}
                      <div style={{
                        position: "absolute", left: 0, top: 0, width: 0, height: 0,
                        borderLeft: (J9_L9T2_ANCHO_CASA / 2) + "px solid transparent",
                        borderRight: (J9_L9T2_ANCHO_CASA / 2) + "px solid transparent",
                        borderBottom: "15px solid " + (off ? "#44506b" : "#c0563a"),
                      }} />
                      {/* muro */}
                      <div style={{
                        position: "absolute", left: 3, top: 15, right: 3, bottom: 0,
                        borderRadius: "0 0 4px 4px",
                        background: off ? "#28344c" : "#e8dcc0",
                        border: off ? "1px solid #3b4a67" : "1px solid #b9ab8a",
                      }} />
                      {/* ventana: encendida es luz, apagada es un hueco oscuro */}
                      <div style={{
                        position: "absolute", left: J9_L9T2_ANCHO_CASA / 2 - 7, top: 23,
                        width: 14, height: 13, borderRadius: 2,
                        background: off ? "#131d30" : "#ffd166",
                        boxShadow: off ? "none" : "0 0 7px rgba(255,209,102,0.9)",
                      }} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 37.3 → "37,3 %" (coma decimal, como lo escribe el libro).
function j9Pc(n) { return (Math.round(n * 10) / 10).toFixed(1).replace(".", ",") + " %"; }

// ═════════════════════════════════════════════════════════════════════════════
// R2 — LA CADENA DE COREA DEL SUR · se REORDENA metiendo la ficha EN MEDIO
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ NO se intercambian dos fichas: la ficha se mete en medio y las demas se
//   apartan. Lo pidio la autora el 2026-12-11 viendo el arrastre del Libro 8.
// ⚠ Se ordena por CAUSA, y la cadena se razona leyendo las fichas: no hace
//   falta saberse la historia de Corea del Sur. Todo sale del recuadro "Mi
//   experiencia con Economia" de la p. 41.
const J9_L9T2_CADENA = [
  { id: "guerra", texto: "Tras la Guerra de Corea, en 1953, el país quedó destruido", e: "💥", foto: "assets/kr-guerra.jpg" },
  { id: "educar", texto: "Invirtió la mayor parte de sus recursos en educar a sus habitantes", e: "🏫", foto: "assets/kr-educar.jpg" },
  { id: "formar", texto: "Se formaron profesionales, ingenieros y trabajadores industriales", e: "🧑‍🔬", foto: "assets/kr-formar.jpg" },
  { id: "fabrica", texto: "Esos trabajadores fueron la base de la industria manufacturera", e: "🏭", foto: "assets/kr-fabrica.jpg" },
  { id: "potencia", texto: "Hoy es una de las economías más sofisticadas del mundo", e: "🌆", foto: "assets/kr-potencia.jpg" },
];
const J9_L9T2_R2_KEY = "j9-l9t2-r2";
const J9_L9T2_ESLABONES = 4;
const J9_L9T2_ALTO_R2 = 66;   // alto de un eslabon
const J9_L9T2_PASO_R2 = 88;   // de un eslabon al siguiente (66 + la flecha)

function j9L9T2R2Build() {
  // 4 de 5 → cap 3. ⚠ Nunca cap 4: dejaria exactamente los 4 libres y el
  //   reparto se volveria fijo.
  const idx = j9PickIdx(J9_L9T2_CADENA, J9_L9T2_ESLABONES, J9_L9T2_R2_KEY);
  j9Commit(J9_L9T2_R2_KEY, idx, J9_L9T2_CADENA.length - 2);
  const bueno = idx.slice().sort((a, b) => a - b).map((i) => J9_L9T2_CADENA[i].id);
  // El barajado inicial garantiza CERO fichas en su sitio: si no, la ronda
  // podria salir medio resuelta.
  let orden = j9Shuffle(bueno);
  for (let intentos = 0; intentos < 40 && orden.some((id, i) => id === bueno[i]); intentos++) orden = j9Shuffle(bueno);
  return { bueno: bueno, inicial: orden };
}

function L9T2R2Cadena({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T2R2Build);
  const [orden, setOrden] = useStateG(() => datos.inicial.slice());
  const [mano, setMano] = useStateG(null);       // ficha elegida a toque
  const [llevando, setLlevando] = useStateG(null);
  const [hueco, setHueco] = useStateG(null);     // puesto bajo el dedo
  // ⚠ Lo que el dedo levanta TIENE QUE MOVERSE. Antes solo se apartaban las
  //   demas y la ficha llevada se quedaba clavada en su sitio: la autora lo
  //   canto (*"como es que arrastro y la ficha no se arrastra"*).
  const [dedo, setDedo] = useStateG(0);          // px logicos recorridos
  const [tocado, setTocado] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const cajaRef = useRefG(null);
  const arrRef = useRefG(null);
  const flip = useRefG(null);

  const ficha = (id) => J9_L9T2_CADENA.filter((c) => c.id === id)[0];
  const uniones = () => {
    let n = 0;
    for (let i = 0; i < orden.length - 1; i++) {
      const a = datos.bueno.indexOf(orden[i]), b = datos.bueno.indexOf(orden[i + 1]);
      if (b === a + 1) n++;
    }
    return n;
  };

  useEffectG(() => { listo(verificado || tocado ? null : "aún no has movido ninguna ficha"); }, [tocado, verificado]);
  useEffectG(() => { onClear({ puede: !verificado && tocado, fn: () => { setOrden(datos.inicial.slice()); setMano(null); setTocado(false); } }); }, [tocado, verificado]);

  // ⚠ FLIP: primero se reordena (la fila queda definitiva) y DESPUES se hace
  //   volar la ficha desde donde la solto el dedo hasta su sitio, en el mismo
  //   repintado. Al reves daba un salto de cientos de px.
  React.useLayoutEffect(() => {
    const f = flip.current;
    if (!f) return;
    flip.current = null;
    const el = cajaRef.current && cajaRef.current.querySelector('[data-qa="eslabon-' + f.id + '"]');
    if (!el) return;
    const d = f.top - el.getBoundingClientRect().top;
    if (Math.abs(d) < 1) return;
    const k = escalaR2() || 1;
    try {
      el.animate([{ transform: "translateY(" + (d / k) + "px)" }, { transform: "none" }],
        { duration: 160, easing: "ease-out" });
    } catch (err) {}
  }, [orden]);

  function escalaR2() {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / 452 : 1;
  }
  function meterEn(id, destino) {
    setOrden((o) => {
      const sin = o.filter((x) => x !== id);
      const i = Math.max(0, Math.min(sin.length, destino));
      return sin.slice(0, i).concat([id], sin.slice(i));
    });
    setMano(null); setTocado(true);
  }
  function sitioBajoElDedo(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.height) return 0;
    const paso = r.height / orden.length;
    return Math.max(0, Math.min(orden.length - 1, Math.floor((e.clientY - r.top) / paso)));
  }
  function bajar(e, id) {
    if (verificado) return;
    // Sin esto el navegador SELECCIONA EL TEXTO y arrastra su fantasma por
    // encima de lo demas, en vez de mover la pieza.
    if (e.preventDefault) e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    const rf = e.currentTarget.getBoundingClientRect();
    arrRef.current = { id: id, x0: e.clientX, y0: e.clientY, movido: false, top: rf.top };
    setLlevando(id);
    setDedo(0);
    setHueco(orden.indexOf(id));
  }
  function mover(e) {
    const a = arrRef.current;
    if (!a || verificado) return;
    if (Math.abs(e.clientX - a.x0) > 5 || Math.abs(e.clientY - a.y0) > 5) a.movido = true;
    setDedo((e.clientY - a.y0) / (escalaR2() || 1));
    setHueco(sitioBajoElDedo(e));
  }
  function limpiar() { arrRef.current = null; setLlevando(null); setHueco(null); setDedo(0); }
  function soltar(e) {
    const a = arrRef.current;
    if (!a || verificado) return;
    const destino = sitioBajoElDedo(e);
    const rf = (cajaRef.current && cajaRef.current.querySelector('[data-qa="eslabon-' + a.id + '"]'));
    const top = rf ? rf.getBoundingClientRect().top : a.top;
    if (!a.movido) {
      // Respaldo a toques: la primera queda en la mano, la segunda dice donde
      // se mete. Tocar la misma otra vez la suelta.
      limpiar();
      if (mano === a.id) { setMano(null); return; }
      if (mano === null) { setMano(a.id); return; }
      flip.current = null;
      meterEn(mano, orden.indexOf(a.id));
      return;
    }
    flip.current = { id: a.id, top: top };
    limpiar();
    meterEn(a.id, destino);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const n = uniones();
    setTimeout(() => {
      onSolve(n === orden.length - 1, {
        emoji: "🔗", a: "¿En qué orden le pasó todo esto a Corea del Sur?",
        userAnswer: orden.map((id, i) => (i + 1) + ". " + ficha(id).texto).join(" · "),
        correctAnswer: datos.bueno.map((id, i) => (i + 1) + ". " + ficha(id).texto).join(" · "),
      }, n);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "flex-start", paddingTop: 26, gap: 26,
        boxSizing: "border-box", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>

      <div data-qa="enunciado" style={J9_L9T2_ENUN}>
        ¿En qué orden le pasó todo esto a Corea del Sur?
      </div>

      <div ref={cajaRef} data-qa="cadena" style={{
        width: 452, height: orden.length * J9_L9T2_PASO_R2 - (J9_L9T2_PASO_R2 - J9_L9T2_ALTO_R2),
        position: "relative",
      }}>
        {orden.map((id, i) => {
          const c = ficha(id);
          const enMano = mano === id;
          const voy = llevando === id;
          const puestoBueno = verificado && datos.bueno.indexOf(id) === i;
          // Mientras una ficha va en el aire, las demas se apartan para dejarle
          // el hueco: eso es lo que hace visible que se mete EN MEDIO.
          let corrimiento = 0;
          if (llevando && llevando !== id && hueco !== null) {
            const sin = orden.filter((x) => x !== llevando);
            const k = sin.indexOf(id);
            corrimiento = ((k < hueco ? k : k + 1) - i) * J9_L9T2_PASO_R2;
          }
          return (
            <div key={id} data-qa={"eslabon-" + id} data-puesto={i}
              onPointerDown={(e) => bajar(e, id)}
              style={{
                position: "absolute", left: 0, right: 0, top: i * J9_L9T2_PASO_R2,
                height: J9_L9T2_ALTO_R2, boxSizing: "border-box", borderRadius: 12,
                padding: "6px 9px", display: "flex", alignItems: "center", gap: 9,
                transform: voy ? "translateY(" + dedo + "px)"
                  : corrimiento ? "translateY(" + corrimiento + "px)" : "none",
                // La que va en el aire NO lleva transicion: tiene que ir pegada
                // al dedo. Las que se apartan si, para que se vea el hueco abrirse.
                transition: voy ? "none" : llevando ? "transform 140ms ease-out" : "none",
                border: voy ? "2.5px solid #4fd8ff"
                  : enMano ? "2.5px solid #f2c260"
                    : verificado ? (puestoBueno ? "2px solid #2ecc8f" : "2px solid #ff6b6b")
                      : "2px solid rgba(196,210,255,0.6)",
                background: voy ? "rgba(79,216,255,0.3)"
                  : enMano ? "rgba(242,194,96,0.4)"
                    : "rgba(96,116,178,0.72)",
                boxShadow: voy ? "0 6px 18px rgba(0,0,0,0.45)" : "none",
                cursor: verificado ? "default" : "grab", zIndex: voy ? 5 : 1,
              }}>
              <div style={{
                width: 20, flex: "0 0 auto", textAlign: "center",
                fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15,
                color: verificado ? (puestoBueno ? "#7df0b4" : "#ff9a9a") : "#cfe0ff",
              }}>{i + 1}</div>
              <J9L9T2Foto src={c.foto} emoji={c.e} lado={46} />
              <div style={{ flex: 1, fontSize: 10.5, fontWeight: 700, color: "#fff", lineHeight: 1.22 }}>
                {c.texto}
              </div>
              {verificado && !puestoBueno ? (
                <div data-qa="revelado" style={{
                  position: "relative", flex: "0 0 auto", padding: "2px 8px", borderRadius: 999,
                  background: "#1e8c62", border: "1.2px solid #7df0b4", color: "#fff",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5,
                }}>va {datos.bueno.indexOf(id) + 1}ª</div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — EL INTERRUPTOR DE LA MENTIRA · se ARREGLA la frase, no se tacha
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ LA VERSION ANTERIOR SE TACHABA, y la autora la corto el 2026-12-14:
//   *"aqui se me hace muy aburrido"*. Y tenia razon de fondo: tachar es decir
//   "esta si, esta no" — un verdadero/falso con otro disfraz, que es justo lo
//   que esta prohibido. No lo arreglaba el gesto, lo rompia la pregunta.
//
// Ahora cada frase lleva UNA palabra marcada que se toca y SE DA LA VUELTA. Ya
// no se juzga la frase: se ARREGLA. Hay que encontrar DONDE esta la mentira, no
// solo olerla, y al terminar las cuatro frases se leen ciertas.
//
// ⚠ LAS FRASES CIERTAS TAMBIEN LLEVAN PALABRA MARCADA. Si solo la llevaran las
//   falsas, la marca cantaria la respuesta. Tocar la de una cierta la rompe, y
//   se vuelve a tocar para dejarla como estaba (todo lo puesto se puede quitar).
//
// ⚠ Dejar una frase intacta CUENTA como respuesta: si estaba bien se acierta
//   sin hacer nada (regla 21), y eso no se premia con ✓ ni con color — solo
//   habla lo que necesita explicacion.
//
// ⚠ LAS FALSAS NO INVENTAN DATOS. Son la misma frase del libro con una palabra
//   puesta del reves, que es exactamente lo que hace el ejercicio 2 del cuaderno
//   con sus dos primeras afirmaciones.
//
// Cada frase: `ok` dice si ARRANCA siendo cierta, asi que la palabra buena es
// `ini` en las ciertas y `alt` en las falsas. `correcta` solo la llevan las
// falsas: es lo que hay que explicar.
const J9_L9T2_FRASES = [
  { id: "objetivo", ok: false,
    antes: "La econom\u00eda nacional ", ini: "no tiene", alt: "tiene",
    despues: " un objetivo principal establecido en la Constituci\u00f3n.",
    correcta: "El art\u00edculo 275 s\u00ed le fija un objetivo: garantizar el buen vivir de toda la poblaci\u00f3n." },
  { id: "grandes", ok: false,
    antes: "Las grandes empresas generan la ", ini: "mayor\u00eda", alt: "minor\u00eda",
    despues: " de las fuentes de empleo del pa\u00eds.",
    correcta: "Son el 0,2 % de las unidades de producci\u00f3n y generan el 16 % de los empleos." },
  { id: "favorece", ok: false,
    antes: "La pol\u00edtica econ\u00f3mica del pa\u00eds tiende a favorecer a las ", ini: "micro y peque\u00f1as", alt: "grandes",
    despues: " empresas.",
    correcta: "La pol\u00edtica econ\u00f3mica tiende a favorecer a las grandes empresas." },
  { id: "unadimension", ok: false,
    antes: "La pobreza multidimensional se mide con ", ini: "una sola dimensi\u00f3n", alt: "cuatro dimensiones",
    despues: ".",
    correcta: "Se mide con cuatro dimensiones y doce indicadores." },
  { id: "remesas", ok: true,
    antes: "Las remesas, el gasto y la inversi\u00f3n p\u00fablicas ", ini: "son", alt: "no son",
    despues: " relevantes en la econom\u00eda nacional." },
  { id: "fortalecer", ok: true,
    antes: "Fortalecer las medianas, micro y peque\u00f1as empresas ", ini: "es", alt: "no es",
    despues: " una alternativa econ\u00f3mica." },
  { id: "proposito", ok: true,
    antes: "Una econom\u00eda de prop\u00f3sito valora al productor y a su producci\u00f3n ", ini: "por sobre", alt: "por debajo de",
    despues: " el capital." },
  { id: "buenvivir", ok: true,
    antes: "El objetivo de la econom\u00eda nacional es garantizar el buen vivir de ", ini: "toda la poblaci\u00f3n", alt: "unos pocos",
    despues: "." },
  { id: "micro", ok: true,
    antes: "Las micro y peque\u00f1as empresas son ", ini: "m\u00e1s del 99 %", alt: "menos del 1 %",
    despues: " de las unidades de producci\u00f3n." },
];
// \u26a0 ALTO FIJO del cartel: sin el, al revelar sobraban ~60 px muertos abajo y la
//   autora lo canto (*"ese espacio esta feo"*). Las cuatro frases se reparten lo que
//   sobre, asi que el cartel llena el carril JUGANDO y REVELANDO. Si se cambia,
//   volver a correr `cartel-l9t2.js`: el peor reparto tiene que seguir cabiendo.
const J9_L9T2_ALTO_CARTEL = 366;
const J9_L9T2_R3_KEY = "j9-l9t2-r3";
const J9_L9T2_FALSAS = 2;
const J9_L9T2_CIERTAS = 2;

function j9L9T2R3Build() {
  const malas = J9_L9T2_FRASES.filter((f) => !f.ok);
  const buenas = J9_L9T2_FRASES.filter((f) => f.ok);
  // ⚠ Cap: nunca uno que deje exactamente K libres. Malas 4 → pido 2 → cap 1
  //   (deja 3 libres). Buenas 5 → pido 2 → cap 2 (deja 3 libres).
  const im = j9PickIdx(malas, J9_L9T2_FALSAS, J9_L9T2_R3_KEY + "-mal");
  j9Commit(J9_L9T2_R3_KEY + "-mal", im, 1);
  const ib = j9PickIdx(buenas, J9_L9T2_CIERTAS, J9_L9T2_R3_KEY + "-bien");
  j9Commit(J9_L9T2_R3_KEY + "-bien", ib, 2);
  return { frases: j9Shuffle(im.map((i) => malas[i]).concat(ib.map((i) => buenas[i]))) };
}

function L9T2R3Cartel({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T2R3Build);
  const [vueltas, setVueltas] = useStateG({});     // id -> true si la palabra esta dada la vuelta
  const [verificado, setVerificado] = useStateG(false);

  const nVueltas = Object.keys(vueltas).filter((k) => vueltas[k]).length;
  // Dar la vuelta a la palabra de una frase falsa la arregla; hacerlo en una
  // cierta la rompe. Misma cuenta en los dos sentidos.
  const bien = (f) => (vueltas[f.id] ? !f.ok : f.ok);
  const palabra = (f) => (vueltas[f.id] ? f.alt : f.ini);
  const buena = (f) => (f.ok ? f.ini : f.alt);

  useEffectG(() => { listo(verificado || nVueltas > 0 ? null : "a\u00fan no has cambiado ninguna palabra"); }, [vueltas, verificado]);
  useEffectG(() => { onClear({ puede: !verificado && nVueltas > 0, fn: () => setVueltas({}) }); }, [vueltas, verificado]);

  function alterna(id) {
    if (verificado) return;
    setVueltas((t) => Object.assign({}, t, { [id]: !t[id] }));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.frases.filter(bien).length;
    setTimeout(() => {
      onSolve(aciertos === datos.frases.length, {
        emoji: "\ud83d\udd01", a: "La palabra que estaba del rev\u00e9s",
        userAnswer: datos.frases.map((f) => palabra(f)).join(" · "),
        correctAnswer: datos.frases.map((f) => buena(f)).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "flex-start", paddingTop: 26, gap: 26,
      boxSizing: "border-box", touchAction: "none", userSelect: "none", WebkitUserSelect: "none" }}>

      <div data-qa="enunciado" style={J9_L9T2_ENUN}>
        Dos de estas cuatro frases tienen una palabra equivocada
      </div>

      <div data-qa="cartel" style={{
        width: 452, height: J9_L9T2_ALTO_CARTEL, boxSizing: "border-box", borderRadius: 14, padding: 8,
        border: "2px solid rgba(196,210,255,0.45)", background: "rgba(13,28,54,0.72)",
        // ⚠ gap 7, no 10: con las explicaciones de dos renglones el cartel se
        // salia del carril. Ver `cartel-l9t2.js`.
        display: "flex", flexDirection: "column", gap: verificado ? 5 : 7,
      }}>
        {datos.frases.map((f) => {
          const vuelta = !!vueltas[f.id];
          const acierta = verificado && bien(f);
          const falla = verificado && !bien(f);
          // Acertar SIN hacer nada no se premia: la frase cierta que se dejo
          // intacta se queda callada, sin ✓ y sin color.
          const callada = verificado && f.ok && !vuelta;
          return (
            <div key={f.id} data-qa="frase" data-id={f.id} data-vuelta={vuelta ? "1" : "0"}
              style={{
                // El cartel llena el carril: un tablero medio vacio ya se ha
                // rechazado otras veces.
                position: "relative", boxSizing: "border-box", borderRadius: 11,
                padding: verificado ? "7px 10px" : "10px 12px",
                // \u26a0 flexShrink 0: si una frase no cabe, el cartel SE SALE y la sonda
                //   lo canta. Encogiendo, recortaria el texto en silencio.
                flex: "1 1 auto", flexShrink: 0, minHeight: 0,
                display: "flex", flexDirection: "column", justifyContent: "center",
                border: callada ? "1.5px solid rgba(255,255,255,0.2)"
                  : verificado ? (acierta ? "2px solid #2ecc8f" : vuelta ? "2px solid #ff6b6b" : "2px solid #f2c260")
                    : vuelta ? "2px solid #f2c260" : "1.5px solid rgba(255,255,255,0.22)",
                background: verificado && !callada ? (acierta ? "rgba(46,204,143,0.18)" : vuelta ? "rgba(255,107,107,0.18)" : "rgba(215,154,43,0.18)")
                  : vuelta ? "rgba(242,194,96,0.16)" : "rgba(255,255,255,0.05)",
              }}>
              <div style={{ position: "relative", fontSize: 12, fontWeight: 700, lineHeight: 1.4, color: "#fff" }}>
                {verificado && !callada ? (
                  <span style={{ fontWeight: 900, marginRight: 4, color: acierta ? "#7df0b4" : vuelta ? "#ff9a9a" : "#f7d87a" }}>
                    {acierta ? "\u2713" : vuelta ? "\u2717" : "!"}
                  </span>
                ) : null}
                {f.antes}
                {/* ⚠ La palabra TIENE QUE PARECER TOCABLE (regla 32): pastilla con
                    borde de rayas. Vuelta = ambar solido ("esto puse yo"). */}
                <span data-qa="palabra" data-id={f.id} data-vuelta={vuelta ? "1" : "0"}
                  onPointerDown={(e) => { if (e.preventDefault) e.preventDefault(); alterna(f.id); }}
                  style={{
                    display: "inline-block", padding: "0 6px", borderRadius: 7, whiteSpace: "nowrap",
                    fontWeight: 900,
                    // \u26a0 La frase CALLADA (cierta que se dejo intacta) se queda
                    //   gris: pintarla de verde seria premiar no hacer nada.
                    border: callada ? "1.5px solid rgba(255,255,255,0.3)"
                      : verificado ? (acierta ? "1.5px solid #2ecc8f" : "1.5px solid #ff9a9a")
                        : vuelta ? "1.5px solid #f2c260" : "1.5px dashed rgba(247,216,122,0.85)",
                    background: callada ? "rgba(255,255,255,0.08)"
                      : verificado ? (acierta ? "rgba(46,204,143,0.3)" : "rgba(255,107,107,0.28)")
                        : vuelta ? "rgba(242,194,96,0.3)" : "rgba(247,216,122,0.12)",
                    color: verificado && !callada ? "#fff" : callada ? "rgba(255,255,255,0.85)" : "#ffe9ae",
                    cursor: verificado ? "default" : "pointer",
                  }}>{palabra(f)}</span>
                {verificado && palabra(f) !== buena(f) ? (
                  <span data-qa="iba" data-id={f.id} style={{
                    display: "inline-block", marginLeft: 4, padding: "0 6px", borderRadius: 7,
                    whiteSpace: "nowrap", fontWeight: 900,
                    border: "1.5px solid #2ecc8f", background: "rgba(46,204,143,0.3)", color: "#fff",
                  }}>{"\u2192 " + buena(f)}</span>
                ) : null}
                {f.despues}
              </div>

              {/* Solo habla lo que necesita explicacion:
                  • falsa que NO se arreglo → ambar, dice la palabra que iba (te faltó)
                  • falsa arreglada       → verde, dice el dato del libro
                  • cierta que se rompio  → rojo, dice la palabra que iba
                  • cierta intacta        → callada */}
              {verificado && !f.ok ? (
                <div data-qa="revelado" data-id={f.id} style={{
                  position: "relative", marginTop: 3, padding: "3px 8px", borderRadius: 9,
                  background: vuelta ? "#1e8c62" : "#d79a2b",
                  border: vuelta ? "1.2px solid #7df0b4" : "1.2px solid #f7d87a",
                  color: vuelta ? "#fff" : "#3a2500",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, lineHeight: 1.2,
                }}>
                  {vuelta ? "" : "te falt\u00f3 esta — "}{f.correcta}
                </div>
              ) : null}
              {verificado && f.ok && vuelta ? (
                <div data-qa="revelado" data-id={f.id} style={{
                  position: "relative", marginTop: 3, padding: "3px 8px", borderRadius: 9,
                  background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, lineHeight: 1.2,
                }}>
                  Esta frase ya estaba bien: no había nada que cambiar.
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Las tres rondas del Libro 9 · Tema 2 ─────────────────────────────────────
// 3 + 3 + 4 = 10 crudas: una partida perfecta da 10 ⭐ clavadas, sin escalar.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
// ⚠ Bocadillos CORTOS, de gesto: cada linea cabe entera en los 188 px del globo.
const L9T2_ROUNDS = [
  { C: L9T2R1Barrio, max: 3, verify: true, lento: true,
    bubble: ["Redondea: apaga las", "casas hasta el %", "más parecido."].join(String.fromCharCode(10)) },
  { C: L9T2R2Cadena, max: 3, verify: true, lento: true,
    bubble: ["Arrastra una ficha", "al sitio", "donde va."].join(String.fromCharCode(10)) },
  { C: L9T2R3Cartel, max: 4, verify: true, lento: true,
    bubble: ["Toca la palabra", "marcada", "y se cambia."].join(String.fromCharCode(10)) },
];

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 9 · TEMA 3 — "La salud en Ecuador: realidad y necesidades"
// D.C.D. CS.4.2.19 · libro pp. 63-64 · cuaderno p. 43 · 13 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 4". NO SE TOCA, igual que en
//   los otros dos del Libro 9. Va en el TERCER boton y su clave es `l9-t3`.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-14): "A y C me gusta" para la R1 y la R2, "C-2" para la mano de la
// R2 y "E" para la R3.
//   R1 TRAZAR un hilo de la salud a lo que la Constitucion ata con ella
//   R2 PARAR al paciente en la puerta que puede atenderlo
//   R3 GIRAR la rueda hasta la necesidad que describe el cartel
//
// ⚠ NINGUNA MANO SE REPITE DENTRO DEL LIBRO 9. El Tema 1 gasto pulsar en orden,
//   repartir con + y − y colgar en la balanza; el Tema 2, tocar casas,
//   reordenar metiendo en medio y mantener aplastado. Trazar, parar y girar son
//   nuevas aqui. (Trazar es del Libro 8 y girar del Libro 4: entre libros
//   distintos si vale, lo fijo la autora el 2026-12-11.)
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — art. 32 (p. 63): la salud es un derecho que garantiza el Estado y se
//        vincula "con el ejercicio de otros derechos que sustentan el buen
//        vivir (agua, alimentacion, educacion, cultura fisica, trabajo,
//        seguridad social, ambientes sanos, entre otros)". Los SIETE atados son
//        exactamente esos. Los sueltos (el cine, los viajes, la moda…) los pone
//        el juego: no son datos, son cosas que el articulo no nombra.
//   R2 — p. 64: "Los dos primeros niveles de atencion publica pueden atender el
//        90% de los problemas de salud; pero el bajo presupuesto, la escasez e
//        inestabilidad limitan su capacidad de atencion".
//        ⚠ LO QUE HACE CADA PUERTA Y QUE CASO LE TOCA LO PONE EL JUEGO, NO EL
//          LIBRO. Se le dijo a la autora antes de construir y eligio la ronda
//          igual. Por eso cada puerta lleva escrito lo que atiende y cada
//          paciente lo que necesita: la ronda se resuelve LEYENDO la pantalla,
//          sin saberse nada de antes (regla 18).
//   R3 — p. 64: las necesidades principales (malnutricion, obesidad y
//        sobrepeso; muerte materna; enfermedades transmitidas por seres vivos;
//        embarazo en adolescentes; mortalidad infantil) y lo que se les ha
//        sumado (falta de especialistas, de medicinas e insumos, equipos sin
//        mantenimiento, falta de camas, crisis electricas, falta de
//        transparencia). Las descripciones son el MISMO dato en palabras del
//        chico, no un dato nuevo.
//
// ⚠ FUERA A PROPOSITO: las fotos del libro (personas reales), el QR, el
//   ejercicio 4 del cuaderno (respuesta abierta) y el ejercicio 1 (V/F puro).
//   El ejercicio 3 del cuaderno —unir lo real y dejar fuera lo falso— tampoco
//   entra: dar la vuelta a una frase ya es la R3 del Tema 2 de ESTE libro.

const J9_L9T3_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};
const J9_L9T3_BANDA = {
  width: 452, boxSizing: "border-box", padding: "4px 12px", borderRadius: 999,
  border: "1.5px solid rgba(247,216,122,0.65)", background: "rgba(215,154,43,0.22)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
  color: "#f7d87a", textAlign: "center", lineHeight: 1.2,
};
const J9_L9T3_VERDE = "#7df0b4", J9_L9T3_ROJO = "#ff9a9a", J9_L9T3_AMBAR = "#f7d87a",
  J9_L9T3_CELESTE = "#4fd8ff";

// ═════════════════════════════════════════════════════════════════════════════
// R1 — EL HILO DEL ARTICULO 32 · se TRAZA un hilo desde la salud
// ═════════════════════════════════════════════════════════════════════════════
// Los siete del art. 32, con sus palabras.
const J9_L9T3_ATADOS = [
  { id: "agua", nombre: "Agua", e: "💧" },
  { id: "alimentacion", nombre: "Alimentación", e: "🍎" },
  { id: "educacion", nombre: "Educación", e: "🏫" },
  { id: "cultura", nombre: "Cultura física", e: "🏃" },
  { id: "trabajo", nombre: "Trabajo", e: "💼" },
  { id: "seguridad", nombre: "Seguridad social", e: "🛡️" },
  { id: "ambientes", nombre: "Ambientes sanos", e: "🌳" },
];
// ⚠ Estos NO son "lo contrario de la salud": son cosas que el articulo 32
//   simplemente no nombra. Por eso al revelar no se dicen malas, se dice que el
//   articulo no las nombra.
const J9_L9T3_SUELTOS = [
  { id: "cine", nombre: "El cine", e: "🎬" },
  { id: "viajes", nombre: "Los viajes", e: "✈️" },
  { id: "moda", nombre: "La moda", e: "👗" },
  { id: "videojuegos", nombre: "Los videojuegos", e: "🎮" },
  { id: "autos", nombre: "Los autos de lujo", e: "🚗" },
  { id: "conciertos", nombre: "Los conciertos", e: "🎸" },
];

const J9_L9T3_R1_KEY_A = "j9-l9t3-r1a", J9_L9T3_R1_KEY_S = "j9-l9t3-r1s";
// ⚠ TANTOS HILOS COMO HACEN FALTA Y NI UNO MAS, como los dos huecos del Tema 1:
//   "solo me debe dejar elegir la cantidad necesaria" (2026-12-14).
const J9_L9T3_HILOS = 4;
// ⚠ La FILA subio de 82 a 90 al quitar la banda: lo que solto la banda se lo
//   quedan las tarjetas, para que la ronda siga midiendo lo mismo que las otras.
const J9_L9T3_R1_W = 452, J9_L9T3_R1_COL = 150, J9_L9T3_R1_FILA = 90, J9_L9T3_R1_GAP = 10;

function j9L9T3R1Build() {
  // 7 atados → 4: cap 2 (deja 5 candidatos; nunca exactamente los 4 que se
  // reparten, que volveria el grupo fijo).
  const ia = j9PickIdx(J9_L9T3_ATADOS, 4, J9_L9T3_R1_KEY_A);
  j9Commit(J9_L9T3_R1_KEY_A, ia, 2);
  // 6 sueltos → 3: cap 2 (deja 4 candidatos).
  const is = j9PickIdx(J9_L9T3_SUELTOS, 3, J9_L9T3_R1_KEY_S);
  j9Commit(J9_L9T3_R1_KEY_S, is, 2);
  const atados = ia.map((i) => Object.assign({}, J9_L9T3_ATADOS[i], { ata: true }));
  const sueltos = is.map((i) => Object.assign({}, J9_L9T3_SUELTOS[i], { ata: false }));
  // Cuatro a la izquierda y tres a la derecha, barajados: el lado no delata.
  const todas = j9Shuffle(atados.concat(sueltos));
  return { izq: todas.slice(0, 4), der: todas.slice(4) };
}

function L9T3R1Hilo({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R1Build);
  const [hilos, setHilos] = useStateG([]);        // [idTarjeta] en el orden en que se ataron
  const [verificado, setVerificado] = useStateG(false);
  const [punta, setPunta] = useStateG(null);      // punta del hilo en vuelo
  const [sobre, setSobre] = useStateG(null);      // tarjeta bajo el dedo
  const tirando = useRefG(false);
  const cajaRef = useRefG(null);
  const tarRef = useRefG({});

  const todas = datos.izq.concat(datos.der);
  const ficha = (id) => todas.filter((t) => t.id === id)[0];
  const lleno = hilos.length >= J9_L9T3_HILOS;

  const alto = 4 * J9_L9T3_R1_FILA + 3 * J9_L9T3_R1_GAP;
  const cx = J9_L9T3_R1_W / 2, cy = alto / 2;
  // El punto por donde entra el hilo en cada tarjeta.
  function anclaDe(id) {
    const i = datos.izq.findIndex((t) => t.id === id);
    if (i >= 0) return { x: J9_L9T3_R1_COL, y: i * (J9_L9T3_R1_FILA + J9_L9T3_R1_GAP) + J9_L9T3_R1_FILA / 2 };
    const j = datos.der.findIndex((t) => t.id === id);
    const hDer = 3 * J9_L9T3_R1_FILA + 2 * J9_L9T3_R1_GAP;
    return { x: J9_L9T3_R1_W - J9_L9T3_R1_COL, y: (alto - hDer) / 2 + j * (J9_L9T3_R1_FILA + J9_L9T3_R1_GAP) + J9_L9T3_R1_FILA / 2 };
  }

  useEffectG(() => { listo(verificado || lleno ? null : "aún te faltan hilos"); }, [hilos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && hilos.length > 0, fn: () => setHilos([]) });
  }, [hilos, verificado]);

  function atar(id) {
    if (verificado) return;
    setHilos((l) => {
      const i = l.indexOf(id);
      if (i >= 0) { const c = l.slice(); c.splice(i, 1); return c; }   // cortarlo
      if (l.length >= J9_L9T3_HILOS) return l;                        // ya no caben
      return l.concat([id]);
    });
  }

  function aLocal(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = r.width / J9_L9T3_R1_W;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  function bajar(e) {
    if (verificado || lleno) return;
    e.preventDefault();
    tirando.current = true;
    const p = aLocal(e); if (p) setPunta(p);
  }
  useEffectG(() => {
    function cual(e) {
      const ids = Object.keys(tarRef.current);
      for (let i = 0; i < ids.length; i++) {
        const h = tarRef.current[ids[i]];
        if (!h) continue;
        const r = h.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return ids[i];
      }
      return null;
    }
    function mover(e) {
      if (!tirando.current) return;
      const p = aLocal(e); if (p) setPunta(p);
      setSobre(cual(e));
    }
    function soltar(e) {
      if (!tirando.current) return;
      tirando.current = false; setPunta(null); setSobre(null);
      const id = cual(e);
      if (id) atar(id);
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [hilos, verificado, lleno]);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = hilos.filter((id) => ficha(id).ata).length;
    setTimeout(() => {
      onSolve(aciertos === J9_L9T3_HILOS, {
        emoji: "🏥", a: "¿Con qué otros derechos va unida la salud?",
        userAnswer: hilos.map((id) => ficha(id).nombre).join(" · ") || "ningún hilo",
        correctAnswer: todas.filter((t) => t.ata).map((t) => t.nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  function Tarjeta(t) {
    const atada = hilos.indexOf(t.id) >= 0;
    const bien = verificado && atada && t.ata;
    const mal = verificado && atada && !t.ata;
    const falto = verificado && !atada && t.ata;
    const apagada = verificado || (lleno && !atada);
    const borde = bien ? J9_L9T3_VERDE : mal ? J9_L9T3_ROJO : falto ? J9_L9T3_AMBAR
      : sobre === t.id ? J9_L9T3_CELESTE : atada ? J9_L9T3_AMBAR : "rgba(255,255,255,0.22)";
    const fondo = bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)"
      : sobre === t.id ? "rgba(79,216,255,0.18)" : atada ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)";
    return (
      <div ref={(el) => { tarRef.current[t.id] = el; }} data-qa="tarjeta" data-tarjeta={t.id}
        data-ata={t.ata ? "1" : "0"} data-atada={atada ? "1" : "0"}
        onClick={() => { if (!apagada || atada) atar(t.id); }}
        style={{
          width: J9_L9T3_R1_COL, height: J9_L9T3_R1_FILA, boxSizing: "border-box", borderRadius: 11,
          border: "2px solid " + borde, background: fondo, padding: "3px 6px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
          textAlign: "center", cursor: apagada && !atada ? "default" : "pointer",
          opacity: apagada && !atada && !falto ? 0.4 : 1,
        }}>
        <span style={{ fontSize: 20, lineHeight: 1 }}>{t.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, color: "#fff", lineHeight: 1.1 }}>{t.nombre}</span>
        {bien ? (
          <span data-qa="bien" style={{ fontSize: 10, fontWeight: 900, color: J9_L9T3_VERDE, lineHeight: 1.05 }}>✓</span>
        ) : mal ? (
          <span data-qa="revelado" style={{ fontSize: 8.5, fontWeight: 800, color: J9_L9T3_ROJO, lineHeight: 1.05 }}>✗ el artículo no lo nombra</span>
        ) : falto ? (
          <span data-qa="revelado" style={{ fontSize: 8.5, fontWeight: 800, color: J9_L9T3_AMBAR, lineHeight: 1.05 }}>aquí faltaba un hilo</span>
        ) : null}
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none" }}>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿Con qué otros derechos va unida la salud?</div>
      {/* ⚠ AQUI NO VA BANDA. La llevaba y decia "Tira 4 hilos desde la salud":
          eso es COMO se juega, y el COMO es del bocadillo (2026-12-15, la
          autora: "el enunciado dice que hacer y el bocadillo como, es
          suficiente"). Cuantos hilos quedan lo dice el propio carrete
          ("1 de 4 hilos") y cual iba lo dice cada tarjeta al revelar, asi que
          la banda no decia nada que no estuviera ya en el tablero. */}
      <div ref={cajaRef} data-qa="telar" style={{ position: "relative", width: J9_L9T3_R1_W, height: alto }}>
        <svg width={J9_L9T3_R1_W} height={alto} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {hilos.map((id) => {
            const a = anclaDe(id);
            const t = ficha(id);
            const color = verificado ? (t.ata ? J9_L9T3_VERDE : J9_L9T3_ROJO) : J9_L9T3_AMBAR;
            return (
              <g key={id}>
                <line x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="rgba(0,0,0,0.55)" strokeWidth="9" strokeLinecap="round" />
                <line data-qa="hilo" data-hilo={id} x1={cx} y1={cy} x2={a.x} y2={a.y} stroke={color} strokeWidth="5" strokeLinecap="round" />
                <circle cx={a.x} cy={a.y} r="5" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
              </g>
            );
          })}
          {punta ? (
            <line data-qa="hilo-en-vuelo" x1={cx} y1={cy} x2={punta.x} y2={punta.y}
              stroke={J9_L9T3_CELESTE} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="7 5" />
          ) : null}
        </svg>

        {/* El carrete: de aqui salen los hilos. */}
        <div data-qa="salud" onPointerDown={bajar}
          style={{
            position: "absolute", left: cx - 62, top: cy - 40, width: 124, height: 80,
            boxSizing: "border-box", borderRadius: 14, border: "2.5px solid " + (lleno && !verificado ? "rgba(255,255,255,0.3)" : J9_L9T3_CELESTE),
            background: "rgba(5,25,45,0.85)", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 2, touchAction: "none",
            cursor: verificado || lleno ? "default" : "grab",
          }}>
          <span style={{ fontSize: 24, lineHeight: 1 }}>🏥</span>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fff" }}>SALUD</span>
          <span data-qa="contador" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_AMBAR }}>
            {hilos.length + " de " + J9_L9T3_HILOS + " hilos"}
          </span>
        </div>

        <div style={{ position: "absolute", left: 0, top: 0, display: "flex", flexDirection: "column", gap: J9_L9T3_R1_GAP }}>
          {datos.izq.map((t) => <Tarjeta key={t.id} {...t} />)}
        </div>
        <div style={{ position: "absolute", right: 0, top: (alto - (3 * J9_L9T3_R1_FILA + 2 * J9_L9T3_R1_GAP)) / 2, display: "flex", flexDirection: "column", gap: J9_L9T3_R1_GAP }}>
          {datos.der.map((t) => <Tarjeta key={t.id} {...t} />)}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL PASILLO DEL HOSPITAL · se PARA al paciente en su puerta
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ LAS TRES PUERTAS Y SUS CASOS LOS PONE EL JUEGO. El libro solo dice que los
//   dos primeros niveles resolverian el 90% de los problemas. Por eso cada
//   puerta lleva escrito lo que atiende: se resuelve leyendo, no sabiendo.
const J9_L9T3_PUERTAS = [
  { id: "centro", nombre: "CENTRO DE SALUD", e: "🏠", que: "vacunas, controles y recetas" },
  { id: "basico", nombre: "HOSPITAL BÁSICO", e: "🏨", que: "operaciones sencillas y camas" },
  { id: "especial", nombre: "ESPECIALIDAD", e: "🏥", que: "máquinas y médicos expertos" },
];
const J9_L9T3_CASOS = {
  centro: [
    { id: "vacuna", e: "💉", texto: "Viene a ponerse una vacuna" },
    { id: "control", e: "🤰", texto: "Está embarazada y viene a su control" },
    { id: "receta", e: "🤧", texto: "Tiene tos y necesita una receta" },
  ],
  basico: [
    { id: "brazo", e: "🦴", texto: "Se rompió el brazo: operación y cama" },
    { id: "apendice", e: "🩹", texto: "Le duele mucho la barriga y hay que operarlo" },
    { id: "parto", e: "👶", texto: "Va a dar a luz y necesita una cama" },
  ],
  especial: [
    { id: "dialisis", e: "🫘", texto: "Sus riñones fallan: necesita la máquina de diálisis" },
    { id: "cancer", e: "🎗️", texto: "Tiene cáncer y necesita un médico experto" },
    { id: "corazon", e: "🫀", texto: "Hay que operarle el corazón con un equipo especial" },
  ],
};
const J9_L9T3_R2_KEY = "j9-l9t3-r2";
// ⚠ Si falta el .jpg, la ficha cae a su EMOJI y no se rompe nada (igual que
//   las fotos del Libro 8 y del Tema 2). El e2e avisa de las 404 aparte.
function J9L9T3Pac({ caso, lado, ancho }) {
  const [hay, setHay] = useStateG(true);
  return (
    <div style={{
      width: ancho || lado, height: lado, flex: "0 0 auto", borderRadius: 10, overflow: "hidden",
      background: "rgba(255,255,255,0.07)", border: "1.2px solid rgba(255,255,255,0.18)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hay ? (
        <img src={"assets/pac-" + caso.id + ".jpg"} alt="" draggable={false} onError={() => setHay(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (<span style={{ fontSize: Math.round(lado * 0.55) }}>{caso.e}</span>)}
    </div>
  );
}
const J9_L9T3_PISTA_W = 452, J9_L9T3_PISTA_H = 80;
// ⚠ La puerta bajo de 285 a 215 el 2026-12-15: con la foto dentro de la ficha
//   el cajon ya no necesita tanto alto, y la autora lo vio "muy largo".
// ⚠ 2026-12-15: la autora vio el pasillo "muy largo" y las fotos "no se nota
//   nada". El pasillo paso de 56 a 80 para que el que camina se vea GRANDE, y
//   la puerta cedio lo mismo: la ronda sigue midiendo lo que las otras dos.
const J9_L9T3_PUERTA_H = 306;
// ⚠ EL PACIENTE ANDA DESPACIO Y SIN PARARSE (2026-12-15). Primero iba de
//   corrido en 7 s y la foto no daba tiempo a mirarla; luego se probo a tramos,
//   parandose dos segundos, y la autora lo corto: "no me gusta que se detenga
//   tanto tiempo, mejor haz que pase mas despacio y no se detenga". Son 15 s de
//   punta a punta: se ve la foto entera y nunca se queda quieto.
const J9_L9T3_VUELTA = 15000;
const J9_L9T3_FOTO = 64;
// ⚠ AIRE POR LOS CUATRO LADOS. La foto iba pegada al borde y TAPABA la esquina
//   redondeada del pasillo: parecia que el cuadro solo tenia dos esquinas
//   redondas y que la imagen era mas grande que su caja (2026-12-15). Con 8 px
//   de aire se ve el marco entero por detras.
const J9_L9T3_AIRE = 8;
// Lo que ocupa el que camina: su foto mas el rotulo de su caso.
const J9_L9T3_ANDARIN = 250;
const J9_L9T3_PASEO = J9_L9T3_PISTA_W - J9_L9T3_ANDARIN - J9_L9T3_AIRE * 2;

function j9L9T3R2Build() {
  // Uno de cada puerta: banco 3 → 1, cap 1 (deja 2 candidatos).
  const casos = J9_L9T3_PUERTAS.map((p) => {
    const pool = J9_L9T3_CASOS[p.id];
    const i = j9PickIdx(pool, 1, J9_L9T3_R2_KEY + "-" + p.id);
    j9Commit(J9_L9T3_R2_KEY + "-" + p.id, i, 1);
    return Object.assign({}, pool[i[0]], { puerta: p.id });
  });
  return { casos: j9Shuffle(casos) };
}

function L9T3R2Pasillo({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R2Build);
  const [puestos, setPuestos] = useStateG({});    // casoId -> puertaId
  const [verificado, setVerificado] = useStateG(false);
  const andarinRef = useRefG(null);
  const pistaRef = useRefG(null);
  const xRef = useRefG(0);
  const rafRef = useRefG(0);

  const pendientes = datos.casos.filter((c) => !puestos[c.id]);
  const andando = pendientes[0] || null;

  useEffectG(() => { listo(verificado || !andando ? null : "aún hay pacientes en el pasillo"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puestos).length > 0, fn: () => setPuestos({}) });
  }, [puestos, verificado]);

  // ⚠ El paciente camina FUERA de React: se mueve el nodo a mano en cada cuadro.
  //   Si cada cuadro fuese un setState, la ronda entera se repintaria 60 veces
  //   por segundo y el paseo iria a tirones (la leccion del arrastre del L8T5).
  useEffectG(() => {
    if (!andando || verificado) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    let t0 = 0;
    xRef.current = 0;
    function paso(t) {
      if (!t0) t0 = t;
      const avance = ((t - t0) % J9_L9T3_VUELTA) / J9_L9T3_VUELTA;
      xRef.current = J9_L9T3_AIRE + avance * J9_L9T3_PASEO;
      const el = andarinRef.current;
      // ⚠ NI UN Math.round AQUI. El paseo avanza ~12 px logicos por segundo:
      //   redondeando a entero el nodo se queda quieto 80 ms y da un saltito
      //   de 1 px, una y otra vez. Se veia como un tirar-y-parar minimo y la
      //   autora lo canto el 2026-12-15 ("se van deteniendo"). Con decimales
      //   el navegador interpola solo. translate3d ademas le da capa propia,
      //   para que el paseo no dependa de repintar la ronda entera.
      if (el) el.style.transform = "translate3d(" + xRef.current.toFixed(2) + "px,0,0)";
      rafRef.current = requestAnimationFrame(paso);
    }
    rafRef.current = requestAnimationFrame(paso);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [andando && andando.id, verificado]);

  // ⚠ SE COLOCA TOCANDO EL SITIO DE ARRIBA, y solo ahi: el pasillo es por donde
  //   pasa, no donde se elige (la autora, 2026-12-15). Manda DONDE SE TOCA, no
  //   por donde va el paciente — eso ya lo corto ella antes: "si hago clic en
  //   hospital basico, ¿por que se queda en centro de salud?".
  function meter(puertaId) {
    if (verificado || !andando || !puertaId) return;
    setPuestos((p) => Object.assign({}, p, { [andando.id]: puertaId }));
  }
  function soltar(casoId) {
    if (verificado) return;
    setPuestos((p) => { const q = Object.assign({}, p); delete q[casoId]; return q; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.casos.filter((c) => puestos[c.id] === c.puerta).length;
    setTimeout(() => {
      onSolve(aciertos === datos.casos.length, {
        emoji: "🏨", a: "¿Quién puede atender a cada paciente?",
        userAnswer: datos.casos.map((c) => c.texto + " → " + (puestos[c.id] ? J9_L9T3_PUERTAS.filter((p) => p.id === puestos[c.id])[0].nombre : "nadie")).join(" · "),
        correctAnswer: datos.casos.map((c) => c.texto + " → " + J9_L9T3_PUERTAS.filter((p) => p.id === c.puerta)[0].nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  // ⚠ La manito solo sale mientras no se ha colocado a NADIE.
  const sinEstrenar = Object.keys(puestos).length === 0;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none" }}>
      <style>{"@keyframes j9l9t3Toque{0%{transform:translateY(0) scale(1);opacity:.8}50%{transform:translateY(-6px) scale(1.14);opacity:1}100%{transform:translateY(0) scale(1);opacity:.8}}"}</style>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿Quién puede atender a cada paciente?</div>
      {/* ⚠ AQUI NO VA BANDA. El caso del paciente viaja CON el, en el pasillo:
          la autora quito la banda el 2026-12-15 y el dato no se puede perder,
          que es lo unico que dice a que puerta va (regla 18). */}

      {/* Las tres puertas, con lo que atiende cada una escrito dentro. */}
      <div data-qa="puertas" style={{ width: 452, display: "flex", gap: 7 }}>
        {J9_L9T3_PUERTAS.map((p) => {
          const dentro = datos.casos.filter((c) => puestos[c.id] === p.id);
          return (
            <div key={p.id} data-qa="puerta" data-puerta={p.id} onClick={() => meter(p.id)} style={{
              cursor: !verificado && andando ? "pointer" : "default",
              // ⚠ Al verificar desaparece el pasillo (ya no tiene nada que decir) y
              //   las puertas CRECEN lo que suelta: la ronda mide lo mismo antes y
              //   despues. Sin esto encogia 63 px (la leccion del Libro 8 · Tema 5).
              flex: 1, minHeight: (verificado || !andando) ? J9_L9T3_PUERTA_H + J9_L9T3_PISTA_H + 7 : J9_L9T3_PUERTA_H, boxSizing: "border-box", borderRadius: 12, padding: "7px 5px",
              border: "1.5px solid rgba(255,255,255,0.22)", background: "rgba(0,0,0,0.38)",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center",
              position: "relative", overflow: "hidden",
            }}>
              {/* ⚠ AQUI NO SE DIBUJA NINGUN HUECO DE PUERTA. Llevaba un arco y
                  una linea de suelo, y la autora los quito el 2026-12-15: era un
                  rectangulo con las esquinas de arriba redondas y las de abajo
                  rectas, y encima las fichas con foto se le salian por dentro.
                  Lo que llena la puerta son los pacientes. */}
              <span style={{ fontSize: 20, lineHeight: 1, position: "relative" }}>{p.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#fff", lineHeight: 1.1, position: "relative" }}>{p.nombre}</span>
              <span data-qa="que" style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.72)", lineHeight: 1.15, position: "relative" }}>{p.que}</span>
              {/* ⚠ Los pacientes van EN MEDIO de la puerta, no pegados arriba: con
                  todo el peso en la cabecera, la puerta se lee como un cajon vacio. */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, width: "100%", justifyContent: "center", position: "relative" }}>
                {/* LA MANITO: sale en los TRES a la vez —en uno solo se leeria
                    "metelo aqui", que ademas seria falso— y se va con el primer
                    paciente colocado, que ya enseño el gesto. */}
                {sinEstrenar && !verificado ? (
                  <span data-qa="manito" style={{ fontSize: 30, lineHeight: 1, animation: "j9l9t3Toque 1.25s ease-in-out infinite", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }}>👆</span>
                ) : null}
                {dentro.map((c) => {
                  const bien = verificado && c.puerta === p.id;
                  const mal = verificado && c.puerta !== p.id;
                  return (
                    <div key={c.id} data-qa="paciente-puesto" data-caso={c.id}
                      onClick={() => soltar(c.id)}
                      style={{
                        width: "100%", boxSizing: "border-box", borderRadius: 9, position: "relative",
                        padding: verificado ? "7px 5px" : "5px 4px",
                        border: "2px solid " + (bien ? J9_L9T3_VERDE : mal ? J9_L9T3_ROJO : J9_L9T3_AMBAR),
                        background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)" : "rgba(215,154,43,0.22)",
                        color: "#fff", fontSize: verificado ? 10.5 : 9.5, fontWeight: 800, lineHeight: 1.15,
                        cursor: verificado ? "default" : "pointer",
                      }}>
                      {!verificado ? (
                        <span data-qa="quitar" title="Sacarlo de aquí" style={{
                          position: "absolute", top: 3, right: 3, width: 16, height: 16,
                          borderRadius: "50%", background: "rgba(0,0,0,0.55)",
                          border: "1.5px solid " + J9_L9T3_AMBAR, color: J9_L9T3_AMBAR,
                          fontSize: 9, fontWeight: 900, lineHeight: "13px", textAlign: "center",
                        }}>✕</span>
                      ) : null}
                      {/* ⚠ LA FOTO ARRIBA Y EL TEXTO DEBAJO, no uno al lado del
                          otro: al lado del texto la foto se quedaba en 36 px y
                          "no se notaba nada". Lo alta que sale depende de
                          CUANTOS pacientes haya en esa puerta, para que tres
                          quepan sin que la puerta crezca. */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <J9L9T3Pac caso={c} ancho="100%" lado={dentro.length >= 3 ? 44 : dentro.length === 2 ? 70 : 104} />
                        <span>{c.texto}</span>
                      </div>
                      {bien ? (
                        <div data-qa="bien" style={{ fontSize: 11, fontWeight: 900, color: J9_L9T3_VERDE, marginTop: 2 }}>✓</div>
                      ) : mal ? (
                        <div data-qa="revelado" style={{ fontSize: 8.5, color: J9_L9T3_ROJO, marginTop: 2 }}>
                          {"✗ iba a " + J9_L9T3_PUERTAS.filter((q) => q.id === c.puerta)[0].nombre}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* EL PASILLO, EN TRES CAJAS. Lo pidio la autora el 2026-12-15 ("parte el
          pasillo en tres"): de una pieza, los cortes no caian bajo los huecos de
          arriba y no se veia que tramo era de que sitio. Ahora cada caja lleva el
          MISMO ancho y el MISMO hueco que su sitio, asi la correspondencia se ve
          de un golpe, sin una palabra ni un icono nuevos.
          ⚠ LAS CAJAS SON SOLO LO QUE SE VE. El toque lo recoge el envoltorio, que
          cubre los 452 px enteros (huecos incluidos): tocar justo en la juntura no
          puede caer en tierra de nadie (la leccion del mural del L8T1).
          ⚠ Y NADA EN MEDIO DE UN TRAMO: alli camina el paciente, y lo que se puso
          una vez (el emoji del sitio) se encimaba con su rotulo al cruzar.
          ⚠ CUANDO YA NO CAMINA NADIE EL PASILLO SE VA y las puertas crecen lo que
          suelta, para que la ronda mida lo mismo con uno dentro, con tres y al
          revelar. */}
      {!verificado && andando ? (
        <div ref={pistaRef} data-qa="pista"
          style={{
            width: J9_L9T3_PISTA_W, height: J9_L9T3_PISTA_H, boxSizing: "border-box",
            position: "relative", touchAction: "none",
          }}>
          <div style={{
            position: "absolute", left: 0, top: 0, width: "100%", height: "100%",
            boxSizing: "border-box", borderRadius: 11,
            border: "1.5px dashed rgba(255,255,255,0.28)", background: "rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}>
            <div style={{ position: "absolute", left: 8, right: 8, bottom: 7, height: 2, background: "rgba(255,255,255,0.12)" }} />
          </div>
          {/* El que camina va ENCIMA de las tres cajas y cruza los huecos de
              corrido: el pasillo se ve partido, pero se anda entero. */}
          {/* El que camina va encima del pasillo y lo cruza de corrido. */}
          <div key="andarin" ref={andarinRef} data-qa="andarin" data-caso={andando.id}
            style={{ position: "absolute", left: 0, top: J9_L9T3_AIRE, width: J9_L9T3_ANDARIN, willChange: "transform", backfaceVisibility: "hidden", pointerEvents: "none" }}>
            {/* ⚠ SOLO LA FOTO. Llevaba un monigote al lado y la autora lo quito
                el 2026-12-15: le robaba sitio a la imagen, que es lo que hay
                que mirar. */}
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <J9L9T3Pac caso={andando} lado={J9_L9T3_FOTO} />
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#ffe9ae", lineHeight: 1.2, textAlign: "left" }}>{andando.texto}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA LUPA DEL INSPECTOR · se RECORRE el hospital y se ENCUENTRA
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ ANTES ERA UNA RUEDA y la autora la corto el 2026-12-15: "me da vibras de
//   que esta ronda esta muy aburrida". Tenia razon de fondo y no era el adorno:
//   girar una ruleta para dejar la aguja en la respuesta es ELEGIR UNA DE SEIS,
//   el quiz disfrazado que tiene prohibido. Eligio la lupa sobre dos bocetos.
// ⚠ Se le avisó de que el visor se parece a la camara del Libro 8 ANTES de que
//   eligiera: entre libros distintos ella misma autorizo repetir mano.
const J9_L9T3_NECESIDADES = [
  { id: "materna", nombre: "Muerte materna", e: "🤱", pista: "Mujeres que mueren al dar a luz" },
  { id: "infantil", nombre: "Mortalidad infantil", e: "👶", pista: "Niños muy pequeños que mueren" },
  { id: "adolescente", nombre: "Embarazo en adolescentes", e: "🧒", pista: "Chicas que quedan embarazadas muy jóvenes" },
  { id: "malnutricion", nombre: "Malnutrición y obesidad", e: "🍽️", pista: "Comer mal: de menos o de más" },
  { id: "vectoriales", nombre: "Enfermedades que pegan los bichos", e: "🦟", pista: "Las transmiten seres vivos, como el mosquito" },
  { id: "especialistas", nombre: "Faltan especialistas", e: "🩺", pista: "No hay médicos de esa sola cosa" },
  { id: "medicinas", nombre: "Faltan medicinas e insumos", e: "💊", pista: "La farmacia del hospital está vacía" },
  { id: "camas", nombre: "Faltan camas", e: "🛏️", pista: "No hay dónde acostar al enfermo" },
  { id: "equipos", nombre: "Equipos sin mantenimiento", e: "🔧", pista: "Las máquinas están dañadas y nadie las arregla" },
  { id: "luz", nombre: "Crisis eléctricas", e: "🔌", pista: "Se va la luz en mitad de la atención" },
];

// Los seis sitios del hospital. ⚠ Lo que se LEE en cada sitio es la ESCENA, no
// el nombre de la falla: si el cuadro dijera "faltan medicinas", la ronda seria
// cazar la palabra repetida (la leccion del acta del Libro 4).
// ⚠ EL LABORATORIO ESTA BIEN, a proposito: si los seis sitios estuvieran rotos,
//   mirar no serviria de nada y volveria a ser elegir.
const J9_L9T3_SITIOS = [
  { id: "farmacia", nombre: "FARMACIA", e: "🗄️", visto: "Los estantes están sin cajas", falla: "medicinas" },
  { id: "internacion", nombre: "INTERNACIÓN", e: "🛏️", visto: "Gente esperando de pie y ninguna camilla libre", falla: "camas" },
  { id: "maquinas", nombre: "CUARTO DE MÁQUINAS", e: "🧰", visto: "Un aparato apagado, con polvo y un cable suelto", falla: "equipos" },
  { id: "tablero", nombre: "TABLERO DE LUZ", e: "💡", visto: "Las luces parpadean y el tablero está en rojo", falla: "luz" },
  { id: "consultas", nombre: "CONSULTAS", e: "🚪", visto: "La puerta del doctor del corazón lleva días cerrada", falla: "especialistas" },
  { id: "maternidad", nombre: "MATERNIDAD", e: "🤰", visto: "Llegan a dar a luz y no hay quien atienda el parto", falla: "materna" },
  { id: "patio", nombre: "PATIO", e: "🪣", visto: "Bidones con agua parada y una nube de mosquitos", falla: "vectoriales" },
  { id: "cocina", nombre: "COCINA", e: "🍲", visto: "Las bandejas salen siempre igual y sin verdura", falla: "malnutricion" },
  { id: "laboratorio", nombre: "LABORATORIO", e: "🧪", visto: "Aquí todo marcha: las muestras salen a tiempo", falla: null },
  { id: "vacunatorio", nombre: "VACUNATORIO", e: "💉", visto: "Aquí todo marcha: las vacunas, al día", falla: null },
];
// Seis cuadros caben en el mural (3 × 2) y el banco tiene nueve: por eso cada
// partida se lleva SEIS, y uno de ellos es siempre un sitio que esta bien.
const J9_L9T3_ZONAS = 6;

const J9_L9T3_R3_KEY = "j9-l9t3-r3";
const J9_L9T3_PREGUNTAS = 3;
const J9_L9T3_MURAL_W = 452, J9_L9T3_ZONA_H = 138, J9_L9T3_ZONA_GAP = 6;
const J9_L9T3_LUPA = 52;
// ⚠ EL DESCANSO DE LA LUPA ES EL CRUCE DE LOS PASILLOS entre cuadros: alli solo
//   pisa las ESQUINAS de cuatro cuadros, que son acolchado vacio. Soltandola
//   donde cayo tapaba el rotulo del sitio recien elegido.
const J9_L9T3_COL_W = Math.floor((J9_L9T3_MURAL_W - J9_L9T3_ZONA_GAP * 2) / 3);
const J9_L9T3_LUPA_X = Math.round(J9_L9T3_COL_W + J9_L9T3_ZONA_GAP / 2 - J9_L9T3_LUPA / 2);
const J9_L9T3_LUPA_Y = Math.round(J9_L9T3_ZONA_H + J9_L9T3_ZONA_GAP / 2 - J9_L9T3_LUPA / 2);

function j9L9T3R3Build() {
  // De las siete averias, tres preguntan: cap 3 (deja 4 candidatas; nunca
  // exactamente las 3 que se reparten, que volveria el trio fijo).
  const rotos = J9_L9T3_SITIOS.filter((s) => s.falla);
  const sanos = J9_L9T3_SITIOS.filter((s) => !s.falla);
  const idx = j9PickIdx(rotos, J9_L9T3_PREGUNTAS, J9_L9T3_R3_KEY);
  j9Commit(J9_L9T3_R3_KEY, idx, 3);
  const pide = idx.map((i) => {
    const sitio = rotos[i];
    return Object.assign({}, J9_L9T3_NECESIDADES.filter((n) => n.id === sitio.falla)[0], { sitio: sitio.id });
  });
  // El mural: los tres que se preguntan, otras averias de relleno y SIEMPRE un
  // sitio que esta bien. ⚠ Sin el sano, mirar no serviria de nada: bastaria con
  // que todo lo demas estuviera roto para acertar sin leer.
  const resto = j9Shuffle(rotos.filter((r) => idx.map((i) => rotos[i].id).indexOf(r.id) < 0));
  const sano = j9Shuffle(sanos.slice())[0];
  const mural = idx.map((i) => rotos[i]).concat(resto.slice(0, J9_L9T3_ZONAS - 1 - J9_L9T3_PREGUNTAS)).concat([sano]);
  // ⚠ Los seis cuadros se BARAJAN: con el mural siempre igual, a la segunda
  //   partida no se mira la escena, se recuerda el sitio (leccion del L8T1).
  return { mural: j9Shuffle(mural), pide: pide };
}

function L9T3R3Lupa({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R3Build);
  const [dadas, setDadas] = useStateG([]);        // [idSitio] una por cartel, en orden
  const [encima, setEncima] = useStateG(null);    // el cuadro bajo la lupa, mientras arrastra
  const [verificado, setVerificado] = useStateG(false);
  const lupaRef = useRefG(null);
  const zonaRef = useRefG({});
  const muralRef = useRefG(null);
  const posRef = useRefG({ x: J9_L9T3_LUPA_X, y: J9_L9T3_LUPA_Y });
  const arrastre = useRefG(null);

  const turno = dadas.length;
  const hecho = turno >= J9_L9T3_PREGUNTAS;

  useEffectG(() => { listo(verificado || hecho ? null : "aún faltan sitios por mirar"); }, [dadas, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && dadas.length > 0, fn: () => setDadas([]) });
  }, [dadas, verificado]);

  // ⚠ Los px de la pantalla NO son los del lienzo: hay que dividir por la
  //   escala (la leccion del arrastre del Tema 2).
  function escala() {
    const r = muralRef.current && muralRef.current.getBoundingClientRect();
    return r && r.width ? r.width / J9_L9T3_MURAL_W : 1;
  }
  function zonaEn(cx, cy) {
    let dentro = null;
    Object.keys(zonaRef.current).forEach((id) => {
      const el = zonaRef.current[id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) dentro = id;
    });
    return dentro;
  }
  function pintar() {
    const el = lupaRef.current;
    if (el) el.style.transform = "translate(" + posRef.current.x + "px," + posRef.current.y + "px)";
  }
  function bajar(e) {
    if (verificado || hecho) return;
    e.preventDefault();
    const r = lupaRef.current.getBoundingClientRect();
    arrastre.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
  }
  useEffectG(() => {
    function mover(e) {
      if (!arrastre.current) return;
      const rm = muralRef.current.getBoundingClientRect(), k = escala();
      // ⚠ ATADA AL MURAL. Sin acotar se subia hasta los carteles, que no son
      //   sitios del hospital y no se pueden elegir (la autora, 2026-12-15).
      const tope = (v, max) => (v < 0 ? 0 : v > max ? max : v);
      posRef.current = {
        x: tope((e.clientX - arrastre.current.dx - rm.left) / k, J9_L9T3_MURAL_W - J9_L9T3_LUPA),
        y: tope((e.clientY - arrastre.current.dy - rm.top) / k, J9_L9T3_ZONA_H * 2 + J9_L9T3_ZONA_GAP - J9_L9T3_LUPA),
      };
      // Fuera de React mientras el dedo esta abajo: la lupa se pega a la mano.
      pintar();
      const q = zonaEn(e.clientX, e.clientY);
      // ⚠ Solo se repinta cuando CAMBIA el cuadro de debajo, no en cada cuadro.
      setEncima((v) => (v === q ? v : q));
    }
    function soltar(e) {
      if (!arrastre.current) return;
      arrastre.current = null;
      const q = zonaEn(e.clientX, e.clientY);
      setEncima(null);
      if (!q) return;
      // ⚠ Vuelve a su descanso: si se quedara donde cayo, taparia el rotulo del
      //   cuadro que se acaba de elegir.
      posRef.current = { x: J9_L9T3_LUPA_X, y: J9_L9T3_LUPA_Y };
      pintar();
      setDadas((l) => (l.length >= J9_L9T3_PREGUNTAS ? l : l.concat([q])));
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [verificado, hecho, datos]);

  function borrarUltima() {
    if (verificado || !dadas.length) return;
    setDadas((l) => l.slice(0, -1));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pide.filter((n, i) => dadas[i] === n.sitio).length;
    const nom = (id) => (J9_L9T3_SITIOS.filter((s) => s.id === id)[0] || {}).nombre || "ningún sitio";
    setTimeout(() => {
      onSolve(aciertos === J9_L9T3_PREGUNTAS, {
        emoji: "🔍", a: "¿En qué sitio del hospital se nota cada problema?",
        userAnswer: datos.pide.map((n, i) => n.nombre + " → " + nom(dadas[i])).join(" · "),
        correctAnswer: datos.pide.map((n) => n.nombre + " → " + nom(n.sitio)).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const alto = J9_L9T3_ZONA_H * 2 + J9_L9T3_ZONA_GAP;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, userSelect: "none" }}>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿En qué sitio del hospital se nota cada problema?</div>

      {/* Los tres carteles: el de turno encendido, los contestados con su chip. */}
      <div data-qa="carteles" style={{ width: 452, display: "flex", gap: 6 }}>
        {datos.pide.map((n, i) => {
          const dada = dadas[i];
          const bien = verificado && dada === n.sitio;
          const mal = verificado && dada && dada !== n.sitio;
          const vacio = verificado && !dada;
          const activo = !verificado && i === turno;
          const nom = (id) => (J9_L9T3_SITIOS.filter((s) => s.id === id)[0] || {}).nombre || "";
          return (
            <div key={n.id} data-qa="cartel" data-pide={n.sitio} data-dada={dada || ""} style={{
              flex: 1, boxSizing: "border-box", borderRadius: 10, padding: "6px 7px", minHeight: 100,
              border: "2px solid " + (bien ? "#1f9d57" : mal ? "#c0392b" : vacio ? "#b8860b" : activo ? J9_L9T3_CELESTE : dada ? "#b8860b" : "rgba(0,0,0,0.18)"),
              // ⚠ PAPEL, NO CUADRO: el mural es oscuro y estos son claros con la
              //   letra oscura, para que no se lean como una opcion mas.
              background: bien ? "#cdf0da" : mal ? "#f7d2cd" : "#f3ecdc",
              boxShadow: activo ? "0 0 0 3px rgba(79,216,255,0.45)" : "0 2px 6px rgba(0,0,0,0.3)",
              opacity: !verificado && !activo && !dada ? 0.72 : 1,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, textAlign: "center",
            }}>
              <span style={{ fontSize: 20, lineHeight: 1 }}>{n.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#17313f", lineHeight: 1.1 }}>{n.nombre}</span>
              {dada ? (
                <span data-qa="chip" onClick={() => { if (!verificado && i === dadas.length - 1) borrarUltima(); }}
                  style={{ fontSize: 10, fontWeight: 800, color: bien ? "#17794a" : mal ? "#a93226" : "#8a6414", cursor: !verificado && i === dadas.length - 1 ? "pointer" : "default" }}>
                  {(bien ? "✓ " : "") + nom(dada) + (!verificado && i === dadas.length - 1 ? " ✕" : "")}
                </span>
              ) : null}
              {mal || vacio ? (
                <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: mal ? "#a93226" : "#8a6414", lineHeight: 1.05 }}>
                  {(mal ? "✗ " : "") + "estaba en " + nom(n.sitio)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* El mural del hospital: seis cuadros y la lupa encima. */}
      <div ref={muralRef} data-qa="mural" style={{ position: "relative", width: J9_L9T3_MURAL_W, height: alto, touchAction: "none" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: J9_L9T3_ZONA_GAP, width: "100%", height: "100%" }}>
          {datos.mural.map((s) => {
            const elegido = dadas.indexOf(s.id) >= 0;
            // ⚠ UN CUADRO PUEDE SER LAS DOS COSAS: el sitio bueno de un cartel y
            //   el sitio equivocado de otro (el mismo PATIO). Manda ser bueno; el
            //   fallo lo cuenta el cartel, que es quien sabe de que pregunta
            //   habla. Con un indexOf por cuadro, el fallo salia pintado de verde.
            const pedida = verificado ? datos.pide.filter((n) => n.sitio === s.id)[0] : null;
            const esBuena = !!pedida;
            const falloAqui = verificado && !esBuena && elegido;
            const bienAqui = false;
            const bajoLupa = !verificado && encima === s.id;
            return (
              <div key={s.id} ref={(el) => { zonaRef.current[s.id] = el; }} data-qa="zona" data-sitio={s.id}
                style={{
                  width: J9_L9T3_COL_W, height: J9_L9T3_ZONA_H,
                  boxSizing: "border-box", borderRadius: 10, padding: "6px 6px", textAlign: "center",
                  border: "2px solid " + (bienAqui ? J9_L9T3_VERDE : falloAqui ? J9_L9T3_ROJO
                    : esBuena ? J9_L9T3_VERDE : bajoLupa ? J9_L9T3_CELESTE : elegido ? J9_L9T3_AMBAR : "rgba(255,255,255,0.22)"),
                  background: bienAqui ? "rgba(31,157,87,0.3)" : falloAqui ? "rgba(192,57,43,0.3)"
                    : esBuena ? "rgba(31,157,87,0.22)" : bajoLupa ? "rgba(79,216,255,0.16)" : elegido ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
                }}>
                <span style={{ fontSize: 22, lineHeight: 1 }}>{s.e}</span>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#fff", lineHeight: 1.1 }}>{s.nombre}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.84)", lineHeight: 1.18 }}>{s.visto}</span>
                {esBuena ? (
                  <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_VERDE, lineHeight: 1.1 }}>
                    {"✓ " + pedida.nombre}
                  </span>
                ) : falloAqui ? (
                  <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_ROJO, lineHeight: 1.1 }}>aquí no era</span>
                ) : null}
              </div>
            );
          })}
        </div>
        {/* La lupa. ⚠ Va ENCIMA de los cuadros y no recibe el raton en su
            cristal, para que el cuadro de debajo se pueda medir al soltar. */}
        {!verificado && !hecho ? (
          <div ref={lupaRef} data-qa="lupa" onPointerDown={bajar}
            style={{
              position: "absolute", left: 0, top: 0, width: J9_L9T3_LUPA, height: J9_L9T3_LUPA,
              transform: "translate(" + posRef.current.x + "px," + posRef.current.y + "px)",
              borderRadius: "50%", border: "3px solid " + J9_L9T3_CELESTE,
              background: "rgba(79,216,255,0.12)", boxShadow: "0 3px 10px rgba(0,0,0,0.45)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26,
              cursor: "grab", touchAction: "none", zIndex: 4,
            }}>🔍</div>
        ) : null}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4 + 3 + 3 = 10 crudas: la partida perfecta da 10 ⭐ clavadas, sin escalar.
const L9T3_ROUNDS = [
  { C: L9T3R1Hilo, max: 4, verify: true, lento: true,
    bubble: ["Arrastra desde la", "salud hasta la", "tarjeta que", "corresponde."].join(String.fromCharCode(10)) },
  { C: L9T3R2Pasillo, max: 3, verify: true, lento: true,
    bubble: ["Toca el lugar", "donde lo pueden", "atender."].join(String.fromCharCode(10)) },
  { C: L9T3R3Lupa, max: 3, verify: true, lento: true,
    bubble: ["Arrastra la lupa y", "suéltala en el sitio", "que elijas."].join(String.fromCharCode(10)) },
];

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 10 · TEMA 8 — "Estado y gobierno"
// D.C.D. CS.4.3.21 · libro pp. 111-112 · cuaderno pp. 87-88 · 14 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 8" Y ASI SE QUEDA EN LA
//   CABECERA, pero va en el PRIMER boton del Libro 10 y su clave es `l10-t8`.
//   El numero del libro no aparece en ninguna parte de la pantalla.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-16): "a" para la R1, "la opcion b tambien me gusta" para la R2 y
// "dale con el despacho de los sellos" para la R3.
//   R1 EMPUJAR el tablon hacia arriba hasta la pata hueca que lo sostiene
//   R2 EMPUJAR la ficha ARRIBA (se queda) o ABAJO (se va con el gobierno)
//   R3 APRETAR el sello de la funcion sobre el documento
//
// ⚠ LAS TRES MANOS SON NUEVAS EN TODO EL JUEGO. Lo ya gastado: arrastrar a un
//   sitio, tocar y elegir, girar, estirar, ordenar, trazar un cable, sacar de
//   la mesa, repartir con + y −, colgar en la balanza, parar al que pasa y
//   recorrer con la lupa. Meter a presion, empujar a dos sentidos y estampar
//   no estaban.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — cuaderno p. 87, act. 1: los cuatro elementos del Estado (poblacion,
//        territorio, gobierno, soberania) con las cuatro definiciones a/b/c/d
//        TAL CUAL las escribe el cuaderno. No hay nada inventado: la mesa, las
//        patas y los tablones son el envoltorio, el texto es del libro.
//   R2 — libro p. 112: "el Estado es permanente y abarca todos los aspectos de
//        la vida nacional, el gobierno es temporal"; "los gobiernos son
//        pasajeros y el Estado no". Lo que se QUEDA son los elementos del
//        Estado (p. 111) y sus instituciones; lo que SE VA son las cosas que
//        el propio libro ata a un gobierno concreto: el presupuesto ANUAL, los
//        planes de desarrollo, las politicas publicas que genera, las
//        autoridades que designa y la consulta que convoca.
//        ⚠ Cada ficha lleva escrito EN PANTALLA el dato que la decide
//          ("anual", "nombrados por este gobierno"): la ronda se resuelve
//          leyendo, sin saberse el tema de antes (regla 18).
//   R3 — libro p. 111 y cuaderno p. 87, act. 2: las cinco funciones del Estado
//        con su descripcion LITERAL. El documento no reescribe nada.
//
// ⚠ FUERA A PROPOSITO: las fotos del libro (banderas y Carondelet: edificios y
//   personas reales), el QR, la encuesta del cuaderno p. 88 (respuesta
//   abierta), la Actividad IA y la coevaluacion.

const J9_L10T8_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};
const J9_L10T8_VERDE = "#7df0b4", J9_L10T8_ROJO = "#ff9a9a", J9_L10T8_AMBAR = "#f7d87a",
  J9_L10T8_CELESTE = "#4fd8ff";
// El papel y la madera: claros, con letra oscura, para que NUNCA se confundan
// con los cuadros oscuros del resto del juego (leccion del Libro 9 · Tema 3).
const J9_L10T8_PAPEL = "#f3ecdc", J9_L10T8_TINTA = "#17313f", J9_L10T8_MADERA = "#c8a16a";

// ═════════════════════════════════════════════════════════════════════════════
// R1 — LA MESA DEL ESTADO · se EMPUJA el tablon dentro de la pata hueca
// ═════════════════════════════════════════════════════════════════════════════
// Los cuatro elementos del Estado, con la definicion LITERAL del cuaderno p. 87.
const J9_L10T8_ELEMENTOS = [
  { id: "poblacion", nombre: "POBLACIÓN", e: "👥",
    def: "Ningún Estado existe sin población e instituciones." },
  { id: "territorio", nombre: "TERRITORIO", e: "🗺️",
    def: "Todos los Estados tienen un territorio y fronteras que delimitan su área de soberanía." },
  { id: "gobierno", nombre: "GOBIERNO", e: "🏛️",
    def: "Los Estados deben tener instituciones firmes y duraderas que gestionen la vida social, con autoridades que ejerzan la administración basados en las leyes." },
  { id: "soberania", nombre: "SOBERANÍA", e: "👑",
    def: "Autonomía para tomar sus propias decisiones sin injerencia de otros Estados." },
];

const J9_L10T8_R1_KEY = "j9-l10t8-r1";
// ⚠ EL CARRIL DE LA RONDA MIDE 470, NO 452: el contenedor ocupa el carril
//   entero, asi que pasar de pixeles de pantalla a logicos se hace con 470.
//   Dividiendo por 452 el tablon en la mano iba un 4 % desviado.
const J9_L10T8_CARRIL = 470;
// ⚠ LA PATA ES ESTRECHA Y EL TEXTO SE QUEDA EN EL TABLON (2026-12-16).
//   Antes la pata llevaba la definicion entera, asi que tenia que medir 103 de
//   ancho: cuatro patas de 103 ocupan la fila completa y la mesa parecia una
//   barra con cuatro cajas debajo. La autora lo corto: "no parece mesa".
//   Ahora la pata solo lleva el NOMBRE del elemento (60 px), hay voladizo del
//   meson a los lados, suelo y sombra, y la definicion se lee en el tablon.
const J9_L10T8_MESA_W = 452, J9_L10T8_MESON_H = 38;
const J9_L10T8_PATA_W = 60, J9_L10T8_PATA_H = 120, J9_L10T8_COL_W = 113;
const J9_L10T8_SUELO_H = 10;
const J9_L10T8_TABLON_H = 46, J9_L10T8_TABLON_GAP = 6;
// El meson es NOGAL OSCURO y los tablones PINO CLARO: la autora pidio que no
// fueran del mismo color ("el color del meson no me agrada, hazlo diferente").
const J9_L10T8_NOGAL = "linear-gradient(180deg,#6b4a2a,#3f2a16)";
const J9_L10T8_PINO = "linear-gradient(180deg,#e9d0a6,#cda876)";

// Los cuatro elementos se reparten SIEMPRE (son cuatro y son cuatro patas): la
// variedad esta en el orden de las patas y de los tablones. Se guarda la firma
// del reparto anterior para no repetirlo al recargar.
function j9L10T8R1Build() {
  let prev = "";
  try { prev = localStorage.getItem(J9_L10T8_R1_KEY) || ""; } catch (e) {}
  let patas = J9_L10T8_ELEMENTOS, tablones = J9_L10T8_ELEMENTOS, firma = "";
  for (let i = 0; i < 30; i++) {
    patas = j9Shuffle(J9_L10T8_ELEMENTOS);
    tablones = j9Shuffle(J9_L10T8_ELEMENTOS);
    firma = patas.map((p) => p.id).join(",") + "|" + tablones.map((t) => t.id).join(",");
    if (firma !== prev) break;
  }
  try { localStorage.setItem(J9_L10T8_R1_KEY, firma); } catch (e) {}
  return { patas: patas, tablones: tablones };
}

function L10T8R1Mesa({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L10T8R1Build);
  const [puestos, setPuestos] = useStateG({});     // { idPata: idTablon }
  const [verificado, setVerificado] = useStateG(false);
  const [llevando, setLlevando] = useStateG(null); // tablon en la mano
  const [origen, setOrigen] = useStateG(null);     // de que pata salio, si salio de una
  const [punta, setPunta] = useStateG(null);       // donde esta la mano, en local
  const [sobre, setSobre] = useStateG(null);       // pata bajo la mano
  const cajaRef = useRefG(null);
  const pataRef = useRefG({});

  const colocados = Object.keys(puestos).map((k) => puestos[k]);
  const lleno = colocados.length >= 4;
  const aciertos = Object.keys(puestos).filter((k) => puestos[k] === k).length;
  const pataDe = (idTablon) => Object.keys(puestos).filter((k) => puestos[k] === idTablon)[0] || null;
  const nom = (id) => J9_L10T8_ELEMENTOS.filter((x) => x.id === id)[0].nombre;

  useEffectG(() => { listo(verificado || lleno ? null : "aún faltan patas por calzar"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && colocados.length > 0, fn: () => setPuestos({}) });
  }, [puestos, verificado]);

  function aLocal(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = r.width / J9_L10T8_CARRIL;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  function bajar(e, id) {
    if (verificado || pataDe(id)) return;
    e.preventDefault();
    setLlevando(id);
    const p = aLocal(e); if (p) setPunta(p);
  }
  function sacar(idPata) {
    if (verificado) return;
    setPuestos((p) => { const c = Object.assign({}, p); delete c[idPata]; return c; });
  }
  // ⚠ UN TABLON COLOCADO SE PUEDE LLEVAR A OTRA PATA (la autora, 2026-12-16).
  //   Sale de su pata en cuanto se agarra; si se suelta fuera, se queda sin
  //   colocar, y si cae en una pata ocupada, LAS DOS SE INTERCAMBIAN (es lo
  //   que ya hace el Libro 4 · Tema 3).
  function bajarDePata(e, idPata) {
    if (verificado || !puestos[idPata]) return;
    e.preventDefault(); e.stopPropagation();
    const tab = puestos[idPata];
    setLlevando(tab); setOrigen(idPata);
    sacar(idPata);
    const p = aLocal(e); if (p) setPunta(p);
  }

  useEffectG(() => {
    function cual(e) {
      const ids = Object.keys(pataRef.current);
      for (let i = 0; i < ids.length; i++) {
        const h = pataRef.current[ids[i]];
        if (!h) continue;
        const r = h.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return ids[i];
      }
      return null;
    }
    function mover(e) {
      if (!llevando) return;
      const p = aLocal(e); if (p) setPunta(p);
      const id = cual(e);
      // La pata ocupada tambien se enciende: ahi se intercambian.
      setSobre(id || null);
    }
    function soltar(e) {
      if (!llevando) return;
      const id = cual(e);
      const tablon = llevando, org = origen;
      setLlevando(null); setOrigen(null); setPunta(null); setSobre(null);
      if (!id) return;                       // fuera de la mesa: se queda suelto
      setPuestos((p) => {
        const c = Object.assign({}, p);
        const ocupaba = c[id];
        c[id] = tablon;
        if (ocupaba && org && ocupaba !== tablon) c[org] = ocupaba;
        return c;
      });
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [llevando, origen, puestos, verificado]);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const n = Object.keys(puestos).filter((k) => puestos[k] === k).length;
    setTimeout(() => {
      onSolve(n === 4, {
        emoji: "🪑", a: "¿Sobre qué cuatro cosas se sostiene un Estado?",
        userAnswer: datos.patas.map((p) => nom(p.id) + " ← " + (puestos[p.id] ? nom(puestos[p.id]) : "sin calzar")).join(" · "),
        correctAnswer: "Cada definición bajo su propio elemento",
      }, n);
    }, 1500);
  }
  verifyRef.current = verificar;

  // La mesa esta coja mientras le FALTEN tablones; en cuanto estan los cuatro se
  // endereza, acierte o no (lo pidio la autora: "cuando ya coloco las opciones debe
  // verse recto"). Al verificar se vence hacia la primera pata mal calzada.
  // (!) Enderezarse no es un veredicto: dice "ya no falta ninguno", no "estan bien".
  const calzadas = datos.patas.filter((p) => puestos[p.id]).length;
  let giro = calzadas === 4 ? 0 : -1.4;
  if (verificado) giro = aciertos === 4 ? 0 : (datos.patas.findIndex((p) => puestos[p.id] !== p.id) < 2 ? -2.2 : 2.2);

  return (
    <div ref={cajaRef} style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10, userSelect: "none" }}>
      <style>{"@keyframes j9l10t8Coja{0%{transform:rotate(-1.4deg)}50%{transform:rotate(-0.6deg)}100%{transform:rotate(-1.4deg)}}"}</style>
      <div data-qa="enunciado" style={J9_L10T8_ENUN}>¿Sobre qué cuatro cosas se sostiene un Estado?</div>

      {/* LA MESA — meson con voladizo, cuatro patas estrechas y su suelo. */}
      <div style={{ width: J9_L10T8_MESA_W, position: "relative" }}>
        <div data-qa="mesa" data-derecha={verificado && aciertos === 4 ? "1" : "0"}
          style={{
            transformOrigin: "50% 100%", transform: "rotate(" + giro + "deg)",
            // (!) LA ANIMACION MANDA SOBRE EL transform DE AQUI ARRIBA. Mientras
            //     j9l10t8Coja este puesta, el `giro` no pinta nada: una animacion
            //     gana a un estilo en linea. Por eso la mesa se quedaba chueca con
            //     los cuatro tablones puestos aunque `giro` ya valiera 0. Si se
            //     vuelve a tocar el giro, apagar antes la animacion.
            transition: (verificado || calzadas === 4) ? "transform 900ms cubic-bezier(.34,1.3,.64,1)" : "none",
            animation: (verificado || calzadas === 4) ? "none" : "j9l10t8Coja 2.6s ease-in-out infinite",
          }}>
          {/* El meson: nogal oscuro, con el canto mas oscuro por debajo. */}
          <div style={{
            height: J9_L10T8_MESON_H, borderRadius: "7px 7px 3px 3px", boxSizing: "border-box",
            background: J9_L10T8_NOGAL, borderTop: "2px solid #8a6134",
            borderBottom: "6px solid #2a1a0c",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 5px 14px rgba(0,0,0,0.5)",
          }}>
            <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 17, letterSpacing: 6, color: "#f0dcb8" }}>EL ESTADO</span>
          </div>
          {/* Las cuatro patas. ⚠ La COLUMNA entera (113 px) es la que recibe el
              tablon: la pata que se ve mide 60 y apuntar a 60 px es incomodo. */}
          <div style={{ display: "flex" }}>
            {datos.patas.map((p) => {
              const dentro = puestos[p.id];
              const bien = verificado && dentro === p.id;
              const mal = verificado && dentro && dentro !== p.id;
              const borde = bien ? J9_L10T8_VERDE : mal ? J9_L10T8_ROJO
                : sobre === p.id ? J9_L10T8_CELESTE : dentro ? J9_L10T8_AMBAR : "rgba(255,255,255,0.3)";
              return (
                <div key={p.id} ref={(el) => { pataRef.current[p.id] = el; }} data-qa="pata" data-pata={p.id}
                  data-dentro={dentro || ""}
                  onPointerDown={(e) => bajarDePata(e, p.id)}
                  style={{
                    width: J9_L10T8_COL_W, height: J9_L10T8_PATA_H, display: "flex", justifyContent: "center",
                    touchAction: "none", cursor: !verificado && dentro ? "grab" : "default",
                  }}>
                  <div style={{
                    position: "relative", width: J9_L10T8_PATA_W, height: "100%", boxSizing: "border-box",
                    borderRadius: "0 0 5px 5px", border: "2px solid " + borde, borderTop: "none",
                    background: dentro ? J9_L10T8_PINO : "rgba(0,0,0,0.42)",
                    boxShadow: sobre === p.id ? "0 0 0 3px rgba(79,216,255,0.45)" : "none",
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
                    padding: "3px 2px",
                  }}>
                    <span style={{ fontSize: 14, lineHeight: 1, opacity: dentro ? 0.9 : 0.75 }}>{p.e}</span>
                    <span style={{
                      fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 8.5,
                      color: dentro ? "#4a2f12" : "#fff", lineHeight: 1.05, textAlign: "center",
                    }}>{p.nombre}</span>
                    {bien ? (
                      <span data-qa="bien" style={{ fontSize: 13, fontWeight: 900, color: "#1f9d57", lineHeight: 1 }}>✓</span>
                    ) : mal ? (
                      <span data-qa="revelado" style={{ fontSize: 13, fontWeight: 900, color: "#b32d1e", lineHeight: 1 }}>✗</span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* EL SUELO no gira con la mesa: el suelo es el suelo. */}
        <div style={{
          height: J9_L10T8_SUELO_H, borderRadius: 3, marginTop: 2,
          background: "linear-gradient(180deg,rgba(0,0,0,0.45),rgba(0,0,0,0.15))",
          borderTop: "1.5px solid rgba(255,255,255,0.14)",
        }} />
      </div>

      {/* LA BANDEJA. ⚠ EL TABLON COLOCADO NO SE VA DE AQUI: se queda en ambar
          con la pastilla de a que pata fue. Antes desaparecia y la mitad de
          abajo quedaba en ranuras vacias — "queda abajo todo vacío y feo"
          (la autora, 2026-12-16). Asi la bandeja mide siempre lo mismo, llena,
          y ademas se puede repasar lo elegido antes de verificar. */}
      <div data-qa="bandeja" style={{ width: J9_L10T8_MESA_W, display: "flex", flexDirection: "column", gap: J9_L10T8_TABLON_GAP }}>
        {datos.tablones.map((t) => {
          const suPata = pataDe(t.id);
          const bien = verificado && suPata === t.id;
          const mal = verificado && suPata && suPata !== t.id;
          return (
            <div key={t.id} data-qa="tablon" data-tablon={t.id} data-puesto={suPata || ""}
              onPointerDown={(e) => bajar(e, t.id)}
              style={{
                height: J9_L10T8_TABLON_H, borderRadius: 7, boxSizing: "border-box",
                background: J9_L10T8_PINO,
                border: "2px solid " + (bien ? J9_L10T8_VERDE : mal ? J9_L10T8_ROJO : suPata ? J9_L10T8_AMBAR : "#8a6134"),
                padding: "3px 8px", display: "flex", alignItems: "center", gap: 8,
                cursor: verificado ? "default" : suPata ? "pointer" : "grab", touchAction: "none",
                opacity: llevando === t.id ? 0.35 : 1,
                boxShadow: "0 2px 5px rgba(0,0,0,0.4)",
              }}>
              <span style={{ flex: 1, textAlign: "center", fontSize: 10.5, fontWeight: 800, color: "#3b2510", lineHeight: 1.14 }}>{t.def}</span>
              {suPata ? (
                bien ? (
                  <span data-qa="bien" style={{ flex: "0 0 104px", textAlign: "center", padding: "3px 4px", borderRadius: 5, background: "rgba(31,157,87,0.18)", border: "1.5px solid #1f9d57", fontSize: 8.5, fontWeight: 900, color: "#15733f", lineHeight: 1.05 }}>
                    {"✓ " + nom(t.id)}
                  </span>
                ) : mal ? (
                  <span data-qa="revelado" style={{ flex: "0 0 104px", textAlign: "center", padding: "3px 4px", borderRadius: 5, background: "rgba(179,45,30,0.12)", border: "1.5px solid #b32d1e", fontSize: 8.5, fontWeight: 900, color: "#b32d1e", lineHeight: 1.05 }}>
                    {"✗ iba en " + nom(t.id)}
                  </span>
                ) : (
                  <span style={{ flex: "0 0 104px", display: "flex", alignItems: "center", gap: 5 }}>
                    <span data-qa="puesto" style={{
                      flex: 1, textAlign: "center", padding: "4px 4px", borderRadius: 999,
                      background: "#d79a2b", border: "1.5px solid #8a6134",
                      fontSize: 8.5, fontWeight: 900, color: "#2a1d06", lineHeight: 1.05,
                      boxShadow: "0 1px 3px rgba(0,0,0,0.35)",
                    }}>{"EN " + nom(suPata)}</span>
                    <span data-qa="quitar" title="Sacar el tablón de la pata"
                      onPointerDown={(e) => { e.preventDefault(); e.stopPropagation(); sacar(suPata); }}
                      style={{
                        flex: "0 0 19px", height: 19, borderRadius: "50%",
                        background: "#3f2a16", border: "1.5px solid #8a6134", color: "#f0dcb8",
                        fontSize: 10, fontWeight: 900, lineHeight: "16px", textAlign: "center",
                        cursor: "pointer", boxShadow: "0 1px 3px rgba(0,0,0,0.35)",
                      }}>✕</span>
                  </span>
                )
              ) : (
                <span style={{ flex: "0 0 104px", textAlign: "center", fontSize: 8.5, fontWeight: 800, color: "rgba(59,37,16,0.45)", lineHeight: 1.05 }}>
                  {verificado ? "no se usó" : "sin colocar"}
                </span>
              )}
            </div>
          );
        })}
      </div>

      {/* El tablon en la mano, en coordenadas LOCALES: escala con el lienzo. */}
      {llevando && punta ? (
        <div data-qa="en-mano" style={{
          position: "absolute", left: punta.x - J9_L10T8_MESA_W / 2, top: punta.y - J9_L10T8_TABLON_H / 2,
          width: J9_L10T8_MESA_W, height: J9_L10T8_TABLON_H, borderRadius: 7, boxSizing: "border-box",
          background: "linear-gradient(180deg,#f3dfbc,#dcbd8c)", border: "2px solid " + J9_L10T8_CELESTE,
          padding: "3px 10px", display: "flex", alignItems: "center", justifyContent: "center",
          textAlign: "center", fontSize: 10.5, fontWeight: 800, color: "#3b2510", lineHeight: 1.14,
          pointerEvents: "none", zIndex: 6, boxShadow: "0 6px 16px rgba(0,0,0,0.55)",
        }}>{J9_L10T8_ELEMENTOS.filter((x) => x.id === llevando)[0].def}</div>
      ) : null}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL RELEVO · se EMPUJA arriba (se queda) o abajo (se va)
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ Cada ficha lleva EN PANTALLA la palabra que la decide. Sin esa linea la
//   ronda se resolveria adivinando, y eso esta prohibido (regla 18).
const J9_L10T8_QUEDAN = [
  { id: "territorio", nombre: "El territorio", e: "🗺️", pista: "y las fronteras del país" },
  { id: "poblacion", nombre: "La población", e: "👥", pista: "la gente que vive en el país" },
  { id: "soberania", nombre: "La soberanía", e: "👑", pista: "decidir sin injerencia de otros Estados" },
  { id: "instituciones", nombre: "Las instituciones del Estado", e: "🏛️", pista: "firmes y duraderas" },
  { id: "constitucion", nombre: "La Constitución y las leyes", e: "📜", pista: "lo que todos deben cumplir" },
  { id: "funciones", nombre: "Las cinco funciones del Estado", e: "⚖️", pista: "Ejecutiva, Legislativa, Judicial…" },
];
const J9_L10T8_SE_VAN = [
  { id: "presupuesto", nombre: "El presupuesto", e: "💰", pista: "anual: se elabora cada año" },
  { id: "autoridades", nombre: "Las autoridades designadas", e: "👔", pista: "nombradas por este gobierno" },
  { id: "plan", nombre: "El plan de desarrollo", e: "📋", pista: "las metas que fijó este gobierno" },
  { id: "politicas", nombre: "Las políticas públicas", e: "📝", pista: "las que genera este gobierno" },
  { id: "consulta", nombre: "La consulta convocada", e: "🗳️", pista: "la convocó este gobierno" },
];

const J9_L10T8_R2_KEY_Q = "j9-l10t8-r2q", J9_L10T8_R2_KEY_V = "j9-l10t8-r2v";
const J9_L10T8_R2_W = 452, J9_L10T8_FRANJA_H = 138, J9_L10T8_CINTA_H = 84;
// ⚠ TRES POR FILA Y DOS FILAS: una franja tiene que poder quedarse con LAS
//   SEIS fichas (el chico puede mandarlas todas arriba). Con 146 x 64 la
//   cuarta se salia por abajo, cortada por la mitad.
const J9_L10T8_FICHA_W = 140, J9_L10T8_FICHA_H = 52;
// La cinta vacia se queda en una banda fina y las franjas se reparten lo que
// suelta: un rectangulo grande y vacio en medio se ve feo.
const J9_L10T8_CINTA_MIN = 30;

function j9L10T8R2Build() {
  // 6 → 3 con cap 2 (deja 4 candidatos: nunca exactamente los 3 que se reparten).
  const iq = j9PickIdx(J9_L10T8_QUEDAN, 3, J9_L10T8_R2_KEY_Q);
  j9Commit(J9_L10T8_R2_KEY_Q, iq, 2);
  // 5 → 3 con cap 1 (deja 4 candidatos).
  const iv = j9PickIdx(J9_L10T8_SE_VAN, 3, J9_L10T8_R2_KEY_V);
  j9Commit(J9_L10T8_R2_KEY_V, iv, 1);
  const q = iq.map((i) => Object.assign({}, J9_L10T8_QUEDAN[i], { queda: true }));
  const v = iv.map((i) => Object.assign({}, J9_L10T8_SE_VAN[i], { queda: false }));
  return j9Shuffle(q.concat(v));
}

function L10T8R2Relevo({ onSolve, verifyRef, onClear, listo }) {
  const [orden] = useStateG(j9L10T8R2Build);
  const [puestos, setPuestos] = useStateG({});     // { id: "arriba" | "abajo" }
  const [verificado, setVerificado] = useStateG(false);
  const [arrastre, setArrastre] = useStateG(null); // { id, dy }
  const [mira, setMira] = useStateG(null);         // "arriba" | "abajo"
  const cajaRef = useRefG(null);

  const pendientes = orden.filter((f) => !puestos[f.id]);
  const actual = pendientes.length ? pendientes[0] : null;
  const lleno = pendientes.length === 0;
  const ficha = (id) => orden.filter((f) => f.id === id)[0];
  const aciertos = orden.filter((f) => puestos[f.id] === (f.queda ? "arriba" : "abajo")).length;

  useEffectG(() => { listo(verificado || lleno ? null : "aún quedan cosas en la cinta"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puestos).length > 0, fn: () => setPuestos({}) });
  }, [puestos, verificado]);

  function escala() {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / J9_L10T8_CARRIL : 1;
  }
  function bajar(e) {
    if (verificado || !actual) return;
    e.preventDefault();
    setArrastre({ id: actual.id, y0: e.clientY, dy: 0 });
  }
  function colocar(id, donde) {
    if (verificado) return;
    setPuestos((p) => Object.assign({}, p, { [id]: donde }));
  }

  useEffectG(() => {
    if (!arrastre) return;
    function mover(e) {
      const dy = (e.clientY - arrastre.y0) / escala();
      setArrastre((a) => (a ? Object.assign({}, a, { dy: dy }) : a));
      setMira(dy < -26 ? "arriba" : dy > 26 ? "abajo" : null);
    }
    function soltar() {
      const dy = arrastre.dy;
      const id = arrastre.id;
      setArrastre(null); setMira(null);
      if (dy < -26) colocar(id, "arriba");
      else if (dy > 26) colocar(id, "abajo");
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [arrastre, verificado]);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const n = orden.filter((f) => puestos[f.id] === (f.queda ? "arriba" : "abajo")).length;
    setTimeout(() => {
      onSolve(n === 6, {
        emoji: "🚚", a: "¿Qué sigue en pie cuando cambia el gobierno?",
        userAnswer: orden.map((f) => f.nombre + ": " + (puestos[f.id] === "arriba" ? "se queda" : "se va")).join(" · "),
        correctAnswer: "Se quedan: " + orden.filter((f) => f.queda).map((f) => f.nombre).join(", ")
          + ". Se van: " + orden.filter((f) => !f.queda).map((f) => f.nombre).join(", "),
      }, Math.floor(n / 2));
    }, 1600);
  }
  verifyRef.current = verificar;

  function Ficha(f, donde) {
    const bien = verificado && puestos[f.id] === (f.queda ? "arriba" : "abajo");
    const mal = verificado && !bien;
    const borde = bien ? J9_L10T8_VERDE : mal ? J9_L10T8_ROJO : J9_L10T8_AMBAR;
    const fondo = bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)" : "rgba(215,154,43,0.2)";
    return (
      <div key={f.id} data-qa="ficha-puesta" data-ficha={f.id} data-donde={donde}
        onClick={() => { if (!verificado) colocar(f.id, donde === "arriba" ? "abajo" : "arriba"); }}
        title={verificado ? "" : "Tócala para mandarla al otro lado"}
        style={{
          width: J9_L10T8_FICHA_W, height: J9_L10T8_FICHA_H, boxSizing: "border-box", borderRadius: 10,
          border: "2px solid " + borde, background: fondo, padding: "3px 5px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
          textAlign: "center", cursor: verificado ? "default" : "pointer",
        }}>
        <span style={{ fontSize: 11, lineHeight: 1 }}>{f.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, color: "#fff", lineHeight: 1.06 }}>{f.nombre}</span>
        {verificado ? (
          bien ? <span data-qa="bien" style={{ fontSize: 10, fontWeight: 900, color: J9_L10T8_VERDE, lineHeight: 1 }}>✓</span>
            : <span data-qa="revelado" style={{ fontSize: 8, fontWeight: 900, color: J9_L10T8_ROJO, lineHeight: 1.05 }}>{f.queda ? "se quedaba" : "se iba"}</span>
        ) : (
          <span style={{ fontSize: 7.8, fontWeight: 700, color: "rgba(255,255,255,0.7)", lineHeight: 1.05 }}>{f.pista}</span>
        )}
      </div>
    );
  }

  // La cinta se queda en banda fina cuando ya no pasa nada por ella, y las dos
  // franjas se reparten lo que suelta: el tablero mide siempre igual.
  const cintaH = (!actual || verificado) ? J9_L10T8_CINTA_MIN : J9_L10T8_CINTA_H;
  const franjaH = J9_L10T8_FRANJA_H + Math.round((J9_L10T8_CINTA_H - cintaH) / 2);

  // Seis sitios por franja: todas las fichas pueden acabar en el mismo lado.
  function Ranuras(dentro, donde, apunta) {
    const sitios = [];
    for (let i = 0; i < 6; i++) sitios.push(dentro[i] || null);
    return (
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5, justifyContent: "center" }}>
        {sitios.map((f, i) => (f ? Ficha(f, donde) : (
          <div key={"r" + i} data-qa="ranura" style={{
            width: J9_L10T8_FICHA_W, height: J9_L10T8_FICHA_H, boxSizing: "border-box",
            borderRadius: 10, border: "1.5px dashed " + (apunta ? J9_L10T8_CELESTE : "rgba(255,255,255,0.17)"),
            background: apunta ? "rgba(79,216,255,0.1)" : "rgba(0,0,0,0.16)",
          }} />
        )))}
      </div>
    );
  }

  function Franja(donde) {
    const arriba = donde === "arriba";
    const dentro = orden.filter((f) => puestos[f.id] === donde);
    const apunta = mira === donde;
    return (
      <div data-qa={arriba ? "se-queda" : "se-va"} style={{
        width: J9_L10T8_R2_W, height: franjaH, boxSizing: "border-box", borderRadius: 12,
        border: "2px " + (apunta ? "solid " + J9_L10T8_CELESTE : "dashed rgba(255,255,255,0.3)"),
        background: apunta ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.3)",
        padding: "4px 7px", display: "flex", flexDirection: "column",
        justifyContent: "center", gap: 4, overflow: "hidden",
      }}>
        {arriba ? null : Ranuras(dentro, donde, apunta)}
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
          fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11,
          letterSpacing: 2, color: arriba ? J9_L10T8_CELESTE : J9_L10T8_AMBAR,
        }}>
          <span>{arriba ? "↑ SE QUEDA EN EL PAÍS" : "🚚 SE VA CON EL GOBIERNO ↓"}</span>
        </div>
        {arriba ? Ranuras(dentro, donde, apunta) : null}
      </div>
    );
  }

  return (
    <div ref={cajaRef} style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 4, userSelect: "none" }}>
      <div data-qa="enunciado" style={Object.assign({}, J9_L10T8_ENUN, { marginBottom: 2 })}>
        ¿Qué sigue en pie cuando cambia el gobierno?
      </div>
      {Franja("arriba")}

      {/* LA CINTA. Pasa una cosa cada vez; cuando no queda ninguna se ve vacia
          pero NO desaparece, para que el tablero no cambie de alto. */}
      <div data-qa="cinta" style={{
        width: J9_L10T8_R2_W, height: cintaH, boxSizing: "border-box", borderRadius: 10,
        border: "1.5px solid rgba(255,255,255,0.22)", background: "rgba(0,0,0,0.38)",
        position: "relative", display: "flex", alignItems: "center", justifyContent: "center",
        overflow: arrastre ? "visible" : "hidden", zIndex: arrastre ? 5 : 0,
      }}>
        <div style={{ position: "absolute", left: 8, right: 8, bottom: 6, height: 2, background: "rgba(255,255,255,0.12)" }} />
        {actual && !verificado ? (
          <div data-qa="en-cinta" data-ficha={actual.id} onPointerDown={bajar}
            style={{
              width: 250, boxSizing: "border-box", borderRadius: 11, padding: "5px 9px",
              border: "2.5px solid " + (mira ? J9_L10T8_CELESTE : "rgba(255,255,255,0.5)"),
              background: "rgba(5,25,45,0.9)", textAlign: "center",
              transform: "translateY(" + (arrastre ? arrastre.dy : 0) + "px)",
              cursor: "grab", touchAction: "none", position: "relative", zIndex: 6,
              boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
            }}>
            <div style={{ fontSize: 17, lineHeight: 1 }}>{actual.e}</div>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#fff", lineHeight: 1.1 }}>{actual.nombre}</div>
            <div style={{ fontSize: 9, fontWeight: 700, color: J9_L10T8_AMBAR, lineHeight: 1.1 }}>{actual.pista}</div>
          </div>
        ) : (
          <span data-qa="cinta-vacia" style={{ fontSize: 10, fontWeight: 800, color: verificado ? "rgba(255,255,255,0.4)" : J9_L10T8_AMBAR }}>
            {verificado ? "el relevo ya pasó" : "ya puedes verificar"}
          </span>
        )}
        {!verificado && actual ? (
          <span data-qa="manito" style={{ position: "absolute", right: 16, fontSize: 22, lineHeight: 1, opacity: 0.85 }}>↕</span>
        ) : null}
      </div>

      {Franja("abajo")}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — EL DESPACHO DE LOS CINCO SELLOS · se APRIETA el sello sobre el documento
// ═════════════════════════════════════════════════════════════════════════════
// Las cinco funciones del Estado, con su descripcion LITERAL (libro p. 111 y
// cuaderno p. 87, act. 2).
const J9_L10T8_FUNCIONES = [
  { id: "ejecutiva", nombre: "EJECUTIVA", corto: "Ejecutiva",
    texto: "Administra el Estado, se ocupa del cumplimiento de la Constitución y las leyes, y genera políticas públicas." },
  { id: "legislativa", nombre: "LEGISLATIVA", corto: "Legislativa",
    texto: "Aprueba, reforma o deroga leyes; controla y fiscaliza al Ejecutivo." },
  { id: "judicial", nombre: "JUDICIAL", corto: "Judicial",
    texto: "Administra justicia, vela por el cumplimiento de la Constitución y las leyes, y sanciona a quienes las violan." },
  { id: "electoral", nombre: "ELECTORAL", corto: "Electoral",
    texto: "Organiza los procesos electorales y regula el funcionamiento de los partidos y movimientos políticos." },
  { id: "transparencia", nombre: "TRANSPARENCIA Y CONTROL SOCIAL", corto: "Transparencia",
    texto: "Promueve la participación y el control del uso de los bienes públicos." },
];

const J9_L10T8_R3_KEY = "j9-l10t8-r3";
// ⚠ DOS documentos, no tres: lo pidio la autora el 2026-12-16. Con dos, la
//   ronda vale 2 crudas y el tema reparte 4 + 3 + 2 = 9; el motor escala y la
//   partida perfecta sigue dando 10 ⭐ clavadas.
const J9_L10T8_DOCS = 2;
// Lo que tarda el sello en quedarse a la vista antes de entrar el siguiente
// expediente. Sin esta espera el documento cambiaba en el mismo instante y el
// chico no llegaba a ver su propio sello.
const J9_L10T8_POSADO = 850;
const J9_L10T8_R3_W = 452, J9_L10T8_DOC_H = 214, J9_L10T8_SELLO_H = 52;

function j9L10T8R3Build() {
  // 5 → 3 con cap 1 (deja 4 candidatos; nunca exactamente los 3 del reparto).
  // 5 → 2 con cap 2 (deja 3 candidatos; nunca exactamente los 2 del reparto).
  const idx = j9PickIdx(J9_L10T8_FUNCIONES, J9_L10T8_DOCS, J9_L10T8_R3_KEY);
  j9Commit(J9_L10T8_R3_KEY, idx, 2);
  return idx.map((i) => J9_L10T8_FUNCIONES[i]);
}

function L10T8R3Sellos({ onSolve, verifyRef, onClear, listo }) {
  const [docs] = useStateG(j9L10T8R3Build);
  const [sellos, setSellos] = useStateG({});       // { nºdocumento: idFuncion }
  const [verificado, setVerificado] = useStateG(false);
  const [golpe, setGolpe] = useStateG(0);          // para la animacion del sello
  // ⚠ El documento abierto es ESTADO, no se deduce de los sellos puestos: si
  //   se dedujera, pasaria al siguiente en el mismo instante del sello y el
  //   chico nunca veria el suyo caer en su sitio.
  const [activo, setActivo] = useStateG(0);
  const pasando = useRefG(null);

  const puestos = Object.keys(sellos).length;
  const lleno = puestos >= J9_L10T8_DOCS;
  const aciertos = docs.filter((d, i) => sellos[i] === d.id).length;
  const fun = (id) => J9_L10T8_FUNCIONES.filter((f) => f.id === id)[0];

  useEffectG(() => { listo(verificado || lleno ? null : "aún faltan documentos por sellar"); }, [sellos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puestos > 0, fn: () => { setSellos({}); setActivo(0); } });
  }, [sellos, verificado]);

  function estampar(id) {
    if (verificado || sellos[activo] || pasando.current) return;
    setSellos((s) => Object.assign({}, s, { [activo]: id }));
    setGolpe((g) => g + 1);
    // El sello se queda a la vista y recien despues entra el siguiente.
    if (activo < J9_L10T8_DOCS - 1) {
      pasando.current = setTimeout(() => {
        pasando.current = null;
        setActivo((a) => Math.min(a + 1, J9_L10T8_DOCS - 1));
      }, J9_L10T8_POSADO);
    }
  }
  function borrar(i) {
    if (verificado) return;
    if (pasando.current) { clearTimeout(pasando.current); pasando.current = null; }
    setSellos((s) => { const c = Object.assign({}, s); delete c[i]; return c; });
    setActivo(i);
  }
  useEffectG(() => () => { if (pasando.current) clearTimeout(pasando.current); }, []);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const n = docs.filter((d, i) => sellos[i] === d.id).length;
    setTimeout(() => {
      onSolve(n === J9_L10T8_DOCS, {
        emoji: "🗂️", a: "¿Qué función del Estado hace este trabajo?",
        userAnswer: docs.map((d, i) => (sellos[i] ? fun(sellos[i]).corto : "sin sellar")).join(" · "),
        correctAnswer: docs.map((d) => d.corto).join(" · "),
      }, n);
    }, 1500);
  }
  verifyRef.current = verificar;

  const doc = docs[activo];

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none" }}>
      <style>{"@keyframes j9l10t8Golpe{0%{transform:rotate(-7deg) scale(2.1);opacity:0}55%{transform:rotate(-7deg) scale(0.93);opacity:1}100%{transform:rotate(-7deg) scale(1);opacity:1}}"}</style>
      <div data-qa="enunciado" style={J9_L10T8_ENUN}>¿Qué función del Estado hace este trabajo?</div>

      {!verificado ? (
        <div data-qa="contador" style={{
          width: J9_L10T8_R3_W, textAlign: "center", fontFamily: "var(--ed-font-display)",
          fontWeight: 800, fontSize: 11, color: J9_L10T8_AMBAR,
        }}>{"documento " + (activo + 1) + " de " + J9_L10T8_DOCS}</div>
      ) : (
        <div data-qa="contador" style={{
          width: J9_L10T8_R3_W, textAlign: "center", fontFamily: "var(--ed-font-display)",
          fontWeight: 800, fontSize: 11, color: "rgba(255,255,255,0.65)",
        }}>{"los " + (J9_L10T8_DOCS === 2 ? "dos" : J9_L10T8_DOCS) + " documentos, de vuelta del despacho"}</div>
      )}

      {!verificado ? (
        /* UN documento a la vez, grande y legible. */
        <div data-qa="documento" data-doc={doc.id} style={{
          position: "relative", width: J9_L10T8_R3_W, height: J9_L10T8_DOC_H, boxSizing: "border-box",
          borderRadius: 6, background: J9_L10T8_PAPEL, border: "2px solid rgba(0,0,0,0.25)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.45)", padding: "16px 22px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10,
        }}>
          <div style={{
            position: "absolute", top: 10, left: 14, fontSize: 9, fontWeight: 800,
            letterSpacing: 2, color: "rgba(23,49,63,0.5)",
          }}>EXPEDIENTE</div>
          <div style={{
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18,
            color: J9_L10T8_TINTA, lineHeight: 1.3, textAlign: "center",
          }}>{"«" + doc.texto + "»"}</div>
          {sellos[activo] ? (
            <div key={golpe} data-qa="marca" onClick={() => borrar(activo)} title="Borrar el sello"
              style={{
                position: "absolute", right: 20, bottom: 16, padding: "5px 12px",
                border: "3px double #8a5a1e", borderRadius: 5, color: "#8a5a1e",
                fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 12.5,
                letterSpacing: 1, transform: "rotate(-7deg)", cursor: "pointer",
                animation: "j9l10t8Golpe 320ms cubic-bezier(.3,1.5,.6,1)",
                background: "rgba(215,154,43,0.14)", textAlign: "center", maxWidth: 210, lineHeight: 1.05,
              }}>{fun(sellos[activo]).nombre}</div>
          ) : (
            <div data-qa="hueco-sello" style={{
              position: "absolute", right: 20, bottom: 16, width: 150, height: 40,
              border: "2px dashed rgba(23,49,63,0.28)", borderRadius: 5,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 9, fontWeight: 800, color: "rgba(23,49,63,0.45)",
            }}>aquí va el sello</div>
          )}
        </div>
      ) : (
        /* AL REVELAR: los tres vuelven, en la MISMA caja y con el mismo alto. */
        <div data-qa="documento" style={{ width: J9_L10T8_R3_W, height: J9_L10T8_DOC_H, display: "flex", gap: 7 }}>
          {docs.map((d, i) => {
            const bien = sellos[i] === d.id;
            return (
              <div key={d.id} data-qa="doc-revelado" data-doc={d.id} data-bien={bien ? "1" : "0"}
                style={{
                  flex: 1, boxSizing: "border-box", borderRadius: 6, background: J9_L10T8_PAPEL,
                  border: "2.5px solid " + (bien ? "#1f9d57" : "#b32d1e"), padding: "8px 8px",
                  display: "flex", flexDirection: "column", alignItems: "center",
                  justifyContent: "center", gap: 8,
                  boxShadow: "0 3px 9px rgba(0,0,0,0.4)",
                }}>
                <div style={{
                  fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 10,
                  letterSpacing: 1, color: bien ? "#1f9d57" : "#b32d1e",
                }}>{bien ? "✓ TRAMITADO" : "✗ DEVUELTO"}</div>
                <div style={{ fontSize: 11, fontWeight: 700, color: J9_L10T8_TINTA, lineHeight: 1.22, textAlign: "center" }}>
                  {"«" + d.texto + "»"}
                </div>
                <div data-qa="revelado" style={{
                  width: "100%", boxSizing: "border-box", padding: "3px 4px", borderRadius: 4,
                  border: "2px double " + (bien ? "#1f9d57" : "#b32d1e"),
                  color: bien ? "#1f9d57" : "#b32d1e", textAlign: "center",
                  fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 10.5, lineHeight: 1.1,
                  transform: "rotate(-3deg)", maxWidth: 180,
                }}>{sellos[i] ? fun(sellos[i]).nombre : "SIN SELLAR"}</div>
                {!bien ? (
                  <div style={{ fontSize: 10, fontWeight: 800, color: "#1f9d57", textAlign: "center", lineHeight: 1.1 }}>
                    {"iba el de " + d.corto}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      )}

      {/* EL SELLERO. Se queda puesto al revelar (la ronda no encoge), apagado. */}
      <div data-qa="sellero" style={{ width: J9_L10T8_R3_W, display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
        {J9_L10T8_FUNCIONES.map((f, i) => {
          // ⚠ 142 x 3 + 8 x 2 = 442 y caben tres en la fila. Con 146 sumaban
          //   454 sobre 452 y el flex los partia en 2 + 2 + 1.
          const usado = !verificado && sellos[activo] === f.id;
          return (
            <div key={f.id} data-qa="sello" data-sello={f.id}
              onClick={() => estampar(f.id)}
              style={{
                width: i === 4 ? 292 : 142, height: J9_L10T8_SELLO_H, boxSizing: "border-box",
                borderRadius: 7, border: "3px double " + (usado ? J9_L10T8_CELESTE : "rgba(255,255,255,0.45)"),
                background: usado ? "rgba(79,216,255,0.16)" : "rgba(0,0,0,0.4)",
                display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
                padding: "2px 6px", cursor: verificado || sellos[activo] ? "default" : "pointer",
                opacity: verificado ? 0.4 : sellos[activo] && sellos[activo] !== f.id ? 0.45 : 1,
                fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11,
                letterSpacing: 0.6, color: "#fff", lineHeight: 1.05,
              }}>{f.nombre}</div>
          );
        })}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4 + 3 + 2 = 9 crudas; el motor escala y la partida perfecta da 10 ⭐.
// ⚠ La R2 reparte SEIS fichas y vale 3: una estrella por cada dos aciertos.
// ⚠ La R3 reparte DOS documentos y vale 2: una estrella por documento.
const L10T8_ROUNDS = [
  { C: L10T8R1Mesa, max: 4, verify: true, lento: true,
    bubble: ["Arrastra cada tablón", "hasta una pata de", "la mesa."].join(String.fromCharCode(10)) },
  { C: L10T8R2Relevo, max: 3, verify: true, lento: true,
    bubble: ["Empuja arriba lo que", "se queda y abajo lo", "que se va."].join(String.fromCharCode(10)) },
  { C: L10T8R3Sellos, max: 2, verify: true, lento: true,
    bubble: ["Toca el sello que", "va en el documento."].join(String.fromCharCode(10)) },
];

// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 10 · TEMA 2 — "Países desarrollados y en vías de desarrollo"
// D.C.D. CS.4.1.59 · libro pp. 146-148 · cuaderno pp. 113-114 · 14 años
//
// Las tres mecanicas las eligio la autora el 2026-12-16 sobre bocetos ASCII:
// se le enseñaron tres para la R1 y dijo "me gustan todas", asi que las tres
// se quedaron, una por cada bloque del tema y EN EL ORDEN DEL LIBRO.
//   R1 APILAR     la etapa en su piso de la torre        (p. 146)
//   R2 TOCAR DOS  un rasgo y su contrario                (p. 147)
//   R3 LANZAR     el cargamento por el carril a su muelle (p. 148)
//
// ⚠ POR QUE LA R2 NO SE ARRASTRA. En el boceto la moneda tambien se arrastraba
//   a un hueco, o sea EXACTAMENTE la mano de la R1 con otro dibujo. Se le dijo
//   a la autora antes de construir y acepto cambiarle la mano, no el contenido:
//   aqui se toca un rasgo y luego se toca su contrario. Si alguien la "mejora"
//   volviendola a arrastre, el tema se queda con dos rondas que se juegan igual.
//
// ⚠ LAS MANOS DEL TEMA 1 DEL LIBRO 10 NO SE CONOCIAN al escribir esto: lo hacia
//   una sesion paralela el mismo dia. Dentro de un libro no se repite una sola
//   mano. HAY QUE COMPROBARLO: si el Tema 1 gasta apilar, tocar-dos o lanzar,
//   lo que se cambia es una de estas tres.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — p. 146: "La economia britanica divide este proceso en cinco etapas".
//        Los cinco nombres y sus definiciones son TEXTUALES de esa pagina.
//   R2 — p. 147, tabla "Caracteristicas de los paises desarrollados y en vias
//        de desarrollo": ocho filas, cada una con su par enfrentado. Los
//        dieciseis textos son TEXTUALES. La idea de las dos caras es de la
//        propia pagina 147 (Peter Taylor: desarrollo y subdesarrollo "son dos
//        manifestaciones de una misma moneda").
//   R3 — p. 148, teoria del centro-periferia: el centro son paises
//        desarrollados, con mayor capacidad militar e integrados al mercado
//        global (EE. UU., Japon, Alemania); la periferia es menos
//        industrializada, produce materias primas, productos agricolas y mano
//        de obra barata (Asia, Africa y America Latina); la semiperiferia son
//        Brasil o Sudafrica.
//        ⚠ LOS OCHO CARGAMENTOS LOS PONE EL JUEGO, no el libro: son ejemplos
//          corrientes (cafe, cacao, cobre, madera / tractor, robot, coche,
//          aparatos) y NO AFIRMAN NINGUNA CIFRA. Se le avisó a la autora antes
//          de construir. Cada muelle lleva escrito lo que el libro dice de el,
//          asi que la ronda se resuelve LEYENDO la pantalla (regla 18).
//
// ⚠ LA SEMIPERIFERIA SE VE PERO NUNCA ES LA RESPUESTA, a proposito. El libro
//   dice que los semiperifericos "exportan bienes, herramientas y materiales al
//   centro, mientras importan bienes manufacturados de la periferia", y esa
//   frase leida al pie de la letra es confusa (lo normal seria al reves). Antes
//   que jugar una ruta dudosa o corregir al libro, se juega solo
//   periferia <-> centro, que la pagina si describe con claridad. Es el mismo
//   criterio del Vice prefecto del Libro 4: esta en la pantalla porque existe,
//   pero no se le inventa un papel.
//
// ⚠ FUERA A PROPOSITO:
//   - El grafico de consumo de la p. 148 (x1,4 · x1,9 · x2,5 · x4,1). No dice
//     que compara exactamente, asi que no se le pone rotulo: seria inventarlo.
//   - El ejercicio 1 del cuaderno (p. 113): es un test de a/b/c/d/e, el quiz
//     que la autora tiene prohibido.
//   - El ejercicio 3 (respuesta abierta) y las marcas comerciales de la p. 146.
//   - Las personas reales: ninguna imagen lleva cara reconocible.

const J9_L10T2_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};
// ⚠ EL paddingTop NO ES DECORATIVO. El carril del juego arranca en top 60 y el
//   bloque RONDA del HUD (top 52) acaba sobre el 67: hay 7 px de solape
//   estructural que solo se ve cuando una ronda llena el carril, como estas.
//   La autora lo cazo a ojo el 2026-12-16 en la R2. Medido con
//   solape-ronda-l10t2.js: R1 inicial -1.3 px, R3 inicial -3.8 px.
//   Estos 14 px bajan el techo del contenido a y=74, que es donde el estandar
//   pone el bloque RONDA cuando hay pastillas. Si se quitan, vuelve el solape.
const J9_L10T2_CARRIL = {
  width: "100%", height: "100%", display: "flex", flexDirection: "column",
  alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none",
  paddingTop: 14, boxSizing: "border-box",
};

// Hace volar un nodo desde donde lo solto el dedo hasta su sitio definitivo.
// ⚠ La transicion CSS no arranca con React (el nodo acaba de nacer): hay que
//   usar element.animate(), como en el resto del juego.
function j9L10T2Volar(el, desde, escala) {
  if (!el || !desde) return;
  const r = el.getBoundingClientRect();
  const dx = (desde.left - r.left) / (escala || 1);
  const dy = (desde.top - r.top) / (escala || 1);
  if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
  try {
    el.animate(
      [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }],
      { duration: 180, easing: "ease-out" }
    );
  } catch (err) {}
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 · LA GRUA DEL DESPEGUE — apilar la etapa en su piso
// ═════════════════════════════════════════════════════════════════════════════
// Las cinco etapas de la p. 146, con sus definiciones TEXTUALES. El orden del
// arreglo ES el orden bueno: el indice 0 es el piso 1.
const J9_L10T2_ETAPAS = [
  { id: "tradicional", n: "Sociedad tradicional", img: "dev-1.jpg",
    que: "economía de autosuficiencia." },
  { id: "impulso", n: "Impulso inicial", img: "dev-2.jpg",
    que: "incremento del capital financiero humano, aumento de productividad agraria, cambios sociales y políticos." },
  { id: "despegue", n: "Fase de despegue", img: "dev-3.jpg",
    que: "expansión de las fuerzas productivas, mejoras tecnológicas, desplazamiento de la mano de obra rural a la industria." },
  { id: "madurez", n: "Fase de madurez", img: "dev-4.jpg",
    que: "expansión de las mejoras técnicas al conjunto del sistema productivo." },
  { id: "consumo", n: "Sociedad de consumo", img: "dev-5.jpg",
    que: "el sector terciario de la economía se convierte en dominante junto a las industrias de bienes y equipos; la población accede a mayores niveles de consumo." },
];
// Se regalan DOS pisos y se juegan los otros TRES.
// ⚠ SE SORTEA LA PAREJA ENTERA, no dos pisos sueltos. Sorteando cada piso por
//   su cuenta con cap 2 salian solo 5 tableros distintos en 14 recargas
//   (medido con variedad-l10t2.js); con las diez parejas como banco y cap 9
//   salen las diez y no se repite nunca la anterior.
const J9_L10T2_PAREJAS = [[0,1],[0,2],[0,3],[0,4],[1,2],[1,3],[1,4],[2,3],[2,4],[3,4]];

function j9L10T2R1Build() {
  const k = j9PickIdx(J9_L10T2_PAREJAS, 1, "j9L10T2R1")[0];
  j9Commit("j9L10T2R1", [k], 9);
  const dados = {};
  J9_L10T2_PAREJAS[k].forEach((i) => { dados[i] = true; });
  const sueltas = J9_L10T2_ETAPAS.map((e, i) => i).filter((i) => !dados[i]);
  return { dados: dados, bandeja: j9Shuffle(sueltas) };
}

function L10T2R1Torre({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L10T2R1Build);
  // puesto[piso] = indice de etapa que el chico ha puesto ahi (o null)
  const [puesto, setPuesto] = useStateG({});
  const [mano, setMano] = useStateG(null);     // respaldo a toques
  const [llevando, setLlevando] = useStateG(null);
  const [dedo, setDedo] = useStateG({ x: 0, y: 0 });
  const [sobre, setSobre] = useStateG(null);   // piso bajo el dedo (celeste)
  const [verificado, setVerificado] = useStateG(false);
  const cajaRef = useRefG(null);
  const arrRef = useRefG(null);
  const voloRef = useRefG(null);

  function escala() {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / 452 : 1;
  }
  // Las fichas que siguen en la bandeja
  const enBandeja = datos.bandeja.filter((i) => {
    for (const p in puesto) if (puesto[p] === i) return false;
    return true;
  });
  const colocadas = Object.keys(puesto).filter((p) => puesto[p] !== null && puesto[p] !== undefined).length;

  useEffectG(() => {
    listo(verificado || colocadas === datos.bandeja.length ? null : "coloca las " + datos.bandeja.length + " etapas");
  }, [colocadas, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && colocadas > 0, fn: () => { setPuesto({}); setMano(null); } });
  }, [colocadas, verificado]);

  // ⚠ LA ESCENA GRANDE NO ES UN VEREDICTO. Enseña la etapa de la ficha colocada
  //   mas arriba, acierte o no: es lo que esa ficha DICE, no si esta bien. Si
  //   enseñara la etapa alcanzada "si vas bien", cantaria la respuesta antes de
  //   ¡VERIFICAR!, que esta prohibido.
  let escena = 0;
  for (let p = 0; p < 5; p++) {
    // ⚠ === undefined, nunca !x: la etapa 0 existe y un `!0` la daria por vacia.
    const i = datos.dados[p] ? p : (puesto[p] === undefined || puesto[p] === null ? null : puesto[p]);
    if (i !== null) escena = i;
  }

  function pisoBajoElDedo(e) {
    const nodos = cajaRef.current ? cajaRef.current.querySelectorAll("[data-piso]") : [];
    for (let k = 0; k < nodos.length; k++) {
      const r = nodos[k].getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        return parseInt(nodos[k].getAttribute("data-piso"), 10);
      }
    }
    return null;
  }
  function colocar(etapaIdx, piso) {
    if (datos.dados[piso]) return;
    setPuesto((p) => {
      const n = {};
      // una etapa solo puede estar en un sitio
      for (const k in p) if (p[k] !== etapaIdx) n[k] = p[k];
      n[piso] = etapaIdx;
      return n;
    });
    setMano(null);
  }
  function bajar(e, etapaIdx) {
    if (verificado) return;
    if (e.preventDefault) e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    arrRef.current = { i: etapaIdx, x0: e.clientX, y0: e.clientY, movido: false,
      rect: e.currentTarget.getBoundingClientRect() };
    setLlevando(etapaIdx); setDedo({ x: 0, y: 0 });
  }
  function mover(e) {
    const a = arrRef.current;
    if (!a || verificado) return;
    if (Math.abs(e.clientX - a.x0) > 5 || Math.abs(e.clientY - a.y0) > 5) a.movido = true;
    const k = escala() || 1;
    setDedo({ x: (e.clientX - a.x0) / k, y: (e.clientY - a.y0) / k });
    setSobre(a.movido ? pisoBajoElDedo(e) : null);
  }
  function soltar(e) {
    const a = arrRef.current;
    if (!a || verificado) { arrRef.current = null; setLlevando(null); setSobre(null); return; }
    const piso = pisoBajoElDedo(e);
    arrRef.current = null; setLlevando(null); setSobre(null); setDedo({ x: 0, y: 0 });
    if (!a.movido) {
      // Respaldo a toques: la ficha queda en la mano y el siguiente toque en un
      // piso la mete. Tocarla otra vez la suelta.
      setMano((m) => (m === a.i ? null : a.i));
      return;
    }
    if (piso === null || datos.dados[piso]) return;
    voloRef.current = { i: a.i, piso: piso, rect: a.rect };
    colocar(a.i, piso);
  }
  React.useLayoutEffect(() => {
    const v = voloRef.current;
    if (!v) return;
    voloRef.current = null;
    const el = cajaRef.current && cajaRef.current.querySelector('[data-ficha-en="' + v.piso + '"]');
    j9L10T2Volar(el, v.rect, escala());
  }, [puesto]);

  function tocarPiso(piso) {
    if (verificado || datos.dados[piso]) return;
    if (mano !== null) { colocar(mano, piso); return; }
    // Quitar lo colocado: regla 19, todo lo que se pone se puede sacar.
    if (puesto[piso] !== null && puesto[piso] !== undefined) {
      setPuesto((p) => { const n = {}; for (const k in p) if (String(k) !== String(piso)) n[k] = p[k]; return n; });
    }
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    let aciertos = 0;
    const detalle = [];
    for (let p = 0; p < 5; p++) {
      if (datos.dados[p]) continue;
      const i = puesto[p];
      const bien = i === p;
      if (bien) aciertos++;
      detalle.push((p + 1) + ": " + (i === null || i === undefined ? "vacío" : J9_L10T2_ETAPAS[i].n) + (bien ? " ✓" : " ✗"));
    }
    setTimeout(() => {
      onSolve(aciertos === datos.bandeja.length, {
        // ⚠ LOS NOMBRES LOS MANDA EL REPORTE, no yo. La tabla de resultados
        //   lee emoji/a/userAnswer/correctAnswer; con pregunta/respuesta/correcta
        //   las tres columnas salian EN BLANCO (lo vio la autora el 2026-12-17).
        emoji: "🏗️", a: "¿En qué orden se sube por el camino del desarrollo?",
        userAnswer: detalle.join(" · "),
        correctAnswer: J9_L10T2_ETAPAS.map((e, i) => (i + 1) + ": " + e.n).join(" · "),
      }, aciertos);
    }, 40);
  }
  useEffectG(() => { verifyRef.current = verificar; });

  // ⚠ Cuando la bandeja se vacia (y al verificar, que desaparece), LOS PISOS
  //   CRECEN lo que ella suelta: si no, la ronda se queda en 353 de 462 y un
  //   tablero medio vacio ya lo ha rechazado la autora otras veces.
  // ⚠ 40, no 42: con 42 el estado inicial dejaba 5.8 px bajo RONDA y se veia
  //   pegado. Cinco pisos, asi que cada px cuenta por cinco.
  const PISO_H = (enBandeja.length && !verificado) ? 40 : 66;
  return (
    <div style={J9_L10T2_CARRIL} ref={cajaRef}
      onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <div data-qa="enunciado" style={J9_L10T2_ENUN}>¿En qué orden se sube por el camino del desarrollo?</div>

      {/* LA TORRE, SOBRE LA CIUDAD — el piso 5 arriba, el 1 abajo.
          ⚠ La ciudad va de FONDO CSS, no en un <img> aparte: como panel propio
            sumaba 102 px y la ronda se salia del carril por arriba (le tapaba
            el bloque RONDA). De fondo no ocupa alto ninguno. Es la misma
            leccion del mapa del juego-14.
          ⚠ Y NO ES UN VEREDICTO: enseña la etapa de la ficha puesta mas arriba,
            acierte o no, que es lo que esa ficha DICE. */}
      <div data-qa="escena" data-etapa={J9_L10T2_ETAPAS[escena].id} style={{
        width: 452, boxSizing: "border-box", padding: 7, borderRadius: 12,
        display: "flex", flexDirection: "column", gap: 3,
        border: "2px solid rgba(196,210,255,0.5)",
        backgroundImage: "linear-gradient(rgba(6,12,30,0.74), rgba(6,12,30,0.74)), url(assets/" + J9_L10T2_ETAPAS[escena].img + ")",
        backgroundSize: "cover", backgroundPosition: "center",
      }}>
        <div style={{
          fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5,
          color: "#fce9a8", textAlign: "center", letterSpacing: "0.03em",
          textShadow: "0 1px 4px rgba(0,0,0,0.9)",
        }}>{J9_L10T2_ETAPAS[escena].n}</div>
        {[4, 3, 2, 1, 0].map((p) => {
          const regalado = !!datos.dados[p];
          const i = regalado ? p : puesto[p];
          const lleno = i !== null && i !== undefined;
          const bien = verificado && !regalado && i === p;
          const mal = verificado && !regalado && lleno && i !== p;
          const vacio = verificado && !regalado && !lleno;
          const destino = sobre === p && !regalado;
          return (
            <div key={p} data-piso={regalado ? null : p} data-qa="piso" data-n={p + 1}
              onPointerDown={(e) => { if (e.preventDefault) e.preventDefault(); }}
              onClick={() => tocarPiso(p)}
              style={{
                height: PISO_H, boxSizing: "border-box", borderRadius: 9,
                display: "flex", alignItems: "center", gap: 8, padding: "0 9px",
                cursor: regalado || verificado ? "default" : "pointer",
                border: destino ? "2.5px solid #4fd8ff"
                  : bien ? "2px solid #2ecc8f"
                    : mal ? "2px solid #ff6b6b"
                      : vacio ? "2px solid #f2c260"
                        : regalado ? "2px solid rgba(196,210,255,0.45)"
                          : lleno ? "2px solid #f2c260"
                            : "2px dashed rgba(196,210,255,0.55)",
                background: destino ? "rgba(79,216,255,0.28)"
                  : bien ? "rgba(46,204,143,0.26)"
                    : mal ? "rgba(255,107,107,0.24)"
                      : regalado ? "rgba(96,116,178,0.5)"
                        : lleno ? "rgba(242,194,96,0.22)"
                          : "rgba(10,18,40,0.45)",
              }}>
              <div style={{
                width: 17, flex: "0 0 auto", textAlign: "center",
                fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 12,
                color: regalado ? "rgba(255,255,255,0.65)" : "#fce9a8",
              }}>{p + 1}</div>
              {lleno ? (
                <div data-ficha-en={regalado ? null : p} data-qa="enpiso" data-id={J9_L10T2_ETAPAS[i].id}
                  style={{ flex: "1 1 auto", minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center", gap: 1 }}>
                  <span style={{
                    fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11,
                    color: "#fff", whiteSpace: "nowrap",
                  }}>{J9_L10T2_ETAPAS[i].n}</span>
                  <span style={{ fontSize: 8.2, lineHeight: 1.15, color: "rgba(255,255,255,0.8)", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{J9_L10T2_ETAPAS[i].que}</span>
                </div>
              ) : (
                <div style={{
                  flex: "1 1 auto", fontSize: 10, fontStyle: "italic",
                  color: verificado ? "#f7d87a" : "rgba(196,210,255,0.6)",
                }}>{verificado ? "aquí iba " + J9_L10T2_ETAPAS[p].n : "—"}</div>
              )}
              {/* Al revelar, el piso equivocado dice cual iba. El acertado solo
                  lleva su ✓: solo habla lo que necesita explicacion. */}
              {bien ? <span data-qa="bien" style={{ position: "relative", fontSize: 13, color: "#2ecc8f", fontWeight: 900 }}>✓</span> : null}
              {mal ? (
                <span data-qa="revelado" style={{
                  position: "relative", flex: "0 0 auto", padding: "1px 7px", borderRadius: 7,
                  border: "1.5px solid #2ecc8f", background: "rgba(46,204,143,0.3)",
                  fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 9.5,
                  color: "#fff", whiteSpace: "nowrap",
                }}>{"aquí va " + J9_L10T2_ETAPAS[p].n}</span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* LA BANDEJA — se encoge cuando se vacia, pero no se calla (avisa) */}
      {verificado ? null : enBandeja.length ? (
        <div data-qa="bandeja" style={{
          width: 452, boxSizing: "border-box", borderRadius: 10, padding: "5px 6px",
          border: "2px dashed rgba(242,194,96,0.55)", background: "rgba(0,0,0,0.25)",
          display: "flex", flexDirection: "column", gap: 4,
        }}>
          {enBandeja.map((i) => {
            const voy = llevando === i;
            const enMano = mano === i;
            return (
              <div key={i} data-qa="ficha" data-id={J9_L10T2_ETAPAS[i].id}
                onPointerDown={(e) => bajar(e, i)}
                style={{
                  height: 42, boxSizing: "border-box", borderRadius: 8, padding: "3px 8px",
                  display: "flex", flexDirection: "column", justifyContent: "center", gap: 1, cursor: "grab",
                  border: voy ? "2.5px solid #4fd8ff" : enMano ? "2.5px solid #f2c260" : "2px solid rgba(196,210,255,0.6)",
                  background: voy ? "rgba(79,216,255,0.3)" : enMano ? "rgba(242,194,96,0.35)" : "rgba(96,116,178,0.72)",
                  transform: voy ? "translate(" + dedo.x + "px," + dedo.y + "px)" : "none",
                  transition: "none",
                  boxShadow: voy ? "0 6px 18px rgba(0,0,0,0.45)" : "none",
                  zIndex: voy ? 5 : 1, position: "relative",
                }}>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11, color: "#fff", whiteSpace: "nowrap" }}>{J9_L10T2_ETAPAS[i].n}</span>
                <span style={{ fontSize: 8.2, lineHeight: 1.15, color: "rgba(255,255,255,0.8)", display: "-webkit-box", WebkitLineClamp: 3, WebkitBoxOrient: "vertical", overflow: "hidden" }}>{J9_L10T2_ETAPAS[i].que}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <div data-qa="aviso" style={{
          padding: "3px 14px", borderRadius: 999,
          border: "1.5px solid rgba(247,216,122,0.65)", background: "rgba(215,154,43,0.22)",
          fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#f7d87a",
        }}>Ya puedes verificar</div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 · LAS DOS CARAS DE LA MONEDA — tocar un rasgo y tocar su contrario
// ═════════════════════════════════════════════════════════════════════════════
// Los ocho pares de la tabla de la p. 147, TEXTUALES. `a` es la columna de
// "Desarrollados" y `b` la de "Vías de desarrollo".
//
// ⚠ NO ES CLASIFICAR EN DOS GRUPOS, que es lo que la autora rechaza en bloque.
//   La pregunta no es "¿de qué columna es esto?" sino "¿cuál es su contrario?":
//   "Buena infraestructura" solo casa con "Infraestructura limitada y
//   deficiente", aunque haya otros tres rasgos de la misma columna en pantalla.
//
// ⚠ LA CARA QUE SE VE SE SORTEA. Si la de arriba fuese siempre la de
//   "Desarrollados", a la segunda partida se resuelve sin leer: bastaría con
//   buscar lo negativo.
const J9_L10T2_PARES = [
  { id: "ingreso", a: "Ingreso per cápita elevado.", b: "Ingreso per cápita bajo." },
  { id: "educacion", a: "Alto nivel educativo.", b: "Deficiencias en el sistema educativo." },
  { id: "salud", a: "Sistema de salud eficiente y adecuado.", b: "Deficiencias en el sistema de salud." },
  { id: "politica", a: "Estabilidad política.", b: "Inestabilidad política, convulsión social." },
  { id: "infra", a: "Buena infraestructura.", b: "Infraestructura limitada y deficiente." },
  { id: "pobreza", a: "Índices bajos de pobreza.", b: "Altos niveles de desigualdad y pobreza." },
  { id: "vida", a: "Buen nivel de vida de su población.", b: "Baja calidad de vida de la mayoría de la población." },
  { id: "economia", a: "Diversificación en la economía.", b: "Dependencia económica." },
];
// ⚠ COLOR E ICONO POR TEMA, Y SOLO EN LA CARA QUE SE VE. La autora pidio color
//   el 2026-12-16 ("esa ronda esta muy apagada"). El color va por TEMA (dinero,
//   escuela, salud...), nunca por lado de la moneda.
//   ⚠ Y LA BANDEJA SE QUEDA NEUTRA A PROPOSITO: si las sueltas llevaran el
//     mismo color que su moneda, la ronda se resolveria juntando colores sin
//     leer una sola palabra, que es justo lo que esta ronda pide hacer.
//   Los dos lados de un par comparten tema, asi que el color tampoco dice cual
//   de las dos caras es la "buena": solo de que habla la fila.
const J9_L10T2_TEMA = {
  ingreso:   { ico: "💰", c: "#f2c260" },
  educacion: { ico: "📚", c: "#7fd4ff" },
  salud:     { ico: "🏥", c: "#5fe0b0" },
  politica:  { ico: "🏛", c: "#c9a6ff" },
  infra:     { ico: "🛣", c: "#ffa98b" },
  pobreza:   { ico: "📉", c: "#ff9bb8" },
  vida:      { ico: "🏡", c: "#9fe06a" },
  economia:  { ico: "🏭", c: "#8fb0ff" },
};

const J9_L10T2_JUEGAN = 3;

function j9L10T2R2Build() {
  // 3 pares que se juegan. Cap 4: deja 4 candidatos para 3 huecos (nunca
  // exactamente los 3 que se reparten, que volveria el trio fijo).
  const idx = j9PickIdx(J9_L10T2_PARES, J9_L10T2_JUEGAN, "j9L10T2R2");
  j9Commit("j9L10T2R2", idx, 4);
  const usados = {};
  idx.forEach((i) => { usados[i] = true; });
  // Cada moneda enseña una de sus dos caras, sorteada.
  const monedas = idx.map((i) => {
    const alDerecho = Math.random() < 0.5;
    return { par: i, cara: alDerecho ? "a" : "b", reverso: alDerecho ? "b" : "a" };
  });
  // Señuelos: una cara cualquiera de tres pares que NO se juegan.
  const resto = J9_L10T2_PARES.map((p, i) => i).filter((i) => !usados[i]);
  const senuelos = j9Shuffle(resto).slice(0, 3).map((i) => ({
    par: i, lado: Math.random() < 0.5 ? "a" : "b",
  }));
  const sueltas = j9Shuffle(
    monedas.map((m) => ({ par: m.par, lado: m.reverso, bueno: true }))
      .concat(senuelos.map((s) => ({ par: s.par, lado: s.lado, bueno: false })))
  );
  return { monedas: monedas, sueltas: sueltas };
}
function j9L10T2Texto(c) { return J9_L10T2_PARES[c.par][c.lado]; }
function j9L10T2Clave(c) { return c.par + "-" + c.lado; }

function L10T2R2Moneda({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L10T2R2Build);
  // puesto[k] = clave de la suelta que el chico ha puesto en la moneda k
  const [puesto, setPuesto] = useStateG({});
  const [mano, setMano] = useStateG(null); // {tipo:"suelta"|"moneda", v}
  const [verificado, setVerificado] = useStateG(false);

  const puestas = Object.keys(puesto).length;
  useEffectG(() => {
    listo(verificado || puestas === datos.monedas.length ? null : "aún faltan reversos por poner");
  }, [puestas, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puestas > 0, fn: () => { setPuesto({}); setMano(null); } });
  }, [puestas, verificado]);

  function libre(clave) {
    for (const k in puesto) if (puesto[k] === clave) return false;
    return true;
  }
  function enlazar(k, clave) {
    setPuesto((p) => {
      const n = {};
      for (const j in p) if (p[j] !== clave) n[j] = p[j];
      n[k] = clave;
      return n;
    });
    setMano(null);
  }
  function tocarSuelta(clave) {
    if (verificado) return;
    if (mano && mano.tipo === "moneda") { enlazar(mano.v, clave); return; }
    setMano((m) => (m && m.tipo === "suelta" && m.v === clave ? null : { tipo: "suelta", v: clave }));
  }
  function tocarMoneda(k) {
    if (verificado) return;
    // Lo colocado se quita tocandolo: regla 19.
    if (puesto[k] !== undefined && (!mano || mano.tipo !== "suelta")) {
      setPuesto((p) => { const n = {}; for (const j in p) if (String(j) !== String(k)) n[j] = p[j]; return n; });
      return;
    }
    if (mano && mano.tipo === "suelta") { enlazar(k, mano.v); return; }
    setMano((m) => (m && m.tipo === "moneda" && m.v === k ? null : { tipo: "moneda", v: k }));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    let aciertos = 0;
    const detalle = [];
    datos.monedas.forEach((m, k) => {
      const clave = puesto[k];
      const buena = j9L10T2Clave({ par: m.par, lado: m.reverso });
      if (clave === buena) aciertos++;
      detalle.push(J9_L10T2_PARES[m.par][m.cara] + " → " + (clave === undefined ? "vacío" : J9_L10T2_PARES[clave.split("-")[0]][clave.split("-")[1]]));
    });
    setTimeout(() => {
      onSolve(aciertos === datos.monedas.length, {
        emoji: "⇄", a: "¿Cuál es el contrario de cada rasgo?",
        userAnswer: detalle.join(" · "),
        correctAnswer: datos.monedas.map((m) => J9_L10T2_PARES[m.par][m.cara] + " → " + J9_L10T2_PARES[m.par][m.reverso]).join(" · "),
      }, aciertos);
    }, 40);
  }
  useEffectG(() => { verifyRef.current = verificar; });

  const sueltasLibres = datos.sueltas.filter((c) => libre(j9L10T2Clave(c)));
  // ⚠ Al verificar desaparece la bandeja: las monedas CRECEN lo que suelta, para
  //   que la ronda mida lo mismo antes y despues (regla "la ronda no encoge").
  // ⚠ 77, no 84: son TRES monedas, asi que cada pixel cuenta por tres. Con 84
  //   la ronda sumaba 456 px para 448 de carril y el enunciado se montaba sobre
  //   el bloque RONDA — es lo que la autora fotografio el 2026-12-16. Medido
  //   con solape-ronda-l10t2.js, que es la sonda que mira el HUD de verdad.
  const ALTO = verificado ? 118 : 77;

  return (
    <div style={J9_L10T2_CARRIL}>
      <div data-qa="enunciado" style={J9_L10T2_ENUN}>¿Cuál es el contrario de cada rasgo?</div>

      <div style={{ width: 452, display: "flex", flexDirection: "column", gap: 6 }}>
        {datos.monedas.map((m, k) => {
          const clave = puesto[k];
          const buena = j9L10T2Clave({ par: m.par, lado: m.reverso });
          const bien = verificado && clave === buena;
          const mal = verificado && clave !== undefined && clave !== buena;
          const vacio = verificado && clave === undefined;
          const elegida = mano && mano.tipo === "moneda" && mano.v === k;
          const T = J9_L10T2_TEMA[J9_L10T2_PARES[m.par].id] || { ico: "•", c: "#9fb4e8" };
          return (
            <div key={k} data-qa="moneda" data-par={J9_L10T2_PARES[m.par].id}
              onClick={() => tocarMoneda(k)}
              style={{
                height: ALTO, boxSizing: "border-box", borderRadius: 12,
                display: "flex", alignItems: "stretch", overflow: "hidden",
                cursor: verificado ? "default" : "pointer",
                border: elegida ? "2.5px solid #f2c260"
                  : bien ? "2px solid #2ecc8f"
                    : mal ? "2px solid #ff6b6b"
                      : vacio ? "2px solid #f2c260"
                        : "2px solid " + T.c,
                background: "rgba(10,18,40,0.45)",
                boxShadow: verificado ? "none" : "0 3px 12px rgba(0,0,0,0.35), inset 0 0 0 1px rgba(255,255,255,0.06)",
              }}>
              {/* LA CARA QUE SE VE */}
              <div style={{
                flex: "1 1 0", minWidth: 0, padding: "5px 9px 5px 6px", display: "flex",
                alignItems: "center", justifyContent: "flex-start", gap: 7, textAlign: "left",
                borderLeft: "5px solid " + T.c,
                background: "linear-gradient(100deg, " + T.c + "30, rgba(96,116,178,0.5) 70%)",
                fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5,
                lineHeight: 1.2, color: "#fff",
              }}>
                <span style={{ fontSize: 21, flex: "0 0 auto", filter: "drop-shadow(0 1px 3px rgba(0,0,0,0.6))" }}>{T.ico}</span>
                <span style={{ minWidth: 0 }}>{J9_L10T2_PARES[m.par][m.cara]}</span>
              </div>
              {/* EL CANTO */}
              <div style={{
                flex: "0 0 auto", width: 28, display: "flex", alignItems: "center",
                justifyContent: "center", background: "rgba(0,0,0,0.34)",
                fontSize: 16, fontWeight: 900, color: T.c,
                textShadow: "0 0 10px " + T.c + "80",
              }}>⇄</div>
              {/* EL REVERSO */}
              <div style={{
                flex: "1 1 0", minWidth: 0, padding: "5px 9px", display: "flex",
                flexDirection: "column", alignItems: "center", justifyContent: "center",
                gap: 3, textAlign: "center",
                background: bien ? "rgba(46,204,143,0.26)"
                  : mal ? "rgba(255,107,107,0.24)"
                    : clave !== undefined ? "rgba(242,194,96,0.22)"
                      : "repeating-linear-gradient(135deg, rgba(255,255,255,0.05) 0 7px, rgba(255,255,255,0.015) 7px 14px), rgba(16,30,62,0.75)",
              }}>
                <div style={{
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5,
                  lineHeight: 1.2,
                  color: clave === undefined ? "rgba(196,210,255,0.6)" : "#fff",
                  fontStyle: clave === undefined ? "italic" : "normal",
                }}>{clave === undefined ? "toca aquí su contrario" : J9_L10T2_PARES[clave.split("-")[0]][clave.split("-")[1]]}</div>
                {/* Solo habla lo que necesita explicacion: el acertado lleva su ✓
                    y nada mas; el que falta va en AMBAR, que olvidarse no es
                    equivocarse. */}
                {bien ? <span data-qa="bien" style={{ fontSize: 12, color: "#2ecc8f", fontWeight: 900 }}>✓</span> : null}
                {mal || vacio ? (
                  <span data-qa="revelado" style={{
                    padding: "1px 7px", borderRadius: 7,
                    border: vacio ? "1.5px solid #f2c260" : "1.5px solid #2ecc8f",
                    background: vacio ? "rgba(242,194,96,0.28)" : "rgba(46,204,143,0.3)",
                    fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 9.5,
                    lineHeight: 1.15, color: "#fff",
                  }}>{(vacio ? "te faltó: " : "va: ") + J9_L10T2_PARES[m.par][m.reverso]}</span>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {verificado ? null : sueltasLibres.length ? (
        <div data-qa="bandeja" style={{
          width: 452, boxSizing: "border-box", borderRadius: 10, padding: "5px 6px",
          border: "2px dashed rgba(242,194,96,0.55)", background: "rgba(0,0,0,0.25)",
          display: "grid", gridTemplateColumns: "1fr 1fr", gap: 5,
        }}>
          {sueltasLibres.map((c) => {
            const clave = j9L10T2Clave(c);
            const enMano = mano && mano.tipo === "suelta" && mano.v === clave;
            return (
              <div key={clave} data-qa="suelta" data-clave={clave}
                onClick={(e) => { e.stopPropagation(); tocarSuelta(clave); }}
                style={{
                  minHeight: 40, boxSizing: "border-box", borderRadius: 8, padding: "4px 7px",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  textAlign: "center", cursor: "pointer",
                  border: enMano ? "2.5px solid #f2c260" : "2px solid rgba(196,210,255,0.6)",
                  background: enMano ? "rgba(242,194,96,0.35)" : "rgba(96,116,178,0.72)",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5,
                  lineHeight: 1.15, color: "#fff",
                }}>{j9L10T2Texto(c)}</div>
            );
          })}
        </div>
      ) : (
        <div data-qa="aviso" style={{
          padding: "3px 14px", borderRadius: 999,
          border: "1.5px solid rgba(247,216,122,0.65)", background: "rgba(215,154,43,0.22)",
          fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#f7d87a",
        }}>Ya puedes verificar</div>
      )}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 · LA RUTA DEL CARGAMENTO — lanzar la caja por el carril a su muelle
// ═════════════════════════════════════════════════════════════════════════════
// La teoria del centro-periferia de la p. 148. Lo que va escrito en cada muelle
// es lo que dice esa pagina; los ocho cargamentos los pone el juego.
//
// ⚠ NO SE PREGUNTA "¿de que grupo es esto?" sino "¿a que muelle LLEGA?". Para
//   saberlo hay que mirar si la caja es materia prima (sale de la periferia y
//   llega al centro) o un bien ya fabricado (al reves). Las dos cosas estan
//   escritas en la propia caja y en los muelles: se resuelve leyendo (regla 18).
const J9_L10T2_MUELLES = [
  { id: "periferia", n: "PERIFERIA", paises: "Asia, África y América Latina",
    que: "Menos industrializados. Producen materias primas, productos agrícolas y mano de obra barata." },
  { id: "semi", n: "SEMIPERIFERIA", paises: "Brasil, Sudáfrica", juega: false,
    que: "Aquí no atraca ningún cargamento." },
  { id: "centro", n: "CENTRO", paises: "EE. UU., Japón, Alemania",
    que: "Países desarrollados, con mayor capacidad militar e integrados al mercado global." },
];
// `hacia` es el muelle que RECIBE la caja.
const J9_L10T2_CARGA = [
  { id: "cafe", n: "Café en grano", img: "carg-cafe.jpg", emoji: "☕",
    que: "granos sin procesar, recién cosechados", hacia: "centro" },
  { id: "cacao", n: "Cacao", img: "carg-cacao.jpg", emoji: "🫘",
    que: "mazorcas y granos sin procesar", hacia: "centro" },
  { id: "cobre", n: "Mineral de cobre", img: "carg-cobre.jpg", emoji: "🪨",
    que: "roca recién sacada de la mina", hacia: "centro" },
  { id: "madera", n: "Madera", img: "carg-madera.jpg", emoji: "🪵",
    que: "troncos recién cortados", hacia: "centro" },
  { id: "tractor", n: "Tractor", img: "carg-tractor.jpg", emoji: "🚜",
    que: "máquina agrícola fabricada en serie", hacia: "periferia" },
  { id: "maquina", n: "Brazo robot", img: "carg-maquina.jpg", emoji: "🦾",
    que: "maquinaria terminada para una fábrica", hacia: "periferia" },
  { id: "auto", n: "Automóvil", img: "carg-auto.jpg", emoji: "🚗",
    que: "coche salido de la cadena de montaje", hacia: "periferia" },
  { id: "electro", n: "Aparatos", img: "carg-electro.jpg", emoji: "💻",
    que: "electrónica ya fabricada y montada", hacia: "periferia" },
];

function j9L10T2R3Build() {
  // Cap 4: deja 4 candidatos para 3 cajas.
  let idx = j9PickIdx(J9_L10T2_CARGA, 3, "j9L10T2R3");
  // ⚠ LAS TRES NUNCA VAN AL MISMO SITIO. Con las tres del mismo sentido la
  //   ronda se resuelve sin leer ninguna: se sueltan todas en el mismo muelle.
  const dest = idx.map((i) => J9_L10T2_CARGA[i].hacia);
  if (dest[0] === dest[1] && dest[1] === dest[2]) {
    const otros = J9_L10T2_CARGA.map((c, i) => i).filter((i) => J9_L10T2_CARGA[i].hacia !== dest[0]);
    idx = idx.slice(0, 2).concat(j9Shuffle(otros).slice(0, 1));
  }
  j9Commit("j9L10T2R3", idx, 4);
  return { cajas: j9Shuffle(idx) };
}

function L10T2R3Ruta({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L10T2R3Build);
  const [puesto, setPuesto] = useStateG({});   // idx de caja -> id de muelle
  const [x, setX] = useStateG(226);            // el carro, en px logicos (0..452)
  const [agarrada, setAgarrada] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const cajaRef = useRefG(null);
  const railRef = useRefG(null);
  const arrRef = useRefG(null);
  const voloRef = useRefG(null);

  function escala() {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    return r && r.width ? r.width / 452 : 1;
  }
  // Las que aun no se han soltado, en orden. La primera es la que cuelga.
  const enCola = datos.cajas.filter((i) => puesto[i] === undefined);
  const colgada = enCola.length ? enCola[0] : null;

  useEffectG(() => {
    listo(verificado || enCola.length === 0 ? null : "aún quedan cargamentos por enviar");
  }, [enCola.length, verificado]);
  useEffectG(() => {
    onClear({
      puede: !verificado && enCola.length < datos.cajas.length,
      fn: () => { setPuesto({}); setX(226); },
    });
  }, [enCola.length, verificado]);

  // Sobre que muelle esta el gancho (por su x logica, no por el dedo).
  function muelleBajoElGancho(px) {
    const base = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!base) return null;
    const esc = escala() || 1;
    const absX = base.left + px * esc;
    const nodos = cajaRef.current.querySelectorAll("[data-muelle]");
    for (let k = 0; k < nodos.length; k++) {
      const r = nodos[k].getBoundingClientRect();
      if (absX >= r.left && absX <= r.right) return nodos[k].getAttribute("data-muelle");
    }
    return null;
  }
  function soltarEn(muelle) {
    if (colgada === null || !muelle || muelle === "semi") return;
    const g = cajaRef.current && cajaRef.current.querySelector('[data-qa="colgada"]');
    voloRef.current = { i: colgada, rect: g ? g.getBoundingClientRect() : null };
    setPuesto((p) => { const n = {}; for (const k in p) n[k] = p[k]; n[colgada] = muelle; return n; });
  }
  // ⚠ El cargamento CAE desde donde estaba el gancho: la caja no se teletransporta
  //   al muelle. Con element.animate, que la transicion CSS no arranca sola.
  React.useLayoutEffect(() => {
    const v = voloRef.current;
    if (!v) return;
    voloRef.current = null;
    const el = cajaRef.current && cajaRef.current.querySelector('[data-atracada="' + v.i + '"]');
    j9L10T2Volar(el, v.rect, escala());
  }, [puesto]);

  function bajar(e) {
    if (verificado || colgada === null) return;
    if (e.preventDefault) e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
    arrRef.current = { x0: e.clientX, inicio: x };
    setAgarrada(true);
  }
  function mover(e) {
    const a = arrRef.current;
    if (!a || verificado) return;
    const esc = escala() || 1;
    const nx = a.inicio + (e.clientX - a.x0) / esc;
    setX(Math.max(28, Math.min(424, nx)));
  }
  function soltar() {
    if (!arrRef.current) return;
    arrRef.current = null;
    setAgarrada(false);
    soltarEn(muelleBajoElGancho(x));
  }
  // Respaldo: tocar un muelle lleva la grua hasta el y suelta alli.
  function tocarMuelle(id) {
    if (verificado || id === "semi" || colgada === null) return;
    const base = cajaRef.current && cajaRef.current.getBoundingClientRect();
    const n = cajaRef.current && cajaRef.current.querySelector('[data-muelle="' + id + '"]');
    if (base && n) {
      const r = n.getBoundingClientRect();
      setX(((r.left + r.width / 2) - base.left) / (escala() || 1));
    }
    soltarEn(id);
  }
  // ⚠ SI ALGO CUELGA, EL TOQUE ES PARA ENVIARLO. Desde que las cajas atracadas
  //   llevan la foto grande (2026-12-16) ocupan casi todo el muelle, asi que el
  //   dedo que iba al muelle cae encima de una caja ya puesta — y sacaba esa en
  //   vez de soltar la que colgaba. Quitar solo tiene sentido con la grua vacia.
  function tocarAtracada(i, e) {
    if (verificado) return;
    if (colgada !== null) return;   // deja pasar el toque al muelle
    if (e) e.stopPropagation();
    setPuesto((p) => { const n = {}; for (const k in p) if (String(k) !== String(i)) n[k] = p[k]; return n; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    let aciertos = 0;
    const detalle = [];
    datos.cajas.forEach((i) => {
      const c = J9_L10T2_CARGA[i];
      if (puesto[i] === c.hacia) aciertos++;
      detalle.push(c.n + " → " + (puesto[i] === undefined ? "sin enviar" : puesto[i]));
    });
    setTimeout(() => {
      onSolve(aciertos === datos.cajas.length, {
        emoji: "🚢", a: "¿A qué muelle llega cada cargamento?",
        userAnswer: detalle.join(" · "),
        correctAnswer: datos.cajas.map((i) => J9_L10T2_CARGA[i].n + " → " + J9_L10T2_CARGA[i].hacia).join(" · "),
      }, aciertos);
    }, 40);
  }
  useEffectG(() => { verifyRef.current = verificar; });

  // ⚠ Cuando ya no cuelga nada, los muelles CRECEN lo que suelta la grua: si no,
  //   la ronda se queda medio vacia al final.
  // ⚠ ALTO DEL MUELLE. La autora lo caza a ojo: con 288 el muelle era un
  //   hueco vacio casi toda la ronda y las fotos se veian diminutas dentro.
  //   Ahora las cajas atracadas miden 52-86 y la foto 44, asi que el muelle se
  //   ajusta a lo que de verdad cabe dentro: como mucho tres cajas mas su
  //   cabecera de tres lineas.
  //   ⚠ El de "verificado" sigue siendo el mas alto a proposito: al verificar
  //     desaparecen la grua y la cola, y si el muelle no creciera la ronda
  //     ENCOGERIA (regla: al revelar la ronda no encoge).
    // Con la grua cargada el rail se lleva 114, asi que al muelle le quedan 216;
  // caben sus tres lineas de cabecera y hasta tres cajas de 52.
  const ALTO_M = verificado ? 372 : (colgada === null ? 290 : 216);
  const sobre = agarrada ? muelleBajoElGancho(x) : null;

  function cajasDe(muelleId) {
    return datos.cajas.filter((i) => {
      if (verificado && puesto[i] === undefined) return J9_L10T2_CARGA[i].hacia === muelleId;
      return puesto[i] === muelleId;
    });
  }

  return (
    <div style={J9_L10T2_CARRIL} ref={cajaRef}
      onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}>
      <div data-qa="enunciado" style={J9_L10T2_ENUN}>¿A qué muelle llega cada cargamento?</div>

      {/* LA GRUA — el carro corre por el rail y el cargamento cuelga del cable.
          ⚠ NO SE ARRASTRA LA CAJA: se conduce la grua. Lo pidio la autora el
            2026-12-16, porque agarrar una pieza y soltarla en un sitio ya es la
            R1 de este tema y la R1 del Tema 1 del mismo libro. */}
      {verificado ? null : (
        /* ⚠ EL ALTO DEL RAIL TIENE QUE SER SINCERO. El carro y su carga van en
             position:absolute, asi que SOBRESALEN del rail sin que el hueco se
             entere: bajarlo de 96 a 78 no quito un solo pixel de la ronda (lo
             midio solape-ronda-l10t2.js: seguia en 456 de 448). Aqui vale lo
             que de verdad ocupa — carro 19 + cable 13 + carga ~80 — y cuando no
             cuelga nada se queda en la via sola. */
        <div ref={railRef} style={{ width: 452, height: colgada === null ? 34 : 114, position: "relative" }}>
          <div data-qa="rail" style={{
            position: "absolute", left: 0, right: 0, top: 6, height: 7, borderRadius: 4,
            background: "linear-gradient(180deg, #7b8db5, #3c4a6b)",
            border: "1px solid rgba(255,255,255,0.25)",
          }} />
          <div data-qa="carro" onPointerDown={bajar}
            style={{
              position: "absolute", left: x, top: 0, transform: "translateX(-50%)",
              display: "flex", flexDirection: "column", alignItems: "center",
              cursor: colgada === null ? "default" : "grab", touchAction: "none",
            }}>
            {/* ⚠ EL CARRO TIENE QUE PARECER AGARRABLE. Funciona (lo prueba
                  arrastre-l10t2.js), pero era un rectangulo liso y la autora no
                  vio que se cogia. Lleva asa, estrias y, cuando carga algo, un
                  halo dorado que llama al dedo. Apagado cuando no cuelga nada,
                  que entonces no hay nada que llevar. */}
            <div style={{
              width: 54, height: 22, borderRadius: 6,
              display: "flex", alignItems: "center", justifyContent: "center", gap: 3,
              border: agarrada ? "2.5px solid #4fd8ff"
                : colgada === null ? "2px solid rgba(160,175,205,0.55)" : "2px solid #f2c260",
              background: agarrada ? "rgba(79,216,255,0.35)"
                : colgada === null ? "rgba(96,116,178,0.5)" : "rgba(116,138,200,0.95)",
              boxShadow: agarrada ? "0 0 14px rgba(79,216,255,0.75)"
                : colgada === null ? "0 2px 6px rgba(0,0,0,0.4)"
                  : "0 3px 10px rgba(0,0,0,0.5), 0 0 12px rgba(242,194,96,0.5)",
              opacity: colgada === null ? 0.55 : 1,
            }}>
              {[0, 1, 2].map((n) => (
                <span key={n} style={{
                  width: 3, height: 11, borderRadius: 2,
                  background: colgada === null ? "rgba(255,255,255,0.3)" : "rgba(255,255,255,0.75)",
                }} />
              ))}
            </div>
            <div style={{ width: 2, height: 13, background: "rgba(220,230,255,0.75)" }} />
            {colgada === null ? null : (
              <div data-qa="colgada" data-id={J9_L10T2_CARGA[colgada].id}
                style={{
                  width: 178, boxSizing: "border-box", borderRadius: 10, padding: "5px 7px",
                  display: "flex", alignItems: "center", gap: 5,
                  border: sobre && sobre !== "semi" ? "2.5px solid #4fd8ff" : "2px solid rgba(196,210,255,0.7)",
                  background: sobre && sobre !== "semi" ? "rgba(79,216,255,0.3)" : "rgba(96,116,178,0.82)",
                  boxShadow: "0 5px 14px rgba(0,0,0,0.45)",
                }}>
                <img src={"assets/" + J9_L10T2_CARGA[colgada].img} alt=""
                  style={{ width: 64, height: 64, borderRadius: 8, objectFit: "cover", flex: "0 0 auto", display: "block" }}
                  onError={(ev) => { ev.target.style.display = "none"; }} />
                <span style={{ minWidth: 0 }}>
                  <span style={{ display: "block", fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 11.5, color: "#fff", lineHeight: 1.15 }}>{J9_L10T2_CARGA[colgada].n}</span>
                  <span style={{ display: "block", fontSize: 9, color: "rgba(255,255,255,0.88)", lineHeight: 1.2 }}>{J9_L10T2_CARGA[colgada].que}</span>
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ width: 452, display: "flex", gap: 6, alignItems: "stretch" }}>
        {J9_L10T2_MUELLES.map((m) => {
          const juega = m.juega !== false;
          const destino = sobre === m.id && juega && !verificado;
          const dentro = cajasDe(m.id);
          return (
            <div key={m.id} data-muelle={juega ? m.id : null} data-qa="muelle" data-id={m.id}
              onClick={() => tocarMuelle(m.id)}
              style={{
                flex: juega ? "1 1 0" : "0 0 auto", width: juega ? "auto" : 96,
                height: ALTO_M, boxSizing: "border-box", borderRadius: 12, padding: "6px 7px",
                display: "flex", flexDirection: "column", gap: 4,
                cursor: juega && !verificado ? "pointer" : "default",
                border: destino ? "2.5px solid #4fd8ff" : juega ? "2px solid rgba(196,210,255,0.6)" : "2px dashed rgba(255,255,255,0.22)",
                background: destino ? "rgba(79,216,255,0.26)" : juega ? "rgba(10,18,40,0.5)" : "rgba(0,0,0,0.3)",
                opacity: juega ? 1 : 0.55,
              }}>
              <div style={{
                fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: juega ? 13 : 10.5,
                color: "#fce9a8", textAlign: "center", letterSpacing: "0.04em",
              }}>{m.n}</div>
              <div style={{ fontSize: 10, color: "rgba(255,255,255,0.85)", textAlign: "center", lineHeight: 1.2 }}>{m.paises}</div>
              <div style={{ fontSize: 9.5, color: "rgba(196,210,255,0.9)", textAlign: "center", lineHeight: 1.25, fontStyle: "italic" }}>{m.que}</div>
              <div style={{ flex: "1 1 auto", display: "flex", flexDirection: "column", gap: 4, justifyContent: "flex-end", minHeight: 0 }}>
                {dentro.map((i) => {
                  const c = J9_L10T2_CARGA[i];
                  const sinEnviar = verificado && puesto[i] === undefined;
                  const bien = verificado && puesto[i] === c.hacia;
                  const mal = verificado && puesto[i] !== undefined && puesto[i] !== c.hacia;
                  return (
                    <div key={i} data-atracada={i} data-qa="atracada" data-id={c.id}
                      onClick={(e) => tocarAtracada(i, e)}
                      style={{
                        // ⚠ EN COLUMNA, NO EN FILA. Lo pidio la autora el 2026-12-16:
                        //   con la foto al lado del nombre se queda en 44 px de ancho
                        //   y no se ve lo que es. Puesta debajo ocupa el ancho entero
                        //   del muelle y se reconoce de un vistazo.
                        borderRadius: 9, padding: "4px 5px", display: "flex",
                        flexDirection: "column", alignItems: "stretch", gap: 3,
                        flex: "1 1 auto", minHeight: 62, maxHeight: 150, overflow: "hidden",
                        cursor: verificado ? "default" : "pointer",
                        border: bien ? "2px solid #2ecc8f" : mal ? "2px solid #ff6b6b" : sinEnviar ? "2px solid #f2c260" : "2px solid rgba(242,194,96,0.8)",
                        background: bien ? "rgba(46,204,143,0.26)" : mal ? "rgba(255,107,107,0.24)" : sinEnviar ? "rgba(242,194,96,0.2)" : "rgba(242,194,96,0.18)",
                      }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#fff", lineHeight: 1.15, minWidth: 0 }}>{c.n}</span>
                      {bien ? <span data-qa="bien" style={{ marginLeft: "auto", fontSize: 13, color: "#2ecc8f", fontWeight: 900 }}>✓</span> : null}
                      {mal ? <span data-qa="revelado" style={{ marginLeft: "auto", fontSize: 8, fontWeight: 900, color: "#fff", padding: "0 5px", borderRadius: 6, border: "1.5px solid #2ecc8f", background: "rgba(46,204,143,0.3)", whiteSpace: "nowrap" }}>{"va a " + (c.hacia === "centro" ? "CENTRO" : "PERIFERIA")}</span> : null}
                      {sinEnviar ? <span data-qa="revelado" style={{ marginLeft: "auto", fontSize: 8, fontWeight: 900, color: "#fff", padding: "0 5px", borderRadius: 6, border: "1.5px solid #f2c260", background: "rgba(242,194,96,0.3)", whiteSpace: "nowrap" }}>te faltó</span> : null}
                      </div>
                      <img src={"assets/" + c.img} alt=""
                        style={{ width: "100%", flex: "1 1 auto", minHeight: 36, borderRadius: 6, objectFit: "cover", display: "block" }}
                        onError={(ev) => { ev.target.style.display = "none"; }} />
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* LO QUE ESPERA TURNO — y, cuando no queda nada, el aviso */}
      {verificado ? null : enCola.length > 1 ? (
        <div data-qa="espera" style={{
          width: 452, boxSizing: "border-box", borderRadius: 10, padding: "4px 6px",
          border: "2px dashed rgba(242,194,96,0.45)", background: "rgba(0,0,0,0.22)",
          display: "flex", gap: 8, justifyContent: "center", alignItems: "center", minHeight: 58,
        }}>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, color: "rgba(247,216,122,0.9)" }}>esperan turno:</span>
          {enCola.slice(1).map((i) => (
            <div key={i} data-qa="enespera" data-id={J9_L10T2_CARGA[i].id}
              style={{ display: "flex", alignItems: "center", gap: 4, padding: "2px 6px", borderRadius: 7, border: "1.5px solid rgba(196,210,255,0.45)", background: "rgba(96,116,178,0.5)" }}>
              <img src={"assets/" + J9_L10T2_CARGA[i].img} alt=""
                style={{ width: 40, height: 40, borderRadius: 7, objectFit: "cover", display: "block" }}
                onError={(ev) => { ev.target.style.display = "none"; }} />
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10, color: "rgba(255,255,255,0.95)" }}>{J9_L10T2_CARGA[i].n}</span>
            </div>
          ))}
        </div>
      ) : enCola.length === 0 ? (
        <div data-qa="aviso" style={{
          padding: "3px 14px", borderRadius: 999,
          border: "1.5px solid rgba(247,216,122,0.65)", background: "rgba(215,154,43,0.22)",
          fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#f7d87a",
        }}>Ya puedes verificar</div>
      ) : (
        <div style={{ minHeight: 42 }} />
      )}
    </div>
  );
}
// 3 + 3 + 3 = 9 crudas; el motor escala y una partida perfecta da 10 ⭐.
const L10T2_ROUNDS = [
  { C: L10T2R1Torre, max: 3, verify: true, lento: true,
    bubble: ["Arrastra cada etapa", "al piso que le toca."].join(String.fromCharCode(10)) },
  { C: L10T2R2Moneda, max: 3, verify: true, lento: true,
    bubble: ["Toca un rasgo y", "luego toca su", "contrario."].join(String.fromCharCode(10)) },
  { C: L10T2R3Ruta, max: 3, verify: true, lento: true,
    bubble: ["Arrastra la grúa", "sobre el muelle", "y suéltala."].join(String.fromCharCode(10)) },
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
  // Una ronda puede pedir SU PROPIO boton de accion, que sale en el sitio de
  // BORRAR: {label, puede, fn}. Lo estreno el Libro 8 · Tema 4, porque la autora
  // quiso DISPARAR con los demas botones y no suelto bajo la mecanica (2026-12-11).
  const [accion, setAccion] = useStateG(null);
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
    //   fallando. Lenta: 3,2 s y 4,6 s.
    // ⚠ El CARTEL (¡EXCELENTE! / ¡UPS!) dura 2 s en las rondas lentas: lo pidió la autora
    //   el 2026-12-16 porque se le hacía largo. Lo de ANTES del cartel NO se tocó: es el
    //   rato en que se mira el revelado, que es lo que la ronda tiene que explicar.
    const lento = !!(ROUNDS[round] && ROUNDS[round].lento);
    const showFbAt = lento ? (isCorrect ? 1200 : 2600) : (isCorrect ? 900 : 2400);
    const advanceAt = showFbAt + (lento ? 2000 : (isCorrect ? 1100 : 1000));
    // ⚠ En "¡UPS!" NUNCA se muestran estrellas, aunque la ronda haya dado algunas.
    setTimeout(() => { setFeedback(isCorrect ? "ok" : "err"); setFeedbackMsg(isCorrect ? `+${g10} ⭐` : ANIMOS[round % ANIMOS.length]); }, showFbAt);
    setTimeout(() => {
      setFeedback(null); setFeedbackMsg("");
      // ⚠ Aquí, NO en un efecto con [round]: un efecto del padre corre después del efecto
      // del hijo y le borraba a la ronda recién montada su bocadillo y su botón BORRAR.
      setDice(null); setLimpiar(null); setFalta(null); setAccion(null);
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
    setDice(null); setLimpiar(null); setFalta(null); setAccion(null);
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
        <Comp key={`r${round}-${rk}`} onSolve={onSolve} verifyRef={verifyRef} say={setDice} onClear={setLimpiar} listo={setFalta} onAccion={setAccion} />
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
        {accion && !busy && (
          <button className="ed-btn" data-qa="accion" onClick={() => accion.puede && accion.fn()} disabled={!accion.puede}
            style={{ fontSize: 15, padding: "0 10px", height: 56, fontWeight: 800, letterSpacing: "0.04em", background: "linear-gradient(180deg, #f7d87a, #d79a2b)", color: "#3a2500", border: "none", opacity: accion.puede ? 1 : 0.4, cursor: accion.puede ? "pointer" : "default" }}>{accion.label}</button>
        )}
        {limpiar && !accion && !busy && (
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
const J9_ROUNDS_POR_TEMA = { "l4-t3": L4T3_ROUNDS, "l7-t2": L7T2_ROUNDS, "l8-t1": L8T1_ROUNDS, "l8-t5": L8T5_ROUNDS, "l9-t1": L9T1_ROUNDS, "l9-t2": L9T2_ROUNDS, "l9-t3": L9T3_ROUNDS, "l10-t8": L10T8_ROUNDS, "l10-t2": L10T2_ROUNDS };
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

