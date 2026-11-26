const MAXIMO_FRAGMENTOS = 5

function construirConsulta(resultado) {
  return resultado.hipotesis
    .flatMap((item) => [item.nombre, item.nombre_cientifico])
    .filter(Boolean)
    .join(' ')
    .slice(0, 300)
}

export async function recuperarEvidencia(userSupabase, resultadoVisual) {
  if (resultadoVisual.estado !== 'sospecha') return []
  const consulta = construirConsulta(resultadoVisual)
  if (!consulta) return []

  const { data, error } = await userSupabase.rpc('buscar_fragmentos_oficiales', {
    consulta,
    limite_resultados: MAXIMO_FRAGMENTOS,
  })

  if (error) {
    // La ausencia de la migración o de evidencia nunca autoriza inventar contenido.
    console.warn('No se pudo recuperar evidencia documental aprobada:', error.message)
    return []
  }

  return (data || []).map((fragmento) => ({
    id: String(fragmento.fragmento_id),
    documento_id: String(fragmento.documento_id),
    titulo: fragmento.titulo,
    entidad: fragmento.entidad,
    url_oficial: fragmento.url_oficial,
    pagina_inicio: fragmento.pagina_inicio,
    pagina_fin: fragmento.pagina_fin,
    texto: fragmento.texto,
  }))
}

