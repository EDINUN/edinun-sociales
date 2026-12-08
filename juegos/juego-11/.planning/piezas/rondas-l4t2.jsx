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
