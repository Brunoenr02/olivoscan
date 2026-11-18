// ============================================================
// ARCHIVO: tests/unit/CP-CU09-01_validacion_feedback.test.jsx
// CASO DE PRUEBA: CP-CU09-01 (Prueba Unitaria)
// MODULO: Confirmación de Diagnóstico / Feedback (UC-09 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AnalisisResultado from '@/components/analisis/AnalisisResultado'

const mockAnalisis = {
  id: 'diag-feed-001',
  plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
  certeza: 91.2,
  severidad: 'moderado',
  imagen_url: '/mock.jpg',
}

describe('CP-CU09-01: Validación de controles de confirmación y feedback (Prueba Unitaria)', () => {
  const mockGuardar = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe permitir al agricultor confirmar que el diagnóstico es correcto (Sí)', async () => {
    mockGuardar.mockResolvedValueOnce(true)

    render(<AnalisisResultado analisis={mockAnalisis} onReiniciar={() => {}} onGuardarFeedback={mockGuardar} />)

    const btnSi = screen.getByRole('button', { name: /sí, es correcto/i })
    fireEvent.click(btnSi)

    const btnGuardar = screen.getByRole('button', { name: /guardar diagnóstico y notas/i })
    fireEvent.click(btnGuardar)

    await waitFor(() => {
      expect(mockGuardar).toHaveBeenCalledWith('diag-feed-001', null, '')
    })
  })

  it('2. Debe permitir seleccionar la plaga si el agricultor marca "No, es incorrecto"', async () => {
    mockGuardar.mockResolvedValueOnce(true)

    render(<AnalisisResultado analisis={mockAnalisis} onReiniciar={() => {}} onGuardarFeedback={mockGuardar} />)

    const btnNo = screen.getByRole('button', { name: /no, es incorrecto/i })
    fireEvent.click(btnNo)

    const btnGuardar = screen.getByRole('button', { name: /guardar diagnóstico y notas/i })
    fireEvent.click(btnGuardar)

    await waitFor(() => {
      expect(mockGuardar).toHaveBeenCalled()
    })
  })
})
