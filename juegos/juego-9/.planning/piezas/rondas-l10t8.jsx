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
