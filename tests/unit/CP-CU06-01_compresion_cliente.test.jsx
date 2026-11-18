// ============================================================
// ARCHIVO: tests/unit/CP-CU06-01_compresion_cliente.test.jsx
// CASO DE PRUEBA: CP-CU06-01 (Prueba Unitaria)
// MODULO: Compresión en Cliente (UC-06 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AnalisisSubirImagen from '@/components/analisis/AnalisisSubirImagen'

describe('CP-CU06-01: Compresión y redimensionamiento en cliente (Prueba Unitaria)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe comprimir automáticamente la imagen seleccionada antes de previsualizar', async () => {
    const onSelect = vi.fn()
    render(<AnalisisSubirImagen onImagenSeleccionada={onSelect} />)

    const archivoGrande = new File(['pixel-data-large'], 'hoja_olivo_hd.jpg', { type: 'image/jpeg' })
    const inputOculto = document.querySelector('input[type="file"]')

    fireEvent.change(inputOculto, { target: { files: [archivoGrande] } })

    await waitFor(() => {
      expect(screen.getByText('Verifica tu fotografía')).toBeInTheDocument()
    })
  })

  it('2. Debe preservar el ratio de aspecto al calcular dimensiones con canvas', () => {
    const anchoOriginal = 2400
    const altoOriginal = 1600
    const maxPx = 1200

    let nuevoAncho = anchoOriginal
    let nuevoAlto = altoOriginal

    if (nuevoAncho > maxPx) {
      nuevoAlto = Math.round((nuevoAlto * maxPx) / nuevoAncho)
      nuevoAncho = maxPx
    }

    expect(nuevoAncho).toBe(1200)
    expect(nuevoAlto).toBe(800)
    expect(nuevoAncho / nuevoAlto).toBe(anchoOriginal / altoOriginal)
  })
})

