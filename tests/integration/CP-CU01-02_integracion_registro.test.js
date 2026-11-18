// ============================================================
// ARCHIVO: tests/integration/CP-CU01-02_integracion_registro.test.js
// CASO DE PRUEBA: CP-CU01-02 (Prueba de Integración)
// MODULO: Registro de Agricultores (UC-01 / RF-009)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from '@/app/api/auth/registro/route'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
    },
  },
}))

describe('CP-CU01-02: Integración de registro con Supabase Auth y perfil de usuario (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe rechazar con HTTP 400 cuando falta el nombre, correo o contraseña', async () => {
    const request = new Request('http://localhost:3000/api/auth/registro', {
      method: 'POST',
      body: JSON.stringify({ email: 'carlos@olivoscan.com' }), // Faltan nombre y contraseña
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(400)
    expect(json.error).toContain('El nombre, correo electronico y contrasena son obligatorios')
    expect(supabase.auth.signUp).not.toHaveBeenCalled()
  })

  it('2. Debe enviar correctamente los metadatos de perfil (nombre y zona geográfica) a Supabase Auth', async () => {
    supabase.auth.signUp.mockResolvedValueOnce({
      data: {
        user: { id: 'usr-new-001', email: 'carlos@olivoscan.com' },
        session: null,
      },
      error: null,
    })

    const request = new Request('http://localhost:3000/api/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        email: 'carlos@olivoscan.com',
        password: 'PasswordSegura2026',
        nombre: 'Carlos Mamani',
        zonaGeografica: 'La Yarada, Tacna',
      }),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(supabase.auth.signUp).toHaveBeenCalledWith({
      email: 'carlos@olivoscan.com',
      password: 'PasswordSegura2026',
      options: {
        data: {
          nombre: 'Carlos Mamani',
          zona_geografica: 'La Yarada, Tacna',
        },
      },
    })
    expect(json.datos.user.id).toBe('usr-new-001')
  })

  it('3. Debe capturar y propagar los errores de Supabase Auth (ej. usuario ya existente)', async () => {
    supabase.auth.signUp.mockResolvedValueOnce({
      data: { user: null },
      error: { message: 'User already registered' },
    })

    const request = new Request('http://localhost:3000/api/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        email: 'carlos@olivoscan.com',
        password: 'PasswordSegura2026',
        nombre: 'Carlos Mamani',
      }),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(400)
    expect(json.error).toBe('El correo electronico ingresado ya se encuentra registrado.')
  })

  it('4. Debe manejar excepciones inesperadas devolviendo HTTP 500', async () => {
    supabase.auth.signUp.mockRejectedValueOnce(new Error('Fallo crítico en conexión con base de datos'))

    const request = new Request('http://localhost:3000/api/auth/registro', {
      method: 'POST',
      body: JSON.stringify({
        email: 'carlos@olivoscan.com',
        password: 'PasswordSegura2026',
        nombre: 'Carlos Mamani',
      }),
    })

    const response = await POST(request)
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.error).toBe('No se pudo procesar la solicitud de registro.')
  })
})
