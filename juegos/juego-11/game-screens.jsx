// game-screens.jsx — juego-11 (Estudios Sociales · multi-LIBRO).
// Juego MULTI-LIBRO: el Home tiene dos niveles (Libro → Tema) y `GameScreen` despacha
// por `app.currentCategory`, que es el id del tema. Cada tema trae su propio arreglo de
// rondas; el chrome EDINUN lo comparten todos vía `J11Game`.
//
// ESTRUCTURA FIJADA POR LA AUTORA: Libro 4 → 1 tema · Libro 8 → 1 · Libro 9 → 2 ·
// Libro 10 → 3. Siete actividades en total.
//
// ⚠ REGLA QUE MANDA EN ESTE JUEGO, pedida por la autora: **los juegos del mismo libro
// deben ser diferentes.** Dentro de un libro no se repite una sola mano — los seis
// verbos del Libro 9 son distintos entre sí, y los nueve del Libro 10 también. Entre
// libros distintos sí se puede reutilizar un gesto con otro contenido.
//
// ✅ LOS NUEVE VERBOS DEL LIBRO 10 ESTAN CERRADOS (2026-12-09):
//   T1  girar una llave · empujar dos mitades · pintar con un pincel
//   T2  apilar bloques · entregar un territorio · tender un cable
//   T3  colgar una ficha · estirar una banda de años · intercambiar tocando
//   Si alguna vez se añade un cuarto tema a este libro, hay que inventar tres
//   manos mas: ninguna de estas nueve vale.
//
// LIBRO 4 · TEMA 2 · "Ecuador y América" — 8 años —
// D.C.D. CS.2.2.17 / CS.2.2.18 / CS.2.2.19 — L4T2_ROUNDS:
//   R1 "La Mitad del Mundo" — DESLIZAR una línea hasta su sitio
//   R2 "Baja por los Andes" — TRAZAR una ruta continua por varios países
//   R3 "Arma América"       — ENCAJAR piezas en el mapamundi
//
// LIBRO 8 · TEMA 4 · "Las Américas y su geografía" — 12 años —
// D.C.D. CS.4.2.7 / CS.4.2.8 — L8T4_ROUNDS:
//   R1 "El mapa que se rotula"     — COLOCAR rotulos sobre un mapa
//   R2 "La balanza de los récords" — VOLCAR una balanza
//   R3 "Infla la burbuja"          — ESTIRAR hasta una magnitud
//
// CONTRATO: GameScreen/ResultsScreen({app,setApp,go}) en window; markFirstAttempt() en la
// 1a respuesta; incrementGamesCompleted() al fin. Invariantes EDINUN: fallar NO baja el
// progreso; al fallar se revela la correcta en el lenguaje de la mecánica; salir/reiniciar
// con modal. Enunciado = QUE, bocadillo = COMO. Anti-repeticion por ronda.
//
// ⚠ DATOS: todo sale del tema del libro (pp. 114-119) y su cuaderno (pp. 103-104). No se
// inventan cifras ni datos: es material escolar. Ver `.planning/juego-11-design.md`.
//
// ⚠ MAPAS: todos de Natural Earth, generados por `.planning/gen-mapas.js` y pegados en
// el bloque `J11_*` de más abajo. NUNCA dibujar un mapa a ojo ni generarlo como imagen.
//
// ⚠ PERSONAS REALES: no se dibuja ni se genera ninguna cara. La foto de la reunión de
// la p. 117 queda fuera del juego.


const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;

function PortalToBody({ children }) {
  return ReactDOM.createPortal(children, document.body);
}

const CAT_LABEL = "Ecuador y América";

const ANIMOS = [
  "¡Casi! Sigue intentándolo.",
  "¡La próxima es tuya!",
  "Equivocarse también es aprender.",
];

