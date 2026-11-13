// ============================================================
// NOMBRE OBJETO: hooks/useAuth.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-09, RF-10
// CASO DE USO: UC-01 (Registrar Cuenta), UC-02 (Iniciar Sesión), UC-03 (Actualizar Perfil), UC-04 (Restablecer Contraseña)
// DESCRIPCION: Hook personalizado y proveedor de contexto para gestionar
//              la sesión del usuario, el perfil y las operaciones de
//              autenticación con Supabase Auth.
// ============================================================

'use client'

import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

/**
 * Contexto global de autenticación para la plataforma OlivoScan.
 */
const AuthContext = createContext({})

/**
 * Proveedor de contexto para autenticación y gestión de perfil del agricultor.
 *
 * @param {Object} props
 * @param {React.ReactNode} props.children - Componentes descendientes.
 */
export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null)
  const [perfil, setPerfil] = useState(null)
  const [cargando, setCargando] = useState(true)
  const [errorAuth, setErrorAuth] = useState(null)

  useEffect(() => {
    async function inicializarSesion() {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUsuario(session.user)
          obtenerPerfil(session.user.id)
        } else {
          setUsuario(null)
          setPerfil(null)
        }
      } catch {
        // En caso de fallo de red al inicializar, se mantiene el estado nulo
      } finally {
        setCargando(false)
      }
    }

    inicializarSesion()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (evento, session) => {
        if (session?.user) {
          setUsuario(prevUser => {
            if (prevUser?.id === session.user.id) {
              return prevUser
            }
            return session.user
          })
          obtenerPerfil(session.user.id)
        } else {
          setUsuario(null)
          setPerfil(null)
        }
        setCargando(false)
      }
    )

    return () => {
      subscription.unsubscribe()
    }
  }, [])

  /**
   * Consulta el registro de perfil público del usuario desde la tabla 'usuarios'.
   * @param {string} userId - Identificador UUID del usuario en Supabase.
   */
  async function obtenerPerfil(userId) {
    if (!userId) return
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .select('*')
        .eq('id', userId)
        .single()

      if (!error && data) {
        setPerfil(prevPerfil => {
          if (
            prevPerfil?.id === data.id &&
            prevPerfil?.nombre === data.nombre &&
            prevPerfil?.foto_url === data.foto_url &&
            prevPerfil?.zona_geografica === data.zona_geografica &&
            prevPerfil?.rol === data.rol
          ) {
            return prevPerfil
          }
          return data
        })
      } else {
        setPerfil(null)
      }
    } catch {
      // Manejo silencioso en capa cliente
    }
  }

  /**
   * Inicia sesión con correo electrónico y contraseña en Supabase Auth.
   * @param {string} email - Correo electrónico del usuario.
   * @param {string} contrasena - Contraseña de acceso.
   * @returns {Promise<Object>} Datos de la sesión autenticada.
   */
  async function iniciarSesion(email, contrasena) {
    setCargando(true)
    setErrorAuth(null)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: contrasena,
      })

      if (error) {
        const errorMsgLower = (error.message || '').toLowerCase()

        if (errorMsgLower.includes('email not confirmed') || errorMsgLower.includes('email_not_confirmed')) {
          throw new Error('Debes confirmar tu correo electronico antes de iniciar sesion. Por favor, revisa tu bandeja de entrada o tu carpeta de correo no deseado (spam).')
        }

        if (error.status === 400 || errorMsgLower.includes('invalid login credentials')) {
          throw new Error('Credenciales incorrectas. Verifique su correo o contrasena.')
        } else if (errorMsgLower.includes('failed to fetch') || errorMsgLower.includes('network')) {
          throw new Error('No se pudo conectar con el servidor de autenticacion. Verifique su conexion a internet o la configuracion de Supabase.')
        } else {
          throw new Error(error.message || 'No se pudo iniciar sesion. Intente nuevamente mas tarde.')
        }
      }
      return data
    } catch (error) {
      setErrorAuth(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  /**
   * Registra un nuevo usuario agricultor en Supabase Auth con metadatos asociados.
   * @param {string} email - Correo electrónico.
   * @param {string} contrasena - Contraseña segura.
   * @param {string} nombre - Nombre completo del agricultor.
   * @param {string} zonaGeografica - Localidad o valle agrícola de producción.
   * @returns {Promise<Object>} Respuesta del registro en Supabase.
   */
  async function registrarse(email, contrasena, nombre, zonaGeografica) {
    setCargando(true)
    setErrorAuth(null)
    try {
      const urlRedireccion = typeof window !== 'undefined'
        ? `${window.location.origin}/login`
        : undefined

      const { data, error } = await supabase.auth.signUp({
        email,
        password: contrasena,
        options: {
          emailRedirectTo: urlRedireccion,
          data: {
            nombre,
            zona_geografica: zonaGeografica,
          },
        },
      })

      if (error) {
        const errorMsgLower = (error.message || '').toLowerCase()
        if (errorMsgLower.includes('already registered')) {
          throw new Error('El correo electronico ya esta registrado.')
        } else if (errorMsgLower.includes('password should be') || errorMsgLower.includes('weak password')) {
          throw new Error('La contrasena no cumple con los requisitos minimos de seguridad (debe tener al menos 6 caracteres).')
        } else if (errorMsgLower.includes('rate limit') || errorMsgLower.includes('over_email_send_rate_limit')) {
          throw new Error('Se ha superado el limite de envio de correos. Por favor espere unos minutos antes de intentar de nuevo.')
        } else if (errorMsgLower.includes('failed to fetch') || errorMsgLower.includes('network')) {
          throw new Error('No se pudo conectar con el servidor de Supabase. Verifique las variables de entorno NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en su archivo .env.local.')
        } else {
          throw new Error(error.message || 'No se pudo completar el registro. Intente de nuevo.')
        }
      }

      if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        throw new Error('El correo electronico ya se encuentra registrado. Si no recuerda su contrasena, use la opcion de recuperarla.')
      }

      return data
    } catch (error) {
      setErrorAuth(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  /**
   * Cierra la sesión activa del usuario y limpia el estado local de memoria.
   */
  async function cerrarSesion() {
    setCargando(true)
    setErrorAuth(null)
    try {
      supabase.auth.signOut().catch(() => {})
    } catch {
      // Salida limpia sin bloquear el flujo
    } finally {
      setUsuario(null)
      setPerfil(null)
      setCargando(false)
    }
  }

  /**
   * Actualiza los datos de perfil del agricultor en la base de datos pública.
   * @param {string} nombre - Nombre completo actualizado.
   * @param {string} zonaGeografica - Zona agrícola actualizada.
   * @returns {Promise<Object>} Registro del perfil actualizado.
   */
  async function actualizarPerfil(nombre, zonaGeografica) {
    if (!usuario) throw new Error('No hay una sesion activa de usuario.')
    
    setCargando(true)
    setErrorAuth(null)
    try {
      const { data, error } = await supabase
        .from('usuarios')
        .update({
          nombre,
          zona_geografica: zonaGeografica,
        })
        .eq('id', usuario.id)
        .select()
        .single()

      if (error) throw new Error('No se pudo guardar la informacion del perfil.')
      
      setPerfil(data)
      return data
    } catch (error) {
      setErrorAuth(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  /**
   * Actualiza la contraseña de la cuenta activa.
   * @param {string} nuevaContrasena - Nueva contraseña que cumple las políticas.
   */
  async function cambiarContrasena(nuevaContrasena) {
    setCargando(true)
    setErrorAuth(null)
    try {
      const { error } = await supabase.auth.updateUser({
        password: nuevaContrasena,
      })

      if (error) throw new Error('No se pudo actualizar la contrasena. Intente nuevamente.')
    } catch (error) {
      setErrorAuth(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  /**
   * Envía un correo electrónico de recuperación de contraseña.
   * @param {string} email - Correo del usuario registrado.
   */
  async function recuperarContrasena(email) {
    setCargando(true)
    setErrorAuth(null)
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/login?recovery=true`,
      })

      if (error) throw new Error('No se pudo enviar el correo de restablecimiento.')
    } catch (error) {
      setErrorAuth(error.message)
      throw error
    } finally {
      setCargando(false)
    }
  }

  return (
    <AuthContext.Provider
      value={{
        usuario,
        perfil,
        objUsuario: usuario, // Retrocompatibilidad para componentes no migrados
        objPerfil: perfil,   // Retrocompatibilidad para componentes no migrados
        cargando,
        errorAuth,
        iniciarSesion,
        registrarse,
        cerrarSesion,
        actualizarPerfil,
        cambiarContrasena,
        recuperarContrasena,
        obtenerPerfil: () => obtenerPerfil(usuario?.id),
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

/**
 * Hook de consumo para el contexto de autenticación de OlivoScan.
 * @returns {Object} Contexto con sesión activa, perfil y métodos de autenticación.
 */
export function useAuth() {
  return useContext(AuthContext)
}
