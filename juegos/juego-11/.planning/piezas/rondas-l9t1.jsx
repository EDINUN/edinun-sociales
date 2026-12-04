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
// ║   R1 "La máquina del tiempo" — ARRASTRAR EL TIEMPO y mirar el mapa         ║
// ║   R2 "Descifra la sigla"     — COMPONER un nombre con sus palabras         ║
// ║   R3 "Pinta la Gran Colombia"— PINTAR territorios tocándolos               ║
// ║                                                                            ║
// ║ ⭐ 3 + 3 + 3 = **9 máximo**.                                                ║
// ║                                                                            ║
// ║ ⚠ NINGÚN DATO ESTÁ INVENTADO: todos salen de las pp. 120-122.              ║
// ║ ⚠ Fuera a propósito: las fotos de las cumbres y el cuadro del lecho de     ║
// ║   muerte (personas reales: no se usan ni se generan caras), el QR y las    ║
// ║   preguntas de reflexión abierta del cuaderno.                             ║
// ║ ⚠ Panamá NO se pinta en la R1: el libro lo nombra entre los cuatro         ║
// ║   territorios (p. 121) pero no le pone año, y aquí no se inventa ninguno.  ║
// ║   En la R1 solo se mueven los que la Ley Fundamental fecha.                ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ⚠ El ancho del mapa de la R1. La cuenta del carril (462):
//   enunciado 34 + 10 + ficha 34 + 10 + barra 46 + 10 + MAPA ≤ 462 -> MAPA ≤ 318.
// Con 390 de ancho el alto sale 300 y usa 444 de 462. Antes estaba en 330/254
// y dejaba 66 px muertos abajo, que la autora cazó a ojo el 2026-12-03.
const J11_L9_MAPA_W = 390;
// ⚠ LA R1 NO LLEVA MAPA. Lo tuvo, y aunque se acercó la ventana seguía siendo
//   la misma silueta que la R3: "no me agrada que se parezca a la 3 porque
//   aparece el mismo mapa" (autora, 2026-12-04). En su lugar, los tres
//   territorios son PIEZAS con su nombre que se juntan y se separan según el
//   año. Así la ronda enseña lo mismo —cuándo nace, cuándo crece y cuándo se
//   rompe la unión— sin repetir el dibujo de otra ronda. El mapa generado
//   (.planning/mapa-l9t1-zoom-generado.js) se queda sin usar, fuera del bundle.
// Los nombres DE ENTONCES, que son los que usa el libro para 1819-1822.
const J11_L9_PIEZAS = [
  { k: "VEN", n: "Venezuela" },
  { k: "COL", n: "Nueva Granada" },
  { k: "ECU", n: "Quito" },
];
const J11_L9_MAPA_H = Math.round((J11_L9_MAPA.h * J11_L9_MAPA_W) / J11_L9_MAPA.w);
const j11L9Nombre = (iso) => J11_L9_MAPA.nombres[iso] || iso;
// ⚠ El rótulo de un país va centrado en su ancla, y al de un país pegado al
//   borde se le salía media palabra del mapa. Se recorta la POSICIÓN, no el
//   texto; el país sigue quedando debajo de su nombre.
const j11L9RotX = (x, texto) => {
  const medio = Math.max(14, texto.length * 2.1);
  return Math.max(medio, Math.min(J11_L9_MAPA.w - medio, x));
};

// ══════════════════════════════════════════════════════════════════
// R1 · "La máquina del tiempo" — ARRASTRAR EL TIEMPO.
//
// Una barra de 1815 a 1830 y el mapa debajo. Se arrastra el año y el mapa
// cambia solo: en 1819 nace la unión, en 1822 entra Quito, en 1830 se rompe.
// La ficha pide uno de esos tres momentos y hay que parar ahí.
//
// ⚠ SE RESUELVE MIRANDO (regla 18): lo que pide la ficha SE VE pasar en el
//   mapa. Por eso el banco solo tiene los tres años en los que el mapa cambia;
//   la Carta de Jamaica (1815) no se pide, porque no se ve nada.
// ⚠ TODO SE PUEDE DESHACER (regla 19): el tirador se mueve cuantas veces haga
//   falta antes de verificar.
// ⚠ NADA VERDE NI ROJO ANTES DE VERIFICAR (regla 20).
// ══════════════════════════════════════════════════════════════════

