'use client'

import { useEffect, useState } from 'react'
import { AlertCircle, ArrowLeft, FlaskConical, Loader2, Sprout, Upload } from 'lucide-react'
import Link from 'next/link'

const ETIQUETAS_ESTADO = {
  sano: 'Sin signos visibles concluyentes',
  sospecha: 'Sospecha visual',
  no_concluyente: 'Resultado no concluyente',
  no_olivo: 'La imagen no parece ser de un olivo',
}

export default function PruebaLocalPage() {
  const [archivo, setArchivo] = useState(null)
  const [vistaPrevia, setVistaPrevia] = useState(null)
  const [resultado, setResultado] = useState(null)
  const [error, setError] = useState(null)
  const [analizando, setAnalizando] = useState(false)

  useEffect(() => () => {
    if (vistaPrevia) URL.revokeObjectURL(vistaPrevia)
  }, [vistaPrevia])

  async function analizar(evento) {
    evento.preventDefault()
    if (!archivo) return
    setAnalizando(true)
    setError(null)
    setResultado(null)

    try {
      const formulario = new FormData()
      formulario.append('imagen', archivo)
      const response = await fetch('/api/analisis/local', { method: 'POST', body: formulario })
      const payload = await response.json()
      if (!response.ok) throw new Error(payload.error || 'No se pudo analizar la imagen.')
      setResultado(payload.datos)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'No se pudo analizar la imagen.')
    } finally {
      setAnalizando(false)
    }
  }

  function reiniciar() {
    setArchivo(null)
    setResultado(null)
    setError(null)
  }

  return (
    <main className="min-h-[calc(100vh-4rem)] px-4 py-10 sm:px-6">
      <div className="mx-auto max-w-4xl space-y-7">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-olive-700 hover:text-olive-900">
            <ArrowLeft className="h-4 w-4" /> Inicio
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-900">
            <FlaskConical className="h-4 w-4" /> Solo desarrollo local
          </span>
        </div>

        <header className="space-y-2 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-olive-100 text-olive-700">
            <Sprout className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-extrabold text-olive-950">Prueba local con Gemini</h1>
          <p className="mx-auto max-w-2xl text-sm leading-relaxed text-olive-700">
            La fotografia se envia a Gemini para obtener una observacion orientativa. No se guarda en Supabase, Cloudinary ni en el historial.
          </p>
        </header>

        <form onSubmit={analizar} className="space-y-5 rounded-2xl border border-olive-100 bg-white p-6 shadow-glass">
          <label className="block cursor-pointer rounded-2xl border-2 border-dashed border-olive-200 bg-olive-50/50 p-6 text-center hover:border-olive-400">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="sr-only"
              onChange={(evento) => {
                const nuevoArchivo = evento.target.files?.[0] || null
                setArchivo(nuevoArchivo)
                setVistaPrevia(nuevoArchivo ? URL.createObjectURL(nuevoArchivo) : null)
                setResultado(null)
                setError(null)
              }}
            />
            {vistaPrevia ? (
              <img src={vistaPrevia} alt="Vista previa de la muestra" className="mx-auto max-h-80 rounded-xl object-contain" />
            ) : (
              <div className="space-y-3 py-10">
                <Upload className="mx-auto h-10 w-10 text-olive-500" />
                <div>
                  <p className="font-semibold text-olive-900">Selecciona una fotografia</p>
                  <p className="mt-1 text-xs text-olive-600">JPEG, PNG o WebP</p>
                </div>
              </div>
            )}
          </label>

          {error && (
            <div className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
              <AlertCircle className="h-5 w-5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            {(archivo || resultado) && (
              <button type="button" onClick={reiniciar} className="rounded-lg border border-olive-200 px-5 py-3 text-sm font-semibold text-olive-800 hover:bg-olive-50">
                Limpiar
              </button>
            )}
            <button
              type="submit"
              disabled={!archivo || analizando}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-olive-600 px-6 py-3 text-sm font-semibold text-white hover:bg-olive-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {analizando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sprout className="h-4 w-4" />}
              {analizando ? 'Analizando con Gemini...' : 'Analizar imagen'}
            </button>
          </div>
        </form>

        {resultado && (
          <section className="space-y-5 rounded-2xl border border-olive-100 bg-white p-6 shadow-glass">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-olive-500">Resultado orientativo</p>
              <h2 className="mt-1 text-2xl font-bold text-olive-950">{ETIQUETAS_ESTADO[resultado.estado] || resultado.estado}</h2>
              <p className="mt-2 text-xs text-olive-600">Severidad: {resultado.severidad.replaceAll('_', ' ')} Â· Modelo: {resultado.modelo_version}</p>
            </div>

            <BloqueLista titulo="Observaciones visibles" elementos={resultado.observaciones} />

            {resultado.hipotesis?.length > 0 && (
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <h3 className="font-bold text-amber-950">Hipotesis que requieren verificacion</h3>
                <ul className="mt-3 space-y-3 text-sm text-amber-950">
                  {resultado.hipotesis.map((item, indice) => (
                    <li key={`${item.nombre}-${indice}`}>
                      <strong>{item.nombre}</strong>{item.nombre_cientifico ? ` (${item.nombre_cientifico})` : ''}: {item.motivo}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <BloqueLista titulo="Limitaciones" elementos={resultado.limitaciones} />
            <BloqueLista titulo="Manejo no quimico orientativo" elementos={resultado.recomendaciones_no_quimicas} />

            {resultado.requiere_revision_agronomica && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm font-medium text-blue-900">
                Este resultado requiere revision de un profesional agronomo antes de tomar decisiones en campo.
              </div>
            )}
          </section>
        )}
      </div>
    </main>
  )
}

function BloqueLista({ titulo, elementos }) {
  if (!elementos?.length) return null
  return (
    <div>
      <h3 className="font-bold text-olive-900">{titulo}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm leading-relaxed text-olive-800">
        {elementos.map((item, indice) => <li key={indice}>{item}</li>)}
      </ul>
    </div>
  )
}
