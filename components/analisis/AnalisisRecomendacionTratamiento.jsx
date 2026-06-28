// ============================================================
// ARCHIVO: components/analisis/AnalisisRecomendacionTratamiento.jsx
// DESCRIPCION: Componente que visualiza las recomendaciones de tratamiento
//              generadas por IA de manera estructurada e interactiva.
// SPRINT: 3
// RF: RF-004
// ============================================================

import React from 'react'
import { Leaf, ShieldAlert, FlaskConical, AlertCircle, CheckCircle } from 'lucide-react'

// Funcion helper para parsear las recomendaciones en formato Markdown a estructuras legibles.
// Remueve cualquier emoji de las cabeceras para mantener consistencia.
function parsearRecomendacion(texto) {
  if (!texto) return null

  // Dividir por cabeceras de nivel 4 (####)
  const partes = texto.split('####')
  if (partes.length < 2) return null // Fallback a render simple si no tiene el formato esperado

  let organico = []
  let quimico = []
  let advertencias = []

  partes.forEach(parte => {
    const lineas = parte.trim().split('\n')
    const cabecera = lineas[0].replace(/[^\w\sáéíóúÁÉÍÓÚñÑ]/g, '').trim().toLowerCase()
    
    // Obtener los elementos de lista (- **)
    const items = lineas.slice(1)
      .map(linea => linea.trim())
      .filter(linea => linea.startsWith('-') || linea.startsWith('*'))
      .map(linea => {
        // Intentar separar el titulo en negrita del detalle
        const match = linea.match(/^[*-]\s+\*\*(.*?)\*\*[:\s]+(.*)/)
        if (match) {
          return {
            titulo: match[1].trim(),
            detalle: match[2].trim()
          }
        }
        return {
          titulo: '',
          detalle: linea.replace(/^[*-]\s+/, '').trim()
        }
      })

    if (items.length > 0) {
      if (cabecera.includes('organico') || cabecera.includes('orgánico') || cabecera.includes('orgnico') || cabecera.includes('preventivo') || cabecera.includes('mantenimiento')) {
        organico = items
      } else if (cabecera.includes('quimico') || cabecera.includes('químico') || cabecera.includes('qumico') || cabecera.includes('manejo')) {
        quimico = items
      } else if (cabecera.includes('advertencia') || cabecera.includes('precaucion') || cabecera.includes('precaución') || cabecera.includes('seguridad')) {
        advertencias = items
      }
    }
  })

  return { organico, quimico, advertencias }
}

function ClsAnalisisRecomendacionTratamiento({ recomendacionRaw }) {
  if (!recomendacionRaw) return null

  const datosParseados = parsearRecomendacion(recomendacionRaw)

  // Si no se puede estructurar, renderizar una vista simple con estilos limpios
  if (!datosParseados || (datosParseados.organico.length === 0 && datosParseados.quimico.length === 0)) {
    return (
      <div className="w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
        <h3 className="text-lg font-bold text-olive-950 mb-4 flex items-center gap-2">
          <Leaf className="w-5 h-5 text-olive-600" />
          Recomendaciones de Tratamiento
        </h3>
        <div className="prose prose-olive max-w-none text-sm text-olive-800 space-y-4 whitespace-pre-line">
          {recomendacionRaw.replace(/###/g, '').replace(/####/g, '').replace(/\*\*/g, '')}
        </div>
      </div>
    )
  }

  const { organico, quimico, advertencias } = datosParseados

  return (
    <div className="w-full space-y-6">
      <div className="space-y-1">
        <h3 className="text-xl font-bold text-olive-950">
          Plan de Tratamiento Sugerido por IA
        </h3>
        <p className="text-xs text-olive-500">
          Sugerencias agronomicas generadas en base a la plaga y nivel de severidad detectado.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Columna: Tratamiento Organico */}
        <div className="flex flex-col bg-green-50/30 p-6 rounded-2xl border border-green-100/60 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4 text-green-800 font-bold text-base">
            <span className="p-1.5 bg-green-100 text-green-700 rounded-lg">
              <Leaf className="w-5 h-5" />
            </span>
            Tratamiento Organico y Preventivo
          </div>
          {organico.length > 0 ? (
            <ul className="space-y-3.5 flex-1">
              {organico.map((item, idx) => (
                <li key={idx} className="flex gap-2 text-sm text-olive-850">
                  <span className="text-green-600 mt-1 select-none font-bold">&#8226;</span>
                  <div>
                    {item.titulo && <strong className="text-green-950 block md:inline mr-1">{item.titulo}:</strong>}
                    <span className="text-olive-750">{item.detalle}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-olive-500 italic flex-1 flex items-center">
              No se especifican medidas biologicas especificas para este estado.
            </p>
          )}
        </div>

        {/* Columna: Tratamiento Quimico */}
        <div className="flex flex-col bg-blue-50/20 p-6 rounded-2xl border border-blue-100/40 shadow-sm">
          <div className="flex items-center gap-2.5 mb-4 text-blue-800 font-bold text-base">
            <span className="p-1.5 bg-blue-100 text-blue-700 rounded-lg">
              <FlaskConical className="w-5 h-5" />
            </span>
            Tratamiento Quimico (Control Sintetico)
          </div>
          {quimico.length > 0 ? (
            <ul className="space-y-3.5 flex-1">
              {quimico.map((item, idx) => (
                <li key={idx} className="flex gap-2 text-sm text-olive-850">
                  <span className="text-blue-600 mt-1 select-none font-bold">&#8226;</span>
                  <div>
                    {item.titulo && <strong className="text-blue-950 block md:inline mr-1">{item.titulo}:</strong>}
                    <span className="text-olive-750">{item.detalle}</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-olive-500 italic flex-1 flex items-center">
              No se justifica el uso de quimicos sinteticos en este nivel de severidad.
            </p>
          )}
        </div>
      </div>

      {/* Seccion de advertencia si existe */}
      {advertencias.length > 0 && (
        <div className="bg-red-50/40 border border-red-100 p-5 rounded-2xl flex gap-3">
          <ShieldAlert className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
          <div className="space-y-2">
            <h4 className="font-bold text-red-950 text-sm">
              Advertencias y Precauciones de Seguridad
            </h4>
            <ul className="space-y-1.5">
              {advertencias.map((item, idx) => (
                <li key={idx} className="text-xs text-red-900 leading-relaxed">
                  {item.titulo && <strong>{item.titulo}: </strong>}
                  {item.detalle}
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClsAnalisisRecomendacionTratamiento
