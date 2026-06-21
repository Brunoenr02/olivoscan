// ============================================================
// ARCHIVO: components/catalogo/CatalogoFichaPlaga.jsx
// DESCRIPCION: Tarjeta premium interactiva para cada plaga del catalogo.
//              Muestra descripcion, sintomas, condiciones y tratamientos
//              usando pestañas internas y un indicador visual de riesgo estacional.
// SPRINT: 3
// RF: RF-005
// ============================================================

import React, { useState } from 'react'
import { Info, AlertTriangle, Activity, FlaskConical, Leaf, Pencil, Trash2 } from 'lucide-react'

const MESES_ANIO = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

function ClsCatalogoFichaPlaga({ plaga, esAdmin = false, onEditar, onEliminar }) {
  // Pestañas validas: 'info' | 'sintomas' | 'tratamientos'
  const [pestañaActiva, setPestañaActiva] = useState('info')

  const {
    nombre,
    descripcion,
    sintomas,
    condiciones,
    tratamiento_quimico,
    tratamiento_organico,
    imagen_referencia_url,
    meses_riesgo = []
  } = plaga

  return (
    <div className="flex flex-col bg-white rounded-2xl border border-olive-100 overflow-hidden shadow-glass hover:shadow-md transition-all duration-300">
      {/* Cabecera / Imagen de Referencia */}
      <div className="relative h-48 bg-olive-50 overflow-hidden">
        {esAdmin && (
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              type="button"
              onClick={() => onEditar && onEditar(plaga)}
              className="p-2 bg-white/95 hover:bg-white text-olive-800 hover:text-olive-650 rounded-lg shadow-sm border border-olive-150 backdrop-blur-sm cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center justify-center"
              title="Editar ficha tecnica"
            >
              <Pencil className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onEliminar && onEliminar(plaga)}
              className="p-2 bg-red-500/90 hover:bg-red-650 text-white rounded-lg shadow-sm cursor-pointer transition-all hover:scale-105 active:scale-95 flex items-center justify-center border border-red-600"
              title="Eliminar ficha tecnica"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        )}
        {imagen_referencia_url ? (
          <img
            src={imagen_referencia_url}
            alt={nombre}
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="flex items-center justify-center w-full h-full text-olive-350">
            <Info className="w-12 h-12" />
          </div>
        )}
        {/* Titulo overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent flex flex-col justify-end p-5">
          <h4 className="text-lg font-bold text-white leading-tight">
            {nombre}
          </h4>
        </div>
      </div>

      {/* Control de Pestañas */}
      <div className="flex border-b border-olive-100 bg-olive-50/50">
        <button
          type="button"
          onClick={() => setPestañaActiva('info')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'info'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          General
        </button>
        <button
          type="button"
          onClick={() => setPestañaActiva('sintomas')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'sintomas'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          Sintomas y Entorno
        </button>
        <button
          type="button"
          onClick={() => setPestañaActiva('tratamientos')}
          className={`flex-1 py-3 text-xs font-semibold text-center border-b-2 transition-all cursor-pointer ${
            pestañaActiva === 'tratamientos'
              ? 'border-olive-500 text-olive-950 bg-white font-bold'
              : 'border-transparent text-olive-600 hover:text-olive-850 hover:bg-olive-50/20'
          }`}
        >
          Tratamiento
        </button>
      </div>

      {/* Contenido Dinamico */}
      <div className="p-5 flex-1 flex flex-col gap-4 min-h-[180px]">
        {pestañaActiva === 'info' && (
          <div className="space-y-4 flex-1 flex flex-col justify-between">
            <p className="text-xs text-olive-750 leading-relaxed">
              {descripcion}
            </p>

            {/* Calendario de Riesgo Estacional */}
            <div className="space-y-2 pt-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 block">
                Meses de mayor riesgo de infeccion
              </span>
              <div className="grid grid-cols-6 gap-1">
                {MESES_ANIO.map((mes) => {
                  const tieneRiesgo = meses_riesgo.includes(mes)
                  const abrev = mes.substring(0, 3)
                  return (
                    <div
                      key={mes}
                      title={`${mes}: ${tieneRiesgo ? 'Riesgo Alto' : 'Riesgo Bajo'}`}
                      className={`text-[9px] font-bold text-center py-1.5 rounded transition-colors ${
                        tieneRiesgo
                          ? 'bg-red-50 text-red-700 border border-red-100'
                          : 'bg-olive-50/50 text-olive-400 border border-olive-100/30'
                      }`}
                    >
                      {abrev}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {pestañaActiva === 'sintomas' && (
          <div className="space-y-4 flex-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 flex items-center gap-1">
                <AlertTriangle className="w-3.5 h-3.5 text-olive-600" />
                Sintomas caracteristicos
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-olive-50/40 p-3 rounded-lg border border-olive-100/50">
                {sintomas}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-olive-400 flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-olive-600" />
                Condiciones de desarrollo
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-olive-50/40 p-3 rounded-lg border border-olive-100/50">
                {condiciones}
              </p>
            </div>
          </div>
        )}

        {pestañaActiva === 'tratamientos' && (
          <div className="space-y-4 flex-1">
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-green-700 flex items-center gap-1 font-semibold">
                <Leaf className="w-3.5 h-3.5" />
                Medidas Organicas / Preventivas
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-green-50/10 p-3 rounded-lg border border-green-100/30">
                {tratamiento_organico}
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1 font-semibold">
                <FlaskConical className="w-3.5 h-3.5" />
                Medidas Quimicas
              </span>
              <p className="text-xs text-olive-850 leading-relaxed bg-blue-50/10 p-3 rounded-lg border border-blue-100/35">
                {tratamiento_quimico}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ClsCatalogoFichaPlaga