// ── Anti-repeticion FIFO en localStorage (una clave por ronda) ──
function j11Recent(key) { try { const r = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
function j11Push(key, id, cap) { try { const prev = j11Recent(key).filter((x) => x !== id); localStorage.setItem(key, JSON.stringify([id].concat(prev).slice(0, cap))); } catch (e) {} }
function j11Shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// Devuelve k INDICES de `pool` evitando los recientes de `key`, sin registrarlos todavía
// (registrar luego con j11Commit). ⚠ Cap: para un SUBCONJUNTO de K, nunca cap = K — eso
// parte el banco en grupos fijos que alternan idéntico en cada recarga.
function j11PickIdx(pool, k, key) {
  const recent = new Set(j11Recent(key)), all = pool.map((_, i) => i);
  return j11Shuffle(all.filter((i) => !recent.has(i))).concat(j11Shuffle(all.filter((i) => recent.has(i)))).slice(0, k);
}
function j11Commit(key, idxs, cap) { idxs.forEach((i) => j11Push(key, i, cap)); }
// 25000 → "25 000" (espacio fino, como lo escribe el libro).
function j11Num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ LIBRO 4 · TEMA 2 · "Ecuador y América"                                     ║
// ║ Edad objetivo: 8 años (la fija la autora).                                 ║
// ║ D.C.D. CS.2.2.17 · CS.2.2.18 · CS.2.2.19                                   ║
// ║ Material: libro pp. 114-119 + cuaderno pp. 103-104.                        ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos distintos:                                              ║
// ║   R1 "La Mitad del Mundo" — DESLIZAR una línea hasta su sitio              ║
// ║   R2 "Baja por los Andes" — TRAZAR una ruta continua                       ║
// ║   R3 "Arma América"       — ENCAJAR piezas                                 ║
// ║                                                                            ║
// ║ ⭐ 2 + 4 + 6 = **12 máximo**.                                               ║
// ║                                                                            ║
// ║ ⚠ Fuera a propósito: la FOTO DE LA REUNIÓN de la p. 117 (son personas      ║
// ║ reales, no se usa ni se genera), Simón Bolívar y las instituciones de la   ║
// ║ p. 104 (trabajo grupal de respuesta abierta), y la fauna y el glosario de  ║
// ║ climas (dan para preguntas, no para manos).                                ║
// ║                                                                            ║
// ║ ⚠ TODOS LOS MAPAS SALEN DE NATURAL EARTH (ver .planning/gen-mapas.js).     ║
// ║ Nunca dibujar un mapa a ojo ni generarlo como imagen.                      ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ══════════════════════════════════════════════════════════════════
// R1 · "La Mitad del Mundo" — DESLIZAR una línea hasta su sitio.
//
// El globo llega con las franjas de clima ya pintadas, como el dibujo de la p. 114,
// pero SIN rótulos. Dos líneas llegan fuera de sitio y el chico las sube o las baja
// hasta donde van. La respuesta es CUÁNTO, no CUÁL: no hay opciones.
//
// ⚠ SE RESUELVE MIRANDO, NO RECORDANDO (regla 18): cada línea es el BORDE de una
// franja pintada, y la Equinoccial parte la franja tórrida por la mitad. El chico
// de 8 años lee el dibujo; no tiene que acordarse de ninguna lista.
//
// ⚠ EL MERIDIANO DE GREENWICH NO ES ARRASTRABLE, y es un cambio respecto del boceto
// que aprobó la autora. Motivo: en un globo con América de frente, Greenwich cae
// casi sobre el borde del disco (a 0,97 del radio), donde un meridiano se dibuja
// como una recta vertical y mover un píxel vale muchos grados — o es imposible de
// afinar o se acierta sin querer. Ponerlo en su propio globo girado obligaba a
// cambiar de tablero a mitad de ronda y dejaba al Ecuador de canto, sin revelado.
// Así que Greenwich VA DIBUJADO Y ROTULADO en el globo, fijo, bajando por la
// derecha — que es exactamente como lo dibuja la p. 114.
//
// ⚠ Nada de verde ni rojo antes de ¡VERIFICAR! (regla 20): la línea que el chico
// mueve va en ÁMBAR, que en estos juegos significa "esto lo pusiste tú".
// ══════════════════════════════════════════════════════════════════

// Las cinco líneas horizontales del dibujo de la p. 114. La latitud de cada una es
// la de los atlas; el libro las nombra todas en ese mismo dibujo.
const J11_LINEAS = [
  { id: "equi", n: "Línea Equinoccial", lat: 0 },
  { id: "canc", n: "Trópico de Cáncer", lat: 23.5 },
  { id: "capr", n: "Trópico de Capricornio", lat: -23.5 },
  { id: "arti", n: "Círculo polar ártico", lat: 66.5 },
  { id: "anta", n: "Círculo polar antártico", lat: -66.5 },
];
// Las franjas de clima, de polo a polo. Son las del dibujo del libro; van sin rótulo
// mientras se juega (si se rotularan, cantarían la respuesta).
const J11_FRANJAS = [
  [-90, -66.5, "#bcdcf2"], [-66.5, -23.5, "#cfe9c8"], [-23.5, 23.5, "#f6e7a8"],
  [23.5, 66.5, "#cfe9c8"], [66.5, 90, "#bcdcf2"],
];
const J11_R1_KEY = "edinun_j11_l4t2_r1_v1";
const J11_R1_TOL = 9;          // px de margen: ~3,5° en el ecuador. Para 8 años.

function j11GloboY(lat) { return J11_GLOBO_R - J11_GLOBO_R * Math.sin((lat * Math.PI) / 180); }

function j11R1Build() {
  // Dos líneas de las cinco → 10 ejercicios, que es TODO lo que da el dibujo del
  // libro: no hay más líneas horizontales que inventar sin inventar geografía.
  // ⚠ CAP 1, no 2. Con cap 2 quedan tres líneas libres y solo salen 3 parejas
  // posibles por partida (en 10 recargas medidas daba 5 ejercicios distintos); con
  // cap 1 quedan cuatro libres y salen 6. Y cap 3 sería peor que ninguno: dejaría
  // dos libres y la pareja saldría FORZADA siempre la misma.
  const idx = j11PickIdx(J11_LINEAS, 2, J11_R1_KEY);
  j11Commit(J11_R1_KEY, idx, 1);
  const elegidas = idx.map((i) => J11_LINEAS[i]);
  // Posición de salida: dentro del globo, LEJOS de la correcta (si no, se acierta sin
  // tocar) y lejos de la otra línea (si no, se tapan y no se pueden agarrar).
  const puestas = [];
  for (const L of elegidas) {
    const yOk = j11GloboY(L.lat);
    let y = 0;
    for (let intento = 0; intento < 60; intento++) {
      y = 24 + Math.random() * (2 * J11_GLOBO_R - 48);
      const lejosDeLaSuya = Math.abs(y - yOk) > 42;
      const lejosDeOtras = puestas.every((p) => Math.abs(y - p.y) > 44 && Math.abs(y - j11GloboY(p.lat)) > 24);
      if (lejosDeLaSuya && lejosDeOtras) break;
    }
    puestas.push({ id: L.id, n: L.n, lat: L.lat, y });
  }
  return puestas;
}

function L4T2R1Globo({ onSolve, verifyRef, say, listo }) {
  const [lineas, setLineas] = useStateG(j11R1Build);
  const [verificado, setVerificado] = useStateG(false);
  const [agarrada, setAgarrada] = useStateG(null);
  const svgRef = useRefG(null);
  const D = 2 * J11_GLOBO_R;
  // ⚠ El globo se dibuja al 110 % de su caja: a tamaño 1 sobraban ~70 px de carril
  // por debajo. El viewBox NO cambia, así que `yDesde` (que mide sobre el rect real)
  // y la tolerancia siguen igual. Lo que topa NO es el alto, es la pastilla del rótulo
  // por la derecha contra la columna de botones: para llegar al 128 % hubo que meterla
  // 34 px sobre el borde del disco. Si se agranda la pastilla, se vuelven a pisar.
  const ESC1 = 1.28;

  useEffectG(() => { if (listo) listo(null); }, [listo]);

  // ⚠ El lienzo va escalado con transform: scale(), así que un píxel de pantalla NO
  // es un píxel del dibujo. Hay que pasar por el rect real del SVG.
  function yDesde(e) {
    const r = svgRef.current.getBoundingClientRect();
    const y = ((e.clientY - r.top) / r.height) * D;
    return Math.max(10, Math.min(D - 10, y));
  }
  function onDown(id, e) {
    if (verificado) return;
    e.preventDefault();
    setAgarrada(id);
    const L = lineas.find((l) => l.id === id);
    if (say && L) say("Moviendo\n" + L.n);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(e) {
    if (!agarrada || verificado) return;
    const y = yDesde(e);
    setLineas((ls) => ls.map((l) => (l.id === agarrada ? { ...l, y } : l)));
  }
  function onUp() { setAgarrada(null); if (say) say(null); }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    const aciertos = lineas.filter((l) => Math.abs(l.y - j11GloboY(l.lat)) <= J11_R1_TOL).length;
    const todas = aciertos === lineas.length;
    setTimeout(() => {
      onSolve(todas, {
        emoji: "🌍", a: "Dónde va cada línea del globo",
        userAnswer: lineas.map((l) => l.n + (Math.abs(l.y - j11GloboY(l.lat)) <= J11_R1_TOL ? " (bien)" : " (fuera de sitio)")).join(" · "),
        correctAnswer: lineas.map((l) => l.n).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const hayEqui = lineas.some((l) => l.id === "equi");
  const yEqui = hayEqui ? (verificado ? j11GloboY(0) : lineas.find((l) => l.id === "equi").y) : null;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {lineas.length === 2 ? "¿Por dónde pasan estas dos líneas?" : "¿Por dónde pasa esta línea?"}
      </div>

      <svg ref={svgRef} width={D * ESC1} height={D * ESC1} viewBox={`0 0 ${D} ${D}`}
        onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ display: "block", touchAction: "none", overflow: "visible" }}>
        <defs>
          <clipPath id="j11-globo"><circle cx={J11_GLOBO_R} cy={J11_GLOBO_R} r={J11_GLOBO_R} /></clipPath>
        </defs>
        <g clipPath="url(#j11-globo)">
          {J11_FRANJAS.map(([a, b, col]) => (
            <rect key={a} x={0} y={j11GloboY(b)} width={D} height={j11GloboY(a) - j11GloboY(b)} fill={col} />
          ))}
          {/* Hemisferios: solo se tiñen si la Equinoccial está en juego — es SU línea
              la que parte el mundo en norte y sur, no las otras. */}
          {hayEqui && (
            <g>
              <rect x={0} y={0} width={D} height={yEqui} fill="#4fd8ff" opacity="0.10" />
              <rect x={0} y={yEqui} width={D} height={D - yEqui} fill="#b388ff" opacity="0.12" />
            </g>
          )}
          <path d={J11_GLOBO_AM} fill="#6f8f6a" stroke="#4e6a4a" strokeWidth="0.5" />
          {/* El Ecuador se enciende al verificar: una parte pequeña al norte de la
              línea y la mayor parte al sur (libro p. 114). */}
          <path d={J11_ECU_GLOBO} fill={verificado ? "#e8a33d" : "#5f7f5c"} stroke={verificado ? "#8a5a12" : "#4e6a4a"} strokeWidth="0.7" />
          {/* Greenwich, fijo y rotulado, bajando por la derecha como en la p. 114. */}
          <ellipse cx={J11_GLOBO_R} cy={J11_GLOBO_R} rx={J11_GLOBO_R * 0.966} ry={J11_GLOBO_R}
            fill="none" stroke="rgba(0,0,0,0.35)" strokeWidth="1" strokeDasharray="3 3" />
          <line x1={J11_GLOBO_R + J11_GLOBO_R * 0.966} y1={0} x2={J11_GLOBO_R + J11_GLOBO_R * 0.966} y2={D} stroke="rgba(0,0,0,0.0)" strokeWidth="1" />
        </g>
        <circle cx={J11_GLOBO_R} cy={J11_GLOBO_R} r={J11_GLOBO_R} fill="none" stroke="#2b4a5e" strokeWidth="2.5" />

        {/* Rótulo fijo de Greenwich */}
        <text x={J11_GLOBO_R * 2 - 12} y={46} textAnchor="end"
          style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9, fill: "#0d2b3a", paintOrder: "stroke", stroke: "rgba(255,255,255,0.85)", strokeWidth: 3 }}>
          Meridiano de Greenwich
        </text>

        {/* Las líneas que se mueven */}
        {lineas.map((l) => {
          const yOk = j11GloboY(l.lat);
          const bien = Math.abs(l.y - yOk) <= J11_R1_TOL;
          const y = verificado ? yOk : l.y;
          const col = verificado ? (bien ? "#2ecc8f" : "#f1c40f") : "#e8a33d";
          return (
            <g key={l.id} data-qa={"linea-" + l.id}
              onPointerDown={(e) => onDown(l.id, e)}
              style={{ cursor: verificado ? "default" : "ns-resize" }}>
              {/* banda invisible de agarre, ancha para un dedo de 8 años */}
              <rect x={-70} y={y - 16} width={D + 140} height={32} fill="transparent" />
              <line x1={-4} y1={y} x2={D + 4} y2={y} stroke={col} strokeWidth={verificado ? 3.5 : 3}
                strokeDasharray={verificado ? "" : "7 4"}
                style={{ transition: verificado ? "all 0.5s ease" : "none", filter: verificado && bien ? "drop-shadow(0 0 6px #2ecc8f)" : "none" }} />
              {/* ⚠ La pastilla mide 104 y arranca en D+4: a la derecha del carril solo
                  hay 47 px de aire antes de la columna de botones, y con 124 el rótulo
                  llegaba a tocar ¡VERIFICAR!. Si se ensancha, se vuelven a pisar. */}
              <g style={{ transition: verificado ? "all 0.5s ease" : "none" }} transform={`translate(${D - 34}, ${y})`}>
                <rect x={0} y={-12} width={104} height={24} rx={8} fill={col} opacity={verificado ? 1 : 0.95} />
                <text x={52} y={3.5} textAnchor="middle"
                  style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8, fill: "#06303f", pointerEvents: "none" }}>
                  {l.n}
                </text>
              </g>
            </g>
          );
        })}
      </svg>

    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "Baja por los Andes" — TRAZAR una ruta continua.
//
// Mapa real de América del Sur con la cordillera dibujada y los países rotulados.
// El chico apoya el dedo en el país de arriba y baja sin levantarlo, pisando cada
// país que cruza la cordillera.
//
// ⚠ SE RESUELVE MIRANDO (regla 18): la cordillera está pintada sobre el mapa con su
// polígono real; se sigue el relieve, no una lista aprendida.
//
// ⚠ El orden es el del libro (p. 115) y NO se toca: «la cordillera de los Andes [...]
// atraviesa, de norte a sur, los siguientes países: Venezuela, Colombia, Ecuador,
// Perú, Bolivia, Chile y Argentina». La variedad viene del TRAMO, no del orden:
// inventar otro orden sería inventar geografía.
//
// ⚠ Los países que NO son de los Andes están siempre en el mapa, así que no se
// acierta por descarte.
//
// ⚠ Ámbar mientras se juega, nada de verde ni rojo hasta ¡VERIFICAR! (regla 20), y
// BORRAR quita el último país UNO A UNO, nunca de golpe (regla 19).
// ══════════════════════════════════════════════════════════════════

const J11_ANDES_ORDEN = ["ven", "col", "ecu", "per", "bol", "chl", "arg"];
const J11_SA_NOMBRE = {
  ven: "Venezuela", col: "Colombia", ecu: "Ecuador", per: "Perú", bol: "Bolivia",
  chl: "Chile", arg: "Argentina", bra: "Brasil", guy: "Guyana", sur: "Surinam",
  guf: "Guayana Francesa", pry: "Paraguay", ury: "Uruguay",
};
// Países angostos o apretados: su rótulo no cabe encima y va al lado con una guía.
// (El SVG tiene overflow visible y al carril le sobran ~98 px por lado.)
// ⚠ Las coordenadas son del mapa generado (240×341). Si se cambia `SA_ESC` en
// gen-mapas.js hay que volver a medirlas: no son proporciones, son píxeles.
const J11_SA_FUERA = {
  ecu: [-34, 72], chl: [-34, 253], guy: [248, 24], sur: [248, 44],
  guf: [248, 64], ury: [196, 232],
};
const J11_R2_KEY = "edinun_j11_l4t2_r2_v1";

// Todos los tramos seguidos de 4 a 7 países: 4+3+2+1 = 10 recorridos, todos ciertos.
const J11_TRAMOS = (() => {
  const t = [];
  for (let largo = 4; largo <= 7; largo++) {
    for (let i = 0; i + largo <= 7; i++) t.push(J11_ANDES_ORDEN.slice(i, i + largo));
  }
  return t;
})();

function j11R2Build() {
  const idx = j11PickIdx(J11_TRAMOS, 1, J11_R2_KEY);
  j11Commit(J11_R2_KEY, idx, 6);
  return J11_TRAMOS[idx[0]];
}

// ⚠ CHILE Y ARGENTINA VALEN EN CUALQUIER ORDEN. El libro los lista "…Bolivia, Chile
// y Argentina", pero ese orden, para esos dos, NO existe sobre el mapa: los Andes SON
// la frontera entre ellos, están lado a lado, no uno encima del otro. Un chico que
// baje la montaña puede llegar antes a cualquiera de los dos y acierta igual. Lo cazó
// la autora jugando. Para los otros cinco el orden sí es de norte a sur de verdad.
function j11Variantes(tramo) {
  const i = tramo.indexOf("chl");
  if (i === -1 || tramo[i + 1] !== "arg") return [tramo];
  const otro = tramo.slice();
  otro[i] = "arg"; otro[i + 1] = "chl";
  return [tramo, otro];
}

// ⚠ SALTARSE UNO NO ECHA A PERDER LO DEMÁS. Antes se comparaba puesto por puesto, así
// que empezar en Colombia en vez de Venezuela corría toda la fila y los seis países
// restantes, pisados bien, contaban como fallados: 0 ⭐ por un despiste del arranque.
// Ahora se recorre la ruta en orden y vale todo país del tramo que llegue DESPUÉS del
// último acertado. Lo que falta sigue faltando; lo que sobra sigue sobrando.
function j11Cotejo(ruta, tramo) {
  let mejor = null;
  for (const t of j11Variantes(tramo)) {
    const bien = {};
    let j = 0;
    for (const k of ruta) {
      const p = t.indexOf(k, j);
      if (p !== -1) { bien[k] = true; j = p + 1; }
    }
    const aciertos = Object.keys(bien).length;
    if (!mejor || aciertos > mejor.aciertos) mejor = { bien, aciertos, orden: t };
  }
  return mejor;
}

function L4T2R2Andes({ onSolve, verifyRef, say, onClear, listo }) {
  const [tramo] = useStateG(j11R2Build);
  const [ruta, setRuta] = useStateG([]);
  const [verificado, setVerificado] = useStateG(false);
  const [trazando, setTrazando] = useStateG(false);
  const svgRef = useRefG(null);
  const rutaRef = useRefG([]);
  rutaRef.current = ruta;

  useEffectG(() => {
    if (listo) listo(ruta.length === 0 ? "Toca el primer país" : null);
  }, [ruta, listo]);
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : {
      puede: ruta.length > 0,
      fn: () => setRuta((r) => r.slice(0, -1)),
    });
    return () => { if (onClear) onClear(null); };
  }, [ruta, verificado, onClear]);

  // ⚠ Si el dedo no cae justo encima de un país, se coge el MÁS CERCANO dentro de un
  // margen. Hace falta por el Ecuador: en un mapa de toda América del Sur es diminuto
  // —que es precisamente lo que enseña el libro— y tocarlo al milímetro es imposible
  // para un chico de 8 años. Arrastrando se pisa sin problema, pero el respaldo de
  // tocar fallaba justo en el país del que trata el juego.
  const CERCA = 13;
  function paisBajoElDedo(e) {
    const el = document.elementFromPoint(e.clientX, e.clientY);
    const p = el && el.closest ? el.closest("[data-pais]") : null;
    if (p) return p.getAttribute("data-pais");
    if (!svgRef.current) return null;
    const r = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * J11_SA_W;
    const y = ((e.clientY - r.top) / r.height) * J11_SA_H;
    let mejor = null, dist = CERCA;
    for (const k of Object.keys(J11_SA_ROT)) {
      const c = J11_SA_ROT[k];
      if (!c) continue;
      const d = Math.hypot(x - c[0], y - c[1]);
      if (d < dist) { dist = d; mejor = k; }
    }
    return mejor;
  }
  function anotar(id) {
    if (!id || verificado) return;
    setRuta((r) => {
      if (r[r.length - 1] === id) return r;
      if (r.indexOf(id) !== -1) return r;           // no se pisa dos veces el mismo país
      if (say) say("Pasaste por\n" + J11_SA_NOMBRE[id]);
      return r.concat([id]);
    });
  }
  // Tocar un país YA marcado lo deshace, y con él todo lo que vino después: el
  // recorrido es una fila, así que quitar uno de en medio dejaría un salto. Solo
  // deshace el toque — arrastrando hacia atrás no se borra nada, que si no el dedo
  // se comería su propia ruta al volver.
  function onDown(e) {
    if (verificado) return;
    e.preventDefault();
    const id = paisBajoElDedo(e);
    const i = id ? rutaRef.current.indexOf(id) : -1;
    if (i !== -1) {
      setRuta((r) => r.slice(0, i));
      if (say) say("Quitaste\n" + J11_SA_NOMBRE[id]);
      return;
    }
    setTrazando(true);
    anotar(id);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMove(e) { if (trazando && !verificado) anotar(paisBajoElDedo(e)); }
  function onUp() { setTrazando(false); }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (onClear) onClear(null);
    const r = rutaRef.current;
    const cot = j11Cotejo(r, tramo);
    const aciertos = cot.aciertos;
    const perfecta = aciertos === tramo.length && r.length === tramo.length;
    // ⚠ La ronda vale 4 ⭐ SEA CUAL SEA el largo del tramo, repartidas entre sus
    // países: si no, una partida de 7 valdría casi el doble que una de 4 y el tema
    // no sumaría siempre lo mismo.
    const gana = Math.round((4 * aciertos) / tramo.length);
    setTimeout(() => {
      onSolve(perfecta, {
        emoji: "⛰️", a: "Por qué países baja la cordillera",
        userAnswer: r.length ? r.map((k) => J11_SA_NOMBRE[k]).join(" → ") : "(no marcó ninguno)",
        correctAnswer: cot.orden.map((k) => J11_SA_NOMBRE[k]).join(" → "),
      }, gana);
    }, 1800);
  }
  verifyRef.current = verificar;

  // ⚠ El mapa se dibuja al 112 %: a tamaño 1 sobraban ~60 px de carril por debajo.
  // Lo que topa es el rótulo "Ecuador", que cuelga por la izquierda hacia el nombre
  // de la guía — por eso se arrimó de -50 a -34 en J11_SA_FUERA.
  const ESC = 1.12;
  // El mapa se pinta con EL MISMO criterio con el que se puntúa.
  const cot = verificado ? j11Cotejo(ruta, tramo) : null;
  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        La cordillera baja de {J11_SA_NOMBRE[tramo[0]]} a {J11_SA_NOMBRE[tramo[tramo.length - 1]]}.
      </div>

      <svg ref={svgRef} width={J11_SA_W * ESC} height={J11_SA_H * ESC} viewBox={`0 0 ${J11_SA_W} ${J11_SA_H}`}
        onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}
        style={{ display: "block", touchAction: "none", overflow: "visible" }}>
        <rect x={-100} y={0} width={J11_SA_W + 200} height={J11_SA_H} fill="rgba(13,45,66,0.55)" rx={10} />
        <defs>
          {/* La textura de la cordillera: una montañita por baldosa. */}
          <pattern id="j11-andes" x="0" y="0" width="7" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 6 L3.5 1 L7 6" fill="none" stroke="#2e2014" strokeWidth="0.9"
              strokeLinecap="round" strokeLinejoin="round" opacity="0.9" />
          </pattern>
        </defs>
        {Object.keys(J11_SA_D).map((k) => {
          const i = ruta.indexOf(k);
          const esDelTramo = tramo.indexOf(k) !== -1;
          const bien = verificado && esDelTramo && !!cot.bien[k];
          const falto = verificado && esDelTramo && !bien;
          const sobra = verificado && i !== -1 && !esDelTramo;
          let fill = "#51696f";
          if (!verificado && i !== -1) fill = "#e8a33d";
          if (bien) fill = "#2ecc8f";
          if (falto) fill = "#f1c40f";
          if (sobra) fill = "#ff6b6b";
          return (
            <path key={k} data-pais={k} d={J11_SA_D[k]} fill={fill}
              stroke="rgba(8,24,32,0.85)" strokeWidth="0.8"
              style={{ transition: "fill 0.25s ease", cursor: verificado ? "default" : "pointer" }} />
          );
        })}
        {/* La cordillera, encima de los países: es lo que hay que seguir.
            ⚠ NI MACIZA NI CAFÉ. Lo era, y la autora leyó Argentina como marcada sin
            haberla tocado: el café (#a9754a) y el ámbar de "lo marcaste tú" (#e8a33d)
            son el mismo tono, y encima la mancha tapaba Chile y Argentina enteros, así
            que marcarlos no se notaba — la ronda dejaba de resolverse mirando. Ahora
            es un rayado de montañitas sobre un velo oscuro: se lee como montañas y el
            ámbar del país marcado se ve A TRAVÉS. Si alguna vez se vuelve a rellenar
            en macizo, vuelve el mismo fallo. */}
        <g style={{ pointerEvents: "none" }} opacity={verificado ? 0.5 : 1}>
          <path d={J11_ANDES} fill="rgba(46,32,20,0.26)" stroke="#5e3c22" strokeWidth="0.8" />
          <path d={J11_ANDES} fill="url(#j11-andes)" stroke="none" />
        </g>
        {/* Al verificar, el recorrido correcto se traza en dorado por encima. */}
        {verificado && (
          <polyline points={cot.orden.map((k) => (J11_SA_ROT[k] || [0, 0]).join(",")).join(" ")}
            fill="none" stroke="#fce9a8" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"
            strokeDasharray="7 5" style={{ pointerEvents: "none", filter: "drop-shadow(0 0 5px rgba(252,233,168,0.8))" }} />
        )}
        {/* Rótulos */}
        {Object.keys(J11_SA_ROT).map((k) => {
          const p = J11_SA_ROT[k];
          if (!p) return null;
          const fuera = J11_SA_FUERA[k];
          const tx = fuera ? fuera[0] : p[0], ty = fuera ? fuera[1] : p[1];
          const i = ruta.indexOf(k);
          return (
            <g key={"r" + k} style={{ pointerEvents: "none" }}>
              {fuera && <line x1={p[0]} y1={p[1]} x2={tx + (tx > p[0] ? -2 : 26)} y2={ty - 3} stroke="rgba(255,255,255,0.45)" strokeWidth="0.8" />}
              <text x={tx} y={ty} textAnchor={fuera ? (tx > p[0] ? "start" : "end") : "middle"}
                style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 8.5, fill: "#fff", paintOrder: "stroke", stroke: "rgba(6,20,28,0.9)", strokeWidth: 2.6 }}>
                {J11_SA_NOMBRE[k]}
              </text>
              {i !== -1 && !verificado && (
                <g transform={`translate(${p[0]}, ${p[1] - 11})`}>
                  <circle r={6.5} fill="#06303f" stroke="#e8a33d" strokeWidth="1.4" />
                  <text y={2.6} textAnchor="middle" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 8, fill: "#e8a33d" }}>{i + 1}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Arma América" — ENCAJAR piezas.
//
// Del "Aplico" del cuaderno p. 103: recortar el continente americano y pegarlo en su
// sitio. Arriba el mapamundi con el hueco de América; abajo las piezas sueltas —
// América del Norte, América Central y el Caribe, América del Sur— más UNA INTRUSA
// que no es americana y no encaja en ningún sitio.
//
// ⚠ Las tres piezas llevan BORDE DE PAPEL RECORTADO. Además de dar el aire del
// recortable del cuaderno, es lo que une las veinte islas del Caribe en UNA pieza
// agarrable: sin él, América Central salía como confeti y no se podía coger.
//
// ⚠ GROENLANDIA NO ES UNA PIEZA. Va pintada en el fondo, como en el mapa de la
// p. 119, donde sale rotulada al lado de Canadá. Ponerla de intrusa castigaría a
// quien tiene buen instinto: el libro no la mete en ningún subcontinente, pero
// tampoco la saca del mapa.
//
// ⚠ Segunda tanda, LA MISMA MANO: encajadas las tres partes, van tres tarjetas de
// países a la parte donde viven (cuaderno p. 104, ej. 3). Es UNA SOLA JUGADA —el
// tablero se completa y se verifica una vez—, no dos actividades (regla 8). Y es lo
// que salva la variedad: tres piezas son siempre tres piezas, pero el libro nombra
// veintinueve países y cada partida saca tres.
//
// ⚠ El mapamundi está AMPLIADO Y RECORTADO a la ventana que importa (regla 23). Con
// el mundo entero a lo ancho del carril, América Central medía 38 px.
// ══════════════════════════════════════════════════════════════════

// ⚠ DÓNDE SE POSA UNA TARJETA. La tarjeta NO dice dónde está el país: dice a qué
// parte lo mandó el chico. Estaba cayendo en el centro de la caja de su parte, y el
// centro de América del Norte es la frontera de Estados Unidos con Canadá — así que
// "Estados Unidos" parecía estar señalando el sitio equivocado. Ahora cada parte
// aparca sus tarjetas en el MAR de al lado, sobre agua, donde no pueden leerse como
// la posición de un país. Son grados reales del mapa generado (x = (lon+170)*2,
// y = (83-lat)*2, 330×278): si se cambia la ventana en gen-mapas.js, se recalculan.
// Cada parte tiene su RANURA en el mar de al lado: una placa con el nombre de la
// parte y, debajo, los países que el chico mandó ahí. Idea de la autora — antes los
// tres nombres solo salían DESPUÉS de verificar, cuando ya no servían de nada, y el
// chico tenía que adivinar dónde empieza América Central.
// `x` centro · `t` borde de arriba de la placa · los nombres en dos líneas (parejos).
// Las tarjetas se apilan desde t+28, de 13 en 13: caben las tres (solo hay tres) sin
// llegar a la ranura de abajo ni salirse del tablero por abajo. Va justo: la de sur
// con sus tres tarjetas acaba en 276 de 278.
// ⚠ Son píxeles del mapa generado (330×278) y TODO cae sobre agua: lo comprueba
// .planning/sonda-r3-tarjetas.js. Si se cambia la ventana en gen-mapas.js, se rehacen.
const J11_PARTE_ANCLA = {
  // ⚠ La de norte NO puede subir: por encima de la latitud 48 se mete en Alaska, que
  // en esta ventana llega hasta la izquierda del todo. Va frente a California.
  norte: { x: 45, t: 84, n: ["América", "del Norte"] },
  central: { x: 92, t: 150, n: ["América Central", "y el Caribe"] },  // Pacífico, ante Centroamérica
  sur: { x: 118, t: 216, n: ["América", "del Sur"] },                 // Pacífico, frente a Chile
};

const J11_PARTES = [
  { id: "norte", n: "América del Norte", img: "l4t2-norte.jpg", col: "#5f8f6f" },
  { id: "central", n: "América Central y el Caribe", img: "l4t2-central.jpg", col: "#c98a4b" },
  { id: "sur", n: "América del Sur", img: "l4t2-sur.jpg", col: "#7a6fb0" },
];
const J11_INTRUSO_N = { aus: "Australia", jpn: "Japón", nzl: "Nueva Zelanda" };
// Los países que el libro nombra en cada parte (pp. 116-117 y cuaderno p. 104).
// ⚠ Textual del libro: ni uno más, ni uno menos.
const J11_PAISES_PARTE = {
  norte: ["Canadá", "Estados Unidos", "México"],
  central: ["Guatemala", "Belice", "Honduras", "El Salvador", "Nicaragua", "Costa Rica",
    "Panamá", "Cuba", "Haití", "República Dominicana", "Jamaica", "Puerto Rico", "Las Bahamas"],
  sur: ["Argentina", "Bolivia", "Brasil", "Chile", "Colombia", "Ecuador", "Guyana",
    "Guayana Francesa", "Paraguay", "Perú", "Surinam", "Uruguay", "Venezuela"],
};
const J11_R3_KEY = "edinun_j11_l4t2_r3_v1";
const J11_SNAP = 30;           // px: lo cerca que hay que dejarla para que encaje

function j11R3Build() {
  // Una tarjeta por parte: así cada subcontinente recibe exactamente una y no hay
  // partidas en que una parte se quede sin nada que colocar.
  const idx = j11PickIdx(J11_PAISES_PARTE.central, 1, J11_R3_KEY + "_c");
  j11Commit(J11_R3_KEY + "_c", idx, 8);
  const idxS = j11PickIdx(J11_PAISES_PARTE.sur, 1, J11_R3_KEY + "_s");
  j11Commit(J11_R3_KEY + "_s", idxS, 8);
  const idxN = j11PickIdx(J11_PAISES_PARTE.norte, 1, J11_R3_KEY + "_n");
  j11Commit(J11_R3_KEY + "_n", idxN, 2);
  const tarjetas = j11Shuffle([
    { id: "t-norte", pais: J11_PAISES_PARTE.norte[idxN[0]], parte: "norte" },
    { id: "t-central", pais: J11_PAISES_PARTE.central[idx[0]], parte: "central" },
    { id: "t-sur", pais: J11_PAISES_PARTE.sur[idxS[0]], parte: "sur" },
  ]);
  return { tarjetas, orden: j11Shuffle(J11_PARTES.map((p) => p.id)) };
}

// Una pieza con su paisaje dentro, recortado por la forma del continente. Si la
// imagen no está (la genera la autora), queda el color plano — el juego funciona igual.
// ⚠ `puesta` NO pinta de verde: antes de ¡VERIFICAR! no hay veredicto (regla 20).
// Una pieza encajada se marca en ÁMBAR, que en estos juegos significa "esto lo
// pusiste tú". El verde y el rojo llegan solo con `veredicto`.
function J11Pieza({ d, uid, img, col, caja, puesta, veredicto, fantasma }) {
  const [hayImg, setHayImg] = useStateG(false);
  useEffectG(() => {
    if (!img) return;
    const i = new Image();
    i.onload = () => setHayImg(true);
    i.src = "assets/" + img;
  }, [img]);
  return (
    <g>
      <path d={d} fill="#efe7d4" stroke="#efe7d4" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round"
        opacity={fantasma ? 0.35 : 1} />
      {hayImg && <defs><clipPath id={"clip-" + uid}><path d={d} /></clipPath></defs>}
      {hayImg
        ? /* ⚠ El paisaje se encuadra en LA CAJA DE LA PIEZA, no en el tablero entero.
             Estirado sobre el tablero, a América Central —que mide 62 px de los 330
             del mapa— le tocaba una tira del 19 % de la imagen y no se le veía el
             paisaje, solo un parche de color. Encuadrado en su caja, cada parte
             enseña su propio paisaje completo. */
          <image href={"assets/" + img} x={caja[0]} y={caja[1]} width={caja[2]} height={caja[3]}
            preserveAspectRatio="xMidYMid slice" clipPath={`url(#clip-${uid})`} opacity={fantasma ? 0.35 : 1} />
        : <path d={d} fill={col} opacity={fantasma ? 0.3 : 1} />}
      <path d={d} fill="none"
        stroke={veredicto ? "#2ecc8f" : puesta ? "#e8a33d" : "rgba(8,24,32,0.75)"}
        strokeWidth={veredicto || puesta ? 1.8 : 0.8} opacity={fantasma ? 0.4 : 1} />
    </g>
  );
}

function L4T2R3Puzzle({ onSolve, verifyRef, say, onClear, listo }) {
  const [cfg] = useStateG(j11R3Build);
  const [puestas, setPuestas] = useStateG({});        // id de parte -> true
  const [cartas, setCartas] = useStateG({});          // id de tarjeta -> id de parte
  const [historial, setHistorial] = useStateG([]);    // para BORRAR, uno a uno
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const boardRef = useRefG(null);
  const estado = useRefG({ puestas: {}, cartas: {} });
  estado.current = { puestas, cartas };

  const faltanPartes = J11_PARTES.filter((p) => !puestas[p.id]).length;
  const faltanCartas = cfg.tarjetas.filter((t) => !cartas[t.id]).length;

  useEffectG(() => {
    if (!listo) return;
    listo(faltanPartes > 0 ? "Encaja las tres partes"
      : faltanCartas > 0 ? "Coloca los tres países" : null);
  }, [faltanPartes, faltanCartas, listo]);

  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : {
      puede: historial.length > 0,
      fn: () => {
        setHistorial((h) => {
          const ult = h[h.length - 1];
          if (!ult) return h;
          if (ult.tipo === "parte") setPuestas((p) => { const q = { ...p }; delete q[ult.id]; return q; });
          else setCartas((c) => { const q = { ...c }; delete q[ult.id]; return q; });
          return h.slice(0, -1);
        });
      },
    });
    return () => { if (onClear) onClear(null); };
  }, [historial, verificado, onClear]);

  function aCoordenadasDelTablero(e) {
    const r = boardRef.current.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * J11_MUNDO_W, ((e.clientY - r.top) / r.height) * J11_MUNDO_H];
  }
  function onDownPieza(id, tipo, e) {
    if (verificado) return;
    e.preventDefault();
    // Tocar algo ya puesto lo devuelve a la bandeja (regla 19).
    if (tipo === "parte" && puestas[id]) {
      setPuestas((p) => { const q = { ...p }; delete q[id]; return q; });
      setHistorial((h) => h.filter((x) => !(x.tipo === "parte" && x.id === id)));
      return;
    }
    // Un país ya colocado se puede VOLVER A ARRASTRAR: sale de su ranura y viaja con
    // el dedo, así que se corrige llevándolo a otra ranura sin pasar por la bandeja.
    // Si se suelta fuera del tablero, vuelve a la bandeja él solo. Antes, tocarlo lo
    // devolvía a la bandeja de golpe y había que volver a arrastrarlo desde abajo.
    if (tipo === "carta" && cartas[id]) {
      setCartas((c) => { const q = { ...c }; delete q[id]; return q; });
      setHistorial((h) => h.filter((x) => !(x.tipo === "carta" && x.id === id)));
      setArrastre({ id, tipo, x: e.clientX, y: e.clientY });
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      return;
    }
    setArrastre({ id, tipo, x: e.clientX, y: e.clientY });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function onMoveGlobal(e) {
    if (!arrastre) return;
    setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a));
  }
  function onUpGlobal(e) {
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    const r = boardRef.current.getBoundingClientRect();
    const dentro = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    if (!dentro) return;
    const [bx, by] = aCoordenadasDelTablero(e);
    if (a.tipo === "parte") {
      const caja = J11_PIEZA_CAJA[a.id];
      const cx = caja[0] + caja[2] / 2, cy = caja[1] + caja[3] / 2;
      if (Math.hypot(bx - cx, by - cy) <= J11_SNAP + Math.max(caja[2], caja[3]) * 0.25) {
        setPuestas((p) => ({ ...p, [a.id]: true }));
        setHistorial((h) => h.concat([{ tipo: "parte", id: a.id }]));
      }
      return;
    }
    // Una tarjeta solo se posa sobre una parte YA ENCAJADA.
    // ⚠ SE MIRA LA FORMA, NO LA CAJA. La caja de América del Norte baja hasta por
    // debajo de América Central (el rectángulo que la envuelve se traga el istmo),
    // así que comparando cajas una tarjeta soltada sobre Centroamérica se iba a
    // Norteamérica. Con elementFromPoint se acierta lo que el chico ve.
    const bajoElDedo = document.elementFromPoint(e.clientX, e.clientY);
    const grupo = bajoElDedo && bajoElDedo.closest ? bajoElDedo.closest("[data-qa^=parte-]") : null;
    // Soltar encima de una tarjeta YA posada cuenta como soltarla en la parte de esa
    // tarjeta: si no, apilar dos en la misma parte no acertaba nada y el chico se
    // quedaba sin saber por qué no se pegaba.
    const grupoCarta = bajoElDedo && bajoElDedo.closest ? bajoElDedo.closest("[data-qa^=carta-]") : null;
    // También vale soltarla sobre la RANURA (la placa con el nombre de la parte).
    const grupoRan = bajoElDedo && bajoElDedo.closest ? bajoElDedo.closest("[data-qa^=ranura-]") : null;
    const idSobre = grupo ? grupo.getAttribute("data-qa").replace("parte-", "")
      : grupoRan ? grupoRan.getAttribute("data-qa").replace("ranura-", "")
      : grupoCarta ? estado.current.cartas[grupoCarta.getAttribute("data-qa").replace("carta-", "")] || null
      : null;
    const sobre = J11_PARTES.find((p) => p.id === idSobre && estado.current.puestas[p.id]);
    // ⚠ El bocadillo de esta ronda NO CAMBIA (lo pidió la autora): nada de avisos
    // sueltos. Que la parte deba estar encajada antes ya lo dice el bocadillo fijo.
    if (!sobre) return;
    setCartas((c) => ({ ...c, [a.id]: sobre.id }));
    setHistorial((h) => h.concat([{ tipo: "carta", id: a.id }]));
    if (say) say(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (onClear) onClear(null);
    const p = estado.current.puestas, c = estado.current.cartas;
    const partesOk = J11_PARTES.filter((x) => p[x.id]).length;
    const cartasOk = cfg.tarjetas.filter((t) => c[t.id] === t.parte).length;
    const gana = partesOk + cartasOk;                 // +1 por elemento: 3 + 3 = 6 ⭐
    setTimeout(() => {
      onSolve(partesOk === 3 && cartasOk === 3, {
        emoji: "🧩", a: "Armar América y colocar sus países",
        userAnswer: cfg.tarjetas.map((t) => t.pais + " → " + (c[t.id] ? (J11_PARTES.find((x) => x.id === c[t.id]) || {}).n : "sin colocar")).join(" · "),
        correctAnswer: cfg.tarjetas.map((t) => t.pais + " → " + (J11_PARTES.find((x) => x.id === t.parte) || {}).n).join(" · "),
      }, gana);
    }, 2000);
  }
  verifyRef.current = verificar;

  const BW = J11_MUNDO_W, BH = J11_MUNDO_H;
  // ⚠ El tablero se dibuja a tamaño 1. El viewBox no cambia, así que las
  // piezas siguen encajando igual. Es la ronda con MENOS aire del tema (enunciado +
  // tablero + bandeja + pie): no subir sin volver a pasar espacios-l4t2.js, porque lo
  // primero que se rompe es el enunciado subiéndose al bloque RONDA: a 1.04 se rompía
  // ya en los tres viewports, con la bandeja llena (las 4 piezas + los 3 países
  // ocupan DOS filas, no una).
  const ESC3 = 1.06;
  const enBandeja = cfg.orden.filter((id) => (J11_PARTES.some((p) => p.id === id) ? !puestas[id] : true));

  return (
    <div onPointerMove={onMoveGlobal} onPointerUp={onUpGlobal} onPointerCancel={() => setArrastre(null)}
      style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, touchAction: "none" }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Arma el continente americano y pon cada país en su región.
      </div>

      {/* ── el tablero ── */}
      <svg ref={boardRef} width={Math.round(BW * ESC3)} height={Math.round(BH * ESC3)} viewBox={`0 0 ${BW} ${BH}`}
        style={{ display: "block", borderRadius: 10, background: "#14364b", border: "1.5px solid rgba(79,216,255,0.35)" }}>
        <path d={J11_MUNDO_RESTO} fill="#43555f" stroke="#2b3b44" strokeWidth="0.6" />
        {/* El hueco: la silueta de cada parte, apagada, para saber dónde va */}
        {J11_PARTES.map((p) => (
          !puestas[p.id] && <path key={"h" + p.id} data-qa={"hueco-" + p.id} d={J11_PIEZA[p.id]} fill="rgba(0,0,0,0.3)"
            stroke="rgba(255,255,255,0.3)" strokeWidth="1" strokeDasharray="4 3" />
        ))}
        {J11_PARTES.map((p) => {
          if (!puestas[p.id]) return null;
          return (
            <g key={p.id} data-qa={"parte-" + p.id} onPointerDown={(e) => onDownPieza(p.id, "parte", e)} style={{ cursor: verificado ? "default" : "pointer" }}>
              {/* ⚠ Zona de agarre ANCHA Y CON LA FORMA de la parte. Sin ella, soltar
                  una tarjeta en el mar entre dos islas del Caribe no acertaba nada y
                  el chico se quedaba sin saber por qué no se pegaba. No se ve: solo
                  ensancha unos píxeles lo que cuenta como "encima de esta parte". */}
              <path d={J11_PIEZA[p.id]} fill="rgba(0,0,0,0.001)" stroke="rgba(0,0,0,0.001)"
                strokeWidth={22} strokeLinejoin="round" strokeLinecap="round" style={{ pointerEvents: "all" }} />
              <J11Pieza d={J11_PIEZA[p.id]} uid={"b-" + p.id} img={p.img} col={p.col} caja={J11_PIEZA_CAJA[p.id]} puesta veredicto={verificado} />
            </g>
          );
        })}
        {/* las tarjetas posadas */}
        {cfg.tarjetas.map((t) => {
          const destino = cartas[t.id];
          if (!destino) return null;
          const A = J11_PARTE_ANCLA[destino];
          const i = cfg.tarjetas.filter((x) => cartas[x.id] === destino).indexOf(t);
          const ok = verificado && destino === t.parte;
          const mal = verificado && destino !== t.parte;
          return (
            <g key={t.id} data-qa={"carta-" + t.id} transform={`translate(${A.x}, ${A.t + 28 + i * 13})`}
              onPointerDown={(e) => onDownPieza(t.id, "carta", e)} style={{ cursor: verificado ? "default" : "pointer" }}>
              <rect x={-43} y={-6} width={86} height={12} rx={5}
                fill={ok ? "#2ecc8f" : mal ? "#ff6b6b" : "#e8a33d"} stroke="rgba(0,0,0,0.5)" strokeWidth="0.8" />
              <text y={2.9} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 7.5, fill: "#06303f", pointerEvents: "none" }}>{t.pais}</text>
            </g>
          );
        })}
        {/* ⚠ AL FALLAR SE REVELA LA CORRECTA SIN BORRAR LO QUE ELIGIÓ EL CHICO (regla 6).
            El país mal colocado se queda en rojo donde él lo puso, y además aparece su
            sombra verde en la ranura a la que SÍ pertenecía. Antes solo se ponía rojo:
            se enteraba de que estaba mal, pero no de cuál era la respuesta. */}
        {verificado && cfg.tarjetas.filter((t) => cartas[t.id] !== t.parte).map((t) => {
          const A = J11_PARTE_ANCLA[t.parte];
          const puestasAhi = cfg.tarjetas.filter((x) => cartas[x.id] === t.parte).length;
          const entreSombras = cfg.tarjetas.filter((x) => cartas[x.id] !== x.parte && x.parte === t.parte).indexOf(t);
          const i = puestasAhi + entreSombras;
          return (
            <g key={"f" + t.id} data-qa={"correcta-" + t.id} style={{ pointerEvents: "none" }}
              transform={`translate(${A.x}, ${A.t + 28 + i * 13})`}>
              <rect x={-43} y={-6} width={86} height={12} rx={5}
                fill="rgba(46,204,143,0.2)" stroke="#2ecc8f" strokeWidth="1.1" strokeDasharray="3 2" />
              <text y={2.9} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 7.5, fill: "#9ff0cd" }}>{t.pais}</text>
            </g>
          );
        })}

        {/* Las tres ranuras, desde el principio: el nombre ya no sale solo al verificar. */}
        {J11_PARTES.map((p) => {
          const A = J11_PARTE_ANCLA[p.id];
          return (
            <g key={"ran" + p.id} data-qa={"ranura-" + p.id}>
              <rect x={A.x - 43} y={A.t} width={86} height={20} rx={7}
                fill="rgba(4,22,32,0.5)" stroke={puestas[p.id] ? "rgba(79,216,255,0.5)" : "rgba(255,255,255,0.2)"} strokeWidth="0.9" />
              {A.n.map((ln, k) => (
                <text key={k} x={A.x} y={A.t + 8.5 + k * 8.8} textAnchor="middle"
                  style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 7.5, fill: puestas[p.id] ? "#cfe9f5" : "rgba(207,233,245,0.55)", pointerEvents: "none" }}>
                  {ln}
                </text>
              ))}
            </g>
          );
        })}
      </svg>

      {/* ── la bandeja ── */}
      {/* ⚠ 76 y no 92: el cuadro celeste del enunciado cuesta ~17 px de alto y esta
          ronda era la única sin aire — el enunciado se subía contra el bloque RONDA en
          los tres viewports. Las piezas miden 62 de alto, así que 76 las deja holgadas.
          ⚠ EN JSX UN COMENTARIO VA ENTRE LLAVES. Sin ellas se pinta en pantalla: paso
          aquí mismo y el texto empujó el tablero hasta deformar la ronda entera. */}
      <div data-qa="bandeja" style={{ width: 452, minHeight: 76, display: "flex", alignItems: "center", justifyContent: "center", gap: 8, flexWrap: "wrap" }}>
        {enBandeja.map((id) => {
          const P = J11_PARTES.find((p) => p.id === id);
          const caja = J11_PIEZA_CAJA[id], d = J11_PIEZA[id];
          if (!caja || !d) return null;
          // ⚠ CADA PIEZA SE ESCALA A LA MISMA ALTURA, no con un factor común. Con un
          // factor fijo, Nueva Zelanda salía de 10 px —imposible de agarrar y, peor,
          // invisible: la intrusa dejaba de ser una decisión y pasaba a ser una
          // trampa. Y el ancho se limita aparte, porque América del Norte es tan
          // apaisada que a la misma altura no cabría en la bandeja.
          const m = 5, ALTO = 62, ANCHO = 168;
          const k = Math.min(ALTO / (caja[3] + 2 * m), ANCHO / (caja[2] + 2 * m));
          return (
            <svg key={id} data-qa={"bandeja-" + id} width={(caja[2] + 2 * m) * k} height={(caja[3] + 2 * m) * k}
              viewBox={`${caja[0] - m} ${caja[1] - m} ${caja[2] + 2 * m} ${caja[3] + 2 * m}`}
              onPointerDown={(e) => onDownPieza(id, "parte", e)}
              style={{ display: "block", cursor: verificado ? "default" : "grab", opacity: arrastre && arrastre.id === id ? 0.3 : 1 }}>
              <path d={d} fill="#efe7d4" stroke="#efe7d4" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
              <path d={d} fill={P.col} stroke="rgba(8,24,32,0.75)" strokeWidth="0.8" />
            </svg>
          );
        })}
        {/* Colocado todo, la bandeja no se queda en blanco: lo pidió la autora.
            ⚠ NI VERDE NI ROJO: todavía no hay veredicto (regla 20). Va en el dorado
            del juego, que solo dice "ya está, puedes verificar". */}
        {enBandeja.length === 0 && faltanCartas === 0 && !verificado && (
          <div data-qa="listo" style={{ padding: "7px 18px", borderRadius: 10, background: "rgba(0,0,0,0.35)", border: "1.5px solid rgba(252,233,168,0.55)", color: "#fce9a8", fontFamily: "var(--ed-font-display)", fontWeight: 900, fontSize: 15, letterSpacing: 0.5 }}>
            ¡Listo!
          </div>
        )}
        {cfg.tarjetas.filter((t) => !cartas[t.id]).map((t) => (
          <div key={t.id} data-qa={"chip-" + t.id} onPointerDown={(e) => onDownPieza(t.id, "carta", e)}
            style={{ padding: "6px 11px", borderRadius: 8, background: "rgba(0,0,0,0.4)", border: "1.5px solid rgba(242,194,96,0.6)", color: "#fce9a8", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, cursor: verificado ? "default" : "grab", opacity: arrastre && arrastre.id === t.id ? 0.3 : 1 }}>
            {t.pais}
          </div>
        ))}
      </div>


      {/* la pieza que viaja con el dedo */}
      {arrastre && (() => {
        const P = J11_PARTES.find((p) => p.id === arrastre.id);
        const T = cfg.tarjetas.find((t) => t.id === arrastre.id);
        if (T) {
          return (
            <PortalToBody>
              <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", padding: "6px 11px", borderRadius: 8, background: "#e8a33d", color: "#06303f", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, boxShadow: "0 6px 18px rgba(0,0,0,0.45)" }}>{T.pais}</div>
            </PortalToBody>
          );
        }
        const caja = J11_PIEZA_CAJA[arrastre.id], d = J11_PIEZA[arrastre.id];
        if (!caja || !d) return null;
        const m = 5;
        return (
          <PortalToBody>
            <svg width={caja[2] + 2 * m} height={caja[3] + 2 * m}
              viewBox={`${caja[0] - m} ${caja[1] - m} ${caja[2] + 2 * m} ${caja[3] + 2 * m}`}
              style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", filter: "drop-shadow(0 8px 20px rgba(0,0,0,0.5))" }}>
              <path d={d} fill="#efe7d4" stroke="#efe7d4" strokeWidth={8} strokeLinejoin="round" strokeLinecap="round" />
              <path d={d} fill={P.col} stroke="rgba(8,24,32,0.75)" strokeWidth="0.8" />
            </svg>
          </PortalToBody>
        );
      })()}
    </div>
  );
}

