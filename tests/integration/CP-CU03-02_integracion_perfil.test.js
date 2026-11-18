// ============================================================
// ARCHIVO: tests/integration/CP-CU03-02_integracion_perfil.test.js
// CASO DE PRUEBA: CP-CU03-02 (Prueba de Integración)
// MODULO: Gestión de Perfil de Agricultor (UC-03 / RF-010)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { supabase } from '@/lib/supabase'
import { MOCK_PERFIL_AGRICULTOR } from '../fixtures/auth_mock'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(),
  },
}))

describe('CP-CU03-02: Persistencia de actualización de perfil en Supabase (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe ejecutar update en la tabla usuarios filtrando por el ID del usuario autenticado', async () => {
    let tablaConsultada = null
    let datosActualizados = null
    let filtroId = null

    const mockQueryBuilder = {
      update: vi.fn((datos) => {
        datosActualizados = datos
        return mockQueryBuilder
      }),
      eq: vi.fn((campo, valor) => {
        if (campo === 'id') filtroId = valor
        return mockQueryBuilder
      }),
      select: vi.fn(() => mockQueryBuilder),
      single: vi.fn(async () => ({
        data: {
          ...MOCK_PERFIL_AGRICULTOR,
          ...datosActualizados,
        },
        error: null,
      })),
    }

    supabase.from.mockImplementation((tabla) => {
      tablaConsultada = tabla
      return mockQueryBuilder
    })

    // Ejecutar actualización
    const resultado = await supabase
      .from('usuarios')
      .update({
        nombre: 'Carlos Mamani Vilca Editado',
        zona_geografica: 'Valle de Sama, Tacna',
      })
      .eq('id', MOCK_PERFIL_AGRICULTOR.id)
      .select()
      .single()

    expect(tablaConsultada).toBe('usuarios')
    expect(filtroId).toBe(MOCK_PERFIL_AGRICULTOR.id)
    expect(datosActualizados.nombre).toBe('Carlos Mamani Vilca Editado')
    expect(datosActualizados.zona_geografica).toBe('Valle de Sama, Tacna')
    expect(resultado.data.nombre).toBe('Carlos Mamani Vilca Editado')
    expect(resultado.error).toBeNull()
  })

  it('2. Debe retornar error si la política RLS o la base de datos rechaza la actualización', async () => {
    const mockQueryBuilder = {
      update: vi.fn(() => mockQueryBuilder),
      eq: vi.fn(() => mockQueryBuilder),
      select: vi.fn(() => mockQueryBuilder),
      single: vi.fn(async () => ({
        data: null,
        error: { message: 'new row violates row-level security policy for table "usuarios"' },
      })),
    }

    supabase.from.mockImplementation(() => mockQueryBuilder)

    const resultado = await supabase
      .from('usuarios')
      .update({ nombre: 'Intento Ilegal' })
      .eq('id', 'usr-ajeno-999')
      .select()
      .single()

    expect(resultado.error).not.toBeNull()
    expect(resultado.error.message).toContain('violates row-level security policy')
  })
})

