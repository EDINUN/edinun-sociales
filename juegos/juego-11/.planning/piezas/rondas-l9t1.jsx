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
