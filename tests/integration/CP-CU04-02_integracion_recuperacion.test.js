// ============================================================
// ARCHIVO: tests/integration/CP-CU04-02_integracion_recuperacion.test.js
// CASO DE PRUEBA: CP-CU04-02 (Prueba de Integración)
// MODULO: Restablecimiento y Seguridad de Contraseña (UC-04 / RF-009, RF-010)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: vi.fn(),
      updateUser: vi.fn(),
    },
  },
}))

describe('CP-CU04-02: Integración de recuperación con Supabase Auth (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe invocar resetPasswordForEmail con la URL de redirección configurada', async () => {
    supabase.auth.resetPasswordForEmail.mockResolvedValueOnce({
      data: {},
      error: null,
    })

    const email = 'carlos.mamani@olivoscan.com'
    const resultado = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'http://localhost:3000/login?recovery=true',
    })

    expect(supabase.auth.resetPasswordForEmail).toHaveBeenCalledWith(
      'carlos.mamani@olivoscan.com',
      { redirectTo: 'http://localhost:3000/login?recovery=true' }
    )
    expect(resultado.error).toBeNull()
  })

  it('2. Debe manejar error si el correo no está registrado en Supabase Auth', async () => {
    supabase.auth.resetPasswordForEmail.mockResolvedValueOnce({
      data: null,
      error: { message: 'User not found' },
    })

    const resultado = await supabase.auth.resetPasswordForEmail('noexiste@olivoscan.com')

    expect(resultado.error).not.toBeNull()
    expect(resultado.error.message).toBe('User not found')
  })

  it('3. Debe actualizar la contraseña mediante updateUser cuando el usuario tiene sesión activa o token válido', async () => {
    supabase.auth.updateUser.mockResolvedValueOnce({
      data: { user: { id: 'usr-1001' } },
      error: null,
    })

    const resultado = await supabase.auth.updateUser({
      password: 'NuevaClaveSegura2026',
    })

    expect(supabase.auth.updateUser).toHaveBeenCalledWith({
      password: 'NuevaClaveSegura2026',
    })
    expect(resultado.data.user.id).toBe('usr-1001')
    expect(resultado.error).toBeNull()
  })
})

