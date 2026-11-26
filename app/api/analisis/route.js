import { createClient } from '@supabase/supabase-js'
import { subirImagen, eliminarImagen, crearUrlImagenTemporal } from '@/lib/cloudinary'
import { analizarImagenConGemini, fundamentarResultadoConGemini, GEMINI_MODEL, PROMPT_VERSION } from '@/lib/gemini'
import { inspeccionarImagen, LIMITES_IMAGEN } from '@/lib/image-validation.mjs'
import { consumirCuota } from '@/lib/rate-limit.mjs'
import { recuperarEvidencia } from '@/lib/rag/retrieve'

const MAXIMO_FORMULARIO = LIMITES_IMAGEN.bytesMaximos + 1024 * 1024

function respuestaError(mensaje, status, detalles = null) {
  return Response.json({ datos: detalles, error: mensaje }, { status })
}

function clienteAutenticado(token) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) throw new Error('Supabase no está configurado en el servidor.')
  return createClient(url, anonKey, { global: { headers: { Authorization: `Bearer ${token}` } } })
}

function serializarResultado(resultado) {
  const plaga = resultado.estado === 'sano'
    ? 'Hoja Sana'
    : resultado.estado === 'no_concluyente'
      ? 'No concluyente'
      : resultado.hipotesis[0]?.nombre || 'Sospecha no identificada'

  const descripcion = [
    ...resultado.observaciones,
    ...resultado.limitaciones.map((item) => `Limitación: ${item}`),
  ].join('\n')

  const recomendacion = resultado.recomendaciones_no_quimicas.length
    ? `#### Manejo no químico orientativo\n${resultado.recomendaciones_no_quimicas.map((item) => `- ${item}`).join('\n')}\n\n#### Tratamiento químico\n- No se muestran productos ni dosis sin una autorización vigente verificada para olivo y la hipótesis específica.`
    : 'No hay una recomendación técnica verificable para esta muestra. Consulte a un ingeniero agrónomo.'

  return { plaga, descripcion, recomendacion }
}

export async function POST(request) {
  let urlImagen = null
  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > MAXIMO_FORMULARIO) return respuestaError('La solicitud supera el tamaño permitido.', 413)

    const authHeader = request.headers.get('authorization')
    if (!authHeader?.startsWith('Bearer ')) return respuestaError('No autorizado. Se requiere una sesión válida.', 401)
    const token = authHeader.slice(7).trim()
    const userSupabase = clienteAutenticado(token)
    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) return respuestaError('Token inválido o sesión expirada.', 401)

    const cuotaUsuario = consumirCuota(`analisis:usuario:${user.id}`, {
      maximo: Number(process.env.ANALYSIS_RATE_LIMIT_PER_HOUR || 10),
      ventanaMs: 60 * 60 * 1000,
    })
    const cuotaProyecto = consumirCuota('analisis:proyecto', {
      maximo: Number(process.env.ANALYSIS_PROJECT_LIMIT_PER_HOUR || 100),
      ventanaMs: 60 * 60 * 1000,
    })
    if (!cuotaUsuario.permitido || !cuotaProyecto.permitido) {
      return respuestaError('Se alcanzó la cuota temporal de análisis. Intente más tarde.', 429)
    }

    const formData = await request.formData()
    const archivo = formData.get('imagen')
    if (!archivo || !(archivo instanceof File)) return respuestaError('Debe adjuntar una imagen.', 400)

    const buffer = Buffer.from(await archivo.arrayBuffer())
    const imagen = inspeccionarImagen(buffer, archivo.type)

    const resultadoVisual = await analizarImagenConGemini(buffer, imagen.mime)
    if (resultadoVisual.estado === 'no_olivo') {
      return respuestaError('La imagen no parece corresponder a un olivo. No se guardó ningún diagnóstico.', 422, resultadoVisual)
    }

    const fragmentos = await recuperarEvidencia(userSupabase, resultadoVisual)
    const resultado = await fundamentarResultadoConGemini(resultadoVisual, fragmentos)
    const legado = serializarResultado(resultado)

    // Se almacena únicamente después de validar tanto la imagen como la salida estructurada.
    urlImagen = await subirImagen(buffer, imagen.mime)

    const { data: nuevoAnalisis, error: dbError } = await userSupabase
      .from('analisis')
      .insert({
        usuario_id: user.id,
        imagen_url: urlImagen,
        plaga_detectada: legado.plaga,
        confianza: 0,
        severidad: resultado.severidad,
        descripcion: legado.descripcion,
        recomendacion: legado.recomendacion,
        modelo_version: GEMINI_MODEL,
        prompt_version: PROMPT_VERSION,
        estado: resultado.estado,
        observaciones: resultado.observaciones,
        hipotesis: resultado.hipotesis,
        limitaciones: resultado.limitaciones,
        recomendaciones_no_quimicas: resultado.recomendaciones_no_quimicas,
        requiere_revision_agronomica: resultado.requiere_revision_agronomica,
      })
      .select()
      .single()

    if (dbError || !nuevoAnalisis) {
      await eliminarImagen(urlImagen)
      urlImagen = null
      console.error('No se pudo persistir el análisis:', dbError?.message)
      return respuestaError('No se pudo registrar el análisis. La imagen cargada fue eliminada.', 500)
    }

    const fuentesUsadas = fragmentos.filter((item) => resultado.fuentes_ids.includes(item.id))
    if (fuentesUsadas.length) {
      const { error: fuentesError } = await userSupabase.from('fuentes_analisis').insert(
        fuentesUsadas.map((item) => ({ analisis_id: nuevoAnalisis.id, fragmento_id: item.id }))
      )
      if (fuentesError) {
        await userSupabase.from('analisis').delete().eq('id', nuevoAnalisis.id).eq('usuario_id', user.id)
        await eliminarImagen(urlImagen)
        urlImagen = null
        console.error('No se pudieron persistir las fuentes del análisis:', fuentesError.message)
        return respuestaError('No se pudo guardar la trazabilidad documental; el análisis fue descartado.', 500)
      }
    }

    if (resultado.estado === 'sospecha') {
      await userSupabase.from('notificaciones').insert({
        usuario_id: user.id,
        mensaje: `Análisis orientativo completado: ${legado.plaga}. Revise las limitaciones y fuentes antes de actuar.`,
        tipo: resultado.severidad === 'grave' ? 'alerta' : 'analisis_completo',
        leida: false,
      })
    }

    urlImagen = null
    return Response.json({ datos: { ...nuevoAnalisis, imagen_url: crearUrlImagenTemporal(nuevoAnalisis.imagen_url), fuentes: fuentesUsadas }, error: null }, { status: 200 })
  } catch (error) {
    if (urlImagen) await eliminarImagen(urlImagen)
    console.error('Error seguro en POST /api/analisis:', error)
    const mensaje = error instanceof Error ? error.message : 'No se pudo completar el análisis.'
    const esConfiguracion = mensaje.includes('no está configurado') || mensaje.includes('Falta GEMINI_API_KEY')
    return respuestaError(mensaje, esConfiguracion ? 503 : 400)
  }
}
