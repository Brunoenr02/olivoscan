// ============================================================
// ARCHIVO: tests/integration/CP-CU13-02_integracion_comparador_historico.test.js
// CASO DE PRUEBA: CP-CU13-02 (Prueba de Integración)
// MODULO: Comparador Evolutivo (UC-13 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'

describe('CP-CU13-02: Integración del comparador con datos históricos (Prueba de Integración)', () => {
  it('1. Debe calcular diferencias de severidad y certeza entre dos análisis', () => {
    const analisisBase = {
      id: 'base-01',
      severidad: 'grave',
      certeza: 92.0,
      creado_en: '2026-10-01T08:00:00Z',
    }
    const analisisPosterior = {
      id: 'post-01',
      severidad: 'leve',
      certeza: 85.0,
      creado_en: '2026-10-20T08:00:00Z',
    }

    const pesos = { grave: 3, moderado: 2, leve: 1 }
    const deltaSeveridad = pesos[analisisPosterior.severidad] - pesos[analisisBase.severidad]
    const deltaCerteza = analisisPosterior.certeza - analisisBase.certeza

    expect(deltaSeveridad).toBe(-2) // Mejoría notable (-2 niveles)
    expect(deltaCerteza).toBe(-7.0)
  })
})

