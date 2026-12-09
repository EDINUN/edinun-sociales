# Libro 7 · Tema 2 — "Crecimiento de la población del Ecuador"

**11 años · `id: l7-t2` · D.C.D. CS.3.2.16 · libro pp. 79-82 · cuaderno pp. 71-74.**
Entra en el hub del juego-9 como el único tema del Libro 7. Guía **Domi**.

Mecánicas aprobadas por la autora una a una el 2026-12-09, viendo bocetos ASCII
en el chat. Rechazó una cuarta propuesta ("Cien ecuatorianos", pintar una
cuadrícula de 100 monigotes) y pidió expresamente **variedad**: ninguna ronda
puede tener una sola respuesta posible.

## Por qué estas tres y no otras

De estas cuatro páginas solo hay **dos tablas con banco de verdad**: los ocho
censos (p. 80) y las diez causas de defunción (p. 82). Todo lo demás del tema
—el 63,15 % urbano, los 4,7 miembros por familia, el 3,7 % de analfabetismo— es
un **dato único**: da una ronda cuya respuesta es siempre la misma y que la
segunda partida ya se sabe de memoria. El mapa de la p. 79 es el tercer banco,
y el mejor: 24 provincias con su cifra.

Por eso se descartaron, aunque estaban dibujadas y gustaban: la raya
ciudad/campo, la casa que encoge y el antes/después del censo.

## Las tres rondas · 4 + 6 + 4 = 14 crudas → 10 ⭐

| # | Mano | Banco | Reparte |
|---|---|---|---|
| R1 **La torre del censo** | **estirar** la punta de la barra | 8 censos | 4 |
| R2 **El mapa de la población** | **tocar** la provincia y darle su **franja** | 24 provincias | 6 |
| R3 **Las diez del 2022** | **ordenar** arrastrando al puesto | 10 causas | 4 |

Tres manos distintas entre sí y ninguna repite las del Libro 4 de este mismo
juego (arrastrar la obra · abrir ventanas · girar la rueda).

## De dónde sale cada cifra

- **R1** — la tabla "Evolución demográfica del Ecuador en el tiempo" (p. 80),
  los ocho pares año/habitantes textuales. El eje va en **millones** y la tabla
  en habitantes: relacionar `6 521 700` con `6,5 millones` es parte del
  ejercicio. Se acepta la muesca justa y la de al lado (medio millón), porque el
  eje se lee a ojo y no con regla.
- **R2** — las 24 cifras del mapa "Poblacional total por provincias" (p. 79).
  **Comprobadas contra el propio libro:** con ellas Guayas da 25,9 %, Pichincha
  18,2 % y Manabí 9,4 %, que son los números que la p. 80 escribe con letras.
  El `e2e` lo verifica en cada pasada. La **franja** no se copia del color del
  mapa: se calcula con la leyenda del libro (la parte que le toca del total del
  país), que es de donde sale ese color.
- **R3** — la tabla "Principales causas de defunción" (p. 82), con sus columnas
  de 2021 y 2022. **"Otras causas" queda fuera del banco**: no es una causa, es
  el cajón de sastre de la tabla, y puesta a competir ganaría siempre.

## Decisiones que no hay que volver a abrir

- **La leyenda enseña también el límite en personas** ("menos de 508 170").
  Sin eso habría que sacar porcentajes de diecisiete millones de cabeza y la
  ronda sería irresoluble a los 11 años (estándar: una ronda se resuelve con lo
  que se ve).
- **Las 24 provincias se pueden tocar**, no solo las seis que hay que pintar:
  tocar cualquiera dice su nombre y sus habitantes. Las seis que cuentan van con
  el borde punteado dorado. Galápagos se comporta igual que las demás aunque
  viva en su recuadro.
- **El reparto de la R2 va por franjas** (3 bajas + 2 medias + 1 grande). Al
  azar salían casi siempre seis de la franja baja —son 16 de 24— y la ronda era
  pintar seis veces el mismo color.
- **La columna de 2021 de la R3 no sobra**: es lo que hace pensar. El COVID-19
  era la primera causa en 2021 y en 2022 cae a la novena.

## El mapa

`.planning/gen-mapa-ec.js` saca las 24 provincias de **Natural Earth**
(dominio público, capa `ne_10m_admin_1_states_provinces`) a
`.planning/piezas/mapa-ec.jsx`. Nunca dibujar un mapa a ojo ni generarlo como
imagen: no sería tocable por provincia.

> ⚠ **Defecto de Natural Earth**, comprobado el 2026-12-09: en la capa de 10m
> los nombres de **Napo y Tungurahua están intercambiados**. El polígono
> rotulado "Tungurahua" ocupa lon −78,44 a −77,03, que es donde está Napo. El
> generador lo corrige; **no "arreglarlo" al revés**. Contrastado contra el
> tamaño real de cada provincia, ninguna se desvía más de un 12 %.

## QA

`node .planning/e2e-l7t2.js` — entra desde el Home, juega las tres rondas
resolviéndolas **solo con lo que se ve en pantalla** (lee la tabla, la leyenda y
las fichas del DOM, nunca variables internas) y comprueba que una partida
perfecta cierra en **10 / 10** sin errores de consola.

Lo que cazó y no se veía jugando:

- El **reporte imprimible salía con las columnas vacías**: `resultados.jsx` lee
  `e.a` / `e.emoji` / `e.userAnswer` / `e.correctAnswer`, y los registros iban
  con otros nombres.
- **Galápagos** no salía punteada ni recibía su marca al verificar: era la única
  provincia que no avisaba de que entraba en el ejercicio.
- La **R3 arrancaba 50 px más abajo** que las otras dos (centrado vertical con
  contenidos de distinto alto). Las tres arrancan ahora en el mismo sitio.
