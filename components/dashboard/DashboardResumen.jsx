// ============================================================
// NOMBRE OBJETO: components/dashboard/DashboardResumen.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-08 (Dashboard de métricas y estadísticas)
// CASO DE USO: UC-19 (Visualizar métricas en dashboard)
// DESCRIPCION: Tarjetas de resumen métrico del dashboard (total de
//              análisis, severidad promedio y alertas activas).
// ============================================================

import React from 'react'
import { Activity, ShieldAlert, Clock, UserCheck } from 'lucide-react'

// Muestra tarjetas de resumen con total de analisis, cultivos infectados, alertas activas y sesion.
/**
 * Cuadrícula de tarjetas métricas de indicadores clave para el panel agronómico.
 *
 * @param {Object} props
 * @param {Object} [props.stats] - Datos estadísticos consolidados.
 * @param {Object} [props.objStats] - Prop retrocompatible.
 */
export default function DashboardResumen({ stats, objStats }) {
  const datosStats = stats || objStats
  
  // Extraer valores con fallbacks seguros en caso de carga o datos vacios
  const total = datosStats?.totalAnalisis ?? 0
  const alertas = datosStats?.alertasActivas ?? 0
  const infectados = datosStats?.cultivosInfectados ?? 0
  const ultimo = datosStats?.ultimoAnalisis
  
  // Formatear descripcion del ultimo analisis
  let detalleUltimo = 'Sin registros previos'
  if (ultimo) {
    const fecha = new Date(ultimo.creado_en)
    const fechaFormato = fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' })
    const nombrePlaga = ultimo.plaga_corregida || ultimo.plaga_detectada
    detalleUltimo = `${nombrePlaga} (${fechaFormato})`
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
      
      {/* Tarjeta 1: Total de Análisis */}
      <div className="flex items-center gap-4 p-6 bg-white rounded-2xl border border-olive-100 shadow-glass">
        <div className="p-3.5 bg-olive-50 text-olive-650 rounded-xl border border-olive-100/50">
          <Activity className="w-6 h-6" />
        </div>
        <div className="space-y-0.5">
          <span className="block text-3xl font-extrabold text-olive-950 tracking-tight">
            {total}
          </span>
          <span className="text-xs font-semibold text-olive-600">
            Análisis Realizados
          </span>
        </div>
      </div>

      {/* Tarjeta 2: Cultivos en Riesgo */}
      <div className="flex items-center gap-4 p-6 bg-white rounded-2xl border border-olive-100 shadow-glass">
        <div className={`p-3.5 rounded-xl border ${
          infectados > 0 
            ? 'bg-red-50 text-red-600 border-red-100' 
            : 'bg-green-50 text-green-600 border-green-100'
        }`}>
          <ShieldAlert className="w-6 h-6" />
        </div>
        <div className="space-y-0.5">
          <span className="block text-3xl font-extrabold text-olive-950 tracking-tight">
            {infectados}
          </span>
          <span className="text-xs font-semibold text-olive-600">
            Zonas en Riesgo (30d)
          </span>
        </div>
      </div>

      {/* Tarjeta 3: Alertas Activas */}
      <div className="flex items-center gap-4 p-6 bg-white rounded-2xl border border-olive-100 shadow-glass">
        <div className={`p-3.5 rounded-xl border ${
          alertas > 0 
            ? 'bg-amber-50 text-amber-600 border-amber-100' 
            : 'bg-olive-50 text-olive-600 border-olive-100/50'
        }`}>
          <Clock className="w-6 h-6" />
        </div>
        <div className="space-y-0.5 min-w-0 flex-1">
          <span className="block text-xl font-bold text-olive-950 break-words whitespace-normal leading-tight">
            {alertas > 0 ? `${alertas} Activas` : 'Ninguna'}
          </span>
          <span className="text-xs font-semibold text-olive-650 block mt-0.5">
            Casos Graves Detectados
          </span>
        </div>
      </div>

      {/* Tarjeta 4: Último Diagnóstico */}
      <div className="flex items-center gap-4 p-6 bg-white rounded-2xl border border-olive-100 shadow-glass">
        <div className="p-3.5 bg-olive-50 text-olive-650 rounded-xl border border-olive-100/50">
          <UserCheck className="w-6 h-6" />
        </div>
        <div className="space-y-0.5 min-w-0 flex-1">
          <span className="block text-sm font-bold text-olive-950 break-words whitespace-normal leading-tight">
            {detalleUltimo}
          </span>
          <span className="text-xs font-semibold text-olive-650 block mt-0.5">
            Último Diagnóstico
          </span>
        </div>
      </div>

    </div>
  )
}

export { DashboardResumen as ClsDashboardResumen }
