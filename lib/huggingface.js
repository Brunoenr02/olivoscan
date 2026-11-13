// ============================================================
// NOMBRE OBJETO: lib/huggingface.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-02 (Diagnóstico mediante IA)
// CASO DE USO: UC-07 (Analizar imagen de hoja)
// DESCRIPCION: Conexión con el motor de IA en Hugging Face. Utiliza un
//              mockup en desarrollo para simular los diagnósticos.
// ============================================================

// Constante de control para inferencia simulada en entorno de desarrollo
const USAR_MOCKUP = true
const RETARDO_RED_SIMULACION_MS = 2000

// Listado de plagas y diagnósticos de contingencia para pruebas offline
const PLAGAS_MOCKUP = [
  {
    plaga: 'Mosca del olivo',
    confianza: 87.3,
    severidad: 'moderado',
    descripcion: 'Presencia de larvas en el fruto que afectan la pulpa y reducen la calidad del aceite. Se recomienda inspección detallada de los frutos afectados.',
    modelo_version: 'mock-v1',
  },
  {
    plaga: 'Prays del olivo (Polilla)',
    confianza: 93.5,
    severidad: 'grave',
    descripcion: 'La polilla del olivo ataca hojas, flores y frutos en sus distintas generaciones. Genera caida masiva de flores y frutos en verano.',
    modelo_version: 'mock-v1',
  },
  {
    plaga: 'Cochinilla tiznada (Saissetia oleae)',
    confianza: 81.2,
    severidad: 'leve',
    descripcion: 'Insecto chupador de savia que segrega melaza. Esto propicia la aparicion del hongo de la negrilla en hojas y tallos tiernos.',
    modelo_version: 'mock-v1',
  },
  {
    plaga: 'Repilo del olivo (Spilocaea oleagina)',
    confianza: 78.6,
    severidad: 'moderado',
    descripcion: 'Enfermedad fungica caracterizada por manchas circulares oscuras rodeadas de un halo amarillento en las hojas, provocando caida de follaje.',
    modelo_version: 'mock-v1',
  },
  {
    plaga: 'Hoja Sana',
    confianza: 99.1,
    severidad: 'leve',
    descripcion: 'La hoja analizada se encuentra en optimas condiciones. No se observan sintomas de plagas, hongos ni deficiencias nutricionales visibles.',
    modelo_version: 'mock-v1',
  },
]

/**
 * Procesa la imagen foliar enviada conectando con el modelo en Hugging Face Spaces
 * o resolviendo mediante simulación agronómica en modo de desarrollo.
 *
 * @param {string} imagenUrl - URL pública o Base64 de la imagen.
 * @returns {Promise<Object>} Resultado del diagnóstico con plaga, certeza, severidad y descripción.
 * @throws {Error} Si falla la conexión de red con el modelo de inferencia.
 */
export async function analizarImagen(imagenUrl) {
  try {
    if (USAR_MOCKUP) {
      await new Promise((resolve) => setTimeout(resolve, RETARDO_RED_SIMULACION_MS))
      const diagnosticoSimulado = PLAGAS_MOCKUP[Math.floor(Math.random() * PLAGAS_MOCKUP.length)]
      return diagnosticoSimulado
    }

    if (!process.env.HUGGINGFACE_API_URL) {
      throw new Error('La variable de entorno HUGGINGFACE_API_URL no esta definida.')
    }

    const response = await fetch(process.env.HUGGINGFACE_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ imagen_url: imagenUrl }),
    })

    if (!response.ok) {
      throw new Error('Error al conectar con la API de inferencia de Hugging Face.')
    }

    const resultadoInferencia = await response.json()
    return resultadoInferencia
  } catch (error) {
    throw new Error(error.message || 'No se pudo completar el analisis de la imagen.')
  }
}
