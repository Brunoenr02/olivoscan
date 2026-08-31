// ============================================================
// NOMBRE OBJETO: app/analisis/page.jsx
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen), RF-02, RF-03
// DESCRIPCION: Página principal del módulo de análisis foliar que orquesta
//              el flujo de captura de imagen, subida al backend, estados
//              de procesamiento asíncrono y renderizado de resultados.
// ============================================================

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sprout, AlertCircle, Loader2 } from 'lucide-react'

// Importaciones de hooks de negocio
import { useAuth } from '@/hooks/useAuth'
import { useAnalisis } from '@/hooks/useAnalisis'

// Importaciones de componentes de UI de analisis
import ClsAnalisisSubirImagen from '@/components/analisis/AnalisisSubirImagen'
import ClsAnalisisResultado from '@/components/analisis/AnalisisResultado'

function ClsAnalisisPage() {
  // Obtener estado del usuario autenticado para proteccion de ruta
  const { objUsuario, cargando: cargandoUsuario } = useAuth()
  const router = useRouter()

  // Inicializar hook del modulo de analisis para llamadas a API
  const { cargando: analizando, errorAnalisis, crearAnalisis, guardarFeedback } = useAnalisis()

  // Estados locales para la orquestacion del flujo de pantallas
  // Etapas validas: 'seleccionar' (captura), 'analizando' (pantalla de espera), 'resultado' (diagnostico)
  const [etapa, setEtapa] = useState('seleccionar')
  const [objAnalisis, setObjAnalisis] = useState(null)
  const [errorLocal, setErrorLocal] = useState(null)

  // Efecto para proteger la ruta y forzar inicio de sesion si no existe token activo
  useEffect(() => {
    if (!cargandoUsuario && !objUsuario) {
      router.push('/login')
    }
  }, [objUsuario, cargandoUsuario, router])

  // Desencadenar el proceso de subida y diagnostico con la imagen elegida por el usuario
  async function alSeleccionarImagen(objArchivo) {
    setErrorLocal(null)
    setEtapa('analizando')

    try {
      // Enviar el archivo binario al backend. Sube a Cloudinary/local y corre la IA
      const objResultado = await crearAnalisis(objArchivo)
      
      if (objResultado) {
        setObjAnalisis(objResultado)
        setEtapa('resultado')
      } else {
        throw new Error('No se recibieron datos validos del diagnostico.')
      }
    } catch (error) {
      console.error('Error durante la solicitud de analisis:', error)
      // Mostrar el error propagado por el hook o un fallback en español
      setErrorLocal(error.message || 'No se pudo completar el diagnostico de la imagen. Intente de nuevo.')
      setEtapa('seleccionar')
    }
  }

  // Reiniciar el modulo para permitir un nuevo analisis de hoja
  function alReiniciarFlujo() {
    setObjAnalisis(null)
    setErrorLocal(null)
    setEtapa('seleccionar')
  }

  // Mostrar indicador de carga del modulo mientras se verifica la sesion del agricultor
  if (cargandoUsuario || !objUsuario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Sprout className="w-12 h-12 text-olive-500 animate-bounce" />
        <p className="mt-4 text-sm font-medium text-olive-750">
          Cargando módulo de análisis...
        </p>
      </div>
    )
  }

  return (
    <div className="w-full min-h-[calc(100vh-8rem)] bg-olive-50/30 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Encabezado Principal de la Seccion */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight text-olive-950 sm:text-4xl">
            Diagnóstico de Plagas
          </h1>
          <p className="text-sm sm:text-base text-olive-700 max-w-xl mx-auto">
            Capture o suba una foto detallada de la hoja del olivo para detectar plagas y enfermedades de forma automatizada mediante Inteligencia Artificial.
          </p>
        </div>

        {/* Visualizacion de Errores Críticos durante el flujo */}
        {(errorLocal || errorAnalisis) && (
          <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium max-w-2xl mx-auto">
            <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
            <span>{errorLocal || errorAnalisis}</span>
          </div>
        )}

        {/* ========================================== */}
        {/* RENDERIZADO CONDICIONAL DE ETAPAS DEL FLUJO */}
        {/* ========================================== */}

        {/* Etapa 1: Formulario de Subida o Captura */}
        {etapa === 'seleccionar' && (
          <ClsAnalisisSubirImagen onImagenSeleccionada={alSeleccionarImagen} />
        )}

        {/* Etapa 2: Espera de procesamiento de IA (Spinner premium) */}
        {etapa === 'analizando' && (
          <div className="flex flex-col items-center justify-center gap-6 w-full max-w-2xl mx-auto h-80 bg-white rounded-2xl border border-olive-100 shadow-glass">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-olive-600 animate-spin" />
              <Sprout className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-olive-500" />
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-olive-950">
                Procesando fotografía...
              </h3>
              <p className="text-xs text-olive-600 max-w-xs mx-auto leading-relaxed">
                Subiendo la imagen a los servidores de análisis y ejecutando la detección del modelo de IA. Esto tomará aproximadamente 2 segundos.
              </p>
            </div>
          </div>
        )}

        {/* Etapa 3: Visualizacion del Resultado del Analisis + Retroalimentacion */}
        {etapa === 'resultado' && objAnalisis && (
          <ClsAnalisisResultado
            objAnalisis={objAnalisis}
            onReiniciar={alReiniciarFlujo}
            guardarFeedbackHook={guardarFeedback}
          />
        )}

      </div>
    </div>
  )
}

export default ClsAnalisisPage
