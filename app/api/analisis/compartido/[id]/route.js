import { createHash, randomBytes } from 'crypto'
import { createClient } from '@supabase/supabase-js'
import { crearUrlImagenTemporal } from '@/lib/cloudinary'

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

function clienteAdmin() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const serviceRole = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !serviceRole) throw new Error('Configuración de seguridad incompleta.')
  return createClient(url, serviceRole, { auth: { persistSession: false, autoRefreshToken: false } })
}

async function autenticar(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  if (!url || !anonKey) return null
  const cliente = createClient(url, anonKey, { global: { headers: { Authorization: authHeader } } })
  const { data: { user } } = await cliente.auth.getUser()
  return user ? { cliente, user } : null
}

export async function GET(request, { params }) {
  try {
    const { id } = await params
    const token = new URL(request.url).searchParams.get('token')
    if (!id || !token || token.length < 32) return Response.json({ datos: null, error: 'Enlace inválido o incompleto.' }, { status: 403 })

    const admin = clienteAdmin()
    const { data: enlace, error: enlaceError } = await admin
      .from('enlaces_compartidos')
      .select('analisis_id, expira_en, revocado_en')
      .eq('analisis_id', id)
      .eq('token_hash', hashToken(token))
      .is('revocado_en', null)
      .gt('expira_en', new Date().toISOString())
      .maybeSingle()
    if (enlaceError || !enlace) return Response.json({ datos: null, error: 'El enlace no existe, caducó o fue revocado.' }, { status: 403 })

    const { data: analisis, error } = await admin
      .from('analisis')
      .select('id, imagen_url, plaga_detectada, severidad, estado, observaciones, hipotesis, limitaciones, descripcion, recomendacion, modelo_version, prompt_version, requiere_revision_agronomica, creado_en, fuentes_analisis(documentos_fragmentos(pagina_inicio,pagina_fin,documentos_oficiales(titulo,entidad,url_oficial,version,fecha_consulta)))')
      .eq('id', id)
      .single()
    if (error || !analisis) return Response.json({ datos: null, error: 'No se encontró el análisis compartido.' }, { status: 404 })
    return Response.json({ datos: { ...analisis, imagen_url: crearUrlImagenTemporal(analisis.imagen_url, 600) }, error: null }, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (error) {
    console.error('Error en enlace compartido:', error)
    return Response.json({ datos: null, error: 'No se pudo recuperar el enlace compartido.' }, { status: 500 })
  }
}

export async function POST(request, { params }) {
  try {
    const autenticado = await autenticar(request)
    if (!autenticado) return Response.json({ datos: null, error: 'No autorizado.' }, { status: 401 })
    const { id } = await params
    const { data: analisis } = await autenticado.cliente.from('analisis').select('id').eq('id', id).eq('usuario_id', autenticado.user.id).maybeSingle()
    if (!analisis) return Response.json({ datos: null, error: 'El análisis no existe o no le pertenece.' }, { status: 404 })

    const token = randomBytes(32).toString('base64url')
    const horas = Math.min(Math.max(Number(process.env.SHARED_LINK_HOURS || 72), 1), 168)
    const expiraEn = new Date(Date.now() + horas * 60 * 60 * 1000).toISOString()
    const { error } = await autenticado.cliente.from('enlaces_compartidos').insert({
      analisis_id: id,
      usuario_id: autenticado.user.id,
      token_hash: hashToken(token),
      expira_en: expiraEn,
    })
    if (error) throw error
    return Response.json({ datos: { token, expira_en: expiraEn }, error: null }, { status: 201 })
  } catch (error) {
    console.error('Error al crear enlace compartido:', error)
    return Response.json({ datos: null, error: 'No se pudo crear el enlace compartido.' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  const autenticado = await autenticar(request)
  if (!autenticado) return Response.json({ datos: null, error: 'No autorizado.' }, { status: 401 })
  const { id } = await params
  const { error } = await autenticado.cliente.from('enlaces_compartidos')
    .update({ revocado_en: new Date().toISOString() })
    .eq('analisis_id', id).eq('usuario_id', autenticado.user.id).is('revocado_en', null)
  if (error) return Response.json({ datos: null, error: 'No se pudieron revocar los enlaces.' }, { status: 500 })
  return Response.json({ datos: { id }, error: null })
}
