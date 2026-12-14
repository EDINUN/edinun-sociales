// ─────────────────────────────────────────────────────────────────────────────
// LIBRO 9 · TEMA 1 — "La participación del Estado en la economía y la sociedad"
// D.C.D. CS.4.2.15 · libro pp. 22-23 · cuaderno p. 14 · 13 años
//
// ⚠ EN EL LIBRO IMPRESO ESTE TEMA SE ROTULA "TEMA 6". NO SE TOCA. La autora lo
//   fijo el 2026-12-11: "este va a ser el primer tema del libro 9; en el texto
//   fisico se ve que es otro tema, eso debes ignorarlo". Va en el PRIMER boton
//   del Libro 9, su clave es `l9-t1` y el numero del libro no aparece en
//   ninguna parte de la pantalla. Si alguien abre el libro y "corrige" esto,
//   esta deshaciendo una decision suya, no un error.
//
// ⚠ No choca con el juego-11, que del Libro 9 tiene las revoluciones
//   independentistas y la Gran Colombia. Esto es otro tema entero.
//
// Las tres mecanicas las eligio la autora una a una sobre bocetos ASCII
// (2026-12-11): R1 "B · la fabrica del valor agregado", R3 "3-a · la balanza".
//   R1 PULSAR MAQUINAS que transforman un mismo producto (y verlo cambiar)
//   R2 REPARTIR una bolsa de fondos que no da para todo (+ / −)
//   R3 COLGAR de una balanza que se inclina de verdad
//
// ⚠ DE DONDE SALE CADA COSA
//   R1 — el GLOSARIO de la p. 23: "Valor agregado: es el valor economico que se
//        suma a cualquier producto que haya sido modificado, mejorado o al que
//        se le haya anadido algo durante su produccion", y el objetivo
//        "Promocionar la incorporacion del valor agregado" del art. 284 (p. 23).
//        Los cuatro productos son ejemplos corrientes, no datos del libro: por
//        eso la ronda NO afirma ni un precio ni una cifra de ninguno.
//   R2 — art. 286 (p. 23): Salud, Educacion y Justicia son los sectores
//        prioritarios de los egresos permanentes del Estado. Y p. 22: el modelo
//        economico pone las necesidades humanas por encima del mercado.
//        ⚠ Los 10 fondos son REGLA DE JUEGO, no presupuesto real: no hay
//          ninguna cifra en el libro y no se inventa ninguna. Por eso en
//          pantalla son fichas sin moneda ni cantidad.
//   R3 — art. 283 (p. 22): el ser humano es el fin del sistema economico, que
//        busca el equilibrio entre SOCIEDAD, ESTADO y MERCADO.
//
// ⚠ EL CUADERNO (p. 14) NO DA NINGUNA RONDA: sus cuatro ejercicios son de
//   respuesta abierta ("respuesta abierta; se debe constar una opinion propia").
//   No hay respuesta que corregir, asi que no se juega.
//
// ⚠ FUERA A PROPOSITO: las fotos del libro (personas reales), el QR, y los
//   nueve objetivos del art. 284 como lista para elegir — elegir 3 de 9 es el
//   quiz disfrazado que la autora tiene prohibido.
//
// ⚠ PARECIDO CON EL LIBRO 8 · TEMA 5: aquel tambien habla de materias primas y
//   maquinas. Se aviso a la autora antes de construir. Lo que lo separa es la
//   MANO: alli se traza una tuberia de una cosa a otra; aqui se le hacen cosas
//   a UN MISMO producto y se ve cambiar. Si aun asi se le hace repetido, lo que
//   se cambia es esta R1, no el tema del Libro 8.

// El enunciado va SIEMPRE en su cuadro celeste (modelo del juego-12).
const J9_L9T1_ENUN = {
  width: 452, boxSizing: "border-box", padding: "7px 12px", borderRadius: 12,
  border: "2.5px solid #4fd8ff", background: "rgba(5,25,45,0.55)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5,
  color: "#fff", textAlign: "center", lineHeight: 1.15,
};

// La banda ambar que lleva la regla o el aviso de la ronda. Sale del Libro 8:
// la autora rechazo un rotulo pequeno porque "casi no se nota".
const J9_L9T1_BANDA = {
  width: 452, boxSizing: "border-box", padding: "5px 10px", borderRadius: 10,
  border: "1.5px solid rgba(247,216,122,0.55)", background: "rgba(215,154,43,0.18)",
  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
  color: "#f7d87a", textAlign: "center", lineHeight: 1.15,
};

