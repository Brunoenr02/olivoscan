import { createHash, randomUUID } from 'crypto'
import { createClient } from '@supabase/supabase-js'

const MAX_PDF_BYTES = 20 * 1024 * 1024

function clientes(authHeader) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !anon || !service) throw new Error('Supabase no está configurado para administración documental.')
  return {
    usuario: createClient(url, anon, { global: { headers: { Authorization: authHeader } } }),
    admin: createClient(url, service, { auth: { persistSession: false, autoRefreshToken: false } }),
  }
}

async function autorizarAdmin(request) {
  const authHeader = request.headers.get('authorization')
  if (!authHeader?.startsWith('Bearer ')) return null
  const { usuario, admin } = clientes(authHeader)
  const { data: { user } } = await usuario.auth.getUser()
  if (!user) return null
  const { data: perfil } = await usuario.from('usuarios').select('rol').eq('id', user.id).maybeSingle()
  return perfil?.rol === 'admin' ? { usuario, admin, user } : null
}

export async function GET(request) {
  try {
    const auth = await autorizarAdmin(request)
    if (!auth) return Response.json({ datos: null, error: 'Acceso reservado a administradores.' }, { status: 403 })
    const { data, error } = await auth.usuario.from('documentos_oficiales').select('*').order('creado_en', { ascending: false })
    if (error) throw error
    return Response.json({ datos: data, error: null })
  } catch (error) {
    console.error('Error al listar documentos:', error)
    return Response.json({ datos: null, error: 'No se pudo cargar el inventario documental.' }, { status: 500 })
  }
}

export async function POST(request) {
  let rutaPrivada = null
  try {
    const auth = await autorizarAdmin(request)
    if (!auth) return Response.json({ datos: null, error: 'Acceso reservado a administradores.' }, { status: 403 })
    const form = await request.formData()
    const archivo = form.get('archivo')
    const titulo = String(form.get('titulo') || '').trim()
    const entidad = String(form.get('entidad') || '').trim()
    const urlOficial = String(form.get('url_oficial') || '').trim()
    const version = String(form.get('version') || '').trim() || null
    if (!(archivo instanceof File) || !titulo || !entidad || !urlOficial) {
      return Response.json({ datos: null, error: 'Archivo, título, entidad y URL oficial son obligatorios.' }, { status: 400 })
    }
    if (archivo.size > MAX_PDF_BYTES) return Response.json({ datos: null, error: 'El PDF supera 20 MB.' }, { status: 413 })
    const buffer = Buffer.from(await archivo.arrayBuffer())
    if (buffer.subarray(0, 5).toString('ascii') !== '%PDF-') {
      return Response.json({ datos: null, error: 'El contenido no corresponde a un PDF válido.' }, { status: 400 })
    }

    const hash = createHash('sha256').update(buffer).digest('hex')
    const bucket = process.env.SUPABASE_DOCUMENTS_BUCKET || 'knowledge-private'
    rutaPrivada = `${randomUUID()}/${hash}.pdf`
    const { error: uploadError } = await auth.admin.storage.from(bucket).upload(rutaPrivada, buffer, {
      contentType: 'application/pdf', upsert: false, cacheControl: '0',
    })
    if (uploadError) throw uploadError

    const { data, error } = await auth.admin.from('documentos_oficiales').insert({
      titulo, entidad, url_oficial: urlOficial, version, hash_sha256: hash,
      ruta_privada: rutaPrivada, vigencia: 'por_verificar', estado: 'borrador', creado_por: auth.user.id,
    }).select().single()
    if (error) throw error
    await auth.admin.from('auditoria').insert({ actor_id: auth.user.id, accion: 'documento_creado', recurso: 'documentos_oficiales', recurso_id: data.id })
    return Response.json({ datos: data, error: null }, { status: 201 })
  } catch (error) {
    if (rutaPrivada) {
      const bucket = process.env.SUPABASE_DOCUMENTS_BUCKET || 'knowledge-private'
      try { const { admin } = clientes('Bearer invalid'); await admin.storage.from(bucket).remove([rutaPrivada]) } catch {}
    }
    console.error('Error al cargar documento:', error)
    return Response.json({ datos: null, error: 'No se pudo registrar el documento. Verifique que el bucket privado exista y que el hash no esté duplicado.' }, { status: 500 })
  }
}

export async function PATCH(request) {
  try {
    const auth = await autorizarAdmin(request)
    if (!auth) return Response.json({ datos: null, error: 'Acceso reservado a administradores.' }, { status: 403 })
    const body = await request.json()
    const id = String(body.id || '')
    const estado = String(body.estado || '')
    const vigencia = String(body.vigencia || '')
    if (!id || !['borrador', 'revisado', 'activo', 'sustituido', 'archivado'].includes(estado)) {
      return Response.json({ datos: null, error: 'Estado editorial inválido.' }, { status: 400 })
    }
    if (estado === 'activo') {
      const { count } = await auth.admin.from('documentos_fragmentos').select('id', { count: 'exact', head: true }).eq('documento_id', id)
      if (!count) return Response.json({ datos: null, error: 'No se puede activar un documento sin fragmentos revisados.' }, { status: 409 })
      if (vigencia !== 'vigente') return Response.json({ datos: null, error: 'Solo un documento marcado vigente puede activarse.' }, { status: 409 })
    }
    const { data, error } = await auth.admin.from('documentos_oficiales').update({
      estado, vigencia, revisor_id: auth.user.id, motivo_estado: String(body.motivo || '').trim() || null, actualizado_en: new Date().toISOString(),
    }).eq('id', id).select().single()
    if (error) throw error
    await auth.admin.from('auditoria').insert({ actor_id: auth.user.id, accion: 'documento_estado_actualizado', recurso: 'documentos_oficiales', recurso_id: id, detalles: { estado, vigencia } })
    return Response.json({ datos: data, error: null })
  } catch (error) {
    console.error('Error al actualizar documento:', error)
    return Response.json({ datos: null, error: 'No se pudo actualizar el estado documental.' }, { status: 500 })
  }
}

