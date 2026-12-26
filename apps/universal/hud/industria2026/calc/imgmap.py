# -*- coding: utf-8 -*-
"""Ilustraciones que acompañan cada calculadora (esquemas del libro y fotos reales anotadas)."""
import os, json
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
DIAG = os.path.join(HERE, 'img')                       # PNG de los esquemas (PNGDIR al generar diagramas)
WEB = os.path.join(HERE, '..', 'book', 'img', 'web')   # fotos anotadas del libro
CACHE = os.path.join(HERE, 'img', 'cache')

CAP = {
 'curva_banera': 'Curva de la bañera: mortalidad infantil, vida útil con fallas aleatorias y desgaste.',
 'weibull_beta': 'Tasa de falla de Weibull según el parámetro de forma beta.',
 'ishikawa': 'Diagrama de causa y efecto para el análisis de una falla.',
 'curva_pf': 'Curva P-F: punto de detección de cada técnica y falla funcional.',
 'tendencia': 'Tendencia de una variable de condición y fecha estimada de alarma.',
 'viscosidad': 'Viscosidad del aceite contra temperatura para los grados ISO VG.',
 'zonas_iso': 'Zonas de severidad de vibración A, B, C y D según ISO 20816-3.',
 'fronteras_70e': 'Fronteras de aproximación de NFPA 70E alrededor de una parte energizada.',
 'circuito_motor': 'Circuito derivado de un motor: conductor, protección y relé térmico.',
 'lamina_anotada': 'Lámina eléctrica anotada con el orden de lectura.',
 'nema_derrateo': 'Derrateo del motor por desbalance de tensión según NEMA MG 1.',
 'wenner': 'Método de Wenner para medir la resistividad del suelo.',
 'metodo_62': 'Medición de la resistencia de tierra por caída de potencial al 62 %.',
 'tecnico': 'Técnico de mantenimiento haciendo pruebas eléctricas.',
 'linea': 'Línea de llenado y empaque.',
 'bodega': 'Bodega de repuestos con ubicaciones rotuladas.',
 'grasera': 'Lubricación con pistola de grasa.',
 'aceite': 'Laboratorio de análisis de aceite.',
 'rodamiento': 'Rodamiento rígido de bolas.',
 'rod_falla': 'Marcas de sobrecalentamiento en un rodamiento.',
 'balanceo': 'Balanceo en sitio de un rotor.',
 'bandas': 'Transmisión por bandas en V múltiples.',
 'reductor': 'Reductores de engranes industriales.',
 'torque': 'Torquímetro de clic.',
 'vibracion': 'Medición de vibraciones con acelerómetros en un motor.',
 'bomba': 'Bombas centrífugas de una estación de bombeo.',
 'compresor': 'Compresor de tornillo.',
 'ultrasonido': 'Detección de fugas con ultrasonido.',
 'trampa': 'Trampa de vapor abierta para inspección.',
 'caldera': 'Caldera pirotubular de paquete.',
 'arco': 'Traje de protección contra arco eléctrico.',
 'megger': 'Prueba de aislamiento con megóhmetro.',
 'motor': 'Motor de inducción trifásico.',
 'termica': 'Termografía de un interruptor sobrecargado.',
 'baterias': 'Banco de baterías estacionarias.',
}
MAP = {'G-01': ['curva_banera'], 'G-02': ['linea'], 'G-03': ['tecnico'], 'G-04': ['ishikawa'], 'G-05': ['bodega'],
 'C-01': ['weibull_beta'], 'C-02': ['weibull_beta'], 'C-03': ['curva_banera'], 'C-04': ['ishikawa'], 'C-05': ['linea'],
 'C-06': ['compresor'], 'C-07': ['linea'], 'C-08': ['curva_pf'], 'C-09': ['tendencia'],
 'L-01': ['grasera'], 'L-02': ['viscosidad'], 'L-03': ['aceite'], 'R-01': ['rodamiento'], 'R-02': ['rod_falla'],
 'A-01': ['alineacion'], 'B-01': ['balanceo'], 'B-02': ['balanceo'], 'T-01': ['bandas'], 'T-02': ['reductor'], 'J-01': ['torque'],
 'V-01': ['zonas_iso', 'vibracion'], 'V-02': ['vibracion'], 'F-01': ['bomba'], 'F-02': ['compresor', 'ultrasonido'], 'F-03': ['trampa', 'caldera'],
 'S-01': ['fronteras_70e', 'arco'], 'P-01': ['circuito_motor', 'lamina_anotada'],
 'E-01': ['megger'], 'E-02': ['nema_derrateo', 'motor'], 'E-03': ['megger'], 'E-04': ['motor'], 'E-05': ['termica'],
 'E-06': ['wenner', 'metodo_62'], 'E-07': ['baterias'], 'M-01': ['tecnico'], 'M-02': ['linea']}

_meta = None


def credit(key):
    global _meta
    if _meta is None:
        try: _meta = json.load(open(os.path.join(WEB, 'meta.json')))
        except Exception: _meta = {}
    m = _meta.get(key)
    if not m: return 'Esquema del libro.'
    return f"Foto: {m.get('artist', '')} · {m.get('lic', '')} · {m.get('source', '')}."


def images(code, maxw=760, maxh=430):
    """Lista de (ruta_png_o_jpg, ancho_px, alto_px, leyenda) listas para insertar."""
    os.makedirs(CACHE, exist_ok=True)
    out = []
    for key in MAP.get(code, []):
        src = os.path.join(DIAG, key + '.png')
        if not os.path.exists(src):
            src = os.path.join(WEB, key + '_ann.jpg')
            if not os.path.exists(src): src = os.path.join(WEB, key + '.jpg')
        if not os.path.exists(src): continue
        im = Image.open(src).convert('RGB')
        k = min(maxw / im.width, maxh / im.height)
        w, h = int(im.width * k), int(im.height * k)
        dst = os.path.join(CACHE, f'{key}_{w}x{h}_m.jpg')
        if not os.path.exists(dst):
            # lámina enmarcada: filo negro y marco dorado, como en el libro
            big = im.resize((w * 2 - 16, h * 2 - 16), Image.LANCZOS)
            fr = Image.new('RGB', (w * 2, h * 2), (184, 137, 43))
            inner = Image.new('RGB', (w * 2 - 8, h * 2 - 8), (17, 17, 17))
            fr.paste(inner, (4, 4)); fr.paste(big, (8, 8))
            fr.save(dst, quality=86, optimize=True)
        out.append((dst, w, h, CAP.get(key, '') + ' ' + credit(key)))
    return out
