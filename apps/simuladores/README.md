# Simuladores de ingeniería

1,352 simuladores: 24 sistemas completos (`src/sims/`) y 1,328 convertidos de las calculadoras de la app universal con un solo motor (`src/core/universal.js`).

- Armar: `python3 tools/build.py` → `dist/SIMULADORES_INGENIERIA.html` (sin internet, todo adentro) y `dist/web/` (enlace de Claude: página y carpeta `xl/` con las plantillas de Excel que se bajan al pedirlas).
- Datos: `datos/calc/*.json` salen de la app universal con `tools/convierte.js` (859 de campos) y `tools/extrae.js` (116 del Libro 1 y 63 de matrices); `tools/indice.js` arma el menú y `tools/guia_l01.js` tiene los ejemplos de las tablas del Libro 1.
- Dibujos: `src/escenas/*.js`; `mapa.js` dice qué dibujo usa cada calculadora. Una escena nombra sus datos por el texto del rótulo y su unidad.
- Botón «Simular» de la app universal: `python3 tools/enlaza_app.py <index.html> <salida>`. Hay que volver a pasarlo cada vez que esa app se rearma.
- Tasa interna de retorno corregida en la app universal (Libro 12 y Libro 15): `node tools/corrige_tir.js <APP_UNIVERSAL> <salida>`; para libros y motores sueltos, `tools/corrige_tir_archivos.js`. Volver a pasarlo si la app o la biblioteca se rearman desde sus fuentes.
- Agregar un sistema completo: `src/sims/<id>.js` con `SIM({...})` y su id en `tools/build.py`.
- Laboratorio (`src/core/laboratorio.js`): optimizar, qué influye, comparar contra una referencia, paso a paso con números y pegar desde Excel. Vale para cualquier simulador sin tocar el simulador.
- Piezas 3D compartidas (personas, máquinas, montacargas, bandas), azar repetible y tablas editables: `src/core/piezas.js`.
- Carátulas del menú: armar, `node tools/caratulas.js <tmp>`, `python3 tools/caratulas.py <tmp>` y volver a armar.

Pruebas:
- `node tests/valida_sistemas.js`: los sistemas nuevos contra óptimos conocidos, colas M/G/1 y M/M/c, NIOSH y fuerza bruta.
- `node tests/ui_lab.js <carpeta> <pc|Pixel 7> [ids]`: herramientas del laboratorio.
- `node tests/est.js`, `node tests/valida.js`: motor de estructuras y cálculos contra soluciones conocidas.
- `node tests/salidas.js <carpeta> && python3 tests/excel.py <carpeta>`: Excel de los 24, recalculado en LibreOffice.
- `node tests/tablas_u.js <carpeta> && python3 tests/tablas_u.py <carpeta>`: PDF y Excel de las 179 de tablas; `tests/excel_u.py` para las otras 859.
- `node tests/ui.js <carpeta> pc nave,viga` y `node tests/ui_u.js <pc|movil> [parte] [partes]`: recorrido en pantalla. «no responde» es correcto cuando el único dato que cambia es un umbral (por ejemplo α) y la decisión no cambia.
- `node tests/tir.js <calc original> <calc corregida>` (rutas absolutas): tasas al azar contra una solución independiente.
