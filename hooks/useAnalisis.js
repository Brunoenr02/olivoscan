// ============================================================
// NOMBRE OBJETO: hooks/useAnalisis.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen), RF-02, RF-03
// DESCRIPCION: Hook personalizado de React para encapsular las peticiones
//              al endpoint de análisis (/api/analisis) y la gestión
//              de retroalimentación (feedback) del diagnóstico.
// ============================================================

'use client'

import { useState } from 'react'
import { supabase } from '@/lib/supabase'

export function useAnalisis() {
  // Estado local para indicar si hay una peticion de analisis o actualizacion en curso
  const [cargando, setCargando] = useState(false)

  // Estado para capturar y propagar errores amigables en español
  const [errorAnalisis, setErrorAnalisis] = useState(null)

  // Funcion asincrona para enviar la imagen capturada al backend y recibir el diagnostico
  // Recibe un objeto File (de la galeria o la camara)
  // Devuelve el objeto del analisis guardado en base de datos
  async function crearAnalisis(archivoImagen) {
    setCargando(true)
    setErrorAnalisis(null)
    try {
      // 1. Obtener la sesion activa de Supabase para extraer el access_token
      const { data: { session }, error: sessionError } = await supabase.auth.getSession()
      
      if (sessionError || !session) {
        throw new Error('Debe iniciar sesión para realizar un diagnóstico.')
      }

      // 2. Preparar el formulario multipart
      const formData = new FormData()
      formData.append('imagen', archivoImagen)

      // 3. Realizar la peticion al API Route de analisis
      const response = await fetch('/api/analisis', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.access_token}`,
        },
        body: formData,
      })

      const resJson = await response.json()

      if (!response.ok || resJson.error) {
        throw new Error(resJson.error || 'Ocurrió un error inesperado al analizar la imagen.')
      }

      return resJson.datos
    } catch (error) {
      console.error('Error al realizar el análisis:', error)
      setErrorAnalisis(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  // Funcion asincrona para guardar la retroalimentacion (feedback) y notas del agricultor
  // Recibe el identificador unico del analisis (uuid), la plaga corregida (si aplica) y las notas textuales
  // Devuelve el objeto del analisis actualizado
  async function guardarFeedback(idAnalisis, plagaCorregida, notas) {
    setCargando(true)
    setErrorAnalisis(null)
    try {
      // Validar que se reciba el identificador del analisis
      if (!idAnalisis) {
        throw new Error('Identificador de análisis faltante.')
      }

      // Actualizar el registro directamente en la tabla publica de Supabase
      // Las politicas de seguridad RLS aseguraran que el usuario solo edite su propio registro
      const { data, error } = await supabase
        .from('analisis')
        .update({
          plaga_corregida: plagaCorregida || null,
          notas: notas || null,
        })
        .eq('id', idAnalisis)
        .select()
        .single()

      if (error) {
        console.error('Error de base de datos al guardar feedback:', error)
        throw new Error('No se pudo guardar la retroalimentación en el servidor.')
      }

      return data
    } catch (error) {
      console.error('Error al guardar feedback en useAnalisis:', error)
      setErrorAnalisis(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  return {
    cargando,
    errorAnalisis,
    crearAnalisis,
    guardarFeedback,
  }
}
