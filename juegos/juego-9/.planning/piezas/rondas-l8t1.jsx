// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 8 · TEMA 4 — "Ecuador: recursos naturales y economía" — 12 años
// D.C.D. CS.4.2.9 · libro pp. 116-118 · cuaderno pp. 80-81
//
// ⚠ La clave es `l8-t1` (PRIMERO que se construye del Libro 8), no `l8-t4`.
//   En el juego-11 ya existe una clave `l8-t4` con OTRO contenido ("Las
//   Américas y su geografía", pp. 94-98): son juegos distintos y no chocan,
//   pero conviene no repetir el nombre de la clave para no confundirlos.
//
// Las tres mecanicas las aprobo la autora una por una viendo bocetos ASCII
// (2026-12-11). Tres manos distintas, ninguna repetida dentro del Libro 8:
//   R1 TALADRAR (pulsacion sostenida) · R2 ENCUADRAR Y DISPARAR · R3 COLOCAR
//   EN UNA LINEA DEL TIEMPO.
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — el "donde" de cada yacimiento, p. 117 (petroleo en la Amazonia, gas
//        en el Campo Amistad de Santa Elena) y p. 118 (carbon en el Azuay,
//        proyectos mineros en Zamora, Azuay, Loja, Morona-Santiago, Cotopaxi,
//        Bolivar e Imbabura). Las CIFRAS no se usan aqui: esta ronda ensena
//        DONDE, y el cuanto es cosa de la R2.
//   R2 — los cinco tipos de recursos con su definicion, pp. 117-118, y una
//        cifra corta de cada uno, literal del libro.
//   R3 — la historia economica: cacao (siglo XIX) y banano (siglo XX) de la
//        p. 116, el primer pozo de Ancon en 1911 (p. 116), el petroleo como
//        principal fuente de ingresos desde los setenta (p. 117) y el
//        posextractivismo del recuadro "Mi experiencia" (p. 118).
//
// ⚠ EL EJE RENOVABLE / NO RENOVABLE NO ES NINGUNA MECANICA, a proposito. Es el
//   corazon del tema, pero con dos opciones acertar a ciegas vale la mitad, y
//   la autora tiene dicho que "divertido != clasificar". Aparece SOLO como
//   consecuencia: al verificar la R2 cada polaroid dice si ese recurso se
//   repone o no.
//
// ⚠ El "corte del subsuelo" de la R1 NO es un mapa: es un perfil esquematico
//   Costa-Sierra-Oriente, como el "pueblo" del Libro 4. No situa nada en el
//   territorio, asi que no le aplica la regla de Natural Earth.
//
// ⚠ FUERA A PROPOSITO: el mapa de bloques petroleros de la p. 118 (no tengo su
//   geometria y dibujarlo a ojo esta prohibido), la foto del pozo de Ancon y
//   la de las dos estudiantes (personas reales), el QR y los enlaces, y el
//   ejercicio 4 del cuaderno (el petroleo desde la Quimica: es otra materia).
// ─────────────────────────────────────────────────────────────────────────────

// El cuadro celeste del enunciado, igual en las tres rondas.
const J9_L8T1_ENUN = {
  width: 452, minHeight: 42, boxSizing: "border-box", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(0,0,0,0.45)", padding: "6px 12px",
  display: "flex", alignItems: "center", justifyContent: "center", textAlign: "center",
  fontFamily: "var(--ed-font-display)", fontWeight: 700, fontSize: 14.5, lineHeight: 1.25,
  color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.7)",
};

