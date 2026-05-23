// ============================================================
// ARCHIVO: app/historial/page.jsx
// MODULO: Historial
// DESCRIPCION: Pagina principal del modulo de historial. Orquesta
//              la consulta de analisis, filtrado reactivo y la
//              comparacion de hojas enfermas.
// SPRINT: 4
// RF: RF-005, RF-006
// ============================================================

'use client'

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Sprout, History, AlertCircle, Loader2 } from 'lucide-react'

// Hooks de negocio
import { useAuth } from '@/hooks/useAuth'
import { useHistorial } from '@/hooks/useHistorial'

// Componentes del modulo
import ClsHistorialFiltros from '@/components/historial/HistorialFiltros'
import ClsHistorialLista from '@/components/historial/HistorialLista'
import ClsHistorialComparacion from '@/components/historial/HistorialComparacion'

function ClsHistorialPage() {
  const { objUsuario, objPerfil, cargando: cargandoUsuario } = useAuth()
  const router = useRouter()

  // Hook del historial para peticiones y borrado
  const { cargando: cargandoHistorial, errorHistorial, objAnalisisLista, cargarHistorial, eliminarAnalisis } = useHistorial()

  // Estados locales para los filtros
  const [strBusqueda, setStrBusqueda] = useState('')
  const [strFiltroSeveridad, setStrFiltroSeveridad] = useState('todos')
  const [strFiltroPlaga, setStrFiltroPlaga] = useState('todos')
  const [strFechaInicio, setStrFechaInicio] = useState('')
  const [strFechaFin, setStrFechaFin] = useState('')

  // Estado para guardar los IDs de los analisis seleccionados para comparar (maximo 2)
  const [objIdsSeleccionados, setObjIdsSeleccionados] = useState([])

  // Proteger la ruta del historial redireccionando si no existe token
  useEffect(() => {
    if (!cargandoUsuario && !objUsuario) {
      router.push('/login')
    }
  }, [objUsuario, cargandoUsuario, router])

  // Cargar el historial tras verificar la autenticacion del usuario
  useEffect(() => {
    if (objUsuario) {
      cargarHistorial()
    }
  }, [objUsuario, cargarHistorial])

  // Funcion para limpiar todos los filtros de golpe
  function alLimpiarFiltros() {
    setStrBusqueda('')
    setStrFiltroSeveridad('todos')
    setStrFiltroPlaga('todos')
    setStrFechaInicio('')
    setStrFechaFin('')
  }

  // Filtrado reactivo en memoria
  const listadoFiltrado = objAnalisisLista.filter((item) => {
    // 1. Filtro de búsqueda (coincide en plaga original, corregida o notas del agricultor)
    const coincideBusqueda = strBusqueda
      ? (item.plaga_detectada.toLowerCase().includes(strBusqueda.toLowerCase()) ||
         (item.plaga_corregida && item.plaga_corregida.toLowerCase().includes(strBusqueda.toLowerCase())) ||
         (item.notas && item.notas.toLowerCase().includes(strBusqueda.toLowerCase())))
      : true

    // 2. Filtro de severidad
    const coincideSeveridad = strFiltroSeveridad === 'todos' || item.severidad === strFiltroSeveridad

    // 3. Filtro de plaga especifica
    const coincidePlaga = strFiltroPlaga === 'todos' || 
      item.plaga_detectada === strFiltroPlaga || 
      item.plaga_corregida === strFiltroPlaga

    // 4. Filtro por rango de fechas (truncado a horas locales)
    const fechaCreado = new Date(item.creado_en)
    fechaCreado.setHours(0, 0, 0, 0)
    
    let coincideFechaInicio = true
    if (strFechaInicio) {
      const fInicio = new Date(strFechaInicio)
      fInicio.setHours(0, 0, 0, 0)
      coincideFechaInicio = fechaCreado >= fInicio
    }

    let coincideFechaFin = true
    if (strFechaFin) {
      const fFin = new Date(strFechaFin)
      fFin.setHours(23, 59, 59, 999)
      coincideFechaFin = fechaCreado <= fFin
    }

    return coincideBusqueda && coincideSeveridad && coincidePlaga && coincideFechaInicio && coincideFechaFin
  })

  // Obtener los objetos completos seleccionados para la comparacion
  const objAnalisisAComparar1 = objIdsSeleccionados[0] 
    ? objAnalisisLista.find(item => item.id === objIdsSeleccionados[0]) 
    : null
    
  const objAnalisisAComparar2 = objIdsSeleccionados[1] 
    ? objAnalisisLista.find(item => item.id === objIdsSeleccionados[1]) 
    : null

  // Mostrar spinner mientras se valida la sesion del agricultor
  if (cargandoUsuario || !objUsuario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Sprout className="w-12 h-12 text-olive-500 animate-bounce" />
        <p className="mt-4 text-sm font-medium text-olive-700">
          Cargando historial de análisis...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Encabezado */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-olive-950 flex items-center gap-2">
            <History className="w-6 h-6 text-olive-650" />
            Historial de Diagnósticos
          </h2>
          <p className="text-xs text-olive-600">
            Consulte y administre todas las evaluaciones fitosanitarias de sus hojas de olivo.
          </p>
        </div>
      </div>

      {/* Visualizacion de Errores de API */}
      {errorHistorial && (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 text-red-650 flex-shrink-0" />
          <span>{errorHistorial}</span>
        </div>
      )}

      {/* 1. Módulo de Comparación (Visible únicamente al marcar exactamente 2 análisis) */}
      {objAnalisisAComparar1 && objAnalisisAComparar2 && (
        <ClsHistorialComparacion
          objAnalisis1={objAnalisisAComparar1}
          objAnalisis2={objAnalisisAComparar2}
          alCerrar={() => setObjIdsSeleccionados([])}
        />
      )}

      {/* 2. Barra de Filtros */}
      <ClsHistorialFiltros
        strBusqueda={strBusqueda}
        setStrBusqueda={setStrBusqueda}
        strFiltroSeveridad={strFiltroSeveridad}
        setStrFiltroSeveridad={setStrFiltroSeveridad}
        strFiltroPlaga={strFiltroPlaga}
        setStrFiltroPlaga={setStrFiltroPlaga}
        strFechaInicio={strFechaInicio}
        setStrFechaInicio={setStrFechaInicio}
        strFechaFin={strFechaFin}
        setStrFechaFin={setStrFechaFin}
        alLimpiarFiltros={alLimpiarFiltros}
      />

      {/* 3. Indicador de Carga del Historial */}
      {cargandoHistorial ? (
        <div className="flex flex-col items-center justify-center py-16 bg-white border border-olive-100 rounded-2xl shadow-glass">
          <Loader2 className="w-8 h-8 text-olive-500 animate-spin" />
          <p className="mt-3 text-xs font-semibold text-olive-650">
            Recuperando registros...
          </p>
        </div>
      ) : (
        /* 4. Listado / Grilla de diagnósticos */
        <ClsHistorialLista
          objAnalisisLista={listadoFiltrado}
          objIdsSeleccionados={objIdsSeleccionados}
          alCambiarSeleccionComparar={setObjIdsSeleccionados}
          alEliminar={eliminarAnalisis}
          nombreUsuario={objPerfil?.nombre || 'Agricultor'}
        />
      )}

    </div>
  )
}

export default ClsHistorialPage
