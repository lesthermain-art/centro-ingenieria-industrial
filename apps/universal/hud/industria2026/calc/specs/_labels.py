# -*- coding: utf-8 -*-
"""Libro 7: los rótulos y las notas ya vienen redactados como instrucción en cada especificación.
Los grupos se declaran en la propia entrada con grp='A · ...'."""
U = {'u': 'unidades', 'n.º': 'unidades'}
def apply(spec):
    for it in spec['inputs']:
        if it.get('u') in U: it['u'] = U[it['u']]
def apply_groups(spec):
    return
