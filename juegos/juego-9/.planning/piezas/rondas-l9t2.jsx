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
    bubble: ["Apaga casas hasta", "que tu porcentaje", "sea el más parecido."].join(String.fromCharCode(10)) },
  { C: L9T2R2Cadena, max: 3, verify: true, lento: true,
    bubble: ["Arrastra una ficha", "al sitio", "donde va."].join(String.fromCharCode(10)) },
  { C: L9T2R3Cartel, max: 4, verify: true, lento: true,
    bubble: ["Toca la palabra", "marcada", "y se cambia."].join(String.fromCharCode(10)) },
];
