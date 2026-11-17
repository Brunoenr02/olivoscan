// ============================================================
// NOMBRE OBJETO: app/dashboard/page.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-08, RF-09
// CASO DE USO: UC-19 (Visualizar métricas en dashboard)
// DESCRIPCION: Página principal del dashboard con métricas de salud
//              foliar, gráficos de evolución y alertas fitosanitarias.
// ============================================================

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Sprout, AlertCircle, Loader2 } from 'lucide-react'

// Hooks e instancias de conexion
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'

// Componentes de visualizacion
import DashboardResumen from '@/components/dashboard/DashboardResumen'
import DashboardGrafico from '@/components/dashboard/DashboardGrafico'

/**
 * Panel de control y métricas agronómicas principales para monitoreo del olivar.
 */
export default function DashboardPage() {
  const { usuario: usuarioActivo, perfil: perfilActivo, cargando: cargandoUsuario } = useAuth()
  const router = useRouter()

  // Estados locales para las estadisticas de la cuenta
  const [stats, setStats] = useState(null)
  const [cargandoStats, setCargandoStats] = useState(true)
  const [errorStats, setErrorStats] = useState(null)

  // Redireccionar a login si no esta autenticado
  useEffect(() => {
    if (!cargandoUsuario && !usuarioActivo) {
      router.push('/login')
    }
  }, [usuarioActivo, cargandoUsuario, router])

  // Cargar estadisticas tras verificar autenticacion
  useEffect(() => {
    if (!usuarioActivo) return

    let cancelado = false

    async function cargarEstadisticas() {
      try {
        const { data: { session }, error: sessionError } = await supabase.auth.getSession()
        
        if (sessionError || !session) {
          throw new Error('Sesión de usuario no válida.')
        }

        const res = await fetch('/api/dashboard', {
          method: 'GET',
          headers: {
            'Authorization': `Bearer ${session.access_token}`
          }
        })

        const resJson = await res.json()

        if (!res.ok || resJson.error) {
          throw new Error(resJson.error || 'No se pudieron recuperar las estadísticas.')
        }

        if (!cancelado) {
          setStats(resJson.datos)
        }
      } catch (error) {
        if (!cancelado) {
          setErrorStats(error.message || 'Error de red al conectar con el servidor.')
        }
      } finally {
        if (!cancelado) {
          setCargandoStats(false)
        }
      }
    }

    cargarEstadisticas()

    return () => {
      cancelado = true
    }
  }, [usuarioActivo])

  // Carga inicial del usuario
  if (cargandoUsuario || !usuarioActivo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Sprout className="w-12 h-12 text-olive-500 animate-bounce" />
        <p className="mt-4 text-sm font-medium text-olive-750">
          Cargando panel de control...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* 1. Faja de Bienvenida Superior */}
      <div className="bg-white p-6 sm:p-8 rounded-2xl border border-olive-100 shadow-glass flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-olive-950">
            Hola, {perfilActivo?.nombre || 'Agricultor'}
          </h2>
          <p className="text-xs sm:text-sm text-olive-650">
            Bienvenido de vuelta a OlivoScan. El estado general de su olivar se encuentra monitoreado.
          </p>
        </div>
        <Link
          href="/analisis"
          className="inline-flex items-center gap-2 px-5 py-3 bg-olive-500 hover:bg-olive-600 text-white font-semibold rounded-xl shadow-md transition-all text-sm shrink-0 cursor-pointer"
        >
          <Sprout className="w-4.5 h-4.5" />
          <span>Nuevo Análisis</span>
        </Link>
      </div>

      {/* 2. Visualizacion de Cargando o Errores de API */}
      {cargandoStats ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white border border-olive-100 rounded-2xl shadow-glass">
          <Loader2 className="w-10 h-10 text-olive-500 animate-spin" />
          <p className="mt-3 text-xs font-semibold text-olive-600">
            Calculando métricas del olivar...
          </p>
        </div>
      ) : errorStats ? (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-150 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 text-red-650 flex-shrink-0" />
          <span>{errorStats}</span>
        </div>
      ) : (
        <>
          {/* 3. Grid de Tarjetas Resumen */}
          <DashboardResumen stats={stats} />

          {/* 4. Grafico SVG de Tendencias Mensuales */}
          <DashboardGrafico datosGrafico={stats?.datosGrafico} />
        </>
      )}

    </div>
  )
}


