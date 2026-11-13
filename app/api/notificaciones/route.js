// ============================================================
// NOMBRE OBJETO: app/api/notificaciones/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-07, RF-08
// CASO DE USO: UC-20 (Gestionar notificaciones)
// DESCRIPCION: Endpoints GET (listar notificaciones del usuario) y PUT
//              (marcar notificaciones como leídas).
// ============================================================

import { createClient } from '@supabase/supabase-js'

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
 * Controlador GET para consultar todas las notificaciones activas del usuario.
 *
 * @param {Request} request - Petición HTTP con token Bearer.
 * @returns {Promise<Response>} Lista de notificaciones del usuario.
 */
export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return respuestaError('No autorizado. Se requiere token Bearer.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const token = authHeader.split(' ')[1]
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const userSupabase = createClient(urlSupabase, claveAnonimaSupabase, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return respuestaError('Token invalido o sesion expirada.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const { data: notificaciones, error: dbError } = await userSupabase
      .from('notificaciones')
      .select('*')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false })

    if (dbError) {
      return respuestaError('Error al recuperar las notificaciones.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    return respuestaExitosa(notificaciones, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('Ocurrio un error inesperado al procesar la solicitud.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}

/**
 * Controlador PUT para marcar una notificación específica o todas como leídas.
 *
 * @param {Request} request - Petición HTTP con JSON conteniendo id o flag marcarTodas.
 * @returns {Promise<Response>} Registro(s) de notificaciones actualizados.
 */
export async function PUT(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return respuestaError('No autorizado. Se requiere token Bearer.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const token = authHeader.split(' ')[1]
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const userSupabase = createClient(urlSupabase, claveAnonimaSupabase, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return respuestaError('Token invalido o sesion expirada.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const body = await request.json().catch(() => ({}))
    const { id, marcarTodas } = body

    if (marcarTodas) {
      const { data: actualizadas, error: updateError } = await userSupabase
        .from('notificaciones')
        .update({ leida: true })
        .eq('usuario_id', user.id)
        .select()

      if (updateError) {
        return respuestaError('No se pudieron actualizar las notificaciones.', CODIGOS_HTTP.INTERNAL_ERROR)
      }

      return respuestaExitosa(actualizadas, CODIGOS_HTTP.OK)
    }

    if (!id) {
      return respuestaError('Falta especificar el id de la notificacion o el flag marcarTodas.', CODIGOS_HTTP.BAD_REQUEST)
    }

    const { data: actualizada, error: updateError } = await userSupabase
      .from('notificaciones')
      .update({ leida: true })
      .eq('id', id)
      .eq('usuario_id', user.id)
      .select()
      .single()

    if (updateError) {
      return respuestaError('No se pudo actualizar la notificacion seleccionada.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    return respuestaExitosa(actualizada, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('Ocurrio un error inesperado al procesar la solicitud.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
