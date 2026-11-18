// ============================================================
// ARCHIVO: tests/unit/CP-CU10-01_validacion_notas_campo.test.jsx
// CASO DE PRUEBA: CP-CU10-01 (Prueba Unitaria)
// MODULO: Notas de Campo (UC-10 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AnalisisResultado from '@/components/analisis/AnalisisResultado'

const mockAnalisis = {
  id: 'diag-notas-001',
  plaga_detectada: 'Repilo del olivo',
  certeza: 89.0,
  severidad: 'leve',
}

describe('CP-CU10-01: Validación y edición de notas de campo (Prueba Unitaria)', () => {
  it('1. Debe permitir ingresar texto de observaciones en el área de notas de campo', async () => {
    const mockGuardar = vi.fn().mockResolvedValue(true)
    render(<AnalisisResultado analisis={mockAnalisis} onReiniciar={() => {}} onGuardarFeedback={mockGuardar} />)

    const textarea = screen.getByPlaceholderText(/escribe detalles adicionales relevantes/i)
    fireEvent.change(textarea, { target: { value: 'Sector C-3, síntomas en brotes jóvenes tras lluvia.' } })

    expect(textarea.value).toBe('Sector C-3, síntomas en brotes jóvenes tras lluvia.')

    const btnGuardar = screen.getByRole('button', { name: /guardar diagnóstico y notas/i })
    fireEvent.click(btnGuardar)

    await waitFor(() => {
      expect(mockGuardar).toHaveBeenCalledWith('diag-notas-001', null, 'Sector C-3, síntomas en brotes jóvenes tras lluvia.')
    })
  })
})
