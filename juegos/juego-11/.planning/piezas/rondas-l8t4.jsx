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
