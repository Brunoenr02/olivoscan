import { analizarImagenConGemini, GEMINI_MODEL, PROMPT_VERSION } from '@/lib/gemini'
import { inspeccionarImagen, LIMITES_IMAGEN } from '@/lib/image-validation.mjs'
import { consumirCuota } from '@/lib/rate-limit.mjs'

export const runtime = 'nodejs'

const MAXIMO_FORMULARIO = LIMITES_IMAGEN.bytesMaximos + 1024 * 1024

function respuestaError(mensaje, status) {
  return Response.json({ datos: null, error: mensaje }, { status })
}

function pruebaLocalHabilitada() {
  return process.env.NODE_ENV !== 'production' && process.env.ENABLE_LOCAL_GEMINI_TEST === 'true'
}

export async function POST(request) {
  if (!pruebaLocalHabilitada()) {
    return respuestaError('La prueba local no esta habilitada.', 404)
  }

  try {
    const contentLength = Number(request.headers.get('content-length') || 0)
    if (contentLength > MAXIMO_FORMULARIO) return respuestaError('La solicitud supera el tamano permitido.', 413)

    const cuota = consumirCuota('analisis:prueba-local', {
      maximo: Number(process.env.ANALYSIS_PROJECT_LIMIT_PER_HOUR || 100),
      ventanaMs: 60 * 60 * 1000,
    })
    if (!cuota.permitido) return respuestaError('Se alcanzo la cuota temporal de pruebas.', 429)

    const formData = await request.formData()
    const archivo = formData.get('imagen')
    if (!archivo || !(archivo instanceof File)) return respuestaError('Debe adjuntar una imagen.', 400)

    const buffer = Buffer.from(await archivo.arrayBuffer())
    const imagen = inspeccionarImagen(buffer, archivo.type)
    const resultado = await analizarImagenConGemini(buffer, imagen.mime)

    return Response.json({
      datos: { ...resultado, modelo_version: GEMINI_MODEL, prompt_version: PROMPT_VERSION, persistido: false },
      error: null,
    })
  } catch (error) {
    console.error('Error en la prueba local de Gemini:', error)
    const mensaje = error instanceof Error ? error.message : 'No se pudo completar la prueba local.'
    return respuestaError(mensaje, mensaje.includes('Falta GEMINI_') ? 503 : 400)
  }
}
