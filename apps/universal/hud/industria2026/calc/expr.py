"""Mini lenguaje de expresiones estilo Excel -> AST -> Excel / JS."""
import re
TOK = re.compile(r'\s*(?:(\d+\.\d*|\.\d+|\d+(?:[eE][-+]?\d+)?)|("[^"]*")|([A-Za-z_][A-Za-z0-9_]*)|(<=|>=|<>|[-+*/^(),<>=&{};]))')

def tokenize(s):
    out, i = [], 0
    s = s.strip()
    while i < len(s):
        m = TOK.match(s, i)
        if not m or m.end() == i:
            raise SyntaxError(f'Token inválido en {s!r} pos {i}: {s[i:i+10]!r}')
        num, st, ident, op = m.groups()
        if num: out.append(('num', num))
        elif st: out.append(('str', st))
        elif ident: out.append(('id', ident))
        else: out.append(('op', op))
        i = m.end()
        while i < len(s) and s[i].isspace(): i += 1
    out.append(('end', None))
    return out

class P:
    def __init__(s, toks): s.t, s.i = toks, 0
    def peek(s): return s.t[s.i]
    def nxt(s): tok = s.t[s.i]; s.i += 1; return tok
    def expect(s, v):
        tok = s.nxt()
        if tok[1] != v: raise SyntaxError(f'Se esperaba {v}, vino {tok}')
    def parse(s):
        e = s.cmp()
        if s.peek()[0] != 'end': raise SyntaxError(f'Sobra {s.peek()}')
        return e
    def cmp(s):
        a = s.cat()
        while s.peek()[1] in ('=', '<>', '<', '>', '<=', '>='):
            op = s.nxt()[1]; a = ('bin', op, a, s.cat())
        return a
    def cat(s):
        a = s.add()
        while s.peek()[1] == '&':
            s.nxt(); a = ('bin', '&', a, s.add())
        return a
    def add(s):
        a = s.mul()
        while s.peek()[1] in ('+', '-'):
            op = s.nxt()[1]; a = ('bin', op, a, s.mul())
        return a
    def mul(s):
        a = s.pw()
        while s.peek()[1] in ('*', '/'):
            op = s.nxt()[1]; a = ('bin', op, a, s.pw())
        return a
    def pw(s):
        a = s.un()
        while s.peek()[1] == '^':
            s.nxt(); a = ('bin', '^', a, s.un())
        return a
    def un(s):
        if s.peek()[1] == '-':
            s.nxt(); return ('neg', s.un())
        if s.peek()[1] == '+':
            s.nxt(); return s.un()
        return s.atom()
    def atom(s):
        k, v = s.nxt()
        if k == 'num': return ('num', v)
        if k == 'str': return ('str', v)
        if k == 'op' and v == '(':
            e = s.cmp(); s.expect(')'); return ('par', e)
        if k == 'op' and v == '{':
            items = [s.cmp()]
            while s.peek()[1] in (',', ';'):
                s.nxt(); items.append(s.cmp())
            s.expect('}'); return ('arr', items)
        if k == 'id':
            if s.peek()[1] == '(':
                s.nxt(); args = []
                if s.peek()[1] != ')':
                    args.append(s.cmp())
                    while s.peek()[1] == ',':
                        s.nxt(); args.append(s.cmp())
                s.expect(')'); return ('call', v.upper(), args)
            return ('var', v)
        raise SyntaxError(f'Inesperado {k} {v}')

def parse(s): return P(tokenize(s)).parse()

FUN_X = {'LOG10': 'LOG10', 'LN': 'LN'}
def to_excel(n, ref):
    t = n[0]
    if t == 'num': return n[1]
    if t == 'str': return n[1]
    if t == 'var': return ref(n[1])
    if t == 'par': return '(' + to_excel(n[1], ref) + ')'
    if t == 'neg': return '-' + to_excel(n[1], ref)
    if t == 'arr': return '{' + ','.join(to_excel(x, ref) for x in n[1]) + '}'
    if t == 'bin': return to_excel(n[2], ref) + n[1] + to_excel(n[3], ref)
    if t == 'call':
        name = n[1]
        return name + '(' + ','.join(to_excel(a, ref) for a in n[2]) + ')'
    raise ValueError(n)

JSF = {'SQRT': 'Math.sqrt', 'ABS': 'Math.abs', 'LN': 'Math.log', 'LOG10': 'Math.log10', 'EXP': 'Math.exp',
       'SIN': 'Math.sin', 'COS': 'Math.cos', 'TAN': 'Math.tan', 'ATAN': 'Math.atan', 'ASIN': 'Math.asin',
       'ACOS': 'Math.acos', 'TANH': 'Math.tanh'}
HELPERS = {'IF', 'AND', 'OR', 'MIN', 'MAX', 'ROUND', 'ROUNDUP', 'ROUNDDOWN', 'INDEX', 'MATCH', 'CHOOSE', 'POWER',
           'RADIANS', 'DEGREES', 'PI', 'SUM', 'NOT', 'INT', 'MOD', 'TEXT', 'FIXED', 'CEILING', 'ATAN2', 'ISNUMBER', 'COUNT', 'TAB2', 'INTERP', 'SUBSTITUTE'}
def to_js(n, ref):
    t = n[0]
    if t == 'num': return n[1]
    if t == 'str': return n[1]
    if t == 'var': return ref(n[1])
    if t == 'par': return '(' + to_js(n[1], ref) + ')'
    if t == 'neg': return '(-' + to_js(n[1], ref) + ')'
    if t == 'arr': return '[' + ','.join(to_js(x, ref) for x in n[1]) + ']'
    if t == 'bin':
        a, b = to_js(n[2], ref), to_js(n[3], ref)
        op = n[1]
        if op == '^': return f'Math.pow({a},{b})'
        if op == '=': return f'({a}==={b})'
        if op == '<>': return f'({a}!=={b})'
        if op == '&': return f'(String({a})+String({b}))'
        if op in ('/',): return f'DIV({a},{b})'
        return f'({a}{op}{b})'
    if t == 'call':
        name = n[1]
        if name == 'IF':  # lazy
            args = [to_js(a, ref) for a in n[2]]
            if len(args) == 2: args.append('false')
            return f'(TRUTH({args[0]})?({args[1]}):({args[2]}))'
        if name in JSF:
            return f'CHK({JSF[name]}(' + ','.join(to_js(a, ref) for a in n[2]) + '))'
        if name in HELPERS:
            return 'F.' + name + '(' + ','.join(to_js(a, ref) for a in n[2]) + ')'
        raise ValueError('Función no soportada ' + name)
    raise ValueError(n)

def vars_in(n, acc=None):
    acc = set() if acc is None else acc
    if n[0] == 'var': acc.add(n[1])
    elif n[0] in ('par', 'neg'): vars_in(n[1], acc)
    elif n[0] == 'bin': vars_in(n[2], acc); vars_in(n[3], acc)
    elif n[0] == 'call':
        for a in n[2]: vars_in(a, acc)
    elif n[0] == 'arr':
        for a in n[1]: vars_in(a, acc)
    return acc

def subst(n, mp):
    """Reemplaza variables por sub-AST (envueltos en paréntesis)."""
    t = n[0]
    if t == 'var':
        return ('par', mp[n[1]]) if n[1] in mp else n
    if t in ('par', 'neg'): return (t, subst(n[1], mp))
    if t == 'bin': return ('bin', n[1], subst(n[2], mp), subst(n[3], mp))
    if t == 'call': return ('call', n[1], [subst(a, mp) for a in n[2]])
    if t == 'arr': return ('arr', [subst(a, mp) for a in n[1]])
    return n
