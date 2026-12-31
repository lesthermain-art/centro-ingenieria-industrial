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

## Examen de nivel (A1 a B2)
`src/nivelacion.js` tiene 5 variantes de 40 preguntas distintas: por nivel, 6 de gramática, 2 de lectura y 2 de escucha. El formato está explicado al inicio del archivo; la primera opción siempre es la correcta y la app las mezcla.
Un nivel se alcanza con 70 % propio y al menos 60 % en cada nivel anterior (`calificaNivel`). Toca la variante sin hacer o la más antigua. Los intentos se guardan en `st.niv`.
No cambiar el orden de las preguntas: el examen a medias y la revisión de errores usan su posición.