// ⚠ A nivel de modulo: un componente definido dentro de otro se remonta en cada
//   render y la imagen parpadearia en cada pulsacion.
function J9L9Foto({ src, emoji, alto, ancho }) {
  const [hay, setHay] = useStateG(!!src);
  return (
    <div style={{
      width: ancho, height: alto, borderRadius: 12, overflow: "hidden",
      background: "#14223d", border: "1.5px solid rgba(255,255,255,0.22)",
      display: "flex", alignItems: "center", justifyContent: "center",
    }}>
      {hay ? (
        <img src={src} alt="" draggable={false} onError={() => setHay(false)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      ) : (<span style={{ fontSize: Math.round(alto * 0.45) }}>{emoji}</span>)}
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R1 — EL OBRADOR DEL VALOR AGREGADO · se PULSAN las maquinas
// ═════════════════════════════════════════════════════════════════════════════
// Cada producto tiene TRES pasos que lo transforman y DOS que solo lo mueven o
// lo guardan. La foto cambia con cada paso que transforma; con los otros el
// producto se queda igual, y ahi esta la leccion: se descubre con la mano, no
// se lee en un cartel.
// ⚠ Nada se pinta de verde ni de rojo hasta ¡VERIFICAR!: la foto cambia porque
//   el producto cambia, que es un ESTADO, no un veredicto.
const J9_L9T1_PRODUCTOS = [
  // ⚠ DOS pasos que transforman y TRES que no, en los cuatro. Empezo con tres
  //   que transformaban y solo habia tres fotos, asi que el ultimo estado
  //   repetia la foto del anterior con otro rotulo: la foto decia una cosa y el
  //   texto otra. Si se le anade un tercer paso de valor a un producto, hay que
  //   anadirle TAMBIEN su cuarta foto, o vuelve el desajuste.
  { id: "cacao", nombre: "Cacao",
    rotulos: ["Cacao en grano", "Pasta de cacao", "Chocolate en barra"],
    emojis: ["🫘", "🟤", "🍫"],
    fotos: ["assets/va-cacao-1.jpg", "assets/va-cacao-2.jpg", "assets/va-cacao-3.jpg"],
    pasos: [
      { id: "moler", label: "MOLER", e: "⚙️", valor: true },
      { id: "ensacar", label: "ENSACAR", e: "🧺", valor: false },
      { id: "moldear", label: "MOLDEAR", e: "🍫", valor: true },
      { id: "apilar", label: "APILAR", e: "📦", valor: false },
      { id: "llevar", label: "LLEVAR", e: "🚚", valor: false },
    ] },
  { id: "madera", nombre: "Madera",
    rotulos: ["Troncos", "Tablones", "Silla terminada"],
    emojis: ["🪵", "🪚", "🪑"],
    fotos: ["assets/va-madera-1.jpg", "assets/va-madera-2.jpg", "assets/va-madera-3.jpg"],
    pasos: [
      { id: "aserrar", label: "ASERRAR", e: "🪚", valor: true },
      { id: "llevar2", label: "LLEVAR", e: "🚚", valor: false },
      { id: "armar", label: "ARMAR", e: "🔩", valor: true },
      { id: "apilar2", label: "APILAR", e: "📦", valor: false },
      { id: "pesar2", label: "PESAR", e: "⚖️", valor: false },
    ] },
  { id: "leche", nombre: "Leche",
    rotulos: ["Leche cruda", "Cuajada", "Queso"],
    emojis: ["🥛", "🧫", "🧀"],
    fotos: ["assets/va-leche-1.jpg", "assets/va-leche-2.jpg", "assets/va-leche-3.jpg"],
    pasos: [
      { id: "cuajar", label: "CUAJAR", e: "🥄", valor: true },
      { id: "envasar", label: "ENVASAR", e: "🧺", valor: false },
      { id: "prensar", label: "PRENSAR", e: "🧀", valor: true },
      { id: "guardar", label: "GUARDAR", e: "❄️", valor: false },
      { id: "llevar3", label: "LLEVAR", e: "🚚", valor: false },
    ] },
  { id: "algodon", nombre: "Algodón",
    rotulos: ["Copos de algodón", "Hilo", "Camisetas"],
    emojis: ["🌾", "🧵", "👕"],
    fotos: ["assets/va-algodon-1.jpg", "assets/va-algodon-2.jpg", "assets/va-algodon-3.jpg"],
    pasos: [
      { id: "hilar", label: "HILAR", e: "🧵", valor: true },
      { id: "pesar", label: "PESAR", e: "⚖️", valor: false },
      { id: "coser", label: "COSER", e: "🪡", valor: true },
      { id: "embalar", label: "EMBALAR", e: "📦", valor: false },
      { id: "llevar4", label: "LLEVAR", e: "🚚", valor: false },
    ] },
];

const J9_L9T1_R1_KEY = "j9-l9t1-r1";
// ⚠ DOS huecos, los que hacen falta y ni uno mas. La autora lo pidio el
//   2026-12-14: "solo me debe dejar elegir la cantidad necesaria". Si algun dia
//   un producto tuviera tres pasos de valor, esto deja de ser una constante.
const J9_L9T1_HUECOS_R1 = 2;

// ⚠ Banco 4 y se reparten 2: el cap tiene que ser 1. Con cap 2 quedarian
//   EXACTAMENTE 2 libres y saldria siempre la misma pareja.
function j9L9T1R1Build() {
  // Banco 4 → 1 producto: cap 3, el de la partida anterior queda bloqueado.
  // ⚠ UNO, no dos. La autora corto el boton de pasar de producto el 2026-12-14:
  //   "si hacemos solo el cacao entonces la ronda es solo del cacao".
  const idx = j9PickIdx(J9_L9T1_PRODUCTOS, 1, J9_L9T1_R1_KEY);
  // ⚠ CAP 2, no 3. Con 3 bloqueados de un banco de 4 solo queda UN candidato
  //   y la rueda sale siempre en el mismo orden: leche → madera → algodon →
  //   cacao, una y otra vez. Con 2 quedan dos y el turno deja de ser adivinable.
  j9Commit(J9_L9T1_R1_KEY, idx, 2);
  return {
    productos: idx.map((i) => J9_L9T1_PRODUCTOS[i]).map((p) => Object.assign({}, p, {
      // ⚠ El orden bueno se guarda ANTES de barajar los botones: es el orden en
      //   que estan escritos en el banco, y es el mismo de las tres fotos.
      orden: p.pasos.filter((x) => x.valor).map((x) => x.id),
      pasos: j9Shuffle(p.pasos),
    })),
  };
}

function L9T1R1Obrador({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R1Build);
  const [puestos, setPuestos] = useStateG([]);   // [pasoId] en el ORDEN elegido
  const [verificado, setVerificado] = useStateG(false);

  const prod = datos.productos[0];
  const paso = (id) => prod.pasos.filter((s) => s.id === id)[0];
  // ⚠ LA FOTO SOLO AVANZA MIENTRAS EL ORDEN SE CUMPLE. La autora lo cazo el
  //   2026-12-14: puso ARMAR antes que ASERRAR y la silla salio terminada.
   //   No es un veredicto: es el producto. No se puede armar lo que aun no se ha
  //   aserrado, asi que mientras el primer paso este mal la madera sigue cruda.
  //   Se cuenta el TRAMO INICIAL que coincide con el orden bueno, no cuantos
  //   pasos de valor hay sueltos.
  let nValor = 0;
  while (nValor < puestos.length && puestos[nValor] === prod.orden[nValor]) nValor++;
  const lleno = puestos.length >= J9_L9T1_HUECOS_R1;

  useEffectG(() => { listo(verificado || lleno ? null : "faltan pasos por elegir"); }, [puestos, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puestos.length > 0, fn: () => setPuestos([]) });
  }, [puestos, verificado]);

  function pulsar(pasoId) {
    if (verificado) return;
    setPuestos((l) => {
      const i = l.indexOf(pasoId);
      if (i >= 0) { const c = l.slice(); c.splice(i, 1); return c; }   // quitarlo
      if (l.length >= J9_L9T1_HUECOS_R1) return l;                    // ya no caben
      return l.concat([pasoId]);
    });
  }

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    // Una ⭐ por hueco con el paso que le toca, EN SU SITIO.
    const aciertos = prod.orden.filter((id, i) => puestos[i] === id).length;
    setTimeout(() => {
      onSolve(aciertos === J9_L9T1_HUECOS_R1, {
        emoji: "🏭", a: "¿Cuál es el primer paso y cuál viene después?",
        userAnswer: prod.nombre + ": " + (puestos.map((id) => paso(id).label).join(" → ") || "nada"),
        correctAnswer: prod.nombre + ": " + prod.orden.map((id) => paso(id).label).join(" → "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 7 }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿Cuál es el primer paso y cuál viene después?</div>

      {/* El producto, tal como ha quedado con lo que le han hecho. */}
      <div data-qa="producto" data-prod={prod.id} data-estado={String(nValor)}
        style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 5 }}>
        <J9L9Foto src={prod.fotos[nValor]} emoji={prod.emojis[nValor]} alto={206} ancho={260} />
        <div data-qa="rotulo" style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 16, color: "#fff" }}>
          {prod.rotulos[nValor]}
        </div>
      </div>

      {/* LOS HUECOS. Son DOS y no mas: el ejercicio es decir cual va antes y
          cual despues, no marcar todo lo que suene bien. Ambar = "esto pusiste
          tu", nunca un veredicto. */}
      <div data-qa="huecos" style={{ width: 452, display: "flex", gap: 9, justifyContent: "center", alignItems: "center" }}>
        {Array.apply(null, { length: J9_L9T1_HUECOS_R1 }).map((_, i) => {
          const id = puestos[i];
          const s = id ? paso(id) : null;
          const bien = verificado && id === prod.orden[i];
          const mal = verificado && id && !bien;
          const vacio = verificado && !id;
          return (
            <div key={i} data-qa="hueco" data-puesto={i + 1} data-paso={id || ""}
              onClick={() => { if (id) pulsar(id); }}
              style={{
                width: 196, minHeight: 44, boxSizing: "border-box", borderRadius: 11, padding: "4px 8px",
                border: bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : vacio ? "2px solid #f7d87a"
                  : id ? "2px solid #f7d87a" : "1.5px dashed rgba(255,255,255,0.3)",
                background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)"
                  : id ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.3)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
                cursor: id && !verificado ? "pointer" : "default",
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#4fd8ff" }}>
                  {i === 0 ? "1.º" : "2.º"}
                </span>
                {s ? (
                  <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13, color: "#fff" }}>
                    {s.e} {s.label}{verificado ? "" : " ✕"}
                  </span>
                ) : (
                  <span style={{ fontSize: 11, fontWeight: 700, color: "rgba(255,255,255,0.4)" }}>
                    {i === 0 ? "¿qué se hace primero?" : "¿y luego?"}
                  </span>
                )}
              </div>
              {/* ⚠ LA RESPUESTA SE ESCRIBE AQUI. La autora la pidio el 2026-12-14:
                  "no me muestra cual es la respuesta correcta". */}
              {mal || vacio ? (
                <span data-qa="revelado" style={{ fontSize: 9.5, fontWeight: 800, color: mal ? "#ff9a9a" : "#f7d87a" }}>
                  {(mal ? "✗ " : "") + "aquí va " + paso(prod.orden[i]).label}
                </span>
              ) : bien ? (
                <span data-qa="bien" style={{ fontSize: 9.5, fontWeight: 800, color: "#7df0b4" }}>✓ bien</span>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* Los cinco pasos del obrador. Solo DOS transforman: los otros tres
          mueven o guardan, y por eso la foto no cambia con ellos. */}
      <div data-qa="maquinas" style={{ width: 452, display: "flex", gap: 6 }}>
        {prod.pasos.map((s) => {
          const puesto = puestos.indexOf(s.id) >= 0;
          // ⚠ Cuando los dos huecos estan llenos, lo demas se APAGA: la autora
          //   pidio el 2026-12-14 que solo deje elegir los que hacen falta.
          const apagado = verificado || (lleno && !puesto);
          return (
            <button key={s.id} data-qa="maquina" data-paso={s.id} data-puesto={puesto ? "1" : "0"}
              onClick={() => pulsar(s.id)} disabled={apagado}
              style={{
                flex: 1, height: 80, boxSizing: "border-box", borderRadius: 12, padding: 4,
                border: puesto ? "2px solid #f7d87a" : "1.5px solid rgba(255,255,255,0.22)",
                background: puesto ? "rgba(215,154,43,0.22)" : "rgba(0,0,0,0.38)",
                color: "#fff", cursor: apagado ? "default" : "pointer",
                opacity: apagado && !puesto ? 0.35 : 1,
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
              }}>
              <span style={{ fontSize: 23, lineHeight: 1 }}>{s.e}</span>
              <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 10.5, letterSpacing: 0.2 }}>{s.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R2 — EL PRESUPUESTO DEL ESTADO · se REPARTE una bolsa que no da para todo
// ═════════════════════════════════════════════════════════════════════════════
// No se elige la respuesta buena: se reparte, y lo que queda al final ES la
// respuesta. La regla va escrita en la banda, no hay que adivinarla.
// ⚠ Las fichas NO llevan cantidad ni moneda, a proposito: el libro no da ni una
//   cifra de presupuesto y aqui no se inventa ninguna.
const J9_L9T1_PRIORITARIOS = [
  { id: "salud", nombre: "Salud", e: "🏥" },
  { id: "educacion", nombre: "Educación", e: "📚" },
  { id: "justicia", nombre: "Justicia", e: "⚖️" },
];
// Los demas NO son "malos": simplemente el art. 286 no los nombra prioritarios.
const J9_L9T1_OTROS = [
  { id: "deporte", nombre: "Deporte", e: "⚽" },
  { id: "turismo", nombre: "Turismo", e: "✈️" },
  { id: "cultura", nombre: "Cultura", e: "🎭" },
  { id: "carreteras", nombre: "Carreteras", e: "🛣️" },
  // Tres mas, 2026-12-14: con cuatro solo salian 4 repartos y al quinto repaso
  // ya los habia visto todos. La autora los aprobo antes de escribirlos.
  { id: "ambiente", nombre: "Ambiente", e: "🌳" },
  { id: "vivienda", nombre: "Vivienda", e: "🏠" },
  { id: "transporte", nombre: "Transporte", e: "🚌" },
];

const J9_L9T1_R2_KEY = "j9-l9t1-r2";
const J9_L9T1_FONDOS = 10;
// ⚠ UN reparto que cumple la regla, para poder ENSEÑAR la respuesta al
//   revelar. La autora lo pidio el 2026-12-14: "aqui no me dice cual era la
//   opcion correcta y deberia decirmelo". No es "la" respuesta —hay muchas—,
//   por eso se escribe como ejemplo. Sale de los propios numeros: no se teclea.
const J9_L9T1_CADA_PRIO = Math.floor((J9_L9T1_FONDOS - 1) / J9_L9T1_PRIORITARIOS.length);
const J9_L9T1_SOBRA = J9_L9T1_FONDOS - J9_L9T1_CADA_PRIO * J9_L9T1_PRIORITARIOS.length;

// ⚠ Banco 7 de "otros" y se reparten 3: cap 3, que deja 4 candidatos. NUNCA
//   un cap que deje exactamente 3 libres: el trio se volveria fijo.
function j9L9T1R2Build() {
  const idx = j9PickIdx(J9_L9T1_OTROS, 3, J9_L9T1_R2_KEY);
  j9Commit(J9_L9T1_R2_KEY, idx, 3);
  const otros = idx.map((i) => Object.assign({}, J9_L9T1_OTROS[i], { prio: false }));
  const prio = J9_L9T1_PRIORITARIOS.map((s) => Object.assign({}, s, { prio: true }));
  return { sectores: j9Shuffle(prio.concat(otros)) };
}

function L9T1R2Presupuesto({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R2Build);
  const [dado, setDado] = useStateG({});   // sectorId -> n
  const [verificado, setVerificado] = useStateG(false);

  const puesto = datos.sectores.reduce((a, s) => a + (dado[s.id] || 0), 0);
  const quedan = J9_L9T1_FONDOS - puesto;
  const maxOtros = datos.sectores.filter((s) => !s.prio).reduce((m, s) => Math.max(m, dado[s.id] || 0), 0);
  // Contra QUIEN se compite. Solo se nombra AL REVELAR, en la tarjeta del
  // prioritario que fallo: un marcador en vivo lo rechazo la autora el
  // 2026-12-14 en cuanto lo vio ("eso no deberia ir").
  const lider = datos.sectores.filter((s) => !s.prio && (dado[s.id] || 0) === maxOtros)[0];

  useEffectG(() => { listo(verificado || quedan === 0 ? null : "aún te quedan fondos"); }, [dado, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && puesto > 0, fn: () => setDado({}) });
  }, [dado, verificado]);

  function mover(sectorId, d) {
    if (verificado) return;
    setDado((f) => {
      const n = (f[sectorId] || 0) + d;
      if (n < 0) return f;
      if (d > 0 && quedan <= 0) return f;
      return Object.assign({}, f, { [sectorId]: n });
    });
  }

  // ⚠ ESTRICTO, no >=. La banda dice "mas que cualquier otro" y empatar NO es
//   mas: con >= un prioritario con 2 y Carreteras con 2 salia "✓ prioritario",
//   que es justo lo que la autora cazo el 2026-12-14. La regla que se lee en
//   pantalla y la que corrige el juego tienen que ser la misma.
  function bienDe(s) { return s.prio && (dado[s.id] || 0) > maxOtros; }
  // El prioritario mas bajo, para poder decirle a un NO prioritario a quien paso.
  const minPrio = datos.sectores.filter((s) => s.prio).reduce((m, s) => Math.min(m, dado[s.id] || 0), 99);
  const victima = datos.sectores.filter((s) => s.prio && (dado[s.id] || 0) === minPrio)[0];

  function verificar() {
    if (verificado) return;
    setVerificado(true);
    const aciertos = datos.sectores.filter(bienDe).length;
    setTimeout(() => {
      onSolve(aciertos === 3, {
        emoji: "🏛️", a: "¿En qué gasta primero el Estado?",
        userAnswer: datos.sectores.map((s) => s.nombre + ": " + (dado[s.id] || 0)).join(" · "),
        correctAnswer: "Salud, Educación y Justicia nunca en cero y nunca por debajo de los demás",
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  return (
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿En qué gasta primero el Estado?</div>

      <div data-qa="banda" style={J9_L9T1_BANDA}>
        {!verificado
          ? "Salud, Educación y Justicia tienen que quedar con más que cualquier otro"
          : "Así sí: " + J9_L9T1_CADA_PRIO + " a Salud, " + J9_L9T1_CADA_PRIO + " a Educación, "
            + J9_L9T1_CADA_PRIO + " a Justicia y " + J9_L9T1_SOBRA + " para otro"}
      </div>

      {/* La bolsa comun, que se vacia a la vista. */}
      <div data-qa="bolsa" style={{ width: 452, display: "flex", gap: 5, alignItems: "center", justifyContent: "center" }}>
        <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11, color: "#e9f2ff", marginRight: 4 }}>
          SIN REPARTIR
        </span>
        {Array.apply(null, { length: J9_L9T1_FONDOS }).map((_, i) => (
          <span key={i} data-qa="fondo" data-lleno={i < quedan ? "1" : "0"} style={{
            width: 13, height: 13, borderRadius: 999,
            background: i < quedan ? "#f7d87a" : "rgba(255,255,255,0.14)",
            border: "1.2px solid " + (i < quedan ? "#f7d87a" : "rgba(255,255,255,0.25)"),
          }} />
        ))}
      </div>

      {/* Los seis sectores. */}
      <div data-qa="sectores" style={{ width: 452, display: "flex", flexWrap: "wrap", gap: 7 }}>
        {datos.sectores.map((s) => {
          const n = dado[s.id] || 0;
          const bien = verificado && bienDe(s);
          // ⚠ El marco rojo es SOLO del prioritario que no llego. El no prioritario
          //   que se paso lo dice en ambar y en voz baja: el error es uno solo
          //   —los prioritarios no quedaron arriba— y no se repite seis veces.
          const mal = verificado && s.prio && !bien;
          const seAlargo = verificado && !s.prio && n >= minPrio;
          return (
            <div key={s.id} data-qa="sector" data-sector={s.id} data-prio={s.prio ? "1" : "0"} data-n={String(n)}
              style={{
                width: 146, height: 160, boxSizing: "border-box", borderRadius: 12, padding: "8px 6px",
                border: bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : "1.5px solid rgba(255,255,255,0.22)",
                background: bien ? "rgba(31,157,87,0.3)" : mal ? "rgba(192,57,43,0.3)" : "rgba(0,0,0,0.38)",
                display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 5,
              }}>
              <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
                <span style={{ fontSize: 22, lineHeight: 1 }}>{s.e}</span>
                <span style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 13.5, color: "#fff" }}>{s.nombre}</span>
              </div>
              <div data-qa="fichas" style={{ minHeight: 38, display: "flex", gap: 3, flexWrap: "wrap", justifyContent: "center", alignItems: "center" }}>
                {n === 0 ? (
                  <span style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.35)" }}>sin fondos</span>
                ) : Array.apply(null, { length: n }).map((_, i) => (
                  <span key={i} style={{ width: 15, height: 15, borderRadius: 999, background: "#f7d87a", border: "1.2px solid #ffeab0" }} />
                ))}
              </div>
              {!verificado ? (
                <div style={{ display: "flex", gap: 6 }}>
                  <button data-qa="menos" onClick={() => mover(s.id, -1)} disabled={n === 0}
                    style={{ width: 44, height: 32, borderRadius: 8, border: "1.3px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 800, fontSize: 17, cursor: n === 0 ? "default" : "pointer", opacity: n === 0 ? 0.35 : 1 }}>−</button>
                  <button data-qa="mas" onClick={() => mover(s.id, 1)} disabled={quedan === 0}
                    style={{ width: 44, height: 32, borderRadius: 8, border: "1.3px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.1)", color: "#fff", fontWeight: 800, fontSize: 17, cursor: quedan === 0 ? "default" : "pointer", opacity: quedan === 0 ? 0.35 : 1 }}>+</button>
                </div>
              ) : s.prio ? (
                <div data-qa={bien ? "bien" : "revelado"} style={{
                  padding: "1px 7px", borderRadius: 999,
                  background: bien ? "#1f9d57" : "#c0392b",
                  border: "1.2px solid " + (bien ? "#7df0b4" : "#ff9a9a"),
                  color: bien ? "#032616" : "#fff",
                  fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center",
                }}>{bien ? "✓ prioritario"
                  : n === 0 ? "✗ se quedó en cero"
                    : "✗ necesitaba más"}</div>
              ) : seAlargo ? (
                /* ⚠ Un no prioritario NO es "malo" por llevarse fondos: lo es por
                   llevarse tanto como un prioritario. Y aun asi no grita: va en
                   AMBAR y sin ✗, porque el fallo que cuenta ya lo dicen los tres
                   de arriba. */
                <div data-qa="revelado" style={{
                  fontSize: 9, fontWeight: 800, color: "#f7d87a", textAlign: "center",
                }}>{"se llevó tanto como " + victima.nombre}</div>
              ) : (
                <div style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.45)" }}>no prioritario</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ═════════════════════════════════════════════════════════════════════════════
// R3 — LA BALANZA DEL ARTICULO 283 · se CUELGA y la balanza se inclina
// ═════════════════════════════════════════════════════════════════════════════
// ⚠ POR QUE SE JUEGAN TRES Y NO MAS, uno de cada sitio: asi la balanza queda
//   recta en cuanto los tres sitios tienen algo, SE HAYA ACERTADO O NO. Si la
//   balanza solo se nivelase con la respuesta buena seria un veredicto antes de
//   ¡VERIFICAR!, que esta prohibido. La inclinacion dice "te falta repartir",
//   nunca "has acertado".
// ⚠ El "que" NO es adorno: sin el, la ronda exige saberse el tema de antes y
//   queda ROTA (regla 18). La autora la jugo el 2026-12-14 y no entendio de
//   que iba, con razon: el tablero ponia tres nombres y ninguna definicion.
const J9_L9T1_BRAZOS = [
  { id: "sociedad", nombre: "SOCIEDAD", que: "las personas y sus familias", donde: "izq" },
  { id: "estado", nombre: "ESTADO", que: "lo que es de todos", donde: "base" },
  { id: "mercado", nombre: "MERCADO", que: "donde se compra y se vende", donde: "der" },
];
const J9_L9T1_COSAS = [
  { id: "familias", nombre: "Las familias", e: "👨‍👩‍👧", brazo: "sociedad" },
  { id: "vecinos", nombre: "Los vecinos del barrio", e: "🤝", brazo: "sociedad" },
  { id: "hospital", nombre: "El hospital público", e: "🏥", brazo: "estado" },
  { id: "escuela", nombre: "La escuela pública", e: "📚", brazo: "estado" },
  { id: "tiendas", nombre: "Las tiendas", e: "🏪", brazo: "mercado" },
  { id: "empresas", nombre: "Las empresas", e: "🏭", brazo: "mercado" },
  // ⚠ TRES por brazo y no dos. Con dos y cap 1 el turno es forzado: salian
  //   SIEMPRE los mismos dos tableros alternandose. Con tres hay dos candidatos
  //   libres en cada brazo y el tablero cambia de verdad al recargar.
  { id: "personas", nombre: "Las personas del país", e: "🧑‍🤝‍🧑", brazo: "sociedad" },
  { id: "juzgados", nombre: "Los juzgados", e: "⚖️", brazo: "estado" },
  { id: "precios", nombre: "Los precios de las cosas", e: "💲", brazo: "mercado" },
  // ⚠ CUATRO por brazo desde el 2026-12-14: con tres, la autora recargaba y
  //   veia salir las mismas cosas una y otra vez. Con cuatro y cap 2 quedan dos
  //   candidatos libres en cada brazo y nada vuelve hasta tres partidas despues.
  { id: "comunidades", nombre: "Las comunidades", e: "🏘️", brazo: "sociedad" },
  { id: "parques", nombre: "Los parques públicos", e: "🌳", brazo: "estado" },
  { id: "bancos", nombre: "Los bancos", e: "🏦", brazo: "mercado" },
];

const J9_L9T1_R3_KEY = "j9-l9t1-r3";

// Se saca UNA cosa de cada brazo. Banco 2 por brazo → cap 1: la de la partida
// anterior queda bloqueada y sale la otra.
function j9L9T1R3Build() {
  const cosas = J9_L9T1_BRAZOS.map((b) => {
    const pool = J9_L9T1_COSAS.filter((c) => c.brazo === b.id);
    const key = J9_L9T1_R3_KEY + "-" + b.id;
    const i = j9PickIdx(pool, 1, key);
    j9Commit(key, i, 2);   // banco 4 por brazo → cap 2: quedan 2 candidatos
    return pool[i[0]];
  });
  return { cosas: j9Shuffle(cosas) };
}

function L9T1R3Balanza({ onSolve, verifyRef, onClear, listo }) {
  const [datos] = useStateG(j9L9T1R3Build);
  const [puesto, setPuesto] = useStateG({});     // brazoId -> cosaId
  const [arrastra, setArrastra] = useStateG(null);
  const [sobre, setSobre] = useStateG(null);
  const [verificado, setVerificado] = useStateG(false);
  const huecoRef = useRefG({});

  const libres = datos.cosas.filter((c) => J9_L9T1_BRAZOS.every((b) => puesto[b.id] !== c.id));
  const completo = J9_L9T1_BRAZOS.every((b) => !!puesto[b.id]);
  const cosa = (id) => J9_L9T1_COSAS.filter((c) => c.id === id)[0];

  // La inclinacion sale SOLO de cuantas cosas cuelgan a cada lado.
  const nIzq = puesto.sociedad ? 1 : 0;
  const nDer = puesto.mercado ? 1 : 0;
  const giro = (nDer - nIzq) * 9;

  useEffectG(() => { listo(verificado || completo ? null : "la balanza aún está coja"); }, [puesto, verificado]);
  useEffectG(() => {
    onClear({ puede: !verificado && Object.keys(puesto).length > 0, fn: () => setPuesto({}) });
  }, [puesto, verificado]);

  function hueco(cx, cy) {
    let hit = null;
    J9_L9T1_BRAZOS.forEach((b) => {
      const el = huecoRef.current[b.id];
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) hit = b.id;
    });
    return hit;
  }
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
  function quitar(brazoId) {
    setPuesto((p) => { const q = Object.assign({}, p); delete q[brazoId]; return q; });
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
    const aciertos = J9_L9T1_BRAZOS.filter((b) => { const c = cosa(puesto[b.id]); return c && c.brazo === b.id; }).length;
    const nom = (bid) => { const c = cosa(puesto[bid]); return c ? c.nombre : "—"; };
    setTimeout(() => {
      onSolve(aciertos === J9_L9T1_BRAZOS.length, {
        emoji: "⚖️", a: "¿A cuál de los tres pertenece cada cosa?",
        userAnswer: J9_L9T1_BRAZOS.map((b) => b.nombre + ": " + nom(b.id)).join(" · "),
        correctAnswer: J9_L9T1_BRAZOS.map((b) => b.nombre + ": " + datos.cosas.filter((c) => c.brazo === b.id)[0].nombre).join(" · "),
      }, aciertos);
    }, 1500);
  }
  verifyRef.current = verificar;

  const PLATO_W = 150, PLATO_H = 82;

  function Plato({ brazo }) {
    const id = puesto[brazo.id];
    const c = id ? cosa(id) : null;
    const buena = datos.cosas.filter((x) => x.brazo === brazo.id)[0];
    const bien = verificado && c && c.brazo === brazo.id;
    const mal = verificado && c && c.brazo !== brazo.id;
    const vacio = verificado && !c;
    return (
      <div ref={(el) => { huecoRef.current[brazo.id] = el; }}
        data-qa="plato" data-brazo={brazo.id} data-cosa={id || ""} data-apuntado={sobre === brazo.id ? "1" : "0"}
        onPointerDown={(e) => { if (id) bajar(e, id, brazo.id); }}
        style={{
          width: PLATO_W, minHeight: PLATO_H, boxSizing: "border-box", borderRadius: 11, padding: "4px 5px",
          border: sobre === brazo.id ? "2.5px solid #4fd8ff"
            : bien ? "2px solid #7df0b4" : mal ? "2px solid #ff9a9a" : vacio ? "2px solid #f7d87a"
              : "1.5px solid rgba(255,255,255,0.25)",
          background: sobre === brazo.id ? "rgba(79,216,255,0.2)" : "rgba(0,0,0,0.42)",
          display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 2,
          cursor: id && !verificado ? "grab" : "default",
        }}>
        <div style={{ fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11.5, color: "#4fd8ff", letterSpacing: 0.4 }}>{brazo.nombre}</div>
        <div data-qa="que" style={{ fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.55)", textAlign: "center", lineHeight: 1.05 }}>{brazo.que}</div>
        {c ? (
          <>
            <div style={{ fontSize: 23, lineHeight: 1 }}>{c.e}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{c.nombre}</div>
          </>
        ) : !verificado ? (
          <div style={{ fontSize: 9.5, fontWeight: 700, color: "rgba(255,255,255,0.35)" }}>cuelga aquí</div>
        ) : null}
        {bien ? (
          <div data-qa="bien" style={{ fontSize: 9.5, fontWeight: 800, color: "#7df0b4" }}>✓ bien</div>
        ) : mal ? (
          <div data-qa="revelado" data-mal="1" style={{ padding: "1px 7px", borderRadius: 999, background: "#c0392b", border: "1.2px solid #ff9a9a", color: "#fff", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
            ✗ Aquí va: {buena.nombre}
          </div>
        ) : vacio ? (
          <div data-qa="revelado" style={{ padding: "1px 7px", borderRadius: 999, background: "#d79a2b", border: "1.2px solid #f7d87a", color: "#3a2500", fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 9, textAlign: "center" }}>
            Aquí va: {buena.nombre}
          </div>
        ) : null}
      </div>
    );
  }

  return (
    <div onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar}
      style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8, touchAction: "none" }}>
      <div data-qa="enunciado" style={J9_L9T1_ENUN}>¿A cuál de los tres pertenece cada cosa?</div>

      <div data-qa="balanza" style={{ width: 452, height: verificado ? 352 : 300, position: "relative" }}>
        {/* el brazo, que se inclina de verdad */}
        <div style={{
          position: "absolute", left: 46, right: 46, top: 52, height: 7, borderRadius: 999,
          background: "linear-gradient(90deg, #4fd8ff, #a8e8ff, #4fd8ff)",
          transform: "rotate(" + giro + "deg)", transformOrigin: "50% 50%",
          transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)",
        }} />
        {/* las cuerdas: sin ellas los platos parecen tres cajas sueltas */}
        {[-1, 1].map((lado) => (
          <div key={lado} style={{
            position: "absolute", left: lado < 0 ? 74 : "auto", right: lado < 0 ? "auto" : 74,
            top: 57 + lado * giro * 2.65, width: 2.5, height: 14,
            background: "rgba(79,216,255,0.7)", borderRadius: 999,
            transition: "top 420ms cubic-bezier(.3,1.4,.5,1)",
          }} />
        ))}
        {/* el fiel */}
        <div style={{ position: "absolute", left: "50%", top: 36, width: 14, height: 14, marginLeft: -7, borderRadius: 999, background: "#4fd8ff" }} />
        {/* la columna, que es el ESTADO */}
        <div style={{ position: "absolute", left: "50%", top: 50, width: 7, marginLeft: -3.5, height: verificado ? 182 : 128, background: "rgba(79,216,255,0.45)", borderRadius: 999 }} />

        <div style={{ position: "absolute", left: 0, top: 70, transform: "translateY(" + (-giro * 2.65) + "px)", transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)" }}>
          <Plato brazo={J9_L9T1_BRAZOS[0]} />
        </div>
        <div style={{ position: "absolute", right: 0, top: 70, transform: "translateY(" + (giro * 2.65) + "px)", transition: "transform 420ms cubic-bezier(.3,1.4,.5,1)" }}>
          <Plato brazo={J9_L9T1_BRAZOS[2]} />
        </div>
        <div style={{ position: "absolute", left: "50%", top: verificado ? 240 : 186, marginLeft: -PLATO_W / 2 }}>
          <Plato brazo={J9_L9T1_BRAZOS[1]} />
        </div>
      </div>

      {/* la bandeja; cuando se vacia se encoge y avisa de que ya se puede
          verificar. Al verificar desaparece: ya no tiene nada que decir. */}
      {!verificado ? (
      /* ⚠ Vacia NO se queda muda (sigue avisando de que ya se puede
          verificar) pero TAMPOCO sigue siendo una barra de 452 px con el borde
          de rayas: la autora lo corto el 2026-12-14 ("esta feo eso asi"). Al
          vaciarse se queda en una pastilla pequena, sin caja. */
      <div data-qa="bandeja" style={{
        width: libres.length === 0 ? "auto" : 452, minHeight: libres.length === 0 ? 0 : 70, boxSizing: "border-box",
        borderRadius: 11,
        border: libres.length === 0 ? "none" : "1.5px dashed rgba(255,255,255,0.22)",
        background: libres.length === 0 ? "transparent" : "rgba(0,0,0,0.25)",
        display: "flex", gap: 7, alignItems: "center", justifyContent: "center", padding: libres.length === 0 ? 0 : 5,
      }}>
        {libres.length === 0 ? (
          <div data-qa="aviso" style={{
            padding: "4px 14px", borderRadius: 999, background: "rgba(215,154,43,0.9)",
            border: "1.3px solid #f7d87a", color: "#3a2500",
            fontFamily: "var(--ed-font-display)", fontWeight: 800, fontSize: 11,
          }}>ya puedes verificar</div>
        ) : libres.map((c) => (
          <div key={c.id} data-qa="ficha" data-cosa={c.id}
            onPointerDown={(e) => bajar(e, c.id, null)}
            style={{
              width: 150, minHeight: 58, boxSizing: "border-box", borderRadius: 11, padding: "4px 6px",
              border: "1.5px solid rgba(255,255,255,0.3)", background: "rgba(255,255,255,0.08)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 1,
              cursor: "grab", opacity: arrastra && arrastra.id === c.id ? 0.35 : 1,
            }}>
            <div style={{ fontSize: 22, lineHeight: 1 }}>{c.e}</div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#fff", textAlign: "center", lineHeight: 1.05 }}>{c.nombre}</div>
          </div>
        ))}
      </div>
      ) : null}

      {arrastra ? (
        <PortalToBody>
          <div style={{
            position: "fixed", left: arrastra.x, top: arrastra.y, transform: "translate(-50%,-50%)",
            pointerEvents: "none", zIndex: 9999,
            padding: "4px 9px", borderRadius: 10, background: "rgba(10,20,40,0.95)",
            border: "2px solid #4fd8ff", color: "#fff",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 1,
          }}>
            <div style={{ fontSize: 16, lineHeight: 1 }}>{cosa(arrastra.id).e}</div>
            <div style={{ fontSize: 9.5, fontWeight: 700 }}>{cosa(arrastra.id).nombre}</div>
          </div>
        </PortalToBody>
      ) : null}
    </div>
  );
}

// ── Las tres rondas del Libro 9 · Tema 1 ─────────────────────────────────────
// 2 + 3 + 3 = 8 crudas; el motor las escala y una partida perfecta da 10 ⭐.
// ⚠ Enunciado = QUE se consigue · Bocadillo = COMO se hace con la mano.
// ⚠ Bocadillos CORTOS, de gesto: cada linea cabe entera en los 188 px del globo.
const L9T1_ROUNDS = [
  { C: L9T1R1Obrador, max: 2, verify: true, lento: true,
    // ⚠ Nada de "las maquinas": tres de los cinco pasos NO son maquinas, y son
    //   justo la mitad del ejercicio. Lo canto la autora el 2026-12-14.
    bubble: ["Pulsa el paso que va", "primero y luego el", "siguiente."].join(String.fromCharCode(10)) },
  { C: L9T1R2Presupuesto, max: 3, verify: true, lento: true,
    bubble: ["Pulsa + y − hasta", "repartir todos", "los fondos."].join(String.fromCharCode(10)) },
  { C: L9T1R3Balanza, max: 3, verify: true, lento: true,
    bubble: ["Arrastra cada uno", "a su sitio", "de la balanza."].join(String.fromCharCode(10)) },
];
