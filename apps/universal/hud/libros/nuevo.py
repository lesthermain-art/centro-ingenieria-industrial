"""nuevo.py <NN> <json>: escribe libros/NN.json; en "claves" cada código lleva la posición del resultado principal (0 si falta)"""
import sys, json, glob
n, o = sys.argv[1], json.loads(sys.argv[2]); B = f'/home/user/l{n}'; h = glob.glob(B + '/*.html')[0]; s = open(h, encoding='utf8').read(); i = s.index('var DATA = ') + 11; D = json.JSONDecoder().raw_decode(s[i:])[0]
p = o.pop('pos', {}); cl = {c['code']: next(x['l'] for x in c['lay'] if x['k'] == 'out' and x.get('main')) if 'lay' in c else [x['l'] for x in sorted((x for x in c['calc'] if x.get('res')), key=lambda x: x.get('o', 0))][p.get(c['code'], 0)] for c in D['calcs']}
json.dump({'id': 'b' + n, 'n': n, 'pdf': glob.glob(B + '/*.pdf')[0], 'html': h, 'excel': glob.glob(B + '/x/*')[0], **o, 'claves': cl}, open(f'libros/{n}.json', 'w'), ensure_ascii=False, indent=1); print(len(cl))
