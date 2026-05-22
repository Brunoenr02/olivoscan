// ============================================================
// ARCHIVO: components/perfil/PerfilFormulario.jsx
// MODULO: Perfil
// DESCRIPCION: Componente para modificar los datos personales
//              del agricultor (nombre y zona geografica).
// SPRINT: 1
// RF: RF-010
// ============================================================

'use client'

import { useState, useEffect } from 'react'
import { User, MapPin, CheckCircle, AlertCircle } from 'lucide-react'

function clsPerfilFormulario({ objPerfil, actualizarPerfil }) {
  // Estados locales para los campos del formulario
  const [nombre, setNombre] = useState('')
  const [zonaGeografica, setZonaGeografica] = useState('')

  // Estados locales para mensajes y carga
  const [mensajeError, setMensajeError] = useState(null)
  const [mensajeExito, setMensajeExito] = useState(null)
  const [estaCargando, setEstaCargando] = useState(false)

  // Cargar datos actuales del perfil cuando esten disponibles
  useEffect(() => {
    if (objPerfil) {
      setNombre(objPerfil.nombre || '')
      setZonaGeografica(objPerfil.zona_geografica || '')
    }
  }, [objPerfil])

  // Manejar el envio del formulario de actualizacion
  async function manejarGuardarPerfil(evento) {
    evento.preventDefault()
    setMensajeError(null)
    setMensajeExito(null)

    if (!nombre) {
      setMensajeError('El nombre no puede estar vacio.')
      return
    }

    setEstaCargando(true)
    try {
      await actualizarPerfil(nombre, zonaGeografica)
      setMensajeExito('Perfil actualizado correctamente.')
    } catch (error) {
      setMensajeError(error.message || 'No se pudo guardar la informacion del perfil.')
    } finally {
      setEstaCargando(false)
    }
  }

  return (
    <div className="bg-white p-6 rounded-xl shadow-glass border border-olive-100">
      <h3 className="text-lg font-bold text-olive-950 mb-1">
        Datos del Agricultor
      </h3>
      <p className="text-sm text-olive-700 mb-6">
        Actualice su nombre y la ubicacion de sus cultivos para alertas estacionales
      </p>

      {/* Alertas */}
      {mensajeError && (
        <div className="flex items-start gap-2.5 p-4 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-800 text-sm">
          <AlertCircle className="w-5 h-5 text-red-500 shrink-0" />
          <p>{mensajeError}</p>
        </div>
      )}

      {mensajeExito && (
        <div className="flex items-start gap-2.5 p-4 mb-4 rounded-lg bg-green-50 border border-green-200 text-green-800 text-sm">
          <CheckCircle className="w-5 h-5 text-green-500 shrink-0" />
          <p>{mensajeExito}</p>
        </div>
      )}

      <form onSubmit={manejarGuardarPerfil} className="space-y-4">
        <div>
          <label htmlFor="perfil-nombre" className="block text-sm font-medium text-olive-800 mb-1">
            Nombre Completo
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-olive-400">
              <User className="w-5 h-5" />
            </span>
            <input
              id="perfil-nombre"
              type="text"
              required
              disabled={estaCargando}
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-olive-50/50 border border-olive-200 rounded-lg text-sm text-olive-950 placeholder-olive-400 focus:outline-none focus:ring-2 focus:ring-olive-500 focus:border-olive-500 disabled:opacity-60 transition-all"
              placeholder="Nombre del agricultor"
            />
          </div>
        </div>

        <div>
          <label htmlFor="perfil-zona" className="block text-sm font-medium text-olive-800 mb-1">
            Zona Geográfica
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-olive-400">
              <MapPin className="w-5 h-5" />
            </span>
            <input
              id="perfil-zona"
              type="text"
              disabled={estaCargando}
              value={zonaGeografica}
              onChange={(e) => setZonaGeografica(e.target.value)}
              className="block w-full pl-10 pr-3 py-2.5 bg-olive-50/50 border border-olive-200 rounded-lg text-sm text-olive-950 placeholder-olive-400 focus:outline-none focus:ring-2 focus:ring-olive-500 focus:border-olive-500 disabled:opacity-60 transition-all"
              placeholder="Ej. Jaén, Andalucía"
            />
          </div>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={estaCargando}
            className="w-full sm:w-auto px-5 py-2.5 bg-olive-500 hover:bg-olive-600 text-white text-sm font-semibold rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-olive-500 disabled:opacity-60 transition-all"
          >
            {estaCargando ? 'Guardando...' : 'Guardar Cambios'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default clsPerfilFormulario
