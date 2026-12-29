"""Kit de fórmulas (04_PROMPT_MAESTRO): pasa los datos 2027 sin tocar los casos de comprobación, que llevan entradas y resultados emparejados."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from legal2027 import t
def r(x, k=''):
    if k in ('caso', 'casos', 'ejemplo', 'outs'): return x
    if isinstance(x, str): return t(x)
    if isinstance(x, list): return [r(i) for i in x]
    if isinstance(x, dict): return {a: r(b, a) for a, b in x.items()}
    return x
for d, _, F in os.walk(sys.argv[1]):
    if d.endswith('motores'): continue
    for f in F:
        p = os.path.join(d, f)
        if f.endswith('.md'):
            s = open(p, encoding='utf8').read(); y = '\n'.join(l if 'Comprobación' in l or ' → ' in l and ' = ' in l else t(l) for l in s.split('\n'))
        elif f.endswith('.json'):
            s = open(p, encoding='utf8').read(); j = json.loads(s); q = r(j)
            y = s if q == j else json.dumps(q, ensure_ascii=False, separators=(',', ':'))
        else: continue
        if y != s: open(p, 'w', encoding='utf8').write(y); print(f)
