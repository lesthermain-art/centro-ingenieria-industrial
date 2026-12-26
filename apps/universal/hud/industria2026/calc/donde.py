# -*- coding: utf-8 -*-
"""«Donde:» para cada fórmula del tema de cada calculadora (Excel y página web): nombre y unidad de cada variable.
Toma los nombres de las entradas, resultados y cálculos intermedios de la propia calculadora, más un glosario
general y uno por calculadora para las variables que solo aparecen en la teoría."""
import re
SUB = str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')
TOK = re.compile(r"(?<![A-Za-zÁÉÍÓÚáéíóúñα-ωΑ-Ω0-9_])((?:Δ|Σ)?[A-Za-zα-ωΑ-ΩηθλρτνεΓΦβφπ][A-Za-z0-9α-ωΑ-Ωáéíóú₀-₉̄]*(?:_[A-Za-z0-9áéíóúα-ωÁÉÍÓÚ]+(?:,[a-záéíóú]+)?)?(?:\([A-Za-z_, ]+\))?)")
SKIP = {'de', 'la', 'en', 'si', 'con', 'a', 'y', 'o', 'máx', 'mín', 'e', 'log', 'ln', 'exp', 'para', 'del', 'los', 'las', 'el', 'por', 'entre', 'sin', 'cada', 'todo', 'todas',
        'Elegido', 'Mayor', 'Opción', 'Según', 'Matriz', 'Incoterms', 'elemento', 'paga', 'vendedor', 'comprador', 'Comparar', 'Costo', 'marginal', 'meta',
        'US', 'Q', 'kg', 't', 'km', 'días', 'año', 'mes', 'h', 'L', 'TC', 'IVA', 'DAI', 'CIF', 'FOB', 'EXW', 'FCA', 'CFR', 'ISR', 'IN', 'TR', 'AL', 'MR', 'PR', 'CE', 'KP', 'límites', 'promedio', 'acum', 'mayor', 'menor', 'escala', 'Orden', 'desde', 'despacho', 'proveedores', 'cargo', 'Σ', 'Σ_k', 'Π', 'A', 'B', 'C'}
G = {  # glosario general de logística
    'π': 'número pi (3.1416)', 'D': 'demanda o consumo anual (unidades/año)', 'd': 'demanda o consumo diario (unidades/día)',
    'S': 'costo de colocar un pedido o de preparar un lote (Q/pedido)', 'H': 'costo anual de mantener una unidad en inventario (Q/unidad·año)',
    'i': 'tasa anual de costo de mantener (%/año)', 'c': 'costo unitario (Q/unidad)', 'Q': 'tamaño del lote o del pedido (unidades)',
    'L': 'tiempo de entrega (días)', 'z': 'factor de seguridad de la normal estándar (adimensional)', 'σ': 'desviación estándar',
    'Φ': 'función de distribución normal estándar acumulada', 'φ': 'función de densidad normal estándar', 'G(z)': 'función de pérdida normal estándar (adimensional)',
    'SS': 'existencia de seguridad (unidades)', 'ROP': 'punto de reorden (unidades)', 'NS': 'nivel de servicio (%)', 'TC': 'tipo de cambio (Q/US$)',
    'F_t': 'pronóstico del período t (unidades)', 'D_t': 'demanda real del período t (unidades)', 'e_t': 'error del pronóstico del período t, D_t − F_t (unidades)',
    'n': 'número de períodos o de datos (adimensional)', 't': 'período (número de orden)', 'α': 'constante de suavizamiento del nivel (0 a 1)',
    'β': 'constante de suavizamiento de la tendencia (0 a 1)', 'μ': 'media', 'Ī': 'inventario promedio (unidades o Q)', 'U': 'unidades del embarque (unidades)',
    'X': 'variable del eje horizontal de la gráfica',
}
X = {}

# --- _CORR correcciones de la auditoria (dic-2026)
_CORR = {'CP-04': {'Q': 'cantidad por pedido (unidades)'}, 'AT-04': {'n': 'envíos al año', 'f': 'flete por unidad (Q/unidad)'}}
for _k, _v in _CORR.items(): X.setdefault(_k, {}).update(_v)
# --- fin _CORR
def norm(t): return t.translate(SUB)

def build_map(spec):
    m = {}
    for it in spec['inputs'] + spec['res'] + spec.get('aux', []):
        s = it.get('sym', it['v']); u = it.get('u', '—')
        lab = it['l'][0].lower() + it['l'][1:]
        m[norm(s)] = lab + (f' ({u})' if u and u not in ('—', '-') else '')
    for k, v in G.items(): m.setdefault(norm(k), v)
    for k, v in X.get(spec['code'], {}).items(): m[norm(k)] = v
    return m

def donde(spec, form, missing=None):
    m = build_map(spec); seen = []; out = []
    for mt in TOK.finditer(form):
        t = mt.group(1).rstrip(',')
        cands = [t, re.sub(r'\(.*\)$', '', t)]
        hit = None
        for c in cands:
            if norm(c) in m: hit = c; break
        if hit is None:
            base = re.sub(r'\(.*\)$', '', t)
            if base in SKIP or norm(base) in SKIP or re.fullmatch(r'[A-Z]\d+(\.\d+)?', base): continue
            if missing is not None: missing.append((spec['code'], t, form))
            continue
        if hit in seen or m[norm(hit)] == '—': continue
        seen.append(hit); out.append(f'{hit} = {m[norm(hit)]}')
    return ('donde: ' + '; '.join(out)) if out else ''
