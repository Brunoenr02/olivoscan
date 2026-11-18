// ============================================================
// ARCHIVO: tests/integration/CP-CU17-02_consulta_catalogo_supabase.test.js
// CASO DE PRUEBA: CP-CU17-02 (Prueba de Integración)
// MODULO: Catálogo Fitosanitario (UC-17 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/catalogo/route'

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'usr-123' } },
        error: null,
      }),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockResolvedValue({
        data: [
          { id: '1', nombre: 'Mosca del olivo', descripcion: 'Bactrocera oleae' },
          { id: '2', nombre: 'Repilo del olivo', descripcion: 'Spilocaea oleagina' },
        ],
        error: null,
      }),
    })),
  })),
}))

describe('CP-CU17-02: Consulta del catálogo desde Supabase (Prueba de Integración)', () => {
  it('1. Debe responder con HTTP 200 y la lista de plagas ordenadas alfabéticamente', async () => {
    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: { authorization: 'Bearer mock-token' },
    })
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos).toHaveLength(2)
    expect(json.datos[0].nombre).toBe('Mosca del olivo')
  })
})