// ── Las tres rondas del tema ────────────────────────────────────────────────
const L4T2_ROUNDS = [
  { C: L4T2R1Globo, max: 2, verify: true, bubble: "Arrastra la línea\nhasta su lugar." },
  { C: L4T2R2Andes, max: 4, verify: true, bubble: "Sigue las montañas\nde arriba abajo." },
  { C: L4T2R3Puzzle, max: 6, verify: true, bubble: "Primero las piezas,\ndespués los países." },
];

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ LIBRO 8 · TEMA 4 · "Las Américas y su geografía"                           ║
// ║ Edad objetivo: 12 años (la fija la autora).                                ║
// ║ D.C.D. CS.4.2.7 · CS.4.2.8                                                 ║
// ║ Material: libro pp. 94-98 + cuaderno pp. 63-65.                            ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos distintos — y ninguno repite los del Libro 4:           ║
// ║   R1 "El mapa que se rotula"   — COLOCAR rótulos sobre un mapa             ║
// ║   R2 "La balanza de los récords" — VOLCAR una balanza                      ║
// ║   R3 "Infla la burbuja"        — ESTIRAR hasta una magnitud                ║
// ║                                                                            ║
// ║ ⭐ 3 + 3 + 3 = **9 máximo**.                                                ║
// ║                                                                            ║
// ║ ⚠ NINGUNA CIFRA ESTÁ INVENTADA: todas salen de las pp. 94-98.              ║
// ║ ⚠ Fuera a propósito: los mapas físicos de las pp. 94-96 (imágenes con      ║
// ║ copyright), el gráfico del FMI y el QR de la p. 98, y la foto de los dos   ║
// ║ estudiantes de la p. 98 (personas reales).                                 ║
// ║                                                                            ║
// ║ ⚠ EL MAPA SALE DE NATURAL EARTH (.planning/gen-mapas-l8.js) y sus          ║
// ║ chinchetas del centro de la geometría real de cada accidente, comprobado   ║
// ║ una por una con .planning/comprobar-pines-l8.js. Nunca a ojo.              ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ══════════════════════════════════════════════════════════════════
// R1 · "El mapa que se rotula" — COLOCAR rótulos sobre un mapa.
//
// Mapa de América con el relieve sombreado y los ríos trazados. Seis chinchetas
// vacías y seis rótulos en la bandeja: se arrastra cada uno a su chincheta.
//
// ⚠ SE RESUELVE MIRANDO (regla 18): la chincheta de un río cae sobre un río
//   pintado y la de una cordillera sobre una cresta. No hay que recordar nada.
// ⚠ TODO SE PUEDE QUITAR (regla 19): tocar un rótulo puesto lo devuelve a la
//   bandeja; BORRAR saca el último colocado, uno a uno.
// ⚠ NADA VERDE NI ROJO ANTES DE VERIFICAR (regla 20): puesto = ÁMBAR.
// ══════════════════════════════════════════════════════════════════

// El alto del mapa en el carril: 462 menos el enunciado, los huecos, la bandeja
// y el pie. Si se toca uno, hay que volver a repartir.
// ── El enunciado del Libro 8, en su cuadro celeste ─────────────────────────
// Lo pidió la autora el 2026-12-01. Las rondas del Libro 4 lo llevan como texto
// suelto; este tema lo lleva en cuadro, así que **no se uniforman entre sí**: son
// libros con edades distintas y cada uno lleva su registro (ya está avisado en el
// CLAUDE.md del juego).
// ⚠ El cuadro se encoge al texto (inline-block) en vez de ocupar los 452 de
//   ancho: con caja a todo lo ancho, un enunciado corto deja dos aletas vacías.
function L8Enunciado({ children }) {
  return (
    <div style={{ width: 452, display: "flex", justifyContent: "center" }}>
      <div data-qa="enunciado" style={{
        display: "inline-block", maxWidth: 452, boxSizing: "border-box",
        padding: "7px 16px", borderRadius: 12,
        border: "2px solid #4fd8ff", background: "rgba(79,216,255,0.16)",
        boxShadow: "inset 0 1px 0 rgba(255,255,255,0.12)",
        textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700,
        fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
      }}>{children}</div>
    </div>
  );
}
// Alto del mapa dentro del carril de 462. La cuenta del peor caso (bandeja con
// los seis rótulos, que ocupan DOS filas, + pie escrito tras verificar):
//   enunciado 34 + 10 + MAPA + 10 + bandeja 62 = 116 + MAPA.
// Con 330 quedan 446 de 462. Antes estaba en 266 y dejaba una franja muerta
// debajo del mapa que la autora señaló el 2026-12-01.
// ⚠ Si se toca el enunciado o la bandeja, rehacer esta cuenta y volver
//   a pasar espacios-l8t4.js en los tres viewports (el estado más alto es
//   "R1 sin colocar").
const J11_L8_MAPA_H = 330;
const J11_L8_MAPA_W = Math.round((J11_L8_MAPA.w * J11_L8_MAPA_H) / J11_L8_MAPA.h);

// Los 18 rótulos del banco, con el nombre que ve el chico (el del libro) y el
// grupo del que sale. La clave enlaza con la chincheta de mapas-l8-generados.js.
const J11_L8_ROTULOS = [
  { k: "rocosas", n: "Montañas Rocosas", g: "relieve" },
  { k: "andes", n: "Cordillera de los Andes", g: "relieve" },
  { k: "sierraMadre", n: "Sierra Madre", g: "relieve" },
  { k: "patagonia", n: "Meseta de la Patagonia", g: "relieve" },
  { k: "misisipi", n: "Misisipi", g: "rios" },
  { k: "amazonas", n: "Amazonas", g: "rios" },
  { k: "orinocoRio", n: "Orinoco", g: "rios" },
  { k: "parana", n: "Paraná", g: "rios" },
  { k: "michigan", n: "Lago Michigan", g: "lagos" },
  { k: "superior", n: "Lago Superior", g: "lagos" },
  { k: "titicaca", n: "Lago Titicaca", g: "lagos" },
  { k: "mckinley", n: "Monte McKinley", g: "cumbres" },
  { k: "aconcagua", n: "Aconcagua", g: "cumbres" },
  { k: "tajumulco", n: "Tajumulco", g: "cumbres" },
  { k: "atlantico", n: "Océano Atlántico", g: "aguas" },
  { k: "pacifico", n: "Océano Pacífico", g: "aguas" },
  { k: "artico", n: "Océano Ártico", g: "aguas" },
  { k: "caribe", n: "Mar Caribe", g: "aguas" },
];

// ⚠ PAREJAS QUE NO PUEDEN COINCIDIR en una partida: sus PASTILLAS se pisarían.
//   La lista la calcula el generador midiendo la huella real del rótulo (dos
//   rótulos de alto, por el revelado), no la distancia entre los puntos — medir
//   los puntos dejó pasar Sierra Madre sobre el Misisipi, que destapó
//   espacios-l8t4.js. Si cambia el banco o el tamaño de la pastilla, se vuelve a
//   generar y la lista se actualiza sola.
const J11_L8_CHOCAN = J11_L8_MAPA.choques;
// Recorta un valor a un tramo. Para que las pastillas del mapa no se salgan.
const j11L8Dentro = (v, min, max) => Math.max(min, Math.min(max, v));
const J11_L8_R1_KEY = "j11-l8t4-r1";
const J11_L8_GRUPOS = ["relieve", "rios", "lagos", "cumbres", "aguas"];

function j11L8R1Build() {
  const chocan = (a, b) => J11_L8_CHOCAN.some(([x, y]) => (x === a && y === b) || (x === b && y === a));
  const limpio = (set) => !set.some((p, i) => set.some((q, j) => j > i && chocan(p.k, q.k)));

  // Uno de cada grupo (cinco) + un sexto de cualquiera: así la partida siempre
  // mezcla relieve, ríos, lagos, cumbres y aguas, nunca seis ríos seguidos.
  // ⚠ No vale ir eligiendo de uno en uno y descartar lo que choque: con 18
  //   parejas prohibidas se llega a callejones sin salida. Se arma el conjunto
  //   entero y se vuelve a tirar si alguna pareja se pisa; la primera opción de
  //   cada grupo es siempre la menos reciente, así que el anti-repetición manda
  //   salvo que no haya forma.
  let elegidos = null;
  for (let intento = 0; intento < 120 && !elegidos; intento++) {
    const set = [];
    J11_L8_GRUPOS.forEach((g) => {
      const pool = J11_L8_ROTULOS.filter((r) => r.g === g);
      const idx = j11PickIdx(pool, pool.length, J11_L8_R1_KEY + "-" + g);
      // En el primer intento, la menos reciente; en los siguientes, cualquiera
      // de las dos menos recientes, para poder salir del atasco.
      const i = intento === 0 ? idx[0] : idx[Math.floor(Math.random() * Math.min(2, idx.length))];
      set.push(pool[i]);
    });
    const resto = j11Shuffle(J11_L8_ROTULOS.filter((r) => !set.some((e) => e.k === r.k)));
    const sexto = resto.find((r) => limpio(set.concat([r])));
    if (sexto && limpio(set)) elegidos = set.concat([sexto]);
  }
  // Red de seguridad: si en 120 intentos no sale un conjunto limpio (no debería
  // pasar nunca), se juega con cinco rótulos antes que con dos pisados.
  if (!elegidos) {
    elegidos = [];
    J11_L8_GRUPOS.forEach((g) => {
      const pool = J11_L8_ROTULOS.filter((r) => r.g === g);
      const cand = pool.find((r) => limpio(elegidos.concat([r])));
      if (cand) elegidos.push(cand);
    });
  }

  // Cap = banco del grupo menos 1: con cap = banco la bolsa se vacía y el
  // anti-repetición deja de serlo (regla del repo).
  J11_L8_GRUPOS.forEach((g) => {
    const pool = J11_L8_ROTULOS.filter((r) => r.g === g);
    const e = elegidos.find((x) => x.g === g);
    if (e) j11Commit(J11_L8_R1_KEY + "-" + g, [pool.findIndex((p) => p.k === e.k)], pool.length - 1);
  });
  return j11Shuffle(elegidos);
}

