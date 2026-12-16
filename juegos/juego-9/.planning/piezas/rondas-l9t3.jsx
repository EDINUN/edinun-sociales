// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 9 · TEMA 3 — "La salud en Ecuador: realidad y necesidades"
// D.C.D. CS.4.2.19 · libro pp. 63-64 · cuaderno p. 43 · 13 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 4". NO SE TOCA, igual que en
//   los otros dos del Libro 9. Va en el TERCER boton y su clave es `l9-t3`.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-14): "A y C me gusta" para la R1 y la R2, "C-2" para la mano de la
// R2 y "E" para la R3.
//   R1 TRAZAR un hilo de la salud a lo que la Constitucion ata con ella
//   R2 PARAR al paciente en la puerta que puede atenderlo
//   R3 GIRAR la rueda hasta la necesidad que describe el cartel
//
// ⚠ NINGUNA MANO SE REPITE DENTRO DEL LIBRO 9. El Tema 1 gasto pulsar en orden,
//   repartir con + y − y colgar en la balanza; el Tema 2, tocar casas,
//   reordenar metiendo en medio y mantener aplastado. Trazar, parar y girar son
//   nuevas aqui. (Trazar es del Libro 8 y girar del Libro 4: entre libros
//   distintos si vale, lo fijo la autora el 2026-12-11.)
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — art. 32 (p. 63): la salud es un derecho que garantiza el Estado y se
//        vincula "con el ejercicio de otros derechos que sustentan el buen
//        vivir (agua, alimentacion, educacion, cultura fisica, trabajo,
//        seguridad social, ambientes sanos, entre otros)". Los SIETE atados son
//        exactamente esos. Los sueltos (el cine, los viajes, la moda…) los pone
//        el juego: no son datos, son cosas que el articulo no nombra.
//   R2 — p. 64: "Los dos primeros niveles de atencion publica pueden atender el
//        90% de los problemas de salud; pero el bajo presupuesto, la escasez e
//        inestabilidad limitan su capacidad de atencion".
//        ⚠ LO QUE HACE CADA PUERTA Y QUE CASO LE TOCA LO PONE EL JUEGO, NO EL
//          LIBRO. Se le dijo a la autora antes de construir y eligio la ronda
//          igual. Por eso cada puerta lleva escrito lo que atiende y cada
//          paciente lo que necesita: la ronda se resuelve LEYENDO la pantalla,
//          sin saberse nada de antes (regla 18).
//   R3 — p. 64: las necesidades principales (malnutricion, obesidad y
//        sobrepeso; muerte materna; enfermedades transmitidas por seres vivos;
//        embarazo en adolescentes; mortalidad infantil) y lo que se les ha
//        sumado (falta de especialistas, de medicinas e insumos, equipos sin
//        mantenimiento, falta de camas, crisis electricas, falta de
//        transparencia). Las descripciones son el MISMO dato en palabras del
//        chico, no un dato nuevo.
//
// ⚠ FUERA A PROPOSITO: las fotos del libro (personas reales), el QR, el
//   ejercicio 4 del cuaderno (respuesta abierta) y el ejercicio 1 (V/F puro).
//   El ejercicio 3 del cuaderno —unir lo real y dejar fuera lo falso— tampoco
//   entra: dar la vuelta a una frase ya es la R3 del Tema 2 de ESTE libro.

const J9_L9T3_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};
const J9_L9T3_BANDA = {
  width: 452, boxSizing: "border-box", padding: "4px 12px", borderRadius: 999,
  border: "1.5px solid rgba(247,216,122,0.65)", background: "rgba(215,154,43,0.22)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
  color: "#f7d87a", textAlign: "center", lineHeight: 1.2,
};
const J9_L9T3_VERDE = "#7df0b4", J9_L9T3_ROJO = "#ff9a9a", J9_L9T3_AMBAR = "#f7d87a",
  J9_L9T3_CELESTE = "#4fd8ff";

// ═════════════════════════════════════════════════════════════════════════════
// R1 — EL HILO DEL ARTICULO 32 · se TRAZA un hilo desde la salud
// ═════════════════════════════════════════════════════════════════════════════
// Los siete del art. 32, con sus palabras.
const J9_L9T3_ATADOS = [
  { id: "agua", nombre: "Agua", e: "💧" },
  { id: "alimentacion", nombre: "Alimentación", e: "🍎" },
  { id: "educacion", nombre: "Educación", e: "🏫" },
  { id: "cultura", nombre: "Cultura física", e: "🏃" },
  { id: "trabajo", nombre: "Trabajo", e: "💼" },
  { id: "seguridad", nombre: "Seguridad social", e: "🛡️" },
  { id: "ambientes", nombre: "Ambientes sanos", e: "🌳" },
];
// ⚠ Estos NO son "lo contrario de la salud": son cosas que el articulo 32
//   simplemente no nombra. Por eso al revelar no se dicen malas, se dice que el
//   articulo no las nombra.
const J9_L9T3_SUELTOS = [
  { id: "cine", nombre: "El cine", e: "🎬" },
  { id: "viajes", nombre: "Los viajes", e: "✈️" },
  { id: "moda", nombre: "La moda", e: "👗" },
  { id: "videojuegos", nombre: "Los videojuegos", e: "🎮" },
  { id: "autos", nombre: "Los autos de lujo", e: "🚗" },
  { id: "conciertos", nombre: "Los conciertos", e: "🎸" },
];

const J9_L9T3_R1_KEY_A = "j9-l9t3-r1a", J9_L9T3_R1_KEY_S = "j9-l9t3-r1s";
// ⚠ TANTOS HILOS COMO HACEN FALTA Y NI UNO MAS, como los dos huecos del Tema 1:
//   "solo me debe dejar elegir la cantidad necesaria" (2026-12-14).
const J9_L9T3_HILOS = 4;
// ⚠ La FILA subio de 82 a 90 al quitar la banda: lo que solto la banda se lo
//   quedan las tarjetas, para que la ronda siga midiendo lo mismo que las otras.
const J9_L9T3_R1_W = 452, J9_L9T3_R1_COL = 150, J9_L9T3_R1_FILA = 90, J9_L9T3_R1_GAP = 10;

