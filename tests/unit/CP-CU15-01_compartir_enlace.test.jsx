// ============================================================
// ARCHIVO: tests/unit/CP-CU15-01_compartir_enlace.test.jsx
// CASO DE PRUEBA: CP-CU15-01 (Prueba Unitaria)
// MODULO: Trazabilidad y Compartición (UC-15 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React, { Suspense } from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import HistorialLista from '@/components/historial/HistorialLista'
import ClsCompartidoPage from '@/app/analisis/compartido/[id]/page'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

describe('CP-CU15-01: Generación y validación del enlace de compartición (Prueba Unitaria)', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
  })

  describe('1. Componente HistorialLista — Copiado y Feedback de Enlace', () => {
    it('debe construir la URL compartida y copiarla en el portapapeles', async () => {
      let textoCopiado = null
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn((texto) => {
            textoCopiado = texto
            return Promise.resolve()
          }),
        },
      })

      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
        />
      )

      const botonCompartir = screen.getByTitle('Copiar enlace para compartir')
      expect(botonCompartir).toBeInTheDocument()

      await act(async () => {
        fireEvent.click(botonCompartir)
      })

      expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1)
      expect(textoCopiado).toContain('/analisis/compartido/ana-001')
      expect(screen.getByText('¡Copiado!')).toBeInTheDocument()
    })

    it('debe manejar gracefully si el portapapeles falla sin quebrar la interfaz', async () => {
      Object.assign(navigator, {
        clipboard: {
          writeText: vi.fn(() => Promise.reject(new Error('Permiso denegado por el navegador'))),
        },
      })

      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
        />
      )

      const botonCompartir = screen.getByTitle('Copiar enlace para compartir')

      await act(async () => {
        fireEvent.click(botonCompartir)
      })

      expect(screen.queryByText('¡Copiado!')).not.toBeInTheDocument()
    })
  })

  describe('2. Componente ClsCompartidoPage — Manejo de ID no disponible', () => {
    it('debe renderizar la pantalla de error cuando el diagnóstico compartido no existe (404)', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          datos: null,
          error: 'El diagnóstico solicitado no existe o ha sido retirado por su propietario.',
        }),
      })

      const paramsPromise = Promise.resolve({ id: 'id-inexistente-999' })
      paramsPromise.status = 'fulfilled'
      paramsPromise.value = { id: 'id-inexistente-999' }

      await act(async () => {
        render(
          <Suspense fallback={<div>Cargando params...</div>}>
            <ClsCompartidoPage params={paramsPromise} />
          </Suspense>
        )
      })

      await waitFor(() => {
        expect(screen.getByText('Reporte no disponible')).toBeInTheDocument()
      })

      expect(
        screen.getByText(/El diagnóstico solicitado no existe o ha sido retirado por su propietario/i)
      ).toBeInTheDocument()
      expect(screen.getByRole('link', { name: /Registrarse en OlivoScan/i })).toBeInTheDocument()
    })

    it('debe renderizar la vista pública completa cuando el ID es válido', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          datos: {
            id: 'ana-001',
            imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d',
            plaga_detectada: 'Mosca del olivo',
            plaga_corregida: null,
            severidad: 'grave',
            confianza: 96.4,
            descripcion: 'Puntuaciones en la epidermis del fruto.',
            notas: 'Zona norte cerca al canal.',
            recomendacion: 'Tratamiento con spinosad.',
            modelo_version: 'OlivoScan-YOLO-v1',
          },
          error: null,
        }),
      })

      const paramsPromise = Promise.resolve({ id: 'ana-001' })
      paramsPromise.status = 'fulfilled'
      paramsPromise.value = { id: 'ana-001' }

      await act(async () => {
        render(
          <Suspense fallback={<div>Cargando params...</div>}>
            <ClsCompartidoPage params={paramsPromise} />
          </Suspense>
        )
      })

      await waitFor(() => {
        expect(screen.getByText('Diagnóstico Fitosanitario')).toBeInTheDocument()
      })

      expect(screen.getByText(/Reporte Fitosanitario Compartido/i)).toBeInTheDocument()
      expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()
      expect(screen.getByText('Puntuaciones en la epidermis del fruto.')).toBeInTheDocument()
      expect(screen.getByText('Zona norte cerca al canal.')).toBeInTheDocument()
    })

    it('debe mostrar la plaga corregida y la etiqueta correspondiente si fue editada por el agricultor', async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          datos: {
            id: 'ana-003',
            imagen_url: 'https://images.unsplash.com/photo-1542273917363-3b1817f69a2d',
            plaga_detectada: 'Repilo del olivo',
            plaga_corregida: 'Barrenillo del olivo',
            severidad: 'moderada',
            confianza: 91.0,
            descripcion: 'Galerías en ramas y brotes tiernos.',
            notas: 'Validado por el agricultor en campo.',
            recomendacion: 'Poda y quema de ramas afectadas.',
            modelo_version: 'OlivoScan-YOLO-v1',
          },
          error: null,
        }),
      })

      const paramsPromise = Promise.resolve({ id: 'ana-003' })
      paramsPromise.status = 'fulfilled'
      paramsPromise.value = { id: 'ana-003' }

      await act(async () => {
        render(
          <Suspense fallback={<div>Cargando params...</div>}>
            <ClsCompartidoPage params={paramsPromise} />
          </Suspense>
        )
      })

      await waitFor(() => {
        expect(screen.getByText('Barrenillo del olivo')).toBeInTheDocument()
      })

      expect(screen.getByText('Plaga corregida por el agricultor')).toBeInTheDocument()
    })

    it('debe manejar errores de conexión de red limpiamente', async () => {
      global.fetch = vi.fn().mockRejectedValue(new Error('Fallo de conexión DNS'))

      const paramsPromise = Promise.resolve({ id: 'ana-999' })
      paramsPromise.status = 'fulfilled'
      paramsPromise.value = { id: 'ana-999' }

      await act(async () => {
        render(
          <Suspense fallback={<div>Cargando params...</div>}>
            <ClsCompartidoPage params={paramsPromise} />
          </Suspense>
        )
      })

      await waitFor(() => {
        expect(screen.getByText('Reporte no disponible')).toBeInTheDocument()
      })

      expect(screen.getByText(/Fallo de conexión DNS/i)).toBeInTheDocument()
    })
  })
})
