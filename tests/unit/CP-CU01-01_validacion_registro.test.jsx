// ============================================================
// ARCHIVO: tests/unit/CP-CU01-01_validacion_registro.test.jsx
// CASO DE PRUEBA: CP-CU01-01 (Prueba Unitaria)
// MODULO: Registro de Agricultores (UC-01 / RF-009)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/login/page'

const mockPush = vi.fn()
const mockRegistrarse = vi.fn()
const mockIniciarSesion = vi.fn()
const mockRecuperarContrasena = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: (param) => (param === 'tab' ? 'registro' : null),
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

describe('CP-CU01-01: Validación del formulario de registro y reglas de contraseña (Prueba Unitaria)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe renderizar correctamente los campos de nombre, correo, contraseña y zona geográfica en la pestaña de registro', () => {
    render(<LoginPage />)

    expect(screen.getByRole('heading', { name: 'Crear Cuenta' })).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Juan Pérez')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Mínimo 6 caracteres')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('Ej. Jaén, Andalucía')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Registrarse' })).toBeInTheDocument()
  })

  it('2. Debe bloquear el envío y mostrar error contextual si los campos obligatorios están vacíos', async () => {
    render(<LoginPage />)

    const form = screen.getByRole('button', { name: 'Registrarse' }).closest('form')
    fireEvent.submit(form)

    expect(mockRegistrarse).not.toHaveBeenCalled()
    expect(screen.getByText('El nombre, correo y contrasena son obligatorios.')).toBeInTheDocument()
  })

  it('3. Debe exigir que la contraseña tenga un mínimo de 6 caracteres', async () => {
    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('Juan Pérez'), { target: { value: 'Carlos Mamani' } })
    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'carlos@olivoscan.com' } })
    fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), { target: { value: '123' } }) // Menos de 6 caracteres

    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))

    expect(mockRegistrarse).not.toHaveBeenCalled()
    expect(screen.getByText('La contrasena debe tener al menos 6 caracteres.')).toBeInTheDocument()
  })

  it('4. Debe invocar el método registrarse del hook useAuth cuando los datos son válidos', async () => {
    mockRegistrarse.mockResolvedValueOnce({
      session: { user: { id: 'usr-123', email: 'carlos@olivoscan.com' } },
    })

    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('Juan Pérez'), { target: { value: 'Carlos Mamani' } })
    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'carlos@olivoscan.com' } })
    fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), { target: { value: 'claveSegura2026' } })
    fireEvent.change(screen.getByPlaceholderText('Ej. Jaén, Andalucía'), { target: { value: 'La Yarada, Tacna' } })

    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))

    await waitFor(() => {
      expect(mockRegistrarse).toHaveBeenCalledWith(
        'carlos@olivoscan.com',
        'claveSegura2026',
        'Carlos Mamani',
        'La Yarada, Tacna'
      )
    })
  })

  it('5. Debe mostrar mensaje de confirmación de correo si Supabase requiere verificación', async () => {
    mockRegistrarse.mockResolvedValueOnce({ session: null })

    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('Juan Pérez'), { target: { value: 'Carlos Mamani' } })
    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'carlos@olivoscan.com' } })
    fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), { target: { value: 'claveSegura2026' } })

    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))

    await waitFor(() => {
      expect(screen.getByText(/¡Registro exitoso! Confirma tu correo/i)).toBeInTheDocument()
    })
  })

  it('6. Debe mostrar mensaje de error si el servicio de registro rechaza la solicitud', async () => {
    mockRegistrarse.mockRejectedValueOnce(new Error('El usuario ya se encuentra registrado'))

    render(<LoginPage />)

    fireEvent.change(screen.getByPlaceholderText('Juan Pérez'), { target: { value: 'Carlos Mamani' } })
    fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), { target: { value: 'carlos@olivoscan.com' } })
    fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), { target: { value: 'claveSegura2026' } })

    fireEvent.click(screen.getByRole('button', { name: 'Registrarse' }))

    await waitFor(() => {
      expect(screen.getByText('El usuario ya se encuentra registrado')).toBeInTheDocument()
    })
  })
})
