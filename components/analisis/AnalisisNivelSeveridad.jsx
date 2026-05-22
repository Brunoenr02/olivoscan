// ============================================================
// ARCHIVO: components/analisis/AnalisisNivelSeveridad.jsx
// MODULO: Analisis
// DESCRIPCION: Componente que muestra de forma visual y dinamica
//              el nivel de severidad de la plaga detectada.
// SPRINT: 2
// RF: RF-003
// ============================================================

import React from 'react'

// Componente para pintar la etiqueta del nivel de severidad (leve, moderado o grave)
// Recibe la severidad como una cadena de texto en minusculas
function ClsAnalisisNivelSeveridad({ severidad = 'leve' }) {
  // Estandarizar la severidad a minusculas para evitar inconsistencias
  const severidadNormalizada = severidad.toLowerCase()

  // Determinar los estilos del badge segun el grado de severidad
  let clasesEstilo = ''
  let etiquetaTexto = ''

  switch (severidadNormalizada) {
    case 'grave':
      // Estilo rojo con un parpadeo de alerta para situaciones criticas
      clasesEstilo = 'inline-flex items-center gap-1.5 px-3 py-1 bg-red-100 text-red-800 border border-red-200 rounded-full text-xs font-semibold animate-pulse'
      etiquetaTexto = 'Grave'
      break
    case 'moderado':
      // Estilo amarillo / naranja para advertencias intermedias
      clasesEstilo = 'inline-flex items-center gap-1.5 px-3 py-1 bg-gold-100 text-earth-600 border border-gold-200 rounded-full text-xs font-semibold'
      etiquetaTexto = 'Moderado'
      break
    case 'leve':
    default:
      // Estilo verde para infecciones iniciales o sanas
      clasesEstilo = 'inline-flex items-center gap-1.5 px-3 py-1 bg-olive-100 text-olive-800 border border-olive-200 rounded-full text-xs font-semibold'
      etiquetaTexto = 'Leve'
      break
  }

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs font-semibold uppercase tracking-wider text-olive-800">
        Nivel de Severidad:
      </span>
      <span className={clasesEstilo}>
        {/* Circulo indicador de color correspondiente */}
        <span className={`w-2 h-2 rounded-full ${
          severidadNormalizada === 'grave' ? 'bg-red-600' :
          severidadNormalizada === 'moderado' ? 'bg-earth-500' : 'bg-olive-600'
        }`} />
        {etiquetaTexto}
      </span>
    </div>
  )
}

export default ClsAnalisisNivelSeveridad
