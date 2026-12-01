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
// ⚠ 266 y no 318: con la bandeja llena (seis rótulos, que ocupan dos filas) el
//   contenido subía por encima del carril y el enunciado se metía debajo del
//   bloque RONDA del HUD. Lo cazó espacios-l8t4.js en los tres viewports, en el
//   estado "R1 sin colocar", que es justo el más alto. Bajó de 286 a 266 al
//   meter el enunciado en su cuadro celeste, que ocupa ~20 px más de alto.
const J11_L8_MAPA_H = 266;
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
    setArrastre({ x: e.clientX, y: e.clientY, clave });
    const R = rotulos.find((r) => r.k === clave);
    if (say && R) say("En la mano:\n" + R.n);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mover(e) { if (arrastre) setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a)); }
  function soltar(e) {
    if (!arrastre) return;
    const destino = chinchetaEn(e.clientX, e.clientY);
    soltarEn(arrastre.clave, destino);
    setArrastre(null);
    if (destino) setEnMano(null);
  }

  // Respaldo táctil: rótulo en la mano + toque en la chincheta.
  function tocarChincheta(clave) {
    if (verificado) return;
    if (puesto[clave]) {
      // Tocar una chincheta ocupada devuelve su rótulo a la bandeja, en la mano.
      const vuelve = puesto[clave];
      setPuesto((p) => { const o = {}; Object.keys(p).forEach((k) => { if (k !== clave) o[k] = p[k]; }); return o; });
      setOrden((o) => o.filter((k) => k !== clave));
      setEnMano(vuelve);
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
          return (
            <g key={r.k} data-qa="chincheta" data-k={r.k} onPointerDown={(e) => { e.stopPropagation(); tocarChincheta(r.k); }} style={{ cursor: verificado ? "default" : "pointer" }}>
              <circle cx={pin.x} cy={pin.y} r={13} fill="transparent" />
              <circle cx={pin.x} cy={pin.y} r={ocupada ? 5.5 : 5} fill={col} stroke="#0b1430" strokeWidth="1.4" />
              {ocupada && (
                <g transform={`translate(${pin.x}, ${pin.y - 10})`}>
                  <rect x={-46} y={-11} width={92} height={16} rx={8} fill={col} />
                  <text x={0} y={1} textAnchor="middle" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 8, fill: "#06303f", pointerEvents: "none" }}>
                    {puesta ? puesta.n : ""}
                  </text>
                </g>
              )}
              {/* ⚠ Al revelar, la correcta GRITA (regla 33): verde sólido bajo la
                  chincheta, sin borrar lo que puso el chico, que sigue arriba. */}
              {(fallo || vacia) && (
                <g transform={`translate(${pin.x}, ${pin.y + 13})`}>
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

      {/* Bandeja de rótulos */}
      <div data-qa="bandeja" style={{ width: 452, minHeight: 44, display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", justifyContent: "center" }}>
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

      {/* ⚠ 410 y no 452: a 452 el pie pisa el nombre de la guía, que acaba en 228. */}
      <div data-qa="pie" style={{ width: 410, minHeight: 26, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.3, color: verificado ? "#fce9a8" : "rgba(255,255,255,0.75)" }}>
        {verificado ? "En verde, el nombre que iba en cada chincheta." : ""}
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
    const borde = acierto || revela ? "#2ecc8f" : fallo ? "#ff6b6b" : elegido ? "#f2c260" : "rgba(242,194,96,0.4)";
    const fondo = acierto || revela ? "rgba(46,204,143,0.28)" : fallo ? "rgba(255,107,107,0.25)" : elegido ? "rgba(242,194,96,0.2)" : "rgba(0,0,0,0.34)";
    return (
      <div data-qa="ficha" onClick={() => tocar(i, lado)}
        style={{
          width: 176, padding: "6px 8px", borderRadius: 12, cursor: verificado ? "default" : "pointer",
          background: fondo, border: "1.5px solid " + borde,
          boxShadow: acierto || revela ? "0 0 14px rgba(46,204,143,0.55)" : "none",
          transform: volcado[i] ? (elegido ? "translateY(5px)" : "translateY(-5px)") : "none",
          transition: "transform 0.25s ease, background 0.2s, border-color 0.2s",
          textAlign: "center",
        }}>
        <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10.5, color: "#fce9a8", lineHeight: 1.15 }}>{f.n}</div>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fff", lineHeight: 1.2 }}>{f.v}</div>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Inclina cada balanza hacia el que gana.
      </div>

      <div style={{ width: 452, display: "flex", flexDirection: "column", gap: 10 }}>
        {duelos.map((d, i) => (
          <div key={i} data-qa="balanza" style={{ padding: "7px 10px 9px", borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "1.5px solid rgba(242,194,96,0.3)" }}>
            <div style={{ textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, letterSpacing: "0.05em", color: "#9fe8ff", textTransform: "uppercase", marginBottom: 5 }}>{d.t}</div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8 }}>
              <Ficha d={d} i={i} lado="izq" />
              <div style={{ width: 36, textAlign: "center", fontSize: 17, lineHeight: 1, color: volcado[i] ? "#f2c260" : "rgba(255,255,255,0.45)", transform: volcado[i] === "izq" ? "rotate(-12deg)" : volcado[i] === "der" ? "rotate(12deg)" : "none", transition: "transform 0.25s ease, color 0.2s" }}>⚖️</div>
              <Ficha d={d} i={i} lado="der" />
            </div>
          </div>
        ))}
      </div>

      <div data-qa="pie" style={{ width: 410, minHeight: 24, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.3, color: verificado ? "#fce9a8" : "rgba(255,255,255,0.75)" }}>
        {verificado ? "En verde, el que gana cada récord." : ""}
      </div>
    </div>
  );
}

