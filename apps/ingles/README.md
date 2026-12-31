# Gramática esencial del inglés

App en un solo HTML, sin dependencias, para hispanohablantes: 39 lecciones, 390 ejercicios, constructor, línea de tiempo, buscador, repaso a 1, 3, 7 y 14 días, exámenes y guía en PDF.

- Armar: `python3 armar.py salida.html`
- Probar: `node pruebas.js salida.html carpeta ["iPhone SE"|"iPhone 15"|"Pixel 7"|Tableta|Computadora]` (cada dispositivo puede correr en paralelo)

## Agregar una lección
En `src/nivelN.js`, `LECCION({id,t,q,f,d,tb,ej,er,x,r,k})`:
- `f` fórmulas: `rol:Rótulo=texto` separados por `|`. Roles: s sujeto, a ayudante, v verbo, c complemento, n otros.
- `tb` afirmativa, negativa, pregunta, respuesta corta; `[texto]a` marca el papel de una palabra.
- `x` diez ejercicios, uno por línea: `o|español|inglés|porqué`, `c|oración con ___|respuestas;alternas|porqué`, `e|oración|correcta;mala;mala|porqué`, `x|incorrecta|significado|correctas|porqué`, `t|instrucción: oración|respuestas|porqué`.
- Agregar los ejercicios nuevos al final y no cambiar el `id`: el progreso guardado usa `id.posición`.
- Las palabras nuevas van en `glosario.js`; la prueba avisa si falta alguna.
