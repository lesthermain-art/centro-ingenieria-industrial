# Cómo se conecta un módulo nuevo a la app universal

La app (src/index.html) muestra los módulos en la pestaña **Herramientas**, los incluye en el buscador
y los abre a pantalla completa (igual que una calculadora). Cada módulo es una página propia.

## Carpeta y archivos
```
src/mod/<id>/modulo.json   registro (obligatorio)
src/mod/<id>/index.html    la página del módulo (obligatorio)
src/mod/<id>/...           datos propios (.js o .json), máximo 10 archivos por módulo en total
```
`<id>`: minúsculas sin tildes ni espacios (ejercicios, tablero, plantillas, guias, certificaciones).
**Límite duro del link de Claude: 512 archivos en toda la app** (hoy ~400). No subir fotos sueltas:
WebP pequeñas embebidas en el HTML o en un .js de datos. Nada de PDF ni zip dentro de la app.

## modulo.json
```json
{"id":"tablero","t":"Tablero de planta","s":"OEE, producción contra plan, paros y semáforos del día",
 "icono":"pro","orden":2,
 "buscar":[{"t":"OEE del turno","k":"disponibilidad rendimiento calidad","h":"#oee"}]}
```
- `icono`: una de fis ene pla pro cal log fin dat, o el `d` de un path SVG 24×24.
- `buscar`: lo que el buscador general debe encontrar; `h` es el ancla (#nombre simple, letras, dígitos y guiones)
  que el módulo abre al cargar con ese hash.

## index.html del módulo
- Empezar con `<link rel="stylesheet" href="../comun.css">` y `<script src="../comun.js"></script>`:
  dan el diseño negro y dorado (variables --bg --ink --gold, clases .btn .card .campo .sem-ok .sem-mal .sem-alerta)
  y el objeto `CIU`.
- Mismo estándar de LESTHER: entradas vacías con nota de dato, unidad y valor guía; fórmula escrita junto al resultado;
  semáforos sin párrafos de análisis; nada de #DIV/0 (en blanco si falta un dato); celular primero (360 px sin desbordes).
- Sin fetch a otros sitios. Librerías solo de cdnjs.cloudflare.com o las de `../../vendor/`.
- Sin alert/confirm/prompt ni window.print ni descargas directas: usar `CIU.informe(...)`.

## API CIU (comun.js)
- `CIU.ls(clave[, valor])` guarda en el navegador con prefijo `ciu:<id>:`.
- `CIU.informe({titulo, subtitulo, datos:[[etiqueta, símbolo, valor, unidad]],
   resultados:[[etiqueta, símbolo, valor, unidad, fórmula]], verificacion:[[criterio, estado 'ok'|'mal'|'alerta', referencia]],
   pasos:[texto], tablas:[{titulo, columnas:[...], filas:[[...]]}]})` abre el generador de informes de la app
   (PDF y Excel en negro y dorado, con proyecto, cliente y responsable).
- `CIU.irCalc('A-06')` abre una calculadora por código (`CIU.irCalc('P-01','l18')` o `CIU.irCalc('l18|P-01')` si el código se repite entre libros); `CIU.irLibro('b12', 32)` abre un libro en una página.
- `CIU.toast(texto)`.

## Al terminar
Subir a la rama del hilo y avisar al hilo integrador con la ruta `apps/universal/src/mod/<id>/`.
El integrador corre `python3 tools/build.py` y `node tests/ui.js` y actualiza el link.