// ══════════════════════════════════════════════════════════════════
// R3 · "Infla la burbuja" — ESTIRAR hasta una magnitud.
//
// El gráfico de burbujas de la p. 97, tocable. Tres burbujas de referencia ya
// puestas con su cifra y tres vacías: se estiran hasta el tamaño que les toca.
// UNA SOLA JUGADA (regla 8).
//
// ⚠ SE RESUELVE MIRANDO (regla 18): las de referencia dan la escala.
// ⚠ El ÁREA es proporcional a la población, como el gráfico del libro — por eso
//   el radio va con la raíz cuadrada, no con el número.
// ══════════════════════════════════════════════════════════════════

// Los diez países más poblados de la p. 97, en millones de habitantes.
const J11_L8_POBLACION = [
  { n: "Estados Unidos", v: 329.1 }, { n: "Brasil", v: 211.1 }, { n: "México", v: 127.6 },
  { n: "Colombia", v: 50.3 }, { n: "Argentina", v: 44.8 }, { n: "Canadá", v: 37.4 },
  { n: "Venezuela", v: 32.5 }, { n: "Perú", v: 28.5 }, { n: "Chile", v: 19.0 },
  { n: "Guatemala", v: 17.6 },
];
// Radio = K * raiz(poblacion). K sale de que la mayor (329,1) mida 56 px.
const J11_L8_K = 56 / Math.sqrt(329.1);
const j11L8Radio = (v) => J11_L8_K * Math.sqrt(v);
const J11_L8_RMIN = 8, J11_L8_RMAX = 62;
// ⚠ TOLERANCIA sobre el RADIO, no sobre la población: es lo que el chico mueve.
//   Y con un SUELO de 3,5 px: un 12 % de la burbuja más chica del banco
//   (Guatemala, 17,6 millones -> 12,9 px) son 1,5 px de lienzo, que a esa escala
//   es puntería imposible con el dedo. El suelo no la regala: estirar al mínimo
//   (8 px) sigue estando fuera.
const J11_L8_TOL = 0.12, J11_L8_TOL_MIN = 3.5;
const j11L8Acierta = (r, ok) => r !== null && Math.abs(r - ok) <= Math.max(ok * J11_L8_TOL, J11_L8_TOL_MIN);
const J11_L8_R3_KEY = "j11-l8t4-r3";

