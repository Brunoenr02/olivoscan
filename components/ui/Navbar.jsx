// ============================================================
// ARCHIVO: components/ui/Navbar.jsx
// MODULO: UI
// DESCRIPCION: Barra de navegacion principal de la plataforma.
//              Muestra accesos rapidos y la sesion del usuario.
// SPRINT: 1
// RF: RF-009, RF-010
// ============================================================

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { Sprout, User, LogOut, History, LayoutDashboard, BookOpen, Menu, X } from 'lucide-react'

function clsNavbar() {
  const { objUsuario, objPerfil, cerrarSesion } = useAuth()
  const pathname = usePathname()
  const router = useRouter()
  
  // Estado para el menu desplegable en dispositivos moviles
  const [menuMovilAbierto, setMenuMovilAbierto] = useState(false)

  // Ocultar la barra de navegacion en la pantalla de login para tener un diseno mas inmersivo
  if (pathname === '/login') {
    return null
  }

  // Funcion para gestionar el cierre de sesion y redireccion
  async function manejarCierreSesion() {
    try {
      await cerrarSesion()
      setMenuMovilAbierto(false)
      router.push('/')
    } catch (error) {
      console.error('Error al cerrar sesion desde la barra de navegacion:', error)
    }
  }

  // Enlaces de navegacion principales del sistema
  const enlacesNavegacion = [
    { nombre: 'Dashboard', ruta: '/dashboard', icono: LayoutDashboard },
    { nombre: 'Análisis', ruta: '/analisis', icono: Sprout },
    { nombre: 'Historial', ruta: '/historial', icono: History },
    { nombre: 'Catálogo', ruta: '/catalogo', icono: BookOpen },
  ]

  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 backdrop-blur-md border-b border-olive-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          {/* Lado izquierdo: Logotipo y enlaces para pantallas grandes */}
          <div className="flex items-center">
            <Link href="/" className="flex items-center gap-2 text-olive-600 font-bold text-xl hover:opacity-90">
              <Sprout className="w-6 h-6 text-olive-500" />
              <span>OlivoScan</span>
            </Link>

            {/* Enlaces de navegacion (solo si el usuario esta autenticado) */}
            {objUsuario && (
              <div className="hidden md:ml-8 md:flex md:space-x-4">
                {enlacesNavegacion.map((enlace) => {
                  const Icono = enlace.icono
                  const activo = pathname === enlace.ruta
                  return (
                    <Link
                      key={enlace.ruta}
                      href={enlace.ruta}
                      className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all ${
                        activo
                          ? 'bg-olive-500 text-white shadow-sm'
                          : 'text-olive-700 hover:bg-olive-100 hover:text-olive-900'
                      }`}
                    >
                      <Icono className="w-4 h-4" />
                      <span>{enlace.nombre}</span>
                    </Link>
                  )
                })}
              </div>
            )}
          </div>

          {/* Lado derecho: Acciones de usuario / Login */}
          <div className="hidden md:flex md:items-center md:gap-4">
            {objUsuario ? (
              <div className="flex items-center gap-3">
                <Link
                  href="/perfil"
                  className={`flex items-center gap-2 px-3 py-2 text-sm font-medium rounded-md transition-all ${
                    pathname === '/perfil'
                      ? 'bg-olive-100 text-olive-900'
                      : 'text-olive-700 hover:bg-olive-50 hover:text-olive-900'
                  }`}
                >
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-olive-200 text-olive-700 font-semibold border border-olive-300">
                    {objPerfil?.nombre ? objPerfil.nombre.charAt(0).toUpperCase() : objUsuario.email.charAt(0).toUpperCase()}
                  </div>
                  <span className="max-w-[120px] truncate text-olive-800">
                    {objPerfil?.nombre || 'Usuario'}
                  </span>
                </Link>
                <button
                  onClick={manejarCierreSesion}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-earth-600 hover:bg-earth-50 rounded-md border border-earth-100 transition-all hover:text-earth-700"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Salir</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="px-4 py-2 text-sm font-medium text-olive-700 hover:text-olive-900 transition-all"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/login?tab=registro"
                  className="px-4 py-2 text-sm font-medium bg-olive-500 hover:bg-olive-600 text-white rounded-md shadow-sm transition-all"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>

          {/* Boton de menu para dispositivos moviles */}
          <div className="flex items-center md:hidden">
            <button
              onClick={() => setMenuMovilAbierto(!menuMovilAbierto)}
              className="inline-flex items-center justify-center p-2 rounded-md text-olive-600 hover:bg-olive-100 hover:text-olive-800 focus:outline-none"
            >
              {menuMovilAbierto ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Menu desplegable movil */}
      {menuMovilAbierto && (
        <div className="md:hidden bg-white border-b border-olive-100 shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1">
            {objUsuario ? (
              <>
                {enlacesNavegacion.map((enlace) => {
                  const Icono = enlace.icono
                  const activo = pathname === enlace.ruta
                  return (
                    <Link
                      key={enlace.ruta}
                      href={enlace.ruta}
                      onClick={() => setMenuMovilAbierto(false)}
                      className={`flex items-center gap-3 px-3 py-2.5 text-base font-medium rounded-md transition-all ${
                        activo
                          ? 'bg-olive-500 text-white'
                          : 'text-olive-700 hover:bg-olive-100 hover:text-olive-900'
                      }`}
                    >
                      <Icono className="w-5 h-5" />
                      <span>{enlace.nombre}</span>
                    </Link>
                  )
                })}
                <hr className="my-2 border-olive-100" />
                <Link
                  href="/perfil"
                  onClick={() => setMenuMovilAbierto(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 text-base font-medium rounded-md transition-all ${
                    pathname === '/perfil'
                      ? 'bg-olive-100 text-olive-900'
                      : 'text-olive-700 hover:bg-olive-50 hover:text-olive-900'
                  }`}
                >
                  <User className="w-5 h-5 text-olive-500" />
                  <span>Mi Perfil ({objPerfil?.nombre || 'Usuario'})</span>
                </Link>
                <button
                  onClick={manejarCierreSesion}
                  className="flex items-center gap-3 w-full px-3 py-2.5 text-base font-medium text-earth-600 hover:bg-earth-50 rounded-md transition-all hover:text-earth-700 text-left"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Cerrar Sesión</span>
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2 p-2">
                <Link
                  href="/login"
                  onClick={() => setMenuMovilAbierto(false)}
                  className="w-full text-center py-2.5 rounded-md text-olive-700 hover:bg-olive-50 font-medium transition-all"
                >
                  Iniciar Sesión
                </Link>
                <Link
                  href="/login?tab=registro"
                  onClick={() => setMenuMovilAbierto(false)}
                  className="w-full text-center py-2.5 rounded-md bg-olive-500 text-white font-medium hover:bg-olive-600 shadow-sm transition-all"
                >
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}

export default clsNavbar
