// ============================================================
// ARCHIVO: tests/unit/CP-CU12-01_filtrado_reactivo.test.jsx
// CASO DE PRUEBA: CP-CU12-01 (Prueba Unitaria)
// MODULO: Historial Fitosanitario (UC-12 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import HistorialFiltros from '@/components/historial/HistorialFiltros'
import HistorialLista from '@/components/historial/HistorialLista'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

/**
 * Función pura que replica la lógica de filtrado reactivo de app/historial/page.jsx
 */
function aplicarFiltros(lista, { busqueda = '', filtroSeveridad = 'todos', filtroPlaga = 'todos', fechaInicio = '', fechaFin = '' }) {
  return (lista || []).filter((item) => {
    const coincideBusqueda = busqueda
      ? (item.plaga_detectada.toLowerCase().includes(busqueda.toLowerCase()) ||
         (item.plaga_corregida && item.plaga_corregida.toLowerCase().includes(busqueda.toLowerCase())) ||
         (item.notas && item.notas.toLowerCase().includes(busqueda.toLowerCase())))
      : true

    const coincideSeveridad = filtroSeveridad === 'todos' || item.severidad === filtroSeveridad

    const coincidePlaga = filtroPlaga === 'todos' || 
      item.plaga_detectada === filtroPlaga || 
      item.plaga_corregida === filtroPlaga

    const fechaCreado = new Date(item.creado_en)
    fechaCreado.setHours(0, 0, 0, 0)
    
    let coincideFechaInicio = true
    if (fechaInicio) {
      const fInicio = new Date(fechaInicio)
      fInicio.setHours(0, 0, 0, 0)
      coincideFechaInicio = fechaCreado >= fInicio
    }

    let coincideFechaFin = true
    if (fechaFin) {
      const fFin = new Date(fechaFin)
      fFin.setHours(23, 59, 59, 999)
      coincideFechaFin = fechaCreado <= fFin
    }

    return coincideBusqueda && coincideSeveridad && coincidePlaga && coincideFechaInicio && coincideFechaFin
  })
}

