// ============================================================
// NOMBRE OBJETO: app/api/auth/registro/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-09 (Autenticación y control de acceso)
// CASO DE USO: UC-01 (Registrar Cuenta)
// DESCRIPCION: Endpoint para el registro de nuevos usuarios en el
//              servidor, utilizando Supabase Auth y pasando metadatos.
// ============================================================

import { supabase } from '@/lib/supabase'

const CODIGOS_HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  INTERNAL_ERROR: 500,
}

function respuestaError(mensaje, status = CODIGOS_HTTP.BAD_REQUEST) {
  return Response.json({ datos: null, error: mensaje }, { status })
}

function respuestaExitosa(datos, status = CODIGOS_HTTP.OK) {
  return Response.json({ datos, error: null }, { status })
}

/**
 * Controlador POST para registrar una nueva cuenta de agricultor en Supabase Auth.
 *
 * @param {Request} request - Petición HTTP con datos de registro (email, password, nombre, zonaGeografica).
 * @returns {Promise<Response>} Respuesta JSON con el resultado del registro.
 */
export async function POST(request) {
  try {
    const datosRegistro = await request.json().catch(() => ({}))
    const { email, password, nombre, zonaGeografica } = datosRegistro

    if (!email || !password || !nombre) {
      return respuestaError('El nombre, correo electronico y contrasena son obligatorios.', CODIGOS_HTTP.BAD_REQUEST)
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          nombre,
          zona_geografica: zonaGeografica || '',
        },
      },
    })

    if (error) {
      const errorMsgLower = (error.message || '').toLowerCase()
      if (errorMsgLower.includes('already registered')) {
        return respuestaError('El correo electronico ingresado ya se encuentra registrado.', CODIGOS_HTTP.BAD_REQUEST)
      }
      return respuestaError(error.message || 'Ocurrio un problema al registrar la cuenta. Verifique los datos.', CODIGOS_HTTP.BAD_REQUEST)
    }

    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return respuestaError('El correo electronico ingresado ya se encuentra registrado.', CODIGOS_HTTP.BAD_REQUEST)
    }

    return respuestaExitosa(data, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('No se pudo procesar la solicitud de registro.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