const J11_L9_ANIO0 = 1815, J11_L9_ANIO1 = 1830;
// Los tres momentos que el mapa enseña, con lo que dice el libro de cada uno.
// ⚠ UN SOLO ENUNCIADO (autora, 2026-12-04): antes había el enunciado celeste y
//   debajo una ficha con el "EL AÑO EN QUE...", y eso se leían como dos
//   enunciados. Ahora la pregunta entera va en el cuadro celeste, y dentro va el
//   NOMBRE de la unión: "la unión" a secas no decía de qué unión se hablaba.
const J11_L9_HITOS = [
  {
    anio: 1819, pregunta: "Lleva el mapa al año en que nace la República de Colombia.",
    dice: "17 de diciembre de 1819: la Ley Fundamental reúne Venezuela y Nueva Granada en la República de Colombia.",
  },
  {
    anio: 1822, pregunta: "Lleva el mapa al año en que Quito entra en la República de Colombia.",
    dice: "En 1822 se suma el departamento de Quito, el actual Ecuador.",
  },
  {
    anio: 1830, pregunta: "Lleva el mapa al año en que se rompe la República de Colombia.",
    dice: "En enero de 1830 Bolívar renuncia y la República de Colombia se rompe en pequeños países independientes.",
  },
];
const J11_L9_R1_KEY = "j11-l9t1-r1";

// Qué territorios están dentro de la unión en un año dado.
function j11L9Union(anio) {
  if (anio >= 1830) return [];                 // se rompe
  if (anio >= 1822) return ["VEN", "COL", "ECU"];
  if (anio >= 1819) return ["VEN", "COL"];
  return [];
}

function j11L9T1R1Build() {
  const idx = j11PickIdx(J11_L9_HITOS, 1, J11_L9_R1_KEY);
  // Cap 2 sobre banco de 3: para UN ítem, cap = banco − 1.
  j11Commit(J11_L9_R1_KEY, idx, J11_L9_HITOS.length - 1);
  return J11_L9_HITOS[idx[0]];
}

