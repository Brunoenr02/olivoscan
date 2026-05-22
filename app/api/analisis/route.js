// ============================================================
// ARCHIVO: app/api/analisis/route.js
// DESCRIPCION: Endpoint POST que recibe la imagen de la hoja de olivo,
//              la sube a Cloudinary o almacenamiento local y llama
//              al modelo de IA para obtener el diagnostico. Guarda
//              el resultado en la tabla public.analisis de Supabase.
// SPRINT: 2
// RF: RF-001, RF-002, RF-003
// ============================================================

import { createClient } from '@supabase/supabase-js'
import { subirImagen } from '@/lib/cloudinary'
import { analizarImagen } from '@/lib/huggingface'
import { generarRecomendacion } from '@/lib/ia-generativa'

export async function POST(request) {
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

    // Inicializar cliente de Supabase temporal con el token del usuario para respetar RLS
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const userSupabase = createClient(urlSupabase, claveAnonimaSupabase, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    // Obtener informacion del usuario autenticado
    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return Response.json(
        { datos: null, error: 'Token invalido o sesion expirada.' },
        { status: 401 }
      )
    }

    // 2. Extraer archivo de imagen desde FormData
    const formData = await request.formData()
    const archivoImagen = formData.get('imagen')

    if (!archivoImagen || !(archivoImagen instanceof File)) {
      return Response.json(
        { datos: null, error: 'No se subio ninguna imagen valida.' },
        { status: 400 }
      )
    }

    // Convertir el archivo a Buffer
    const arrayBuffer = await archivoImagen.arrayBuffer()
    const fileBuffer = Buffer.from(arrayBuffer)
    const mimeType = archivoImagen.type

    // 3. Subir la imagen a Cloudinary (o public/uploads local)
    const urlImagen = await subirImagen(fileBuffer, mimeType)

    // 4. Analizar la imagen con Hugging Face (mockup o real)
    const objDiagnostico = await analizarImagen(urlImagen)

    // Generar la recomendacion de tratamiento de IA (real o fallback offline)
    const recomendacionText = await generarRecomendacion(objDiagnostico.plaga, objDiagnostico.severidad)

    // 5. Guardar el analisis en Supabase
    // La RLS de Supabase garantizara que el usuario_id coincida con auth.uid()
    const { data: objNuevoAnalisis, error: dbError } = await userSupabase
      .from('analisis')
      .insert({
        usuario_id: user.id,
        imagen_url: urlImagen,
        plaga_detectada: objDiagnostico.plaga,
        confianza: objDiagnostico.confianza,
        severidad: objDiagnostico.severidad,
        descripcion: objDiagnostico.descripcion,
        recomendacion: recomendacionText,
        modelo_version: objDiagnostico.modelo_version,
      })
      .select()
      .single()

    if (dbError) {
      console.error('Error al guardar analisis en base de datos:', dbError)
      return Response.json(
        { datos: null, error: 'No se pudo registrar el analisis en la base de datos.' },
        { status: 500 }
      )
    }

    // Registrar notificaciones correspondientes
    const notificacionesAInsertar = [
      {
        usuario_id: user.id,
        mensaje: `Analisis de salud foliar completado: se ha detectado ${objDiagnostico.plaga} con nivel de severidad ${objDiagnostico.severidad}.`,
        tipo: 'analisis_completo',
        leida: false
      }
    ]

    // Si la severidad es grave, agregar alerta adicional
    if (objDiagnostico.severidad === 'grave') {
      notificacionesAInsertar.push({
        usuario_id: user.id,
        mensaje: `Alerta de riesgo: se ha detectado la plaga ${objDiagnostico.plaga} con nivel de severidad grave. Tome medidas inmediatas.`,
        tipo: 'alerta',
        leida: false
      })
    }

    const { error: notifError } = await userSupabase
      .from('notificaciones')
      .insert(notificacionesAInsertar)

    if (notifError) {
      console.error('Error al insertar notificaciones:', notifError)
    }

    // 6. Devolver respuesta estandar exitosa
    return Response.json({ datos: objNuevoAnalisis, error: null })

  } catch (error) {
    console.error('Error critico en API route de analisis:', error)
    return Response.json(
      { datos: null, error: 'Ocurrio un error inesperado al procesar la solicitud.' },
      { status: 500 }
    )
  }
}
