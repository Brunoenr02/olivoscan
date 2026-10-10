// ============================================================
// ARCHIVO: tests/integration/CP-CU12-02_consulta_supabase.test.js
// CASO DE PRUEBA: CP-CU12-02 (Prueba de Integración)
// MODULO: Historial Fitosanitario (UC-12 / RF-005)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/historial/route'
import {
  USUARIO_TEST_ID,
  OTRO_USUARIO_ID,
  MOCK_DIAGNOSTICOS_BASE,
  MOCK_DIAGNOSTICOS_AJENOS,
  generarDiagnosticosSinteticos,
} from '../fixtures/diagnosticos_mock'

// Mock de @supabase/supabase-js para controlar el comportamiento del backend
let mockAuthUser = null
let mockAuthError = null
let mockDbData = []
let mockDbError = null

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn(() => ({
      auth: {
        getUser: vi.fn(async () => {
          if (mockAuthError) return { data: { user: null }, error: mockAuthError }
          return { data: { user: mockAuthUser }, error: null }
        }),
      },
      from: vi.fn((tabla) => {
        let filtroUsuario = null
        let ordenCampo = null
        let ordenAscendente = true

        const queryBuilder = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn((campo, valor) => {
            if (campo === 'usuario_id') filtroUsuario = valor
            return queryBuilder
          }),
          order: vi.fn((campo, { ascending } = {}) => {
            ordenCampo = campo
            ordenAscendente = ascending
            return queryBuilder
          }),
          then: (resolve) => {
            if (mockDbError) {
              resolve({ data: null, error: mockDbError })
              return
            }
            // Filtrar respetando el aislamiento por usuario (RLS simulado)
            let datos = mockDbData.filter((item) =>
              filtroUsuario ? item.usuario_id === filtroUsuario : true
            )
            // Ordenamiento cronológico
            if (ordenCampo === 'creado_en') {
              datos = [...datos].sort((a, b) => {
                const diff = new Date(b.creado_en) - new Date(a.creado_en)
                return ordenAscendente ? -diff : diff
              })
            }
            resolve({ data: datos, error: null })
          },
        }
        return queryBuilder
      }),
    })),
  }
})

describe('CP-CU12-02: Consulta paginada del historial en Supabase (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockAuthUser = { id: USUARIO_TEST_ID, email: 'agricultor.test@olivoscan.com' }
    mockAuthError = null
    mockDbData = [...MOCK_DIAGNOSTICOS_BASE, ...MOCK_DIAGNOSTICOS_AJENOS]
    mockDbError = null
  })

  it('1. Debe rechazar con 401 si no se envía la cabecera Authorization', async () => {
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {},
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/No autorizado. Se requiere token Bearer/i)
  })

  it('2. Debe rechazar con 401 si el formato del token no es Bearer', async () => {
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Basic token-invalido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
  })

  it('3. Debe rechazar con 401 si el token ha expirado o es inválido en Supabase Auth', async () => {
    mockAuthError = new Error('JWT expired')
    mockAuthUser = null

    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-expirado-xyz',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.error).toMatch(/Token invalido o sesion expirada/i)
  })

  it('4. Debe retornar únicamente diagnósticos del usuario autenticado (Aislamiento RLS)', async () => {
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-valido-usr-test',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.error).toBeNull()
    expect(Array.isArray(json.datos)).toBe(true)
    expect(json.datos.length).toBe(MOCK_DIAGNOSTICOS_BASE.length)

    // Verificar que TODOS los registros pertenecen a USUARIO_TEST_ID y NINGUNO al usuario ajeno
    expect(json.datos.every((d) => d.usuario_id === USUARIO_TEST_ID)).toBe(true)
    expect(json.datos.some((d) => d.usuario_id === OTRO_USUARIO_ID)).toBe(false)
  })

  it('5. Debe respetar el aislamiento si consulta otro usuario con su propio token', async () => {
    mockAuthUser = { id: OTRO_USUARIO_ID, email: 'otro.agricultor@olivoscan.com' }

    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-otro-usuario',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos.length).toBe(MOCK_DIAGNOSTICOS_AJENOS.length)
    expect(json.datos[0].usuario_id).toBe(OTRO_USUARIO_ID)
    expect(json.datos.some((d) => d.usuario_id === USUARIO_TEST_ID)).toBe(false)
  })

  it('6. Debe retornar los diagnósticos en orden cronológico descendente (creado_en DESC)', async () => {
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    const fechas = json.datos.map((d) => new Date(d.creado_en).getTime())
    for (let i = 0; i < fechas.length - 1; i++) {
      expect(fechas[i]).toBeGreaterThanOrEqual(fechas[i + 1])
    }
  })

  it('7. Debe soportar la consulta de un volumen de 300 diagnósticos de prueba', async () => {
    const dataset300 = generarDiagnosticosSinteticos(300, USUARIO_TEST_ID)
    mockDbData = dataset300

    const tInicio = performance.now()
    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-dataset-300',
      },
    })

    const response = await GET(request)
    const tFin = performance.now()
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos).toHaveLength(300)
    expect(tFin - tInicio).toBeLessThan(500) // Procesamiento interno < 500ms
  })

  it('8. Debe retornar 500 estructurado si ocurre un fallo en la base de datos de Supabase', async () => {
    mockDbError = { message: 'Database connection timeout', code: 'PGRST000' }

    const request = new Request('http://localhost:3000/api/historial', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/Error al recuperar el historial de analisis de la base de datos/i)
  })
})