describe('CP-CU12-01: Filtrado reactivo del historial (Prueba Unitaria)', () => {

  describe('1. Lógica de Filtrado Reactivo (Reglas de Negocio)', () => {
    it('debe retornar todos los diagnósticos cuando los filtros están por defecto', () => {
      const resultado = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, {})
      expect(resultado).toHaveLength(MOCK_DIAGNOSTICOS_BASE.length)
    })

    it('debe filtrar correctamente por tipo de plaga (detectada o corregida)', () => {
      const resultado = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, { filtroPlaga: 'Mosca del olivo' })
      // ana-001 (detectada: Mosca) y ana-004 (corregida: Mosca)
      expect(resultado).toHaveLength(2)
      expect(resultado.map(r => r.id)).toEqual(['ana-001', 'ana-004'])
    })

    it('debe filtrar correctamente por nivel de severidad', () => {
      const resultadoGrave = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, { filtroSeveridad: 'grave' })
      expect(resultadoGrave).toHaveLength(2) // ana-001 y ana-004
      expect(resultadoGrave.every(r => r.severidad === 'grave')).toBe(true)

      const resultadoLeve = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, { filtroSeveridad: 'leve' })
      expect(resultadoLeve).toHaveLength(2) // ana-003 y ana-005
      expect(resultadoLeve.every(r => r.severidad === 'leve')).toBe(true)
    })

    it('debe filtrar correctamente por rango de fechas (inicio y fin)', () => {
      // Filtrar entre 2026-09-01 y 2026-09-09
      const resultado = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, {
        fechaInicio: '2026-09-01',
        fechaFin: '2026-09-09',
      })
      // ana-002 (2026-09-08) y ana-003 (2026-09-05)
      expect(resultado).toHaveLength(2)
      expect(resultado.map(r => r.id)).toEqual(['ana-002', 'ana-003'])
    })

    it('debe buscar texto libre reactivamente en plagas y notas de campo', () => {
      // Búsqueda en notas
      const resNotas = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, { busqueda: 'canal de regadío' })
      expect(resNotas).toHaveLength(1)
      expect(resNotas[0].id).toBe('ana-002')

      // Búsqueda en nombre de plaga
      const resPlaga = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, { busqueda: 'cochinilla' })
      expect(resPlaga).toHaveLength(1)
      expect(resPlaga[0].id).toBe('ana-003')
    })

    it('debe aplicar la intersección combinada de filtros (plaga + severidad + fechas)', () => {
      const resultado = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, {
        busqueda: 'Sector Norte',
        filtroSeveridad: 'grave',
        filtroPlaga: 'Mosca del olivo',
        fechaInicio: '2026-09-01',
        fechaFin: '2026-09-15',
      })
      expect(resultado).toHaveLength(1)
      expect(resultado[0].id).toBe('ana-001')
    })

    it('debe gestionar adecuadamente el escenario de cero coincidencias', () => {
      const resultado = aplicarFiltros(MOCK_DIAGNOSTICOS_BASE, {
        busqueda: 'Texto Inexistente XYZ 12345',
      })
      expect(resultado).toHaveLength(0)
    })

    it('debe manejar una colección de entrada vacía sin lanzar excepciones', () => {
      const resultado = aplicarFiltros([], { busqueda: 'Mosca' })
      expect(resultado).toEqual([])
    })
  })

  describe('2. Componente HistorialFiltros (Renderizado y Eventos)', () => {
    it('debe renderizar todos los controles del panel de filtros', () => {
      render(
        <HistorialFiltros
          busqueda=""
          filtroSeveridad="todos"
          filtroPlaga="todos"
          fechaInicio=""
          fechaFin=""
        />
      )

      expect(screen.getByPlaceholderText('Buscar por notas o plaga...')).toBeInTheDocument()
      expect(screen.getByRole('combobox', { name: /Nivel de Severidad/i })).toBeInTheDocument()
      expect(screen.getByRole('combobox', { name: /Tipo de Plaga/i })).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Fecha de inicio')).toBeInTheDocument()
      expect(screen.getByPlaceholderText('Fecha de término')).toBeInTheDocument()
      expect(screen.getByText('Limpiar filtros')).toBeInTheDocument()
    })

    it('debe disparar onCambiarBusqueda al escribir en el buscador', () => {
      const mockCambioBusqueda = vi.fn()
      render(
        <HistorialFiltros
          busqueda=""
          onCambiarBusqueda={mockCambioBusqueda}
        />
      )

      const input = screen.getByPlaceholderText('Buscar por notas o plaga...')
      fireEvent.change(input, { target: { value: 'Mosca' } })
      expect(mockCambioBusqueda).toHaveBeenCalledWith('Mosca')
    })

    it('debe disparar onCambiarFiltroSeveridad al seleccionar una opción', () => {
      const mockCambioSeveridad = vi.fn()
      render(
        <HistorialFiltros
          filtroSeveridad="todos"
          onCambiarFiltroSeveridad={mockCambioSeveridad}
        />
      )

      const select = screen.getByRole('combobox', { name: /Nivel de Severidad/i })
      fireEvent.change(select, { target: { value: 'grave' } })
      expect(mockCambioSeveridad).toHaveBeenCalledWith('grave')
    })

    it('debe llamar a onLimpiarFiltros al presionar el botón de restablecimiento', () => {
      const mockLimpiar = vi.fn()
      render(
        <HistorialFiltros
          busqueda="Filtro previo"
          filtroSeveridad="grave"
          onLimpiarFiltros={mockLimpiar}
        />
      )

      const botonLimpiar = screen.getByText('Limpiar filtros')
      fireEvent.click(botonLimpiar)
      expect(mockLimpiar).toHaveBeenCalledTimes(1)
    })
  })

  describe('3. Componente HistorialLista (Renderizado y Estados Vacíos)', () => {
    it('debe renderizar el mensaje de estado vacío cuando la lista no tiene registros', () => {
      render(
        <HistorialLista
          listaAnalisis={[]}
          idsSeleccionados={[]}
        />
      )

      expect(screen.getByText('No se encontraron diagnósticos registrados en tu historial.')).toBeInTheDocument()
      expect(screen.getByText(/Intenta ajustar los criterios de los filtros/i)).toBeInTheDocument()
    })

    it('debe renderizar las tarjetas de análisis con plaga, confianza y severidad', () => {
      render(
        <HistorialLista
          listaAnalisis={MOCK_DIAGNOSTICOS_BASE}
          idsSeleccionados={[]}
        />
      )

      expect(screen.getAllByText('Mosca del olivo').length).toBeGreaterThanOrEqual(1)
      expect(screen.getByText('Repilo del olivo (Spilocaea oleagina)')).toBeInTheDocument()
      expect(screen.getByText('96.4%')).toBeInTheDocument()
      expect(screen.getByText('89.2%')).toBeInTheDocument()
    })

    it('debe alternar la expansión de detalles al presionar el botón de ojo', () => {
      render(
        <HistorialLista
          listaAnalisis={[MOCK_DIAGNOSTICOS_BASE[0]]}
          idsSeleccionados={[]}
        />
      )

      // Inicialmente las recomendaciones no son visibles en el DOM
      expect(screen.queryByText(/Recomendaciones de Tratamiento Generadas por IA/i)).not.toBeInTheDocument()

      // Presionar botón de ver detalles
      const botonVer = screen.getByTitle('Ver recomendaciones y notas')
      fireEvent.click(botonVer)

      // Ahora el detalle expandido debe estar presente
      expect(screen.getByText(/Recomendaciones de Tratamiento Generadas por IA/i)).toBeInTheDocument()
      expect(screen.getByText(/Sector Norte Lote 4/i)).toBeInTheDocument()
    })
  })
})
