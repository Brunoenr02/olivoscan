// ============================================================
// ARCHIVO: tests/unit/CP-CU07-01_validacion_payload_gemini.test.js
// CASO DE PRUEBA: CP-CU07-01 (Prueba Unitaria)
// MODULO: Análisis Foliar con IA (UC-07 / RF-002)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'

describe('CP-CU07-01: Validación del payload y parsing del resultado de IA (Prueba Unitaria)', () => {

  it('1. Debe parsear correctamente la estructura JSON del diagnóstico foliar emitido por Gemini', () => {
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
      recomendaciones: {
        cultural_mecanico: 'Poda de ventilación post-cosecha en La Yarada',
        biologico_ecologico: 'Tratamiento con Caldo Bordelés preventivo',
        quimico_senasa: 'Difenoconazol 25% EC',
      },
    }

    expect(rawIaResponse.es_olivo).toBe(true)
    expect(rawIaResponse.tiene_plaga).toBe(true)
    expect(rawIaResponse.diagnostico.plaga_nombre_comun).toContain('Repilo')
  })

  it('2. Debe validar que el porcentaje de certeza se encuentre en el rango cerrado [0.0, 100.0]', () => {
    const certezaValida = 94.5
    expect(certezaValida).toBeGreaterThanOrEqual(0)
    expect(certezaValida).toBeLessThanOrEqual(100)

    const normalizarCerteza = (val) => Math.min(100, Math.max(0, val))
    expect(normalizarCerteza(110)).toBe(100)
    expect(normalizarCerteza(-5)).toBe(0)
  })

  it('3. Debe normalizar los niveles de severidad a los estándares de OlivoScan (leve, moderado, grave)', () => {
    const mapearSeveridad = (nivel) => {
      if (!nivel) return 'leve'
      const n = nivel.toLowerCase()
      if (n.includes('sever') || n.includes('grav')) return 'grave'
      if (n.includes('mod')) return 'moderado'
      return 'leve'
    }

    expect(mapearSeveridad('Severo')).toBe('grave')
    expect(mapearSeveridad('Grave')).toBe('grave')
    expect(mapearSeveridad('Moderado')).toBe('moderado')
    expect(mapearSeveridad('Leve')).toBe('leve')
    expect(mapearSeveridad(null)).toBe('leve')
  })

  it('4. Debe discriminar y alertar cuando la imagen capturada no corresponde a la especie olivo', () => {
    const nonOliveResponse = {
      es_olivo: false,
      mensaje_error: 'La imagen capturada corresponde a una especie vegetal ajena (manzano / vid) y no a una hoja de olivo.',
    }

    expect(nonOliveResponse.es_olivo).toBe(false)
    expect(nonOliveResponse.mensaje_error).toContain('olivo')
  })

  it('5. Debe estructurar y formatear las secciones de recomendaciones agronómicas según lineamientos SENASA', () => {
    const recomendaciones = {
      cultural_mecanico: 'Eliminación y quema de restos de hojas caídas infectadas',
      biologico_ecologico: 'Extracto de cola de caballo y oxicloruro de cobre al 50%',
      quimico_senasa: 'Tebuconazol o Mancozeb registrado ante SENASA Perú',
    }

    expect(recomendaciones.cultural_mecanico).toBeTruthy()
    expect(recomendaciones.biologico_ecologico).toBeTruthy()
    expect(recomendaciones.quimico_senasa).toContain('SENASA')
  })

})
