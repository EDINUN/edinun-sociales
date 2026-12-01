
const { useState: useStateG, useEffect: useEffectG, useRef: useRefG } = React;

function PortalToBody({ children }) {
  return ReactDOM.createPortal(children, document.body);
}

const CAT_LABEL = "Ecuador y América";

const ANIMOS = [
  "¡Casi! Sigue intentándolo.",
  "¡La próxima es tuya!",
  "Equivocarse también es aprender.",
];

// ── Anti-repeticion FIFO en localStorage (una clave por ronda) ──
function j11Recent(key) { try { const r = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(r) ? r : []; } catch (e) { return []; } }
function j11Push(key, id, cap) { try { const prev = j11Recent(key).filter((x) => x !== id); localStorage.setItem(key, JSON.stringify([id].concat(prev).slice(0, cap))); } catch (e) {} }
function j11Shuffle(arr) { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); const t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
// Devuelve k INDICES de `pool` evitando los recientes de `key`, sin registrarlos todavía
// (registrar luego con j11Commit). ⚠ Cap: para un SUBCONJUNTO de K, nunca cap = K — eso
// parte el banco en grupos fijos que alternan idéntico en cada recarga.
function j11PickIdx(pool, k, key) {
  const recent = new Set(j11Recent(key)), all = pool.map((_, i) => i);
  return j11Shuffle(all.filter((i) => !recent.has(i))).concat(j11Shuffle(all.filter((i) => recent.has(i)))).slice(0, k);
}
function j11Commit(key, idxs, cap) { idxs.forEach((i) => j11Push(key, i, cap)); }
// 25000 → "25 000" (espacio fino, como lo escribe el libro).
function j11Num(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " "); }
