// ============================================================
// NOMBRE OBJETO: app/api/historial/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-05 (Historial de análisis con filtros y comparación)
// CASO DE USO: UC-12 (Consultar Historial), UC-16 (Eliminar registro)
// DESCRIPCION: Endpoints GET y DELETE para obtener y eliminar el historial
//              de análisis del usuario.
// ============================================================

import { createClient } from '@supabase/supabase-js'
import { eliminarImagen } from '@/lib/cloudinary'

const CODIGOS_HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  NOT_FOUND: 404,
  INTERNAL_ERROR: 500,
}

function respuestaError(mensaje, status = CODIGOS_HTTP.BAD_REQUEST) {
  return Response.json({ datos: null, error: mensaje }, { status })
}

function respuestaExitosa(datos, status = CODIGOS_HTTP.OK) {
  return Response.json({ datos, error: null }, { status })
}

/**
 * Controlador GET para listar el historial de análisis foliares del usuario autenticado.
 *
 * @param {Request} request - Petición HTTP con cabecera Authorization Bearer.
 * @returns {Promise<Response>} Respuesta JSON con la lista de diagnósticos en orden cronológico inverso.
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

    const { data: listaAnalisis, error: dbError } = await userSupabase
      .from('analisis')
      .select('*')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false })

    if (dbError) {
      return respuestaError('Error al recuperar el historial de analisis de la base de datos.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    return respuestaExitosa(listaAnalisis, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('Ocurrio un error inesperado al recuperar el historial.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}

/**
 * Controlador DELETE para eliminar un análisis específico y su archivo asociado en Cloudinary.
 *
 * @param {Request} request - Petición HTTP con query param id.
 * @returns {Promise<Response>} Respuesta JSON con confirmación de eliminación.
 */
export async function DELETE(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return respuestaError('No autorizado. Se requiere token Bearer.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const token = authHeader.split(' ')[1]
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!serviceRoleKey) {
      return respuestaError('Configuracion de seguridad incompleta en el servidor.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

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

    const { searchParams } = new URL(request.url)
    const idAnalisis = searchParams.get('id')

    if (!idAnalisis) {
      return respuestaError('Falta el identificador unico del analisis.', CODIGOS_HTTP.BAD_REQUEST)
    }

    const supabaseAdmin = createClient(urlSupabase, serviceRoleKey)

    const { data: analisis, error: selectError } = await supabaseAdmin
      .from('analisis')
      .select('imagen_url')
      .eq('id', idAnalisis)
      .eq('usuario_id', user.id)
      .single()

    if (selectError || !analisis) {
      return respuestaError('El diagnostico solicitado no existe o no pertenece al usuario.', CODIGOS_HTTP.NOT_FOUND)
    }

    if (analisis.imagen_url) {
      await eliminarImagen(analisis.imagen_url)
    }

    const { error: dbError } = await supabaseAdmin
      .from('analisis')
      .delete()
      .eq('id', idAnalisis)
      .eq('usuario_id', user.id)

    if (dbError) {
      return respuestaError('Error al eliminar el analisis de la base de datos.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    return respuestaExitosa({ id: idAnalisis }, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('Ocurrio un error inesperado al eliminar el analisis.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
