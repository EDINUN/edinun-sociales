#!/bin/sh
# armar.sh — concatena las piezas en game-screens.jsx y re-empaqueta los HTML.
# ⚠ `bundle.js` NO arma game-screens.jsx: solo mete los cinco .jsx en el HTML.
#   Si editas una pieza y llamas solo a bundle.js, empaquetas la version vieja.
cd "$(dirname "$0")/.."
P=.planning/piezas
cat $P/cabecera.jsx <(echo) $P/helpers.jsx <(echo) \
    $P/rondas-l4t3.jsx <(echo) \
    $P/mapa-ec.jsx <(echo) $P/rondas-l7t2.jsx <(echo) \
    $P/rondas-l8t1.jsx <(echo) $P/rondas-l8t5.jsx <(echo) \
    $P/rondas-l9t1.jsx <(echo) $P/rondas-l9t2.jsx <(echo) \
    $P/rondas-l9t3.jsx <(echo) \
    $P/rondas-l10t8.jsx <(echo) $P/rondas-l10t2.jsx <(echo) \
    $P/orquestador.jsx <(echo) $P/despacho.jsx <(echo) \
    $P/resultados.jsx > game-screens.jsx
node .planning/bundle.js
