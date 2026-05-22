// ============================================================
// ARCHIVO: app/dashboard/page.jsx
// MODULO: Dashboard
// DESCRIPCION: Pagina del panel de control principal del usuario.
//              Muestra un resumen de actividades y estados.
// SPRINT: 1 (Estructura y redireccionamiento) / 4 (Implementacion completa)
// RF: RF-008, RF-009
// ============================================================

'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/hooks/useAuth'
import { Sprout, Activity, History, BookOpen, User, Bell } from 'lucide-react'

function ClsDashboardPage() {
  const { objUsuario, objPerfil, cargando } = useAuth()
  const router = useRouter()

  // Redireccionar si no esta autenticado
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
          Cargando panel de control...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8 space-y-8">
      {/* Mensaje de Bienvenida */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-glass border border-olive-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-olive-950">
            Hola, {objPerfil?.nombre || 'Agricultor'}
          </h2>
          <p className="text-sm text-olive-700 mt-1">
            Bienvenido de vuelta a OlivoScan. El estado general de su olivar es monitoreado de manera correcta.
          </p>
        </div>
        <Link
          href="/analisis"
          className="flex items-center gap-2 px-5 py-3 bg-olive-500 hover:bg-olive-600 text-white font-semibold rounded-xl shadow-md transition-all text-sm shrink-0"
        >
          <Sprout className="w-4 h-4" />
          <span>Nuevo Análisis</span>
        </Link>
      </div>

      {/* Grid de Resumen Temporal para Sprint 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        <div className="bg-white p-6 rounded-xl shadow-glass border border-olive-100 flex items-center gap-4">
          <div className="p-3 bg-olive-50 text-olive-600 rounded-lg border border-olive-100">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-bold text-olive-950">0</span>
            <span className="text-xs text-olive-700 font-medium">Análisis Realizados</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-glass border border-olive-100 flex items-center gap-4">
          <div className="p-3 bg-olive-50 text-olive-600 rounded-lg border border-olive-100">
            <Bell className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-bold text-olive-950">Sin alertas</span>
            <span className="text-xs text-olive-700 font-medium">Alertas Estacionales</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-glass border border-olive-100 flex items-center gap-4">
          <div className="p-3 bg-olive-50 text-olive-600 rounded-lg border border-olive-100">
            <History className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-bold text-olive-950">0</span>
            <span className="text-xs text-olive-700 font-medium">Historial Guardado</span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-glass border border-olive-100 flex items-center gap-4">
          <div className="p-3 bg-olive-50 text-olive-600 rounded-lg border border-olive-100">
            <User className="w-6 h-6" />
          </div>
          <div>
            <span className="block text-2xl font-bold text-olive-950">Activa</span>
            <span className="text-xs text-olive-700 font-medium">Sesión del Agricultor</span>
          </div>
        </div>

      </div>

      {/* Aviso de Implementacion en Sprint 1 */}
      <div className="bg-olive-50 p-6 rounded-xl border border-olive-200 text-center max-w-2xl mx-auto space-y-3">
        <h3 className="font-bold text-olive-900">Sprint 1 Completado</h3>
        <p className="text-sm text-olive-800 leading-relaxed">
          Ha configurado con éxito la base del proyecto Next.js y el flujo de Supabase Auth. Los módulos de captura, diagnóstico con IA, catálogo fitosanitario e historial se implementarán en los próximos sprints de acuerdo a la planificación maestro.
        </p>
      </div>

    </div>
  )
}

export default ClsDashboardPage
