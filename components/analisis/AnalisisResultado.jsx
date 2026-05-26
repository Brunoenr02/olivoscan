// ============================================================
// ARCHIVO: components/analisis/AnalisisResultado.jsx
// MODULO: Analisis
// DESCRIPCION: Componente que visualiza los resultados del analisis
//              e integra el formulario para notas y retroalimentacion.
// SPRINT: 2
// RF: RF-003
// ============================================================

import React, { useState } from 'react'
import { CheckCircle2, AlertCircle, Save, ArrowLeft, Info, HelpCircle } from 'lucide-react'
import ClsAnalisisNivelConfianza from './AnalisisNivelConfianza'
import ClsAnalisisNivelSeveridad from './AnalisisNivelSeveridad'
import ClsAnalisisRecomendacionTratamiento from './AnalisisRecomendacionTratamiento'

// Catalogo predefinido de plagas para que el usuario pueda corregir el diagnostico de IA
const OPCIONES_PLAGAS = [
  'Mosca del olivo',
  'Prays del olivo (Polilla)',
  'Cochinilla tiznada (Saissetia oleae)',
  'Repilo del olivo (Spilocaea oleagina)',
  'Hoja Sana',
  'Otra plaga no identificada'
]

function ClsAnalisisResultado({ objAnalisis, onReiniciar, guardarFeedbackHook }) {
  // Estados para gestionar la edicion de la retroalimentacion y notas
  const [diagnosticoCorrecto, setDiagnosticoCorrecto] = useState(null) // null = sin elegir, true = si, false = no
  const [plagaCorregida, setPlagaCorregida] = useState('')
  const [notas, setNotas] = useState('')
  
  // Estados de control para la solicitud de guardado en Supabase
  const [guardando, setGuardando] = useState(false)
  const [guardadoExitoso, setGuardadoExitoso] = useState(false)
  const [errorEnvio, setErrorEnvio] = useState(null)

  // Manejar el envio de la retroalimentacion y las notas al servidor
  async function alGuardarFeedback(evento) {
    evento.preventDefault()
    setGuardando(true)
    setErrorEnvio(null)
    setGuardadoExitoso(false)

    try {
      // Si el diagnostico fue correcto, la plaga corregida debe ser null.
      // Si fue incorrecto, enviamos la plaga que el usuario selecciono.
      const valorPlagaCorregida = diagnosticoCorrecto === false ? plagaCorregida : null

      // Invocar la funcion del hook useAnalisis para persistir en Supabase
      await guardarFeedbackHook(objAnalisis.id, valorPlagaCorregida, notas)
      
      // Activar el estado de exito para desplegar el modal popup
      setGuardadoExitoso(true)
    } catch (error) {
      console.error('Error al guardar retroalimentacion en componente:', error)
      setErrorEnvio('No se pudo guardar la informacion. Por favor intente nuevamente.')
    } finally {
      setGuardando(false)
    }
  }

  return (
    <div className="flex flex-col gap-8 w-full max-w-4xl mx-auto">
      {/* Cabecera del resultado con boton para volver */}
      <div className="flex items-center justify-between w-full">
        <button
          type="button"
          onClick={onReiniciar}
          className="inline-flex items-center gap-2 text-sm font-semibold text-olive-700 hover:text-olive-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Analizar otra imagen
        </button>
        <span className="text-xs text-olive-600 bg-olive-100/60 px-3 py-1 rounded-full font-medium">
          ID: {objAnalisis.id.substring(0, 8)}...
        </span>
      </div>

      {/* Grid principal dividiendo la imagen y los detalles tecnicos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 w-full">
        {/* Lado Izquierdo: Previsualizacion de la Hoja Analizada */}
        <div className="flex flex-col gap-4 w-full">
          <div className="relative aspect-square w-full bg-olive-50 rounded-2xl overflow-hidden border border-olive-200 shadow-sm">
            {/* Visualizacion de la imagen subida. Soporta tanto Cloudinary como uploads locales */}
            <img
              src={objAnalisis.imagen_url}
              alt="Hoja de olivo analizada"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex gap-2 p-4 bg-olive-50 text-olive-700 border border-olive-100 rounded-xl text-xs leading-relaxed">
            <Info className="w-4 h-4 flex-shrink-0 text-olive-600" />
            <span>
              La imagen ha sido procesada exitosamente. Los datos corresponden al análisis realizado por el modelo versión: <strong>{objAnalisis.modelo_version}</strong>.
            </span>
          </div>
        </div>

        {/* Lado Derecho: Metricas del Diagnostico */}
        <div className="flex flex-col gap-6 w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
          <div className="space-y-1">
            <span className="text-xs font-bold uppercase tracking-wider text-olive-400">
              Resultado Detectado
            </span>
            <h3 className="text-2xl font-bold text-olive-950">
              {objAnalisis.plaga_detectada}
            </h3>
          </div>

          <hr className="border-olive-100" />

          {/* Componente personalizado de confianza */}
          <ClsAnalisisNivelConfianza confianza={Number(objAnalisis.confianza)} />

          <hr className="border-olive-100" />

          {/* Componente personalizado de severidad */}
          <ClsAnalisisNivelSeveridad severidad={objAnalisis.severidad} />

          <hr className="border-olive-100" />

          {/* Descripcion de la plaga o estado */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-olive-800">
              Detalle y Síntomas del diagnóstico
            </h4>
            <p className="text-sm text-olive-750 leading-relaxed bg-olive-50/50 p-4 rounded-xl border border-olive-100/50">
              {objAnalisis.descripcion || 'No hay detalles adicionales para este diagnóstico.'}
            </p>
          </div>
        </div>
      </div>

      {/* Recomendaciones de Tratamiento de IA */}
      {objAnalisis.recomendacion && (
        <ClsAnalisisRecomendacionTratamiento recomendacionRaw={objAnalisis.recomendacion} />
      )}

      {/* Seccion de Notas de Campo y Validacion de Diagnostico */}
      <div className="w-full bg-white p-6 rounded-2xl border border-olive-100 shadow-glass">
        <div className="flex items-center gap-2 mb-6">
          <HelpCircle className="w-5 h-5 text-olive-600" />
          <h3 className="text-lg font-bold text-olive-950">
            Retroalimentación y Notas de Campo (Opcional)
          </h3>
        </div>

        {/* Mensajes de exito o error al persistir notas */}
        {guardadoExitoso && (
          <div className="flex items-center gap-3 mb-6 p-4 bg-green-50 text-green-800 border border-green-100 rounded-xl text-sm font-medium">
            <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-green-600" />
            <span>Se ha guardado tu retroalimentación y notas de campo correctamente.</span>
          </div>
        )}

        {errorEnvio && (
          <div className="flex items-center gap-3 mb-6 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            <span>{errorEnvio}</span>
          </div>
        )}

        <form onSubmit={alGuardarFeedback} className="space-y-6">
          {/* Pregunta de validación del diagnóstico del modelo */}
          <div className="space-y-3">
            <label className="block text-sm font-semibold text-olive-900">
              ¿Consideras que el diagnóstico de la IA fue correcto? (Opcional)
            </label>
            <div className="flex gap-4">
              <button
                type="button"
                onClick={() => {
                  setDiagnosticoCorrecto(true)
                  setPlagaCorregida('')
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                  diagnosticoCorrecto === true
                    ? 'bg-olive-500 text-white border-olive-600 shadow-sm'
                    : 'bg-white text-olive-750 border-olive-200 hover:bg-olive-50/50'
                }`}
              >
                Sí, es correcto
              </button>
              <button
                type="button"
                onClick={() => {
                  setDiagnosticoCorrecto(false)
                  if (!plagaCorregida) {
                    setPlagaCorregida(OPCIONES_PLAGAS[0])
                  }
                }}
                className={`flex-1 py-2.5 rounded-lg text-sm font-semibold border transition-all duration-200 ${
                  diagnosticoCorrecto === false
                    ? 'bg-earth-500 text-white border-earth-600 shadow-sm'
                    : 'bg-white text-olive-750 border-olive-200 hover:bg-olive-50/50'
                }`}
              >
                No, es incorrecto
              </button>
            </div>
          </div>

          {/* Dropdown condicional si el diagnostico es incorrecto */}
          {diagnosticoCorrecto === false && (
            <div className="space-y-2 animate-fadeIn">
              <label htmlFor="plagaCorregida" className="block text-xs font-bold uppercase tracking-wider text-olive-800">
                Selecciona la plaga real que identificas
              </label>
              <select
                id="plagaCorregida"
                value={plagaCorregida}
                onChange={(e) => setPlagaCorregida(e.target.value)}
                className="block w-full p-3 bg-white text-olive-900 text-sm rounded-lg border border-olive-200 shadow-sm focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
              >
                {OPCIONES_PLAGAS.map((plaga) => (
                  <option key={plaga} value={plaga}>
                    {plaga}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Area para redactar notas de campo */}
          <div className="space-y-2">
            <label htmlFor="notasCampo" className="block text-xs font-bold uppercase tracking-wider text-olive-800">
              Notas de campo del cultivo
            </label>
            <textarea
              id="notasCampo"
              rows={4}
              value={notas}
              onChange={(e) => setNotas(e.target.value)}
              placeholder="Escribe detalles adicionales relevantes (clima, estado general del olivo, coordenadas o observaciones específicas de la finca)..."
              className="block w-full p-3 bg-white text-olive-900 text-sm rounded-lg border border-olive-200 shadow-sm focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none placeholder-olive-400"
            />
          </div>

          {/* Boton para guardar la retroalimentacion */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={guardando}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-olive-500 hover:bg-olive-600 disabled:bg-olive-300 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer disabled:cursor-not-allowed"
            >
              {guardando ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Guardando...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Guardar Diagnóstico y Notas
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Modal Popup de Confirmacion de Guardado Exitoso */}
      {guardadoExitoso && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm transition-all duration-300">
          <div className="flex flex-col items-center gap-5 w-full max-w-sm p-6 bg-white border border-olive-150 rounded-2xl shadow-xl transform scale-100 transition-all duration-300">
            {/* Icono de Confirmacion sin emojis */}
            <div className="flex items-center justify-center w-14 h-14 bg-olive-50 text-olive-500 rounded-full border border-olive-100 shadow-sm">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            {/* Titulo y Mensaje */}
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-olive-950">
                Guardado Exitoso
              </h3>
              <p className="text-sm text-olive-750 leading-relaxed">
                El diagnostico y tus notas de campo han sido registrados correctamente en el historial.
              </p>
            </div>

            {/* Accion de Aceptar y Redireccionar */}
            <button
              type="button"
              onClick={() => {
                setGuardadoExitoso(false)
                onReiniciar()
              }}
              className="w-full py-3 bg-olive-500 hover:bg-olive-600 active:bg-olive-750 text-white text-sm font-semibold rounded-xl shadow-sm hover:shadow-md transition-all duration-200 cursor-pointer"
            >
              Aceptar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ClsAnalisisResultado
