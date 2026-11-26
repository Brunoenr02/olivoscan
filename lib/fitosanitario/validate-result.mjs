export const ESTADOS_ANALISIS = Object.freeze([
  'sano',
  'sospecha',
  'no_concluyente',
  'no_olivo',
])

export const SEVERIDADES = Object.freeze([
  'leve',
  'moderado',
  'grave',
  'no_aplica',
  'no_evaluable',
])

function texto(valor, campo, { nullable = false, maximo = 1200 } = {}) {
  if (nullable && (valor === null || valor === undefined || valor === '')) return null
  if (typeof valor !== 'string' || !valor.trim() || valor.length > maximo) {
    throw new Error(`La respuesta de IA contiene un valor inválido en ${campo}.`)
  }
  return valor.trim()
}

function listaTextos(valor, campo, maximoElementos = 8) {
  if (!Array.isArray(valor) || valor.length > maximoElementos) {
    throw new Error(`La respuesta de IA contiene una lista inválida en ${campo}.`)
  }
  return valor.map((item, indice) => texto(item, `${campo}[${indice}]`, { maximo: 600 }))
}

export function validarResultadoFitosanitario(valor, { fuentesPermitidas = [] } = {}) {
  if (!valor || typeof valor !== 'object' || Array.isArray(valor)) {
    throw new Error('La respuesta de IA no es un objeto JSON válido.')
  }
  if (!ESTADOS_ANALISIS.includes(valor.estado)) {
    throw new Error('La respuesta de IA contiene un estado no permitido.')
  }
  if (typeof valor.es_olivo !== 'boolean') {
    throw new Error('La respuesta de IA no indicó correctamente si la muestra corresponde a un olivo.')
  }
  if (!SEVERIDADES.includes(valor.severidad)) {
    throw new Error('La respuesta de IA contiene una severidad no permitida.')
  }
  if (!Array.isArray(valor.hipotesis) || valor.hipotesis.length > 4) {
    throw new Error('La respuesta de IA contiene hipótesis inválidas.')
  }

  const hipotesis = valor.hipotesis.map((item, indice) => {
    if (!item || typeof item !== 'object') throw new Error(`Hipótesis ${indice + 1} inválida.`)
    return {
      nombre: texto(item.nombre, `hipotesis[${indice}].nombre`, { maximo: 160 }),
      nombre_cientifico: texto(item.nombre_cientifico, `hipotesis[${indice}].nombre_cientifico`, { nullable: true, maximo: 160 }),
      motivo: texto(item.motivo, `hipotesis[${indice}].motivo`, { maximo: 600 }),
    }
  })

  const idsPermitidos = new Set(fuentesPermitidas.map(String))
  const fuentesIds = Array.isArray(valor.fuentes_ids) ? valor.fuentes_ids.map(String) : []
  if (fuentesIds.some((id) => !idsPermitidos.has(id))) {
    throw new Error('La respuesta de IA intentó citar una fuente que no fue entregada por el servidor.')
  }

  if (valor.estado === 'sano' && valor.severidad !== 'no_aplica') {
    throw new Error('Un resultado sano debe usar severidad no_aplica.')
  }
  if (['no_concluyente', 'no_olivo'].includes(valor.estado) && valor.severidad !== 'no_evaluable') {
    throw new Error('Un resultado no evaluable debe usar severidad no_evaluable.')
  }
  if (valor.estado === 'sospecha' && hipotesis.length === 0) {
    throw new Error('Un resultado de sospecha debe incluir al menos una hipótesis.')
  }
  if (valor.estado === 'no_olivo' && valor.es_olivo) {
    throw new Error('El estado no_olivo es inconsistente con es_olivo.')
  }
  if (valor.estado !== 'no_olivo' && !valor.es_olivo) {
    throw new Error('El indicador es_olivo es inconsistente con el estado.')
  }

  return {
    estado: valor.estado,
    es_olivo: valor.es_olivo,
    hipotesis,
    observaciones: listaTextos(valor.observaciones, 'observaciones'),
    severidad: valor.severidad,
    limitaciones: listaTextos(valor.limitaciones, 'limitaciones'),
    recomendaciones_no_quimicas: listaTextos(valor.recomendaciones_no_quimicas, 'recomendaciones_no_quimicas', 6),
    fuentes_ids: fuentesIds,
    requiere_revision_agronomica: Boolean(valor.requiere_revision_agronomica),
  }
}

