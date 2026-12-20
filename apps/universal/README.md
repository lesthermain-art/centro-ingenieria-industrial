# App universal · Centro de Ingeniería Industrial

Una sola app (celular, tableta y PC) con las 1 143 calculadoras web de los libros 1-19 y la Suite Titán,
los 24 libros y tomos (4 936 páginas) para leer dentro de la app, el buscador de problemas y la app de proyectos
eléctricos, pozos y variadores.

## Rearmar
1. Copiar las páginas de calculadoras a `src/calc/` (ver nombres en `tools/build.py`, PAGINAS_CALC).
2. `node tools/indexar.js && node tools/enriquecer.js` → `src/indice_raw.json`
3. PDFs en /tmp/claude-0/books (b01..b19, b06g, titan2, titan3, titanpf, ruta):
   `python3 tools/libros.py` (texto e índice) y `python3 tools/paginas.py` (láminas WebP de 16 páginas).
4. `python3 tools/build.py` → `dist/`
5. Pruebas: `node tests/ui.js` (iPhone 13, Pixel 7, PC; 0 errores y 0 desbordes).

El link de Claude admite 512 archivos y 64 MB por envío: por eso las páginas van en láminas de 16.
