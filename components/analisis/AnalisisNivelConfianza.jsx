// ============================================================
// ARCHIVO: components/analisis/AnalisisNivelConfianza.jsx
// MODULO: Analisis
// DESCRIPCION: Componente que muestra de forma grafica y premium
//              el porcentaje de confianza del modelo de IA.
// SPRINT: 2
// RF: RF-003
// ============================================================

import React from 'react'

// Componente para pintar la barra de progreso de confianza del modelo
// Recibe el valor numerico de la confianza (entre 0 y 100)
function ClsAnalisisNivelConfianza({ confianza = 0 }) {
  // Asegurar que el valor este en el rango valido para evitar desbordamiento visual
  const confianzaAjustada = Math.min(Math.max(confianza, 0), 100)

  // Determinar los colores de la barra segun el porcentaje de acierto
  // Mas de 85% es verde olivo confiable, entre 60% y 85% es naranja de advertencia, menos es rojo dudoso
  let colorBarra = 'bg-olive-500'
  let colorTexto = 'text-olive-700'
  
  if (confianzaAjustada < 60) {
    colorBarra = 'bg-red-500'
    colorTexto = 'text-red-700'
  } else if (confianzaAjustada < 85) {
    colorBarra = 'bg-gold-500'
    colorTexto = 'text-gold-700'
  }

  return (
    <div className="flex flex-col gap-2 w-full">
      <div className="flex justify-between items-center w-full">
        <span className="text-xs font-semibold uppercase tracking-wider text-olive-800">
          Confianza del diagnóstico
        </span>
        <span className={`text-sm font-bold ${colorTexto}`}>
          {confianzaAjustada.toFixed(1)}%
        </span>
      </div>
      
      {/* Contenedor de la barra con efecto glassmorphism sutil */}
      <div className="w-full h-3 bg-olive-100/50 rounded-full overflow-hidden border border-olive-200/50 shadow-inner">
        <div
          className={`h-full ${colorBarra} rounded-full transition-all duration-1000 ease-out`}
          style={{ width: `${confianzaAjustada}%` }}
        />
      </div>
      
      <p className="text-xs text-olive-600">
        {confianzaAjustada >= 85
          ? 'El modelo cuenta con una alta precision en este analisis.'
          : confianzaAjustada >= 60
          ? 'El resultado es probable, pero se recomienda verificacion de campo.'
          : 'La confianza es baja. Puede requerir otra captura de mejor calidad.'}
      </p>
    </div>
  )
}

export default ClsAnalisisNivelConfianza
