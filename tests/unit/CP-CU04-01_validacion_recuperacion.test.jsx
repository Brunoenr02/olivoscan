// ============================================================
// ARCHIVO: tests/unit/CP-CU04-01_validacion_recuperacion.test.jsx
// CASO DE PRUEBA: CP-CU04-01 (Prueba Unitaria)
// MODULO: Restablecimiento y Seguridad de Contraseña (UC-04 / RF-009, RF-010)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import LoginPage from '@/app/login/page'
import PerfilCambiarContrasena from '@/components/perfil/PerfilCambiarContrasena'

const mockPush = vi.fn()
const mockRecuperarContrasena = vi.fn()
const mockCambiarContrasena = vi.fn()

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  useSearchParams: () => ({
    get: (param) => (param === 'tab' ? 'recuperar' : null),
  }),
}))

vi.mock('@/hooks/useAuth', () => ({
  useAuth: () => ({
    usuario: null,
    iniciarSesion: vi.fn(),
    registrarse: vi.fn(),
    recuperarContrasena: mockRecuperarContrasena,
  }),
}))

describe('CP-CU04-01: Validación de formularios de recuperación y cambio de contraseña (Prueba Unitaria)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('A. Formulario de Solicitud de Recuperación (Pestaña Recuperar en Login)', () => {
    it('1. Debe renderizar input de correo y botón para enviar enlace de recuperación', () => {
      render(<LoginPage />)

      expect(screen.getByRole('heading', { name: 'Recuperar Contraseña' })).toBeInTheDocument()
      expect(screen.getByPlaceholderText('correo@ejemplo.com')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Restablecer Contraseña' })).toBeInTheDocument()
    })

    it('2. Debe bloquear el envío y advertir si no se ingresa correo electrónico', () => {
      render(<LoginPage />)

      const form = screen.getByRole('button', { name: 'Restablecer Contraseña' }).closest('form')
      fireEvent.submit(form)

      expect(mockRecuperarContrasena).not.toHaveBeenCalled()
      expect(screen.getByText('Por favor ingrese su correo electronico.')).toBeInTheDocument()
    })

    it('3. Debe llamar a recuperarContrasena y mostrar mensaje de éxito al ingresar correo válido', async () => {
      mockRecuperarContrasena.mockResolvedValueOnce(true)

      render(<LoginPage />)

      fireEvent.change(screen.getByPlaceholderText('correo@ejemplo.com'), {
        target: { value: 'carlos.mamani@olivoscan.com' },
      })
      fireEvent.click(screen.getByRole('button', { name: 'Restablecer Contraseña' }))

      await waitFor(() => {
        expect(mockRecuperarContrasena).toHaveBeenCalledWith('carlos.mamani@olivoscan.com')
        expect(
          screen.getByText('Se ha enviado un correo con instrucciones para restablecer su contrasena.')
        ).toBeInTheDocument()
      })
    })
  })

  describe('B. Formulario de Cambio de Contraseña en Perfil (PerfilCambiarContrasena)', () => {
    it('4. Debe exigir longitud mínima de 6 caracteres para la nueva contraseña', () => {
      render(<PerfilCambiarContrasena cambiarContrasena={mockCambiarContrasena} />)

      fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), {
        target: { value: '123' },
      })
      fireEvent.change(screen.getByPlaceholderText('Repita su nueva contraseña'), {
        target: { value: '123' },
      })

      fireEvent.click(screen.getByRole('button', { name: 'Actualizar Contraseña' }))

      expect(mockCambiarContrasena).not.toHaveBeenCalled()
      expect(screen.getByText('La nueva contrasena debe contener al menos 6 caracteres.')).toBeInTheDocument()
    })

    it('5. Debe rechazar el cambio si las contraseñas no coinciden', () => {
      render(<PerfilCambiarContrasena cambiarContrasena={mockCambiarContrasena} />)

      fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), {
        target: { value: 'ClaveA2026' },
      })
      fireEvent.change(screen.getByPlaceholderText('Repita su nueva contraseña'), {
        target: { value: 'ClaveB2026' },
      })

      fireEvent.click(screen.getByRole('button', { name: 'Actualizar Contraseña' }))

      expect(mockCambiarContrasena).not.toHaveBeenCalled()
      expect(screen.getByText('Las contrasenas ingresadas no coinciden.')).toBeInTheDocument()
    })

    it('6. Debe solicitar confirmación en modal y actualizar la contraseña correctamente', async () => {
      mockCambiarContrasena.mockResolvedValueOnce(true)

      render(<PerfilCambiarContrasena cambiarContrasena={mockCambiarContrasena} />)

      fireEvent.change(screen.getByPlaceholderText('Mínimo 6 caracteres'), {
        target: { value: 'ClaveValida2026' },
      })
      fireEvent.change(screen.getByPlaceholderText('Repita su nueva contraseña'), {
        target: { value: 'ClaveValida2026' },
      })

      fireEvent.click(screen.getByRole('button', { name: 'Actualizar Contraseña' }))

      expect(screen.getByText('Confirmar Cambio')).toBeInTheDocument()
      fireEvent.click(screen.getByRole('button', { name: 'Confirmar' }))

      await waitFor(() => {
        expect(mockCambiarContrasena).toHaveBeenCalledWith('ClaveValida2026')
        expect(screen.getByText('Contrasena actualizada con exito.')).toBeInTheDocument()
      })
    })
  })
})