function j11L8R3Build() {
  const idx = j11PickIdx(J11_L8_POBLACION, 3, J11_L8_R3_KEY);
  j11Commit(J11_L8_R3_KEY, idx, 5);
  const pedidos = idx.map((i) => J11_L8_POBLACION[i]);
  // Las referencias son otras tres, repartidas de grande a pequeña para que la
  // escala se lea de un vistazo.
  const resto = J11_L8_POBLACION.filter((p) => !pedidos.some((q) => q.n === p.n))
    .sort((a, b) => b.v - a.v);
  const refs = [resto[0], resto[Math.floor(resto.length / 2)], resto[resto.length - 1]];
  return { pedidos, refs };
}

function L8T4R3Burbujas({ onSolve, verifyRef, say, onClear, listo }) {
  const [{ pedidos, refs }] = useStateG(j11L8R3Build);
  const [radios, setRadios] = useStateG(() => pedidos.map(() => null));
  const [estirando, setEstirando] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const cajaRef = useRefG(null);

  const faltan = radios.filter((r) => r === null).length;

  useEffectG(() => {
    if (listo) listo(verificado ? null : (faltan > 0 ? "Falta estirar " + faltan : null));
  }, [faltan, verificado, listo]);
  useEffectG(() => { if (onClear) onClear(null); }, [onClear]);

  // Cada burbuja editable vive en su celda; el radio es la distancia del dedo al
  // centro de la celda. ⚠ Por el scale() del lienzo, todo pasa por el rect real.
  function radioDesde(i, clientX, clientY) {
    const celda = cajaRef.current.querySelector('[data-celda="' + i + '"]');
    if (!celda) return null;
    const r = celda.getBoundingClientRect();
    const escala = r.width / 142;  // 142 = ancho lógico de la celda
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const d = Math.hypot(clientX - cx, clientY - cy) / escala;
    return Math.max(J11_L8_RMIN, Math.min(J11_L8_RMAX, d));
  }
  function abajo(i, e) {
    if (verificado) return;
    e.preventDefault();
    setEstirando(i);
    const r = radioDesde(i, e.clientX, e.clientY);
    if (r !== null) setRadios((rs) => rs.map((x, j) => (j === i ? r : x)));
    if (say) say("Estirando\n" + pedidos[i].n);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mueve(e) {
    if (estirando === null || verificado) return;
    const r = radioDesde(estirando, e.clientX, e.clientY);
    if (r !== null) setRadios((rs) => rs.map((x, j) => (j === estirando ? r : x)));
  }
  function arriba() { setEstirando(null); if (say) say(null); }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    if (say) say(null);
    if (listo) listo(null);
    const bien = pedidos.filter((p, i) => j11L8Acierta(radios[i], j11L8Radio(p.v))).length;
    setTimeout(() => {
      onSolve(bien === pedidos.length, {
        emoji: "🫧", a: "Qué tamaño le toca a cada país por su población",
        userAnswer: pedidos.map((p, i) => {
          const ok = j11L8Radio(p.v);
          if (radios[i] === null) return p.n + " (sin estirar)";
          if (j11L8Acierta(radios[i], ok)) return p.n + " (bien)";
          return p.n + (radios[i] > ok ? " (se pasó)" : " (se quedó corto)");
        }).join(" · "),
        correctAnswer: pedidos.map((p) => p.n + " " + String(p.v).replace(".", ",") + " millones").join(" · "),
      }, bien);
    }, 1800);
  }
  verifyRef.current = verificar;

  function Celda({ p, i, editable }) {
    const ok = j11L8Radio(p.v);
    const r = editable ? radios[i] : ok;
    const dentro = editable && j11L8Acierta(r, ok);
    // Ámbar mientras se juega (regla 20); verde/rojo solo al verificar.
    const col = !editable ? "#4a7fb5"
      : verificado ? (dentro ? "#2ecc8f" : "#ff6b6b")
      : r === null ? "rgba(255,255,255,0.22)" : "#f2c260";
    return (
      <div data-celda={editable ? i : undefined} data-qa={editable ? "burbuja" : "referencia"}
        onPointerDown={editable ? (e) => abajo(i, e) : undefined}
        onPointerMove={editable ? mueve : undefined}
        onPointerUp={editable ? arriba : undefined}
        style={{
          position: "relative", width: 142, height: 136, touchAction: "none",
          cursor: editable && !verificado ? "ew-resize" : "default",
          display: "flex", alignItems: "center", justifyContent: "center",
        }}>
        <svg width={142} height={136} viewBox="0 0 142 136" style={{ position: "absolute", inset: 0 }}>
          {/* ⚠ Al verificar, el contorno DORADO enseña el tamaño que tocaba: de un
              vistazo se ve si se quedó corto o se pasó (regla 33). */}
          {editable && verificado && (
            <circle cx={71} cy={62} r={ok} fill="none" stroke="#fce9a8" strokeWidth="2" strokeDasharray="5 4" />
          )}
          <circle cx={71} cy={62} r={r === null ? J11_L8_RMIN : r}
            fill={col} fillOpacity={editable ? 0.55 : 0.4}
            stroke={col} strokeWidth="2"
            style={{ transition: estirando === i ? "none" : "r 0.18s ease, fill 0.2s, stroke 0.2s" }} />
        </svg>
        <div style={{ position: "absolute", left: 0, right: 0, bottom: 2, textAlign: "center", pointerEvents: "none" }}>
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, color: editable ? "#fce9a8" : "rgba(255,255,255,0.7)", lineHeight: 1.1 }}>{p.n}</div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#fff", lineHeight: 1.15 }}>{String(p.v).replace(".", ",")}</div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Dale a cada país el tamaño que le corresponde.
      </div>

      <div ref={cajaRef} style={{ width: 452, borderRadius: 14, background: "rgba(0,0,0,0.26)", border: "1.5px solid rgba(242,194,96,0.3)", padding: "6px 4px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", justifyItems: "center" }}>
        {refs.map((p, i) => <Celda key={"ref" + i} p={p} i={i} editable={false} />)}
        {pedidos.map((p, i) => <Celda key={"ped" + i} p={p} i={i} editable={true} />)}
      </div>

      {/* ⚠ 410 y no 452: a 452 esta línea llega a 224 px del borde izquierdo del
          lienzo y roza el nombre de la guía, que acaba en 228. Se vio al meter el
          cuadro celeste del enunciado, que baja el bloque ~17 px. Mismo arreglo que
          el pie de las rondas del Libro 4. */}
      <div style={{ width: 410, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 10, letterSpacing: "0.05em", color: "rgba(255,255,255,0.6)", textTransform: "uppercase" }}>
        millones de habitantes · arriba, las que ya están puestas
      </div>

      <div data-qa="pie" style={{ width: 410, minHeight: 24, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.3, color: verificado ? "#fce9a8" : "rgba(255,255,255,0.75)" }}>
        {verificado ? "El contorno dorado es el tamaño que le tocaba a cada una." : ""}
      </div>
    </div>
  );
}

// ── Las tres rondas del tema ────────────────────────────────────────────────
const L8T4_ROUNDS = [
  { C: L8T4R1Mapa, verify: true, bubble: "Arrastra cada rótulo\na su chincheta.\nPuedes cambiarlos\nantes de verificar." },
  { C: L8T4R2Balanzas, verify: true, bubble: "Toca el lado que gana.\nLas cifras están\nen cada ficha." },
  { C: L8T4R3Burbujas, verify: true, bubble: "Estira la burbuja.\nLas de arriba\nte dan la medida." },
];
