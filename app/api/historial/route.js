// ============================================================
// ARCHIVO: app/api/historial/route.js
// MODULO: Historial
// DESCRIPCION: Endpoint GET para obtener el historial de analisis
//              realizados por el usuario autenticado.
// SPRINT: 4
// RF: RF-005
// ============================================================

import { createClient } from '@supabase/supabase-js'

// GET /api/historial
// Retorna la lista de diagnosticos del usuario autenticado ordenados por fecha descendente.
export async function GET(request) {
  try {
    // 1. Validar autenticacion mediante Token Bearer
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json(
        { datos: null, error: 'No autorizado. Se requiere token Bearer.' },
        { status: 401 }
      )
    }

    const token = authHeader.split(' ')[1]
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    // Inicializar cliente temporal de Supabase con el token del usuario para respetar politicas RLS
    const userSupabase = createClient(urlSupabase, claveAnonimaSupabase, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    // Validar token y obtener informacion del usuario activo
    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return Response.json(
        { datos: null, error: 'Token invalido o sesion expirada.' },
        { status: 401 }
      )
    }

    // 2. Consultar el historial de analisis del usuario en Supabase
    // Filtramos por usuario_id (adicional a lo que RLS ya restringe) y ordenamos descendente para ver lo mas nuevo primero
    const { data: objAnalisisLista, error: dbError } = await userSupabase
      .from('analisis')
      .select('*')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false })

    if (dbError) {
      console.error('Error al obtener el historial de analisis:', dbError)
      return Response.json(
        { datos: null, error: 'Error al recuperar el historial de analisis de la base de datos.' },
        { status: 500 }
      )
    }

    // 3. Retornar respuesta estructurada exitosa
    return Response.json({ datos: objAnalisisLista, error: null })

  } catch (error) {
    console.error('Error critico en GET /api/historial:', error)
    return Response.json(
      { datos: null, error: 'Ocurrio un error inesperado al recuperar el historial.' },
      { status: 500 }
    )
  }
}
