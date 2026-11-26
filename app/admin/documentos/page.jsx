'use client'

import { useEffect, useState } from 'react'
import { FileText, Loader2, Upload } from 'lucide-react'
import { supabase } from '@/lib/supabase'

export default function AdminDocumentosPage() {
  const [documentos, setDocumentos] = useState([])
  const [cargando, setCargando] = useState(true)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)

  async function solicitar(ruta, opciones = {}) {
    const { data: { session } } = await supabase.auth.getSession()
    if (!session) throw new Error('La sesión expiró.')
    const response = await fetch(ruta, { ...opciones, headers: { ...opciones.headers, Authorization: `Bearer ${session.access_token}` } })
    const body = await response.json()
    if (!response.ok || body.error) throw new Error(body.error || 'Solicitud rechazada.')
    return body.datos
  }

  useEffect(() => {
    let activo = true
    solicitar('/api/admin/documentos')
      .then((data) => { if (activo) setDocumentos(data) })
      .catch((err) => { if (activo) setError(err.message) })
      .finally(() => { if (activo) setCargando(false) })
    return () => { activo = false }
  }, [])

  async function cargar(evento) {
    evento.preventDefault()
    setEnviando(true)
    setError(null)
    try {
      const form = new FormData(evento.currentTarget)
      const nuevo = await solicitar('/api/admin/documentos', { method: 'POST', body: form })
      setDocumentos((actuales) => [nuevo, ...actuales])
      evento.currentTarget.reset()
    } catch (err) {
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <main className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-olive-950">Fuentes oficiales</h1>
        <p className="text-sm text-olive-700 mt-2">Los documentos quedan en borrador hasta que sus fragmentos, vigencia y contenido sean revisados.</p>
      </div>
      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm">{error}</div>}
      <form onSubmit={cargar} className="bg-white border border-olive-100 rounded-2xl p-6 grid md:grid-cols-2 gap-4">
        <input name="titulo" required placeholder="Título oficial" className="border rounded-lg px-3 py-2" />
        <select name="entidad" required className="border rounded-lg px-3 py-2"><option value="">Entidad</option><option>SENASA</option><option>INIA</option><option>MIDAGRI</option><option>GOBIERNO_REGIONAL</option><option>OTRA_OFICIAL</option></select>
        <input name="url_oficial" required type="url" placeholder="URL oficial" className="border rounded-lg px-3 py-2" />
        <input name="version" placeholder="Versión" className="border rounded-lg px-3 py-2" />
        <input name="archivo" required type="file" accept="application/pdf,.pdf" className="md:col-span-2 border rounded-lg px-3 py-2" />
        <button disabled={enviando} className="md:col-span-2 bg-olive-700 text-white rounded-lg px-4 py-3 font-semibold flex justify-center gap-2 disabled:opacity-50">{enviando ? <Loader2 className="animate-spin" /> : <Upload />} Registrar PDF privado</button>
      </form>
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-olive-900">Inventario</h2>
        {cargando ? <Loader2 className="animate-spin" /> : documentos.map((doc) => (
          <article key={doc.id} className="bg-white border border-olive-100 rounded-xl p-4 flex gap-3">
            <FileText className="text-olive-600" />
            <div><h3 className="font-semibold">{doc.titulo}</h3><p className="text-xs text-olive-600">{doc.entidad} · {doc.estado} · vigencia {doc.vigencia}</p><a href={doc.url_oficial} target="_blank" rel="noreferrer" className="text-xs text-blue-700 underline">Fuente oficial</a></div>
          </article>
        ))}
      </section>
    </main>
  )
}

