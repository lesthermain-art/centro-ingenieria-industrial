# -*- coding: utf-8 -*-
"""Escribe los datos del módulo web de plantillas (datos.js y modulo.json) a partir de spec.py."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from spec import spec
from gen_xlsx import CARPETAS
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = f'{R}/src/mod/plantillas'
s = spec()
for p in s['plantillas']:
    p['xlsx'] = f"PLANTILLAS/{CARPETAS[p['a']]}/{p['arch']}.xlsx"
    p['docx'] = p['xlsx'][:-5] + '.docx'
open(f'{D}/datos.js', 'w', encoding='utf-8').write('window.PLANTILLAS=' + json.dumps(s, ensure_ascii=False, separators=(',', ':')) + ';\n')
KW = {'R-01': 'oee produccion turno eficiencia paros disponibilidad rendimiento calidad ausentismo', 'R-02': 'falla averia paro equipo descompuesto costo de falla 5 porques',
      'R-03': 'visita tecnica informe inspeccion hallazgos cliente', 'R-04': 'no conformidad rnc defecto rechazo lote ppm calidad iso 9001',
      'R-05': 'accidente incidente lesion igss indice de frecuencia gravedad seguridad', 'C-01': 'inspeccion seguridad higiene planta acuerdo 229-2014 sso checklist',
      'C-02': 'auditoria 5s orden limpieza lean', 'C-03': 'montacargas preoperacional checklist diario operador', 'C-04': 'tablero electrico desbalance voltaje corriente termografia',
      'C-05': 'pozo bomba sumergible nivel estatico dinamico abatimiento caudal', 'C-06': 'extintores inspeccion mensual nfpa 10 recarga',
      'M-01': 'orden de trabajo ot mantenimiento correctivo preventivo repuestos', 'M-02': 'plan anual mantenimiento preventivo programa calendario',
      'M-03': 'requisicion repuestos materiales bodega solicitud compra', 'M-04': 'historial fallas mtbf mttr disponibilidad hoja de vida equipo',
      'A-01': 'acta reunion minuta acuerdos compromisos', 'A-02': 'acta entrega recepcion obra equipo servicio garantia', 'A-03': 'capacitacion asistencia lista notas evaluacion',
      'Q-01': 'cotizacion oferta precio cliente iva factura proforma', 'Q-02': 'orden de compra proveedor oc pedido', 'Q-03': 'presupuesto proyecto obra costo directo indirectos utilidad',
      'Q-04': 'comparar proveedores cuadro comparativo ofertas seleccion', 'K-01': 'plan de accion 5w2h mejora seguimiento', 'K-02': 'causa raiz ishikawa espina de pescado 5 porques 6m'}
mod = {'id': 'plantillas', 't': 'Plantillas de trabajo', 's': 'Reportes, checklists, órdenes de mantenimiento, actas y cotizaciones para llenar en el celular, con cálculo y semáforo',
       'icono': 'M9 3h6l1 2h3v16H5V5h3zM9 3v3h6V3M8 11h8M8 15h8M8 19h5', 'orden': 3,
       'buscar': [{'t': 'Plantillas de trabajo', 'k': 'plantillas formatos formularios reportes checklists actas cotizaciones', 'h': '#inicio'}] +
                 [{'t': f"{p['id']} {p['n']}", 'k': KW.get(p['id'], ''), 'h': '#' + p['id']} for p in s['plantillas']] +
                 [{'t': 'Mis documentos guardados', 'k': 'mis documentos reportes guardados historial', 'h': '#docs'},
                  {'t': 'Datos de mi empresa para los formatos', 'k': 'empresa nit logo encabezado', 'h': '#empresa'}]}
open(f'{D}/modulo.json', 'w', encoding='utf-8').write(json.dumps(mod, ensure_ascii=False, indent=1) + '\n')
print('datos.js', os.path.getsize(f'{D}/datos.js'), 'bytes ·', len(mod['buscar']), 'entradas de búsqueda')
