// ============================================================
// ARCHIVO: tests/unit/CP-CU17-01_busqueda_filtrado_catalogo.test.jsx
// CASO DE PRUEBA: CP-CU17-01 (Prueba Unitaria)
// MODULO: Catálogo Fitosanitario (UC-17 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CatalogoFichaPlaga from '@/components/catalogo/CatalogoFichaPlaga'

const mockPlaga = {
  id: 'plaga-01',
  nombre: 'Mosca del olivo',
  descripcion: 'Bactrocera oleae es la plaga más dañina del olivar.',
  sintomas: 'Picaduras de puesta en el fruto y galerías en la pulpa.',
  condiciones: 'Temperaturas entre 20°C y 25°C con humedad alta.',
  tratamiento_quimico: 'Deltametrina en cebo localizado.',
  tratamiento_organico: 'Trampeo masivo con fosfato diamónico.',
  meses_riesgo: ['Julio', 'Agosto', 'Septiembre'],
}

describe('CP-CU17-01: Búsqueda y visualización del catálogo de plagas (Prueba Unitaria)', () => {
  it('1. Debe renderizar la ficha técnica con nombre y descripción', () => {
    render(<CatalogoFichaPlaga plaga={mockPlaga} />)

    expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()
    expect(screen.getByText(/Bactrocera oleae es la plaga más dañina/i)).toBeInTheDocument()
  })

  it('2. Debe permitir alternar pestañas entre Síntomas, Condiciones y Tratamientos', () => {
    render(<CatalogoFichaPlaga plaga={mockPlaga} />)

    const tabSintomas = screen.getByRole('button', { name: /síntomas y entorno/i })
    fireEvent.click(tabSintomas)

    expect(screen.getByText(/Picaduras de puesta en el fruto/i)).toBeInTheDocument()

    const tabTratamiento = screen.getByRole('button', { name: /tratamiento/i })
    fireEvent.click(tabTratamiento)

    expect(screen.getByText(/Trampeo masivo con fosfato diamónico/i)).toBeInTheDocument()
  })
})