// El lienzo va con transform:scale(), asi que el fantasma del arrastre vive en
// position:fixed sobre el body; si no, se despega del dedo.
function J9L8Fantasma({ x, y, ancho, children }) {
  return (
    <PortalToBody>
      <div style={{ position: "fixed", left: x, top: y, width: ancho, transform: "translate(-50%, -50%)", zIndex: 1200, pointerEvents: "none", opacity: 0.95, filter: "drop-shadow(0 8px 16px rgba(0,0,0,0.55))" }}>
        {children}
      </div>
    </PortalToBody>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — PERFORA EL SUBSUELO · se MANTIENE PULSADA la zona hasta que baja el taladro
// ═════════════════════════════════════════════════════════════════════════════
// Las cinco franjas del corte van de la Costa al Oriente. Los yacimientos estan
// DIBUJADOS en ellas: la ronda se resuelve mirando el corte, no recordando.
const J9_L8T1_ZONAS = [
  { id: "stelena",  nombre: "Santa Elena", region: "Costa" },
  { id: "bolivar",  nombre: "Bolívar",     region: "Sierra" },
  { id: "azuay",    nombre: "Azuay",       region: "Sierra" },
  { id: "zamora",   nombre: "Zamora",      region: "Oriente" },
  { id: "amazonia", nombre: "Amazonía",    region: "Oriente" },
];

// ⚠ "metales" tiene TRES zonas buenas, y las tres cuentan: el libro nombra
//   siete provincias con proyectos mineros, no una. Dar por mala Bolivar
//   porque yo esperaba Zamora seria castigar una respuesta que el libro avala.
const J9_L8T1_YACIMIENTOS = [
  { id: "petroleo", nombre: "Petróleo",          e: "🛢️", zonas: ["amazonia"] },
  { id: "gas",      nombre: "Gas natural",       e: "🔥", zonas: ["stelena"] },
  { id: "carbon",   nombre: "Carbón",            e: "⚫", zonas: ["azuay"] },
  { id: "metales",  nombre: "Oro, plata y cobre", e: "⛏️", zonas: ["zamora", "azuay", "bolivar"] },
];

// Lo que se ve ENTERRADO en cada franja del corte, con su profundidad (0 = la
// superficie, 1 = el fondo). ⚠ La autora rechazo el 2026-12-11 la primera
// version, que ponia los iconos arriba del todo y dejaba la franja vacia por
// debajo: "los espacios de las provincias estan muy desperdiciados". Ahora la
// altura ES la profundidad, que es de lo que habla la ronda.
const J9_L8T1_ICONOS = {
  stelena: [{ e: "🔥", d: 0.30 }],
  bolivar: [{ e: "⛏️", d: 0.52 }],
  azuay: [{ e: "⚫", d: 0.34 }, { e: "⛏️", d: 0.72 }],
  zamora: [{ e: "⛏️", d: 0.60 }],
  amazonia: [{ e: "🛢️", d: 0.42 }, { e: "🛢️", d: 0.78 }],
};
// Las capas de roca del corte, de arriba abajo. Son decorativas: lo que importa
// es que la franja se vea LLENA y que la profundidad se lea de un vistazo.
const J9_L8T1_CAPAS = ["#6b4a30", "#5a3c27", "#4a3220", "#3d2a1c", "#302014"];

const J9_L8T1_R1_KEY = "j9-l8t1-r1";
const J9_L8T1_TALADRO_MS = 750;

// ⚠ El banco tiene 4 y se juegan 3: lo que se sortea es CUAL SE QUEDA FUERA
//   (1 de 4 → cap = banco-1 = 3), asi la recarga nunca sirve el mismo trio.
function j9L8T1R1Build() {
  const fuera = j9PickIdx(J9_L8T1_YACIMIENTOS, 1, J9_L8T1_R1_KEY);
  j9Commit(J9_L8T1_R1_KEY, fuera, 3);
  const pedidos = j9Shuffle(J9_L8T1_YACIMIENTOS.filter((_, i) => i !== fuera[0]));
  return { pedidos: pedidos };
}

function L8T1R1Perfora({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L8T1R1Build);
  const [pozos, setPozos] = useStateG({});        // yacimientoId -> zonaId
  const [taladra, setTaladra] = useStateG(null);  // {zona, pct}
  const [verificado, setVerificado] = useStateG(false);
  const rafRef = useRefG(null);
  const t0Ref = useRefG(0);
  const activoRef = useRefG(null);

  const ZONA_W = 86, ZONA_GAP = 5, CORTE_H = 280, CIELO_H = 46;
  const activo = datos.pedidos.filter((p) => !pozos[p.id])[0] || null;
  activoRef.current = activo;
  const completo = datos.pedidos.every((p) => !!pozos[p.id]);

  useEffectG(() => { listo(verificado || completo ? null : "faltan perforaciones"); }, [completo, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(pozos).length > 0, fn: () => setPozos({}) });
  }, [pozos, verificado]);
  useEffectG(() => () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); }, []);

  function parar() {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = null;
    setTaladra(null);
  }

  function empezar(e, zonaId) {
    if (verificado || !activoRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    t0Ref.current = Date.now();
    setTaladra({ zona: zonaId, pct: 0 });
    const tic = () => {
      const pct = Math.min(1, (Date.now() - t0Ref.current) / J9_L8T1_TALADRO_MS);
      if (pct >= 1) {
        const pedido = activoRef.current;
        rafRef.current = null;
        setTaladra(null);
        if (pedido) setPozos((p) => Object.assign({}, p, { [pedido.id]: zonaId }));
        return;
      }
      setTaladra({ zona: zonaId, pct: pct });
      rafRef.current = requestAnimationFrame(tic);
    };
    rafRef.current = requestAnimationFrame(tic);
  }

  function quitar(yacId) {
    if (verificado) return;
    setPozos((p) => { const q = Object.assign({}, p); delete q[yacId]; return q; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pedidos.filter((p) => p.zonas.indexOf(pozos[p.id]) >= 0).length;
    const nomZona = (zid) => { const z = J9_L8T1_ZONAS.filter((x) => x.id === zid)[0]; return z ? z.nombre : "—"; };
    setTimeout(() => {
      onSolve(aciertos === datos.pedidos.length, {
        emoji: "🛠️", a: "¿Dónde hay que perforar para sacar cada recurso?",
        userAnswer: datos.pedidos.map((p) => p.nombre + ": " + nomZona(pozos[p.id])).join(" · "),
        correctAnswer: datos.pedidos.map((p) => p.nombre + ": " + nomZona(p.zonas[0])).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const nomZona = (zid) => { const z = J9_L8T1_ZONAS.filter((x) => x.id === zid)[0]; return z ? z.nombre : "—"; };

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿Dónde hay que perforar para sacar cada recurso?</div>

      {/* Las ordenes de perforacion. La activa va encendida; tocar una hecha la borra. */}
      <div data-qa="ordenes" style={{ width: 452, display: "flex", gap: 7 }}>
        {datos.pedidos.map((p) => {
          const z = pozos[p.id];
          const bien = verificado && p.zonas.indexOf(z) >= 0;
          const esActivo = !verificado && activo && activo.id === p.id;
          return (
            <div key={p.id} data-qa="orden" data-yac={p.id} data-zona={z || ""} data-activo={esActivo ? "1" : "0"}
              onClick={() => { if (z) quitar(p.id); }}
              style={{
                flex: 1, minHeight: 72, boxSizing: "border-box", borderRadius: 11, padding: "5px 6px",
                border: esActivo ? "2px solid #4fd8ff" : "1.5px solid rgba(255,255,255,0.22)",
                background: esActivo ? "rgba(79,216,255,0.14)" : "rgba(0,0,0,0.38)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
                cursor: z && !verificado ? "pointer" : "default",
              }}>
              <div style={{ fontSize: 16, lineHeight: 1 }}>{p.e}</div>
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{p.nombre}</div>
              {!verificado ? (
                <div style={{ fontSize: 9.5, fontWeight: 700, color: z ? "#f2c260" : "rgba(255,255,255,0.4)" }}>
                  {z ? nomZona(z) : "sin perforar"}
                  {z ? <span data-qa="quita" style={{ marginLeft: 4, opacity: 0.8 }}>✕</span> : null}
                </div>
              ) : bien ? (
                <div data-qa="bien" style={{ fontSize: 10, fontWeight: 800, color: "#7df0b4" }}>✓ {nomZona(z)}</div>
              ) : z ? (
                /* Perforo donde no era: rojo. */
                <div data-qa="revelado" data-mal="1" style={{ padding: "2px 6px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
                  ✗ Va en {nomZona(p.zonas[0])}
                </div>
              ) : (
                /* Ni perforo: ambar. Olvidarse no es equivocarse. */
                <div data-qa="revelado" style={{ padding: "2px 6px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
                  Va en {nomZona(p.zonas[0])}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* El corte del subsuelo. NO es un mapa: es un perfil esquematico. */}
      <div data-qa="corte" style={{ width: 452, height: CORTE_H, position: "relative", borderRadius: 12, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.18)", background: "linear-gradient(180deg, #2b1b4d 0%, #3a2140 42%, #4a2c22 100%)" }}>
        {/* cielo */}
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: CIELO_H, background: "linear-gradient(180deg, rgba(79,216,255,0.22), rgba(79,216,255,0.02))", display: "flex", alignItems: "center", justifyContent: "space-around", fontSize: 10, fontWeight: 800, fontFamily: "var(--ed-font-display)", color: "rgba(255,255,255,0.6)", letterSpacing: 1 }}>
          <span>COSTA</span><span>SIERRA</span><span>ORIENTE</span>
        </div>
        {/* la silueta del relieve, decorativa */}
        <svg width="452" height={CORTE_H} style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
          <path d={"M0 " + (CIELO_H + 6) + " L120 " + (CIELO_H + 4) + " L175 " + (CIELO_H - 26) + " L210 " + (CIELO_H + 2) + " L250 " + (CIELO_H - 20) + " L300 " + (CIELO_H + 6) + " L452 " + (CIELO_H + 10) + " L452 " + CORTE_H + " L0 " + CORTE_H + " Z"}
            fill="rgba(0,0,0,0.22)" stroke="rgba(255,255,255,0.22)" strokeWidth="1.5" />
        </svg>

        {/* las cinco franjas */}
        <div style={{ position: "absolute", top: CIELO_H + 14, bottom: 8, left: 0, right: 0, display: "flex", gap: ZONA_GAP, padding: "0 6px" }}>
          {J9_L8T1_ZONAS.map((z) => {
            const perforando = taladra && taladra.zona === z.id;
            const mios = datos.pedidos.filter((p) => pozos[p.id] === z.id);
            return (
              <div key={z.id} data-qa="zona" data-zona={z.id} data-pozos={mios.length}
                onPointerDown={(e) => empezar(e, z.id)}
                onPointerUp={parar} onPointerCancel={parar} onPointerLeave={parar}
                style={{
                  flex: 1, position: "relative", borderRadius: 9, boxSizing: "border-box",
                  border: perforando ? "2px solid #4fd8ff" : "1.5px solid rgba(255,255,255,0.16)",
                  background: perforando ? "rgba(79,216,255,0.16)" : "rgba(0,0,0,0.3)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-start",
                  padding: "6px 2px", gap: 4, touchAction: "none", cursor: verificado ? "default" : "pointer", userSelect: "none", WebkitUserSelect: "none",
                }}>
                <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#fff", textAlign: "center", lineHeight: 1.05, flexShrink: 0 }}>{z.nombre}</div>

                {/* EL SUBSUELO. La altura es la PROFUNDIDAD: las capas de roca lo
                    llenan y cada yacimiento esta enterrado donde le toca. */}
                <div style={{ position: "relative", alignSelf: "stretch", flex: 1, marginTop: 4, borderRadius: 6, overflow: "hidden", border: "1px solid rgba(0,0,0,0.45)" }}>
                  {J9_L8T1_CAPAS.map((c, k) => (
                    <div key={k} style={{ position: "absolute", left: 0, right: 0, top: (k * 100) / J9_L8T1_CAPAS.length + "%", height: 100 / J9_L8T1_CAPAS.length + "%", background: c }} />
                  ))}
                  {/* vetas y piedrecitas, para que la roca no sea un plano liso */}
                  <svg width="100%" height="100%" style={{ position: "absolute", inset: 0, pointerEvents: "none" }} preserveAspectRatio="none" viewBox="0 0 80 180">
                    {[22, 58, 96, 134].map((y, k) => (
                      <path key={k} d={"M0 " + y + " q 20 " + (k % 2 ? -6 : 6) + " 40 0 t 40 0"} fill="none" stroke="rgba(0,0,0,0.28)" strokeWidth="2" />
                    ))}
                    {[[14, 40], [60, 72], [26, 112], [56, 150], [34, 168]].map((pt, k) => (
                      <circle key={"p" + k} cx={pt[0]} cy={pt[1]} r="2.6" fill="rgba(255,255,255,0.10)" />
                    ))}
                  </svg>
                  {/* lo que hay enterrado */}
                  {(J9_L8T1_ICONOS[z.id] || []).map((ic, k) => (
                    <span key={k} style={{ position: "absolute", left: "50%", top: ic.d * 100 + "%", transform: "translate(-50%,-50%)", fontSize: 17, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }}>{ic.e}</span>
                  ))}
                  {/* el agujero que esta abriendo el taladro ahora mismo */}
                  {perforando && (
                    <div data-qa="avance" data-pct={Math.round(taladra.pct * 100)} style={{ position: "absolute", left: "50%", top: 0, width: 7, height: Math.round(taladra.pct * 100) + "%", transform: "translateX(-50%)", background: "#4fd8ff", borderRadius: "0 0 4px 4px", boxShadow: "0 0 10px rgba(79,216,255,0.8)" }}>
                      <span style={{ position: "absolute", left: "50%", bottom: -9, transform: "translateX(-50%)", fontSize: 12 }}>🛠️</span>
                    </div>
                  )}
                  {/* los pozos ya perforados: el tubo baja desde la superficie */}
                  {mios.map((p, k) => (
                    <div key={p.id} data-qa="pozo" data-yac={p.id}
                      style={{ position: "absolute", left: "50%", top: 0, width: 6, height: "64%", transform: "translateX(calc(-50% + " + (k - (mios.length - 1) / 2) * 17 + "px))", background: "rgba(242,194,96,0.95)", borderRadius: "0 0 3px 3px" }}>
                      <span style={{ position: "absolute", left: "50%", bottom: -8, transform: "translateX(-50%)", fontSize: 13, filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.7))" }}>{p.e}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — LA CAMARA DEL NATURALISTA · se ENCUADRA con el visor y se DISPARA
// ═════════════════════════════════════════════════════════════════════════════
// Los cinco tipos de recurso, pp. 117-118. La escena es SVG TOCABLE: una imagen
// generada no se puede tocar por zonas con precision. Las ilustraciones entran
// despues, en la polaroid que sale al disparar.
// Las cajas de los cinco son DISJUNTAS a proposito: si se solapasen habria
// disparos con dos respuestas buenas.
// ⚠ La escena era un dibujo SVG mio y la autora lo rechazo el 2026-12-11:
//   "¿no crees que seria bueno usar imagenes generadas, no asi como las pones?".
//   Tenia razon. Ahora la escena es un MURAL con sus cinco ilustraciones: una
//   grande a la izquierda y cuatro en un 2x2 a la derecha. Son casi cuadradas,
//   asi que se recortan poquisimo. Eligio esta opcion sobre generar un paisaje
//   ancho nuevo, para no tener que generar nada mas.
// ⚠ Los HUECOS del mural viven aparte de los tipos (J9_L8T1_HUECOS) porque en
//   cada partida se BARAJAN: la autora lo pidio el 2026-12-11 para que no se
//   pueda memorizar "el rio siempre a la izquierda". Quien quiera saber donde
//   esta un recurso mira `datos.mural`, NUNCA una posicion fija.
// ⚠ Un hueco es el rectangulo TOCABLE y NO lleva separacion: los cinco se tocan
//   entre si y cubren los 452 x 242 enteros, para que un disparo en la juntura
//   no caiga en tierra de nadie. Los marcos que se ven llevan 4 px de aire por
//   dentro, que es puro adorno.
const J9_L8T1_HUECOS = [
  { x: 0, y: 0, w: 224, h: 242 },
  { x: 224, y: 0, w: 114, h: 121 },
  { x: 338, y: 0, w: 114, h: 121 },
  { x: 224, y: 121, w: 114, h: 121 },
  { x: 338, y: 121, w: 114, h: 121 },
];
const J9_L8T1_TIPOS = [
  { id: "hidricos", nombre: "Hídricos", e: "💧", img: "assets/rec-hidricos.jpg",
    donde: "en la foto del río", dato: "28º del mundo en agua dulce", renov: true },
  { id: "biologicos", nombre: "Biológicos", e: "🦜", img: "assets/rec-biologicos.jpg",
    donde: "en la foto del bosque", dato: "16 000 especies de plantas", renov: true },
  { id: "energeticos", nombre: "Energéticos", e: "🛢️", img: "assets/rec-energeticos.jpg",
    donde: "en la foto del pozo", dato: "92 % de la luz es hidráulica", renov: false },
  { id: "mineros", nombre: "Mineros", e: "⛏️", img: "assets/rec-mineros.jpg",
    donde: "en la foto de la mina", dato: "Oro, plata, cobre, hierro y plomo", renov: false },
  { id: "atmosfericos", nombre: "Atmosféricos", e: "🌦️", img: "assets/rec-atmosfericos.jpg",
    donde: "en la foto del cielo", dato: "2 274 mm de lluvia al año", renov: true },
];

const J9_L8T1_R2_KEY = "j9-l8t1-r2";
const J9_L8T1_ESC_W = 452, J9_L8T1_ESC_H = 242;

// ⚠ Cap 1 y no 2: con banco 5 y reparto de 3, un cap de 2 deja EXACTAMENTE 3
//   libres y el juego serviria siempre el mismo trio.
function j9L8T1R2Build() {
  const idx = j9PickIdx(J9_L8T1_TIPOS, 3, J9_L8T1_R2_KEY);
  j9Commit(J9_L8T1_R2_KEY, idx, 1);
  // El mural se baraja entero: cada tipo cae en un hueco distinto cada partida.
  const huecos = j9Shuffle(J9_L8T1_HUECOS.slice());
  const mural = J9_L8T1_TIPOS.map((t, i) => ({ tipo: t, caja: huecos[i] }));
  return { pedidos: idx.map((i) => J9_L8T1_TIPOS[i]), mural: mural };
}

// ⚠ A nivel de modulo, NO dentro de L8T1R2Camara: un componente definido dentro
//   de otro se remonta en cada render y pierde el estado de la imagen.
function J9L8Polaroid({ tipo, disparo, verificado, ancho }) {
  const [hayImg, setHayImg] = useStateG(!!tipo.img);
  const bien = verificado && disparo === tipo.id;
  return (
    <div data-qa="polaroid" data-tipo={tipo.id} data-disparo={disparo || ""} style={{
      width: ancho, height: 88, boxSizing: "border-box", borderRadius: 8, padding: 4,
      background: verificado ? "rgba(255,255,255,0.9)" : "rgba(0,0,0,0.42)",
      border: disparo ? "1.8px solid #f2c260" : "1.5px solid rgba(255,255,255,0.22)",
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, overflow: "hidden",
    }}>
      {!verificado ? (
        <>
          <div style={{ fontSize: 17, lineHeight: 1 }}>{tipo.e}</div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.1 }}>{tipo.nombre}</div>
          <div style={{ fontSize: 9.5, fontWeight: 700, color: disparo ? "#f2c260" : "rgba(255,255,255,0.4)" }}>{disparo ? "📸 foto tomada ✕" : "sin foto"}</div>
        </>
      ) : (
        <>
          <div style={{ width: "100%", height: 40, borderRadius: 5, overflow: "hidden", background: "#123", position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}>
            {hayImg ? (
              <img src={tipo.img} alt="" onError={() => setHayImg(false)} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
            ) : (<span style={{ fontSize: 20 }}>{tipo.e}</span>)}
          </div>
          <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, color: "#1a1030", textAlign: "center", lineHeight: 1.05 }}>{tipo.dato}</div>
          {bien ? (
            <div data-qa="bien" style={{ fontSize: 9, fontWeight: 800, color: "#157a46" }}>✓ {tipo.renov ? "renovable" : "no renovable"}</div>
          ) : disparo ? (
            /* Disparo a la foto equivocada: rojo, como en la R3. */
            <div data-qa="revelado" data-mal="1" style={{ padding: "1px 6px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, textAlign: "center" }}>
              ✗ Estaba {tipo.donde}
            </div>
          ) : (
            /* Ni lo intento: ambar. Olvidarse no es equivocarse. */
            <div data-qa="revelado" style={{ padding: "1px 6px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 8.5, textAlign: "center" }}>
              Estaba {tipo.donde}
            </div>
          )}
        </>
      )}
    </div>
  );
}

// Un cuadro del mural. A nivel de modulo, NO dentro de L8T1R2Camara: un
// componente definido dentro de otro se remonta en cada render y la imagen
// parpadearia en cada movimiento del visor.
function J9L8Panel({ tipo, caja }) {
  const [hayImg, setHayImg] = useStateG(!!tipo.img);
  const c = caja;
  return (
    <div data-qa="panel" data-tipo={tipo.id} style={{
      position: "absolute", left: c.x + 2, top: c.y + 2, width: c.w - 4, height: c.h - 4,
      borderRadius: 8, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.3)",
      background: "#14223d", pointerEvents: "none",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hayImg ? (
        <img src={tipo.img} alt="" draggable={false} onError={() => setHayImg(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
      ) : (<span style={{ fontSize: 34 }}>{tipo.e}</span>)}
    </div>
  );
}
function L8T1R2Camara({ onSolve, verifyRef, onClear, listo, onAccion }) {
  const [datos] = useStateG(j9L8T1R2Build);
  const [fotos, setFotos] = useStateG({});       // tipoId pedido -> tipoId acertado por el disparo
  const [visor, setVisor] = useStateG({ x: 226, y: 121 });
  const [agarra, setAgarra] = useStateG(false);
  const [verificado, setVerificado] = useStateG(false);
  const escRef = useRefG(null);

  const VIS_W = 96, VIS_H = 74;
  const activo = datos.pedidos.filter((p) => !fotos[p.id])[0] || null;
  const completo = datos.pedidos.every((p) => !!fotos[p.id]);

  useEffectG(() => { listo(verificado || completo ? null : "faltan fotos"); }, [completo, verificado]);
  // ⚠ Esta ronda NO pone BORRAR: en su sitio va DISPARAR, y para cambiar una foto
  //   se vuelve a tocar la foto del carrete. Lo pidio asi la autora el 2026-12-11.
  useEffectG(() => {
    onAccion({ label: "📸 DISPARAR", puede: !verificado && !!activo, fn: disparar });
  }, [fotos, verificado, visor]);

  function aEscena(e) {
    const el = escRef.current;
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const sx = J9_L8T1_ESC_W / r.width, sy = J9_L8T1_ESC_H / r.height;
    return { x: (e.clientX - r.left) * sx, y: (e.clientY - r.top) * sy };
  }
  function clamp(p) {
    return {
      x: Math.max(VIS_W / 2, Math.min(J9_L8T1_ESC_W - VIS_W / 2, p.x)),
      y: Math.max(VIS_H / 2, Math.min(J9_L8T1_ESC_H - VIS_H / 2, p.y)),
    };
  }
  function bajar(e) {
    if (verificado) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = aEscena(e); if (p) setVisor(clamp(p));
    setAgarra(true);
  }
  function mover(e) { if (!agarra || verificado) return; const p = aEscena(e); if (p) setVisor(clamp(p)); }
  function soltar() { setAgarra(false); }

  function disparar() {
    if (verificado || !activo) return;
    const dentro = datos.mural.filter((m) => visor.x >= m.caja.x && visor.x < m.caja.x + m.caja.w && visor.y >= m.caja.y && visor.y < m.caja.y + m.caja.h)[0];
    setFotos((f) => Object.assign({}, f, { [activo.id]: dentro ? dentro.tipo.id : "nada" }));
  }
  function quitarFoto(pedidoId) {
    if (verificado) return;
    setFotos((f) => { const g = Object.assign({}, f); delete g[pedidoId]; return g; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pedidos.filter((p) => fotos[p.id] === p.id).length;
    setTimeout(() => {
      onSolve(aciertos === datos.pedidos.length, {
        emoji: "📸", a: "¿En qué foto está cada tipo de recurso?",
        userAnswer: datos.pedidos.map((p) => p.nombre + ": " + (fotos[p.id] === p.id ? "bien" : "mal")).join(" · "),
        correctAnswer: datos.pedidos.map((p) => p.nombre + " " + p.donde).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿En qué foto está cada tipo de recurso?</div>

      <div ref={escRef} data-qa="escena" onPointerDown={bajar} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
        style={{ width: J9_L8T1_ESC_W, height: J9_L8T1_ESC_H, position: "relative", borderRadius: 12, overflow: "hidden", border: "1.5px solid rgba(255,255,255,0.18)", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", cursor: verificado ? "default" : "grab", background: "#101a33" }}>
        {/* el mural: las cinco ilustraciones, una grande y cuatro en 2x2 */}
        {datos.mural.map((m) => (
          <J9L8Panel key={m.tipo.id} tipo={m.tipo} caja={m.caja} />
        ))}

        {/* el visor */}
        <div data-qa="visor" data-x={Math.round(visor.x)} data-y={Math.round(visor.y)} style={{
          position: "absolute", left: visor.x - VIS_W / 2, top: visor.y - VIS_H / 2, width: VIS_W, height: VIS_H,
          border: "2.5px solid #4fd8ff", borderRadius: 7, boxShadow: "0 0 0 2000px rgba(0,0,0,0.42)", pointerEvents: "none",
        }}>
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 12, height: 2, background: "#4fd8ff", transform: "translate(-50%,-50%)" }} />
          <div style={{ position: "absolute", left: "50%", top: "50%", width: 2, height: 12, background: "#4fd8ff", transform: "translate(-50%,-50%)" }} />
        </div>
      </div>

      {/* ⚠ El "Busca:" iba en letra pequeña al lado del boton y la autora no lo veia
          (2026-12-11). Ahora es un cartel propio, centrado y del ancho del mural. */}
      <div data-qa="busca" style={{
        width: 452, height: 36, boxSizing: "border-box", borderRadius: 10,
        border: "2px solid rgba(242,194,96,0.75)", background: "rgba(242,194,96,0.16)",
        display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
        fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 15,
        color: "#fce9a8", letterSpacing: "0.04em",
      }}>
        {verificado ? "Mira lo que saliste a buscar" : activo ? (
          <>
            <span style={{ fontSize: 18 }}>{activo.e}</span>
            <span>BUSCA: {activo.nombre.toUpperCase()}</span>
          </>
        ) : "Ya tienes las tres fotos"}
      </div>
      <div data-qa="carrete" style={{ width: 452, display: "flex", gap: 8 }}>
        {datos.pedidos.map((p) => (
          <div key={p.id} onClick={() => { if (fotos[p.id]) quitarFoto(p.id); }} style={{ flex: 1, cursor: fotos[p.id] && !verificado ? "pointer" : "default" }}>
            <J9L8Polaroid tipo={p} disparo={fotos[p.id] || null} verificado={verificado} ancho="100%" />
          </div>
        ))}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — EL MUELLE DE GUAYAQUIL · se COLOCA cada hito en su tramo de la linea
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ Los cinco hitos salen de las pp. 116-118 y NINGUNO lleva fecha inventada:
//   el libro dice "siglo XIX" para el cacao, "siglo XX" para el banano, "1911"
//   para el pozo de Ancon y "desde los anos setenta" para el petroleo como
//   principal fuente de ingresos. El posextractivismo no lleva fecha en el
//   libro: su tramo es "HOY", que es como lo escribe el recuadro.
// ⚠ `img`: la autora encontro la ronda "aburrida" el 2026-12-11 (tres tarjetas de
//   texto, la unica ronda del tema sin nada que mirar) y pidio ilustraciones.
//   Si falta un .jpg, ese hito cae a su emoji y no se rompe nada.
// ⚠ La de POSEX es la delicada: el posextractivismo es una idea, no una foto. Se
//   dibujo con las palabras del libro ("no supone abandonar del todo las actividades
//   extractivas sino abrir otras posibilidades"), por eso el pozo sigue ahi, pequeno.
const J9_L8T1_HITOS = [
  { id: "cacao",  e: "🍫", img: "assets/hito-cacao.jpg",  titulo: "El cacao",              tramo: "SIGLO XIX",    orden: 1, pie: "Se exporta como producto primario." },
  { id: "ancon",  e: "⛽", img: "assets/hito-ancon.jpg",  titulo: "El primer pozo de Ancón", tramo: "1911",       orden: 2, pie: "El hallazgo de petróleo en Santa Elena." },
  { id: "banano", e: "🍌", img: "assets/hito-banano.jpg", titulo: "El banano",             tramo: "SIGLO XX",     orden: 3, pie: "El otro gran producto de exportación." },
  { id: "crudo",  e: "🛢️", img: "assets/hito-crudo.jpg",  titulo: "El petróleo manda",      tramo: "AÑOS SETENTA", orden: 4, pie: "Pasa a ser la principal fuente de ingresos." },
  { id: "posex",  e: "🌱", img: "assets/hito-posex.jpg",  titulo: "El posextractivismo",   tramo: "HOY",          orden: 5, pie: "Abrir otras posibilidades sin dejarlo todo." },
];

// La estampa de un hito. A nivel de modulo, NO dentro de la ronda: un componente
// definido dentro de otro se remonta en cada render y la imagen parpadearia en
// cada movimiento del arrastre.
function J9L8Estampa({ hito, ancho, alto }) {
  const [hayImg, setHayImg] = useStateG(!!hito.img);
  return (
    <div style={{ width: ancho, height: alto, flexShrink: 0, borderRadius: 7, overflow: "hidden", background: "rgba(0,0,0,0.45)", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {hayImg ? (
        <img src={hito.img} alt="" draggable={false} onError={() => setHayImg(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover", pointerEvents: "none" }} />
      ) : (<span style={{ fontSize: Math.round(alto * 0.5) }}>{hito.e}</span>)}
    </div>
  );
}

const J9_L8T1_R3_KEY = "j9-l8t1-r3";

// ⚠ Cap 1 y no 2: con banco 5 y reparto de 3, un cap de 2 deja EXACTAMENTE 3
//   libres y la recarga serviria siempre el mismo trio.
function j9L8T1R3Build() {
  const idx = j9PickIdx(J9_L8T1_HITOS, 3, J9_L8T1_R3_KEY);
  j9Commit(J9_L8T1_R3_KEY, idx, 1);
  const elegidos = idx.map((i) => J9_L8T1_HITOS[i]).sort((a, b) => a.orden - b.orden);
  return { tramos: elegidos, bandeja: j9Shuffle(elegidos.map((h) => h.id)) };
}

function L8T1R3Muelle({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L8T1R3Build);
  const [puesto, setPuesto] = useStateG({});       // tramoId (= hitoId del tramo) -> hitoId
  const [arrastra, setArrastra] = useStateG(null);
  const [sobre, setSobre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const CHIP_W = 140, CHIP_H = 58;
  const libres = datos.bandeja.filter((id) => Object.keys(puesto).every((t) => puesto[t] !== id));
  const completo = Object.keys(puesto).length === datos.tramos.length;
  const hito = (id) => J9_L8T1_HITOS.filter((h) => h.id === id)[0];

  useEffectG(() => { listo(verificado || completo ? null : "faltan hitos"); }, [completo, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puesto).length > 0, fn: () => setPuesto({}) });
  }, [puesto, verificado]);

  function hueco(cx, cy) {
    let hit = null;
    datos.tramos.forEach((t) => {
      const el = huecoRef.current[t.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) hit = t.id;
    });
    return hit;
  }
  // ⚠ `desde` = el tramo del que sale la ficha (null si viene de la bandeja). Sin
  //   eso no se distingue un TOQUE para devolverla de un ARRASTRE a otro tramo,
  //   que es lo que pidio la autora el 2026-12-09 para el Libro 4.
  function bajar(e, id, desde) {
    if (verificado) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setArrastra({ id: id, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, desde: desde || null });
  }
  function mover(e) {
    if (!arrastra) return;
    setArrastra(Object.assign({}, arrastra, { x: e.clientX, y: e.clientY }));
    setSobre(hueco(e.clientX, e.clientY));
  }
  function quitar(tramoId) {
    setPuesto((p) => { const q = Object.assign({}, p); delete q[tramoId]; return q; });
  }
  function soltar(e) {
    if (!arrastra) return;
    const destino = hueco(e.clientX, e.clientY);
    const id = arrastra.id;
    const movido = Math.abs(e.clientX - arrastra.x0) > 6 || Math.abs(e.clientY - arrastra.y0) > 6;
    setArrastra(null); setSobre(null);
    if (!movido && arrastra.desde) { quitar(arrastra.desde); return; }
    if (!destino) { if (arrastra.desde) quitar(arrastra.desde); return; }
    if (destino === arrastra.desde) return;
    setPuesto((p) => {
      const q = Object.assign({}, p);
      const ocupante = q[destino];
      Object.keys(q).forEach((k) => { if (q[k] === id) delete q[k]; });
      q[destino] = id;
      if (ocupante && ocupante !== id && arrastra.desde) q[arrastra.desde] = ocupante;
      return q;
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.tramos.filter((t) => puesto[t.id] === t.id).length;
    setTimeout(() => {
      onSolve(aciertos === datos.tramos.length, {
        emoji: "⚓", a: "¿Cuándo pasó cada cosa en nuestra economía?",
        userAnswer: datos.tramos.map((t) => t.tramo + ": " + (puesto[t.id] ? hito(puesto[t.id]).titulo : "—")).join(" · "),
        correctAnswer: datos.tramos.map((t) => t.tramo + ": " + t.titulo).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const enMano = arrastra ? hito(arrastra.id) : null;

  return (
    <div onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, touchAction: "none" }}>
      <div data-qa="enunciado" style={J9_L8T1_ENUN}>¿Cuándo pasó cada cosa en nuestra economía?</div>

      {/* la bodega */}
      {/* ⚠ La bodega NO es un cuadro grande que se queda vacio: la autora rechazo el
          2026-12-11 el rectangulo de 110 px con una sola frase dentro ("centrado no es
          lleno"). Cuando se vacia, encoge a una barra con el aviso. */}
      <div data-qa="bodega" style={{ width: 452, height: libres.length === 0 ? 26 : CHIP_H + 12, boxSizing: "border-box", borderRadius: 11, border: libres.length === 0 ? "1.5px solid rgba(242,194,96,0.45)" : "1.5px dashed rgba(255,255,255,0.28)", background: libres.length === 0 ? "rgba(242,194,96,0.14)" : "rgba(0,0,0,0.3)", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: libres.length === 0 ? 0 : 6, transition: "height 0.18s" }}>
        {libres.length === 0 ? (
          <div data-qa="aviso" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#f2c260", letterSpacing: "0.04em" }}>Ya puedes verificar</div>
        ) : libres.map((id) => {
          const h = hito(id);
          return (
            <div key={id} data-qa="hito" data-hito={id} onPointerDown={(e) => bajar(e, id, null)}
              style={{ width: CHIP_W, height: CHIP_H, boxSizing: "border-box", borderRadius: 9, border: "1.5px solid rgba(242,194,96,0.5)", background: "rgba(242,194,96,0.12)", display: "flex", alignItems: "center", gap: 6, padding: "0 6px", cursor: "grab", touchAction: "none", userSelect: "none", WebkitUserSelect: "none", opacity: arrastra && arrastra.id === id ? 0.35 : 1 }}>
              <J9L8Estampa hito={h} ancho={42} alto={42} />
              <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", lineHeight: 1.05 }}>{h.titulo}</div>
            </div>
          );
        })}
      </div>

      {/* la linea del tiempo */}
      <div data-qa="linea" style={{ width: 452, height: libres.length === 0 ? 320 : 276, position: "relative", borderRadius: 12, border: "1.5px solid rgba(255,255,255,0.18)", background: "linear-gradient(180deg, rgba(79,216,255,0.08), rgba(0,0,0,0.34))", padding: "10px 8px", boxSizing: "border-box", display: "flex", flexDirection: "column", justifyContent: "space-between", transition: "height 0.18s" }}>
        {/* ⚠ El hilo que une los puntos. Sin el eran tres puntos sueltos y la "linea
            del tiempo" no se leia como una linea. Va DETRAS de las filas. */}
        <div style={{ position: "absolute", left: 130.5, top: 22, bottom: 22, width: 3, borderRadius: 999, background: "linear-gradient(180deg, rgba(79,216,255,0.15), #4fd8ff, rgba(79,216,255,0.15))", zIndex: 0 }} />
        {datos.tramos.map((t) => {
          const dentro = puesto[t.id];
          const h = dentro ? hito(dentro) : null;
          const bien = verificado && dentro === t.id;
          const apuntado = !verificado && sobre === t.id;
          return (
            <div key={t.id} style={{ display: "flex", alignItems: "center", gap: 10, position: "relative", zIndex: 1 }}>
              <div style={{ width: 108, textAlign: "right", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#4fd8ff", letterSpacing: 0.5 }}>{t.tramo}</div>
              <div style={{ width: 11, height: 11, borderRadius: 999, background: "#4fd8ff", flexShrink: 0, boxShadow: "0 0 10px rgba(79,216,255,0.7)" }} />
              <div ref={(el) => { huecoRef.current[t.id] = el; }} data-qa="tramo" data-tramo={t.id} data-hito={dentro || ""} data-apuntado={apuntado ? "1" : "0"}
                onPointerDown={(e) => { if (dentro) bajar(e, dentro, t.id); }}
                style={{
                  flex: 1, height: 70, position: "relative", overflow: "hidden", boxSizing: "border-box", borderRadius: 9, padding: "4px 8px",
                  border: apuntado ? "2px solid #4fd8ff" : h ? "1.8px solid rgba(242,194,96,0.6)" : "1.5px dashed rgba(255,255,255,0.26)",
                  background: apuntado ? "rgba(79,216,255,0.16)" : h ? "rgba(242,194,96,0.12)" : "rgba(0,0,0,0.26)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
                  cursor: h && !verificado ? "grab" : "default", touchAction: "none", userSelect: "none", WebkitUserSelect: "none",
                  opacity: arrastra && arrastra.desde === t.id ? 0.35 : 1,
                }}>
                {h && (
                  <>
                    <div style={{ position: "absolute", inset: 0, opacity: 0.9, pointerEvents: "none" }}>
                      <J9L8Estampa hito={h} ancho="100%" alto="100%" />
                    </div>
                    {/* ⚠ El velo no es adorno: sin el, el pie de la tarjeta no se lee
                        sobre la ilustracion. */}
                    <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg, rgba(4,10,24,0.42), rgba(4,10,24,0.72))", pointerEvents: "none" }} />
                  </>
                )}
                {h ? (
                  <>
                    <div style={{ position: "relative", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12, color: "#fff", textShadow: "0 2px 6px rgba(0,0,0,0.9)" }}>{h.e} {h.titulo}</div>
                    {!verificado ? (
                      <div style={{ position: "relative", fontSize: 10, color: "#e9f2ff", textAlign: "center", lineHeight: 1.1, textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}>{h.pie}</div>
                    ) : bien ? (
                      <div data-qa="bien" style={{ position: "relative", fontSize: 11, fontWeight: 800, color: "#7df0b4", textShadow: "0 2px 6px rgba(0,0,0,0.95)" }}>✓ bien</div>
                    ) : (
                      <div data-qa="revelado" data-mal="1" style={{ position: "relative", padding: "2px 8px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, textAlign: "center" }}>
                        ✗ Aquí va: {t.titulo}
                      </div>
                    )}
                  </>
                ) : verificado ? (
                  <div data-qa="revelado" style={{ position: "relative", padding: "2px 8px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9.5, textAlign: "center" }}>
                    Aquí va: {t.titulo}
                  </div>
                ) : (
                  <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)", fontWeight: 700 }}>suelta aquí un hito</div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {arrastra && enMano && (
        <J9L8Fantasma x={arrastra.x} y={arrastra.y} ancho={CHIP_W}>
          <div style={{ width: CHIP_W, height: CHIP_H, boxSizing: "border-box", borderRadius: 9, border: "1.8px solid rgba(242,194,96,0.8)", background: "rgba(42,26,0,0.95)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1 }}>
            <div style={{ fontSize: 15, lineHeight: 1 }}>{enMano.e}</div>
            <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{enMano.titulo}</div>
          </div>
        </J9L8Fantasma>
      )}
    </div>
  );
}

// ── Las tres rondas del Libro 8 · Tema 4 ─────────────────────────────────────
// 3 + 3 + 3 = 9 crudas; el motor las escala y una partida perfecta da 10 ⭐.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
const L8T1_ROUNDS = [
  // ⚠ Bocadillos CORTOS: la autora rechazo el 2026-12-11 los de tres frases
  //   ("el bocadillo es muy largo y ni me explica como jugar"). Cada linea cabe
  //   entera en los 188 px del globo, y dice el GESTO, no la tarea. Lo de borrar
  //   salio del texto y se resolvio con una ✕ en la propia ficha.
  { C: L8T1R1Perfora, max: 3, verify: true, lento: true,
    bubble: ["Pulsa una provincia", "y no sueltes hasta", "que baje el taladro."].join(String.fromCharCode(10)) },
  { C: L8T1R2Camara, max: 3, verify: true, lento: true,
    bubble: ["Arrastra el visor", "y pulsa DISPARAR."].join(String.fromCharCode(10)) },
  { C: L8T1R3Muelle, max: 3, verify: true, lento: true,
    bubble: ["Arrastra cada hito", "a su tramo de la línea."].join(String.fromCharCode(10)) },
];
