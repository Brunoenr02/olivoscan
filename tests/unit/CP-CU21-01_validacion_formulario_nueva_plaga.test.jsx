// ============================================================
// ARCHIVO: tests/unit/CP-CU21-01_validacion_formulario_nueva_plaga.test.jsx
// CASO DE PRUEBA: CP-CU21-01 (Prueba Unitaria)
// MODULO: Gestión y Alta de Plagas (UC-21 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import CatalogoFichaPlaga from '@/components/catalogo/CatalogoFichaPlaga'

const mockPlaga = {
  id: 'plaga-test',
  nombre: 'Barrenillo del olivo (Phloeotribus scarabaeoides)',
  descripcion: 'Pequeño coleóptero que excava galerías en las axilas de ramas.',
  sintomas: 'Ramas secas y orificios con serrín en las horquillas.',
  condiciones: 'Presencia de leña de poda acumulada cerca de la plantación.',
  tratamiento_quimico: 'Tratamientos al inicio de la salida de adultos con piretroides.',
  tratamiento_organico: 'Uso de leña cebo como trampa y posterior quema autorizada.',
  meses_riesgo: ['Mayo', 'Junio'],
}

describe('CP-CU21-01: Validación de botones administrativos y campos de plaga (Prueba Unitaria)', () => {
  it('1. Debe mostrar botones de Editar y Eliminar únicamente si esAdmin es true', () => {
    const { rerender } = render(<CatalogoFichaPlaga plaga={mockPlaga} esAdmin={false} />)
    expect(screen.queryByTitle(/editar ficha técnica/i)).not.toBeInTheDocument()

    rerender(<CatalogoFichaPlaga plaga={mockPlaga} esAdmin={true} onEditar={() => {}} onEliminar={() => {}} />)
    expect(screen.getByTitle(/editar ficha técnica/i)).toBeInTheDocument()
    expect(screen.getByTitle(/eliminar ficha técnica/i)).toBeInTheDocument()
  })

  it('2. Debe invocar el handler onEditar al presionar el botón de edición', () => {
    const onEditarMock = vi.fn()
    render(<CatalogoFichaPlaga plaga={mockPlaga} esAdmin={true} onEditar={onEditarMock} onEliminar={() => {}} />)

    fireEvent.click(screen.getByTitle(/editar ficha técnica/i))
    expect(onEditarMock).toHaveBeenCalledWith(mockPlaga)
  })
})
