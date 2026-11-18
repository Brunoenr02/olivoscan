// ============================================================
// ARCHIVO: tests/unit/CP-CU05-01_validacion_archivo_imagen.test.jsx
// CASO DE PRUEBA: CP-CU05-01 (Prueba Unitaria)
// MODULO: Captura y Carga de Imágenes (UC-05 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import AnalisisSubirImagen from '@/components/analisis/AnalisisSubirImagen'

describe('CP-CU05-01: Validación de archivo y previsualización de imagen foliar (Prueba Unitaria)', () => {
  const mockOnImagenSeleccionada = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe renderizar las opciones de Galería de fotos y Cámara en vivo', () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    expect(screen.getByRole('button', { name: /galería de fotos/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /cámara en vivo/i })).toBeInTheDocument()
  })

  it('2. Debe rechazar formatos no permitidos (ej. PDF) y mostrar mensaje de error', async () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    const archivoInvalido = new File(['dummy-content'], 'reporte.pdf', { type: 'application/pdf' })
    const inputOculto = document.querySelector('input[type="file"]')

    fireEvent.change(inputOculto, { target: { files: [archivoInvalido] } })

    await waitFor(() => {
      expect(screen.getByText('Solo se permiten imágenes en formato JPG o PNG.')).toBeInTheDocument()
    })
    expect(mockOnImagenSeleccionada).not.toHaveBeenCalled()
  })

  it('3. Debe rechazar archivos que excedan el límite de 10 MB', async () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    // Simular archivo de 11 MB
    const archivoGrande = new File(['x'.repeat(11 * 1024 * 1024)], 'hoja_gigante.jpg', {
      type: 'image/jpeg',
    })
    Object.defineProperty(archivoGrande, 'size', { value: 11 * 1024 * 1024 })

    const inputOculto = document.querySelector('input[type="file"]')
    fireEvent.change(inputOculto, { target: { files: [archivoGrande] } })

    await waitFor(() => {
      expect(
        screen.getByText('La imagen es demasiado grande. El límite máximo permitido es de 10 MB.')
      ).toBeInTheDocument()
    })
    expect(mockOnImagenSeleccionada).not.toHaveBeenCalled()
  })

  it('4. Debe aceptar una imagen JPG válida y mostrar la previsualización con su tamaño', async () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    const archivoValido = new File(['pixel-data'], 'hoja_olivo_sana.jpg', {
      type: 'image/jpeg',
    })
    Object.defineProperty(archivoValido, 'size', { value: 204800 }) // ~200 KB

    const inputOculto = document.querySelector('input[type="file"]')
    fireEvent.change(inputOculto, { target: { files: [archivoValido] } })

    await waitFor(() => {
      expect(screen.getByText('Verifica tu fotografía')).toBeInTheDocument()
      expect(screen.getByAltText('Previsualización de la hoja de olivo')).toBeInTheDocument()
    })
  })

  it('5. Debe permitir cambiar la imagen volviendo a la vista de selección', async () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    const archivoValido = new File(['pixel-data'], 'hoja_olivo.jpg', { type: 'image/jpeg' })
    const inputOculto = document.querySelector('input[type="file"]')
    fireEvent.change(inputOculto, { target: { files: [archivoValido] } })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /cambiar imagen/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /cambiar imagen/i }))

    expect(screen.queryByAltText('Previsualización de la hoja de olivo')).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: /galería de fotos/i })).toBeInTheDocument()
  })

  it('6. Debe ejecutar onImagenSeleccionada al confirmar con el botón Analizar', async () => {
    render(<AnalisisSubirImagen onImagenSeleccionada={mockOnImagenSeleccionada} />)

    const archivoValido = new File(['pixel-data'], 'hoja_olivo_repilo.png', { type: 'image/png' })
    const inputOculto = document.querySelector('input[type="file"]')
    fireEvent.change(inputOculto, { target: { files: [archivoValido] } })

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /analizar/i })).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /analizar/i }))

    expect(mockOnImagenSeleccionada).toHaveBeenCalledTimes(1)
  })
})

