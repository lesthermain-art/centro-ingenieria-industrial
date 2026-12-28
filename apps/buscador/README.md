# Buscador de la app universal y de los simuladores

- `buscador.js`: motor (sinónimos, preguntas de la vida real, errores de escritura, normas ISO).
- `aplica.py <index.html> <salida>`: lo pone en la app y vuelve enlace el botón Simular. Si la app se rearma, pasar primero `apps/simuladores/tools/enlaza_app.py` y después este.
- `para_simuladores.js`: genera `apps/simuladores/src/core/buscador.js`. Después: `cd apps/simuladores && python3 tools/build.py`.
- `pruebas/`: 73 preguntas. `mide.js` (app), `mide_sim.js` (simuladores), `pantalla.js` (celular y PC).

Resultado del 28-dic-2026: app 73/73 (antes 47), simuladores 72/73 (antes 27).
