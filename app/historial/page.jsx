// ============================================================
// ARCHIVO: app/historial/page.jsx
// MODULO: Historial
// DESCRIPCION: Pagina que muestra el historial de analisis realizados.
// SPRINT: 1 (Estructura y redireccionamiento) / 4 (Implementacion completa del historial)
// RF: RF-005, RF-006
// ============================================================

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Sprout, History } from 'lucide-react'

function ClsHistorialPage() {
  const { objUsuario, cargando } = useAuth()
  const router = useRouter()

  // Proteger la ruta
  useEffect(() => {
    if (!cargando && !objUsuario) {
      router.push('/login')
    }
  }, [objUsuario, cargando, router])

  if (cargando || !objUsuario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Sprout className="w-12 h-12 text-olive-500 animate-bounce" />
        <p className="mt-4 text-sm font-medium text-olive-700">
          Cargando historial de analisis...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8 text-center space-y-6">
      <div className="bg-white p-8 rounded-2xl shadow-glass border border-olive-100 max-w-xl mx-auto space-y-4">
        <div className="w-16 h-16 bg-olive-100 text-olive-600 rounded-full flex items-center justify-center mx-auto border border-olive-200">
          <History className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-olive-950">Historial de Diagnósticos</h2>
        <p className="text-sm text-olive-700 leading-relaxed">
          Este modulo estara disponible en el **Sprint 4**, permitiendo filtrar, buscar y comparar los diagnosticos historicos de sus cultivos.
        </p>
        <div className="pt-4">
          <button
            onClick={() => router.push('/dashboard')}
            className="px-5 py-2.5 bg-olive-500 hover:bg-olive-600 text-white text-sm font-semibold rounded-lg shadow-sm transition-all"
          >
            Volver al Dashboard
          </button>
        </div>
      </div>
    </div>
  )
}

export default ClsHistorialPage