function L8T4R1Mapa({ onSolve, verifyRef, say, onClear, listo }) {
  const [rotulos] = useStateG(j11L8R1Build);
  const [puesto, setPuesto] = useStateG({});     // clave de chincheta -> clave de rótulo
  const [orden, setOrden] = useStateG([]);       // para que BORRAR saque el último
  const [enMano, setEnMano] = useStateG(null);   // rótulo levantado (respaldo táctil)
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const svgRef = useRefG(null);

  const colocados = Object.keys(puesto).length;
  const faltan = rotulos.length - colocados;

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta colocar " + faltan : null));
  }, [faltan, verificado, listo]);

  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : { puede: orden.length > 0, fn: quitarUltimo });
  }, [orden, verificado, onClear]);

  function quitarUltimo() {
    if (!orden.length) return;
    const ultima = orden[orden.length - 1];
    setOrden((o) => o.slice(0, -1));
    setPuesto((p) => { const o = {}; Object.keys(p).forEach((k) => { if (k !== ultima) o[k] = p[k]; }); return o; });
    if (say) say(null);
  }

  // ⚠ El lienzo va escalado con transform: scale(), así que un píxel de pantalla
  //   NO es un píxel del dibujo: todo pasa por el rect real del SVG.
  function enMapa(clientX, clientY) {
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: ((clientX - r.left) / r.width) * J11_L8_MAPA.w,
      y: ((clientY - r.top) / r.height) * J11_L8_MAPA.h,
    };
  }
  // Chincheta libre más cercana al punto, dentro de 26 px del mapa.
  function chinchetaEn(clientX, clientY) {
    const p = enMapa(clientX, clientY);
    let mejor = null, mejorD = 26;
    rotulos.forEach((r) => {
      const pin = J11_L8_MAPA.pines[r.k];
      if (!pin) return;
      const d = Math.hypot(pin.x - p.x, pin.y - p.y);
      if (d < mejorD) { mejorD = d; mejor = r.k; }
    });
    return mejor;
  }

  function soltarEn(clave, destino) {
    if (!destino) { if (say) say(null); return; }
    setPuesto((p) => {
      const o = {};
      // Un rótulo vive en una sola chincheta, y una chincheta sostiene un solo
      // rótulo: si cualquiera de los dos estaba ocupado, se libera.
      Object.keys(p).forEach((k) => { if (k !== destino && p[k] !== clave) o[k] = p[k]; });
      o[destino] = clave;
      return o;
    });
    setOrden((o) => o.filter((k) => k !== destino).concat(destino));
    if (say) say(null);
  }

  function tomar(clave, e) {
    if (verificado) return;
    e.preventDefault();
    setEnMano(clave);
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, clave, desde: null });
    const R = rotulos.find((r) => r.k === clave);
    if (say && R) say("En la mano:\n" + R.n);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) { if (arrastre) setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a)); }
  function soltar(e) {
    if (!arrastre) return;
    // ⚠ Si el rótulo salió de una chincheta y el dedo NO se movió, es un TOQUE
    //   seco: el rótulo se queda en la mano y vuelve a la bandeja. Sin esto, la
    //   chincheta de origen queda debajo del dedo al soltar y se lo traga otra
    //   vez, así que no habría forma de quitar un rótulo tocándolo.
    const quieto = arrastre.desde && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) < 7;
    const destino = quieto ? null : chinchetaEn(e.clientX, e.clientY);
    soltarEn(arrastre.clave, destino);
    setArrastre(null);
    if (destino) setEnMano(null);
  }

  // Una chincheta OCUPADA se puede volver a arrastrar: el rótulo se despega y
  // viaja con el dedo, así que se MUEVE de una chincheta a otra sin pasar por la
  // bandeja (lo pidió la autora el 2026-12-01). Si se suelta fuera de toda
  // chincheta vuelve a la bandeja, en la mano — y un toque seco (bajar y subir
  // en el sitio) cae justo en ese caso, que es el respaldo táctil de siempre.
  function tocarChincheta(clave, e) {
    if (verificado) return;
    if (puesto[clave]) {
      const vuelve = puesto[clave];
      setPuesto((p) => { const o = {}; Object.keys(p).forEach((k) => { if (k !== clave) o[k] = p[k]; }); return o; });
      setOrden((o) => o.filter((k) => k !== clave));
      setEnMano(vuelve);
      if (e) {
        setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, clave: vuelve, desde: clave });
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      }
      const R = rotulos.find((r) => r.k === vuelve);
      if (say && R) say("En la mano:\n" + R.n);
      return;
    }
    if (enMano) { soltarEn(enMano, clave); setEnMano(null); }
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = rotulos.filter((r) => puesto[r.k] === r.k).length;
    // ⭐ una por cada dos rótulos acertados: 6 rótulos -> 3 ⭐.
    const ganadas = Math.floor(bien / 2);
    setTimeout(() => {
      onSolve(bien === rotulos.length, {
        emoji: "🗺️", a: "Dónde va cada nombre en el mapa de América",
        userAnswer: rotulos.map((r) => r.n + (puesto[r.k] === r.k ? " (bien)" : " (fuera de sitio)")).join(" · "),
        correctAnswer: rotulos.map((r) => r.n).join(" · "),
      }, ganadas);
    }, 1800);
  }
  verifyRef.current = verificar;

  const enBandeja = rotulos.filter((r) => !Object.values(puesto).includes(r.k));

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Pon cada nombre en su lugar del mapa.
      </div>

      <svg ref={svgRef} data-qa="mapa" width={J11_L8_MAPA_W} height={J11_L8_MAPA_H}
        viewBox={`0 0 ${J11_L8_MAPA.w} ${J11_L8_MAPA.h}`}
        onPointerMove={mover} onPointerUp={soltar}
        style={{ touchAction: "none", borderRadius: 14, border: "1.5px solid rgba(242,194,96,0.45)", background: "#0f2a5e" }}>
        <path d={J11_L8_MAPA.tierra} fill="#d9d0b2" stroke="#9c8f6d" strokeWidth="0.5" />
        {/* El RELIEVE y los RÍOS van pintados porque son la pista: sin ellos la
            ronda pediría memoria en vez de lectura del mapa (regla 18). */}
        {Object.keys(J11_L8_MAPA.relieve).map((k) => (
          <path key={k} d={J11_L8_MAPA.relieve[k]} fill="#9c8257" opacity="0.5" />
        ))}
        {Object.keys(J11_L8_MAPA.rios).map((k) => (
          <path key={k} d={J11_L8_MAPA.rios[k]} fill="none" stroke="#2f8fd6" strokeWidth="1.6" strokeLinecap="round" />
        ))}
        {Object.keys(J11_L8_MAPA.lagos).map((k) => (
          <path key={k} d={J11_L8_MAPA.lagos[k]} fill="#2f8fd6" />
        ))}

        {rotulos.map((r) => {
          const pin = J11_L8_MAPA.pines[r.k];
          if (!pin) return null;
          const ocupada = puesto[r.k];
          const acierto = verificado && ocupada === r.k;
          const fallo = verificado && ocupada && ocupada !== r.k;
          const vacia = verificado && !ocupada;
          // Ámbar mientras se juega; verde/rojo SOLO al verificar (regla 20).
          const col = acierto ? "#2ecc8f" : fallo ? "#ff6b6b" : ocupada ? "#f2c260" : "rgba(255,255,255,0.55)";
          const puesta = rotulos.find((x) => x.k === ocupada);
          // ⚠ La PASTILLA se mete dentro del mapa aunque la chincheta esté al
          //   borde: centrada en el punto, al Océano Atlántico (x=389) se le
          //   salía media palabra por la derecha y al revelado de los Andes
          //   (y=411) se le cortaba el borde de abajo. Se recorta la posición,
          //   no el texto — el desplazamiento es de pocos píxeles y la
          //   chincheta sigue quedando debajo de su pastilla.
          const px = j11L8Dentro(pin.x, 48, J11_L8_MAPA.w - 48);
          const pyAlto = j11L8Dentro(pin.y, 23, J11_L8_MAPA.h);
          const pyBajo = j11L8Dentro(pin.y, 0, J11_L8_MAPA.h - 31);
          return (
            <g key={r.k} data-qa="chincheta" data-k={r.k}
              onPointerDown={(e) => { e.stopPropagation(); tocarChincheta(r.k, e); }}
              onPointerMove={(e) => { e.stopPropagation(); mover(e); }}
              onPointerUp={(e) => { e.stopPropagation(); soltar(e); }}
              style={{ cursor: verificado ? "default" : (ocupada ? "grab" : "pointer") }}>
              <circle cx={pin.x} cy={pin.y} r={13} fill="transparent" />
              <circle cx={pin.x} cy={pin.y} r={ocupada ? 5.5 : 5} fill={col} stroke="#0b1430" strokeWidth="1.4" />
              {ocupada && (
                <g transform={`translate(${px}, ${pyAlto - 10})`}>
                  <rect x={-46} y={-11} width={92} height={16} rx={8} fill={col} />
                  <text x={0} y={1} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8, fill: "#06303f", pointerEvents: "none" }}>
                    {puesta ? puesta.n : ""}
                  </text>
                </g>
              )}
              {/* ⚠ Al revelar, la correcta GRITA (regla 33): verde sólido bajo la
                  chincheta, sin borrar lo que puso el chico, que sigue arriba. */}
              {(fallo || vacia) && (
                <g transform={`translate(${px}, ${pyBajo + 13})`}>
                  <rect x={-46} y={0} width={92} height={16} rx={8} fill="#2ecc8f" />
                  <text x={0} y={12} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8, fill: "#06381f", pointerEvents: "none" }}>
                    {r.n}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Bandeja de rótulos. ⚠ 410 y no 452: a 452 el rótulo del extremo
          izquierdo pisa el nombre de la guía, que acaba en x=228. */}
      <div data-qa="bandeja" style={{ width: 410, minHeight: 44, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "center" }}>
        {/* ⚠ La bandeja vacía NO se queda muda. Al colocar el último rótulo el
            hueco se quedaba en blanco y no se veía que ya tocaba seguir; lo pidió
            la autora el 2026-12-01 ("debería verse algo así como de listo").
            Ocupa el mismo sitio que ocupaban los rótulos, así que no mueve nada.
            ⚠ Es un AVISO, no una corrección: no dice si están bien puestos. */}
        {!verificado && enBandeja.length === 0 && (
          <div data-qa="bandeja-lista" style={{
            padding: "6px 16px", borderRadius: 999, background: "rgba(242,194,96,0.16)",
            border: "1.5px solid rgba(242,194,96,0.6)", fontFamily: "var(--ed-font-ui)",
            fontWeight: 800, fontSize: 12, color: "#fce9a8", whiteSpace: "nowrap",
          }}>Ya están todos. Pulsa ¡VERIFICAR!</div>
        )}
        {enBandeja.map((r) => (
          <div key={r.k} data-qa="rotulo"
            onPointerDown={(e) => tomar(r.k, e)} onPointerMove={mover} onPointerUp={soltar}
            style={{
              touchAction: "none", userSelect: "none", cursor: verificado ? "default" : "grab",
              padding: "5px 11px", borderRadius: 999,
              background: enMano === r.k ? "linear-gradient(180deg,#ffe29a,#f2c260)" : "rgba(0,0,0,0.38)",
              border: "1.5px solid rgba(242,194,96,0.6)",
              boxShadow: enMano === r.k ? "0 0 0 3px rgba(255,255,255,0.75)" : "none",
              fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11,
              color: enMano === r.k ? "#3a2608" : "#fce9a8", whiteSpace: "nowrap",
            }}>{r.n}</div>
        ))}
      </div>

      {arrastre && (() => {
        const R = rotulos.find((x) => x.k === arrastre.clave);
        if (!R) return null;
        return (
          <PortalToBody>
            <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", padding: "5px 11px", borderRadius: 999, background: "linear-gradient(180deg,#ffe29a,#f2c260)", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, color: "#3a2608", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
              {R.n}
            </div>
          </PortalToBody>
        );
      })()}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "La balanza de los récords" — VOLCAR una balanza.
//
// Tres balanzas, cada una con dos fichas de datos. Se vuelca cada una hacia el
// lado que gana en lo que pide su rótulo. UNA SOLA JUGADA: se completan las tres
// y se verifica una vez (regla 8).
//
// ⚠ SE RESUELVE MIRANDO (regla 18): la cifra está en la ficha. No es elegir a
//   ciegas, es leer dos números.
// ⚠ CUIDADO CON EL SENTIDO: en mortalidad infantil gana el MÁS BAJO, y el
//   rótulo lo dice con todas las letras.
// ⚠ Todas las cifras son de las pp. 94-98. Ninguna inventada (regla 10).
// ══════════════════════════════════════════════════════════════════

const J11_L8_DUELOS = [
  { t: "el río más largo", a: { n: "Misisipi", v: "3 780 km" }, b: { n: "Amazonas", v: "6 992 km" }, gana: "b" },
  { t: "el lago más grande", a: { n: "Lago Superior", v: "82 103 km²" }, b: { n: "Lago Titicaca", v: "8 372 km²" }, gana: "a" },
  { t: "la montaña más alta", a: { n: "Monte McKinley", v: "6 194 m" }, b: { n: "Aconcagua", v: "6 962 m" }, gana: "b" },
  { t: "la mayor extensión", a: { n: "América del Norte", v: "24 710 000 km²" }, b: { n: "América del Sur", v: "17 855 914 km²" }, gana: "a" },
  { t: "la mayor población", a: { n: "América del Norte", v: "579 millones" }, b: { n: "América del Sur", v: "430 millones" }, gana: "a" },
  { t: "la esperanza de vida más alta", a: { n: "Canadá", v: "82 años" }, b: { n: "México", v: "70 años" }, gana: "a" },
  { t: "la mortalidad infantil más BAJA", a: { n: "Cuba", v: "4 de cada 1 000" }, b: { n: "Haití", v: "43 de cada 1 000" }, gana: "a" },
  { t: "el IDH más alto", a: { n: "Chile", v: "0,855" }, b: { n: "Cuba", v: "0,825" }, gana: "a" },
  { t: "el ingreso per cápita más alto", a: { n: "Estados Unidos", v: "70 248 USD" }, b: { n: "Bahamas", v: "31 725 USD" }, gana: "a" },
  { t: "el PIB más grande", a: { n: "Guatemala", v: "80 mil millones USD" }, b: { n: "Costa Rica", v: "60 mil millones USD" }, gana: "a" },
];
const J11_L8_R2_KEY = "j11-l8t4-r2";

function j11L8R2Build() {
  const idx = j11PickIdx(J11_L8_DUELOS, 3, J11_L8_R2_KEY);
  // Cap 5 sobre banco de 10. ⚠ Nunca cap = 3 (= K): partiría el banco en grupos
  // fijos que alternan idénticos en cada recarga.
  j11Commit(J11_L8_R2_KEY, idx, 5);
  return idx.map((i) => {
    const d = J11_L8_DUELOS[i];
    // El lado ganador se sortea para que no esté siempre a la izquierda.
    const girar = Math.random() < 0.5;
    return girar
      ? { t: d.t, izq: d.b, der: d.a, gana: d.gana === "b" ? "izq" : "der" }
      : { t: d.t, izq: d.a, der: d.b, gana: d.gana === "a" ? "izq" : "der" };
  });
}

function L8T4R2Balanzas({ onSolve, verifyRef, say, onClear, listo }) {
  const [duelos] = useStateG(j11L8R2Build);
  const [volcado, setVolcado] = useStateG({});   // i -> "izq" | "der"
  const [verificado, setVerificado] = useStateG(false);

  const hechas = Object.keys(volcado).length;
  const faltan = duelos.length - hechas;

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta inclinar " + faltan : null));
  }, [faltan, verificado, listo]);
  // Esta ronda no acumula nada que borrar: se cambia de idea tocando el otro
  // lado, así que no pide botón BORRAR.
  useEffectG(() => { if (onClear) onClear(null); }, [onClear]);

  function tocar(i, lado) {
    if (verificado) return;
    setVolcado((v) => {
      const o = { ...v };
      // Volver a tocar el lado ya elegido devuelve la balanza a recta: todo lo
      // que se pone se puede quitar (regla 19).
      if (o[i] === lado) delete o[i]; else o[i] = lado;
      return o;
    });
    if (say) say(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    const bien = duelos.filter((d, i) => volcado[i] === d.gana).length;
    setTimeout(() => {
      onSolve(bien === duelos.length, {
        emoji: "⚖️", a: "Cuál gana en cada récord de América",
        userAnswer: duelos.map((d, i) => d.t + ": " + (volcado[i] ? (volcado[i] === "izq" ? d.izq.n : d.der.n) : "sin inclinar")).join(" · "),
        correctAnswer: duelos.map((d) => d.t + ": " + (d.gana === "izq" ? d.izq.n : d.der.n)).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  function Ficha({ d, i, lado }) {
    const f = lado === "izq" ? d.izq : d.der;
    const elegido = volcado[i] === lado;
    const esGanador = d.gana === lado;
    const acierto = verificado && elegido && esGanador;
    const fallo = verificado && elegido && !esGanador;
    // ⚠ Al revelar, la correcta GRITA aunque el chico no la hubiera tocado.
    const revela = verificado && !elegido && esGanador;
    // ⚠ Al revelar, la correcta GRITA (regla 33) y la fallada se ve fallada.
    //   Con los dos lados en color translúcido sobre el fondo verde del juego
    //   quedaban casi iguales — la autora lo cazó el 2026-12-01: "quiero que se
    //   note más cuál fue la correcta y cuál la incorrecta". Ahora el que gana
    //   va en VERDE SÓLIDO con letra oscura y su ✓, el fallado en ROJO SÓLIDO
    //   con su ✗, y el lado que no entra en juego se apaga para que el contraste
    //   sea máximo. El que eligió el chico sigue viéndose, no se borra.
    const ganador = verificado && esGanador;
    const apagado = verificado && !esGanador && !elegido;
    const borde = ganador ? "#1b9c6c" : fallo ? "#c4392f" : elegido ? "#f2c260" : "rgba(242,194,96,0.4)";
    const fondo = ganador ? "#2ecc8f" : fallo ? "#ff6b6b" : elegido ? "rgba(242,194,96,0.2)" : "rgba(0,0,0,0.34)";
    const tinta = ganador ? "#06381f" : fallo ? "#4a0f0f" : "#fce9a8";
    const cifra = ganador || fallo ? tinta : "#fff";
    return (
      <div data-qa="ficha" onClick={() => tocar(i, lado)}
        style={{
          position: "relative", width: 182, padding: "13px 10px", borderRadius: 12,
          cursor: verificado ? "default" : "pointer",
          background: fondo, border: (ganador || fallo ? 2.5 : 1.5) + "px solid " + borde,
          boxShadow: ganador ? "0 0 20px rgba(46,204,143,0.8)" : fallo ? "0 0 12px rgba(255,107,107,0.45)" : "none",
          opacity: apagado ? 0.4 : 1,
          transform: volcado[i] ? (elegido ? "translateY(5px)" : "translateY(-5px)") : "none",
          transition: "transform 0.25s ease, background 0.2s, border-color 0.2s, opacity 0.2s",
          textAlign: "center",
        }}>
        {/* ⚠ El ✓/✗ va EN LA MISMA LÍNEA del nombre, no de sello suelto: como
            sello pisaba el rótulo del récord y, metido dentro, el nombre del
            país (lo cazó espacios-l8t4.js las dos veces). */}
        <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, color: tinta, lineHeight: 1.2 }}>
          {(ganador ? "✓ " : fallo ? "✗ " : "") + f.n}
        </div>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15, color: cifra, lineHeight: 1.25 }}>{f.v}</div>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Inclina cada balanza hacia el que gana.
      </div>

      {/* El carril da 462 de alto y las tres balanzas ocupaban ~320: sobraba una
          franja muerta abajo que la autora señaló el 2026-12-01. Se reparte ese
          aire dentro de las balanzas (fichas y rótulos más grandes, más hueco
          entre ellas), no en márgenes vacíos. */}
      <div style={{ width: 452, display: "flex", flexDirection: "column", gap: 16 }}>
        {duelos.map((d, i) => (
          <div key={i} data-qa="balanza" style={{ padding: "12px 12px 14px", borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "1.5px solid rgba(242,194,96,0.3)" }}>
            <div style={{ textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, letterSpacing: "0.05em", color: "#9fe8ff", textTransform: "uppercase", marginBottom: 9 }}>{d.t}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Ficha d={d} i={i} lado="izq" />
              <div style={{ width: 32, textAlign: "center", fontSize: 20, lineHeight: 1, color: volcado[i] ? "#f2c260" : "rgba(255,255,255,0.45)", transform: volcado[i] === "izq" ? "rotate(-12deg)" : volcado[i] === "der" ? "rotate(12deg)" : "none", transition: "transform 0.25s ease, color 0.2s" }}>⚖️</div>
              <Ficha d={d} i={i} lado="der" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}


// ══════════════════════════════════════════════════════════════════
// R3 · "La lupa viajera" — BUSCAR con una lupa sobre el mapa.
//
// El mapa está MUDO: ningún país dice su nombre. Se arrastra una lupa por
// encima y solo lo que queda debajo se destapa (nombre + habitantes). Arriba
// hay tres pistas con una cifra; hay que barrer el mapa hasta dar con el país
// de cada una y soltar la lupa ahí. UNA SOLA JUGADA: las tres y a verificar.
//
// ⚠ POR QUÉ ESTA Y NO "INFLA LA BURBUJA" (2026-12-01): estirar una burbuja
//   hasta una cifra es, para las manos, lo mismo que inclinar la balanza de la
//   R2 — mirar dos números y compararlos. La autora lo dijo sin rodeos: "se me
//   hace aburrida". Aquí el gesto es BUSCAR, y el dato está escondido.
// ⚠ Y POR QUÉ NO SE PARECE A LA R1 aunque las dos usen mapa: en la R1 TRAES un
//   nombre y lo COLOCAS; aquí no traes nada, lo BUSCAS. La información no está
//   a la vista hasta que la lupa pasa por encima.
// ⚠ SE RESUELVE MIRANDO (regla 18): la cifra de la pista está escrita en el
//   propio país, bajo la lupa. No hay que saberse la tabla.
// ⚠ TODO SE PUEDE QUITAR (regla 19): soltar la lupa sobre un país ya marcado lo
//   desmarca, y BORRAR saca la última marca.
// ⚠ NADA VERDE NI ROJO ANTES DE VERIFICAR (regla 20): marcado = ÁMBAR.
// ⚠ Las cifras son las de la tabla de la p. 97. Ninguna inventada (regla 10).
// ⚠ El mapa sale de Natural Earth (.planning/gen-mapa-lupa-l8.js), país por
//   país, con el ancla de cada marca sacada del interior de su geometría.
// ══════════════════════════════════════════════════════════════════

const J11_L8_LUPA_W = 350;
const J11_L8_LUPA_H = Math.round((J11_L8_LUPA.h * J11_L8_LUPA_W) / J11_L8_LUPA.w);
const J11_L8_LUPA_R = 26;          // radio de la lupa, en unidades del mapa

// Los diez de la tabla de población de la p. 97, en millones de habitantes.
const J11_L8_PAISES = {
  USA: { n: "Estados Unidos", v: 329.1 }, BRA: { n: "Brasil", v: 211.1 },
  MEX: { n: "México", v: 127.6 }, COL: { n: "Colombia", v: 50.3 },
  ARG: { n: "Argentina", v: 44.8 }, CAN: { n: "Canadá", v: 37.4 },
  VEN: { n: "Venezuela", v: 32.5 }, PER: { n: "Perú", v: 28.5 },
  CHL: { n: "Chile", v: 19.0 }, GTM: { n: "Guatemala", v: 17.6 },
};
// ⚠ Guatemala se destapa con la lupa pero NUNCA se pide: a esta escala mide
//   10 px y acertarla sería puntería, no geografía.
const J11_L8_LUPA_BANCO = ["USA", "BRA", "MEX", "COL", "ARG", "CAN", "VEN", "PER", "CHL"];
const J11_L8_LUPA_KEY = "j11-l8t4-r3-lupa";
const j11L8Cifra = (v) => String(v).replace(".", ",");
// El nombre lo da el mapa (están TODOS los países de América); la cifra, solo
// los diez que publica la tabla de la p. 97.
const j11L8Nombre = (iso) => J11_L8_LUPA.nombres[iso] || iso;
const j11L8Hab = (iso) => (J11_L8_PAISES[iso] ? j11L8Cifra(J11_L8_PAISES[iso].v) + " millones" : null);

function j11L8LupaBuild() {
  const idx = j11PickIdx(J11_L8_LUPA_BANCO, 3, J11_L8_LUPA_KEY);
  // Cap 5 sobre banco de 9. ⚠ Nunca cap = 3 (= K): partiría el banco en grupos
  // fijos que se alternarían idénticos en cada recarga.
  j11Commit(J11_L8_LUPA_KEY, idx, 5);
  return idx.map((i) => J11_L8_LUPA_BANCO[i]);
}

function L8T4R3Lupa({ onSolve, verifyRef, say, onClear, listo }) {
  const [pistas] = useStateG(j11L8LupaBuild);
  const [puesto, setPuesto] = useStateG({});      // ISO -> índice de pista
  const [orden, setOrden] = useStateG([]);        // para que BORRAR saque la última
  const [lupa, setLupa] = useStateG({ x: 52, y: 232 });   // en unidades del mapa
  const [moviendo, setMoviendo] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const svgRef = useRefG(null);
  const paisRef = useRefG({});

  const asignadas = pistas.map((p, i) => Object.keys(puesto).find((k) => puesto[k] === i) || null);
  const activa = asignadas.indexOf(null);
  const faltan = asignadas.filter((a) => a === null).length;

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta encontrar " + faltan : null));
  }, [faltan, verificado, listo]);

  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : { puede: orden.length > 0, fn: quitarUltima });
  }, [orden, verificado, onClear]);

  function quitar(iso) {
    setPuesto((p) => { const o = {}; Object.keys(p).forEach((k) => { if (k !== iso) o[k] = p[k]; }); return o; });
    setOrden((o) => o.filter((k) => k !== iso));
  }
  function quitarUltima() {
    if (!orden.length) return;
    quitar(orden[orden.length - 1]);
    if (say) say(null);
  }

  // ⚠ El lienzo va escalado con transform: scale(), así que un píxel de pantalla
  //   NO es un píxel del dibujo: todo pasa por el rect real del SVG.
  function enMapa(cx, cy) {
    const r = svgRef.current.getBoundingClientRect();
    return {
      x: ((cx - r.left) / r.width) * J11_L8_LUPA.w,
      y: ((cy - r.top) / r.height) * J11_L8_LUPA.h,
    };
  }
  // Qué país hay bajo un punto. Se le pregunta al propio trazado del país, que
  // es quien sabe su forma; la caja solo sirve de respaldo.
  // ⚠ Si el punto cae dentro de VARIOS países, gana el MÁS PEQUEÑO. El trazado
  //   aligerado de un país grande se come al vecino chico por el borde: así la
  //   lupa decía "Perú" estando sobre Ecuador, que fue justo donde se atascó la
  //   autora. El pequeño nunca se traga al grande, así que el desempate por
  //   tamaño siempre acierta.
  function paisEn(x, y) {
    const claves = Object.keys(J11_L8_LUPA.paises);
    const area = (k) => J11_L8_LUPA.cajas[k][2] * J11_L8_LUPA.cajas[k][3];
    let mejor = null;
    claves.forEach((k) => {
      const el = paisRef.current[k];
      let dentro = false;
      if (el && el.isPointInFill) {
        try { dentro = el.isPointInFill(new DOMPoint(x, y)); } catch (err) { dentro = false; }
      } else {
        const c = J11_L8_LUPA.cajas[k];   // respaldo si no hay isPointInFill
        dentro = x >= c[0] && x <= c[0] + c[2] && y >= c[1] && y <= c[1] + c[3];
      }
      if (dentro && (mejor === null || area(k) < area(mejor))) mejor = k;
    });
    return mejor;
  }

  const bajoLupa = paisEn(lupa.x, lupa.y);

  function abajo(e) {
    if (verificado) return;
    e.preventDefault();
    setMoviendo(true);
    setLupa(enMapa(e.clientX, e.clientY));
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mueve(e) {
    if (!moviendo || verificado) return;
    setLupa(enMapa(e.clientX, e.clientY));
  }
  function arriba(e) {
    if (!moviendo || verificado) return;
    setMoviendo(false);
    const p2 = enMapa(e.clientX, e.clientY);
    const p = paisEn(p2.x, p2.y);
    if (!p) { if (say) say(null); return; }
    if (puesto[p] !== undefined) { quitar(p); if (say) say(null); return; }
    if (activa < 0) { if (say) say("Ya están las tres.\nSuelta la lupa en una\npara cambiarla."); return; }
    setPuesto((o) => { const n = {}; Object.keys(o).forEach((k) => { n[k] = o[k]; }); n[p] = activa; return n; });
    setOrden((o) => o.concat(p));
    if (say) say(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    setMoviendo(false);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = pistas.filter((iso, i) => asignadas[i] === iso).length;
    setTimeout(() => {
      onSolve(bien === pistas.length, {
        emoji: "🔎", a: "Qué país es el de cada cifra de población",
        userAnswer: pistas.map((iso, i) => j11L8Hab(iso) + ": " +
          (asignadas[i] ? j11L8Nombre(asignadas[i]) : "sin buscar")).join(" · "),
        correctAnswer: pistas.map((iso) => j11L8Hab(iso) + ": " + j11L8Nombre(iso)).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  // Color de cada país. Ámbar mientras se juega; verde/rojo SOLO al verificar.
  function colorPais(iso) {
    const i = puesto[iso];
    if (verificado) {
      if (pistas[i] === iso) return "#2ecc8f";                 // la marcó bien
      if (i !== undefined) return "#ff6b6b";                   // la marcó mal
      if (pistas.indexOf(iso) >= 0) return "#2ecc8f";          // era esta y no la encontró
      return "#d9d0b2";
    }
    if (i !== undefined) return "#f2c260";
    if (iso === bajoLupa) return "#fff6d8";                    // destapada por la lupa
    return "#d9d0b2";
  }

  const fichaX = Math.max(52, Math.min(J11_L8_LUPA.w - 52, lupa.x));
  const fichaY = lupa.y > 64 ? lupa.y - J11_L8_LUPA_R - 24 : lupa.y + J11_L8_LUPA_R + 6;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Encuentra el país de cada pista.
      </div>

      {/* Las tres pistas. La que toca va encendida; debajo, el país que se le ha
          puesto, para poder cambiarlo antes de verificar. */}
      <div style={{ width: 452, display: "flex", gap: 7, justifyContent: "center" }}>
        {pistas.map((iso, i) => {
          const mia = asignadas[i];
          const bien = verificado && mia === iso;
          const mal = verificado && mia !== iso;
          const viva = !verificado && i === activa;
          const borde = bien ? "#2ecc8f" : mal ? "#ff6b6b" : viva ? "#f2c260" : "rgba(242,194,96,0.35)";
          return (
            <div key={i} data-qa="pista" style={{
              width: 146, boxSizing: "border-box", padding: "5px 6px", borderRadius: 11,
              background: viva ? "rgba(242,194,96,0.18)" : "rgba(0,0,0,0.3)",
              border: "1.5px solid " + borde,
              boxShadow: viva ? "0 0 10px rgba(242,194,96,0.45)" : "none", textAlign: "center",
            }}>
              <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9.5, color: viva ? "#fce9a8" : "#9fe8ff", letterSpacing: "0.04em" }}>
                {(i + 1) + " · AQUÍ VIVEN"}
              </div>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5, color: "#fff", lineHeight: 1.15 }}>
                {j11L8Hab(iso)}
              </div>
              <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, lineHeight: 1.2, minHeight: 13, color: bien ? "#9df5cd" : mal ? "#ffc2c2" : "#fce9a8" }}>
                {verificado && mia !== iso ? j11L8Nombre(iso) : (mia ? j11L8Nombre(mia) : "")}
              </div>
            </div>
          );
        })}
      </div>

      <svg ref={svgRef} data-qa="mapa-lupa" width={J11_L8_LUPA_W} height={J11_L8_LUPA_H}
        viewBox={"0 0 " + J11_L8_LUPA.w + " " + J11_L8_LUPA.h}
        onPointerDown={abajo} onPointerMove={mueve} onPointerUp={arriba}
        style={{ touchAction: "none", cursor: verificado ? "default" : "grab", borderRadius: 14, border: "1.5px solid rgba(242,194,96,0.45)", background: "#0f2a5e" }}>
        {Object.keys(J11_L8_LUPA.paises).map((iso) => (
          <path key={iso} data-qa="pais" data-iso={iso}
            ref={(el) => { paisRef.current[iso] = el; }}
            d={J11_L8_LUPA.paises[iso]}
            fill={colorPais(iso)}
            stroke={!verificado && iso === bajoLupa ? "#f2c260" : "#6f6448"}
            strokeWidth={!verificado && iso === bajoLupa ? 2 : 0.5}
            style={{ pointerEvents: "none", transition: "fill 0.15s" }} />
        ))}

        {/* Las marcas: el número de la pista sobre el país elegido. */}
        {Object.keys(puesto).map((iso) => {
          const a = J11_L8_LUPA.anclas[iso];
          const i = puesto[iso];
          const bien = verificado && pistas[i] === iso;
          const col = verificado ? (bien ? "#0b3b26" : "#5e1414") : "#3a2608";
          return (
            <g key={iso} data-qa="marca" data-iso={iso} style={{ pointerEvents: "none" }}>
              <circle cx={a[0]} cy={a[1]} r={9} fill="#fff" opacity="0.92" />
              <text x={a[0]} y={a[1] + 4} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, fill: col }}>{i + 1}</text>
            </g>
          );
        })}

        {/* ⚠ Al revelar, la correcta GRITA (regla 33): el país que tocaba queda
            verde y además se le pone el nombre encima. */}
        {verificado && pistas.map((iso, i) => (
          asignadas[i] === iso ? null : (
            <g key={"rev" + i} style={{ pointerEvents: "none" }}>
              <rect x={J11_L8_LUPA.anclas[iso][0] - 44} y={J11_L8_LUPA.anclas[iso][1] + 11} width={88} height={15} rx={7} fill="#2ecc8f" />
              <text x={J11_L8_LUPA.anclas[iso][0]} y={J11_L8_LUPA.anclas[iso][1] + 22} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8.5, fill: "#06381f" }}>
                {(i + 1) + " · " + j11L8Nombre(iso)}
              </text>
            </g>
          )
        ))}

        {/* La lupa y su ficha: lo único que destapa el mapa. */}
        {!verificado && (
          <g style={{ pointerEvents: "none" }}>
            <circle cx={lupa.x} cy={lupa.y} r={J11_L8_LUPA_R} fill="rgba(255,255,255,0.14)" stroke="#fff" strokeWidth="2.5" />
            <circle cx={lupa.x} cy={lupa.y} r={J11_L8_LUPA_R - 4} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
            <circle cx={lupa.x} cy={lupa.y} r={1.8} fill="#fff" />
            {bajoLupa && (
              <g data-qa="ficha-lupa">
                <rect x={fichaX - 50} y={fichaY} width={100} height={j11L8Hab(bajoLupa) ? 22 : 13} rx={6.5} fill="#0b1430" stroke="#f2c260" strokeWidth="1.2" />
                <text x={fichaX} y={fichaY + 9.5} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8.5, fill: "#fce9a8" }}>
                  {j11L8Nombre(bajoLupa)}
                </text>
                {/* ⚠ El país que la tabla de la p. 97 no publica enseña SOLO su
                    nombre: ninguna cifra se inventa (regla 10). Y así se ve de
                    un vistazo que ese no puede ser el de la pista. */}
                {j11L8Hab(bajoLupa) && (
                  <text x={fichaX} y={fichaY + 18.5} textAnchor="middle" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, fill: "#fff" }}>
                    {j11L8Hab(bajoLupa)}
                  </text>
                )}
              </g>
            )}
          </g>
        )}
      </svg>
    </div>
  );
}

