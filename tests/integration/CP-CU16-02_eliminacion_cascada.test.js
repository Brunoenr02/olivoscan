// ============================================================
// ARCHIVO: tests/integration/CP-CU16-02_eliminacion_cascada.test.js
// CASO DE PRUEBA: CP-CU16-02 (Prueba de Integración)
// MODULO: Historial y Eliminación de Registros (UC-16 / RF-006)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { DELETE } from '@/app/api/historial/route'
import {
  USUARIO_TEST_ID,
  OTRO_USUARIO_ID,
  MOCK_DIAGNOSTICOS_BASE,
  MOCK_DIAGNOSTICOS_AJENOS,
} from '../fixtures/diagnosticos_mock'
import * as cloudinaryModule from '@/lib/cloudinary'

// Control de mocks de backend
let mockAuthUser = null
let mockAuthError = null
let mockDbRows = []
let mockDbDeleteError = null
let mockCloudinaryImagenesEliminadas = []

vi.mock('@/lib/cloudinary', () => ({
  eliminarImagen: vi.fn(async (url) => {
    mockCloudinaryImagenesEliminadas.push(url)
    return true
  }),
}))

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn((url, key, options) => {
      // Si options tiene global.headers.Authorization, es el cliente de usuario
      const esClienteAdmin = !options?.global?.headers?.Authorization

      return {
        auth: {
          getUser: vi.fn(async () => {
            if (mockAuthError) return { data: { user: null }, error: mockAuthError }
            return { data: { user: mockAuthUser }, error: null }
          }),
        },
        from: vi.fn((tabla) => {
          let filtros = {}
          let selectColumns = null

          const queryBuilder = {
            select: vi.fn((cols) => {
              selectColumns = cols
              return queryBuilder
            }),
            eq: vi.fn((campo, valor) => {
              filtros[campo] = valor
              return queryBuilder
            }),
            single: vi.fn(async () => {
              const fila = mockDbRows.find(
                (item) =>
                  (!filtros.id || item.id === filtros.id) &&
                  (!filtros.usuario_id || item.usuario_id === filtros.usuario_id)
              )
              if (!fila) {
                return { data: null, error: { message: 'Row not found', code: 'PGRST116' } }
              }
              return { data: { imagen_url: fila.imagen_url }, error: null }
            }),
            delete: vi.fn(() => queryBuilder),
            then: (resolve) => {
              if (mockDbDeleteError) {
                resolve({ data: null, error: mockDbDeleteError })
                return
              }
              const antes = mockDbRows.length
              mockDbRows = mockDbRows.filter(
                (item) =>
                  !(
                    (!filtros.id || item.id === filtros.id) &&
                    (!filtros.usuario_id || item.usuario_id === filtros.usuario_id)
                  )
              )
              resolve({ data: null, error: null })
            },
          }
          return queryBuilder
        }),
      }
    }),
  }
})

describe('CP-CU16-02: Eliminación de registro y relaciones asociadas (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-admin'
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-key'
    
    mockAuthUser = { id: USUARIO_TEST_ID, email: 'agricultor.test@olivoscan.com' }
    mockAuthError = null
    mockDbRows = JSON.parse(JSON.stringify([...MOCK_DIAGNOSTICOS_BASE, ...MOCK_DIAGNOSTICOS_AJENOS]))
    mockDbDeleteError = null
    mockCloudinaryImagenesEliminadas = []
  })

  it('1. Debe rechazar con 401 si no se envía la cabecera Authorization', async () => {
    const request = new Request('http://localhost:3000/api/historial?id=ana-001', {
      method: 'DELETE',
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/No autorizado. Se requiere token Bearer/i)
  })

  it('2. Debe rechazar con 401 si el token JWT es inválido o ha expirado', async () => {
    mockAuthError = new Error('JWT expired')

    const request = new Request('http://localhost:3000/api/historial?id=ana-001', {
      method: 'DELETE',
      headers: {
        authorization: 'Bearer token-invalido',
      },
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.error).toMatch(/Token invalido o sesion expirada/i)
  })

  it('3. Debe rechazar con 400 si el parámetro de consulta "id" está ausente', async () => {
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'DELETE',
      headers: {
        authorization: 'Bearer token-valido',
      },
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(400)
    expect(json.error).toMatch(/Falta el identificador unico del analisis/i)
  })

  it('4. Debe impedir que un usuario elimine un diagnóstico de otro agricultor (Aislamiento)', async () => {
    // Intentar eliminar ana-999 que pertenece a OTRO_USUARIO_ID
    const request = new Request('http://localhost:3000/api/historial?id=ana-999', {
      method: 'DELETE',
      headers: {
        authorization: 'Bearer token-valido-usr-test',
      },
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(404)
    expect(json.error).toMatch(/no existe o no pertenece al usuario/i)

    // Verificar que el registro ajeno NO fue eliminado de la base de datos
    const registroAjeno = mockDbRows.find((r) => r.id === 'ana-999')
    expect(registroAjeno).toBeDefined()
    expect(registroAjeno.usuario_id).toBe(OTRO_USUARIO_ID)
    expect(mockCloudinaryImagenesEliminadas).toHaveLength(0)
  })

  it('5. Debe eliminar correctamente el registro propio y su imagen en Cloudinary', async () => {
    const idPropio = 'ana-001'
    const diagABorrar = mockDbRows.find((r) => r.id === idPropio)
    const urlImagenEsperada = diagABorrar.imagen_url

    const request = new Request(`http://localhost:3000/api/historial?id=${idPropio}`, {
      method: 'DELETE',
      headers: {
        authorization: 'Bearer token-valido-usr-test',
      },
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.error).toBeNull()
    expect(json.datos.id).toBe(idPropio)

    // Verificar que la imagen fue enviada a eliminar a Cloudinary
    expect(mockCloudinaryImagenesEliminadas).toContain(urlImagenEsperada)

    // Verificar que el registro ya NO existe en la base de datos
    expect(mockDbRows.find((r) => r.id === idPropio)).toBeUndefined()
  })

  it('6. Debe retornar 500 controlado si ocurre un error inesperado al eliminar en la base de datos', async () => {
    mockDbDeleteError = { message: 'Database lock timeout', code: 'PGRST500' }

    const request = new Request('http://localhost:3000/api/historial?id=ana-002', {
      method: 'DELETE',
      headers: {
        authorization: 'Bearer token-valido-usr-test',
      },
    })

    const response = await DELETE(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/Error al eliminar el analisis de la base de datos/i)
  })
})
