// ============================================================
// ARCHIVO: tests/unit/CP-CU03-01_validacion_perfil.test.jsx
// CASO DE PRUEBA: CP-CU03-01 (Prueba Unitaria)
// MODULO: Gestión de Perfil de Agricultor (UC-03 / RF-010)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import PerfilFormulario from '@/components/perfil/PerfilFormulario'
import { MOCK_PERFIL_AGRICULTOR } from '../fixtures/auth_mock'

describe('CP-CU03-01: Validación de campos editables del perfil (Prueba Unitaria)', () => {
  const mockActualizarPerfil = vi.fn()

  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe inicializar los campos con la información actual del perfil', () => {
    render(
      <PerfilFormulario
        perfil={MOCK_PERFIL_AGRICULTOR}
        actualizarPerfil={mockActualizarPerfil}
      />
    )

    expect(screen.getByDisplayValue('Carlos Mamani Vilca')).toBeInTheDocument()
    expect(screen.getByDisplayValue('La Yarada - Los Palos, Tacna')).toBeInTheDocument()
  })

  it('2. Debe impedir guardar si el nombre queda vacío', () => {
    render(
      <PerfilFormulario
        perfil={MOCK_PERFIL_AGRICULTOR}
        actualizarPerfil={mockActualizarPerfil}
      />
    )

    const inputNombre = screen.getByLabelText('Nombre Completo')
    fireEvent.change(inputNombre, { target: { value: '   ' } })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

    expect(screen.getByText('El nombre no puede estar vacio.')).toBeInTheDocument()
    expect(mockActualizarPerfil).not.toHaveBeenCalled()
  })

  it('3. Debe abrir el modal de confirmación antes de guardar las modificaciones', () => {
    render(
      <PerfilFormulario
        perfil={MOCK_PERFIL_AGRICULTOR}
        actualizarPerfil={mockActualizarPerfil}
      />
    )

    const inputZona = screen.getByLabelText('Zona Geográfica')
    fireEvent.change(inputZona, { target: { value: 'Valle de Sama, Tacna' } })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))

    expect(screen.getByText('Confirmar Cambios')).toBeInTheDocument()
    expect(screen.getByText('¿Esta seguro de que desea guardar las modificaciones realizadas en su perfil?')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Confirmar' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument()
  })

  it('4. Debe cerrar el modal sin aplicar cambios al pulsar Cancelar', () => {
    render(
      <PerfilFormulario
        perfil={MOCK_PERFIL_AGRICULTOR}
        actualizarPerfil={mockActualizarPerfil}
      />
    )

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))
    fireEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByText('Confirmar Cambios')).not.toBeInTheDocument()
    expect(mockActualizarPerfil).not.toHaveBeenCalled()
  })

  it('5. Debe ejecutar actualizarPerfil y mostrar mensaje de éxito al confirmar', async () => {
    mockActualizarPerfil.mockResolvedValueOnce({
      ...MOCK_PERFIL_AGRICULTOR,
      nombre: 'Carlos Mamani Actualizado',
    })

    render(
      <PerfilFormulario
        perfil={MOCK_PERFIL_AGRICULTOR}
        actualizarPerfil={mockActualizarPerfil}
      />
    )

    const inputNombre = screen.getByLabelText('Nombre Completo')
    fireEvent.change(inputNombre, { target: { value: 'Carlos Mamani Actualizado' } })

    fireEvent.click(screen.getByRole('button', { name: 'Guardar Cambios' }))
    fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

    await waitFor(() => {
      expect(mockActualizarPerfil).toHaveBeenCalledWith(
        'Carlos Mamani Actualizado',
        'La Yarada - Los Palos, Tacna'
      )
      expect(screen.getByText('Perfil actualizado correctamente.')).toBeInTheDocument()
    })
  })
})

