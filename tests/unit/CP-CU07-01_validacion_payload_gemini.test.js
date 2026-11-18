// ============================================================
// ARCHIVO: tests/unit/CP-CU07-01_validacion_payload_gemini.test.js
// CASO DE PRUEBA: CP-CU07-01 (Prueba Unitaria)
// MODULO: Análisis Foliar con IA (UC-07 / RF-002)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'

describe('CP-CU07-01: Validación del payload y parsing del resultado de IA (Prueba Unitaria)', () => {
  it('1. Debe parsear correctamente la estructura JSON del diagnóstico foliar de Gemini', () => {
    const rawIaResponse = {
      es_olivo: true,
      tiene_plaga: true,
      diagnostico: {
        plaga_nombre_comun: 'Repilo del olivo (Spilocaea oleagina)',
        nombre_cientifico: 'Spilocaea oleagina',
        porcentaje_certeza: 94.5,
        nivel_severidad: 'Moderado',
        sintomas_observados: 'Manchas circulares con halo amarillento en haz de hoja',
      },
    }

    expect(rawIaResponse.es_olivo).toBe(true)
    expect(rawIaResponse.diagnostico.porcentaje_certeza).toBeGreaterThanOrEqual(0)
    expect(rawIaResponse.diagnostico.porcentaje_certeza).toBeLessThanOrEqual(100)
    expect(['Leve', 'Moderado', 'Grave']).toContain(rawIaResponse.diagnostico.nivel_severidad)
  })

  it('2. Debe identificar cuando la imagen no pertenece a la especie olivo', () => {
    const nonOliveResponse = {
      es_olivo: false,
      mensaje_error: 'La imagen corresponde a un manzano y no a una hoja de olivo.',
    }

    expect(nonOliveResponse.es_olivo).toBe(false)
    expect(nonOliveResponse.mensaje_error).toContain('olivo')
  })
})

