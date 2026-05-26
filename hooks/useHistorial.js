// ============================================================
// ARCHIVO: hooks/useHistorial.js
// MODULO: Historial
// DESCRIPCION: Hook personalizado para encapsular las llamadas al
//              endpoint de historial, listar analisis del usuario
//              y gestionar eliminaciones.
// SPRINT: 4
// RF: RF-005
// ============================================================

'use client'

import { useState, useCallback } from 'react'
import { supabase } from '@/lib/supabase'

export function useHistorial() {
  // Estado para indicar si hay operaciones de carga en curso
  const [cargando, setCargando] = useState(false)

  // Estado para almacenar y propagar errores amigables en español
  const [errorHistorial, setErrorHistorial] = useState(null)

  // Estado que contiene la lista de analisis recuperados del servidor
  const [objAnalisisLista, setObjAnalisisLista] = useState([])

  // Funcion asincrona para obtener la lista completa de analisis del usuario activo
  const cargarHistorial = useCallback(async () => {
    setCargando(true)
    setErrorHistorial(null)
    try {
      // 1. Extraer la sesion activa de Supabase para adjuntar el access_token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError || !session) {
        throw new Error('Debe iniciar sesión para ver el historial de análisis.')
      }

      // 2. Realizar peticion GET al API Route de historial
      const response = await fetch('/api/historial', {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      const resJson = await response.json()

      if (!response.ok || resJson.error) {
        throw new Error(resJson.error || 'Ocurrió un error inesperado al cargar el historial.')
      }

      // 3. Almacenar los datos del historial
      setObjAnalisisLista(resJson.datos || [])
      return resJson.datos
    } catch (error) {
      console.error('Error en cargarHistorial hook:', error)
      setErrorHistorial(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }, [])

  // Funcion asincrona para eliminar un diagnostico del historial por su identificador unico
  // Recibe el UUID del analisis a eliminar
  async function eliminarAnalisis(idAnalisis) {
    if (!idAnalisis) return

    setCargando(true)
    setErrorHistorial(null)
    try {
      // 1. Extraer la sesion activa de Supabase para adjuntar el access_token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError || !session) {
        throw new Error('Debe iniciar sesión para realizar esta operación.')
      }

      // 2. Realizar peticion DELETE al API Route de historial para eliminar en DB de forma segura
      const response = await fetch(`/api/historial?id=${idAnalisis}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
      })

      const resJson = await response.json()

      if (!response.ok || resJson.error) {
        throw new Error(resJson.error || 'Ocurrió un error inesperado al eliminar el análisis.')
      }

      // 3. Actualizar la lista en el estado local de forma optimista
      setObjAnalisisLista((prevLista) => prevLista.filter((item) => item.id !== idAnalisis))

    } catch (error) {
      console.error('Error en eliminarAnalisis hook:', error)
      setErrorHistorial(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  return {
    cargando,
    errorHistorial,
    objAnalisisLista,
    cargarHistorial,
    eliminarAnalisis,
  }
}
