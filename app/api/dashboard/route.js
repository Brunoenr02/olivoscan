// ============================================================
// NOMBRE OBJETO: app/api/dashboard/route.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-08 (Dashboard de métricas y estadísticas)
// CASO DE USO: UC-19 (Visualizar métricas en dashboard)
// DESCRIPCION: Endpoint GET para obtener las estadísticas y resúmenes de
//              análisis del usuario autenticado para el dashboard.
// ============================================================

import { createClient } from '@supabase/supabase-js'

const CODIGOS_HTTP = {
  OK: 200,
  UNAUTHORIZED: 401,
  INTERNAL_ERROR: 500,
}

function respuestaError(mensaje, status = CODIGOS_HTTP.BAD_REQUEST) {
  return Response.json({ datos: null, error: mensaje }, { status })
}

function respuestaExitosa(datos, status = CODIGOS_HTTP.OK) {
  return Response.json({ datos, error: null }, { status })
}

/**
 * Controlador GET para consolidar métricas clave y evolución mensual de diagnósticos del usuario activo.
 *
 * @param {Request} request - Petición HTTP con cabecera de autorización Bearer.
 * @returns {Promise<Response>} Respuesta JSON con las estadísticas consolidadas.
 */
export async function GET(request) {
  try {
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return respuestaError('No autorizado. Se requiere token Bearer.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const token = authHeader.split(' ')[1]
    const urlSupabase = process.env.NEXT_PUBLIC_SUPABASE_URL
    const claveAnonimaSupabase = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

    const userSupabase = createClient(urlSupabase, claveAnonimaSupabase, {
      global: {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      },
    })

    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return respuestaError('Token invalido o sesion expirada.', CODIGOS_HTTP.UNAUTHORIZED)
    }

    const { data: listaAnalisis, error: dbError } = await userSupabase
      .from('analisis')
      .select('*')
      .eq('usuario_id', user.id)
      .order('creado_en', { ascending: false })

    if (dbError) {
      return respuestaError('Error al recuperar datos del dashboard.', CODIGOS_HTTP.INTERNAL_ERROR)
    }

    const totalAnalisis = (listaAnalisis || []).length
    let alertasActivas = 0
    let cultivosInfectados = 0
    const ultimoAnalisis = totalAnalisis > 0 ? listaAnalisis[0] : null

    const conteoPlagas = {}
    const conteoMensual = {}
    
    const nombresMeses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const ultimosMesesKeys = []
    
    for (let i = 5; i >= 0; i--) {
      const fechaBase = new Date()
      fechaBase.setMonth(fechaBase.getMonth() - i)
      const mesNum = fechaBase.getMonth()
      const anioNum = fechaBase.getFullYear()
      const claveMes = `${nombresMeses[mesNum]} ${anioNum}`
      
      ultimosMesesKeys.push(claveMes)
      conteoMensual[claveMes] = { mes: claveMes, sanas: 0, plagas: 0 }
    }

    (listaAnalisis || []).forEach((analisis) => {
      const esSana = analisis.plaga_detectada === 'Hoja Sana' || analisis.plaga_corregida === 'Hoja Sana'
      const plagaNombre = analisis.plaga_corregida || analisis.plaga_detectada

      if (analisis.severidad === 'grave') {
        alertasActivas++
      }

      const diasDiferencia = (new Date() - new Date(analisis.creado_en)) / (1000 * 60 * 60 * 24)
      if (!esSana && (analisis.severidad === 'grave' || analisis.severidad === 'moderado') && diasDiferencia <= 30) {
        cultivosInfectados++
      }

      if (!esSana) {
        conteoPlagas[plagaNombre] = (conteoPlagas[plagaNombre] || 0) + 1
      }

      const fechaAnalisis = new Date(analisis.creado_en)
      const claveMesAnalisis = `${nombresMeses[fechaAnalisis.getMonth()]} ${fechaAnalisis.getFullYear()}`
      
      if (conteoMensual[claveMesAnalisis]) {
        if (esSana) {
          conteoMensual[claveMesAnalisis].sanas++
        } else {
          conteoMensual[claveMesAnalisis].plagas++
        }
      }
    })

    const datosGrafico = ultimosMesesKeys.map(key => conteoMensual[key])

    const plagasMasFrecuentes = Object.entries(conteoPlagas)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5)

    return respuestaExitosa({
      totalAnalisis,
      alertasActivas,
      cultivosInfectados,
      ultimoAnalisis,
      datosGrafico,
      plagasMasFrecuentes,
    }, CODIGOS_HTTP.OK)

  } catch {
    return respuestaError('Ocurrio un error inesperado al procesar las estadisticas del dashboard.', CODIGOS_HTTP.INTERNAL_ERROR)
  }
}
