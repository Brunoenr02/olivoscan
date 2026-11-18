// ============================================================
// ARCHIVO: tests/unit/CP-CU08-01_renderizado_certeza_severidad.test.jsx
// CASO DE PRUEBA: CP-CU08-01 (Prueba Unitaria)
// MODULO: Visualización de Diagnóstico (UC-08 / RF-003)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AnalisisResultado from '@/components/analisis/AnalisisResultado'

const mockAnalisis = {
  id: 'diag-12345678-abcd-ef01',
  plaga_detectada: 'Mosca del olivo',
  confianza: 95.8,
  severidad: 'grave',
  imagen_url: '/mock-leaf.jpg',
  descripcion: 'Presencia de orificios de salida y galerías en fruto y pecíolo',
  modelo_version: 'gemini-3.1-flash-lite',
}

describe('CP-CU08-01: Renderizado de certeza, severidad y datos del diagnóstico (Prueba Unitaria)', () => {
  it('1. Debe mostrar el nombre de la plaga detectada y el porcentaje de certeza', () => {
    render(<AnalisisResultado analisis={mockAnalisis} onReiniciar={() => {}} />)

    expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()
    expect(screen.getByText(/95.8%/)).toBeInTheDocument()
  })

  it('2. Debe renderizar la severidad y síntomas observados', () => {
    render(<AnalisisResultado analisis={mockAnalisis} onReiniciar={() => {}} />)

    expect(screen.getByText(/Grave/i)).toBeInTheDocument()
    expect(screen.getByText(/Presencia de orificios de salida/i)).toBeInTheDocument()
  })

  it('3. Debe mostrar mensaje de error si el objeto de análisis es nulo o inválido', () => {
    render(<AnalisisResultado analisis={null} onReiniciar={() => {}} />)

    expect(screen.getByText('No se encontraron datos válidos del diagnóstico.')).toBeInTheDocument()
  })
})
