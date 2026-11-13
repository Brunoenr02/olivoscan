// ============================================================
// NOMBRE OBJETO: lib/gemini.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-02, RF-04
// CASO DE USO: UC-07 (Analizar imagen de hoja), UC-11 (Generar Recomendaciones fitosanitarias)
// DESCRIPCION: Conexión con la API de Gemini para diagnóstico visual de
//              plagas y generación de recomendaciones. Utiliza un mockup
//              en desarrollo si no existe la API Key.
// ============================================================

// Listado de respuestas simuladas realistas en caso de que no haya API Key configurada
const MOCKUP_RESPUESTAS = [
  {
    es_olivo: true,
    mensaje_error: null,
    tiene_plaga: true,
    diagnostico: {
      plaga_nombre_comun: 'Cochinilla negra de la oliva',
      plaga_nombre_cientifico: 'Saissetia oleae',
      porcentaje_certeza: 88,
      nivel_severidad: 'Moderado',
      sintomas_observados: 'Se observan caparazones circulares oscuros con forma de H grabada en la superficie de las hojas y presencia leve de melaza brillante.'
    },
    recomendaciones: {
      cultural_mecanico: 'Realizar podas de aclareo selectivas para aumentar la insolación y ventilación en las zonas interiores de la copa.',
      biologico_ecologico: 'Aplicar jabón potásico al 1.5% para limpiar la melaza y ahogar los estadios larvarios móviles. Fomentar parasitoides como Metaphycus helvolus.',
      quimico_senasa: 'En caso de alta población, aplicar Piriproxifen 10% EC en el momento de máxima eclosión de larvas, respetando las dosis y regulaciones de SENASA Perú.'
    }
  },
  {
    es_olivo: true,
    mensaje_error: null,
    tiene_plaga: true,
    diagnostico: {
      plaga_nombre_comun: 'Repilo del olivo',
      plaga_nombre_cientifico: 'Spilocaea oleagina',
      porcentaje_certeza: 92,
      nivel_severidad: 'Severo',
      sintomas_observados: 'Manchas circulares oscuras rodeadas por un halo amarillento ("ojos de pavo real") visibles en el haz de la hoja y defoliación parcial en ramas interiores.',
    },
    recomendaciones: {
      cultural_mecanico: 'Recoger y destruir las hojas caídas al suelo para disminuir la carga del hongo e inóculo en el suelo. Podar ramas bajas para reducir la humedad.',
      biologico_ecologico: 'Aplicar caldo bordelés o formulados de cobre ecológicos (Hidróxido de cobre) para frenar la germinación de nuevas esporas.',
      quimico_senasa: 'Aplicar fungicidas sistémicos autorizados por SENASA (como Difenoconazol) para controlar el hongo que ya ha penetrado en los tejidos de la hoja.'
    }
  },
  {
    es_olivo: true,
    mensaje_error: null,
    tiene_plaga: false,
    diagnostico: {
      plaga_nombre_comun: 'Hoja Sana',
      plaga_nombre_cientifico: null,
      porcentaje_certeza: 99,
      nivel_severidad: 'Ninguno',
      sintomas_observados: 'Hojas con coloración verde uniforme, sin manchas, defoliaciones ni presencia de insectos chupadores o melazas.',
    },
    recomendaciones: {
      cultural_mecanico: 'Continuar con el régimen normal de riego por goteo optimizando según la evapotranspiración de La Yarada-Los Palos, Tacna.',
      biologico_ecologico: 'Monitorear quincenalmente el follaje para prevenir apariciones tempranas de cochinilla móvil.',
      quimico_senasa: null
    }
  },
  {
    es_olivo: false,
    mensaje_error: 'La imagen subida no corresponde a una hoja, rama o fruto de olivo (se detectó un gato). Por favor, suba una foto nítida de la planta.',
    tiene_plaga: false,
    diagnostico: {
      plaga_nombre_comun: null,
      plaga_nombre_cientifico: null,
      porcentaje_certeza: 0,
      nivel_severidad: 'Ninguno',
      sintomas_observados: null
    },
    recomendaciones: {
      cultural_mecanico: null,
      biologico_ecologico: null,
      quimico_senasa: null
    }
  }
]

/**
 * Analiza una imagen utilizando la API oficial de Google Gemini.
 * @param {Buffer} fileBuffer Buffer binario de la imagen
 * @param {string} mimeType Tipo MIME de la imagen (ej: 'image/jpeg')
 * @returns {Promise<Object>} JSON con la estructura solicitada
 */
