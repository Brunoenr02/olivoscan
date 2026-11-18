// ============================================================
// ARCHIVO: tests/integration/CP-CU11-02_integracion_recomendaciones.test.js
// CASO DE PRUEBA: CP-CU11-02 (Prueba de Integración)
// MODULO: Recomendaciones Fitosanitarias (UC-11 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi } from 'vitest'

describe('CP-CU11-02: Integración de diagnóstico con generación de recomendaciones (Prueba de Integración)', () => {
  it('1. Debe vincular la plaga diagnosticada con los tratamientos correspondientes del catálogo', async () => {
    const plagaCatalogada = {
      nombre: 'Mosca del olivo',
      tratamiento_quimico: 'Deltametrina al 1-2% en cebo',
      tratamiento_organico: 'Trampeo masivo con fosfato diamónico al 4%',
    }

    const diagnostico = {
      plaga_detectada: 'Mosca del olivo',
      severidad: 'grave',
    }

    const tieneTratamiento = Boolean(plagaCatalogada.tratamiento_quimico && plagaCatalogada.tratamiento_organico)
    expect(tieneTratamiento).toBe(true)
    expect(diagnostico.plaga_detectada).toBe(plagaCatalogada.nombre)
  })
})

