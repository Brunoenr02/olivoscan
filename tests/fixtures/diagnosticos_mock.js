// ============================================================
// ARCHIVO: tests/fixtures/diagnosticos_mock.js
// DESCRIPCION: Fixtures y generadores de datos controlados para
//              pruebas de UC-12 (Historial de diagnósticos).
// ============================================================

export const USUARIO_TEST_ID = 'usr-agric-test-1111'
export const OTRO_USUARIO_ID = 'usr-agric-ajeno-9999'

export const MOCK_DIAGNOSTICOS_BASE = [
  {
    id: 'ana-001',
    usuario_id: USUARIO_TEST_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Mosca del olivo',
    plaga_corregida: null,
    severidad: 'grave',
    confianza: 96.4,
    descripcion: 'Puntuaciones de oviposición notorias y necrosis en tejido foliar.',
    notas: 'Sector Norte Lote 4. Síntomas observados tras riego.',
    recomendacion: '1. Aplicar cebo con spinosad.\n2. Instalar trampas cromotrópicas amarillas.',
    creado_en: '2026-09-10T14:30:00Z',
  },
  {
    id: 'ana-002',
    usuario_id: USUARIO_TEST_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
    plaga_corregida: null,
    severidad: 'moderado',
    confianza: 89.2,
    descripcion: 'Manchas circulares oscuras rodeadas por halo clorótico (ojo de pavo real).',
    notas: 'Zona húmeda junto al canal de regadío.',
    recomendacion: '1. Tratamiento preventivo con compuesto cúprico.\n2. Poda de aclareo para aireación.',
    creado_en: '2026-09-08T09:15:00Z',
  },
  {
    id: 'ana-003',
    usuario_id: USUARIO_TEST_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Cochinilla tiznada (Saissetia oleae)',
    plaga_corregida: null,
    severidad: 'leve',
    confianza: 82.5,
    descripcion: 'Presencia aislada de ninfas y ligera fumagina incipiente.',
    notas: 'Revisión periódica de rutina en bancal 2.',
    recomendacion: '1. Lavado con jabón potásico al 2%.\n2. Monitoreo semanal de brotes nuevos.',
    creado_en: '2026-09-05T11:00:00Z',
  },
  {
    id: 'ana-004',
    usuario_id: USUARIO_TEST_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Prays del olivo (Polilla)',
    plaga_corregida: 'Mosca del olivo', // plaga_corregida para probar coincidencia
    severidad: 'grave',
    confianza: 91.0,
    descripcion: 'Daño foliar corregido manualmente por el agrónomo.',
    notas: 'Muestra enviada a laboratorio para corroborar.',
    recomendacion: '1. Tratamiento de choque localizado.',
    creado_en: '2026-08-25T16:45:00Z',
  },
  {
    id: 'ana-005',
    usuario_id: USUARIO_TEST_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Hoja Sana',
    plaga_corregida: null,
    severidad: 'leve',
    confianza: 98.7,
    descripcion: 'Limbo foliar sin clorosis ni perforaciones patogénicas.',
    notas: 'Control testigo de olivo centenario.',
    recomendacion: 'Mantener plan de nutrición foliar y riego estándar.',
    creado_en: '2026-08-15T08:00:00Z',
  },
]

export const MOCK_DIAGNOSTICOS_AJENOS = [
  {
    id: 'ana-999',
    usuario_id: OTRO_USUARIO_ID,
    imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
    plaga_detectada: 'Mosca del olivo',
    severidad: 'grave',
    confianza: 95.0,
    descripcion: 'Diagnóstico privado perteneciente a otro agricultor.',
    notas: 'Privado de Lote B.',
    recomendacion: 'Tratamiento exclusivo.',
    creado_en: '2026-09-10T12:00:00Z',
  },
]

/**
 * Genera un conjunto grande de diagnósticos para pruebas de integración o rendimiento.
 * @param {number} cantidad 
 * @param {string} usuarioId 
 */
export function generarDiagnosticosSinteticos(cantidad = 300, usuarioId = USUARIO_TEST_ID) {
  const plagas = [
    'Mosca del olivo',
    'Prays del olivo (Polilla)',
    'Cochinilla tiznada (Saissetia oleae)',
    'Repilo del olivo (Spilocaea oleagina)',
    'Hoja Sana',
  ]
  const severidades = ['leve', 'moderado', 'grave']

  return Array.from({ length: cantidad }, (_, i) => {
    const plaga = plagas[i % plagas.length]
    const severidad = severidades[i % severidades.length]
    const fecha = new Date(Date.now() - i * 3600 * 1000 * 12).toISOString()

    return {
      id: `ana-sint-${String(i + 1).padStart(4, '0')}`,
      usuario_id: usuarioId,
      imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d?auto=format&fit=crop&w=400&q=80',
      plaga_detectada: plaga,
      plaga_corregida: i % 10 === 0 ? 'Mosca del olivo' : null,
      severidad,
      confianza: parseFloat((75 + (i % 25) + Math.random() * 0.9).toFixed(1)),
      descripcion: `Evaluación foliar automatizada número ${i + 1} para control de ${plaga}.`,
      notas: `Nota de campo para registro fitosanitario ${i + 1}. Parcela ${(i % 8) + 1}.`,
      recomendacion: `Plan de acción estándar de manejo integrado para ${plaga}.`,
      creado_en: fecha,
    }
  })
}
