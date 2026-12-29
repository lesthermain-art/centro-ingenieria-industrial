"""Página «Industria 2026»: automatización, IA, energía, carbono, suministro, talento, riesgo psicosocial y aprendizaje automático."""
BOOK = 'Industria 2026: automatización, IA, energía y resiliencia'
AREAS = {
 '1': ('1_Automatizacion_e_IA', 'Automatización, robots e inteligencia artificial'),
 '2': ('2_Energia_y_carbono', 'Gestión de la energía y descarbonización'),
 '3': ('3_Suministro_y_talento', 'Suministro resiliente y talento'),
}
TEMAS = {}
def tema(code, area, folder, title): TEMAS[code] = (area, folder, title)
tema('ROB', '1', '01_Robots_colaborativos', 'Robots colaborativos')
tema('IAP', '1', '02_Inteligencia_artificial', 'Inteligencia artificial en la planta')
tema('DIG', '1', '03_Planta_digital', 'Planta digital y datos')
tema('ENE', '2', '04_Gestion_de_energia', 'Gestión de la energía')
tema('CAR', '2', '05_Descarbonizacion', 'Descarbonización y carbono en frontera')
tema('SUM', '3', '06_Suministro_resiliente', 'Suministro resiliente')
tema('TAL', '3', '07_Talento', 'Talento operativo')
AREAS['4'] = ('4_Riesgo_psicosocial', 'Riesgo psicosocial y carga mental')
AREAS['5'] = ('5_Aprendizaje_automatico', 'Aprendizaje automático en la planta')
tema('PSI', '4', '08_Riesgo_psicosocial', 'Estrés laboral y organización del trabajo')
tema('CMN', '4', '09_Carga_mental', 'Carga mental de una tarea')
tema('MLM', '5', '10_Modelos', 'Modelos que predicen y clasifican')
tema('MLV', '5', '11_Datos_y_validacion', 'Datos, validación y vigilancia del modelo')
