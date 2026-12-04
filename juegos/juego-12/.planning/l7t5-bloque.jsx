// ╔════════════════════════════════════════════════════════════════════════════╗
// ║ LIBRO 7 · TEMA 5 · "Transformaciones en los siglos XX y XXI"               ║
// ║ Edad objetivo: 11 años (la fija la autora).                                ║
// ║ D.C.D. CS.3.1.60 · CS.3.1.61 · CS.3.1.62                                   ║
// ║                                                                            ║
// ║ 3 rondas, 3 manos NUEVAS en el juego:                                      ║
// ║   R1 "La rueda del siglo"   — GIRAR un dial hasta el año                   ║
// ║   R2 "La ruta de la crisis" — TRAZAR un camino sin levantar el dedo        ║
// ║   R3 "Buscador 1999"        — TECLEAR el apellido en una web antigua       ║
// ║                                                                            ║
// ║ ⭐ 3 + 4 + 3 = **10 maximo**.                                               ║
// ║                                                                            ║
// ║ ⚠ DATOS: todo sale del Libro 7, Unidad 5, Tema 1 (pp. 92-98) y su cuaderno ║
// ║ (pp. 87-90), que la autora entrego el 2026-11-24. No se inventa nada.      ║
// ║                                                                            ║
// ║ ⚠ CHOQUES DEL PROPIO LIBRO, anotados para que nadie los "corrija" a ciegas:║
// ║   · La p.96 cuenta que Gutierrez vencio en las elecciones de 2002 y el     ║
// ║     cuaderno (p.88) lo fecha "2003-2005": el juego usa 2003-2005, que es   ║
// ║     el periodo de gobierno, no la eleccion.                               ║
// ║   · La p.90 escribe "octubre de 2022" donde la p.98 dice octubre de 2023   ║
// ║     (eleccion de Daniel Noboa): el juego NO juega con ese dato.            ║
// ║                                                                            ║
// ║ ⚠ NINGUNA cara de persona real se dibuja ni se genera. Los retratos de los ║
// ║ presidentes solo entran si la autora los recorta del libro; mientras tanto ║
// ║ cada hueco cae a su emoji (J7T3Fig).                                       ║
// ║                                                                            ║
// ║ ⚠ Daniel Noboa queda FUERA del banco de la R3 a proposito: su apellido es  ║
// ║ el mismo que el de Gustavo Noboa y la respuesta tecleada seria ambigua.    ║
// ╚════════════════════════════════════════════════════════════════════════════╝

// ──────────────────────────────────────────────────────────────────
// R1 · "La rueda del siglo" — GIRAR un dial (mano nueva).
// Un hecho del libro a la vez; se gira la rueda hasta su año y se suelta el dedo.
// ⭐ +1 por hecho con su año exacto.
//
// ⚠ RESOLUBLE CON LO QUE SE VE: la rueda ensena los NUEVE anios del banco, no un campo
// libre, y los hechos ya puestos se quedan abajo con su anio como escalera. El chico
// razona "esto fue antes que aquello"; no adivina a ciegas.
//
// ⚠ UN ANIO POR HECHO en todo el banco: si dos hechos compartieran anio habria dos
// muescas validas y la rueda mentiria. Por eso 1990 lleva en UNA sola ficha la
// reunificacion de Alemania y la salida de Mandela, que el libro fecha igual.
// ──────────────────────────────────────────────────────────────────
const J7T5_HECHOS = [
  { id: "h1945", y: 1945, e: "🕊️", img: "j7t5-paz.jpg", t: "Termina la Segunda Guerra Mundial y empieza la Guerra Fría.", p: "Un conflicto ideológico, militar y económico entre el capitalismo de Estados Unidos y el comunismo de la Unión Soviética." },
  { id: "h1948", y: 1948, e: "🚧", img: "j7t5-valla.jpg", t: "Empieza el apartheid en Sudáfrica.", p: "Un sistema de segregación racial que buscaba la supremacía de la minoría blanca sobre la mayoría negra." },
  { id: "h1989", y: 1989, e: "🧱", img: "j7t5-muro.jpg", t: "Cae el Muro de Berlín.", p: "La caída del comunismo en Europa del Este condujo a la apertura de las fronteras." },
  { id: "h1990", y: 1990, e: "🤝", img: "j7t5-paz.jpg", t: "Alemania se reunifica y Mandela sale de prisión.", p: "Mandela salió el 11 de febrero, después de pasar 27 años en prisión; Alemania se reunificó ese mismo año." },
  { id: "h1991", y: 1991, e: "🏳️", img: "j7t5-urss.jpg", t: "La URSS se desintegra y Gorbachov renuncia.", p: "El 25 de diciembre Gorbachov renunció como presidente y se procedió a la disolución de la URSS." },
  { id: "h1994", y: 1994, e: "🗳️", img: "j7t5-urna.jpg", t: "Sudáfrica celebra sus primeras elecciones democráticas.", p: "El 27 de abril Mandela se convirtió en el primer presidente negro del país." },
  { id: "h1999", y: 1999, e: "🔒", img: "j7t5-banco.jpg", t: "El feriado bancario congela los ahorros en el Ecuador.", p: "El colapso de ciertos bancos privados llevó al feriado bancario y a la congelación de las cuentas de ahorros." },
  { id: "h2007", y: 2007, e: "✉️", img: "j7t5-sobre.jpg", t: "Las remesas llegan a 1 900 millones de dólares.", p: "Superaron incluso los ingresos por exportaciones de banano, cacao, café, camarón y atún." },
  { id: "h2008", y: 2008, e: "📜", img: "j7t5-banda.jpg", t: "Se aprueba la nueva Constitución de Montecristi.", p: "Declaró al Ecuador como un país plurinacional, pluricultural y multiétnico." },
];
const J7T5_ANIOS = J7T5_HECHOS.map((h) => h.y).sort((a, b) => a - b);
const J7T5_R1_KEY = "edinun_j12_l7t5_r1_v1";
// Lienzo del dial, radio de las muescas y radio de los anios escritos.
const J7T5_DIAL = 186, J7T5_RM = 76, J7T5_RL = 56;

