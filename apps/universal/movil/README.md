# Edición de un solo archivo (celular) y zip de aplicaciones HTML

1. `python3 -I reduce_imagenes.py <APP_UNIVERSAL> <trabajo>`: aligera las fotos de `calc/` y de las plantillas de Excel.
2. `node un_archivo.js <APP_UNIVERSAL> <trabajo> APP_CELULAR.html`: junta todo en un HTML (zstd en base64, `fzstd.js` lo abre y `boot.js` atiende los pedidos de `calc/`, `lib/`, `xl/`, `mod/` y `simuladores.html`). Tarda unos 4 minutos.
3. `pruebas/man.py` quita los botones a manuales locales; `pruebas/arma.py` arma la carpeta del zip.

Pruebas en `pruebas/` (rutas de trabajo en /home/user/w): `humo.js` abre todo sin internet; `sueltas.js` y `todasc.js` recorren las 1,560 calculadoras; `cel.js file|caja` prueba la edición, `caja` sin localStorage; `sis.js` los 24 sistemas.
Con Playwright y `deviceScaleFactor` emulado, un marco `blob:` informa mal su ancho: medir con `--force-device-scale-factor`.
