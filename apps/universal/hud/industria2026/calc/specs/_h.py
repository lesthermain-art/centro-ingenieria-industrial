def I(v, l, u, n, g=None, **kw):
    d = dict(v=v, l=l, u=u, n=n, g=g); d.update(kw); return d
def S(v, l, opts, n, g=None, **kw):
    d = dict(v=v, l=l, u='—', n=n, g=g, sel=opts); d.update(kw); return d
def O(v, l, u, e, f, d=2, **kw):
    x = dict(v=v, l=l, u=u, e=e, f=f, d=d); x.update(kw); return x
def K(l, e, c, a=''):
    return dict(l=l, e=e, c=c, a=a)
def cmp_le(val, lim, tol=1.10):
    """CUMPLE si val<=lim, REVISAR hasta tol·lim, NO CUMPLE arriba."""
    return f'IF({val}<={lim},"CUMPLE",IF({val}<={tol}*{lim},"REVISAR","NO CUMPLE"))'
def cmp_ge(val, lim, tol=0.90):
    return f'IF({val}>={lim},"CUMPLE",IF({val}>={tol}*{lim},"REVISAR","NO CUMPLE"))'
def C(code, tema, name, sec, para, base, inputs, res, aux=(), checks=(), forms=(), chart=None, viz=None, fuente=None):
    return dict(viz=viz, fuente=fuente, code=code, tema_code=tema, name=name, sec=sec, para=para, base=base, inputs=list(inputs),
                res=list(res), aux=list(aux), checks=list(checks), forms=list(forms), chart=chart)
