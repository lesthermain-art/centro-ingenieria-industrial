# Simuladores de ingeniería

Doce simuladores interactivos en un solo HTML sin conexión. Cada simulador es un archivo de `src/sims/`.

- Armar: `python3 tools/build.py` → `dist/SIMULADORES_INGENIERIA.html`
- Agregar uno: crear `src/sims/<id>.js` con `SIM({...})` y añadir su id en `tools/build.py`.
- Pruebas:
  - `node tests/est.js` y `node tests/valida.js`: motor y cálculos contra soluciones conocidas.
  - `node tests/salidas.js <carpeta> && python3 tests/excel.py <carpeta>`: Excel recalculado en LibreOffice contra la app.
  - `node tests/ui.js <carpeta> "iPhone 13" nave,viga`: vistas, extremos, guardar y descargas (`pc`, `tablet` o cualquier dispositivo de Playwright).
