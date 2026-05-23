// ============================================================
// ARCHIVO: components/historial/HistorialFiltros.jsx
// MODULO: Historial
// DESCRIPCION: Componente que proporciona los controles de busqueda,
//              rango de fechas, severidad y plagas para filtrar el historial.
// SPRINT: 4
// RF: RF-005
// ============================================================

import React from 'react'
import { Search, Calendar, SlidersHorizontal, RefreshCw } from 'lucide-react'

// Opciones predefinidas de plagas para el dropdown de filtrado
const OPCIONES_PLAGAS = [
  { id: 'todos', etiqueta: 'Todas las plagas' },
  { id: 'Mosca del olivo', etiqueta: 'Mosca del olivo' },
  { id: 'Prays del olivo (Polilla)', etiqueta: 'Prays del olivo' },
  { id: 'Cochinilla tiznada (Saissetia oleae)', etiqueta: 'Cochinilla tiznada' },
  { id: 'Repilo del olivo (Spilocaea oleagina)', etiqueta: 'Repilo del olivo' },
  { id: 'Hoja Sana', etiqueta: 'Hojas Sanas' }
]

// Barra de filtros de historial que gestiona las entradas de busqueda y filtros de forma controlada
function ClsHistorialFiltros({
  strBusqueda,
  setStrBusqueda,
  strFiltroSeveridad,
  setStrFiltroSeveridad,
  strFiltroPlaga,
  setStrFiltroPlaga,
  strFechaInicio,
  setStrFechaInicio,
  strFechaFin,
  setStrFechaFin,
  alLimpiarFiltros
}) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-olive-100 shadow-sm space-y-4">
      
      {/* Titulo de seccion y boton de reset */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-olive-950">
          <SlidersHorizontal className="w-4 h-4 text-olive-650" />
          <h3 className="text-sm font-bold">Herramientas de Filtrado</h3>
        </div>
        <button
          type="button"
          onClick={alLimpiarFiltros}
          className="flex items-center gap-1.5 text-xs font-semibold text-olive-600 hover:text-olive-800 transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Limpiar filtros
        </button>
      </div>

      {/* Grid de Inputs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* 1. Buscador por texto */}
        <div className="relative">
          <label htmlFor="busquedaInput" className="sr-only">Buscar por plaga o notas</label>
          <Search className="absolute left-3 top-3 w-4 h-4 text-olive-400" />
          <input
            id="busquedaInput"
            type="text"
            placeholder="Buscar por notas o plaga..."
            value={strBusqueda}
            onChange={(e) => setStrBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none placeholder-olive-450"
          />
        </div>

        {/* 2. Selector de Severidad */}
        <div>
          <label htmlFor="severidadSelect" className="sr-only">Nivel de Severidad</label>
          <select
            id="severidadSelect"
            value={strFiltroSeveridad}
            onChange={(e) => setStrFiltroSeveridad(e.target.value)}
            className="w-full p-2.5 text-xs bg-white text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          >
            <option value="todos">Cualquier severidad</option>
            <option value="leve">Leve</option>
            <option value="moderado">Moderado</option>
            <option value="grave">Grave</option>
          </select>
        </div>

        {/* 3. Selector de Plagas */}
        <div>
          <label htmlFor="plagaSelect" className="sr-only">Tipo de Plaga</label>
          <select
            id="plagaSelect"
            value={strFiltroPlaga}
            onChange={(e) => setStrFiltroPlaga(e.target.value)}
            className="w-full p-2.5 text-xs bg-white text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          >
            {OPCIONES_PLAGAS.map((plaga) => (
              <option key={plaga.id} value={plaga.id}>
                {plaga.etiqueta}
              </option>
            ))}
          </select>
        </div>

        {/* 4. Fecha Inicio */}
        <div className="relative">
          <label htmlFor="fechaInicioInput" className="sr-only">Fecha Inicio</label>
          <Calendar className="absolute left-3 top-3 w-4 h-4 text-olive-400 pointer-events-none" />
          <input
            id="fechaInicioInput"
            type="date"
            placeholder="Fecha de inicio"
            value={strFechaInicio}
            onChange={(e) => setStrFechaInicio(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          />
        </div>

        {/* 5. Fecha Fin */}
        <div className="relative">
          <label htmlFor="fechaFinInput" className="sr-only">Fecha Fin</label>
          <Calendar className="absolute left-3 top-3 w-4 h-4 text-olive-400 pointer-events-none" />
          <input
            id="fechaFinInput"
            type="date"
            placeholder="Fecha de término"
            value={strFechaFin}
            onChange={(e) => setStrFechaFin(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none"
          />
        </div>

      </div>
    </div>
  )
}

export default ClsHistorialFiltros