function j7t4R1Build() {
  // 9 sobre 3 = 84 combinaciones. FIFO de 5: nunca cap = K.
  const idx = j12PickIdx(J7T5_HECHOS, 3, J7T5_R1_KEY);
  j12Commit(J7T5_R1_KEY, idx, 5);
  return { hechos: j12Shuffle(idx.map((i) => J7T5_HECHOS[i])) };
}

function L7T5R1Rueda({ onSolve, verifyRef, listo }) {
  const [b] = useStateG(() => j7t4R1Build());
  const hechos = b.hechos;
  const [puesto, setPuesto] = useStateG({});        // id del hecho -> anio
  const [activo, setActivo] = useStateG(hechos[0].id);
  const [aguja, setAguja] = useStateG(0);           // muesca a la que apunta la rueda
  const [verified, setVerified] = useStateG(false);
  const dialRef = useRefG(null);
  const N = J7T5_ANIOS.length;

  const ang = (i) => ((-90 + (i * 360) / N) * Math.PI) / 180;
  const px = (i, r) => J7T5_DIAL / 2 + r * Math.cos(ang(i));
  const py = (i, r) => J7T5_DIAL / 2 + r * Math.sin(ang(i));

  // ⚠ El angulo se saca del rect REAL: el lienzo va escalado con transform, asi que los
  //   pixeles logicos no sirven para leer el puntero (mismo caso que la R1 del Tema 3).
  function muescaEn(clientX, clientY) {
    const el = dialRef.current;
    if (!el) return aguja;
    const r = el.getBoundingClientRect();
    const dx = clientX - (r.left + r.width / 2), dy = clientY - (r.top + r.height / 2);
    let a = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
    while (a < 0) a += 360;
    return Math.round(a / (360 / N)) % N;
  }
  function girar(e) { if (verified) return; setAguja(muescaEn(e.clientX, e.clientY)); }
  function agarrar(e) { if (verified) return; e.currentTarget.setPointerCapture(e.pointerId); girar(e); }
  function soltar(e) {
    if (verified) return;
    const i = muescaEn(e.clientX, e.clientY);
    setAguja(i);
    const anio = J7T5_ANIOS[i];
    // ⚠ Un anio no puede quedar en dos hechos a la vez: si ya estaba puesto en otro, se
    //   libera ahi. Asi el tablero nunca ensena dos fichas con el mismo numero.
    setPuesto((p) => {
      const o = {};
      Object.keys(p).forEach((k) => { if (p[k] !== anio) o[k] = p[k]; });
      o[activo] = anio;
      return o;
    });
    const sig = hechos.filter((h) => h.id !== activo && puesto[h.id] === undefined)[0];
    if (sig) setActivo(sig.id);
  }

  const faltan = hechos.filter((h) => puesto[h.id] === undefined).length;
  useEffectG(() => {
    if (!listo) return undefined;
    listo(verified ? null : (faltan > 0 ? "Falta " + (faltan === 1 ? "1 hecho" : faltan + " hechos") : null));
    return () => listo(null);
  }, [faltan, verified]);

  function verificar() {
    if (verified || faltan > 0) return;
    setVerified(true);
    const aciertos = hechos.filter((h) => puesto[h.id] === h.y).length;
    onSolve(aciertos === hechos.length, {
      emoji: "🎡", a: "En qué año pasó cada cosa",
      userAnswer: hechos.map((h) => h.t + ": " + puesto[h.id]).join(" · "),
      correctAnswer: hechos.map((h) => h.t + ": " + h.y).join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  const act = hechos.filter((h) => h.id === activo)[0] || hechos[0];
  const falla = verified ? hechos.filter((h) => puesto[h.id] !== h.y)[0] : null;

  return (
    // ⚠ Bloque CENTRADO y revelado con su altura reservada: al verificar no salta nada
    //   y mientras se juega no queda una franja muerta abajo.
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", width: "100%" }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>¿En qué año pasó cada hecho?</span>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14, marginTop: 8, width: 440, flexShrink: 0 }}>
        {/* EL HECHO ACTIVO */}
        <div style={{ width: 168, flexShrink: 0, display: "flex", flexDirection: "column", alignItems: "center", gap: 7 }}>
          <div style={{ width: 128, height: 128, borderRadius: 14, overflow: "hidden", border: "2px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.07)" }}>
            <J7T3Fig src={"assets/" + act.img} emoji={act.e} w="100%" h="100%" radius={12} />
          </div>
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 800, fontSize: 11.5, lineHeight: 1.25, color: "#fff", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.7)" }}>{act.t}</div>
        </div>

        {/* LA RUEDA */}
        <div ref={dialRef} data-qa="dial"
          onPointerDown={agarrar} onPointerMove={(e) => { if (e.buttons) girar(e); }} onPointerUp={soltar}
          style={{ position: "relative", width: J7T5_DIAL, height: J7T5_DIAL, flexShrink: 0, borderRadius: "50%", background: "radial-gradient(circle at 50% 36%, rgba(255,255,255,0.14), rgba(0,0,0,0.42))", border: "3px solid rgba(255,255,255,0.22)", cursor: verified ? "default" : "grab", touchAction: "none", boxShadow: "inset 0 0 26px rgba(0,0,0,0.5)" }}>
          {J7T5_ANIOS.map((a, i) => {
            const usado = Object.keys(puesto).some((k) => puesto[k] === a);
            const apunta = i === aguja && !verified;
            return (
              <div key={a} style={{ position: "absolute", left: px(i, J7T5_RL), top: py(i, J7T5_RL), transform: "translate(-50%,-50%)", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 11, whiteSpace: "nowrap", borderRadius: 999, padding: "1px 5px",
                color: apunta ? "#0b1020" : (usado ? "rgba(255,255,255,0.38)" : "#ffe79a"),
                background: apunta ? "#4fd8ff" : "transparent" }}>{a}</div>
            );
          })}
          {J7T5_ANIOS.map((a, i) => (
            <div key={"m" + a} style={{ position: "absolute", left: px(i, J7T5_RM), top: py(i, J7T5_RM), transform: "translate(-50%,-50%)", width: 7, height: 7, borderRadius: 999, background: i === aguja ? "#4fd8ff" : "rgba(255,255,255,0.35)", boxShadow: i === aguja ? "0 0 10px rgba(79,216,255,0.9)" : "none" }} />
          ))}
          <svg width={J7T5_DIAL} height={J7T5_DIAL} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
            <line x1={J7T5_DIAL / 2} y1={J7T5_DIAL / 2} x2={px(aguja, J7T5_RM - 8)} y2={py(aguja, J7T5_RM - 8)} stroke="#4fd8ff" strokeWidth="3.5" strokeLinecap="round" opacity={verified ? 0.3 : 0.95} />
            <circle cx={J7T5_DIAL / 2} cy={J7T5_DIAL / 2} r="17" fill="rgba(0,0,0,0.55)" stroke="rgba(255,255,255,0.3)" strokeWidth="2" />
          </svg>
          <div style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%,-50%)", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9.5, color: "rgba(255,255,255,0.75)", pointerEvents: "none", letterSpacing: "0.1em" }}>GIRA</div>
        </div>
      </div>

      {/* LOS TRES HECHOS CON SU ANIO */}
      <div style={{ display: "flex", gap: 8, marginTop: 10, width: 440, flexShrink: 0 }}>
        {hechos.map((h) => {
          const a = puesto[h.id];
          const ok = verified && a === h.y;
          const esAct = !verified && h.id === activo;
          return (
            <div key={h.id} data-qa="ficha" onClick={() => { if (!verified) setActivo(h.id); }}
              style={{ flex: 1, minWidth: 0, boxSizing: "border-box", borderRadius: 10, padding: "6px 7px", cursor: verified ? "default" : "pointer",
                border: "2px solid " + (verified ? (ok ? "#2ecc8f" : "#ff6b6b") : (esAct ? "#4fd8ff" : "rgba(255,255,255,0.22)")),
                background: verified ? (ok ? "rgba(46,204,143,0.18)" : "rgba(255,107,107,0.16)") : (esAct ? "rgba(79,216,255,0.16)" : "rgba(0,0,0,0.3)") }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4 }}>
                <span style={{ fontSize: 13, lineHeight: 1 }}>{h.e}</span>
                <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 11, color: verified ? (ok ? "#8fffcb" : "#ffb3b3") : (a === undefined ? "rgba(255,255,255,0.4)" : "#ffe79a") }}>
                  {a === undefined ? "— — — —" : a}
                </span>
              </div>
              {verified && !ok && (
                <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9, color: "#ffd980", marginTop: 2 }}>ERA {h.y}</div>
              )}
            </div>
          );
        })}
      </div>

      {/* REVELADO: una linea, sin recuadro. El anio dorado de cada ficha ya da el veredicto. */}
      <div style={{ width: 430, minHeight: 26, marginTop: 6, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {verified && (
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.25, color: "rgba(255,255,255,0.85)", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.65)" }}>
            {(falla || hechos[0]).p}
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// R2 · "La ruta de la crisis" — TRAZAR un camino sin levantar el dedo (mano nueva).
// Cinco casillas de la p.94 repartidas en desorden. Se apoya el dedo en la casilla de
// inicio y se arrastra por las demas: la linea engancha lo que toques, EN EL ORDEN EN
// QUE lo toques. ⭐ +1 por enlace que coincida con la cadena del libro (4 enlaces).
//
// ⚠ La linea NO rechaza la casilla equivocada, aunque el primer boceto lo dibujaba asi:
// rechazar hace IMPOSIBLE fallar (la ronda se aprobaria sola) y ademas seria juzgar
// antes de VERIFICAR, que es regla de la casa. Se juzga al verificar y la ruta correcta
// aparece en dorado ENCIMA de la del chico, como en los hilos del Tema 2.
//
// ⚠ "Quiebran las empresas" entra SIEMPRE y es el arranque: sin punto de partida fijo no
// hay cadena, solo un amasijo de flechas.
// ──────────────────────────────────────────────────────────────────
const J7T5_INICIO = { id: "fabrica", e: "🏭", img: "j7t5-fabrica.jpg", t: "Quiebran las empresas" };
// ⚠ El ORDEN de este array ES la respuesta: sale del relato de la p.94, de la quiebra a
//   las remesas. No reordenar sin volver a leer esa pagina.
const J7T5_CADENA = [
  { id: "empleos", e: "🔧", img: "j7t5-fabrica.jpg", t: "Se pierden los empleos" },
  { id: "salarios", e: "🛒", img: "j7t5-carrito.jpg", t: "Baja el poder de compra de los salarios" },
  { id: "servicios", e: "💡", img: "j7t5-foco.jpg", t: "Sube el costo de los servicios públicos" },
  { id: "banco", e: "🔒", img: "j7t5-banco.jpg", t: "Congelan los depósitos de los ahorros" },
  { id: "migrar", e: "🧳", img: "j7t5-maleta.jpg", t: "Más de un millón de personas sale del país" },
  { id: "espana", e: "🛫", img: "j7t5-maleta.jpg", t: "450 000 ecuatorianos viven en España" },
  { id: "remesas", e: "✉️", img: "j7t5-sobre.jpg", t: "Llegan las remesas a las familias" },
];
// Cinco huecos fijos: tres arriba y dos abajo, centrados. Que ficha cae en cual se sortea.
const J7T5_HUECOS = [{ x: 0, y: 0 }, { x: 160, y: 0 }, { x: 320, y: 0 }, { x: 80, y: 104 }, { x: 240, y: 104 }];
const J7T5_CW = 120, J7T5_CH = 86;
const J7T5_R2_KEY = "edinun_j12_l7t5_r2_v1";

function j7t4R2Build() {
  // 7 sobre 4 = 35 cadenas distintas. FIFO de 3, nunca cap = K.
  const idx = j12PickIdx(J7T5_CADENA, 4, J7T5_R2_KEY);
  j12Commit(J7T5_R2_KEY, idx, 3);
  const orden = [J7T5_INICIO].concat(J7T5_CADENA.filter((_, i) => idx.indexOf(i) !== -1));
  const huecos = j12Shuffle(J7T5_HUECOS.map((_, i) => i));
  const puestos = {};
  orden.forEach((c, k) => { puestos[c.id] = J7T5_HUECOS[huecos[k]]; });
  return { orden: orden, puestos: puestos };
}

function L7T5R2Ruta({ onSolve, verifyRef, onClear, listo }) {
  const [b] = useStateG(() => j7t4R2Build());
  const orden = b.orden, puestos = b.puestos;
  const [cadena, setCadena] = useStateG([orden[0].id]);
  const [trazando, setTrazando] = useStateG(false);
  const [verified, setVerified] = useStateG(false);
  const cajaRefs = useRefG({});

  const centro = (id) => ({ x: puestos[id].x + J7T5_CW / 2, y: puestos[id].y + J7T5_CH / 2 });
  const correcto = orden.map((c) => c.id);

  // ⚠ Que casilla hay bajo el dedo se mide con rects REALES, no con los huecos logicos:
  //   el lienzo va escalado y los 900x540 no son pixeles de pantalla.
  function bajo(clientX, clientY) {
    let hit = null;
    Object.keys(cajaRefs.current).forEach((id) => {
      const el = cajaRefs.current[id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom) hit = id;
    });
    return hit;
  }
  function abajo(id, e) {
    if (verified) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    // Desde la casilla de inicio se empieza de cero; desde la ultima enganchada se sigue.
    if (id === orden[0].id) { setCadena([orden[0].id]); setTrazando(true); return; }
    if (id === cadena[cadena.length - 1]) setTrazando(true);
  }
  function mover(e) {
    if (verified || !trazando) return;
    const id = bajo(e.clientX, e.clientY);
    if (!id) return;
    setCadena((c) => (c.indexOf(id) >= 0 ? c : c.concat([id])));
  }
  function borrar() { if (!verified && cadena.length > 1) setCadena((c) => c.slice(0, -1)); }
  useEffectG(() => {
    if (!onClear) return undefined;
    onClear(verified ? null : { fn: borrar, puede: cadena.length > 1 });
    return () => onClear(null);
  }, [cadena.length, verified]);
  useEffectG(() => {
    if (!listo) return undefined;
    const f = orden.length - cadena.length;
    listo(verified ? null : (f > 0 ? "Te " + (f === 1 ? "falta 1 casilla" : "faltan " + f + " casillas") : null));
    return () => listo(null);
  }, [cadena.length, verified]);

  function verificar() {
    if (verified || cadena.length < orden.length) return;
    setVerified(true);
    setTrazando(false);
    let aciertos = 0;
    for (let i = 0; i < cadena.length - 1; i++) {
      const a = correcto.indexOf(cadena[i]), c = correcto.indexOf(cadena[i + 1]);
      if (a >= 0 && c === a + 1) aciertos++;
    }
    const nom = (id) => (orden.filter((o) => o.id === id)[0] || {}).t;
    onSolve(aciertos === orden.length - 1, {
      emoji: "🧭", a: "La cadena que llevó a la migración",
      userAnswer: cadena.map(nom).join(" → "),
      correctAnswer: correcto.map(nom).join(" → "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  const ALTO = J7T5_HUECOS[3].y + J7T5_CH;
  // Dos pasadas, igual que los hilos del Tema 2: primero lo que trazo el chico
  // (verde/rojo al verificar) y encima, en dorado punteado, los enlaces que faltaban.
  const hilos = [];
  for (let i = 0; i < cadena.length - 1; i++) {
    const a = correcto.indexOf(cadena[i]), c = correcto.indexOf(cadena[i + 1]);
    const ok = a >= 0 && c === a + 1;
    hilos.push({ de: cadena[i], a: cadena[i + 1], col: verified ? (ok ? "#2ecc8f" : "#ff6b6b") : "#4fd8ff", ancho: 9, dash: null, op: 0.85 });
  }
  if (verified) {
    for (let i = 0; i < correcto.length - 1; i++) {
      const k = cadena.indexOf(correcto[i]);
      if (k >= 0 && cadena[k + 1] === correcto[i + 1]) continue;
      hilos.push({ de: correcto[i], a: correcto[i + 1], col: "#f2c260", ancho: 3.5, dash: "7 5", op: 1 });
    }
  }

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", width: "100%" }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>¿Qué llevó a tanta gente a salir del país?</span>
        <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 12.5, color: "#ffe79a", marginTop: 2 }}>Empieza en la fábrica y sigue la cadena.</div>
      </div>

      <div onPointerMove={mover} onPointerUp={() => setTrazando(false)}
        style={{ position: "relative", width: 440, height: ALTO, marginTop: 14, flexShrink: 0, touchAction: "none" }}>
        <svg width={440} height={ALTO} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {hilos.map((h, k) => {
            const p = centro(h.de), q = centro(h.a);
            return <line key={k} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={h.col} strokeWidth={h.ancho} strokeLinecap="round" strokeDasharray={h.dash || undefined} opacity={h.op} />;
          })}
        </svg>
        {orden.map((c) => {
          const pos = puestos[c.id];
          const k = cadena.indexOf(c.id);
          const dentro = k >= 0;
          const esIni = c.id === orden[0].id;
          return (
            <div key={c.id} ref={(el) => { cajaRefs.current[c.id] = el; }} data-qa="casilla"
              onPointerDown={(e) => abajo(c.id, e)}
              style={{ position: "absolute", left: pos.x, top: pos.y, width: J7T5_CW, height: J7T5_CH, boxSizing: "border-box", borderRadius: 12, padding: "6px 7px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3, cursor: verified ? "default" : "pointer", touchAction: "none",
                border: "2px solid " + (verified ? "rgba(255,255,255,0.22)" : (dentro ? "#4fd8ff" : "rgba(255,255,255,0.26)")),
                background: dentro ? "rgba(79,216,255,0.17)" : "rgba(0,0,0,0.34)",
                boxShadow: dentro && !verified ? "0 0 14px rgba(79,216,255,0.4)" : "none" }}>
              <div style={{ width: 30, height: 30, borderRadius: 7, overflow: "hidden", flexShrink: 0 }}>
                <J7T3Fig src={"assets/" + c.img} emoji={c.e} w="100%" h="100%" radius={6} />
              </div>
              <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 9.5, lineHeight: 1.16, color: "#fff", textAlign: "center", textShadow: "0 2px 6px rgba(0,0,0,0.7)" }}>{c.t}</div>
              {esIni && !verified && (
                <div style={{ position: "absolute", top: -9, left: "50%", transform: "translateX(-50%)", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 8, background: "#ffd980", color: "#2a1a00", borderRadius: 999, padding: "1px 7px", whiteSpace: "nowrap" }}>AQUÍ EMPIEZA</div>
              )}
              {dentro && (
                <div style={{ position: "absolute", top: 4, right: 6, fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9, color: "rgba(255,255,255,0.75)" }}>{k + 1}</div>
              )}
            </div>
          );
        })}
      </div>

      <div style={{ width: 430, minHeight: 24, marginTop: 8, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {verified && (
          <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11.5, lineHeight: 1.25, color: "rgba(255,255,255,0.88)", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.65)" }}>
            La línea <b style={{ color: "#f2c260" }}>dorada</b> es la cadena del libro: migrar fue una decisión de subsistencia familiar.
          </div>
        )}
      </div>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────
// R3 · "Buscador 1999" — TECLEAR el apellido (mano nueva).
// Tres gobiernos por partida. Se lee la pista y se escribe el apellido en la barra de
// una web de los noventa, con un teclado corto de 12 letras. ⭐ +1 por apellido exacto.
//
// ⚠ El teclado lleva SIEMPRE las letras de la respuesta y se completa con rellenos hasta
// 12: sin eso habria que adivinar letras que no estan, y la ronda dejaria de resolverse
// con lo que se ve.
// ⚠ Respuestas SIN tilde (GUTIERREZ): el teclado no tiene tildes.
// ──────────────────────────────────────────────────────────────────
const J7T5_PRES = [
  { id: "mahuad", r: "MAHUAD", n: "Jamil Mahuad", a: "1998-2002", pistas: ["Firmó la paz definitiva con Perú, poniendo fin a décadas de conflictos.", "En su gobierno llegaron el feriado bancario y la dolarización del país."] },
  { id: "gnoboa", r: "NOBOA", n: "Gustavo Noboa", a: "2000-2003", pistas: ["Era vicepresidente y asumió la presidencia cuando cayó Mahuad.", "Sostuvo la dolarización y promovió la construcción del oleoducto de crudos pesados."] },
  { id: "gutierrez", r: "GUTIERREZ", n: "Lucio Gutiérrez", a: "2003-2005", pistas: ["Llegó al poder aliado con Pachakutik y el MPD, y lo derrocó la protesta de los forajidos.", "Un coronel que venció en las urnas al empresario Álvaro Noboa."] },
  { id: "palacio", r: "PALACIO", n: "Alfredo Palacio", a: "2005-2007", pistas: ["Gobernó bajo el lema “vamos a refundar el país”.", "Creó el fondo petrolero FEISEH y frenó la entrada del Ecuador al Plan Colombia."] },
  { id: "correa", r: "CORREA", n: "Rafael Correa", a: "2007-2017", pistas: ["Convocó la Asamblea Constituyente de Montecristi con el respaldo del 81,7 % de los votantes.", "Creó el Bachillerato General Unificado y la campaña “All you need is Ecuador”."] },
  { id: "moreno", r: "MORENO", n: "Lenín Moreno", a: "2017-2021", pistas: ["Mantuvo “Las Manuelas” y “Misión Ternura”, y retiró al Ecuador del ALBA y de UNASUR.", "Sus medidas desencadenaron las protestas de octubre de 2019 lideradas por la CONAIE."] },
  { id: "lasso", r: "LASSO", n: "Guillermo Lasso", a: "2021-2023", pistas: ["Asumió en plena pandemia, con el plan de vacunación “9-100”.", "Disolvió la Asamblea Nacional aplicando la “muerte cruzada”."] },
];
const J7T5_RELLENO = "ABCDEFGHILMNOPRSTUVZ";
const J7T5_R3_KEY = "edinun_j12_l7t5_r3_v1";

function j7t4R3Build() {
  // 7 sobre 3 = 35 ternas. FIFO de 3, nunca cap = K.
  const idx = j12PickIdx(J7T5_PRES, 3, J7T5_R3_KEY);
  j12Commit(J7T5_R3_KEY, idx, 3);
  return {
    casos: idx.map((i) => {
      const p = J7T5_PRES[i];
      const letras = [];
      p.r.split("").forEach((c) => { if (letras.indexOf(c) < 0) letras.push(c); });
      const sobra = j12Shuffle(J7T5_RELLENO.split("").filter((c) => letras.indexOf(c) < 0));
      while (letras.length < 12 && sobra.length) letras.push(sobra.shift());
      // La pista tambien rota: dos partidas con el mismo presidente no dicen lo mismo.
      return Object.assign({}, p, { pista: p.pistas[Math.floor(Math.random() * p.pistas.length)], teclas: j12Shuffle(letras) });
    }),
  };
}

function L7T5R3Buscador({ onSolve, verifyRef, onClear, listo }) {
  const [b] = useStateG(() => j7t4R3Build());
  const casos = b.casos;
  const [esc, setEsc] = useStateG(() => casos.map(() => ""));
  const [i, setI] = useStateG(0);
  const [verified, setVerified] = useStateG(false);
  const act = casos[i];

  function teclear(c) {
    if (verified || esc[i].length >= act.r.length) return;
    setEsc((v) => { const o = v.slice(); o[i] = o[i] + c; return o; });
    // Al completar un apellido, el foco salta solo al siguiente que falte.
    if (esc[i].length + 1 === act.r.length) {
      const sig = casos.map((_, k) => k).filter((k) => k !== i && esc[k].length < casos[k].r.length)[0];
      if (sig !== undefined) setTimeout(() => setI(sig), 280);
    }
  }
  function borrar() {
    if (verified) return;
    if (esc[i].length > 0) { setEsc((v) => { const o = v.slice(); o[i] = o[i].slice(0, -1); return o; }); return; }
    const prev = casos.map((_, k) => k).filter((k) => k !== i && esc[k].length > 0).pop();
    if (prev === undefined) return;
    setI(prev);
    setEsc((v) => { const o = v.slice(); o[prev] = o[prev].slice(0, -1); return o; });
  }
  const faltan = casos.filter((c, k) => esc[k].length < c.r.length).length;
  useEffectG(() => {
    if (!onClear) return undefined;
    onClear(verified ? null : { fn: borrar, puede: esc.some((s) => s.length > 0) });
    return () => onClear(null);
  }, [esc, i, verified]);
  useEffectG(() => {
    if (!listo) return undefined;
    listo(verified ? null : (faltan > 0 ? "Te " + (faltan === 1 ? "falta 1 apellido" : "faltan " + faltan + " apellidos") : null));
    return () => listo(null);
  }, [faltan, verified]);

  function verificar() {
    if (verified || faltan > 0) return;
    setVerified(true);
    const aciertos = casos.filter((c, k) => esc[k] === c.r).length;
    onSolve(aciertos === casos.length, {
      emoji: "💻", a: "Quién gobernó en cada caso",
      userAnswer: casos.map((c, k) => esc[k]).join(" · "),
      correctAnswer: casos.map((c) => c.n + " (" + c.a + ")").join(" · "),
    }, aciertos);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ position: "relative", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "100%", width: "100%" }}>
      <div style={{ pointerEvents: "none", textAlign: "center", textShadow: "0 2px 8px rgba(0,0,0,0.6)" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 18, color: "#fff" }}>¿De qué presidente habla la pista?</span>
      </div>

      {/* LA PANTALLA ANTIGUA */}
      <div style={{ width: 440, marginTop: 10, flexShrink: 0, boxSizing: "border-box", borderRadius: 14, border: "3px solid rgba(255,255,255,0.26)", background: "rgba(0,0,0,0.38)", padding: "10px 12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 62, height: 62, borderRadius: 9, overflow: "hidden", flexShrink: 0, background: "rgba(255,255,255,0.08)" }}>
            <J7T3Fig src="assets/j7t5-www.jpg" emoji="🖥️" w="100%" h="100%" radius={8} />
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, borderRadius: 8, border: "2px solid rgba(255,255,255,0.25)", background: "rgba(255,255,255,0.1)", padding: "6px 9px" }}>
              <span style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 10, color: "rgba(255,255,255,0.5)" }}>http://</span>
              <span data-qa="barra" style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 15, letterSpacing: "0.18em", color: "#8fffcb" }}>
                {act.r.split("").map((c, k) => (esc[i][k] ? esc[i][k] : "_")).join("")}
              </span>
            </div>
            <div style={{ fontFamily: "var(--ed-font-ui)", fontWeight: 700, fontSize: 11, lineHeight: 1.22, color: "rgba(255,255,255,0.85)", marginTop: 5 }}>«{act.pista}»</div>
          </div>
        </div>

        {/* EL TECLADO */}
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 6, marginTop: 10 }}>
          {act.teclas.map((c) => (
            <div key={c} data-qa="tecla" onClick={() => teclear(c)}
              style={{ width: 32, height: 30, borderRadius: 7, display: "flex", alignItems: "center", justifyContent: "center", cursor: verified ? "default" : "pointer", fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 14, color: "#2a1a00", background: "linear-gradient(180deg,#fff6d8,#f0dca6)", border: "2px solid rgba(0,0,0,0.2)", boxShadow: "0 2px 0 rgba(0,0,0,0.3)" }}>{c}</div>
          ))}
        </div>
      </div>

      {/* LOS TRES CASOS */}
      <div style={{ display: "flex", gap: 8, marginTop: 10, width: 440, flexShrink: 0 }}>
        {casos.map((c, k) => {
          const ok = verified && esc[k] === c.r;
          const esAct = !verified && k === i;
          return (
            <div key={c.id} data-qa="caso" onClick={() => { if (!verified) setI(k); }}
              style={{ flex: 1, minWidth: 0, boxSizing: "border-box", borderRadius: 10, padding: "6px 7px", textAlign: "center", cursor: verified ? "default" : "pointer",
                border: "2px solid " + (verified ? (ok ? "#2ecc8f" : "#ff6b6b") : (esAct ? "#4fd8ff" : "rgba(255,255,255,0.22)")),
                background: verified ? (ok ? "rgba(46,204,143,0.18)" : "rgba(255,107,107,0.16)") : (esAct ? "rgba(79,216,255,0.16)" : "rgba(0,0,0,0.3)") }}>
              <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 10.5, letterSpacing: "0.06em", color: verified ? (ok ? "#8fffcb" : "#ffb3b3") : "rgba(255,255,255,0.8)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {esc[k] || "— — —"}
              </div>
              {verified && !ok && (
                <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9, color: "#ffd980", marginTop: 2 }}>ERA {c.r}</div>
              )}
              {verified && ok && (
                <div style={{ fontFamily: "var(--ed-font-mono)", fontWeight: 800, fontSize: 9, color: "rgba(255,255,255,0.7)", marginTop: 2 }}>{c.a}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const L7T5_ROUNDS = [
  { C: L7T5R1Rueda, verify: true, bubble: (<>Gira la rueda<br />hasta el año y<br />suelta el dedo.</>) },
  { C: L7T5R2Ruta, verify: true, lento: true, bubble: (<>Apoya el dedo en<br />la fábrica y arrastra<br />por las casillas.</>) },
  { C: L7T5R3Buscador, verify: true, bubble: (<>Toca las letras<br />para escribir<br />el apellido.</>) },
];
