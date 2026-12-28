// pregunta | patrón que debe aparecer entre las 3 primeras calculadoras («-» = no debe inventar calculadoras)
// Escritas aparte de las reglas de buscador.js, para medir preguntas no vistas.
module.exports = `me despidieron despues de 4 años cuanto me deben pagar|iquidaci|Prestaciones laborales al
cuanto le descuentan de igss a un trabajador|lanilla|IGSS|Boleta
valor de la hora extra nocturna|extra
cuanto me sale tener una persona contratada|trabajador|planilla|mano de obra|hora-hombre
a que precio vendo una silla|recio
cuantas unidades tengo que vender para no perder|quilibrio|utilidad
me conviene comprar la maquina nueva o seguir con la vieja|eemplaz|vida econ
el banco me presta 200000 cuanto pago al mes|réstamo
interes compuesto|compuesto
cual es el retorno de mi inversion|TIR|etorno
impuesto a pagar trimestral utilidades|ISR
alambre para motor de 10 hp|onductor|alibre
se dispara el flipon|protecci|orto
cuantas lamparas pongo en la bodega|uminaria|lúmenes|luminaci
varilla de cobre para tierra|tierra
me cobran multa por bajo factor de potencia|factor de potencia
la factura de la luz sale muy cara|actura el|demanda
planta electrica para mi negocio|eneraci|lanta el|enerador|emergencia
cuantos paneles necesito para mi casa|olar|fotovolt
bomba sumergible 5 hp 100 metros|omba|sumergible
la bomba hace ruido y vibra|NPSH|ibraci|ombas?
tamaño del tanque de agua para 80 personas|cisterna|Tanque
tubo de pvc para llevar agua 500 metros|uber|azen|onducci|ricci
cuanto mide la zapata para una columna|apata
cuantos sacos de cemento para un metro cubico|oncreto
cuantos blocks lleva un muro|lock
hierro para una losa|efuerzo|osa
cuanto pesa puede cargar una persona|evantamiento|Peso máx
dolor de espalda por cargar cajas|evantamiento|Peso máx
cuantos extintores necesito en 600 m2|xtintor
trabajo en un tanque cerrado|onfinado
cuanto ruido aguanta un trabajador|uido
ropa y calor en fundicion|érmico|calor
cada cuanto engraso un motor|grasa
apriete de pernos m16|erno|tornillada
faja del motor se rompe|andas
temperatura alta en un tablero|ermograf|Calor del|ermogr
cada cuanto falla una maquina|MTBF|onfiabilidad|Weibull
eficiencia de maquina oee|OEE
cuantas maquinas de coser necesito|áquinas
minutos por prenda|SAM|stándar
balancear linea de costura|alance
tiempo de cambio de molde|SMED|cambio
ordenar la bodega|5S|bicacion|lmac|odega
cuanto comprar de materia prima|ompra|edido|EOQ|Lote
producto que mas se vende abc|ABC
cuanto se va a vender el proximo mes|ronóstico
que pedido hago primero|ecuenc
muchos productos salen malos|efect|mala calidad|Pareto
cuantas piezas reviso de un lote|uestreo
el proceso es capaz|apacidad de(l)? proceso|Cpk
medidor confiable calibrador|instrumento
cuantas cajas caben en un contenedor|ubicaj|contenedor|aletiz
costo por kilometro de camion|kilómetro|flete
traer mercaderia de mexico|mporta|arancel|tratado
impuestos de aduana|DAI|aduana|DUCA
ruta mas corta para repartir|uta
fila de clientes en el banco|espera|olas
cuanto tarda el proyecto|PERT|CPM|uta crítica|uración
proyecto va atrasado y gastado|alor ganado
carga de un cuarto de refrigeracion|uarto fr|efrigeraci
caldera consumo de bunker|aldera
fuga de vapor|vapor
compresor de cuantos hp|ompres
huella de carbono de mi fabrica|arbono|emisiones
planta de tratamiento para 200 personas|esidual
comprar un robot|obot
rentabilidad de la empresa|azones|EVA|entabilidad
receta de cocina de pollo|receta
partido de futbol|-
rodamineto vida util|odamiento
depresiacion de vehiculo|epreciaci
inbentario de seguridad|eguridad`.split('\n').map(l => { const [q, ...r] = l.split('|'); return [q, r[0] === '-' ? null : new RegExp(r.join('|'))]; });