// ── Las tres rondas del tema ────────────────────────────────────────────────
const L8T4_ROUNDS = [
  { C: L8T4R1Mapa, max: 3, verify: true, bubble: "Arrastra al lugar\ncorrecto." },
  { C: L8T4R2Balanzas, max: 3, verify: true, bubble: "Toca el lado que gana.\nLas cifras están\nen cada ficha." },
  { C: L8T4R3Lupa, max: 3, verify: true, bubble: "Pasea la lupa\npor el mapa.\nSuéltala en el país." },
];

// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ LIBRO 9 · TEMA 2 · "Proyectos de integración en América"                   ║
// ║                                                                            ║
// ║ ⚠ ES EL TEMA 2 DEL LIBRO (pp. 120-122); el TEMA 1 son las revoluciones     ║
// ║   independentistas (pp. 101-103). Lo confirmó la autora el 2026-12-03 y el ║
// ║   menú ya sale en ese orden. Las claves internas (`l9-t1` aquí, `l9-t2`    ║
// ║   allí, y los nombres L9T1_*) quedaron AL REVÉS porque cada tema lo hizo   ║
// ║   una sesión distinta a la vez. No se ven en pantalla y no afectan a nada; ║
// ║   cambiarlas toca las dos piezas de golpe, así que se hará de una pasada   ║
// ║   cuando no haya otra sesión editando el juego.                            ║
// ║ Edad objetivo: 13 años (la fija la autora).                                ║
// ║ D.C.D. CS.4.1.38 · Material: libro pp. 120-122 + cuaderno pp. 83-84.       ║
// ║                                                                            ║
// ║ 3 rondas, 3 verbos distintos — y ninguno repite los de los libros 4 y 8:   ║
// ║   R1 "Los tres documentos"   — ESTAMPAR un sello en un pergamino          ║
// ║   R2 "Descifra la sigla"     — COMPONER un nombre con sus palabras         ║
// ║   R3 "Pinta la Gran Colombia"— PINTAR territorios tocándolos               ║
// ║                                                                            ║
// ║ ⭐ 3 + 3 + 3 = **9 máximo**.                                                ║
// ║                                                                            ║
// ║ ⚠ NINGÚN DATO ESTÁ INVENTADO: todos salen de las pp. 120-122.              ║
// ║ ⚠ Fuera a propósito: las fotos de las cumbres y el cuadro del lecho de     ║
// ║   muerte (personas reales: no se usan ni se generan caras), el QR y las    ║
// ║   preguntas de reflexión abierta del cuaderno.                             ║
// ║ ⚠ Panamá NO sale en la R1: el libro lo nombra entre los cuatro            ║
// ║   territorios (p. 121) pero no le pone año, y aquí no se inventa ninguno. ║
// ║   Los tres documentos de la R1 son los que el libro fecha.                ║
// ╚════════════════════════════════════════════════════════════════════════════╝
const j11L9Nombre = (iso) => J11_L9_MAPA.nombres[iso] || iso;
// ⚠ El rótulo de un país va centrado en su ancla, y al de un país pegado al
//   borde se le salía media palabra del mapa. Se recorta la POSICIÓN, no el
//   texto; el país sigue quedando debajo de su nombre.
const j11L9RotX = (x, texto) => {
  const medio = Math.max(14, texto.length * 2.1);
  return Math.max(medio, Math.min(J11_L9_MAPA.w - medio, x));
};

// ══════════════════════════════════════════════════════════════════
// R1 · "Los tres documentos" — ESTAMPAR un sello.
//
// Tres pergaminos con lo que dicen las pp. 120-121, cada uno con su fecha. El
// enunciado pide un hecho y se arrastra el sello al documento que lo cuenta.
//
// ⚠ ES LA TERCERA VERSIÓN DE ESTA RONDA, y las dos anteriores las tumbó la
//   autora por el mismo motivo de fondo: el tablero no decía nada.
//   1) "La máquina del tiempo" con MAPA — "no me agrada que se parezca a la 3
//      porque aparece el mismo mapa" (2026-12-04).
//   2) Las mismas palancas del tiempo con TRES PIEZAS en vez del mapa —
//      "así como está en la imagen está bien feo": a 1815 eran tres cajas
//      grises y un vacío enorme.
//   La barra del tiempo se fue con ellas: arrastrar un año por una barra era
//   además la misma mano que la R1 del otro tema del Libro 9 (el choque de
//   verbos que avisa el CLAUDE.md). Estampar un sello no lo hace nadie más.
//
// ⚠ SE RESUELVE LEYENDO (regla 18): lo que pide el enunciado está escrito en
//   uno de los tres pergaminos. No hay que saberse las fechas.
// ⚠ TODO SE PUEDE QUITAR (regla 19): el sello puesto se vuelve a arrastrar a
//   otro documento, y un toque seco lo devuelve a su sitio.
// ⚠ NADA VERDE NI ROJO ANTES DE VERIFICAR (regla 20).
// ⚠ NINGÚN DATO INVENTADO (regla 10): los tres cuerpos son lo que dice el
//   libro, y los pergaminos NO llevan nombre de documento — al de 1822 el
//   libro no le pone ninguno y no se le va a inventar uno.
// ══════════════════════════════════════════════════════════════════

const J11_L9_DOCS = [
  {
    anio: 1819, fecha: "17 de diciembre de 1819",
    cuerpo: "La Ley Fundamental reúne Venezuela y Nueva Granada en la República de Colombia.",
    pregunta: "Marca el documento que da nacimiento a la República de Colombia.",
    dice: "17 de diciembre de 1819: la Ley Fundamental reúne Venezuela y Nueva Granada en la República de Colombia.",
  },
  {
    anio: 1822, fecha: "1822",
    cuerpo: "Se suma el departamento de Quito, el actual Ecuador.",
    pregunta: "Marca el documento con el que el actual Ecuador entra en la República de Colombia.",
    dice: "En 1822 se suma el departamento de Quito, el actual Ecuador.",
  },
  {
    anio: 1830, fecha: "Enero de 1830",
    cuerpo: "Bolívar renuncia y la República de Colombia se rompe en pequeños países independientes.",
    pregunta: "Marca el documento que cuenta el fin de la República de Colombia.",
    dice: "En enero de 1830 Bolívar renuncia y la República de Colombia se rompe en pequeños países independientes.",
  },
];
const J11_L9_R1_KEY = "j11-l9t1-r1";

function j11L9T1R1Build() {
  const idx = j11PickIdx(J11_L9_DOCS, 1, J11_L9_R1_KEY);
  // Cap 2 sobre banco de 3: para UN ítem, cap = banco − 1.
  j11Commit(J11_L9_R1_KEY, idx, J11_L9_DOCS.length - 1);
  return J11_L9_DOCS[idx[0]];
}

// El sello, dibujado igual en su sitio, sobre un documento y en el aire.
function J11L9Sello({ chico }) {
  const d = chico ? 52 : 62;
  return (
    <div style={{
      width: d, height: d, borderRadius: "50%",
      background: "radial-gradient(circle at 34% 30%, #ff8d7a, #c03a2b 62%, #8d2418)",
      border: "2px solid #7a1f14", boxShadow: "0 3px 10px rgba(0,0,0,0.45)",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: chico ? 22 : 26, color: "rgba(255,230,210,0.92)",
    }}>★</div>
  );
}

