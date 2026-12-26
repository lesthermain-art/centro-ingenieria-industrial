"""Datos comunes del Libro 19 (comercio exterior, aduanas y transporte internacional)."""
from _h import *
U_Q_ = [('Q', 1), ('US$', 7.66)]
U_USD = [('US$', 1), ('Q', 1 / 7.66)]
U_KG = [('kg', 1), ('lb', 0.45359237), ('t', 1000)]
U_CM = [('cm', 1), ('m', 100), ('in', 2.54), ('mm', 0.1)]
U_DIA = [('días', 1), ('semanas', 7), ('meses', 30.4167)]
U_KM = [('km', 1), ('mi', 1.609344)]
U_M3 = [('m³', 1), ('ft³', 0.0283168)]
SIN = ['No', 'Sí']
TC = 7.66

def zinv(p):
    q = f'IF(({p})<0.5,({p}),1-({p}))'
    t = f'SQRT(-2*LN({q}))'
    z0 = f'({t}-(2.515517+0.802853*{t}+0.010328*{t}^2)/(1+1.432788*{t}+0.189269*{t}^2+0.001308*{t}^3))'
    return f'IF(({p})<0.5,-{z0},{z0})'

def pdf(z):
    return f'(EXP(-(({z})^2)/2)/2.506628275)'

def cdf(z):
    a = f'ABS({z})'
    t = f'(1/(1+0.2316419*{a}))'
    tail = f'({pdf(a)}*({t}*(0.31938153+{t}*(-0.356563782+{t}*(1.781477937+{t}*(-1.821255978+{t}*1.330274429))))))'
    return f'IF(({z})>=0,1-{tail},{tail})'
