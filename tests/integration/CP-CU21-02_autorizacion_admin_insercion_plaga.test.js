// ============================================================
// ARCHIVO: tests/integration/CP-CU21-02_autorizacion_admin_insercion_plaga.test.js
// CASO DE PRUEBA: CP-CU21-02 (Prueba de Integración)
// MODULO: Gestión y Alta de Plagas (UC-21 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/catalogo/route'

let mockRol = 'agricultor'

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({
        data: { user: { id: 'usr-admin-007' } },
        error: null,
      }),
    },
    from: vi.fn((table) => {
      if (table === 'usuarios') {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({
                data: { id: 'usr-admin-007', rol: mockRol },
                error: null,
              }),
            })),
          })),
        }
      }
      return {
        insert: vi.fn(() => ({
          select: vi.fn(() => ({
            single: vi.fn().mockResolvedValue({
              data: { id: 'new-plaga-1', nombre: 'Barrenillo' },
              error: null,
            }),
          })),
        })),
      }
    }),
  })),
}))

describe('CP-CU21-02: Autorización Admin e inserción de nueva plaga (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRol = 'agricultor'
  })

  it('1. Debe rechazar con HTTP 403 si el usuario autenticado no posee rol de admin', async () => {
    mockRol = 'agricultor'

    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'POST',
      headers: { authorization: 'Bearer jwt-agricultor' },
      body: JSON.stringify({ nombre: 'Nueva Plaga' }),
    })

    const response = await POST(request)
    expect(response.status).toBe(403)
  })

  it('2. Debe permitir inserción con HTTP 201 cuando el usuario es admin y los datos son completos', async () => {
    mockRol = 'admin'

    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'POST',
      headers: { authorization: 'Bearer jwt-admin' },
      body: JSON.stringify({
        nombre: 'Barrenillo del olivo',
        descripcion: 'Coleóptero barrenador',
        sintomas: 'Orificios en ramas',
        condiciones: 'Leña acumulada',
        tratamiento_quimico: 'Piretroides',
        tratamiento_organico: 'Leña cebo',
      }),
    })

    const response = await POST(request)
    expect([200, 201]).toContain(response.status)
  })
})