function L9T1R1Sello({ onSolve, verifyRef, say, onClear, listo }) {
  const [pide] = useStateG(j11L9T1R1Build);
  const [puesto, setPuesto] = useStateG(null);      // el año del documento sellado
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const docRef = useRefG({});

  useEffectG(() => {
    if (listo) listo(verificado ? null : (puesto === null ? "Arrastra el sello" : null));
  }, [puesto, verificado, listo]);
  // Un solo sello: no hay nada que acumular, así que esta ronda no pide BORRAR.
  useEffectG(() => { if (onClear) onClear(null); }, [onClear]);

  // ⚠ El lienzo va escalado con transform: scale(): todo pasa por el rect real.
  function docEn(clientX, clientY) {
    let hit = null;
    J11_L9_DOCS.forEach((d) => {
      const el = docRef.current[d.anio];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) hit = d.anio;
    });
    return hit;
  }
  function tomar(e, desde) {
    if (verificado) return;
    e.preventDefault();
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, desde: desde });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) { if (arrastre) setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a)); }
  function soltar(e) {
    if (!arrastre) return;
    // ⚠ Un TOQUE SECO sobre el documento sellado lo devuelve: sin el umbral de
    //   7 px, al levantar el dedo el propio documento queda debajo y se lo
    //   vuelve a tragar (el mismo tropiezo que las chinchetas del Libro 8).
    const quieto = arrastre.desde !== null && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) < 7;
    const destino = quieto ? null : docEn(e.clientX, e.clientY);
    setPuesto(destino);
    setArrastre(null);
    if (say) say(null);
  }
  // Respaldo táctil: con el sello en su sitio, un toque en el documento lo pone.
  function tocarDoc(e, anio) {
    if (verificado) return;
    if (puesto === anio) { tomar(e, anio); return; }
    e.preventDefault();
    setPuesto(anio);
  }

  function verificar() {
    if (verificado) return;
    const elegido = puesto;
    setVerificado(true);
    setArrastre(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = elegido === pide.anio;
    const fecha = (a) => (J11_L9_DOCS.filter((d) => d.anio === a)[0] || {}).fecha || "ninguno";
    setTimeout(() => {
      onSolve(bien, {
        emoji: "📜", a: "Qué documento lo cuenta",
        userAnswer: "sellaste: " + fecha(elegido),
        correctAnswer: "era: " + fecha(pide.anio),
      }, bien ? 3 : 0);
    }, 1800);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
      {/* ⚠ Alto RESERVADO: al verificar, este mismo cuadro pasa a dorado y cuenta
          lo que dice el libro. Sin reservar, la ronda daba un salto. */}
      <div data-qa="enunciado" style={{ width: 452, minHeight: 58, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "7px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {verificado ? (
          <span style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12, lineHeight: 1.3, color: "#fce9a8" }}>{pide.dice}</span>
        ) : (
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>{pide.pregunta}</span>
        )}
      </div>

      {/* Los tres pergaminos, en el orden en que pasaron las cosas. */}
      <div style={{ display: "flex", gap: 16, alignItems: "stretch", justifyContent: "center" }}>
        {J11_L9_DOCS.map((d) => {
          const mio = puesto === d.anio;
          const esLaBuena = d.anio === pide.anio;
          const acierto = verificado && mio && esLaBuena;
          const fallo = verificado && mio && !esLaBuena;
          // Al revelar, el que no entra en juego se apaga (regla 33: la correcta
          // grita, y lo que no compite deja de competir).
          const apagado = verificado && !mio && !esLaBuena;
          const verde = verificado && esLaBuena;
          const borde = fallo ? "#c4392f" : verde ? "#1b9c6c" : mio ? "#f2c260" : "rgba(242,194,96,0.45)";
          return (
            <div key={d.anio} data-qa="doc" data-anio={d.anio}
              data-sellado={mio ? "1" : "0"}
              ref={(el) => { docRef.current[d.anio] = el; }}
              onPointerDown={(e) => { e.stopPropagation(); tocarDoc(e, d.anio); }}
              onPointerMove={(e) => { e.stopPropagation(); mover(e); }}
              onPointerUp={(e) => { e.stopPropagation(); soltar(e); }}
              style={{
                width: 140, height: 286, boxSizing: "border-box", padding: "12px 11px 10px",
                borderRadius: "10px 10px 14px 14px",
                background: fallo ? "linear-gradient(180deg,#ffb3b3,#ff6b6b)"
                  : verde ? "linear-gradient(180deg,#8ef0c4,#2ecc8f)"
                  : "linear-gradient(180deg,#f7ecd2,#e6d3a9)",
                border: "2.5px solid " + borde,
                boxShadow: mio || verde ? "0 0 18px rgba(242,194,96,0.45)" : "0 3px 10px rgba(0,0,0,0.3)",
                opacity: apagado ? 0.4 : 1,
                cursor: verificado ? "default" : "pointer",
                display: "flex", flexDirection: "column", alignItems: "center",
                touchAction: "none",
              }}>
              <div data-qa="doc-fecha" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5, lineHeight: 1.2, textAlign: "center", color: "#5a3c0c" }}>
                {d.fecha}
              </div>
              <div style={{ width: 92, height: 2, background: "rgba(90,60,12,0.35)", margin: "7px 0 8px" }} />
              <div data-qa="doc-cuerpo" style={{ flex: 1, fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12, lineHeight: 1.35, textAlign: "left", color: "#3a2608" }}>
                {d.cuerpo}
              </div>
              {/* El hueco del sello: vacío es un redondel punteado, y cuando el
                  sello cae encima se queda ahí. */}
              <div style={{ height: 58, display: "flex", alignItems: "center", justifyContent: "center" }}>
                {mio ? <J11L9Sello chico /> : (
                  <div style={{ width: 52, height: 52, borderRadius: "50%", border: "2px dashed rgba(90,60,12,0.4)" }} />
                )}
              </div>
              {verde && (
                <div data-qa="doc-correcto" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, color: "#06381f" }}>
                  ✓ CORRECTO
                </div>
              )}
              {fallo && (
                <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, color: "#4a0f0f" }}>✗</div>
              )}
            </div>
          );
        })}
      </div>

      {/* El sello, en su sitio, mientras no esté puesto. Alto reservado para que
          la ronda no dé un salto al estamparlo.
          ⚠ Al estamparlo, en el hueco que deja aparece el aviso: la autora vio
            el sitio vacío y no le gustó (2026-12-08). Es un AVISO, no una
            corrección — no dice si el documento elegido es el bueno. */}
      <div data-qa="sitio-sello" style={{ height: 66, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {puesto !== null && !verificado && (
          <div data-qa="sello-listo" style={{
            padding: "9px 18px", borderRadius: 999,
            background: "rgba(0,0,0,0.3)", border: "1.5px solid rgba(242,194,96,0.45)",
            fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 13, color: "#fce9a8",
          }}>Ya está sellado. Pulsa ¡VERIFICAR!</div>
        )}
        {puesto === null && !verificado && (
          <div data-qa="sello"
            onPointerDown={(e) => tomar(e, null)}
            onPointerMove={mover} onPointerUp={soltar}
            style={{ touchAction: "none", cursor: "grab", opacity: arrastre ? 0.25 : 1 }}>
            <J11L9Sello />
          </div>
        )}
      </div>

      {arrastre && (
        <PortalToBody>
          <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", pointerEvents: "none", zIndex: 9999 }}>
            <J11L9Sello />
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "Descifra la sigla" — COMPONER un nombre con sus palabras.
//
// Una sigla en grande y el nombre completo con huecos. Cada hueco enseña la
// LETRA por la que empieza su palabra, y abajo están las palabras revueltas —
// las buenas y las de las otras dos siglas, de señuelo.
//
// ⚠ SE RESUELVE CON LO QUE SE VE (regla 18): las letras de los huecos y cómo
//   suena la frase bastan; no hay que saberse las siglas de memoria.
// ⚠ TODO SE PUEDE QUITAR (regla 19): tocar una palabra puesta la devuelve.
// ⚠ Los nombres y los años son los de la p. 122, tal cual.
// ══════════════════════════════════════════════════════════════════

// `partes`: las cadenas son texto fijo; los objetos, huecos que hay que llenar.
const J11_L9_SIGLAS = [
  {
    sigla: "ALBA-TCP", anio: 2004,
    partes: [{ w: "Alianza" }, { w: "Bolivariana" }, "para los", { w: "Pueblos" }, "de Nuestra", { w: "América" }],
    dice: "Se fundó en 2004 para repensar el proceso de integración y lograr un desarrollo regional solidario.",
  },
  {
    sigla: "UNASUR", anio: 2008,
    partes: [{ w: "Unión" }, "de", { w: "Naciones" }, { w: "Suramericanas" }],
    dice: "Surgió en 2008 como un proyecto para construir un espacio de integración económico y político.",
  },
  {
    sigla: "CELAC", anio: 2011,
    partes: [{ w: "Comunidad" }, "de", { w: "Estados" }, { w: "Latinoamericanos" }, "y", { w: "Caribeños" }],
    dice: "Nació en 2011 y reúne a treinta y tres países latinoamericanos y caribeños.",
  },
];
const J11_L9_R2_KEY = "j11-l9t1-r2";
const j11L9Palabras = (s) => s.partes.filter((p) => typeof p !== "string").map((p) => p.w);

function j11L9T1R2Build() {
  const idx = j11PickIdx(J11_L9_SIGLAS, 1, J11_L9_R2_KEY);
  j11Commit(J11_L9_R2_KEY, idx, J11_L9_SIGLAS.length - 1);
  const s = J11_L9_SIGLAS[idx[0]];
  const buenas = j11L9Palabras(s);
  // Señuelos: palabras de las OTRAS dos siglas, nunca una que ya esté puesta.
  const otras = [];
  J11_L9_SIGLAS.forEach((x) => { if (x.sigla !== s.sigla) j11L9Palabras(x).forEach((w) => { if (buenas.indexOf(w) < 0) otras.push(w); }); });
  const senuelos = j11Shuffle(otras).slice(0, 3);
  return { s, bandeja: j11Shuffle(buenas.concat(senuelos)) };
}

function L9T1R2Sigla({ onSolve, verifyRef, say, onClear, listo }) {
  const [{ s, bandeja }] = useStateG(j11L9T1R2Build);
  const [puesto, setPuesto] = useStateG({});     // índice de hueco -> palabra
  const [orden, setOrden] = useStateG([]);
  const [enMano, setEnMano] = useStateG(null);
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const huecos = [];
  s.partes.forEach((p, i) => { if (typeof p !== "string") huecos.push(i); });
  const faltan = huecos.filter((i) => !puesto[i]).length;
  const usadas = Object.keys(puesto).map((k) => puesto[k]);
  const enBandeja = bandeja.filter((w) => usadas.indexOf(w) < 0);

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta llenar " + faltan : null));
  }, [faltan, verificado, listo]);
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : { puede: orden.length > 0, fn: quitarUltima });
  }, [orden, verificado, onClear]);

  function quitarHueco(i) {
    setPuesto((p) => { const o = {}; Object.keys(p).forEach((k) => { if (Number(k) !== i) o[k] = p[k]; }); return o; });
    setOrden((o) => o.filter((k) => k !== i));
  }
  function quitarUltima() {
    if (!orden.length) return;
    quitarHueco(orden[orden.length - 1]);
    if (say) say(null);
  }

  function huecoEn(clientX, clientY) {
    let mejor = null;
    huecos.forEach((i) => {
      const el = huecoRef.current[i];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left - 6 && clientX <= r.right + 6 && clientY >= r.top - 6 && clientY <= r.bottom + 6) mejor = i;
    });
    return mejor;
  }
  function soltarEn(palabra, destino) {
    if (destino === null) { if (say) say(null); return; }
    setPuesto((p) => {
      const o = {};
      Object.keys(p).forEach((k) => { if (Number(k) !== destino && p[k] !== palabra) o[k] = p[k]; });
      o[destino] = palabra;
      return o;
    });
    setOrden((o) => o.filter((k) => k !== destino).concat(destino));
  }
  function tomar(palabra, e) {
    if (verificado) return;
    e.preventDefault();
    // ⚠ Si ya estaba levantada, el segundo toque la SUELTA. Lo pidió la autora
    //   el 2026-12-04: "si selecciono una opción y luego la quiero quitar, debo
    //   poder haciendo otra vez clic sobre ella".
    if (enMano === palabra) { setEnMano(null); setArrastre(null); return; }
    setEnMano(palabra);
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, palabra, desde: null });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  // ⚠ Mientras se arrastra, el hueco que hay debajo del dedo se pinta CELESTE
  //   para que se vea DÓNDE va a caer la palabra antes de soltarla (lo pidió la
  //   autora el 2026-12-08). El celeste no es acierto ni fallo (regla 20): es
  //   el mismo azul del cuadro del enunciado, "aquí cae".
  function mover(e) {
    if (!arrastre) return;
    const sobre = huecoEn(e.clientX, e.clientY);
    setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY, sobre: sobre } : a));
  }
  function soltar(e) {
    if (!arrastre) return;
    const quieto = arrastre.desde !== null && Math.hypot(e.clientX - arrastre.x0, e.clientY - arrastre.y0) < 7;
    const destino = quieto ? null : huecoEn(e.clientX, e.clientY);
    soltarEn(arrastre.palabra, destino);
    setArrastre(null);
    if (destino !== null) setEnMano(null);
  }
  // Respaldo táctil: palabra en la mano + toque en el hueco; y un hueco lleno
  // devuelve su palabra a la bandeja.
  function tocarHueco(i, e) {
    if (verificado) return;
    if (puesto[i]) {
      const vuelve = puesto[i];
      quitarHueco(i);
      setEnMano(vuelve);
      if (e) {
        setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, palabra: vuelve, desde: i });
        try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
      }
      return;
    }
    if (enMano) { soltarEn(enMano, i); setEnMano(null); }
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = huecos.filter((i) => puesto[i] === s.partes[i].w).length;
    // ⚠ Las tres siglas tienen distinto número de palabras (3 o 4), así que la
    //   ronda vale 3 ⭐ en todas: se reparten entre sus huecos.
    const ganadas = Math.floor((bien * 3) / huecos.length);
    setTimeout(() => {
      onSolve(bien === huecos.length, {
        emoji: "🔤", a: "Qué nombre se esconde en la sigla",
        userAnswer: s.sigla + ": " + huecos.map((i) => puesto[i] || "—").join(" "),
        correctAnswer: s.sigla + ": " + huecos.map((i) => s.partes[i].w).join(" "),
      }, ganadas);
    }, 1800);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18 }}>
      <div data-qa="enunciado" style={{ width: 452, minHeight: 44, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "7px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {verificado ? (
          <span style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12, lineHeight: 1.3, color: "#fce9a8" }}>{s.dice}</span>
        ) : (
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>Descubre qué nombre se esconde en la sigla.</span>
        )}
      </div>

      <div data-qa="sigla" style={{ textAlign: "center" }}>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 50, letterSpacing: "0.08em", color: "#fff", textShadow: "0 3px 12px rgba(0,0,0,0.6)" }}>{s.sigla}</div>
        <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 16, color: "#9fe8ff" }}>{s.anio}</div>
      </div>

      {/* El nombre con sus huecos */}
      <div style={{ width: 452, minHeight: 100, boxSizing: "border-box", padding: "13px 8px", borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "1.5px solid rgba(242,194,96,0.3)", display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center", justifyContent: "center" }}>
        {s.partes.map((p, i) => {
          if (typeof p === "string") {
            return <span key={i} style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 16, color: "rgba(255,255,255,0.7)" }}>{p}</span>;
          }
          const mia = puesto[i];
          const acierto = verificado && mia === p.w;
          const fallo = verificado && mia !== p.w;
          // Ámbar mientras se juega; verde/rojo SOLO al verificar (regla 20).
          // Apuntado = el dedo está encima con una palabra en la mano.
          const apuntado = !verificado && !!arrastre && arrastre.sobre === i;
          const borde = acierto ? "#1b9c6c" : fallo ? "#c4392f" : apuntado ? "#4fd8ff" : mia ? "#f2c260" : "rgba(242,194,96,0.45)";
          const fondo = acierto ? "#2ecc8f" : fallo ? "#ff6b6b" : apuntado ? "rgba(79,216,255,0.3)" : mia ? "rgba(242,194,96,0.2)" : "rgba(0,0,0,0.3)";
          const tinta = acierto ? "#06381f" : fallo ? "#4a0f0f" : apuntado ? "#ffffff" : "#fce9a8";
          return (
            <div key={i} data-qa="hueco" data-ok={p.w} data-apuntado={apuntado ? "1" : "0"}
              ref={(el) => { huecoRef.current[i] = el; }}
              onPointerDown={(e) => { e.stopPropagation(); tocarHueco(i, e); }}
              onPointerMove={(e) => { e.stopPropagation(); mover(e); }}
              onPointerUp={(e) => { e.stopPropagation(); soltar(e); }}
              style={{
                minWidth: 96, padding: "10px 12px", borderRadius: 10, textAlign: "center",
                background: fondo, border: "1.5px solid " + borde,
                boxShadow: apuntado ? "0 0 0 3px rgba(79,216,255,0.35)" : "none",
                cursor: verificado ? "default" : "pointer",
                fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 16, color: tinta,
                whiteSpace: "nowrap",
              }}>
              {/* ⚠ El hueco vacío enseña la LETRA por la que empieza su palabra:
                  es lo que hace la ronda resoluble sin saberse la sigla. */}
              {verificado && !acierto
                ? (fallo ? "✗ " : "") + s.partes[i].w
                : (mia || p.w.charAt(0) + "___")}
            </div>
          );
        })}
      </div>

      {/* La bandeja de palabras.
          ⚠ ALTO FIJO: la bandeja se vacía según se juega, y sin un alto reservado
          la ronda entera se encogía y subía mientras el chico arrastraba palabras.
          ⚠ Y OJO: este comentario va en {/* *''/} — escrito con // dentro del JSX
          se dibuja como TEXTO en la pantalla, que es justo lo que pasó. */}
      {!verificado && (
      <div data-qa="bandeja" style={{ width: 410, minHeight: 138, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "center" }}>
        {!verificado && enBandeja.length === 0 && (
          <div data-qa="bandeja-lista" style={{
            padding: "6px 16px", borderRadius: 999, background: "rgba(242,194,96,0.16)",
            border: "1.5px solid rgba(242,194,96,0.6)", fontFamily: "var(--ed-font-ui)",
            fontWeight: 800, fontSize: 12, color: "#fce9a8", whiteSpace: "nowrap",
          }}>Ya no queda ninguna. Pulsa ¡VERIFICAR!</div>
        )}
        {!verificado && enBandeja.map((w) => (
          <div key={w} data-qa="palabra" data-enmano={enMano === w ? "1" : "0"}
            onPointerDown={(e) => tomar(w, e)} onPointerMove={mover} onPointerUp={soltar}
            style={{
              touchAction: "none", userSelect: "none", cursor: "grab",
              padding: "9px 15px", borderRadius: 999,
              background: enMano === w ? "linear-gradient(180deg,#ffe29a,#f2c260)" : "rgba(0,0,0,0.38)",
              border: "1.5px solid rgba(242,194,96,0.6)",
              boxShadow: enMano === w ? "0 0 0 3px rgba(255,255,255,0.75)" : "none",
              fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 16,
              color: enMano === w ? "#3a2608" : "#fce9a8", whiteSpace: "nowrap",
            }}>{w}</div>
        ))}
      </div>
      )}

      {verificado && (
        <div data-qa="nombre-completo" style={{
          width: 410, minHeight: 138, boxSizing: "border-box", padding: "14px 16px",
          borderRadius: 14, background: "rgba(242,194,96,0.14)", border: "2px solid rgba(242,194,96,0.55)",
          display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
          fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 19, lineHeight: 1.3,
          color: "#fce9a8",
        }}>
          {s.partes.map((x) => (typeof x === "string" ? x : x.w)).join(" ")}
        </div>
      )}

      {arrastre && (
        <PortalToBody>
          <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", zIndex: 900, pointerEvents: "none", padding: "5px 11px", borderRadius: 999, background: "linear-gradient(180deg,#ffe29a,#f2c260)", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, color: "#3a2608", whiteSpace: "nowrap", boxShadow: "0 8px 20px rgba(0,0,0,0.5)" }}>
            {arrastre.palabra}
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Pinta la Gran Colombia" — PINTAR territorios tocándolos.
//
// El ejercicio 2 del cuaderno (p. 83). El pergamino da los nombres DE ENTONCES
// y el mapa tiene los países DE HOY: hay que traducir Nueva Granada -> Colombia
// y Quito -> Ecuador. Tocar pinta, volver a tocar despinta.
//
// ⚠ SE RESUELVE CON LO QUE SE VE (regla 18): el pergamino está en pantalla y
//   cada país dice su nombre al tocarlo.
// ⚠ TODO SE PUEDE QUITAR (regla 19) y NADA VERDE NI ROJO antes de verificar.
// ⚠ Punto flojo AVISADO: el ejercicio es siempre el mismo (los cuatro
//   territorios no cambian), igual que la R3 del Libro 4. Lo que cambia entre
//   partidas es el orden del pergamino.
// ══════════════════════════════════════════════════════════════════

const J11_L9_GRAN_COLOMBIA = ["VEN", "COL", "ECU", "PAN"];
// Los nombres con los que el libro llama a cada territorio en 1819-1822.
const J11_L9_ENTONCES = { VEN: "Venezuela", COL: "Nueva Granada", ECU: "Quito", PAN: "Panamá" };

function L9T1R3Pinta({ onSolve, verifyRef, say, onClear, listo }) {
  const [lista] = useStateG(() => j11Shuffle(J11_L9_GRAN_COLOMBIA.slice()));
  const [pintados, setPintados] = useStateG([]);
  const [verificado, setVerificado] = useStateG(false);

  useEffectG(() => {
    if (listo) listo(verificado ? null : (pintados.length === 0 ? "Pinta en el mapa" : null));
  }, [pintados, verificado, listo]);
  useEffectG(() => {
    if (!onClear) return;
    onClear(verificado ? null : { puede: pintados.length > 0, fn: quitarUltimo });
  }, [pintados, verificado, onClear]);

  function quitarUltimo() {
    setPintados((p) => p.slice(0, -1));
    if (say) say(null);
  }
  function tocar(iso) {
    if (verificado) return;
    setPintados((p) => (p.indexOf(iso) >= 0 ? p.filter((k) => k !== iso) : p.concat(iso)));
    if (say) say(null);
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const aciertos = pintados.filter((k) => J11_L9_GRAN_COLOMBIA.indexOf(k) >= 0).length;
    const sobran = pintados.length - aciertos;
    // ⚠ Pintar el mapa entero no puede valer 3 ⭐: los de más restan aciertos.
    //   Nunca baja de 0, y lo ya ganado en otras rondas no se toca.
    const netos = Math.max(0, aciertos - sobran);
    const ganadas = Math.floor((netos * 3) / J11_L9_GRAN_COLOMBIA.length);
    setTimeout(() => {
      onSolve(aciertos === J11_L9_GRAN_COLOMBIA.length && sobran === 0, {
        emoji: "🗺️", a: "Qué territorios formaron la República de Colombia",
        userAnswer: pintados.length ? pintados.map(j11L9Nombre).join(" · ") : "ninguno",
        correctAnswer: J11_L9_GRAN_COLOMBIA.map(j11L9Nombre).join(" · "),
      }, ganadas);
    }, 1800);
  }
  verifyRef.current = verificar;

  // ⚠ LO PIDIO LA AUTORA el 2026-12-09, repasando el juego entero tras arreglar
  //   el Libro 10 Tema 2: ANTES un territorio que iba salia VERDE lo pintara o no,
  //   asi que lo que habia pintado bien y lo que se le habia OLVIDADO quedaban
  //   identicos y no habia manera de saber cual le falto. Ahora el verde es solo
  //   suyo, y lo que falto se ve rojo CON EL BORDE A RAYAS, para no confundirlo
  //   con lo que pinto de mas (rojo de borde entero).
  function estadoPais(iso) {
    const mio = pintados.indexOf(iso) >= 0;
    const esBueno = J11_L9_GRAN_COLOMBIA.indexOf(iso) >= 0;
    if (!verificado) return mio ? "mio" : "nada";
    if (mio && esBueno) return "acierto";
    if (mio && !esBueno) return "demas";
    if (!mio && esBueno) return "falto";
    return "nada";
  }
  function colorPais(iso) {
    const e = estadoPais(iso);
    if (e === "acierto") return "#2ecc8f";
    if (e === "demas") return "#ff6b6b";
    // ⚠ AMBAR, no rojo: olvidarse no es equivocarse, y asi lo distingue ya el
    //   resto del catalogo (juegos 6, 10 y 12). Lo mando unificar la autora el
    //   2026-12-09. Con el color distinto, las rayas del borde dejan de hacer
    //   falta para separarlo de lo que pinto de mas, pero se quedan: ayudan a
    //   verlo en un mapa donde el ambar tambien es el color de "lo tocaste".
    if (e === "falto") return "#f2c260";
    if (e === "mio") return "#f2c260";
    return "#d9d0b2";
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Pinta los territorios que formaron la República de Colombia.
      </div>

      {/* ⚠ El pergamino va en una TIRA de lado a lado, no en una columna al lado
          del mapa: en columna, el mapa se quedaba en 304 px de ancho y la ronda
          usaba 276 de los 462 del carril. Con la tira arriba, el mapa ocupa los
          452 y la ronda llena el carril (lo pidió la autora el 2026-12-03). */}
      <div data-qa="pergamino" style={{
        width: 452, boxSizing: "border-box", padding: "6px 10px", borderRadius: 12,
        background: "rgba(0,0,0,0.3)", border: "1.5px solid " + (verificado ? "#f2c260" : "rgba(242,194,96,0.45)"),
        textAlign: "center",
      }}>
        {verificado ? (
          <>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15, lineHeight: 1.25, color: "#fce9a8" }}>“He arado en el mar”</div>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 10.5, lineHeight: 1.3, color: "rgba(255,255,255,0.8)" }}>
              En 1830 la unión se rompió y Bolívar resumió así su final.
            </div>
          </>
        ) : (
          <>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9, letterSpacing: "0.05em", color: "#9fe8ff" }}>
              ASÍ SE LLAMABAN EN 1819
            </div>
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              {lista.map((iso) => (
                <div key={iso} data-qa="nombre-entonces" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 13, lineHeight: 1.5, color: "#fce9a8", whiteSpace: "nowrap" }}>
                  · {J11_L9_ENTONCES[iso]}
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "center" }}>
        <svg data-qa="mapa-pinta" width={452} height={Math.round((J11_L9_MAPA.h * 452) / J11_L9_MAPA.w)}
          viewBox={"0 0 " + J11_L9_MAPA.w + " " + J11_L9_MAPA.h}
          style={{ touchAction: "none", borderRadius: 14, border: "1.5px solid rgba(242,194,96,0.45)", background: "#0f2a5e" }}>
          {Object.keys(J11_L9_MAPA.paises).map((iso) => {
            const tocable = J11_L9_MAPA.tocables.indexOf(iso) >= 0;
            return (
              <path key={iso} data-qa={tocable ? "pais" : "fondo"} data-iso={iso}
                onPointerDown={tocable ? () => tocar(iso) : undefined}
                d={J11_L9_MAPA.paises[iso]} fill={tocable ? colorPais(iso) : "#b9b094"}
                stroke={tocable && estadoPais(iso) === "falto" ? "#8a5c0a" : "#6f6448"}
                strokeWidth={tocable && estadoPais(iso) === "falto" ? 1.6 : 0.5}
                strokeDasharray={tocable && estadoPais(iso) === "falto" ? "3 2" : undefined}
                style={{ cursor: tocable && !verificado ? "pointer" : "default", transition: "fill 0.15s" }} />
            );
          })}
          {/* El nombre sale sobre el país pintado, y al verificar sobre los que
              iban, aunque no los haya pintado. */}
          {J11_L9_MAPA.tocables.map((iso) => {
            const mio = pintados.indexOf(iso) >= 0;
            const esBueno = J11_L9_GRAN_COLOMBIA.indexOf(iso) >= 0;
            if (!(mio || (verificado && esBueno))) return null;
            const a = J11_L9_MAPA.anclas[iso];
            return (
              <text key={iso} data-qa="rotulo-pais" x={j11L9RotX(a[0], j11L9Nombre(iso))} y={a[1]} textAnchor="middle"
                style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 7.5, fill: verificado && !esBueno && mio ? "#4a0f0f" : "#3a2608", pointerEvents: "none" }}>
                {verificado && !esBueno && mio ? "✗ " : ""}
                {verificado && esBueno && !mio ? "✗ " : ""}
                {j11L9Nombre(iso)}
                {verificado && esBueno && !mio ? " · te faltó" : ""}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// ── Las tres rondas del tema ────────────────────────────────────────────────
const L9T1_ROUNDS = [
  { C: L9T1R1Sello, max: 3, verify: true, bubble: "Arrastra el sello\nal documento." },
  { C: L9T1R2Sigla, max: 3, verify: true, bubble: "Arrastra cada palabra\na su sitio." },
  { C: L9T1R3Pinta, max: 3, verify: true, bubble: "Toca el país." },
];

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

// ══════════════════════════════════════════════════════════════════════════
// LIBRO 10 · TEMA 2 — "Fronteras en América Latina"   (D.C.D. CS.4.1.44)
// Material: libro pp. 45-46 + cuaderno pp. 30-31.  Edad 14.
//
// ⭐ 3 + 4 + 3 = 10 JUSTAS. Este tema no necesita que el motor escale nada:
//    una partida perfecta da 10 porque las rondas suman 10.
//
// Los tres verbos, distintos entre sí y distintos de los del Tema 1 del mismo
// libro (girar una llave · fundir dos piezas · verter sobre un mapa):
//    R1  APILAR bloques en una pirámide de niveles
//    R2  ENTREGAR un trozo de territorio de un país a otro
//    R3  TENDER un cable entre dos bornes
//
// ⚠ LA GRAN COLOMBIA NO SE TOCA AQUÍ. El Libro 9 · Tema 1 ya la cuenta entera
//   (1819 Angostura · 1822 Quito · 1830 la ruptura). Este tema se queda con lo
//   que es suyo: la raíz colonial de las fronteras y las cuatro guerras.
// ⚠ FUERA A PROPÓSITO: las dos fotos de la p. 46 (soldados paraguayos y la del
//   Cenepa) son PERSONAS REALES — ni se usan ni se generan. Tampoco el QR ni la
//   lista de autores de "Mi experiencia con la Literatura".
// ══════════════════════════════════════════════════════════════════════════

// ══════════════════════════════════════════════════════════════════
// R1 · "La pirámide colonial" — APILAR los bloques del gobierno colonial.
//
// Del cuaderno p. 30, ejercicio 1. Es la tesis del tema: las fronteras de hoy
// nacen del reparto colonial ("estas demarcaciones iniciales sirvieron como
// base para la construcción de los nuevos Estados nación").
//
// ⚠ SE RESUELVE LEYENDO (regla 18): la cita de arriba nombra los dos
//   virreinatos y las seis audiencias con todas las letras, y nombra aparte
//   los países de 1825 — que son los INTRUSOS. Sin esa segunda frase los
//   intrusos serían adivinanza, no lectura.
// ⚠ EL HUECO DICE EL NIVEL, NO EL NOMBRE: los dos de arriba son anchos y
//   rotulados VIRREINATOS; los cuatro de abajo, estrechos y rotulados REALES
//   AUDIENCIAS. La decisión es de qué piso es cada nombre.
// ⚠ Un piso no acepta bloques hasta que el de abajo está lleno: es lo que
//   cuenta el tema — las audiencias sostienen y Lima manda.
// ══════════════════════════════════════════════════════════════════

const J11_L10_CITA_COLONIA =
  "La Corona estableció virreinatos, como el Virreinato del Perú y el Virreinato de Nueva Granada. " +
  "También designó otros centros de poder político, conocidos como Reales Audiencias, subordinadas a Lima: " +
  "Santa Fe de Bogotá, La Plata, Chile, Panamá, Buenos Aires y Cuzco. " +
  "En 1825, al concluir las guerras de emancipación, el territorio hispanoamericano estaba conformado por " +
  "México, las Provincias Unidas de América Central, la Gran Colombia, Perú, Bolivia, Chile, Argentina-Uruguay y Paraguay.";

const J11_L10_VIRREINATOS = ["Virreinato del Perú", "Virreinato de Nueva Granada"];
const J11_L10_AUDIENCIAS = ["Santa Fe de Bogotá", "La Plata", "Chile", "Panamá", "Buenos Aires", "Cuzco"];
// Los intrusos son PAÍSES DE 1825, de la segunda frase de la cita: no son ni
// virreinato ni audiencia, y quedarse en la bandeja es lo correcto.
const J11_L10_NACIONES = ["México", "Bolivia", "Paraguay", "Provincias Unidas de América Central", "Argentina-Uruguay"];

// ⚠ LO PIDIO LA AUTORA el 2026-12-08, mirando la ronda: once bloques para
//   ocho huecos era "mucho para arrastrar". Ahora la ronda ensena 4 de las 6
//   audiencias y 2 de las 5 naciones -> 8 bloques, 6 huecos. El banco entero
//   sigue aqui: lo que cambia es cuanto se ensena de golpe, no cuanto hay.
// ⚠ Los cap de anti-repeticion son 1 y 2 a proposito: un cap que deje el banco
//   con exactamente k items convierte el reparto en el complemento del anterior.
function j11L10T2R1Build() {
  const ia = j11PickIdx(J11_L10_AUDIENCIAS, 4, "j11-l10t2-r1a");
  j11Commit("j11-l10t2-r1a", ia, 1);
  const idx = j11PickIdx(J11_L10_NACIONES, 2, "j11-l10t2-r1");
  j11Commit("j11-l10t2-r1", idx, 2);
  const audiencias = ia.map((i) => J11_L10_AUDIENCIAS[i]);
  const intrusos = idx.map((i) => J11_L10_NACIONES[i]);
  const bloques = j11Shuffle(
    J11_L10_VIRREINATOS.map((n) => ({ n: n, nivel: "virrey" }))
      .concat(audiencias.map((n) => ({ n: n, nivel: "audiencia" })))
      .concat(intrusos.map((n) => ({ n: n, nivel: "fuera" })))
  );
  return { bloques: bloques };
}

function L10T2R1Piramide({ onSolve, verifyRef, say, onClear, listo }) {
  const [pide] = useStateG(j11L10T2R1Build);
  // puesto[i] = nombre del bloque en el hueco i. 0-1 virreinatos, 2-5 audiencias.
  const [puesto, setPuesto] = useStateG([null, null, null, null, null, null]);
  const [enMano, setEnMano] = useStateG(null);
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const baseLlena = puesto.slice(2).every((x) => x !== null);
  const todoLleno = puesto.every((x) => x !== null);
  const colocados = puesto.filter((x) => x !== null).length;
  const sobran = pide.bloques.filter(function (b) { return puesto.indexOf(b.n) < 0; });

  useEffectG(() => {
    if (listo) listo(verificado ? null : (todoLleno ? null : "Llena la pirámide"));
  }, [todoLleno, verificado, listo]);

  // ⚠ onClear espera un OBJETO {puede, fn}. Pasarle la función suelta hace que
  //   React la tome por un updater y la ejecute en cada render.
  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({
      puede: colocados > 0,
      fn: function () {
        setPuesto(function (p) {
          const q = p.slice();
          for (let i = q.length - 1; i >= 0; i--) if (q[i] !== null) { q[i] = null; break; }
          return q;
        });
        setEnMano(null);
      },
    });
  }, [colocados, verificado, onClear]);

  function nivelDe(i) { return i < 2 ? "virrey" : "audiencia"; }
  function aceptaHueco(i) { return nivelDe(i) === "audiencia" || baseLlena; }

  // ⚠ El lienzo va escalado con transform: scale(): todo pasa por el rect real.
  function huecoEn(clientX, clientY) {
    let hit = null;
    for (let i = 0; i < 6; i++) {
      const el = huecoRef.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) hit = i;
    }
    return hit;
  }
  function tomar(e, nombre, desdeHueco) {
    if (verificado) return;
    e.preventDefault();
    setEnMano(nombre);
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, n: nombre, desde: typeof desdeHueco === "number" ? desdeHueco : null });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) {
    if (!arrastre) return;
    setArrastre(function (a) { return a ? { ...a, x: e.clientX, y: e.clientY, sobre: huecoEn(e.clientX, e.clientY) } : a; });
  }
  function soltar(e) {
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    // Toque seco sobre un bloque ya puesto: lo devuelve a la bandeja. Sin el
    // umbral de 7 px, el propio hueco queda bajo el dedo y se lo traga otra vez.
    const quieto = a.desde !== null && Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 7;
    if (quieto) { soltarEn(a, null); return; }
    soltarEn(a, huecoEn(e.clientX, e.clientY));
  }
  function soltarEn(a, destino) {
    setPuesto(function (p) {
      const q = p.slice();
      if (a.desde !== null) q[a.desde] = null;
      if (destino !== null && aceptaHueco(destino)) {
        // Si el hueco ya tenía algo, lo devuelve a la bandeja.
        q[destino] = a.n;
      }
      return q;
    });
    setEnMano(null);
  }
  // Respaldo táctil: bloque en la mano + toque en el hueco.
  function tocarHueco(e, i) {
    if (verificado) return;
    if (puesto[i] !== null) { tomar(e, puesto[i], i); return; }
    if (enMano === null || !aceptaHueco(i)) return;
    e.preventDefault();
    const n = enMano;
    setPuesto(function (p) { const q = p.slice(); for (let k = 0; k < q.length; k++) if (q[k] === n) q[k] = null; q[i] = n; return q; });
    setEnMano(null);
  }

  // ⚠ EL REVELADO (lo cazo la autora el 2026-12-09: "¿seguro estas correcto
  //   sobre las opciones que estan mal?"). Marcar el fallo en rojo sin enseñar
  //   el acierto no enseña nada — ella misma no pudo comprobarlo mirando la
  //   pantalla. Cada hueco fallado enseña DEBAJO el nombre que le tocaba, en
  //   verde, sin borrar lo que puso el niño (esa es la regla: se ven los dos).
  const VIR_EN_JUEGO = pide.bloques.filter(function (b) { return b.nivel === "virrey"; }).map(function (b) { return b.n; });
  const AUD_EN_JUEGO = pide.bloques.filter(function (b) { return b.nivel === "audiencia"; }).map(function (b) { return b.n; });
  // El marcado NO depende del orden (verificar solo mira el piso), pero el revelado SI
  // se escribe casilla por casilla: si repartiera por indice podria escribir en verde un
  // nombre que el chico ya coloco bien en la casilla de al lado. Se reparten solo los
  // que faltan, en el orden en que quedan los huecos sin resolver.
  function faltantes(nivel, banco) {
    const ya = [];
    for (let i = 0; i < 6; i++) {
      if (puesto[i] && nivelCorrecto(puesto[i]) === nivelDe(i) && nivelDe(i) === nivel) ya.push(puesto[i]);
    }
    return banco.filter(function (n) { return ya.indexOf(n) < 0; });
  }
  function correctoDe(i) {
    const nivel = nivelDe(i);
    const banco = nivel === "virrey" ? VIR_EN_JUEGO : AUD_EN_JUEGO;
    const resto = faltantes(nivel, banco);
    let k = 0;
    for (let j = 0; j < i; j++) {
      if (nivelDe(j) !== nivel) continue;
      const okj = puesto[j] && nivelCorrecto(puesto[j]) === nivel;
      if (!okj) k++;
    }
    return resto[k] || "";
  }

  function nivelCorrecto(nombre) {
    if (J11_L10_VIRREINATOS.indexOf(nombre) >= 0) return "virrey";
    if (J11_L10_AUDIENCIAS.indexOf(nombre) >= 0) return "audiencia";
    return "fuera";
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true); setArrastre(null); setEnMano(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    let bien = 0;
    for (let i = 0; i < 6; i++) if (puesto[i] && nivelCorrecto(puesto[i]) === nivelDe(i)) bien++;
    const ganadas = Math.round((3 * bien) / 6);
    setTimeout(function () {
      onSolve(bien === 6, {
        emoji: "🏛️", a: "La pirámide del gobierno colonial",
        userAnswer: "acertaste " + bien + " de 6 bloques",
        correctAnswer: "arriba los dos virreinatos, abajo las reales audiencias",
      }, ganadas);
    }, 1800);
  }
  verifyRef.current = verificar;

  function Bloque(props) {
    const ancho = props.ancho;
    return (
      <div style={{
        width: ancho, minHeight: 44, boxSizing: "border-box", padding: "4px 6px",
        borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center",
        textAlign: "center", background: props.fondo, border: "2px solid " + props.borde,
        fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: ancho > 130 ? 11.5 : 10.5,
        lineHeight: 1.15, color: props.color || "#2d1f05",
        boxShadow: props.sombra || "0 2px 5px rgba(0,0,0,0.3)",
      }}>{props.children}</div>
    );
  }

  const PISO = [
    { ini: 0, fin: 2, ancho: 150, rotulo: "VIRREINATOS" },
    { ini: 2, fin: 6, ancho: 100, rotulo: "REALES AUDIENCIAS" },
  ];

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, minHeight: 44, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "6px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>
          Levanta la pirámide del gobierno colonial en América.
        </span>
      </div>

      {/* La cita del cuaderno: es de donde sale TODO lo que hay que decidir. */}
      <div data-qa="cita" style={{ width: 452, boxSizing: "border-box", borderRadius: 10, border: "1.5px solid rgba(242,194,96,0.45)", background: "rgba(0,0,0,0.28)", padding: "6px 11px", fontFamily: "var(--ed-font-ui)", fontWeight: 600, fontSize: 10.5, lineHeight: 1.32, color: "#ffeec2", textAlign: "left" }}>
        {J11_L10_CITA_COLONIA}
      </div>

      {/* La pirámide. La CORONA viene puesta: es el título del montón. */}
      <div data-qa="piramide" style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: verificado ? 8 : 12 }}>
        <Bloque ancho={170} fondo="linear-gradient(180deg,#ffe49a,#f2c260)" borde="#a97c15">👑 LA CORONA</Bloque>
        {PISO.map(function (piso, pi) {
          return (
            <div key={pi} style={{ display: "flex", alignItems: "center", gap: 10 }}>
              {Array.from({ length: piso.fin - piso.ini }).map(function (_, k) {
                const i = piso.ini + k;
                const n = puesto[i];
                const abierto = aceptaHueco(i);
                const apuntado = !verificado && arrastre && arrastre.sobre === i && abierto;
                const ok = verificado && n && nivelCorrecto(n) === nivelDe(i);
                const mal = verificado && n && nivelCorrecto(n) !== nivelDe(i);
                const vacio = verificado && !n;
                const fondo = mal ? "linear-gradient(180deg,#ffb3b3,#ff6b6b)"
                  : ok ? "linear-gradient(180deg,#8ef0c4,#2ecc8f)"
                  : n ? "linear-gradient(180deg,#f7ecd2,#e6d3a9)"
                  : apuntado ? "rgba(79,216,255,0.3)" : "rgba(0,0,0,0.3)";
                const borde = mal ? "#c4392f" : ok ? "#1b9c6c" : apuntado ? "#4fd8ff"
                  : n ? "rgba(242,194,96,0.8)" : abierto ? "rgba(242,194,96,0.45)" : "rgba(255,255,255,0.14)";
                return (
                  <div key={i} data-qa="hueco" data-nivel={nivelDe(i)} data-puesto={n || ""} data-apuntado={apuntado ? "1" : "0"}
                    ref={function (el) { huecoRef.current[i] = el; }}
                    onPointerDown={function (e) { e.stopPropagation(); tocarHueco(e, i); }}
                    onPointerMove={function (e) { e.stopPropagation(); mover(e); }}
                    onPointerUp={function (e) { e.stopPropagation(); soltar(e); }}
                    style={{
                      width: piso.ancho, minHeight: verificado ? 52 : 44, boxSizing: "border-box", padding: "3px 5px",
                      borderRadius: 7, border: (n || apuntado ? "2px solid " : "2px dashed ") + borde,
                      background: fondo, display: "flex", alignItems: "center", justifyContent: "center",
                      textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800,
                      fontSize: piso.ancho > 130 ? 11 : 10,
                      lineHeight: 1.12, color: n ? (mal ? "#4a0f0f" : ok ? "#06381f" : "#2d1f05") : "rgba(255,255,255,0.45)",
                      opacity: abierto || n ? 1 : 0.45, touchAction: "none",
                      cursor: verificado ? "default" : (n || (enMano && abierto) ? "pointer" : "default"),
                      boxShadow: apuntado ? "0 0 0 3px rgba(79,216,255,0.35)" : (n ? "0 2px 5px rgba(0,0,0,0.3)" : "none"),
                    }}>
                    {mal || vacio ? (
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 2, width: "100%" }}>
                        {n && <span style={{ fontSize: piso.ancho > 130 ? 10 : 9, opacity: 0.85, textDecoration: "line-through" }}>{n}</span>}
                        <span data-qa="revelado" style={{ fontSize: piso.ancho > 130 ? 10.5 : 9.5, fontWeight: 900, color: "#06381f", background: "linear-gradient(180deg,#8ef0c4,#2ecc8f)", border: "1.5px solid #1b9c6c", borderRadius: 5, padding: "1px 4px", width: "100%", boxSizing: "border-box" }}>{correctoDe(i)}</span>
                      </div>
                    ) : (n || "")}
                  </div>
                );
              })}
            </div>
          );
        })}
        <div style={{ display: "flex", gap: 18, marginTop: -2 }}>
          <span className="ed-label" style={{ fontSize: 9, color: "rgba(255,255,255,0.55)" }}>▲ VIRREINATOS</span>
          <span className="ed-label" style={{ fontSize: 9, color: "rgba(255,255,255,0.55)" }}>▼ REALES AUDIENCIAS</span>
        </div>
      </div>

      {/* La bandeja. Los bloques que no son ni virreinato ni audiencia se
          quedan aquí: dejarlos es la respuesta correcta. */}
      <div data-qa="bandeja" style={{ width: 452, minHeight: 82, display: "flex", flexWrap: "wrap", gap: 7, alignItems: "center", justifyContent: "center" }}>
        {verificado ? (
          // ⚠ ANTES MENTIA (2026-12-09): el cartel decia "lo que queda abajo son
          //   paises de 1825" SIEMPRE, incluso cuando el niño habia metido esos
          //   paises dentro de la piramide y abajo no quedaba ninguno. Ahora la
          //   bandeja enseña lo que de verdad quedo, marcado uno a uno, y el
          //   cartel solo sale si quedo algun pais.
          <div data-qa="bandeja-final" style={{ display: "flex", flexWrap: "wrap", gap: 5, alignItems: "center", justifyContent: "center", width: "100%" }}>
            {sobran.map(function (b) {
              const bienFuera = b.nivel === "fuera";
              return (
                <div key={b.n} data-qa="sobra" data-nombre={b.n} data-bien={bienFuera ? "1" : "0"} style={{
                  // ⚠ LO PIDIO LA AUTORA el 2026-12-09: "el pais que no va en ningun
                  //   lugar solo dejalo ahi sin marcar ni colorear". Antes salia en
                  //   VERDE con ✓, y ese ✓ premiaba algo que ella no habia hecho:
                  //   nunca toco Mexico, se quedo ahi solo. Mismo criterio que la R2:
                  //   solo habla lo que necesita explicacion.
                  padding: "4px 8px", borderRadius: 7, boxSizing: "border-box",
                  // ⚠ AMBAR, no rojo: "te falto" no es lo mismo que "lo hiciste mal",
                  //   y el resto del catalogo (juegos 6, 10 y 12) ya lo distinguia asi.
                  //   La autora mando unificarlo el 2026-12-09: "unifica el te falto en
                  //   ambar en todos". El rojo queda para lo que SI hizo y estaba mal.
                  background: bienFuera ? "rgba(0,0,0,0.3)" : "linear-gradient(180deg,#ffe6a1,#f2c260)",
                  border: "2px solid " + (bienFuera ? "rgba(255,255,255,0.18)" : "#c98a1e"),
                  fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, lineHeight: 1.15,
                  color: bienFuera ? "rgba(255,255,255,0.55)" : "#4a3608",
                }}>{(bienFuera ? "" : "✗ ") + b.n + (bienFuera ? "" : " · te faltó")}</div>
              );
            })}
            {sobran.some(function (b) { return b.nivel === "fuera"; }) && (
              <div style={{ width: "100%", textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11, color: "#fce9a8", lineHeight: 1.3, marginTop: 2 }}>
                Los países de 1825 se quedan fuera: no son piezas del gobierno colonial.
              </div>
            )}
          </div>
        ) : (
          pide.bloques.filter(function (b) { return puesto.indexOf(b.n) < 0; }).map(function (b) {
            const mano = enMano === b.n;
            return (
              <div key={b.n} data-qa="bloque" data-nombre={b.n} data-enmano={mano ? "1" : "0"}
                onPointerDown={function (e) { e.stopPropagation(); tomar(e, b.n); }}
                onPointerMove={function (e) { e.stopPropagation(); mover(e); }}
                onPointerUp={function (e) { e.stopPropagation(); soltar(e); }}
                style={{
                  padding: "5px 9px", borderRadius: 7, boxSizing: "border-box",
                  background: mano ? "linear-gradient(180deg,#fff6de,#ffe49a)" : "linear-gradient(180deg,#f7ecd2,#e6d3a9)",
                  border: "2px solid " + (mano ? "#4fd8ff" : "rgba(242,194,96,0.7)"),
                  fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, lineHeight: 1.15,
                  color: "#2d1f05", cursor: "grab", touchAction: "none",
                  opacity: arrastre && arrastre.n === b.n ? 0.25 : 1,
                  boxShadow: mano ? "0 0 0 3px rgba(79,216,255,0.35)" : "0 2px 5px rgba(0,0,0,0.3)",
                }}>{b.n}</div>
            );
          })
        )}
        {!verificado && todoLleno && (
          <div data-qa="bandeja-lista" style={{ width: "100%", textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, color: "#fce9a8" }}>
            La pirámide está completa. Pulsa ¡VERIFICAR!
          </div>
        )}
      </div>

      {arrastre && (
        <PortalToBody>
          <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", pointerEvents: "none", zIndex: 9999 }}>
            <div style={{ padding: "5px 9px", borderRadius: 7, background: "linear-gradient(180deg,#fff6de,#ffe49a)", border: "2px solid #f2c260", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, color: "#2d1f05", boxShadow: "0 6px 16px rgba(0,0,0,0.5)" }}>{arrastre.n}</div>
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R2 · "El mapa que cambió de manos" — ENTREGAR un trozo de territorio.
//
// De la Guerra México-estadounidense (libro p. 46). El mapa sale de Natural
// Earth, capa admin-1: los territorios son los de verdad, ni uno dibujado a
// ojo (`.planning/gen-mapa-l10t2.js`).
//
// ⚠ SOLO LOS CINCO QUE EL LIBRO NOMBRA ENTEROS. Colorado, Kansas, Wyoming y
//   Oklahoma quedan fuera: el libro dice "una PARTE de", y mover el estado
//   entero sería decir algo que el libro no dice. TEXAS también queda fuera —
//   se anexó en 1846, ANTES del tratado, así que no es territorio cedido en él.
// ⚠ LOS QUE SE QUEDAN SON ESTADOS MEXICANOS DE VERDAD (Sonora, Chihuahua…),
//   no estados de EE. UU. apagados: así la decisión es real y no hay nada que
//   se acierte por no tocarlo… salvo lo que se avisa abajo.
// ⚠ EL SUELO DE ESTA RONDA NO ES 0, ES 1: los dos territorios que México
//   conservó arrancan ya del lado mexicano, de modo que quien no mueva nada
//   acierta esos dos (2 de 6 ≈ 1 ⭐). Mismo caso que la R3 del Libro 4.
// ══════════════════════════════════════════════════════════════════

// ⚠ SIN EL AÑO, Y ES LA DECISIÓN CORRECTA. La p. 46 escribe "en 1846" en la
//   frase del tratado y "1846-1848" en el título de la guerra. Comprobado en
//   fuentes primarias (Archivo Nacional de EE. UU., Biblioteca del Congreso,
//   CNDH de México): el Tratado de Guadalupe Hidalgo se firmó el 2 de FEBRERO
//   DE 1848. O sea que el "1846" de esa frase es una ERRATA del libro.
//   Se cita la frase sin año: asi el juego no repite el error ni contradice al
//   libro impreso que el chico tiene delante. Lo decidio la autora el
//   2026-12-08, con el dato ya comprobado.
// ⚠ LO DECIDIO LA AUTORA el 2026-12-08 ("lectura corta"). La cita completa del
//   libro nombraba "California, Arizona, Nuevo Mexico, Nevada, Utah": era
//   exactamente la lista de piezas que hay que arrastrar, asi que la ronda se
//   resolvia copiando el texto en vez de mirando el mapa. Se queda el contexto
//   y se va la lista. Lo demas que se cayo (Colorado, Kansas, Wyoming y
//   Oklahoma) no tenia pieza en el tablero, y la compensacion no se juega.
// ⚠ SIGUE SIN AÑO a proposito: la p. 46 dice "en 1846", pero el tratado se
//   firmo el 2 de febrero de 1848 (Archivo Nacional de EE. UU., Biblioteca del
//   Congreso, CNDH Mexico). Sin año, el juego no repite la errata ni le lleva
//   la contraria al libro que el chico tiene abierto al lado.
const J11_L10_CITA_TRATADO =
  "Tras varias campañas militares, se firmó el Tratado de Guadalupe Hidalgo, en el que México cedió " +
  "territorios a Estados Unidos a cambio de una compensación económica.";

const J11_L10_CEDIDOS = ["California", "Arizona", "Nuevo Mexico", "Nevada", "Utah"];
const J11_L10_MEXICANOS = ["Baja California", "Sonora", "Chihuahua", "Coahuila", "Nuevo Leon", "Tamaulipas", "Sinaloa"];
// Lo que se ESCRIBE en pantalla lleva tilde; la clave del mapa generado, no
// (Natural Earth viene sin tildes en estos dos).
const J11_L10_ROTULO = { "Nuevo Mexico": "Nuevo México", "Nuevo Leon": "Nuevo León" };
function j11L10Rot(n) { return J11_L10_ROTULO[n] || n; }

function j11L10T2R2Build() {
  const ic = j11PickIdx(J11_L10_CEDIDOS, 4, "j11-l10t2-r2c");
  j11Commit("j11-l10t2-r2c", ic, 1);
  const im = j11PickIdx(J11_L10_MEXICANOS, 2, "j11-l10t2-r2m");
  j11Commit("j11-l10t2-r2m", im, 3);
  return {
    enJuego: ic.map(function (i) { return J11_L10_CEDIDOS[i]; })
      .concat(im.map(function (i) { return J11_L10_MEXICANOS[i]; })),
  };
}

// Dibuja un territorio SUELTO, recortado a su propia caja: así la misma forma
// vale dentro del mapa y dentro del panel de Estados Unidos.
function J11L10Pieza({ nombre, alto, relleno, borde }) {
  const p = J11_L10_MAPA.piezas[nombre];
  if (!p) return null;
  const esc = alto / (p.h + 4);
  return (
    <svg width={Math.max(10, Math.round((p.w + 4) * esc))} height={Math.round(alto)}
      viewBox={(p.x - 2) + " " + (p.y - 2) + " " + (p.w + 4) + " " + (p.h + 4)} style={{ display: "block" }}>
      <path d={p.d} fill={relleno} stroke={borde} strokeWidth={1.6} strokeLinejoin="round" />
    </svg>
  );
}

// ⚠ LO PIDIO LA AUTORA el 2026-12-09, mirando la R2 verificada: "no tengo muy
//   claro entonces que seria correcto y que seria incorrecto". Primero se probo
//   con la frase contando la HISTORIA ("iba a EE. UU." / "se quedaba") y seguia
//   sin quedarle claro, porque eso dice lo que paso, no lo que hizo ella. Lo
//   propuso ella misma: "lo que arrastro, que ahi se muestre si es correcto o no,
//   y si me falto alguno, que se muestre que me falto de seleccionar". La frase
//   habla de SU jugada. Palabras del estudiante, no del libro (regla 31).
// ⚠ LO AFINO LA AUTORA el 2026-12-09: "que es eso de bien dejado, esta bien feo;
//   lo que dice bien entregado solo quiero que tenga un visto y ya, y los que me
//   faltan que diga te falto y con una x; ademas los que se quedan en el mapa
//   deberian quedarse ahi sin ningun visto ni nada". Asi que SOLO habla lo que
//   necesita explicacion: el acierto se dice con el ✓, y lo que quedo en su sitio
//   no se dice de ninguna manera. Cadena vacia = ni linea ni simbolo.
function J11_L10_VEREDICTO(cedido, entregado) {
  if (entregado) return cedido ? "" : "no se cedía";
  return cedido ? "te faltó" : "";
}

function L10T2R2Territorios({ onSolve, verifyRef, say, onClear, listo }) {
  const [pide] = useStateG(j11L10T2R2Build);
  const [entregado, setEntregado] = useStateG([]);   // nombres que pasaron a EE. UU., en orden
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const panelRef = useRefG(null);

  const esCedido = function (n) { return J11_L10_CEDIDOS.indexOf(n) >= 0; };
  const estaEntregado = function (n) { return entregado.indexOf(n) >= 0; };

  useEffectG(() => {
    if (listo) listo(verificado ? null : (entregado.length === 0 ? "Entrega algún territorio" : null));
  }, [entregado.length, verificado, listo]);

  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({
      puede: entregado.length > 0,
      fn: function () { setEntregado(function (e) { return e.slice(0, -1); }); },
    });
  }, [entregado.length, verificado, onClear]);

  function sobrePanel(clientX, clientY) {
    const el = panelRef.current;
    if (!el) return false;
    const r = el.getBoundingClientRect();
    return clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom;
  }
  function tomar(e, nombre, desdePanel) {
    if (verificado) return;
    e.preventDefault();
    setArrastre({ x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, n: nombre, desdePanel: !!desdePanel });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) {
    if (!arrastre) return;
    setArrastre(function (a) { return a ? { ...a, x: e.clientX, y: e.clientY, apunta: sobrePanel(e.clientX, e.clientY) } : a; });
  }
  function soltar(e) {
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    const quieto = Math.hypot(e.clientX - a.x0, e.clientY - a.y0) < 7;
    // Toque seco en el panel: lo devuelve al mapa. Arrastre al panel: lo entrega.
    if (a.desdePanel) {
      if (quieto || !sobrePanel(e.clientX, e.clientY)) setEntregado(function (p) { return p.filter(function (x) { return x !== a.n; }); });
      return;
    }
    if (sobrePanel(e.clientX, e.clientY)) setEntregado(function (p) { return p.indexOf(a.n) >= 0 ? p : p.concat([a.n]); });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true); setArrastre(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    let bien = 0;
    pide.enJuego.forEach(function (n) { if (esCedido(n) === estaEntregado(n)) bien++; });
    const ganadas = Math.round((4 * bien) / 6);
    setTimeout(function () {
      onSolve(bien === 6, {
        emoji: "🗺️", a: "Lo que México cedió en Guadalupe Hidalgo",
        userAnswer: "acertaste " + bien + " de 6 territorios",
        correctAnswer: "cedidos: " + pide.enJuego.filter(esCedido).map(j11L10Rot).join(", "),
      }, ganadas);
    }, 1800);
  }
  verifyRef.current = verificar;

  const M = J11_L10_MAPA;
  // ⚠ Al acortar la cita (2026-12-08) la ronda se quedo 27 px mas baja que la
  //   R1 y la R3. El mapa crece para ocuparlos, pero LO QUE MANDA ES EL ANCHO,
  //   no el alto: el carril mide 470 y mapa + panel ya iban en 454, asi que el
  //   mapa solo puede crecer un 3 % sin distorsion ni invadir los botones.
  //   El viewBox no se toca: la forma es la misma, solo se dibuja mas grande.
  const MW = Math.round(M.w * 1.03), MH = Math.round(M.h * 1.03);
  // ⚠ LO PIDIO LA AUTORA el 2026-12-09: "si me falto alguno mas, que se muestre
  //   que me falto de seleccionar". Al verificar, los cedidos que se quedaron en
  //   el mapa VIAJAN al panel con su ✗. Se le advirtio que asi se pierde de vista
  //   donde los habia dejado ella (regla 12) y lo eligio igual.
  //   Queda, al verificar: PANEL = lo que salio de Mexico (y lo que debia salir),
  //   MAPA = lo que se quedo. El marcador NO usa esto: sigue con estaEntregado.
  function enElPanel(n) { return estaEntregado(n) || (verificado && esCedido(n)); }
  const enPanel = pide.enJuego.filter(enElPanel);
  // ⚠ El panel tiene alto FIJO (el del mapa) y recorta lo que sobra, asi que la
  //   ficha se encoge segun cuantas haya. Con las seis entregadas y alto fijo 34
  //   cortaba 54 px ANTES de la linea de destino, y 113 con ella: un recorte que
  //   nadie habia medido porque las sondas entregaban solo los cedidos. Lo mide
  //   .planning/destino-l10t2.js con TODOS=1.
  const PANEL_GAP = enPanel.length >= 5 ? 3 : 5;
  const PANEL_TEXTO = verificado ? 21 : 11;   // rotulo + veredicto ("te falto" / "no se cedia" caben en un renglon)
  const PANEL_FICHA = Math.max(
    14,
    Math.min(34, Math.floor((MH - 12 - 26 - (Math.max(1, enPanel.length) - 1) * PANEL_GAP) / Math.max(1, enPanel.length)) - PANEL_TEXTO)
  );

  // Color final de cada territorio: ámbar mientras se juega (regla 20), y al
  // verificar verde si su lado es el que tocaba, rojo si no.
  // ⚠ LO PIDIO LA AUTORA el 2026-12-08: "no se nota mucho". El relleno era
  //   TRANSLUCIDO (rgba .55/.6) y el verde del juego se veia por debajo, asi que
  //   la pieza jugable quedaba del mismo caqui que el mapa de fondo. Va SOLIDO,
  //   como el revelado: sobre este fondo, translucido no distingue nada.
  function pinta(n) {
    const enJuego = pide.enJuego.indexOf(n) >= 0;
    const NEUTRO = { f: "rgba(255,255,255,0.07)", s: "rgba(255,255,255,0.16)" };
    if (!enJuego) return NEUTRO;
    if (!verificado) return { f: "#f2c260", s: "#fff3cf" };
    // ⚠ LO PIDIO LA AUTORA el 2026-12-09: "los países que se quedan en el mapa no
    //   deberían pintarse de verde". Es la misma regla de siempre: acertar SIN
    //   HACER NADA no se premia. El que se queda y hacia bien en quedarse se pinta
    //   como el resto de Mexico, que es justo lo que quiere decir: siguio siendo
    //   mexicano. Verde y rojo quedan para lo que ella movio o dejo de mover.
    if (!estaEntregado(n) && !esCedido(n)) return NEUTRO;
    if (esCedido(n) === estaEntregado(n)) return { f: "#2ecc8f", s: "#d6fff0" };
    // ⚠ AMBAR para lo que FALTO y rojo para lo que hizo mal: lo mando unificar la
    //   autora el 2026-12-09 con el resto del catalogo. No es lo mismo olvidarse
    //   que equivocarse.
    if (esCedido(n)) return { f: "#f2c260", s: "#ffe6a1" };   // se lo dejo: te falto
    return { f: "#ff6b6b", s: "#ffe0e0" };                     // lo entrego de mas
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 27 }}>
      <div data-qa="enunciado" style={{ width: 452, minHeight: 44, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "6px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>
          Entrega a Estados Unidos los territorios que México cedió en el tratado.
        </span>
      </div>

      <div data-qa="cita" style={{ width: 452, boxSizing: "border-box", borderRadius: 10, border: "1.5px solid rgba(242,194,96,0.45)", background: "rgba(0,0,0,0.28)", padding: "6px 11px", fontFamily: "var(--ed-font-ui)", fontWeight: 600, fontSize: 10.5, lineHeight: 1.32, color: "#ffeec2", textAlign: "left" }}>
        {J11_L10_CITA_TRATADO}
      </div>

      <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
        {/* EL MAPA — México de una pieza, con sus territorios encima. */}
        <div data-qa="mapa" style={{ position: "relative", width: MW, height: MH }}>
          <svg width={MW} height={MH} viewBox={"0 0 " + M.w + " " + M.h} style={{ display: "block", touchAction: "none" }}>
            <path d={M.resto} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.16)" strokeWidth={0.7} />
            {Object.keys(M.piezas).map(function (n) {
              const enJuego = pide.enJuego.indexOf(n) >= 0;
              const fuera = enElPanel(n);
              const c = pinta(n);
              return (
                <path key={n} data-qa={enJuego ? "pieza" : "fondo"} data-nombre={n} data-entregado={fuera ? "1" : "0"}
                  d={M.piezas[n].d}
                  fill={fuera ? "none" : c.f}
                  stroke={c.s} strokeWidth={enJuego ? 1.6 : 0.8}
                  strokeDasharray={fuera ? "4 3" : undefined}
                  strokeLinejoin="round"
                  style={{ cursor: enJuego && !fuera && !verificado ? "grab" : "default", touchAction: "none" }}
                  onPointerDown={function (e) { if (enJuego && !fuera) { e.stopPropagation(); tomar(e, n, false); } }}
                  onPointerMove={function (e) { e.stopPropagation(); mover(e); }}
                  onPointerUp={function (e) { e.stopPropagation(); soltar(e); }} />
              );
            })}
            {pide.enJuego.map(function (n) {
              if (enElPanel(n)) return null;
              const p = M.piezas[n];
              const ok = verificado && esCedido(n) === estaEntregado(n);
              const mal = verificado && !ok;
              return (
                <text key={n} data-qa="rotulo" data-nombre={n} x={p.cx} y={verificado && J11_L10_VEREDICTO(esCedido(n), estaEntregado(n)) ? p.cy - 6 : p.cy} textAnchor="middle" dominantBaseline="middle"
                  style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9, fill: "#fff", paintOrder: "stroke", stroke: "rgba(0,0,0,0.75)", strokeWidth: 2.6, pointerEvents: "none" }}>
                  <tspan x={p.cx}>{(mal ? "✗ " : "") + j11L10Rot(n)}</tspan>
                  {verificado && !!J11_L10_VEREDICTO(esCedido(n), estaEntregado(n)) && (
                    <tspan x={p.cx} dy={11.5} data-qa="destino" style={{ fontSize: 8, fontWeight: 900, fill: "#8ef0c4" }}>
                      {J11_L10_VEREDICTO(esCedido(n), estaEntregado(n))}
                    </tspan>
                  )}
                </text>
              );
            })}
          </svg>
          <div className="ed-label" style={{ position: "absolute", left: 4, bottom: 2, fontSize: 9, color: "rgba(255,255,255,0.5)" }}>MÉXICO</div>
        </div>

        {/* EL PANEL de Estados Unidos: donde aterriza lo entregado. */}
        <div data-qa="panel" ref={panelRef} style={{
          width: 118, height: MH, boxSizing: "border-box", borderRadius: 10,
          border: "2px " + (arrastre && arrastre.apunta ? "solid #4fd8ff" : "dashed rgba(242,194,96,0.5)"),
          background: arrastre && arrastre.apunta ? "rgba(79,216,255,0.18)" : "rgba(0,0,0,0.3)",
          padding: "6px 5px", display: "flex", flexDirection: "column", alignItems: "center", gap: PANEL_GAP,
          boxShadow: arrastre && arrastre.apunta ? "0 0 0 3px rgba(79,216,255,0.3)" : "none", overflow: "hidden",
        }}>
          <div className="ed-label" style={{ fontSize: 9, color: "#fce9a8", textAlign: "center", lineHeight: 1.2 }}>ESTADOS<br />UNIDOS</div>
          {enPanel.length === 0 && !verificado && (
            <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.3, color: "rgba(255,255,255,0.45)" }}>
              Arrastra aquí los territorios cedidos.
            </div>
          )}
          {enPanel.map(function (n) {
            const c = pinta(n);
            return (
              <div key={n} data-qa="entregado" data-nombre={n} data-falto={!estaEntregado(n) ? "1" : "0"}
                onPointerDown={function (e) { e.stopPropagation(); tomar(e, n, true); }}
                onPointerMove={function (e) { e.stopPropagation(); mover(e); }}
                onPointerUp={function (e) { e.stopPropagation(); soltar(e); }}
                style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 1, cursor: verificado ? "default" : "pointer", touchAction: "none", opacity: arrastre && arrastre.n === n ? 0.25 : 1 }}>
                <J11L10Pieza nombre={n} alto={PANEL_FICHA} relleno={c.f} borde={c.s} />
                <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 9, lineHeight: 1.1, color: verificado ? (esCedido(n) === estaEntregado(n) ? "#8ef0c4" : esCedido(n) ? "#ffd98a" : "#ffb3b3") : "#fce9a8", textAlign: "center" }}>
                  {(verificado ? (esCedido(n) === estaEntregado(n) ? "✓ " : "✗ ") : "") + j11L10Rot(n)}
                </div>
                {verificado && !!J11_L10_VEREDICTO(esCedido(n), estaEntregado(n)) && (
                  <div data-qa="destino" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 900, fontSize: 8, lineHeight: 1.1, textAlign: "center", color: esCedido(n) && !estaEntregado(n) ? "#ffd98a" : "#8ef0c4" }}>
                    {J11_L10_VEREDICTO(esCedido(n), estaEntregado(n))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {arrastre && (
        <PortalToBody>
          <div style={{ position: "fixed", left: arrastre.x, top: arrastre.y, transform: "translate(-50%,-50%)", pointerEvents: "none", zIndex: 9999, filter: "drop-shadow(0 6px 14px rgba(0,0,0,0.6))" }}>
            <J11L10Pieza nombre={arrastre.n} alto={54} relleno="#f2c260" borde="#fff3cf" />
          </div>
        </PortalToBody>
      )}
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Tiende el cable" — TENDER un cable entre dos bornes.
//
// Las guerras de la p. 46 y lo que cada una le cambió al mapa. La mano es
// distinta a las otras dos de este tema: no se recoge y se suelta una ficha —
// se estira algo entre DOS puntos, y los dos extremos cuentan.
//
// ⚠ SE RESUELVE LEYENDO: los países están nombrados en las dos columnas.
// ⚠ TODO SE PUEDE QUITAR (regla 19): tirar de un borne enchufado desenchufa su
//   cable, y queda en la mano para llevarlo a otro sitio.
// ⚠ Nada verde ni rojo hasta ¡VERIFICAR! (regla 20): el cable tendido va en
//   ámbar, y el que está en el aire, en celeste.
// ⚠ VARIEDAD: tres parejas de un banco de cinco → 10 repartos. Es un banco
//   corto, y es EL TECHO: la autora confirmó el 2026-12-08 que las pp. 45-46 y
//   el cuaderno 30-31 son todo el material del tema. No inventar items para
//   engordarlo (regla 10).
// ══════════════════════════════════════════════════════════════════

const J11_L10_GUERRAS = [
  { g: "Guerra del Pacífico (1879-1884)", c: "Bolivia perdió su salida al mar." },
  { g: "Guerra de la Triple Alianza (1864-1870)", c: "Paraguay perdió cerca del 70 % de su población y el 25 % de su territorio." },
  { g: "Guerra peruano-ecuatoriana (1941)", c: "Tras el Protocolo de Río de Janeiro, Ecuador perdió más de la mitad de su territorio." },
  { g: "Guerra México-estadounidense (1846-1848)", c: "México cedió California, Arizona, Nuevo México, Nevada y Utah." },
  { g: "Guerra del Cenepa (1995)", c: "Tras su fin, con el Acuerdo de Paz de 1998, la región vivió un periodo de paz." },
];

// ⚠ LO PIDIO LA AUTORA el 2026-12-08: "los dos circulos estan cerca, eso esta
//   feo... que sea de unir, porque asi esta todo junto que casi no se nota".
//   Con IZQ 198 + DER 206 los bornes no estaban cerca: estaban SOLAPADOS
//   (izq 203-219, der 213-229), asi que no quedaba canal donde dibujar el cable
//   y la union parecia un boton doble. Las tarjetas se estrechan para dejar
//   ~50 px limpios entre borne y borne. Si se tocan estos tres numeros, volver
//   a medir: el canal es la ronda.
const J11_L10_R3_W = 440, J11_L10_R3_IZQ = 172, J11_L10_R3_DER = 180, J11_L10_R3_FILA = 92, J11_L10_R3_SEP = 18;

function j11L10T2R3Build() {
  const idx = j11PickIdx(J11_L10_GUERRAS, 3, "j11-l10t2-r3");
  j11Commit("j11-l10t2-r3", idx, 1);
  // La columna de la derecha va revuelta aparte: si no, la primera guerra
  // tendría siempre enfrente su propia consecuencia.
  const der = j11Shuffle(idx.slice());
  return { izq: idx, der: der };
}

// Vive FUERA del componente a proposito. Definido dentro, React lo tomaba por un
// componente distinto en cada render y DESMONTABA Y VOLVIA A MONTAR los seis
// bornes en cada pointermove: eso era el "lag" que noto la autora al arrastrar.
function J11L10R3Borne(props) {
  const enchufado = props.enchufado, apuntado = props.apuntado;
  return (
    <div data-qa="borne" data-lado={props.lado} data-k={props.k} data-enchufado={enchufado ? "1" : "0"}
      ref={props.guardaRef}
      onPointerDown={function (e) { e.stopPropagation(); props.onTomar(e, props.lado, props.k); }}
      onPointerMove={function (e) { e.stopPropagation(); props.onMover(e); }}
      onPointerUp={function (e) { e.stopPropagation(); props.onSoltar(e); }}
      style={{
        width: 16, height: 16, borderRadius: "50%", boxSizing: "border-box",
        border: "3px solid " + (apuntado ? "#4fd8ff" : enchufado ? "#f2c260" : "rgba(242,194,96,0.55)"),
        background: apuntado ? "#4fd8ff" : enchufado ? "#f2c260" : "rgba(0,0,0,0.55)",
        boxShadow: apuntado ? "0 0 0 4px rgba(79,216,255,0.35)" : "none",
        cursor: props.verificado ? "default" : "pointer", touchAction: "none", flex: "0 0 auto",
      }} />
  );
}

function L10T2R3Cables({ onSolve, verifyRef, say, onClear, listo }) {
  const [pide] = useStateG(j11L10T2R3Build);
  const [cables, setCables] = useStateG([]);        // [{i, j}] índices de FILA, no del banco
  const [arrastre, setArrastre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const [, setTick] = useStateG(0);
  const cajaRef = useRefG(null);
  const borneRef = useRefG({});
  const refCbs = useRefG({});
  const cuadro = useRefG(0);
  const ultimo = useRefG(null);

  // Un callback de ref FIJO por borne: uno nuevo en cada render hace que React
  // lo suelte y lo vuelva a tomar en cada movimiento.
  function refBorne(lado, k) {
    const clave = lado + k;
    if (!refCbs.current[clave]) {
      refCbs.current[clave] = function (el) { borneRef.current[clave] = el; };
    }
    return refCbs.current[clave];
  }

  // Las posiciones de los bornes solo existen tras el primer pintado.
  useEffectG(function () { setTick(function (t) { return t + 1; }); }, []);

  useEffectG(() => {
    if (listo) listo(verificado ? null : (cables.length === 3 ? null : "Une las tres parejas"));
  }, [cables.length, verificado, listo]);

  useEffectG(() => {
    if (!onClear) return;
    if (verificado) { onClear(null); return; }
    onClear({
      puede: cables.length > 0,
      fn: function () { setCables(function (c) { return c.slice(0, -1); }); },
    });
  }, [cables.length, verificado, onClear]);

  // ⚠ El lienzo va escalado: el rect del contenedor da la escala real, y con
  //   ella los centros de los bornes vuelven a coordenadas lógicas.
  function centro(lado, k) {
    const caja = cajaRef.current, el = borneRef.current[lado + k];
    if (!caja || !el) return null;
    const cr = caja.getBoundingClientRect(), r = el.getBoundingClientRect();
    const s = cr.width / J11_L10_R3_W;
    if (!s) return null;
    return { x: (r.left + r.width / 2 - cr.left) / s, y: (r.top + r.height / 2 - cr.top) / s };
  }
  function borneEn(clientX, clientY, lado) {
    let hit = null;
    for (let k = 0; k < 3; k++) {
      const el = borneRef.current[lado + k];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      // Un borne mide 16 px: se agranda el blanco para que no sea puntería.
      const m = 14;
      if (clientX >= r.left - m && clientX <= r.right + m && clientY >= r.top - m && clientY <= r.bottom + m) hit = k;
    }
    return hit;
  }
  function puntoLogico(clientX, clientY) {
    const caja = cajaRef.current;
    if (!caja) return null;
    const cr = caja.getBoundingClientRect();
    const s = cr.width / J11_L10_R3_W;
    return { x: (clientX - cr.left) / s, y: (clientY - cr.top) / s };
  }

  function tomar(e, lado, k) {
    if (verificado) return;
    e.preventDefault();
    // Tirar de un borne enchufado desenchufa su cable y lo deja en la mano.
    setCables(function (c) { return c.filter(function (x) { return !(lado === "i" ? x.i === k : x.j === k); }); });
    setArrastre({ lado: lado, k: k, p: puntoLogico(e.clientX, e.clientY) });
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  // El raton manda hasta 120 eventos por segundo y cada uno repintaba la ronda
  // entera midiendo cuatro rectangulos. Se guarda el ultimo punto y se pinta una
  // sola vez por cuadro de animacion.
  function aplicarMover(clientX, clientY) {
    const p = puntoLogico(clientX, clientY);
    setArrastre(function (a) {
      if (!a) return a;
      const otro = a.lado === "i" ? "d" : "i";
      return { ...a, p: p, sobre: borneEn(clientX, clientY, otro) };
    });
  }
  function mover(e) {
    if (!arrastre) return;
    ultimo.current = { x: e.clientX, y: e.clientY };
    if (cuadro.current) return;
    cuadro.current = requestAnimationFrame(function () {
      cuadro.current = 0;
      const u = ultimo.current;
      if (u) aplicarMover(u.x, u.y);
    });
  }
  function soltar(e) {
    if (cuadro.current) { cancelAnimationFrame(cuadro.current); cuadro.current = 0; }
    if (!arrastre) return;
    const a = arrastre;
    setArrastre(null);
    const otro = a.lado === "i" ? "d" : "i";
    const k = borneEn(e.clientX, e.clientY, otro);
    if (k === null) return;
    const nuevo = a.lado === "i" ? { i: a.k, j: k } : { i: k, j: a.k };
    // Un borne, un cable: lo que hubiera en cualquiera de los dos extremos sale.
    setCables(function (c) {
      return c.filter(function (x) { return x.i !== nuevo.i && x.j !== nuevo.j; }).concat([nuevo]);
    });
  }

  function correcto(i, j) { return pide.izq[i] === pide.der[j]; }

  function verificar() {
    if (verificado) return;
    setVerificado(true); setArrastre(null);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = cables.filter(function (c) { return correcto(c.i, c.j); }).length;
    setTimeout(function () {
      onSolve(bien === 3, {
        emoji: "🔌", a: "Cada guerra y lo que cambió en el mapa",
        userAnswer: "acertaste " + bien + " de 3 uniones",
        correctAnswer: pide.izq.map(function (b) { return J11_L10_GUERRAS[b].g; }).join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  const alto = 3 * J11_L10_R3_FILA + 2 * J11_L10_R3_SEP;
  // Los cables que se pintan: los del jugador, y al verificar, en verde
  // discontinuo, el que iba en cada pareja que falló (regla 33).
  const trazos = [];
  cables.forEach(function (c) {
    const a = centro("i", c.i), b = centro("d", c.j);
    if (a && b) trazos.push({ a: a, b: b, color: verificado ? (correcto(c.i, c.j) ? "#2ecc8f" : "#ff6b6b") : "#f2c260", guion: false });
  });
  if (verificado) {
    for (let i = 0; i < 3; i++) {
      const mio = cables.filter(function (c) { return c.i === i; })[0];
      if (mio && correcto(i, mio.j)) continue;
      let j = -1;
      for (let k = 0; k < 3; k++) if (correcto(i, k)) j = k;
      const a = centro("i", i), b = centro("d", j);
      if (a && b) trazos.push({ a: a, b: b, color: "#2ecc8f", guion: true });
    }
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div data-qa="enunciado" style={{ width: 452, minHeight: 44, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "6px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>
          Une cada guerra con lo que le cambió al mapa de América.
        </span>
      </div>

      <div style={{ width: J11_L10_R3_W, display: "flex", justifyContent: "space-between" }}>
        <span className="ed-label" style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", width: J11_L10_R3_IZQ }}>LA GUERRA</span>
        <span className="ed-label" style={{ fontSize: 9, color: "rgba(255,255,255,0.55)", width: J11_L10_R3_DER, textAlign: "right" }}>LO QUE CAMBIÓ EN EL MAPA</span>
      </div>

      <div data-qa="panel-cables" ref={cajaRef} style={{ position: "relative", width: J11_L10_R3_W, height: alto }}>
        {/* Los cables van encima de las tarjetas pero no se dejan tocar: el que
            manda es el borne. */}
        <svg width={J11_L10_R3_W} height={alto} style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 3, overflow: "visible" }}>
          {trazos.map(function (t, n) {
            const dx = Math.max(26, Math.abs(t.b.x - t.a.x) * 0.45);
            return (
              <path key={n} data-qa="cable" data-guion={t.guion ? "1" : "0"}
                d={"M" + t.a.x + " " + t.a.y + " C" + (t.a.x + dx) + " " + t.a.y + " " + (t.b.x - dx) + " " + t.b.y + " " + t.b.x + " " + t.b.y}
                fill="none" stroke={t.color} strokeWidth={t.guion ? 2.5 : 4} strokeLinecap="round"
                strokeDasharray={t.guion ? "6 5" : undefined} opacity={t.guion ? 0.9 : 1} />
            );
          })}
          {arrastre && arrastre.p && (function () {
            const a = centro(arrastre.lado, arrastre.k);
            if (!a) return null;
            return <path data-qa="cable-mano" d={"M" + a.x + " " + a.y + " L" + arrastre.p.x + " " + arrastre.p.y} fill="none" stroke="#4fd8ff" strokeWidth={4} strokeLinecap="round" />;
          })()}
        </svg>

        {[0, 1, 2].map(function (k) {
          const top = k * (J11_L10_R3_FILA + J11_L10_R3_SEP);
          const bIzq = J11_L10_GUERRAS[pide.izq[k]], bDer = J11_L10_GUERRAS[pide.der[k]];
          const cIzq = cables.filter(function (c) { return c.i === k; })[0];
          const cDer = cables.filter(function (c) { return c.j === k; })[0];
          const okIzq = verificado && cIzq && correcto(k, cIzq.j);
          const malIzq = verificado && cIzq && !okIzq;
          const okDer = verificado && cDer && correcto(cDer.i, k);
          const malDer = verificado && cDer && !okDer;
          const marco = function (ok, mal, enchufado) {
            return mal ? "#ff6b6b" : ok ? "#2ecc8f" : enchufado ? "rgba(242,194,96,0.8)" : "rgba(242,194,96,0.35)";
          };
          return (
            <div key={k}>
              <div data-qa="tarjeta-guerra" data-k={k} style={{
                position: "absolute", left: 0, top: top, width: J11_L10_R3_IZQ, height: J11_L10_R3_FILA,
                boxSizing: "border-box", borderRadius: 10, border: "2px solid " + marco(okIzq, malIzq, !!cIzq),
                background: malIzq ? "rgba(255,107,107,0.16)" : okIzq ? "rgba(46,204,143,0.16)" : "rgba(0,0,0,0.38)",
                padding: "8px 10px", display: "flex", alignItems: "center",
                fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, lineHeight: 1.25, color: "#fff",
              }}>{bIzq.g}</div>
              <div style={{ position: "absolute", left: J11_L10_R3_IZQ + 5, top: top + J11_L10_R3_FILA / 2 - 8, zIndex: 4 }}>
                <J11L10R3Borne lado="i" k={k} enchufado={!!cIzq} verificado={verificado} guardaRef={refBorne("i", k)} onTomar={tomar} onMover={mover} onSoltar={soltar} apuntado={!!(arrastre && arrastre.lado === "d" && arrastre.sobre === k)} />
              </div>

              <div data-qa="tarjeta-cambio" data-k={k} style={{
                position: "absolute", right: 0, top: top, width: J11_L10_R3_DER, height: J11_L10_R3_FILA,
                boxSizing: "border-box", borderRadius: 10, border: "2px solid " + marco(okDer, malDer, !!cDer),
                background: malDer ? "rgba(255,107,107,0.16)" : okDer ? "rgba(46,204,143,0.16)" : "rgba(0,0,0,0.38)",
                padding: "8px 10px", display: "flex", alignItems: "center",
                fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.3, color: "#ffeec2",
              }}>{bDer.c}</div>
              <div style={{ position: "absolute", right: J11_L10_R3_DER + 5, top: top + J11_L10_R3_FILA / 2 - 8, zIndex: 4 }}>
                <J11L10R3Borne lado="d" k={k} enchufado={!!cDer} verificado={verificado} guardaRef={refBorne("d", k)} onTomar={tomar} onMover={mover} onSoltar={soltar} apuntado={!!(arrastre && arrastre.lado === "i" && arrastre.sobre === k)} />
              </div>
            </div>
          );
        })}
      </div>

      <div data-qa="pie-cables" style={{ width: J11_L10_R3_W, height: 18, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {!verificado && cables.length === 3 && (
          <div data-qa="cables-listos" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, color: "#fce9a8" }}>
            Ya uniste las tres parejas. Pulsa ¡VERIFICAR!
          </div>
        )}
      </div>
    </div>
  );
}

// ── Las tres rondas del Libro 10 · Tema 2 ──────────────────────────────────
// ⭐ 3 + 4 + 3 = 10. El motor escala con aDiez, que aquí no cambia nada.
const L10T2_ROUNDS = [
  { C: L10T2R1Piramide, max: 3, verify: true, lento: true, bubble: "Arrastra cada nombre\nal piso que le toca." },
  { C: L10T2R2Territorios, max: 4, verify: true, lento: true, bubble: "Arrastra al panel\nlo que México cedió." },
  { C: L10T2R3Cables, max: 3, verify: true, lento: true, bubble: "Arrastra de un punto\nal otro." },
];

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

function J11Game({ app, setApp, go, rounds }) {
  const char = CHARACTERS.find((c) => c.id === app.character) || CHARACTERS[0];
  const catLabel = app.currentCatLabel || CAT_LABEL;
  const ROUNDS = rounds || L6T1_ROUNDS;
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
// Los cuatro libros tienen ya todo su material: 4·1, 8·1, 9·2 y 10·3 = siete
// temas. Una categoría desconocida cae en el primer tema, en vez de romperse.
const J11_ROUNDS_POR_TEMA = { "l4-t2": L4T2_ROUNDS, "l8-t4": L8T4_ROUNDS, "l9-t1": L9T1_ROUNDS, "l9-t2": L9T2_ROUNDS, "l10-t1": L10T1_ROUNDS, "l10-t2": L10T2_ROUNDS, "l10-t3": L10T3_ROUNDS };
function GameScreen({ app, setApp, go }) {
  const cat = app.currentCategory || "l4-t2";
  const rounds = J11_ROUNDS_POR_TEMA[cat] || L4T2_ROUNDS;
  return <J11Game key={cat} app={app} setApp={setApp} go={go} rounds={rounds} />;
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