function L9T1R1Tiempo({ onSolve, verifyRef, say, onClear, listo }) {
  const [hito] = useStateG(j11L9T1R1Build);
  const [anio, setAnio] = useStateG(J11_L9_ANIO0);
  const [movido, setMovido] = useStateG(false);
  const [arrastrando, setArrastrando] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const barraRef = useRefG(null);

  useEffectG(() => {
    if (listo) listo(verificado ? null : (movido ? null : "Arrastra el año"));
  }, [movido, verificado, listo]);
  // No acumula nada que borrar: el tirador se mueve y ya está.
  useEffectG(() => { if (onClear) onClear(null); }, [onClear]);

  // ⚠ El lienzo va escalado con transform: scale(): todo pasa por el rect real.
  function anioDesde(clientX) {
    const r = barraRef.current.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (clientX - r.left) / r.width));
    return J11_L9_ANIO0 + Math.round(t * (J11_L9_ANIO1 - J11_L9_ANIO0));
  }
  function abajo(e) {
    if (verificado) return;
    e.preventDefault();
    setArrastrando(true);
    setAnio(anioDesde(e.clientX));
    setMovido(true);
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) {}
  }
  function mueve(e) { if (arrastrando && !verificado) setAnio(anioDesde(e.clientX)); }
  function arriba() { setArrastrando(false); }

  function verificar() {
    if (verificado) return;
    const elegido = anio;
    setVerificado(true);
    setArrastrando(false);
    if (say) say(null);
    if (listo) listo(null);
    if (onClear) onClear(null);
    const bien = elegido === hito.anio;
    // ⚠ NO se toca el año que puso el chico. Antes el tirador saltaba al año
    //   correcto y se ponía verde, así que un 1817 fallado PARECÍA un acierto:
    //   la autora lo cazó jugando el 2026-12-04 ("puse 1817 y solito se fue
    //   hasta 1819 y se puso correcto"). Ahora su año se queda donde lo dejó,
    //   en rojo si falló, y al lado aparece en VERDE el que tocaba (regla 33:
    //   la correcta grita, pero sin borrar lo que eligió).
    setTimeout(() => {
      onSolve(bien, {
        emoji: "⏳", a: "En qué año pasó",
        userAnswer: "año elegido: " + elegido,
        correctAnswer: "año correcto: " + hito.anio,
      }, bien ? 3 : 0);
    }, 1800);
  }
  verifyRef.current = verificar;

  const acerto = verificado && anio === hito.anio;
  // El mapa, tras verificar, enseña el año CORRECTO: es la lección. El tirador
  // del chico se queda donde lo dejó.
  const anioMapa = verificado ? hito.anio : anio;
  const dentro = j11L9Union(anioMapa);
  const roto = anioMapa >= 1830;
  const t = (anio - J11_L9_ANIO0) / (J11_L9_ANIO1 - J11_L9_ANIO0);
  const tOk = (hito.anio - J11_L9_ANIO0) / (J11_L9_ANIO1 - J11_L9_ANIO0);

  return (
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 10 }}>
      {/* ⚠ Alto RESERVADO: al verificar, este mismo cuadro pasa a dorado y cuenta
          lo que dice el libro. Sin reservar, la ronda daba un salto. */}
      <div data-qa="enunciado" style={{ width: 452, minHeight: 58, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid " + (verificado ? "#f2c260" : "#4fd8ff"), background: "rgba(0,0,0,0.45)", padding: "7px 12px", display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        {verificado ? (
          <span style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12, lineHeight: 1.3, color: "#fce9a8" }}>{hito.dice}</span>
        ) : (
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff" }}>{hito.pregunta}</span>
        )}
      </div>

      {/* La barra del tiempo */}
      <div ref={barraRef} data-qa="barra"
        onPointerDown={abajo} onPointerMove={mueve} onPointerUp={arriba}
        style={{ width: 430, height: 46, position: "relative", touchAction: "none", cursor: verificado ? "default" : "ew-resize" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 17, height: 6, borderRadius: 999, background: "rgba(0,0,0,0.4)", border: "1px solid rgba(242,194,96,0.4)" }} />
        <div style={{ position: "absolute", left: 0, width: (t * 100) + "%", top: 17, height: 6, borderRadius: 999, background: verificado ? (acerto ? "#2ecc8f" : "#ff6b6b") : "#f2c260", opacity: 0.75 }} />
        {[1815, 1820, 1825, 1830].map((a) => (
          <div key={a} style={{ position: "absolute", left: (((a - J11_L9_ANIO0) / (J11_L9_ANIO1 - J11_L9_ANIO0)) * 100) + "%", top: 26, transform: "translateX(-50%)", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9, color: "rgba(255,255,255,0.6)", pointerEvents: "none" }}>{a}</div>
        ))}
        {/* El año que puso el chico: ámbar mientras juega, verde si acertó y
            rojo si no. NUNCA se mueve solo. */}
        <div data-qa="tirador" data-acierto={verificado ? (acerto ? "1" : "0") : ""} style={{
          position: "absolute", left: (t * 100) + "%", top: 0, transform: "translateX(-50%)",
          pointerEvents: "none", textAlign: "center",
        }}>
          <div style={{
            padding: "2px 9px", borderRadius: 999,
            background: verificado ? (acerto ? "#2ecc8f" : "#ff6b6b") : "#f2c260",
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13,
            color: verificado && !acerto ? "#4a0f0f" : "#3a2608",
            boxShadow: "0 2px 8px rgba(0,0,0,0.45)",
          }}>{anio}</div>
          <div style={{ width: 2, height: 8, margin: "0 auto", background: verificado ? (acerto ? "#2ecc8f" : "#ff6b6b") : "#f2c260" }} />
        </div>
        {/* Y el que tocaba, en verde, debajo de la barra: se ve a la vez lo que
            puso y lo que era, sin que uno tape al otro. */}
        {verificado && !acerto && (
          <div data-qa="tirador-correcto" style={{
            position: "absolute", left: (tOk * 100) + "%", top: 14, transform: "translateX(-50%)",
            pointerEvents: "none", textAlign: "center",
          }}>
            <div style={{ width: 2, height: 10, margin: "0 auto", background: "#2ecc8f" }} />
            <div style={{
              padding: "2px 9px", borderRadius: 999, background: "#2ecc8f",
              fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#06381f",
              boxShadow: "0 2px 8px rgba(0,0,0,0.45)",
            }}>{hito.anio}</div>
          </div>
        )}
      </div>

      {/* La unión, en piezas. Alto RESERVADO para que no salte al cambiar de año. */}
      <div data-qa="union" style={{ width: 452, height: 296, boxSizing: "border-box", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 14 }}>
        {dentro.length > 0 && (
          <div data-qa="marco" style={{
            width: 330, boxSizing: "border-box", padding: "10px 14px 14px", borderRadius: 18,
            background: "rgba(242,194,96,0.14)", border: "3px solid #f2c260",
            boxShadow: "0 0 24px rgba(242,194,96,0.35)",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 9,
            transition: "all 0.25s ease",
          }}>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 10, letterSpacing: "0.07em", color: "#fce9a8" }}>
              REPÚBLICA DE COLOMBIA
            </div>
            {J11_L9_PIEZAS.filter((p) => dentro.indexOf(p.k) >= 0).map((p) => (
              <div key={p.k} data-qa="pieza" data-dentro="1" style={{
                width: 250, padding: "9px 12px", borderRadius: 12, textAlign: "center",
                background: "linear-gradient(180deg,#ffe29a,#f2c260)", border: "2px solid #8a6116",
                fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 17, color: "#3a2608",
              }}>{p.n}</div>
            ))}
          </div>
        )}
        {/* Las que todavía están fuera (o las que quedaron sueltas en 1830). */}
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
          {J11_L9_PIEZAS.filter((p) => dentro.indexOf(p.k) < 0).map((p) => (
            <div key={p.k} data-qa="pieza" data-dentro="0" style={{
              width: 136, padding: "9px 8px", borderRadius: 12, textAlign: "center",
              background: "rgba(0,0,0,0.3)", border: "2px dashed rgba(255,255,255,0.4)",
              fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 13.5, color: "rgba(255,255,255,0.8)",
              transition: "all 0.25s ease",
            }}>{p.n}</div>
          ))}
        </div>
        {roto && (
          <div data-qa="rota" style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 12, color: "#ffc2c2" }}>
            la unión se rompió
          </div>
        )}
      </div>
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
  function mover(e) { if (arrastre) setArrastre((a) => (a ? { ...a, x: e.clientX, y: e.clientY } : a)); }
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
    <div style={{ position: "absolute", inset: 0, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
      <div data-qa="enunciado" style={{ width: 452, boxSizing: "border-box", borderRadius: 12, border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "5px 12px", textAlign: "center", fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25, color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>
        Descubre qué nombre se esconde en la sigla.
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
          const borde = acierto ? "#1b9c6c" : fallo ? "#c4392f" : mia ? "#f2c260" : "rgba(242,194,96,0.45)";
          const fondo = acierto ? "#2ecc8f" : fallo ? "#ff6b6b" : mia ? "rgba(242,194,96,0.2)" : "rgba(0,0,0,0.3)";
          const tinta = acierto ? "#06381f" : fallo ? "#4a0f0f" : "#fce9a8";
          return (
            <div key={i} data-qa="hueco" data-ok={p.w}
              ref={(el) => { huecoRef.current[i] = el; }}
              onPointerDown={(e) => { e.stopPropagation(); tocarHueco(i, e); }}
              onPointerMove={(e) => { e.stopPropagation(); mover(e); }}
              onPointerUp={(e) => { e.stopPropagation(); soltar(e); }}
              style={{
                minWidth: 96, padding: "10px 12px", borderRadius: 10, textAlign: "center",
                background: fondo, border: "1.5px solid " + borde,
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
        {verificado && (
          <div style={{ width: 410, textAlign: "center", fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11, lineHeight: 1.3, color: "#fce9a8" }}>{s.dice}</div>
        )}
      </div>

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

  function colorPais(iso) {
    const mio = pintados.indexOf(iso) >= 0;
    const esBueno = J11_L9_GRAN_COLOMBIA.indexOf(iso) >= 0;
    if (verificado) {
      if (esBueno) return "#2ecc8f";          // iba, lo pintara o no (regla 33)
      if (mio) return "#ff6b6b";              // lo pintó de más
      return "#d9d0b2";
    }
    return mio ? "#f2c260" : "#d9d0b2";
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
              LOS NOMBRES DE ENTONCES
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
                stroke="#6f6448" strokeWidth="0.5"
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
                style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 7.5, fill: verificado && !esBueno ? "#4a0f0f" : "#3a2608", pointerEvents: "none" }}>
                {j11L9Nombre(iso)}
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
  { C: L9T1R1Tiempo, verify: true, bubble: "Arrastra el año.\nEl mapa cambia solo." },
  { C: L9T1R2Sigla, verify: true, bubble: "Arrastra cada palabra\na su sitio." },
  { C: L9T1R3Pinta, verify: true, bubble: "Toca el país.\nSe pinta y te dice\ncómo se llama." },
];
