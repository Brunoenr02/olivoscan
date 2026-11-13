// ============================================================
// NOMBRE OBJETO: app/api/analisis/compartido/[id]/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-06 (Exportación y compartición de reportes)
// CASO DE USO: UC-15 (Compartir Diagnóstico)
// DESCRIPCION: Endpoint público GET para obtener un diagnóstico específico
//              mediante su UUID de análisis, utilizando la clave de rol de
//              servicio para omitir las restricciones RLS de forma
//              controlada y segura para agrónomos externos.
// ============================================================

import { createClient } from '@supabase/supabase-js'

const CODIGOS_HTTP = {
  OK: 200,
  BAD_REQUEST: 400,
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
 * Controlador GET público para obtener la ficha de un diagnóstico compartido por UUID.
 *
 * @param {Request} request - Petición HTTP entrante.
 * @param {Object} context - Contexto dinámico de ruta con los parámetros.
 * @param {Promise<{ id: string }>} context.params - Promesa de parámetros dinámicos de Next.js.
 * @returns {Promise<Response>} Respuesta JSON estructurada con el análisis o error.
 */
export async function GET(request, { params }) {
  try {
    const { id } = await params

    if (!id) {
      return respuestaError('Falta el identificador unico del analisis.', CODIGOS_HTTP.BAD_REQUEST)
    }

    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY

    if (!serviceRoleKey) {
      return respuestaError('Configuracion de seguridad incompleta en el servidor.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    const supabaseAdmin = createClient(urlSupabase, serviceRoleKey)

    const { data: analisis, error: dbError } = await supabaseAdmin
      .from('analisis')
      .select('id, imagen_url, plaga_detectada, confianza, severidad, descripcion, recomendacion, plaga_corregida, notas, modelo_version, creado_en')
      .eq('id', id)
      .single()

    if (dbError || !analisis) {
      return respuestaError('El diagnostico solicitado no existe o no esta disponible.', CODIGOS_HTTP.NOT_FOUND)
    }

    return respuestaExitosa(analisis, CODIGOS_HTTP.OK)
  } catch {
    return respuestaError('Ocurrio un error inesperado al recuperar el diagnostico compartido.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
