// ============================================================
// NOMBRE OBJETO: app/api/auth/login/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-09 (Autenticación y control de acceso)
// CASO DE USO: UC-02 (Iniciar Sesión)
// DESCRIPCION: Endpoint para el inicio de sesión de usuarios en el
//              servidor, interactuando con Supabase Auth.
// ============================================================

import { supabase } from '@/lib/supabase'

const CODIGOS_HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  INTERNAL_ERROR: 500,
}

function respuestaError(mensaje, status = CODIGOS_HTTP.BAD_REQUEST) {
  return Response.json({ datos: null, error: mensaje }, { status })
}

function respuestaExitosa(datos, status = CODIGOS_HTTP.OK) {
  return Response.json({ datos, error: null }, { status })
}

/**
 * Controlador POST para autenticar usuarios con correo y contraseña en Supabase Auth.
 *
 * @param {Request} request - Petición HTTP con cuerpo JSON conteniendo email y password.
 * @returns {Promise<Response>} Respuesta JSON con datos de sesión o mensaje de error.
 */
export async function POST(request) {
  try {
    const credenciales = await request.json().catch(() => ({}))
    const { email, password } = credenciales

    if (!email || !password) {
      return respuestaError('El correo electronico y la contrasena son obligatorios.', CODIGOS_HTTP.BAD_REQUEST)
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      return respuestaError('Credenciales invalidas o cuenta no registrada.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    return respuestaExitosa(data, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('No se pudo procesar la solicitud de inicio de sesion.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
