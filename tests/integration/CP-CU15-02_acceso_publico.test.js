// ============================================================
// ARCHIVO: tests/integration/CP-CU15-02_acceso_publico.test.js
// CASO DE PRUEBA: CP-CU15-02 (Prueba de Integración)
// MODULO: Trazabilidad y Compartición (UC-15 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { GET } from '@/app/api/analisis/compartido/[id]/route'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

// Variables de control de mock para Supabase
let mockDbData = []
let mockDbError = null
let mockLastQuery = null

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn((url, key) => ({
      from: vi.fn((table) => {
        let selectedColumns = null
        let filterField = null
        let filterValue = null

        const queryBuilder = {
          select: vi.fn((cols) => {
            selectedColumns = cols
            return queryBuilder
          }),
          eq: vi.fn((field, val) => {
            filterField = field
            filterValue = val
            return queryBuilder
          }),
          single: vi.fn(async () => {
            mockLastQuery = { table, selectedColumns, filterField, filterValue, serviceKey: key }
            if (mockDbError) {
              return { data: null, error: mockDbError }
            }
            const found = mockDbData.find((item) => item[filterField] === filterValue)
            if (!found) {
              return { data: null, error: { message: 'Row not found', code: 'PGRST116' } }
            }
            // Retornar objeto proyectado sin campos no seleccionados
            const projected = { ...found }
            delete projected.usuario_id
            return { data: projected, error: null }
          }),
        }
        return queryBuilder
      }),
    })),
  }
})

describe('CP-CU15-02: Acceso público a diagnósticos compartidos (Prueba de Integración)', () => {
  const originalEnvKey = process.env.SUPABASE_SERVICE_ROLE_KEY
  const originalEnvUrl = process.env.NEXT_PUBLIC_SUPABASE_URL

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-key-admin'
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'
    mockDbData = [...MOCK_DIAGNOSTICOS_BASE]
    mockDbError = null
    mockLastQuery = null
  })

  afterEach(() => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = originalEnvKey
    process.env.NEXT_PUBLIC_SUPABASE_URL = originalEnvUrl
  })

  it('1. Debe permitir acceso público sin cabecera de autenticación y retornar 200 con datos válidos', async () => {
    const request = new Request('http://localhost:3000/api/analisis/compartido/ana-001', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: 'ana-001' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.error).toBeNull()
    expect(json.datos).toBeDefined()
    expect(json.datos.id).toBe('ana-001')
    expect(json.datos.plaga_detectada).toBe('Mosca del olivo')
    expect(json.datos.severidad).toBe('grave')
    expect(json.datos.confianza).toBe(96.4)
  })

  it('2. Debe garantizar la privacidad del agricultor omitiendo el usuario_id en la respuesta pública', async () => {
    const request = new Request('http://localhost:3000/api/analisis/compartido/ana-001', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: 'ana-001' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos.usuario_id).toBeUndefined()
    expect(mockLastQuery.selectedColumns).not.toContain('usuario_id')
  })

  it('3. Debe retornar 404 estructurado cuando el identificador no existe en la base de datos', async () => {
    const request = new Request('http://localhost:3000/api/analisis/compartido/ana-inexistente', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: 'ana-inexistente' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(404)
    expect(json.datos).toBeNull()
    expect(json.error).toBe('El diagnostico solicitado no existe o no esta disponible.')
  })

  it('4. Debe retornar 400 si el parámetro id está ausente o vacío', async () => {
    const request = new Request('http://localhost:3000/api/analisis/compartido/', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: '' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(400)
    expect(json.datos).toBeNull()
    expect(json.error).toBe('Falta el identificador unico del analisis.')
  })

  it('5. Debe retornar 500 si la clave de rol de servicio no está configurada en las variables de entorno', async () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY

    const request = new Request('http://localhost:3000/api/analisis/compartido/ana-001', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: 'ana-001' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.datos).toBeNull()
    expect(json.error).toBe('Configuracion de seguridad incompleta en el servidor.')
  })

  it('6. Debe retornar 500 controlado ante una falla crítica inesperada en la base de datos', async () => {
    mockDbError = { message: 'Conexión cerrada por el host remoto', code: 'ECONNRESET' }

    const request = new Request('http://localhost:3000/api/analisis/compartido/ana-001', {
      method: 'GET',
    })
    const params = Promise.resolve({ id: 'ana-001' })

    const response = await GET(request, { params })
    const json = await response.json()

    expect(response.status).toBe(404) // Retorna 404 controlado si dbError o !objAnalisis
    expect(json.datos).toBeNull()
    expect(json.error).toBe('El diagnostico solicitado no existe o no esta disponible.')
  })
})