function j9L9T3R1Build() {
  // 7 atados → 4: cap 2 (deja 5 candidatos; nunca exactamente los 4 que se
  // reparten, que volveria el grupo fijo).
  const ia = j9PickIdx(J9_L9T3_ATADOS, 4, J9_L9T3_R1_KEY_A);
  j9Commit(J9_L9T3_R1_KEY_A, ia, 2);
  // 6 sueltos → 3: cap 2 (deja 4 candidatos).
  const is = j9PickIdx(J9_L9T3_SUELTOS, 3, J9_L9T3_R1_KEY_S);
  j9Commit(J9_L9T3_R1_KEY_S, is, 2);
  const atados = ia.map((i) => Object.assign({}, J9_L9T3_ATADOS[i], { ata: true }));
  const sueltos = is.map((i) => Object.assign({}, J9_L9T3_SUELTOS[i], { ata: false }));
  // Cuatro a la izquierda y tres a la derecha, barajados: el lado no delata.
  const todas = j9Shuffle(atados.concat(sueltos));
  return { izq: todas.slice(0, 4), der: todas.slice(4) };
}

function L9T3R1Hilo({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R1Build);
  const [hilos, setHilos] = useStateG([]);        // [idTarjeta] en el orden en que se ataron
  const [verificado, setVerificado] = useStateG(false);
  const [punta, setPunta] = useStateG(null);      // punta del hilo en vuelo
  const [sobre, setSobre] = useStateG(null);      // tarjeta bajo el dedo
  const tirando = useRefG(false);
  const cajaRef = useRefG(null);
  const tarRef = useRefG({});

  const todas = datos.izq.concat(datos.der);
  const ficha = (id) => todas.filter((t) => t.id === id)[0];
  const lleno = hilos.length >= J9_L9T3_HILOS;

  const alto = 4 * J9_L9T3_R1_FILA + 3 * J9_L9T3_R1_GAP;
  const cx = J9_L9T3_R1_W / 2, cy = alto / 2;
  // El punto por donde entra el hilo en cada tarjeta.
  function anclaDe(id) {
    const i = datos.izq.findIndex((t) => t.id === id);
    if (i >= 0) return { x: J9_L9T3_R1_COL, y: i * (J9_L9T3_R1_FILA + J9_L9T3_R1_GAP) + J9_L9T3_R1_FILA / 2 };
    const j = datos.der.findIndex((t) => t.id === id);
    const hDer = 3 * J9_L9T3_R1_FILA + 2 * J9_L9T3_R1_GAP;
    return { x: J9_L9T3_R1_W - J9_L9T3_R1_COL, y: (alto - hDer) / 2 + j * (J9_L9T3_R1_FILA + J9_L9T3_R1_GAP) + J9_L9T3_R1_FILA / 2 };
  }

  useEffectG(() => { listo(verificado || lleno ? null : "aún te faltan hilos"); }, [hilos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && hilos.length > 0, fn: () => setHilos([]) });
  }, [hilos, verificado]);

  function atar(id) {
    if (verificado) return;
    setHilos((l) => {
      const i = l.indexOf(id);
      if (i >= 0) { const c = l.slice(); c.splice(i, 1); return c; }   // cortarlo
      if (l.length >= J9_L9T3_HILOS) return l;                        // ya no caben
      return l.concat([id]);
    });
  }

  function aLocal(e) {
    const r = cajaRef.current && cajaRef.current.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = r.width / J9_L9T3_R1_W;
    return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k };
  }
  function bajar(e) {
    if (verificado || lleno) return;
    e.preventDefault();
    tirando.current = true;
    const p = aLocal(e); if (p) setPunta(p);
  }
  useEffectG(() => {
    function cual(e) {
      const ids = Object.keys(tarRef.current);
      for (let i = 0; i < ids.length; i++) {
        const h = tarRef.current[ids[i]];
        if (!h) continue;
        const r = h.getBoundingClientRect();
        if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return ids[i];
      }
      return null;
    }
    function mover(e) {
      if (!tirando.current) return;
      const p = aLocal(e); if (p) setPunta(p);
      setSobre(cual(e));
    }
    function soltar(e) {
      if (!tirando.current) return;
      tirando.current = false; setPunta(null); setSobre(null);
      const id = cual(e);
      if (id) atar(id);
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [hilos, verificado, lleno]);

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = hilos.filter((id) => ficha(id).ata).length;
    setTimeout(() => {
      onSolve(aciertos === J9_L9T3_HILOS, {
        emoji: "🏥", a: "¿Con qué otros derechos va unida la salud?",
        userAnswer: hilos.map((id) => ficha(id).nombre).join(" · ") || "ningún hilo",
        correctAnswer: todas.filter((t) => t.ata).map((t) => t.nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  function Tarjeta(t) {
    const atada = hilos.indexOf(t.id) >= 0;
    const bien = verificado && atada && t.ata;
    const mal = verificado && atada && !t.ata;
    const falto = verificado && !atada && t.ata;
    const apagada = verificado || (lleno && !atada);
    const borde = bien ? J9_L9T3_VERDE : mal ? J9_L9T3_ROJO : falto ? J9_L9T3_AMBAR
      : sobre === t.id ? J9_L9T3_CELESTE : atada ? J9_L9T3_AMBAR : "rgba(255,255,255,0.22)";
    const fondo = bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)"
      : sobre === t.id ? "rgba(79,216,255,0.18)" : atada ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)";
    return (
      <div ref={(el) => { tarRef.current[t.id] = el; }} data-qa="tarjeta" data-tarjeta={t.id}
        data-ata={t.ata ? "1" : "0"} data-atada={atada ? "1" : "0"}
        onClick={() => { if (!apagada || atada) atar(t.id); }}
        style={{
          width: J9_L9T3_R1_COL, height: J9_L9T3_R1_FILA, boxSizing: "border-box", borderRadius: 11,
          border: "2px solid " + borde, background: fondo, padding: "3px 6px",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
          textAlign: "center", cursor: apagada && !atada ? "default" : "pointer",
          opacity: apagada && !atada && !falto ? 0.4 : 1,
        }}>
        <span style={{ fontSize: 20, lineHeight: 1 }}>{t.e}</span>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 12.5, color: "#fff", lineHeight: 1.1 }}>{t.nombre}</span>
        {bien ? (
          <span data-qa="bien" style={{ fontSize: 10, fontWeight: 900, color: J9_L9T3_VERDE, lineHeight: 1.05 }}>✓</span>
        ) : mal ? (
          <span data-qa="revelado" style={{ fontSize: 8.5, fontWeight: 800, color: J9_L9T3_ROJO, lineHeight: 1.05 }}>✗ el artículo no lo nombra</span>
        ) : falto ? (
          <span data-qa="revelado" style={{ fontSize: 8.5, fontWeight: 800, color: J9_L9T3_AMBAR, lineHeight: 1.05 }}>aquí faltaba un hilo</span>
        ) : null}
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none" }}>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿Con qué otros derechos va unida la salud?</div>
      {/* ⚠ AQUI NO VA BANDA. La llevaba y decia "Tira 4 hilos desde la salud":
          eso es COMO se juega, y el COMO es del bocadillo (2026-12-15, la
          autora: "el enunciado dice que hacer y el bocadillo como, es
          suficiente"). Cuantos hilos quedan lo dice el propio carrete
          ("1 de 4 hilos") y cual iba lo dice cada tarjeta al revelar, asi que
          la banda no decia nada que no estuviera ya en el tablero. */}
      <div ref={cajaRef} data-qa="telar" style={{ position: "relative", width: J9_L9T3_R1_W, height: alto }}>
        <svg width={J9_L9T3_R1_W} height={alto} style={{ position: "absolute", left: 0, top: 0, pointerEvents: "none" }}>
          {hilos.map((id) => {
            const a = anclaDe(id);
            const t = ficha(id);
            const color = verificado ? (t.ata ? J9_L9T3_VERDE : J9_L9T3_ROJO) : J9_L9T3_AMBAR;
            return (
              <g key={id}>
                <line x1={cx} y1={cy} x2={a.x} y2={a.y} stroke="rgba(0,0,0,0.55)" strokeWidth="9" strokeLinecap="round" />
                <line data-qa="hilo" data-hilo={id} x1={cx} y1={cy} x2={a.x} y2={a.y} stroke={color} strokeWidth="5" strokeLinecap="round" />
                <circle cx={a.x} cy={a.y} r="5" fill={color} stroke="rgba(0,0,0,0.5)" strokeWidth="2" />
              </g>
            );
          })}
          {punta ? (
            <line data-qa="hilo-en-vuelo" x1={cx} y1={cy} x2={punta.x} y2={punta.y}
              stroke={J9_L9T3_CELESTE} strokeWidth="4.5" strokeLinecap="round" strokeDasharray="7 5" />
          ) : null}
        </svg>

        {/* El carrete: de aqui salen los hilos. */}
        <div data-qa="salud" onPointerDown={bajar}
          style={{
            position: "absolute", left: cx - 62, top: cy - 40, width: 124, height: 80,
            boxSizing: "border-box", borderRadius: 14, border: "2.5px solid " + (lleno && !verificado ? "rgba(255,255,255,0.3)" : J9_L9T3_CELESTE),
            background: "rgba(5,25,45,0.85)", display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center", gap: 2, touchAction: "none",
            cursor: verificado || lleno ? "default" : "grab",
          }}>
          <span style={{ fontSize: 24, lineHeight: 1 }}>🏥</span>
          <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fff" }}>SALUD</span>
          <span data-qa="contador" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_AMBAR }}>
            {hilos.length + " de " + J9_L9T3_HILOS + " hilos"}
          </span>
        </div>

        <div style={{ position: "absolute", left: 0, top: 0, display: "flex", flexDirection: "column", gap: J9_L9T3_R1_GAP }}>
          {datos.izq.map((t) => <Tarjeta key={t.id} {...t} />)}
        </div>
        <div style={{ position: "absolute", right: 0, top: (alto - (3 * J9_L9T3_R1_FILA + 2 * J9_L9T3_R1_GAP)) / 2, display: "flex", flexDirection: "column", gap: J9_L9T3_R1_GAP }}>
          {datos.der.map((t) => <Tarjeta key={t.id} {...t} />)}
        </div>
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL PASILLO DEL HOSPITAL · se PARA al paciente en su puerta
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ LAS TRES PUERTAS Y SUS CASOS LOS PONE EL JUEGO. El libro solo dice que los
//   dos primeros niveles resolverian el 90% de los problemas. Por eso cada
//   puerta lleva escrito lo que atiende: se resuelve leyendo, no sabiendo.
const J9_L9T3_PUERTAS = [
  { id: "centro", nombre: "CENTRO DE SALUD", e: "🏠", que: "vacunas, controles y recetas" },
  { id: "basico", nombre: "HOSPITAL BÁSICO", e: "🏨", que: "operaciones sencillas y camas" },
  { id: "especial", nombre: "ESPECIALIDAD", e: "🏥", que: "máquinas y médicos expertos" },
];
const J9_L9T3_CASOS = {
  centro: [
    { id: "vacuna", e: "💉", texto: "Viene a ponerse una vacuna" },
    { id: "control", e: "🤰", texto: "Está embarazada y viene a su control" },
    { id: "receta", e: "🤧", texto: "Tiene tos y necesita una receta" },
  ],
  basico: [
    { id: "brazo", e: "🦴", texto: "Se rompió el brazo: operación y cama" },
    { id: "apendice", e: "🩹", texto: "Le duele mucho la barriga y hay que operarlo" },
    { id: "parto", e: "👶", texto: "Va a dar a luz y necesita una cama" },
  ],
  especial: [
    { id: "dialisis", e: "🫘", texto: "Sus riñones fallan: necesita la máquina de diálisis" },
    { id: "cancer", e: "🎗️", texto: "Tiene cáncer y necesita un médico experto" },
    { id: "corazon", e: "🫀", texto: "Hay que operarle el corazón con un equipo especial" },
  ],
};
const J9_L9T3_R2_KEY = "j9-l9t3-r2";
// ⚠ Si falta el .jpg, la ficha cae a su EMOJI y no se rompe nada (igual que
//   las fotos del Libro 8 y del Tema 2). El e2e avisa de las 404 aparte.
function J9L9T3Pac({ caso, lado, ancho }) {
  const [hay, setHay] = useStateG(true);
  return (
    <div style={{
      width: ancho || lado, height: lado, flex: "0 0 auto", borderRadius: 10, overflow: "hidden",
      background: "rgba(255,255,255,0.07)", border: "1.2px solid rgba(255,255,255,0.18)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hay ? (
        <img src={"assets/pac-" + caso.id + ".jpg"} alt="" draggable={false} onError={() => setHay(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (<span style={{ fontSize: Math.round(lado * 0.55) }}>{caso.e}</span>)}
    </div>
  );
}
const J9_L9T3_PISTA_W = 452, J9_L9T3_PISTA_H = 80;
// ⚠ La puerta bajo de 285 a 215 el 2026-12-15: con la foto dentro de la ficha
//   el cajon ya no necesita tanto alto, y la autora lo vio "muy largo".
// ⚠ 2026-12-15: la autora vio el pasillo "muy largo" y las fotos "no se nota
//   nada". El pasillo paso de 56 a 80 para que el que camina se vea GRANDE, y
//   la puerta cedio lo mismo: la ronda sigue midiendo lo que las otras dos.
const J9_L9T3_PUERTA_H = 306;
// ⚠ EL PACIENTE ANDA DESPACIO Y SIN PARARSE (2026-12-15). Primero iba de
//   corrido en 7 s y la foto no daba tiempo a mirarla; luego se probo a tramos,
//   parandose dos segundos, y la autora lo corto: "no me gusta que se detenga
//   tanto tiempo, mejor haz que pase mas despacio y no se detenga". Son 15 s de
//   punta a punta: se ve la foto entera y nunca se queda quieto.
const J9_L9T3_VUELTA = 15000;
const J9_L9T3_FOTO = 64;
// ⚠ AIRE POR LOS CUATRO LADOS. La foto iba pegada al borde y TAPABA la esquina
//   redondeada del pasillo: parecia que el cuadro solo tenia dos esquinas
//   redondas y que la imagen era mas grande que su caja (2026-12-15). Con 8 px
//   de aire se ve el marco entero por detras.
const J9_L9T3_AIRE = 8;
// Lo que ocupa el que camina: su foto mas el rotulo de su caso.
const J9_L9T3_ANDARIN = 250;
const J9_L9T3_PASEO = J9_L9T3_PISTA_W - J9_L9T3_ANDARIN - J9_L9T3_AIRE * 2;

function j9L9T3R2Build() {
  // Uno de cada puerta: banco 3 → 1, cap 1 (deja 2 candidatos).
  const casos = J9_L9T3_PUERTAS.map((p) => {
    const pool = J9_L9T3_CASOS[p.id];
    const i = j9PickIdx(pool, 1, J9_L9T3_R2_KEY + "-" + p.id);
    j9Commit(J9_L9T3_R2_KEY + "-" + p.id, i, 1);
    return Object.assign({}, pool[i[0]], { puerta: p.id });
  });
  return { casos: j9Shuffle(casos) };
}

function L9T3R2Pasillo({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R2Build);
  const [puestos, setPuestos] = useStateG({});    // casoId -> puertaId
  const [verificado, setVerificado] = useStateG(false);
  const andarinRef = useRefG(null);
  const pistaRef = useRefG(null);
  const xRef = useRefG(0);
  const rafRef = useRefG(0);

  const pendientes = datos.casos.filter((c) => !puestos[c.id]);
  const andando = pendientes[0] || null;

  useEffectG(() => { listo(verificado || !andando ? null : "aún hay pacientes en el pasillo"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puestos).length > 0, fn: () => setPuestos({}) });
  }, [puestos, verificado]);

  // ⚠ El paciente camina FUERA de React: se mueve el nodo a mano en cada cuadro.
  //   Si cada cuadro fuese un setState, la ronda entera se repintaria 60 veces
  //   por segundo y el paseo iria a tirones (la leccion del arrastre del L8T5).
  useEffectG(() => {
    if (!andando || verificado) { if (rafRef.current) cancelAnimationFrame(rafRef.current); return; }
    let t0 = 0;
    xRef.current = 0;
    function paso(t) {
      if (!t0) t0 = t;
      const avance = ((t - t0) % J9_L9T3_VUELTA) / J9_L9T3_VUELTA;
      xRef.current = J9_L9T3_AIRE + avance * J9_L9T3_PASEO;
      const el = andarinRef.current;
      // ⚠ NI UN Math.round AQUI. El paseo avanza ~12 px logicos por segundo:
      //   redondeando a entero el nodo se queda quieto 80 ms y da un saltito
      //   de 1 px, una y otra vez. Se veia como un tirar-y-parar minimo y la
      //   autora lo canto el 2026-12-15 ("se van deteniendo"). Con decimales
      //   el navegador interpola solo. translate3d ademas le da capa propia,
      //   para que el paseo no dependa de repintar la ronda entera.
      if (el) el.style.transform = "translate3d(" + xRef.current.toFixed(2) + "px,0,0)";
      rafRef.current = requestAnimationFrame(paso);
    }
    rafRef.current = requestAnimationFrame(paso);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [andando && andando.id, verificado]);

  // ⚠ SE COLOCA TOCANDO EL SITIO DE ARRIBA, y solo ahi: el pasillo es por donde
  //   pasa, no donde se elige (la autora, 2026-12-15). Manda DONDE SE TOCA, no
  //   por donde va el paciente — eso ya lo corto ella antes: "si hago clic en
  //   hospital basico, ¿por que se queda en centro de salud?".
  function meter(puertaId) {
    if (verificado || !andando || !puertaId) return;
    setPuestos((p) => Object.assign({}, p, { [andando.id]: puertaId }));
  }
  function soltar(casoId) {
    if (verificado) return;
    setPuestos((p) => { const q = Object.assign({}, p); delete q[casoId]; return q; });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.casos.filter((c) => puestos[c.id] === c.puerta).length;
    setTimeout(() => {
      onSolve(aciertos === datos.casos.length, {
        emoji: "🏨", a: "¿Quién puede atender a cada paciente?",
        userAnswer: datos.casos.map((c) => c.texto + " → " + (puestos[c.id] ? J9_L9T3_PUERTAS.filter((p) => p.id === puestos[c.id])[0].nombre : "nadie")).join(" · "),
        correctAnswer: datos.casos.map((c) => c.texto + " → " + J9_L9T3_PUERTAS.filter((p) => p.id === c.puerta)[0].nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  // ⚠ La manito solo sale mientras no se ha colocado a NADIE.
  const sinEstrenar = Object.keys(puestos).length === 0;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7, userSelect: "none" }}>
      <style>{"@keyframes j9l9t3Toque{0%{transform:translateY(0) scale(1);opacity:.8}50%{transform:translateY(-6px) scale(1.14);opacity:1}100%{transform:translateY(0) scale(1);opacity:.8}}"}</style>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿Quién puede atender a cada paciente?</div>
      {/* ⚠ AQUI NO VA BANDA. El caso del paciente viaja CON el, en el pasillo:
          la autora quito la banda el 2026-12-15 y el dato no se puede perder,
          que es lo unico que dice a que puerta va (regla 18). */}

      {/* Las tres puertas, con lo que atiende cada una escrito dentro. */}
      <div data-qa="puertas" style={{ width: 452, display: "flex", gap: 7 }}>
        {J9_L9T3_PUERTAS.map((p) => {
          const dentro = datos.casos.filter((c) => puestos[c.id] === p.id);
          return (
            <div key={p.id} data-qa="puerta" data-puerta={p.id} onClick={() => meter(p.id)} style={{
              cursor: !verificado && andando ? "pointer" : "default",
              // ⚠ Al verificar desaparece el pasillo (ya no tiene nada que decir) y
              //   las puertas CRECEN lo que suelta: la ronda mide lo mismo antes y
              //   despues. Sin esto encogia 63 px (la leccion del Libro 8 · Tema 5).
              flex: 1, minHeight: (verificado || !andando) ? J9_L9T3_PUERTA_H + J9_L9T3_PISTA_H + 7 : J9_L9T3_PUERTA_H, boxSizing: "border-box", borderRadius: 12, padding: "7px 5px",
              border: "1.5px solid rgba(255,255,255,0.22)", background: "rgba(0,0,0,0.38)",
              display: "flex", flexDirection: "column", alignItems: "center", gap: 4, textAlign: "center",
              position: "relative", overflow: "hidden",
            }}>
              {/* ⚠ AQUI NO SE DIBUJA NINGUN HUECO DE PUERTA. Llevaba un arco y
                  una linea de suelo, y la autora los quito el 2026-12-15: era un
                  rectangulo con las esquinas de arriba redondas y las de abajo
                  rectas, y encima las fichas con foto se le salian por dentro.
                  Lo que llena la puerta son los pacientes. */}
              <span style={{ fontSize: 20, lineHeight: 1, position: "relative" }}>{p.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#fff", lineHeight: 1.1, position: "relative" }}>{p.nombre}</span>
              <span data-qa="que" style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.72)", lineHeight: 1.15, position: "relative" }}>{p.que}</span>
              {/* ⚠ Los pacientes van EN MEDIO de la puerta, no pegados arriba: con
                  todo el peso en la cabecera, la puerta se lee como un cajon vacio. */}
              <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 5, width: "100%", justifyContent: "center", position: "relative" }}>
                {/* LA MANITO: sale en los TRES a la vez —en uno solo se leeria
                    "metelo aqui", que ademas seria falso— y se va con el primer
                    paciente colocado, que ya enseño el gesto. */}
                {sinEstrenar && !verificado ? (
                  <span data-qa="manito" style={{ fontSize: 30, lineHeight: 1, animation: "j9l9t3Toque 1.25s ease-in-out infinite", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.6))" }}>👆</span>
                ) : null}
                {dentro.map((c) => {
                  const bien = verificado && c.puerta === p.id;
                  const mal = verificado && c.puerta !== p.id;
                  return (
                    <div key={c.id} data-qa="paciente-puesto" data-caso={c.id}
                      onClick={() => soltar(c.id)}
                      style={{
                        width: "100%", boxSizing: "border-box", borderRadius: 9, position: "relative",
                        padding: verificado ? "7px 5px" : "5px 4px",
                        border: "2px solid " + (bien ? J9_L9T3_VERDE : mal ? J9_L9T3_ROJO : J9_L9T3_AMBAR),
                        background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)" : "rgba(215,154,43,0.22)",
                        color: "#fff", fontSize: verificado ? 10.5 : 9.5, fontWeight: 800, lineHeight: 1.15,
                        cursor: verificado ? "default" : "pointer",
                      }}>
                      {!verificado ? (
                        <span data-qa="quitar" title="Sacarlo de aquí" style={{
                          position: "absolute", top: 3, right: 3, width: 16, height: 16,
                          borderRadius: "50%", background: "rgba(0,0,0,0.55)",
                          border: "1.5px solid " + J9_L9T3_AMBAR, color: J9_L9T3_AMBAR,
                          fontSize: 9, fontWeight: 900, lineHeight: "13px", textAlign: "center",
                        }}>✕</span>
                      ) : null}
                      {/* ⚠ LA FOTO ARRIBA Y EL TEXTO DEBAJO, no uno al lado del
                          otro: al lado del texto la foto se quedaba en 36 px y
                          "no se notaba nada". Lo alta que sale depende de
                          CUANTOS pacientes haya en esa puerta, para que tres
                          quepan sin que la puerta crezca. */}
                      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 3 }}>
                        <J9L9T3Pac caso={c} ancho="100%" lado={dentro.length >= 3 ? 44 : dentro.length === 2 ? 70 : 104} />
                        <span>{c.texto}</span>
                      </div>
                      {bien ? (
                        <div data-qa="bien" style={{ fontSize: 11, fontWeight: 900, color: J9_L9T3_VERDE, marginTop: 2 }}>✓</div>
                      ) : mal ? (
                        <div data-qa="revelado" style={{ fontSize: 8.5, color: J9_L9T3_ROJO, marginTop: 2 }}>
                          {"✗ iba a " + J9_L9T3_PUERTAS.filter((q) => q.id === c.puerta)[0].nombre}
                        </div>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* EL PASILLO, EN TRES CAJAS. Lo pidio la autora el 2026-12-15 ("parte el
          pasillo en tres"): de una pieza, los cortes no caian bajo los huecos de
          arriba y no se veia que tramo era de que sitio. Ahora cada caja lleva el
          MISMO ancho y el MISMO hueco que su sitio, asi la correspondencia se ve
          de un golpe, sin una palabra ni un icono nuevos.
          ⚠ LAS CAJAS SON SOLO LO QUE SE VE. El toque lo recoge el envoltorio, que
          cubre los 452 px enteros (huecos incluidos): tocar justo en la juntura no
          puede caer en tierra de nadie (la leccion del mural del L8T1).
          ⚠ Y NADA EN MEDIO DE UN TRAMO: alli camina el paciente, y lo que se puso
          una vez (el emoji del sitio) se encimaba con su rotulo al cruzar.
          ⚠ CUANDO YA NO CAMINA NADIE EL PASILLO SE VA y las puertas crecen lo que
          suelta, para que la ronda mida lo mismo con uno dentro, con tres y al
          revelar. */}
      {!verificado && andando ? (
        <div ref={pistaRef} data-qa="pista"
          style={{
            width: J9_L9T3_PISTA_W, height: J9_L9T3_PISTA_H, boxSizing: "border-box",
            position: "relative", touchAction: "none",
          }}>
          <div style={{
            position: "absolute", left: 0, top: 0, width: "100%", height: "100%",
            boxSizing: "border-box", borderRadius: 11,
            border: "1.5px dashed rgba(255,255,255,0.28)", background: "rgba(0,0,0,0.3)",
            pointerEvents: "none",
          }}>
            <div style={{ position: "absolute", left: 8, right: 8, bottom: 7, height: 2, background: "rgba(255,255,255,0.12)" }} />
          </div>
          {/* El que camina va ENCIMA de las tres cajas y cruza los huecos de
              corrido: el pasillo se ve partido, pero se anda entero. */}
          {/* El que camina va encima del pasillo y lo cruza de corrido. */}
          <div key="andarin" ref={andarinRef} data-qa="andarin" data-caso={andando.id}
            style={{ position: "absolute", left: 0, top: J9_L9T3_AIRE, width: J9_L9T3_ANDARIN, willChange: "transform", backfaceVisibility: "hidden", pointerEvents: "none" }}>
            {/* ⚠ SOLO LA FOTO. Llevaba un monigote al lado y la autora lo quito
                el 2026-12-15: le robaba sitio a la imagen, que es lo que hay
                que mirar. */}
            <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
              <J9L9T3Pac caso={andando} lado={J9_L9T3_FOTO} />
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, color: "#ffe9ae", lineHeight: 1.2, textAlign: "left" }}>{andando.texto}</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA LUPA DEL INSPECTOR · se RECORRE el hospital y se ENCUENTRA
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ ANTES ERA UNA RUEDA y la autora la corto el 2026-12-15: "me da vibras de
//   que esta ronda esta muy aburrida". Tenia razon de fondo y no era el adorno:
//   girar una ruleta para dejar la aguja en la respuesta es ELEGIR UNA DE SEIS,
//   el quiz disfrazado que tiene prohibido. Eligio la lupa sobre dos bocetos.
// ⚠ Se le avisó de que el visor se parece a la camara del Libro 8 ANTES de que
//   eligiera: entre libros distintos ella misma autorizo repetir mano.
const J9_L9T3_NECESIDADES = [
  { id: "materna", nombre: "Muerte materna", e: "🤱", pista: "Mujeres que mueren al dar a luz" },
  { id: "infantil", nombre: "Mortalidad infantil", e: "👶", pista: "Niños muy pequeños que mueren" },
  { id: "adolescente", nombre: "Embarazo en adolescentes", e: "🧒", pista: "Chicas que quedan embarazadas muy jóvenes" },
  { id: "malnutricion", nombre: "Malnutrición y obesidad", e: "🍽️", pista: "Comer mal: de menos o de más" },
  { id: "vectoriales", nombre: "Enfermedades que pegan los bichos", e: "🦟", pista: "Las transmiten seres vivos, como el mosquito" },
  { id: "especialistas", nombre: "Faltan especialistas", e: "🩺", pista: "No hay médicos de esa sola cosa" },
  { id: "medicinas", nombre: "Faltan medicinas e insumos", e: "💊", pista: "La farmacia del hospital está vacía" },
  { id: "camas", nombre: "Faltan camas", e: "🛏️", pista: "No hay dónde acostar al enfermo" },
  { id: "equipos", nombre: "Equipos sin mantenimiento", e: "🔧", pista: "Las máquinas están dañadas y nadie las arregla" },
  { id: "luz", nombre: "Crisis eléctricas", e: "🔌", pista: "Se va la luz en mitad de la atención" },
];

// Los seis sitios del hospital. ⚠ Lo que se LEE en cada sitio es la ESCENA, no
// el nombre de la falla: si el cuadro dijera "faltan medicinas", la ronda seria
// cazar la palabra repetida (la leccion del acta del Libro 4).
// ⚠ EL LABORATORIO ESTA BIEN, a proposito: si los seis sitios estuvieran rotos,
//   mirar no serviria de nada y volveria a ser elegir.
const J9_L9T3_SITIOS = [
  { id: "farmacia", nombre: "FARMACIA", e: "🗄️", visto: "Los estantes están sin cajas", falla: "medicinas" },
  { id: "internacion", nombre: "INTERNACIÓN", e: "🛏️", visto: "Gente esperando de pie y ninguna camilla libre", falla: "camas" },
  { id: "maquinas", nombre: "CUARTO DE MÁQUINAS", e: "🧰", visto: "Un aparato apagado, con polvo y un cable suelto", falla: "equipos" },
  { id: "tablero", nombre: "TABLERO DE LUZ", e: "💡", visto: "Las luces parpadean y el tablero está en rojo", falla: "luz" },
  { id: "consultas", nombre: "CONSULTAS", e: "🚪", visto: "La puerta del doctor del corazón lleva días cerrada", falla: "especialistas" },
  { id: "maternidad", nombre: "MATERNIDAD", e: "🤰", visto: "Llegan a dar a luz y no hay quien atienda el parto", falla: "materna" },
  { id: "patio", nombre: "PATIO", e: "🪣", visto: "Bidones con agua parada y una nube de mosquitos", falla: "vectoriales" },
  { id: "cocina", nombre: "COCINA", e: "🍲", visto: "Las bandejas salen siempre igual y sin verdura", falla: "malnutricion" },
  { id: "laboratorio", nombre: "LABORATORIO", e: "🧪", visto: "Aquí todo marcha: las muestras salen a tiempo", falla: null },
  { id: "vacunatorio", nombre: "VACUNATORIO", e: "💉", visto: "Aquí todo marcha: las vacunas, al día", falla: null },
];
// Seis cuadros caben en el mural (3 × 2) y el banco tiene nueve: por eso cada
// partida se lleva SEIS, y uno de ellos es siempre un sitio que esta bien.
const J9_L9T3_ZONAS = 6;

const J9_L9T3_R3_KEY = "j9-l9t3-r3";
const J9_L9T3_PREGUNTAS = 3;
const J9_L9T3_MURAL_W = 452, J9_L9T3_ZONA_H = 138, J9_L9T3_ZONA_GAP = 6;
const J9_L9T3_LUPA = 52;
// ⚠ EL DESCANSO DE LA LUPA ES EL CRUCE DE LOS PASILLOS entre cuadros: alli solo
//   pisa las ESQUINAS de cuatro cuadros, que son acolchado vacio. Soltandola
//   donde cayo tapaba el rotulo del sitio recien elegido.
const J9_L9T3_COL_W = Math.floor((J9_L9T3_MURAL_W - J9_L9T3_ZONA_GAP * 2) / 3);
const J9_L9T3_LUPA_X = Math.round(J9_L9T3_COL_W + J9_L9T3_ZONA_GAP / 2 - J9_L9T3_LUPA / 2);
const J9_L9T3_LUPA_Y = Math.round(J9_L9T3_ZONA_H + J9_L9T3_ZONA_GAP / 2 - J9_L9T3_LUPA / 2);

function j9L9T3R3Build() {
  // De las siete averias, tres preguntan: cap 3 (deja 4 candidatas; nunca
  // exactamente las 3 que se reparten, que volveria el trio fijo).
  const rotos = J9_L9T3_SITIOS.filter((s) => s.falla);
  const sanos = J9_L9T3_SITIOS.filter((s) => !s.falla);
  const idx = j9PickIdx(rotos, J9_L9T3_PREGUNTAS, J9_L9T3_R3_KEY);
  j9Commit(J9_L9T3_R3_KEY, idx, 3);
  const pide = idx.map((i) => {
    const sitio = rotos[i];
    return Object.assign({}, J9_L9T3_NECESIDADES.filter((n) => n.id === sitio.falla)[0], { sitio: sitio.id });
  });
  // El mural: los tres que se preguntan, otras averias de relleno y SIEMPRE un
  // sitio que esta bien. ⚠ Sin el sano, mirar no serviria de nada: bastaria con
  // que todo lo demas estuviera roto para acertar sin leer.
  const resto = j9Shuffle(rotos.filter((r) => idx.map((i) => rotos[i].id).indexOf(r.id) < 0));
  const sano = j9Shuffle(sanos.slice())[0];
  const mural = idx.map((i) => rotos[i]).concat(resto.slice(0, J9_L9T3_ZONAS - 1 - J9_L9T3_PREGUNTAS)).concat([sano]);
  // ⚠ Los seis cuadros se BARAJAN: con el mural siempre igual, a la segunda
  //   partida no se mira la escena, se recuerda el sitio (leccion del L8T1).
  return { mural: j9Shuffle(mural), pide: pide };
}

function L9T3R3Lupa({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T3R3Build);
  const [dadas, setDadas] = useStateG([]);        // [idSitio] una por cartel, en orden
  const [encima, setEncima] = useStateG(null);    // el cuadro bajo la lupa, mientras arrastra
  const [verificado, setVerificado] = useStateG(false);
  const lupaRef = useRefG(null);
  const zonaRef = useRefG({});
  const muralRef = useRefG(null);
  const posRef = useRefG({ x: J9_L9T3_LUPA_X, y: J9_L9T3_LUPA_Y });
  const arrastre = useRefG(null);

  const turno = dadas.length;
  const hecho = turno >= J9_L9T3_PREGUNTAS;

  useEffectG(() => { listo(verificado || hecho ? null : "aún faltan sitios por mirar"); }, [dadas, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && dadas.length > 0, fn: () => setDadas([]) });
  }, [dadas, verificado]);

  // ⚠ Los px de la pantalla NO son los del lienzo: hay que dividir por la
  //   escala (la leccion del arrastre del Tema 2).
  function escala() {
    const r = muralRef.current && muralRef.current.getBoundingClientRect();
    return r && r.width ? r.width / J9_L9T3_MURAL_W : 1;
  }
  function zonaEn(cx, cy) {
    let dentro = null;
    Object.keys(zonaRef.current).forEach((id) => {
      const el = zonaRef.current[id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) dentro = id;
    });
    return dentro;
  }
  function pintar() {
    const el = lupaRef.current;
    if (el) el.style.transform = "translate(" + posRef.current.x + "px," + posRef.current.y + "px)";
  }
  function bajar(e) {
    if (verificado || hecho) return;
    e.preventDefault();
    const r = lupaRef.current.getBoundingClientRect();
    arrastre.current = { dx: e.clientX - r.left, dy: e.clientY - r.top };
  }
  useEffectG(() => {
    function mover(e) {
      if (!arrastre.current) return;
      const rm = muralRef.current.getBoundingClientRect(), k = escala();
      // ⚠ ATADA AL MURAL. Sin acotar se subia hasta los carteles, que no son
      //   sitios del hospital y no se pueden elegir (la autora, 2026-12-15).
      const tope = (v, max) => (v < 0 ? 0 : v > max ? max : v);
      posRef.current = {
        x: tope((e.clientX - arrastre.current.dx - rm.left) / k, J9_L9T3_MURAL_W - J9_L9T3_LUPA),
        y: tope((e.clientY - arrastre.current.dy - rm.top) / k, J9_L9T3_ZONA_H * 2 + J9_L9T3_ZONA_GAP - J9_L9T3_LUPA),
      };
      // Fuera de React mientras el dedo esta abajo: la lupa se pega a la mano.
      pintar();
      const q = zonaEn(e.clientX, e.clientY);
      // ⚠ Solo se repinta cuando CAMBIA el cuadro de debajo, no en cada cuadro.
      setEncima((v) => (v === q ? v : q));
    }
    function soltar(e) {
      if (!arrastre.current) return;
      arrastre.current = null;
      const q = zonaEn(e.clientX, e.clientY);
      setEncima(null);
      if (!q) return;
      // ⚠ Vuelve a su descanso: si se quedara donde cayo, taparia el rotulo del
      //   cuadro que se acaba de elegir.
      posRef.current = { x: J9_L9T3_LUPA_X, y: J9_L9T3_LUPA_Y };
      pintar();
      setDadas((l) => (l.length >= J9_L9T3_PREGUNTAS ? l : l.concat([q])));
    }
    window.addEventListener("pointermove", mover);
    window.addEventListener("pointerup", soltar);
    window.addEventListener("pointercancel", soltar);
    return () => {
      window.removeEventListener("pointermove", mover);
      window.removeEventListener("pointerup", soltar);
      window.removeEventListener("pointercancel", soltar);
    };
  }, [verificado, hecho, datos]);

  function borrarUltima() {
    if (verificado || !dadas.length) return;
    setDadas((l) => l.slice(0, -1));
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.pide.filter((n, i) => dadas[i] === n.sitio).length;
    const nom = (id) => (J9_L9T3_SITIOS.filter((s) => s.id === id)[0] || {}).nombre || "ningún sitio";
    setTimeout(() => {
      onSolve(aciertos === J9_L9T3_PREGUNTAS, {
        emoji: "🔍", a: "¿En qué sitio del hospital se nota cada problema?",
        userAnswer: datos.pide.map((n, i) => n.nombre + " → " + nom(dadas[i])).join(" · "),
        correctAnswer: datos.pide.map((n) => n.nombre + " → " + nom(n.sitio)).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const alto = J9_L9T3_ZONA_H * 2 + J9_L9T3_ZONA_GAP;
  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 6, userSelect: "none" }}>
      <div data-qa="enunciado" style={J9_L9T3_ENUN}>¿En qué sitio del hospital se nota cada problema?</div>

      {/* Los tres carteles: el de turno encendido, los contestados con su chip. */}
      <div data-qa="carteles" style={{ width: 452, display: "flex", gap: 6 }}>
        {datos.pide.map((n, i) => {
          const dada = dadas[i];
          const bien = verificado && dada === n.sitio;
          const mal = verificado && dada && dada !== n.sitio;
          const vacio = verificado && !dada;
          const activo = !verificado && i === turno;
          const nom = (id) => (J9_L9T3_SITIOS.filter((s) => s.id === id)[0] || {}).nombre || "";
          return (
            <div key={n.id} data-qa="cartel" data-pide={n.sitio} data-dada={dada || ""} style={{
              flex: 1, boxSizing: "border-box", borderRadius: 10, padding: "6px 7px", minHeight: 100,
              border: "2px solid " + (bien ? "#1f9d57" : mal ? "#c0392b" : vacio ? "#b8860b" : activo ? J9_L9T3_CELESTE : dada ? "#b8860b" : "rgba(0,0,0,0.18)"),
              // ⚠ PAPEL, NO CUADRO: el mural es oscuro y estos son claros con la
              //   letra oscura, para que no se lean como una opcion mas.
              background: bien ? "#cdf0da" : mal ? "#f7d2cd" : "#f3ecdc",
              boxShadow: activo ? "0 0 0 3px rgba(79,216,255,0.45)" : "0 2px 6px rgba(0,0,0,0.3)",
              opacity: !verificado && !activo && !dada ? 0.72 : 1,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2, textAlign: "center",
            }}>
              <span style={{ fontSize: 20, lineHeight: 1 }}>{n.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#17313f", lineHeight: 1.1 }}>{n.nombre}</span>
              {dada ? (
                <span data-qa="chip" onClick={() => { if (!verificado && i === dadas.length - 1) borrarUltima(); }}
                  style={{ fontSize: 10, fontWeight: 800, color: bien ? "#17794a" : mal ? "#a93226" : "#8a6414", cursor: !verificado && i === dadas.length - 1 ? "pointer" : "default" }}>
                  {(bien ? "✓ " : "") + nom(dada) + (!verificado && i === dadas.length - 1 ? " ✕" : "")}
                </span>
              ) : null}
              {mal || vacio ? (
                <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: mal ? "#a93226" : "#8a6414", lineHeight: 1.05 }}>
                  {(mal ? "✗ " : "") + "estaba en " + nom(n.sitio)}
                </span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* El mural del hospital: seis cuadros y la lupa encima. */}
      <div ref={muralRef} data-qa="mural" style={{ position: "relative", width: J9_L9T3_MURAL_W, height: alto, touchAction: "none" }}>
        <div style={{ display: "flex", flexWrap: "wrap", gap: J9_L9T3_ZONA_GAP, width: "100%", height: "100%" }}>
          {datos.mural.map((s) => {
            const elegido = dadas.indexOf(s.id) >= 0;
            // ⚠ UN CUADRO PUEDE SER LAS DOS COSAS: el sitio bueno de un cartel y
            //   el sitio equivocado de otro (el mismo PATIO). Manda ser bueno; el
            //   fallo lo cuenta el cartel, que es quien sabe de que pregunta
            //   habla. Con un indexOf por cuadro, el fallo salia pintado de verde.
            const pedida = verificado ? datos.pide.filter((n) => n.sitio === s.id)[0] : null;
            const esBuena = !!pedida;
            const falloAqui = verificado && !esBuena && elegido;
            const bienAqui = false;
            const bajoLupa = !verificado && encima === s.id;
            return (
              <div key={s.id} ref={(el) => { zonaRef.current[s.id] = el; }} data-qa="zona" data-sitio={s.id}
                style={{
                  width: J9_L9T3_COL_W, height: J9_L9T3_ZONA_H,
                  boxSizing: "border-box", borderRadius: 10, padding: "6px 6px", textAlign: "center",
                  border: "2px solid " + (bienAqui ? J9_L9T3_VERDE : falloAqui ? J9_L9T3_ROJO
                    : esBuena ? J9_L9T3_VERDE : bajoLupa ? J9_L9T3_CELESTE : elegido ? J9_L9T3_AMBAR : "rgba(255,255,255,0.22)"),
                  background: bienAqui ? "rgba(31,157,87,0.3)" : falloAqui ? "rgba(192,57,43,0.3)"
                    : esBuena ? "rgba(31,157,87,0.22)" : bajoLupa ? "rgba(79,216,255,0.16)" : elegido ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)",
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 3,
                }}>
                <span style={{ fontSize: 22, lineHeight: 1 }}>{s.e}</span>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#fff", lineHeight: 1.1 }}>{s.nombre}</span>
                <span style={{ fontSize: 10, fontWeight: 700, color: "rgba(255,255,255,0.84)", lineHeight: 1.18 }}>{s.visto}</span>
                {esBuena ? (
                  <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_VERDE, lineHeight: 1.1 }}>
                    {"✓ " + pedida.nombre}
                  </span>
                ) : falloAqui ? (
                  <span data-qa="revelado" style={{ fontSize: 9, fontWeight: 800, color: J9_L9T3_ROJO, lineHeight: 1.1 }}>aquí no era</span>
                ) : null}
              </div>
            );
          })}
        </div>
        {/* La lupa. ⚠ Va ENCIMA de los cuadros y no recibe el raton en su
            cristal, para que el cuadro de debajo se pueda medir al soltar. */}
        {!verificado && !hecho ? (
          <div ref={lupaRef} data-qa="lupa" onPointerDown={bajar}
            style={{
              position: "absolute", left: 0, top: 0, width: J9_L9T3_LUPA, height: J9_L9T3_LUPA,
              transform: "translate(" + posRef.current.x + "px," + posRef.current.y + "px)",
              borderRadius: "50%", border: "3px solid " + J9_L9T3_CELESTE,
              background: "rgba(79,216,255,0.12)", boxShadow: "0 3px 10px rgba(0,0,0,0.45)",
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 26,
              cursor: "grab", touchAction: "none", zIndex: 4,
            }}>🔍</div>
        ) : null}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 4 + 3 + 3 = 10 crudas: la partida perfecta da 10 ⭐ clavadas, sin escalar.
const L9T3_ROUNDS = [
  { C: L9T3R1Hilo, max: 4, verify: true, lento: true,
    bubble: ["Arrastra desde la", "salud hasta la", "tarjeta que", "corresponde."].join(String.fromCharCode(10)) },
  { C: L9T3R2Pasillo, max: 3, verify: true, lento: true,
    bubble: ["Toca el lugar", "donde lo pueden", "atender."].join(String.fromCharCode(10)) },
  { C: L9T3R3Lupa, max: 3, verify: true, lento: true,
    bubble: ["Arrastra la lupa y", "suéltala en el sitio", "que elijas."].join(String.fromCharCode(10)) },
];
