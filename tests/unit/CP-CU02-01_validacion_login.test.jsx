// ============================================================
// ARCHIVO: tests/unit/CP-CU02-01_validacion_login.test.jsx
// CASO DE PRUEBA: CP-CU02-01 (Prueba Unitaria)
// MODULO: Autenticación e Inicio de Sesión (UC-02 / RF-009)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/login/page'

const mockPush = vi.fn()
const mockIniciarSesion = vi.fn()
const mockRegistrarse = vi.fn()
const mockRecuperarContrasena = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: (param) => (param === 'tab' ? 'login' : null),
  }),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    usuario: null,
    iniciarSesion: mockIniciarSesion,
    registrarse: mockRegistrarse,
    recuperarContrasena: mockRecuperarContrasena,
  }),
}))

describe('CP-CU02-01: Validación de inputs y renderizado del formulario de Login (Prueba Unitaria)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe renderizar correctamente los campos de email y contraseña en la pestaña de login', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: 'Iniciar Sesión' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Ingrese su contraseña')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Ingresar' })).toBeInTheDocument()
  })

  it('2. Debe bloquear el envío y mostrar mensaje de error si los campos están vacíos', async () => {
    render(<LoginPage />)

    const form = screen.getByRole('button', { name: 'Ingresar' }).closest('form')
    fireEvent.submit(form)

    expect(mockIniciarSesion).not.toHaveBeenCalled()
    expect(screen.getByText('Por favor complete todos los campos.')).toBeInTheDocument()
  })

  it('3. Debe llamar a iniciarSesion con los valores ingresados por el agricultor', async () => {
    mockIniciarSesion.mockResolvedValueOnce({ id: 'usr-123', email: 'carlos@olivoscan.com' })

    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), {
      target: { value: 'carlos@olivoscan.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Ingrese su contraseña'), {
      target: { value: 'claveValida2026' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => {
      expect(mockIniciarSesion).toHaveBeenCalledWith('carlos@olivoscan.com', 'claveValida2026')
    })
  })

  it('4. Debe mostrar mensaje de error cuando las credenciales no son válidas', async () => {
    mockIniciarSesion.mockRejectedValueOnce(new Error('Credenciales incorrectas'))

    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), {
      target: { value: 'carlos@olivoscan.com' },
    })
    fireEvent.change(screen.getByPlaceholderText('Ingrese su contraseña'), {
      target: { value: 'claveInvalida' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Ingresar' }))

    await waitFor(() => {
      expect(screen.getByText('Credenciales incorrectas')).toBeInTheDocument()
    })
  })
})
