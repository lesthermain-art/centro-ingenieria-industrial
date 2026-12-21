# Plantillas de trabajo

Una sola especificación (`spec.py`, 24 plantillas) genera tres salidas iguales:

| Salida | Script | Dónde queda |
|---|---|---|
| Excel que calcula (fórmulas blindadas, semáforo, gráfica, valores en caché) | `gen_xlsx.py` | carpeta PLANTILLAS |
| Word para imprimir | `gen_docx.py` | carpeta PLANTILLAS |
| Módulo web de la app (`datos.js`, `modulo.json`) | `gen_web.py` | `src/mod/plantillas/` |

- Carpeta definitiva + zip: `bash build_final.sh /mnt/project-files/HERRAMIENTAS_DIA_A_DIA/PLANTILLAS`
  (necesita LibreOffice y los XSD de python-docx `ref/xsd` en /home/user/xsd para `xlcheck.py`).
- Prueba de igualdad Excel = web: `python3 gen_xlsx.py /tmp/pl --lleno`, `python3 spec.py /tmp/spec.json`,
  `node ../../tests/plantillas_motor.js /tmp/spec.json > /tmp/js.json`, `python3 ../../tests/plantillas_comparar.py /tmp/pl /tmp/js.json` → 0 diferencias.
- El motor web (`src/mod/plantillas/motor.js`) evalúa la misma sintaxis de Excel que se escribe en `spec.py`.
