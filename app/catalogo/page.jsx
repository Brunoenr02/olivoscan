// ============================================================
// ARCHIVO: app/catalogo/page.jsx
// MODULO: Catalogo
// DESCRIPCION: Pagina de catalogo interactiva de plagas y alertas estacionales.
//              Integra busquedas, filtros por tipo (insectos, hongos, sano) y
//              compara el perfil del usuario con la base de datos de Supabase.
// SPRINT: 3
// RF: RF-005, RF-006
// ============================================================

'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/hooks/useAuth'
import { supabase } from '@/lib/supabase'
import { Sprout, BookOpen, Search, Filter, AlertCircle } from 'lucide-react'
import ClsCatalogoFichaPlaga from '@/components/catalogo/CatalogoFichaPlaga'
import ClsCatalogoAlertaEstacional from '@/components/catalogo/CatalogoAlertaEstacional'

function ClsCatalogoPage() {
  const { objUsuario, objPerfil, cargando } = useAuth()
  const router = useRouter()

  // Estados para datos del catalogo
  const [plagas, setPlagas] = useState([])
  const [cargandoPlagas, setCargandoPlagas] = useState(true)
  const [errorPlagas, setErrorPlagas] = useState(null)

  // Estados de busqueda y filtrado
  const [busqueda, setBusqueda] = useState('')
  const [filtroCategoria, setFiltroCategoria] = useState('todos') // 'todos' | 'insectos' | 'hongos' | 'sano'

  // Proteger la ruta redirigiendo a login si no hay sesion
  useEffect(() => {
    if (!cargando && !objUsuario) {
      router.push('/login')
    }
  }, [objUsuario, cargando, router])

  // Obtener plagas desde la API (incluye seeding si la tabla esta vacia)
  async function cargarCatalogo() {
    try {
      setCargandoPlagas(true)
      setErrorPlagas(null)

      const { data: { session } } = await supabase.auth.getSession()
      if (!session) return

      const res = await fetch('/api/catalogo', {
        headers: {
          'Authorization': `Bearer ${session.access_token}`
        }
      })

      const data = await res.json()
      if (res.ok && data.datos) {
        setPlagas(data.datos)
      } else {
        setErrorPlagas(data.error || 'No se pudo cargar el catalogo de plagas.')
      }
    } catch (error) {
      console.error('Error de red al cargar el catalogo:', error)
      setErrorPlagas('Error de red al conectar con el servidor.')
    } finally {
      setCargandoPlagas(false)
    }
  }

  useEffect(() => {
    if (objUsuario) {
      cargarCatalogo()
    }
  }, [objUsuario])

  // Filtrado de plagas en memoria
  const plagasFiltradas = plagas.filter((p) => {
    const coincideBusqueda = 
      p.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      p.descripcion.toLowerCase().includes(busqueda.toLowerCase())

    if (!coincideBusqueda) return false

    // Clasificar logicamente por categorias
    const nombreNormalizado = p.nombre.toLowerCase()
    if (filtroCategoria === 'insectos') {
      return (
        nombreNormalizado.includes('mosca') ||
        nombreNormalizado.includes('prays') ||
        nombreNormalizado.includes('polilla') ||
        nombreNormalizado.includes('cochinilla')
      )
    }
    if (filtroCategoria === 'hongos') {
      return nombreNormalizado.includes('repilo') || nombreNormalizado.includes('hongo')
    }
    if (filtroCategoria === 'sano') {
      return nombreNormalizado.includes('sana') || nombreNormalizado.includes('sano')
    }

    return true
  })

  if (cargando || !objUsuario) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[calc(100vh-8rem)]">
        <Sprout className="w-12 h-12 text-olive-500 animate-bounce" />
        <p className="mt-4 text-sm font-medium text-olive-750">
          Cargando sesion...
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      {/* Encabezado */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold text-olive-950 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-olive-650" />
            Catalogo Tecnico de Plagas
          </h2>
          <p className="text-xs text-olive-600">
            Fichas tecnicas de prevencion, sintomas y tratamientos para tu olivar.
          </p>
        </div>
      </div>

      {/* Alertas Estacionales Inteligentes */}
      {!cargandoPlagas && !errorPlagas && plagas.length > 0 && (
        <ClsCatalogoAlertaEstacional 
          plagas={plagas} 
          zonaUsuario={objPerfil?.zona_geografica} 
        />
      )}

      {/* Buscador y Filtros */}
      <div className="flex flex-col md:flex-row gap-4 bg-white p-4 rounded-xl border border-olive-100 shadow-sm justify-between">
        {/* Input de Busqueda */}
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-3 w-4 h-4 text-olive-400" />
          <input
            type="text"
            placeholder="Buscar plaga, sintomas o tratamientos..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="w-full pl-9 pr-4 py-2.5 text-sm bg-olive-50/20 text-olive-900 border border-olive-200 rounded-lg focus:border-olive-500 focus:ring-1 focus:ring-olive-500 focus:outline-none placeholder-olive-400"
          />
        </div>

        {/* Botones de Categoria */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-olive-400 mr-1 flex items-center gap-1">
            <Filter className="w-3.5 h-3.5" />
            Filtrar:
          </span>
          {[
            { id: 'todos', etiqueta: 'Todos' },
            { id: 'insectos', etiqueta: 'Insectos' },
            { id: 'hongos', etiqueta: 'Hongos' },
            { id: 'sano', etiqueta: 'Hojas Sanas' }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setFiltroCategoria(cat.id)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer border ${
                filtroCategoria === cat.id
                  ? 'bg-olive-500 text-white border-olive-600 shadow-sm'
                  : 'bg-white text-olive-750 border-olive-200 hover:bg-olive-50/50'
              }`}
            >
              {cat.etiqueta}
            </button>
          ))}
        </div>
      </div>

      {/* Visualizacion de Datos del Catalogo */}
      {cargandoPlagas ? (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="w-8 h-8 border-4 border-olive-500 border-t-transparent rounded-full animate-spin" />
          <p className="mt-4 text-xs font-semibold text-olive-600">
            Cargando fichas tecnicas...
          </p>
        </div>
      ) : errorPlagas ? (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-150 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 text-red-650 flex-shrink-0" />
          <span>{errorPlagas}</span>
        </div>
      ) : plagasFiltradas.length === 0 ? (
        <div className="text-center py-16 bg-white border border-olive-100 rounded-2xl">
          <p className="text-sm font-semibold text-olive-500">
            No se encontraron fichas tecnicas que coincidan con los filtros aplicados.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plagasFiltradas.map((plaga) => (
            <ClsCatalogoFichaPlaga key={plaga.id} plaga={plaga} />
          ))}
        </div>
      )}
    </div>
  )
}

export default ClsCatalogoPage
