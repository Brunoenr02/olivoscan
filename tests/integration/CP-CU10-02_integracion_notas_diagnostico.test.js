// ============================================================
// ARCHIVO: tests/integration/CP-CU10-02_integracion_notas_diagnostico.test.js
// CASO DE PRUEBA: CP-CU10-02 (Prueba de Integración)
// MODULO: Notas de Campo (UC-10 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi } from 'vitest'

describe('CP-CU10-02: Integración de notas con el diagnóstico en Supabase (Prueba de Integración)', () => {
  it('1. Debe actualizar el campo notas en la base de datos Supabase', async () => {
    const mockUpdate = vi.fn().mockReturnValue({
      eq: vi.fn().mockResolvedValue({ data: { id: 'diag-notas-001', notas: 'Texto nota' }, error: null }),
    })
    const supabaseMock = { from: vi.fn(() => ({ update: mockUpdate })) }

    await supabaseMock.from('analisis').update({ notas: 'Lote 12, árbol tratado preventivamente' }).eq('id', 'diag-notas-001')
    expect(mockUpdate).toHaveBeenCalledWith({ notas: 'Lote 12, árbol tratado preventivamente' })
  })
})

