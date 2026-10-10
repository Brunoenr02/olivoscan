// ============================================================
// ARCHIVO: tests/integration/CP-CU19-02_integracion_metricas_dashboard.test.js
// CASO DE PRUEBA: CP-CU19-02 (Prueba de Integración)
// MODULO: Métricas y Estadísticas de Monitoreo (UC-19 / RF-008)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/dashboard/route'
import {
  USUARIO_TEST_ID,
  OTRO_USUARIO_ID,
  MOCK_DIAGNOSTICOS_BASE,
  MOCK_DIAGNOSTICOS_AJENOS,
} from '../fixtures/diagnosticos_mock'

let mockAuthUser = null
let mockAuthError = null
let mockDbAnalisis = []
let mockDbSelectError = null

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
        let filtros = {}
        const queryBuilder = {
          select: vi.fn(() => queryBuilder),
          eq: vi.fn((field, val) => {
            filtros[field] = val
            return queryBuilder
          }),
          order: vi.fn((campo, opciones) => {
            if (mockDbSelectError) {
              return Promise.resolve({ data: null, error: mockDbSelectError })
            }
            // Filtrar estrictamente por usuario_id según RLS
            const filtrados = mockDbAnalisis.filter(
              (item) => !filtros.usuario_id || item.usuario_id === filtros.usuario_id
            )
            // Ordenar desc por creado_en
            filtrados.sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en))
            return Promise.resolve({ data: filtrados, error: null })
          }),
        }
        return queryBuilder
      }),
    })),
  }
})

describe('CP-CU19-02: Consolidación de métricas en la API del Dashboard (Prueba de Integración)', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-key'

    mockAuthUser = {
      id: USUARIO_TEST_ID,
      email: 'agricultor.test@olivoscan.com',
    }
    mockAuthError = null
    // Combinar registros propios y ajenos para probar aislamiento estricto
    mockDbAnalisis = [...MOCK_DIAGNOSTICOS_BASE, ...MOCK_DIAGNOSTICOS_AJENOS]
    mockDbSelectError = null
  })

  it('1. Debe rechazar con 401 si no se envía la cabecera Authorization Bearer', async () => {
    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/No autorizado.*Bearer/i)
  })

  it('2. Debe rechazar con 401 si el token JWT es inválido o la sesión ha expirado', async () => {
    mockAuthError = { message: 'Token JWT expirado o firma corrupta' }

    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-invalido-expirado',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/Token invalido o sesion expirada/i)
  })

  it('3. Debe consolidar métricas aislando estrictamente los datos del usuario autenticado frente a otros agricultores', async () => {
    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.error).toBeNull()
    expect(json.datos).toBeDefined()

    // Solo debe contar los 5 registros de USUARIO_TEST_ID, excluyendo el ajeno ana-999
    expect(json.datos.totalAnalisis).toBe(5)
    expect(json.datos.alertasActivas).toBe(2) // ana-001 y ana-004 (severidad grave)
    expect(json.datos.ultimoAnalisis).toBeDefined()
    expect(json.datos.ultimoAnalisis.usuario_id).toBe(USUARIO_TEST_ID)
    expect(json.datos.ultimoAnalisis.id).toBe('ana-001')
  })

  it('4. Debe computar correctamente la serie temporal de 6 meses para el gráfico SVG', async () => {
    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const { datos } = await response.json()

    expect(Array.isArray(datos.datosGrafico)).toBe(true)
    expect(datos.datosGrafico.length).toBe(6)

    // Validar estructura de cada punto mensual
    datos.datosGrafico.forEach((punto) => {
      expect(punto).toHaveProperty('mes')
      expect(punto).toHaveProperty('sanas')
      expect(punto).toHaveProperty('plagas')
      expect(typeof punto.sanas).toBe('number')
      expect(typeof punto.plagas).toBe('number')
    })
  })

  it('5. Debe ordenar descendentemente el ranking de plagas más frecuentes', async () => {
    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const { datos } = await response.json()

    expect(Array.isArray(datos.plagasMasFrecuentes)).toBe(true)
    expect(datos.plagasMasFrecuentes.length).toBeGreaterThan(0)
    expect(datos.plagasMasFrecuentes.length).toBeLessThanOrEqual(5)

    // Verificar orden descendente
    for (let i = 0; i < datos.plagasMasFrecuentes.length - 1; i++) {
      expect(datos.plagasMasFrecuentes[i].cantidad).toBeGreaterThanOrEqual(
        datos.plagasMasFrecuentes[i + 1].cantidad
      )
    }
  })

  it('6. Debe responder con métricas iniciales en cero de forma resiliente si el usuario no tiene diagnósticos', async () => {
    mockDbAnalisis = [] // usuario nuevo sin registros

    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-nuevo',
      },
    })

    const response = await GET(request)
    const { datos, error } = await response.json()

    expect(response.status).toBe(200)
    expect(error).toBeNull()
    expect(datos.totalAnalisis).toBe(0)
    expect(datos.alertasActivas).toBe(0)
    expect(datos.cultivosInfectados).toBe(0)
    expect(datos.ultimoAnalisis).toBeNull()
    expect(datos.datosGrafico.length).toBe(6)
    expect(datos.plagasMasFrecuentes).toEqual([])
  })

  it('7. Debe responder con código 500 estructurado ante excepciones en Supabase', async () => {
    mockDbSelectError = { message: 'Database connection timeout', code: '57P01' }

    const request = new Request('http://localhost:3000/api/dashboard', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/Error al recuperar datos del dashboard/i)
  })
})
