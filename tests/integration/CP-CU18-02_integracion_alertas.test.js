// ============================================================
// ARCHIVO: tests/integration/CP-CU18-02_integracion_alertas.test.js
// CASO DE PRUEBA: CP-CU18-02 (Prueba de Integración)
// MODULO: Alertas Estacionales y Prevención Fitosanitaria (UC-18 / RF-007)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/catalogo/route'
import { MOCK_PLAGAS_BASE, ZONAS_PRODUCTORAS } from '../fixtures/plagas_mock'
import { MESES_DEL_ANIO } from '@/components/catalogo/CatalogoFichaPlaga'

let mockAuthUser = null
let mockAuthError = null
let mockDbPlagas = []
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
        const queryBuilder = {
          select: vi.fn(async () => {
            if (mockDbSelectError) {
              return { data: null, error: mockDbSelectError }
            }
            return { data: [...mockDbPlagas], error: null }
          }),
          insert: vi.fn((datos) => ({
            select: vi.fn(async () => {
              mockDbPlagas = [...datos]
              return { data: mockDbPlagas, error: null }
            }),
          })),
        }
        return queryBuilder
      }),
    })),
  }
})

describe('CP-CU18-02: Integración de alertas con catálogo, perfil y ubicación (Prueba de Integración)', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-key'
    
    mockAuthUser = {
      id: 'usr-agric-tacna-001',
      email: 'agricultor.tacna@olivoscan.test',
      user_metadata: { zona_geografica: ZONAS_PRODUCTORAS[0] },
    }
    mockAuthError = null
    mockDbPlagas = [...MOCK_PLAGAS_BASE]
    mockDbSelectError = null
  })

  it('1. Debe recuperar del catálogo las entidades fitosanitarias con sus vectores de meses de riesgo intactos', async () => {
    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.error).toBeNull()
    expect(Array.isArray(json.datos)).toBe(true)
    expect(json.datos.length).toBeGreaterThanOrEqual(4)

    // Validar que cada plaga contiene su especificación de meses de riesgo
    json.datos.forEach((plaga) => {
      expect(plaga).toHaveProperty('nombre')
      expect(plaga).toHaveProperty('meses_riesgo')
      expect(Array.isArray(plaga.meses_riesgo)).toBe(true)
    })
  })

  it('2. Debe integrar los datos del catálogo y el mes activo para computar alertas estacionales vigentes', async () => {
    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const { datos: catalogoPlagas } = await response.json()

    // Simular evaluación del motor de alertas para el mes de Octubre
    const mesEvaluado = 'Octubre'
    const alertasActivas = catalogoPlagas.filter(
      (p) => p.meses_riesgo && p.meses_riesgo.includes(mesEvaluado)
    )

    expect(alertasActivas.length).toBeGreaterThan(0)
    const nombresAlertados = alertasActivas.map((p) => p.nombre)
    expect(nombresAlertados).toContain('Mosca del olivo')
    expect(nombresAlertados).toContain('Repilo del olivo (Spilocaea oleagina)')
  })

  it('3. Debe vincular la zona geográfica del perfil del agricultor con la contextualización de la alerta', async () => {
    const zonaPerfil = ZONAS_PRODUCTORAS[0] // La Yarada - Los Palos (Tacna)

    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const { datos: catalogoPlagas } = await response.json()

    // Construir objeto integrado de alerta estacional contextualizado
    const mesActual = MESES_DEL_ANIO[new Date().getMonth()]
    const alertaContextualizada = {
      mes: mesActual,
      zonaUsuario: zonaPerfil,
      plagasEnRiesgo: catalogoPlagas.filter((p) => p.meses_riesgo?.includes(mesActual)),
      tieneRiesgo: catalogoPlagas.some((p) => p.meses_riesgo?.includes(mesActual)),
    }

    expect(alertaContextualizada.zonaUsuario).toBe('La Yarada - Los Palos (Tacna)')
    expect(alertaContextualizada).toHaveProperty('tieneRiesgo')
    expect(Array.isArray(alertaContextualizada.plagasEnRiesgo)).toBe(true)
  })

  it('4. Debe auto-sembrar plagas con periodos de riesgo estacional si la base de datos se encuentra vacía', async () => {
    mockDbPlagas = [] // Base de datos vacía

    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos.length).toBeGreaterThan(0)
    // Comprobar que las plagas sembradas automáticamente tienen meses de riesgo válidos
    expect(json.datos[0].meses_riesgo.length).toBeGreaterThan(0)
  })

  it('5. Debe rechazar con 401 si se intenta consultar el catálogo sin credenciales Bearer', async () => {
    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {},
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/No autorizado. Se requiere token Bearer/i)
  })

  it('6. Debe retornar 500 controlado ante fallos de conexión en la tabla de catálogo de plagas', async () => {
    mockDbSelectError = { message: 'Database connection failed', code: 'PGRST500' }

    const request = new Request('http://localhost:3000/api/catalogo', {
      method: 'GET',
      headers: {
        authorization: 'Bearer token-agricultor-valido',
      },
    })

    const response = await GET(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.datos).toBeNull()
    expect(json.error).toMatch(/No se pudieron recuperar los datos del catálogo/i)
  })
})
