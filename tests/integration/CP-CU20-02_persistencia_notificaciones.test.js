// ============================================================
// ARCHIVO: tests/integration/CP-CU20-02_persistencia_notificaciones.test.js
// CASO DE PRUEBA: CP-CU20-02 (Prueba de Integración)
// MODULO: Gestión de Notificaciones (UC-20 / RF-007, RF-008)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET, PUT } from '@/app/api/notificaciones/route'

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'usr-tacna-101' } },
        error: null,
      }),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          order: vi.fn().mockResolvedValue({
            data: [{ id: 'notif-1', titulo: 'Alerta Estacional', leida: false }],
            error: null,
          }),
        })),
      })),
      update: vi.fn(() => ({
        eq: vi.fn(() => ({
          eq: vi.fn().mockResolvedValue({
            data: [{ id: 'notif-1', leida: true }],
            error: null,
          }),
        })),
      })),
    })),
  })),
}))

describe('CP-CU20-02: Persistencia y consulta de notificaciones en Supabase (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe rechazar con HTTP 401 si no hay token Bearer', async () => {
    const request = new Request('http://localhost:3000/api/notificaciones', { method: 'GET' })
    const response = await GET(request)
    expect(response.status).toBe(401)
  })

  it('2. Debe retornar la lista de notificaciones con HTTP 200 al enviar token válido', async () => {
    const request = new Request('http://localhost:3000/api/notificaciones', {
      method: 'GET',
      headers: { authorization: 'Bearer mock-jwt' },
    })
    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos).toBeDefined()
  })
})

