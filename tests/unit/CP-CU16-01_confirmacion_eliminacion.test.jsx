// ============================================================
// ARCHIVO: tests/unit/CP-CU16-01_confirmacion_eliminacion.test.jsx
// CASO DE PRUEBA: CP-CU16-01 (Prueba Unitaria)
// MODULO: Historial y Eliminación de Registros (UC-16 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, act, renderHook } from '@testing-library/react'
import HistorialLista from '@/components/historial/HistorialLista'
import { useHistorial } from '@/hooks/useHistorial'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: vi.fn(),
    },
  },
}))

describe('CP-CU16-01: Validación de confirmación y permisos de eliminación (Prueba Unitaria)', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('1. Componente HistorialLista — Modal de Confirmación y Cancelación', () => {
    it('debe abrir el modal de confirmación al hacer clic en el botón de eliminar', () => {
      const mockEliminar = vi.fn()
      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
          onEliminar={mockEliminar}
        />
      )

      const botonEliminar = screen.getByTitle('Eliminar del historial')
      expect(botonEliminar).toBeInTheDocument()

      fireEvent.click(botonEliminar)

      expect(screen.getByText('¿Eliminar Diagnóstico?')).toBeInTheDocument()
      expect(
        screen.getByText(/¿Está seguro de que desea eliminar este diagnóstico del historial\? Esta acción no se puede deshacer/i)
      ).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Eliminar' })).toBeInTheDocument()
      expect(mockEliminar).not.toHaveBeenCalled()
    })

    it('debe cancelar la eliminación y cerrar el modal al pulsar "Cancelar" sin invocar el callback', () => {
      const mockEliminar = vi.fn()
      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
          onEliminar={mockEliminar}
        />
      )

      fireEvent.click(screen.getByTitle('Eliminar del historial'))
      expect(screen.getByText('¿Eliminar Diagnóstico?')).toBeInTheDocument()

      const botonCancelar = screen.getByRole('button', { name: 'Cancelar' })
      fireEvent.click(botonCancelar)

      expect(screen.queryByText('¿Eliminar Diagnóstico?')).not.toBeInTheDocument()
      expect(mockEliminar).not.toHaveBeenCalled()
    })

    it('debe confirmar la eliminación y llamar al callback con el ID seleccionado al pulsar "Eliminar"', () => {
      const mockEliminar = vi.fn()
      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
          onEliminar={mockEliminar}
        />
      )

      fireEvent.click(screen.getByTitle('Eliminar del historial'))
      const botonConfirmar = screen.getByRole('button', { name: 'Eliminar' })
      fireEvent.click(botonConfirmar)

      expect(mockEliminar).toHaveBeenCalledTimes(1)
      expect(mockEliminar).toHaveBeenCalledWith('ana-001')
      expect(screen.queryByText('¿Eliminar Diagnóstico?')).not.toBeInTheDocument()
    })
  })

  describe('2. Hook useHistorial — Lógica de Cliente y Fail Fast', () => {
    it('debe rechazar inmediatamente con error si idAnalisis es nulo o inválido (Fail Fast)', async () => {
      const { result } = renderHook(() => useHistorial())

      let error1 = null
      await act(async () => {
        try {
          await result.current.eliminarAnalisis(null)
        } catch (e) {
          error1 = e
        }
      })
      expect(error1?.message).toBe('Identificador de análisis inválido o no proporcionado.')
      expect(result.current.errorHistorial).toBe('Identificador de análisis inválido o no proporcionado.')

      let error2 = null
      await act(async () => {
        try {
          await result.current.eliminarAnalisis('')
        } catch (e) {
          error2 = e
        }
      })
      expect(error2?.message).toBe('Identificador de análisis inválido o no proporcionado.')
    })

    it('debe rechazar con error si no existe una sesión activa de Supabase', async () => {
      supabase.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: null,
      })

      const { result } = renderHook(() => useHistorial())

      let errorSesion = null
      await act(async () => {
        try {
          await result.current.eliminarAnalisis('ana-001')
        } catch (e) {
          errorSesion = e
        }
      })
      expect(errorSesion?.message).toBe('Debe iniciar sesión para realizar esta operación.')
      expect(result.current.errorHistorial).toBe('Debe iniciar sesión para realizar esta operación.')
    })

    it('debe procesar la eliminación exitosa y actualizar el estado local de la lista', async () => {
      supabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            access_token: 'fake-token-jwt',
            user: { id: 'usr-001' },
          },
        },
        error: null,
      })

      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          datos: { id: 'ana-001' },
          error: null,
        }),
      })

      const { result } = renderHook(() => useHistorial())

      await act(async () => {
        await result.current.eliminarAnalisis('ana-001')
      })

      expect(global.fetch).toHaveBeenCalledWith('/api/historial?id=ana-001', {
        method: 'DELETE',
        headers: {
          Authorization: 'Bearer fake-token-jwt',
        },
      })
      expect(result.current.errorHistorial).toBeNull()
      expect(result.current.cargando).toBe(false)
    })

    it('debe capturar errores devueltos por el endpoint DELETE y registrar el mensaje', async () => {
      supabase.auth.getSession.mockResolvedValue({
        data: {
          session: {
            access_token: 'fake-token-jwt',
            user: { id: 'usr-001' },
          },
        },
        error: null,
      })

      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          datos: null,
          error: 'No se puede eliminar un registro que no le pertenece.',
        }),
      })

      const { result } = renderHook(() => useHistorial())

      let errorApi = null
      await act(async () => {
        try {
          await result.current.eliminarAnalisis('ana-002')
        } catch (e) {
          errorApi = e
        }
      })
      expect(errorApi?.message).toBe('No se puede eliminar un registro que no le pertenece.')
      expect(result.current.errorHistorial).toBe('No se puede eliminar un registro que no le pertenece.')
    })
  })
})
