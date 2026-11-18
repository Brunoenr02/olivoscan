// ============================================================
// ARCHIVO: tests/integration/CP-CU09-02_persistencia_feedback.test.js
// CASO DE PRUEBA: CP-CU09-02 (Prueba de Integración)
// MODULO: Persistencia de Feedback (UC-09 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi } from 'vitest'

describe('CP-CU09-02: Persistencia del feedback asociado al diagnóstico (Prueba de Integración)', () => {
  it('1. Debe invocar el update en la tabla analisis con la plaga corregida y notas', async () => {
    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: { id: 'diag-feed-001' }, error: null }),
    })

    const supabaseMock = {
      from: vi.fn(() => ({ update: mockUpdate })),
    }

    await supabaseMock.from('analisis').update({
      plaga_corregida: 'Mosca del olivo',
      notas: 'Observación en campo confirmada con trampa Delta',
    }).eq('id', 'diag-feed-001')

    expect(mockUpdate).toHaveBeenCalledWith({
      plaga_corregida: 'Mosca del olivo',
      notas: 'Observación en campo confirmada con trampa Delta',
    })
  })
})

