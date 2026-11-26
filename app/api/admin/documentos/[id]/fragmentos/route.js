import { createClient } from '@supabase/supabase-js'

async function contextoAdmin(request) {
  const header = request.headers.get('authorization')
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!header?.startsWith('Bearer ') || !url || !anon || !service) return null
  const usuario = createClient(url, anon, { global: { headers: { Authorization: header } } })
  const { data: { user } } = await usuario.auth.getUser()
  if (!user) return null
  const { data: perfil } = await usuario.from('usuarios').select('rol').eq('id', user.id).maybeSingle()
  if (perfil?.rol !== 'admin') return null
  return { user, admin: createClient(url, service, { auth: { persistSession: false } }) }
}

export async function POST(request, { params }) {
  try {
    const contexto = await contextoAdmin(request)
    if (!contexto) return Response.json({ datos: null, error: 'Acceso reservado a administradores.' }, { status: 403 })
    const { id } = await params
    const body = await request.json()
    if (!Array.isArray(body.fragmentos) || body.fragmentos.length < 1 || body.fragmentos.length > 200) {
      return Response.json({ datos: null, error: 'Debe enviar entre 1 y 200 fragmentos.' }, { status: 400 })
    }
    const filas = body.fragmentos.map((item) => ({
      documento_id: id,
      seccion: String(item.seccion || '').trim() || null,
      pagina_inicio: Number(item.pagina_inicio) || null,
      pagina_fin: Number(item.pagina_fin) || Number(item.pagina_inicio) || null,
      texto: String(item.texto || '').trim(),
      etiquetas: Array.isArray(item.etiquetas) ? item.etiquetas.map(String).slice(0, 20) : [],
    }))
    if (filas.some((item) => item.texto.length < 20 || item.texto.length > 12000)) {
      return Response.json({ datos: null, error: 'Cada fragmento debe contener entre 20 y 12000 caracteres.' }, { status: 400 })
    }
    const { data, error } = await contexto.admin.from('documentos_fragmentos').insert(filas).select('id')
    if (error) throw error
    await contexto.admin.from('auditoria').insert({ actor_id: contexto.user.id, accion: 'fragmentos_indexados', recurso: 'documentos_oficiales', recurso_id: id, detalles: { cantidad: data.length } })
    return Response.json({ datos: { cantidad: data.length }, error: null }, { status: 201 })
  } catch (error) {
    console.error('Error al indexar fragmentos:', error)
    return Response.json({ datos: null, error: 'No se pudieron indexar los fragmentos.' }, { status: 500 })
  }
}