export async function analizarImagenConGemini(fileBuffer, mimeType) {
  const apiKey = process.env.GEMINI_API_KEY
  const modelName = 'gemini-3.1-flash-lite'

  // Si no hay API Key, usar mockup para no romper el desarrollo local
  if (!apiKey) {
    // Modo desarrollo: API Key no configurada, utilizando simulación agronómica local
    // Simular un retardo de red de 1.5 segundos
    const TIEMPO_ESPERA_SIMULACION_MS = 1500
    await new Promise((resolve) => setTimeout(resolve, TIEMPO_ESPERA_SIMULACION_MS))
    // Seleccionar una respuesta aleatoria del catálogo del mockup
    return MOCKUP_RESPUESTAS[Math.floor(Math.random() * MOCKUP_RESPUESTAS.length)]
  }

  try {
    // Convertir el buffer de imagen a base64
    const base64Data = fileBuffer.toString('base64')

    // Definir el prompt detallado y optimizado
    const prompt = `Rol: Eres un backend de análisis fitosanitario especializado en el cultivo del olivo en Tacna, Perú (específicamente adaptado a las condiciones áridas, de alta salinidad en suelos y aguas, y el cultivo dominante de la variedad Criolla/Sevillana en zonas como La Yarada-Los Palos).

Tu tarea es analizar la imagen provista y devolver exclusivamente un objeto JSON que cumpla estrictamente con la estructura definida. No incluyas introducciones, ni bloques de código markdown, solo el JSON plano.

REGLAS DE VALIDACIÓN Y ANÁLISIS:
1. "es_olivo": Evalúa detalladamente si la imagen es una hoja, rama o fruto de olivo. Si es falso (ej. es un perro, una persona, otra planta u objeto cualquiera), pon "es_olivo": false, "tiene_plaga": false, completa "mensaje_error" con un mensaje explicativo y de orientación al agricultor en español (ej: "La imagen no corresponde a un olivo. Por favor, suba una foto nítida de la hoja, fruto o rama del olivo.") y deja los demás campos en null o vacíos.
2. "tiene_plaga": Si "es_olivo" es verdadero, evalúa si hay signos de plagas o enfermedades típicas del olivo en Tacna (como cochinilla móvil u orthezia [Orthezia olivicola], cochinilla negra de la oliva [Saissetia oleae], polilla de los brotes o margaronia [Palpita unionalis], barrenillo del olivo [Phloeotribus scarabaeoides], trips [Liothrips oleae], hongo del repilo [Spilocaea oleagina], fumagina [Capnodium sp.], etc.). Si la planta está sana, pon false.
3. "porcentaje_certeza": Un valor entero de 0 a 100 que indique qué tan seguro estás de tu diagnóstico (ya sea de la presencia de la plaga o de que la planta está sana). Solo pon 0 si no corresponde a un olivo ("es_olivo" es falso).
4. "recomendaciones": Deben ser específicas para la realidad agrícola de Tacna, Perú, basadas en el Manejo Integrado de Plagas (MIP), priorizando el control cultural y biológico y usando agroquímicos autorizados por SENASA Perú en el control químico si la plaga lo amerita. Si la hoja está sana o no es olivo, estos campos pueden ser de monitoreo preventivo o estar vacíos/null.

ESTRUCTURA DEL JSON DE RETORNO:
{
  "es_olivo": boolean,
  "mensaje_error": "string o null si es_olivo es true",
  "tiene_plaga": boolean,
  "diagnostico": {
    "plaga_nombre_comun": "string o null ('Hoja Sana' si tiene_plaga es false)",
    "plaga_nombre_cientifico": "string o null",
    "porcentaje_certeza": integer,
    "nivel_severidad": "Leve" | "Moderado" | "Severo" | "Ninguno",
    "sintomas_observados": "string detallando minuciosamente lo visto en la imagen o null"
  },
  "recomendaciones": {
    "cultural_mecanico": "string o null",
    "biologico_ecologico": "string o null",
    "quimico_senasa": "string o null"
  }
}`

    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: mimeType,
                    data: base64Data
                  }
                }
              ]
            }
          ],
          generationConfig: {
            responseMimeType: 'application/json'
          }
        })
      }
    )

    if (!response.ok) {
      const errorText = await response.text()
      
      throw new Error(`Error al conectar con el servicio de análisis de Gemini. Código: ${response.status}`)
    }

    const data = await response.json()
    
    // Obtener el texto del contenido generado por Gemini
    const textOutput = data.candidates?.[0]?.content?.parts?.[0]?.text
    if (!textOutput) {
      throw new Error('Gemini no generó ninguna respuesta válida para la imagen provista.')
    }

    // Parsear la salida JSON directamente ya que forzamos responseMimeType: 'application/json'
    const parsedData = JSON.parse(textOutput.trim())
    return parsedData

  } catch (error) {
    
    // Lanzar error descriptivo
    throw new Error(error.message || 'No se pudo completar el análisis fitosanitario de la imagen.')
  }
}
