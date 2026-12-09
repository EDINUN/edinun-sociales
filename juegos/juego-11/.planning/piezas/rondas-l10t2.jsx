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
