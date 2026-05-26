// ============================================================
// ARCHIVO: components/historial/HistorialLista.jsx
// MODULO: Historial
// DESCRIPCION: Componente que visualiza la grilla de diagnosticos
//              del agricultor, gestionando acciones individuales de
//              exportacion, enlace compartido, detalles y eliminacion.
// SPRINT: 4
// RF: RF-005, RF-006
// ============================================================

import React, { useState } from 'react'
import { FileText, Share2, Trash2, Eye, EyeOff, Check, Clipboard, AlertTriangle } from 'lucide-react'
import { generarPDF } from '@/lib/pdf'

// Colores asociados a cada nivel de severidad para pintar insignias (Badges)
const COLORES_SEVERIDAD = {
  leve: 'bg-green-50 text-green-700 border-green-200',
  moderado: 'bg-amber-50 text-amber-700 border-amber-200',
  grave: 'bg-red-50 text-red-700 border-red-200'
}

function ClsHistorialLista({
  objAnalisisLista,
  objIdsSeleccionados,
  alCambiarSeleccionComparar,
  alEliminar,
  nombreUsuario
}) {
  // Estado local para ver que tarjeta tiene expandido el detalle completo (accordion local)
  const [strIdExpandido, setStrIdExpandido] = useState(null)

  // Estado local para notificar la copia exitosa del enlace compartido
  const [strCopiaExitoId, setStrCopiaExitoId] = useState(null)

  // Estado local para controlar el analisis seleccionado a eliminar para el modal de confirmacion
  const [idAnalisisAEliminar, setIdAnalisisAEliminar] = useState(null)

  // Alterna la visualizacion de detalles adicionales en la tarjeta (Notas, Recomendaciones)
  function alternarExpansion(id) {
    setStrIdExpandido(prev => (prev === id ? null : id))
  }

  // Genera y copia el enlace de diagnostico compartido al portapapeles
  function copiarEnlaceCompartido(id) {
    if (typeof window === 'undefined') return
    
    const strUrlCompartido = `${window.location.origin}/analisis/compartido/${id}`
    navigator.clipboard.writeText(strUrlCompartido)
      .then(() => {
        setStrCopiaExitoId(id)
        // Desvanecer el aviso de copiado en 2 segundos
        setTimeout(() => setStrCopiaExitoId(null), 2000)
      })
      .catch((error) => {
        console.error('Error al copiar el enlace compartido:', error)
      })
  }

  // Controla la seleccion del checkbox para la comparacion limite 2 items
  function manejarCheckbox(id, checkeado) {
    if (checkeado) {
      if (objIdsSeleccionados.length >= 2) {
        // Ignorar seleccion si ya hay 2 items seleccionados (advertencia implicita)
        return
      }
      alCambiarSeleccionComparar([...objIdsSeleccionados, id])
    } else {
      alCambiarSeleccionComparar(objIdsSeleccionados.filter(item => item !== id))
    }
  }

  if (objAnalisisLista.length === 0) {
    return (
      <div className="text-center py-16 bg-white border border-olive-100 rounded-2xl shadow-glass space-y-3">
        <p className="text-sm font-semibold text-olive-500">
          No se encontraron diagnósticos registrados en tu historial.
        </p>
        <p className="text-xs text-olive-400">
          Intenta ajustar los criterios de los filtros o realiza un nuevo análisis desde el panel.
        </p>
      </div>
    )
  }

  return (
    <div className="grid grid-cols-1 gap-6 w-full">
      {objAnalisisLista.map((objAnalisis) => {
        const esSana = objAnalisis.plaga_detectada === 'Hoja Sana' || objAnalisis.plaga_corregida === 'Hoja Sana'
        const plagaNombre = objAnalisis.plaga_corregida || objAnalisis.plaga_detectada
        const esExpandido = strIdExpandido === objAnalisis.id
        const esSeleccionado = objIdsSeleccionados.includes(objAnalisis.id)
        const deshabilitadoSeleccion = !esSeleccionado && objIdsSeleccionados.length >= 2
        
        // Formatear la fecha
        const strFecha = new Date(objAnalisis.creado_en).toLocaleDateString('es-ES', {
          year: 'numeric', month: 'short', day: '2-digit', hour: '2-digit', minute: '2-digit'
        })

        return (
          <div
            key={objAnalisis.id}
            className={`bg-white rounded-2xl border transition-all duration-200 shadow-sm hover:shadow-md ${
              esExpandido ? 'border-olive-300 ring-1 ring-olive-100' : 'border-olive-100'
            }`}
          >
            {/* Cabecera / Fila Principal de la Tarjeta */}
            <div className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              
              {/* Contenido Visual e Info Basica */}
              <div className="flex items-center gap-4 min-w-0 w-full sm:w-auto">
                
                {/* Selector de Comparar */}
                <div className="flex items-center justify-center">
                  <input
                    type="checkbox"
                    checked={esSeleccionado}
                    disabled={deshabilitadoSeleccion}
                    onChange={(e) => manejarCheckbox(objAnalisis.id, e.target.checked)}
                    className="w-4.5 h-4.5 text-olive-550 border-olive-350 rounded-sm focus:ring-olive-500 cursor-pointer disabled:cursor-not-allowed"
                    title={deshabilitadoSeleccion ? 'Máximo 2 análisis para comparar' : 'Seleccionar para comparar'}
                  />
                </div>

                {/* Miniatura de la imagen */}
                <div className="w-16 h-16 rounded-xl bg-olive-50 border border-olive-150 overflow-hidden flex-shrink-0">
                  <img
                    src={objAnalisis.imagen_url}
                    alt="Miniatura análisis"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Titulos */}
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h4 className="text-base font-bold text-olive-950 break-words whitespace-normal leading-snug">
                      {plagaNombre}
                    </h4>
                    {objAnalisis.plaga_corregida && (
                      <span className="text-[9px] font-bold bg-earth-50 text-earth-700 border border-earth-150 px-2 py-0.5 rounded-full shrink-0">
                        Corregido
                      </span>
                    )}
                  </div>
                  
                  {/* Fecha */}
                  <span className="block text-xs text-olive-400 font-medium">
                    {strFecha}
                  </span>

                  {/* Severidad y Confianza en móvil */}
                  <div className="flex items-center gap-2 mt-1 sm:hidden">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase tracking-wider shrink-0 ${
                      COLORES_SEVERIDAD[objAnalisis.severidad] || 'bg-gray-50 text-gray-700 border-gray-200'
                    }`}>
                      {objAnalisis.severidad}
                    </span>
                    <span className="text-[10px] text-olive-650 font-bold bg-olive-50/80 px-2 py-0.5 rounded border border-olive-100/50">
                      {Number(objAnalisis.confianza).toFixed(1)}% Confianza
                    </span>
                  </div>
                </div>
              </div>

              {/* Badges e Indicadores (Desktop) y Botonera (Adaptable) */}
              <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto border-t border-olive-100/60 pt-3 sm:pt-0 sm:border-0">
                {/* Confianza (Solo Desktop) */}
                <div className="text-right hidden sm:block">
                  <span className="block text-xs font-bold text-olive-850">
                    {Number(objAnalisis.confianza).toFixed(1)}%
                  </span>
                  <span className="text-[10px] text-olive-400 font-semibold uppercase tracking-wider">
                    Confianza
                  </span>
                </div>

                {/* Badge Severidad (Solo Desktop) */}
                <span className={`hidden sm:inline-block px-2.5 py-1 rounded-full text-xs font-bold border uppercase tracking-wider shrink-0 ${
                  COLORES_SEVERIDAD[objAnalisis.severidad] || 'bg-gray-50 text-gray-700 border-gray-200'
                }`}>
                  {objAnalisis.severidad}
                </span>

                {/* Acciones principales */}
                <div className="flex items-center justify-between sm:justify-end gap-1 w-full sm:w-auto sm:border-l sm:border-olive-100 sm:pl-3">
                  {/* Detalles */}
                  <button
                    type="button"
                    onClick={() => alternarExpansion(objAnalisis.id)}
                    className="p-2.5 sm:p-2 text-olive-600 hover:text-olive-900 hover:bg-olive-50 rounded-lg transition-colors cursor-pointer"
                    title={esExpandido ? 'Ocultar detalles' : 'Ver recomendaciones y notas'}
                  >
                    {esExpandido ? <EyeOff className="w-4.5 h-4.5 sm:w-4 sm:h-4" /> : <Eye className="w-4.5 h-4.5 sm:w-4 sm:h-4" />}
                  </button>

                  {/* Exportar PDF */}
                  <button
                    type="button"
                    onClick={() => generarPDF(objAnalisis, nombreUsuario)}
                    className="p-2.5 sm:p-2 text-olive-650 hover:text-olive-950 hover:bg-olive-50 rounded-lg transition-colors cursor-pointer"
                    title="Exportar a PDF"
                  >
                    <FileText className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
                  </button>

                  {/* Compartir Enlace */}
                  <button
                    type="button"
                    onClick={() => copiarEnlaceCompartido(objAnalisis.id)}
                    className={`p-2.5 sm:p-2 rounded-lg transition-colors cursor-pointer relative ${
                      strCopiaExitoId === objAnalisis.id
                        ? 'text-green-600 bg-green-50 hover:bg-green-100'
                        : 'text-olive-650 hover:text-olive-950 hover:bg-olive-50'
                    }`}
                    title="Copiar enlace para compartir"
                  >
                    {strCopiaExitoId === objAnalisis.id ? <Check className="w-4.5 h-4.5 sm:w-4 sm:h-4" /> : <Share2 className="w-4.5 h-4.5 sm:w-4 sm:h-4" />}
                    {strCopiaExitoId === objAnalisis.id && (
                      <span className="absolute -top-8 left-1/2 -translate-x-1/2 bg-green-600 text-white text-[9px] px-2 py-0.5 rounded shadow-sm whitespace-nowrap z-10 animate-bounce">
                        ¡Copiado!
                      </span>
                    )}
                  </button>

                  {/* Eliminar */}
                  <button
                    type="button"
                    onClick={() => setIdAnalisisAEliminar(objAnalisis.id)}
                    className="p-2.5 sm:p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                    title="Eliminar del historial"
                  >
                    <Trash2 className="w-4.5 h-4.5 sm:w-4 sm:h-4" />
                  </button>
                </div>

              </div>

            </div>

            {/* Fila Secundaria / Detalles Expandidos (Accordion) */}
            {esExpandido && (
              <div className="px-6 pb-6 border-t border-olive-50/50 bg-olive-50/20 rounded-b-2xl space-y-4 pt-4 animate-fadeIn">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Descripcion */}
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-olive-800">
                      Descripción del Diagnóstico
                    </h5>
                    <p className="text-xs text-olive-750 leading-relaxed bg-white p-3 rounded-lg border border-olive-100 shadow-sm">
                      {objAnalisis.descripcion || 'Sin información descriptiva provista.'}
                    </p>
                  </div>

                  {/* Notas de Campo */}
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-olive-800">
                      Notas de Campo registradas
                    </h5>
                    <p className="text-xs text-olive-750 leading-relaxed bg-white p-3 rounded-lg border border-olive-100 shadow-sm italic">
                      {objAnalisis.notas || 'No se registraron notas de campo para esta evaluación.'}
                    </p>
                  </div>
                </div>

                {/* Recomendación de Tratamiento */}
                {objAnalisis.recomendacion && (
                  <div className="space-y-1.5">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-olive-800">
                      Recomendaciones de Tratamiento Generadas por IA
                    </h5>
                    <div className="text-xs text-olive-750 leading-relaxed bg-white p-4 rounded-xl border border-olive-100 shadow-sm max-h-48 overflow-y-auto">
                      {objAnalisis.recomendacion.split('\n').map((line, idx) => (
                        <p key={idx} className={line.trim() ? 'mb-2' : ''}>
                          {line}
                        </p>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            )}

          </div>
        )
      })}
      {/* Modal Popup de Confirmacion antes de Eliminar un Analisis */}
      {idAnalisisAEliminar && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300">
          <div className="flex flex-col items-center gap-5 w-full max-w-sm p-6 bg-white border border-red-100 rounded-2xl shadow-xl transform scale-100 transition-all duration-300">
            {/* Icono de Alerta sin emojis */}
            <div className="flex items-center justify-center w-14 h-14 bg-red-50 text-red-500 rounded-full border border-red-100 shadow-sm">
              <AlertTriangle className="w-8 h-8" />
            </div>

            {/* Titulo y Mensaje */}
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-red-950">
                ¿Eliminar Diagnóstico?
              </h3>
              <p className="text-sm text-olive-750 leading-relaxed">
                ¿Esta seguro de que desea eliminar este diagnostico del historial? Esta accion no se puede deshacer.
              </p>
            </div>

            {/* Botones de Accion */}
            <div className="flex gap-3 w-full">
              <button
                type="button"
                onClick={() => setIdAnalisisAEliminar(null)}
                className="flex-1 py-2.5 bg-white hover:bg-olive-50 text-olive-750 text-sm font-semibold rounded-xl border border-olive-200 transition-colors cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  alEliminar(idAnalisisAEliminar)
                  setIdAnalisisAEliminar(null)
                }}
                className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 active:bg-red-750 text-white text-sm font-semibold rounded-xl shadow-sm transition-colors cursor-pointer"
              >
                Eliminar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClsHistorialLista
