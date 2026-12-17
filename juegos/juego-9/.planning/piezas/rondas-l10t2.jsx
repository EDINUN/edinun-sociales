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
