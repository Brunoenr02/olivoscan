// ============================================================
// ARCHIVO: tests/unit/CP-CU13-01_validacion_seleccion_comparacion.test.jsx
// CASO DE PRUEBA: CP-CU13-01 (Prueba Unitaria)
// MODULO: Comparador Evolutivo (UC-13 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CompararSeleccion from '@/components/comparar/CompararSeleccion'

const mockAnalisisList = [
  {
    id: 'ana-001',
    plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
    severidad: 'grave',
    certeza: 95.0,
    creado_en: '2026-10-01T10:00:00Z',
    notas: 'Lote Norte',
  },
  {
    id: 'ana-002',
    plaga_detectada: 'Mosca del olivo',
    severidad: 'leve',
    certeza: 88.0,
    creado_en: '2026-10-15T10:00:00Z',
    notas: 'Lote Sur',
  },
]

describe('CP-CU13-01: Validación de selección de análisis para comparación (Prueba Unitaria)', () => {
  it('1. Debe renderizar la lista de diagnósticos y permitir filtrar por búsqueda', () => {
    const onSelect = vi.fn()
    render(<CompararSeleccion listaAnalisis={mockAnalisisList} onSeleccionarReferencia={onSelect} />)

    expect(screen.getByText('Repilo del olivo (Spilocaea oleagina)')).toBeInTheDocument()
    expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()

    const inputBuscar = screen.getByPlaceholderText(/buscar por plaga o notas/i)
    fireEvent.change(inputBuscar, { target: { value: 'Mosca' } })

    expect(screen.queryByText('Repilo del olivo (Spilocaea oleagina)')).not.toBeInTheDocument()
    expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()
  })

  it('2. Debe invocar el callback de selección al hacer clic en un análisis', () => {
    const onSelect = vi.fn()
    render(<CompararSeleccion listaAnalisis={mockAnalisisList} onSeleccionarReferencia={onSelect} />)

    const btnElegir = screen.getAllByRole('button', { name: /seleccionar/i })[0]
    fireEvent.click(btnElegir)

    expect(onSelect).toHaveBeenCalledWith(mockAnalisisList[0])
  })
})

