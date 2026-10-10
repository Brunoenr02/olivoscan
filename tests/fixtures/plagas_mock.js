// ============================================================
// ARCHIVO: tests/fixtures/plagas_mock.js
// DESCRIPCION: Fixtures de plagas y perfiles para pruebas de UC-18 (Alertas estacionales).
// ============================================================

export const MOCK_PLAGAS_BASE = [
  {
    id: 'plaga-001',
    nombre: 'Mosca del olivo',
    descripcion: 'Bactrocera oleae. La plaga principal del olivar. Daño directo al fruto.',
    sintomas: 'Picaduras de puesta en el fruto, galerías internas y caída prematura de aceitunas.',
    condiciones: 'Temperaturas moderadas (20-25°C) y humedad relativa alta.',
    tratamiento_quimico: 'Cebo con spinosad o deltametrina.',
    tratamiento_organico: 'Trampeo masivo con fosfato diamónico y caolín.',
    imagen_referencia_url: '/images/mosca_olivo.png',
    meses_riesgo: ['Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre'],
  },
  {
    id: 'plaga-002',
    nombre: 'Prays del olivo (Polilla)',
    descripcion: 'Prays oleae. Ataca hojas, flores y frutos en tres generaciones.',
    sintomas: 'Galerías sinuosas en hojas, caída de inflorescencias secas y caída de frutos en verano.',
    condiciones: 'Primaveras suaves y principios de verano.',
    tratamiento_quimico: 'Deltametrina o fosmet en fases vulnerables.',
    tratamiento_organico: 'Bacillus thuringiensis durante floración.',
    imagen_referencia_url: '/images/prays_olivo.png',
    meses_riesgo: ['Abril', 'Mayo', 'Junio', 'Septiembre', 'Octubre'],
  },
  {
    id: 'plaga-003',
    nombre: 'Cochinilla tiznada (Saissetia oleae)',
    descripcion: 'Saissetia oleae. Succiona savia y excreta melaza que genera negrilla.',
    sintomas: 'Escudos en forma de H, melaza brillante y capa de hollín negro sobre las hojas.',
    condiciones: 'Copas sombrías con ventilación reducida y temperaturas templadas.',
    tratamiento_quimico: 'Piriproxifen o aceite parafínico.',
    tratamiento_organico: 'Poda de aclareo y lavados con jabón potásico al 2%.',
    imagen_referencia_url: '/images/cochinilla_tiznada.png',
    meses_riesgo: ['Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre'],
  },
  {
    id: 'plaga-004',
    nombre: 'Repilo del olivo (Spilocaea oleagina)',
    descripcion: 'Hongo foliar que provoca defoliación severa y debilidad general del árbol.',
    sintomas: 'Manchas circulares con halo concéntrico (ojo de pavo real) en haz de hojas.',
    condiciones: 'Humedad relativa superior al 85% y temperaturas entre 14°C y 18°C.',
    tratamiento_quimico: 'Compuestos cúpricos (oxicloruro o caldo bordelés).',
    tratamiento_organico: 'Poda de ventilación y tratamientos de cobre preventivos.',
    imagen_referencia_url: '/images/repilo_olivo.png',
    meses_riesgo: ['Febrero', 'Marzo', 'Abril', 'Mayo', 'Octubre', 'Noviembre'],
  },
]

export const ZONAS_PRODUCTORAS = [
  'La Yarada - Los Palos (Tacna)',
  'Valle Viejo de Pocollay (Tacna)',
  'Magollo / Hospicio (Tacna)',
  'Valle de Ilo - El Algarrobal (Moquegua)',
  'Valle de Camaná (Arequipa)',
  'Valle de Sama (Tacna)',
]

/**
 * Genera una colección de perfiles simulados con zonas geográficas y fechas para pruebas de carga.
 * @param {number} cantidad 
 * @returns {Array<Object>}
 */
export function generarPerfilesSinteticos(cantidad = 1000) {
  return Array.from({ length: cantidad }, (_, i) => ({
    id: `usr-sint-${String(i + 1).padStart(5, '0')}`,
    nombre: `Agricultor de Prueba ${i + 1}`,
    email: `agricultor.${i + 1}@olivoscan.test`,
    zona_geografica: ZONAS_PRODUCTORAS[i % ZONAS_PRODUCTORAS.length],
    rol: 'agricultor',
    activo: true,
  }))
}
