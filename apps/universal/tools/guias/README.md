# Guías de bolsillo (módulo `src/mod/guias/` + PDF)

- `datos_a.py`, `datos_b.py`, `datos_c.py`: las fórmulas de los libros 1-19 (marcado `_{}` `^{}` `\f{}{}` `\r{}`; «donde» separado por ` | `).
- `paginas_libro.py` → `paginas_libro.json`: página del libro de cada fórmula (texto de pdftotext de los PDF en /tmp/claude-0/books).
- `calc_enlaces.py` → `calc_enlaces_auto.json` (propuesta automática); `calc_enlaces.json` es la versión revisada a mano: [página, código, nombre].
- `python3 generar.py` escribe `src/mod/guias/datos.js` y `modulo.json` y los PDF en
  /mnt/project-files/HERRAMIENTAS_DIA_A_DIA/GUIAS_BOLSILLO/ (WeasyPrint 70; portadas: primera página de cada libro con pdftoppm en /tmp/claude-0/cov).
  `python3 generar.py web` solo regenera el módulo.
