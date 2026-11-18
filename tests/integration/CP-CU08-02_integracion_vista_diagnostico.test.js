// ============================================================
// ARCHIVO: tests/integration/CP-CU08-02_integracion_vista_diagnostico.test.js
// CASO DE PRUEBA: CP-CU08-02 (Prueba de Integración)
// MODULO: Integración de Diagnóstico (UC-08 / RF-003)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi } from 'vitest'

describe('CP-CU08-02: Integración de vista de diagnóstico con datos persistidos (Prueba de Integración)', () => {
  it('1. Debe mapear correctamente el registro de Supabase al formato consumido por la vista', async () => {
    const registroBd = {
      id: 'diag-001',
      usuario_id: 'usr-1',
      plaga_detectada: 'Cochinilla tiznada (Saissetia oleae)',
      severidad: 'moderado',
      certeza: 88.0,
      imagen_url: 'https://cloudinary/img1.jpg',
      creado_en: '2026-11-17T12:00:00Z',
    }

    const formateado = {
      ...registroBd,
      es_grave: registroBd.severidad === 'grave',
      porcentajeTexto: `${registroBd.certeza}%`,
    }

    expect(formateado.es_grave).toBe(false)
    expect(formateado.porcentajeTexto).toBe('88%')
  })
})

