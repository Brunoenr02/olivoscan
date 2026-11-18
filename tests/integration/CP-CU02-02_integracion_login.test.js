// ============================================================
// ARCHIVO: tests/integration/CP-CU02-02_integracion_login.test.js
// CASO DE PRUEBA: CP-CU02-02 (Prueba de Integración)
// MODULO: Autenticación e Inicio de Sesión (UC-02 / RF-009)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/auth/login/route'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(),
    },
  },
}))

describe('CP-CU02-02: Integración de autenticación con Supabase Auth (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe rechazar con HTTP 400 cuando falta el correo o la contraseña', async () => {
    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email: 'carlos@olivoscan.com' }), // Sin password
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(400)
    expect(json.error).toContain('El correo electronico y la contrasena son obligatorios')
    expect(supabase.auth.signInWithPassword).not.toHaveBeenCalled()
  })

  it('2. Debe retornar HTTP 401 ante credenciales inválidas', async () => {
    supabase.auth.signInWithPassword.mockResolvedValueOnce({
      data: { user: null, session: null },
      error: { message: 'Invalid login credentials' },
    })

    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'carlos@olivoscan.com',
        password: 'ClaveErronea',
      }),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(401)
    expect(json.error).toBe('Credenciales invalidas o cuenta no registrada.')
  })

  it('3. Debe retornar HTTP 200 y datos de sesión cuando las credenciales son correctas', async () => {
    supabase.auth.signInWithPassword.mockResolvedValueOnce({
      data: {
        user: { id: 'usr-1001', email: 'carlos@olivoscan.com' },
        session: { access_token: 'valid-jwt-token', expires_at: 1800000000 },
      },
      error: null,
    })

    const request = new Request('http://localhost:3000/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        email: 'carlos@olivoscan.com',
        password: 'ClaveCorrecta2026',
      }),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.datos.user.id).toBe('usr-1001')
    expect(json.datos.session.access_token).toBe('valid-jwt-token')
  })
})

