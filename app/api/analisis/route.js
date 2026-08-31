// ============================================================
// NOMBRE OBJETO: app/api/analisis/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen), RF-02, RF-03
// DESCRIPCION: Controlador API Route (POST) que recibe el archivo binario
//              de imagen de la hoja de olivo, valida autenticación y tipo
//              MIME, sube a Cloudinary/local, invoca modelo de IA y
//              persiste el resultado en Supabase.
// ============================================================

import { createClient } from '@supabase/supabase-js'
import { subirImagen } from '@/lib/cloudinary'
import { analizarImagenConGemini } from '@/lib/gemini'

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

    // 4. Analizar la imagen con Gemini (soporta API real y mockup local)
    const objDiagnostico = await analizarImagenConGemini(fileBuffer, mimeType)

    // Validar si la imagen corresponde a un olivo
    if (!objDiagnostico.es_olivo) {
      return Response.json(
        { datos: null, error: objDiagnostico.mensaje_error || 'La imagen no corresponde a una hoja, rama o fruto de olivo.' },
        { status: 400 }
      )
    }

    // Mapear los nombres de la plaga
    const plagaDetectada = objDiagnostico.tiene_plaga && objDiagnostico.diagnostico?.plaga_nombre_comun
      ? objDiagnostico.diagnostico.plaga_nombre_comun
      : 'Hoja Sana'

    // Mapear confianza
    const confianzaVal = objDiagnostico.diagnostico?.porcentaje_certeza !== undefined
      ? objDiagnostico.diagnostico.porcentaje_certeza
      : 0

    // Mapear nivel de severidad al check constraint de Supabase ('leve', 'moderado', 'grave')
    let severidadMapeada = 'leve'
    const nivelSeveridad = objDiagnostico.diagnostico?.nivel_severidad
    if (nivelSeveridad === 'Moderado') {
      severidadMapeada = 'moderado'
    } else if (nivelSeveridad === 'Severo') {
      severidadMapeada = 'grave'
    } else {
      severidadMapeada = 'leve' // "Leve", "Ninguno" o no mapeados
    }

    // Mapear descripción de síntomas
    const descripcionVal = objDiagnostico.diagnostico?.sintomas_observados || 'Sin síntomas observados o diagnóstico de hoja sana.'

    // Formatear recomendaciones en la estructura Markdown que el frontend parsea
    const cultural = objDiagnostico.recomendaciones?.cultural_mecanico || 'No se detallan controles culturales específicos.'
    const biologico = objDiagnostico.recomendaciones?.biologico_ecologico || 'No se detallan controles biológicos específicos.'
    const quimico = objDiagnostico.recomendaciones?.quimico_senasa || 'No se justifica control químico sintético.'

    const recomendacionText = `#### Tratamiento Organico y Preventivo
- **Control Cultural y Mecánico**: ${cultural}
- **Control Biológico y Ecológico**: ${biologico}

#### Tratamiento Quimico
- **Control Químico (SENASA)**: ${quimico}

#### Advertencias y Seguridad
- **Regulaciones y Seguridad**: Aplicar bajo supervisión de un agrónomo colegiado. Respetar los periodos de carencia e intervalos de seguridad vigentes establecidos por el Servicio Nacional de Sanidad Agraria (SENASA) de Perú. Usar equipo de protección.`

    const modeloVersion = 'gemini-3.1-flash-lite'

    // 5. Guardar el analisis en Supabase
    // La RLS de Supabase garantizara que el usuario_id coincida con auth.uid()
    const { data: objNuevoAnalisis, error: dbError } = await userSupabase
      .from('analisis')
      .insert({
        usuario_id: user.id,
        imagen_url: urlImagen,
        plaga_detectada: plagaDetectada,
        confianza: confianzaVal,
        severidad: severidadMapeada,
        descripcion: descripcionVal,
        recomendacion: recomendacionText,
        modelo_version: modeloVersion,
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
        mensaje: `Análisis de salud foliar completado: se ha detectado ${plagaDetectada} con nivel de severidad ${severidadMapeada}.`,
        tipo: 'analisis_completo',
        leida: false
      }
    ]

    // Si la severidad es grave, agregar alerta adicional
    if (severidadMapeada === 'grave') {
      notificacionesAInsertar.push({
        usuario_id: user.id,
        mensaje: `Alerta de riesgo: se ha detectado la plaga ${plagaDetectada} con nivel de severidad grave. Tome medidas inmediatas.`,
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
      { datos: null, error: error.message || 'Ocurrio un error inesperado al procesar la solicitud.' },
      { status: 500 }
    )
  }
}
