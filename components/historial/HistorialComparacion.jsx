// ============================================================
// ARCHIVO: components/historial/HistorialComparacion.jsx
// MODULO: Historial
// DESCRIPCION: Componente que visualiza lado a lado dos diagnosticos
//              seleccionados para evaluar la evolucion temporal.
// SPRINT: 4
// RF: RF-005
// ============================================================

import React from 'react'
import { X, Calendar, Activity, AlertTriangle, ArrowRight } from 'lucide-react'

// Colores asociados a severidad
const COLORES_SEVERIDAD = {
  leve: 'bg-green-100 text-green-800 border-green-200',
  moderado: 'bg-amber-100 text-amber-800 border-amber-200',
  grave: 'bg-red-100 text-red-800 border-red-200'
}

function ClsHistorialComparacion({
  objAnalisis1,
  objAnalisis2,
  alCerrar
}) {
  if (!objAnalisis1 || !objAnalisis2) return null

  // Asegurarnos de ordenar cronologicamente para que la comparacion sea del mas antiguo al mas reciente
  const fecha1 = new Date(objAnalisis1.creado_en)
  const fecha2 = new Date(objAnalisis2.creado_en)
  
  const objPrimero = fecha1 <= fecha2 ? objAnalisis1 : objAnalisis2
  const objSegundo = fecha1 <= fecha2 ? objAnalisis2 : objAnalisis1

  const strFechaPrimero = new Date(objPrimero.creado_en).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric'
  })
  
  const strFechaSegundo = new Date(objSegundo.creado_en).toLocaleDateString('es-ES', {
    day: '2-digit', month: 'short', year: 'numeric'
  })

  return (
    <div className="bg-white rounded-2xl border border-olive-200 shadow-lg overflow-hidden animate-fadeIn">
      {/* Cabecera del Comparador */}
      <div className="bg-olive-800 px-6 py-4 flex items-center justify-between text-white">
        <div className="space-y-0.5">
          <h3 className="text-base font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-olive-200" />
            Comparación Visual y Evolutiva
          </h3>
          <p className="text-[11px] text-olive-200">
            Analizando cambios foliares registrados en distintas fechas de evaluación.
          </p>
        </div>
        <button
          type="button"
          onClick={alCerrar}
          className="p-1.5 hover:bg-olive-750 text-white rounded-lg transition-colors cursor-pointer"
          title="Cerrar comparación"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Grid de Comparacion Lado a Lado */}
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-olive-100">
        
        {/* Evaluación Anterior (Antigua) */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-olive-400 bg-olive-50 px-2 py-0.5 rounded border border-olive-100">
                Punto Inicial
              </span>
              <span className="text-xs font-bold text-olive-650 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {strFechaPrimero}
              </span>
            </div>

            {/* Imagen Principal */}
            <div className="aspect-square md:aspect-[4/3] max-h-72 w-full rounded-xl bg-olive-50 border border-olive-150 overflow-hidden shadow-sm">
              <img
                src={objPrimero.imagen_url}
                alt="Estado Anterior"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Datos Diagnostico */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">Resultado</span>
              <h4 className="text-lg font-bold text-olive-950">
                {objPrimero.plaga_corregida || objPrimero.plaga_detectada}
              </h4>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                  COLORES_SEVERIDAD[objPrimero.severidad]
                }`}>
                  Severidad {objPrimero.severidad}
                </span>
                <span className="text-[11px] text-olive-600 font-semibold">
                  Confianza: {Number(objPrimero.confianza).toFixed(1)}%
                </span>
              </div>
            </div>

            <hr className="border-olive-50" />

            {/* Notas */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">Notas de campo</span>
              <p className="text-xs text-olive-750 leading-relaxed italic bg-olive-50/20 p-2.5 rounded-lg border border-olive-50">
                {objPrimero.notas || 'Sin notas.'}
              </p>
            </div>
          </div>
        </div>

        {/* Evaluación Posterior (Reciente) */}
        <div className="pt-6 md:pt-0 md:pl-8 space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-green-700 bg-green-50 px-2 py-0.5 rounded border border-green-150">
                Seguimiento
              </span>
              <span className="text-xs font-bold text-olive-650 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5" />
                {strFechaSegundo}
              </span>
            </div>

            {/* Imagen Principal */}
            <div className="aspect-square md:aspect-[4/3] max-h-72 w-full rounded-xl bg-olive-50 border border-olive-150 overflow-hidden shadow-sm">
              <img
                src={objSegundo.imagen_url}
                alt="Estado Reciente"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Datos Diagnostico */}
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">Resultado</span>
              <h4 className="text-lg font-bold text-olive-950">
                {objSegundo.plaga_corregida || objSegundo.plaga_detectada}
              </h4>
              <div className="flex items-center gap-2">
                <span className={`px-2 py-0.5 rounded text-[10px] font-bold border uppercase ${
                  COLORES_SEVERIDAD[objSegundo.severidad]
                }`}>
                  Severidad {objSegundo.severidad}
                </span>
                <span className="text-[11px] text-olive-600 font-semibold">
                  Confianza: {Number(objSegundo.confianza).toFixed(1)}%
                </span>
              </div>
            </div>

            <hr className="border-olive-50" />

            {/* Notas */}
            <div className="space-y-1">
              <span className="text-[10px] font-bold text-olive-400 uppercase tracking-widest block">Notas de campo</span>
              <p className="text-xs text-olive-750 leading-relaxed italic bg-olive-50/20 p-2.5 rounded-lg border border-olive-50">
                {objSegundo.notas || 'Sin notas.'}
              </p>
            </div>
          </div>
        </div>

      </div>

      {/* Franja de conclusión comparativa */}
      <div className="bg-olive-50/50 px-6 py-4 border-t border-olive-100 flex items-center gap-3 text-xs text-olive-750">
        <AlertTriangle className="w-4 h-4 text-olive-650 flex-shrink-0" />
        <span>
          Evaluando del <strong>{strFechaPrimero}</strong> al <strong>{strFechaSegundo}</strong>: 
          {objPrimero.plaga_detectada === objSegundo.plaga_detectada 
            ? ` La plaga se mantiene (${objPrimero.plaga_detectada}). Verifique el cambio de severidad de ${objPrimero.severidad.toUpperCase()} a ${objSegundo.severidad.toUpperCase()} para determinar la efectividad del tratamiento.` 
            : ` Se observa transición de diagnóstico: pasó de ${objPrimero.plaga_detectada} a ${objSegundo.plaga_detectada}.`}
        </span>
      </div>
    </div>
  )
}

export default ClsHistorialComparacion
