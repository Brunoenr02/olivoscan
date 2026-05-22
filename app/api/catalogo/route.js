// ============================================================
// ARCHIVO: app/api/catalogo/route.js
// DESCRIPCION: Endpoint GET que retorna la lista de plagas del catalogo.
//              Si la tabla esta vacia, realiza la siembra (seeding) automatica
//              de las 5 fichas tecnicas por defecto sin requerir claves de admin.
// SPRINT: 3
// RF: RF-005, RF-006
// ============================================================

import { createClient } from '@supabase/supabase-js'

const PLAGAS_PREDEFINIDAS = [
  {
    nombre: 'Mosca del olivo',
    descripcion: 'Bactrocera oleae. Es la plaga mas importante del olivar. La larva se alimenta de la pulpa de la aceituna, reduciendo el rendimiento y la calidad del aceite.',
    sintomas: 'Picaduras de puesta en la superficie del fruto, galerias internas en la pulpa excavadas por las larvas, caida prematura de aceitunas.',
    condiciones: 'Temperaturas moderadas (20-25C) y humedad relativa alta. Se detiene su actividad con temperaturas mayores a 35C.',
    tratamiento_quimico: 'Aplicaciones de cebo con Deltametrina o Lambda-cihalotrina al 1-2% mezclados con proteinas hidrolizadas, o tratamientos sistemicos con Fosmet en pulverizacion total.',
    tratamiento_organico: 'Trampeo masivo con fosfato diamonico al 4%, aplicacion de caolin como barrera fisica y uso de Spinosad ecologico.',
    imagen_referencia_url: '/images/mosca_olivo.png',
    meses_riesgo: ['Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre']
  },
  {
    nombre: 'Prays del olivo (Polilla)',
    descripcion: 'Prays oleae. Polilla que ataca al olivo en tres generaciones distintas: filofaga (hojas), antofaga (flores) y carpofaga (frutos).',
    sintomas: 'Galerias sinuosas en las hojas, caida de capullos florales secos, caida prematura de frutos en verano (caida de San Juan).',
    condiciones: 'Primaveras suaves para la generacion de la flor, y principios de verano para el ataque al fruto.',
    tratamiento_quimico: 'Tratamientos preventivos en generacion antofaga con Deltametrina antes de floracion, o insecticidas penetrantes como Fosmet al inicio de la tercera generacion.',
    tratamiento_organico: 'Tratamientos foliares con Bacillus thuringiensis subespecie kurstaki durante el inicio de la floracion, y fomento de crisopas depredadoras.',
    imagen_referencia_url: '/images/prays_olivo.png',
    meses_riesgo: ['Abril', 'Mayo', 'Junio', 'Septiembre', 'Octubre']
  },
  {
    nombre: 'Cochinilla tiznada (Saissetia oleae)',
    descripcion: 'Saissetia oleae. Insecto chupador que succiona la savia del olivo y excreta una melaza pegajosa sobre la cual se desarrolla la negrilla o tiznado.',
    sintomas: 'Escudos oscuros con forma de H en ramas y hojas, presencia de melaza brillante y pegajosa, y una capa de polvo negro (negrilla) que cubre las hojas.',
    condiciones: 'Copas densas y sombrias, alta humedad ambiental y temperaturas templadas. Es sensible al calor seco del verano extremo.',
    tratamiento_quimico: 'Tratamientos localizados con Piriproxifen o Spirotetramat durante la maxima eclosion de larvas moviles en verano.',
    tratamiento_organico: 'Podas de ventilacion para facilitar la entrada de luz solar, lavados de melaza con jabon potasico al 1-2%, y proteccion de mariquitas depredadoras.',
    imagen_referencia_url: '/images/cochinilla_tiznada.png',
    meses_riesgo: ['Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre']
  },
  {
    nombre: 'Repilo del olivo (Spilocaea oleagina)',
    descripcion: 'Spilocaea oleagina. Hongo fitopatogeno muy extendido que ataca principalmente a las hojas del olivo, provocando una severa defoliacion y debilitamiento del arbol.',
    sintomas: 'Manchas circulares oscuras rodeadas por una aureola amarilla en el haz de las hojas, desecacion foliar y posterior caida masiva de hojas.',
    condiciones: 'Humedad relativa muy alta (lluvias) y temperaturas suaves (15-20C). Tipico de otoño y primavera.',
    tratamiento_quimico: 'Aplicacion de fungicidas de sintesis como Difenoconazol, Tebuconazol o Kresoxim-metil durante periodos de alta presion de infeccion.',
    tratamiento_organico: 'Tratamientos preventivos con compuestos de cobre (oxicloruro o hidroxido de cobre) antes de lluvias persistentes, y eliminacion de hojas caidas del suelo.',
    imagen_referencia_url: '/images/repilo_olivo.png',
    meses_riesgo: ['Febrero', 'Marzo', 'Abril', 'Octubre', 'Noviembre', 'Diciembre']
  },
  {
    nombre: 'Hoja Sana',
    descripcion: 'Estado optimo del follaje del olivo. El color verde brillante y la turgencia indican un equilibrio nutricional y la ausencia de fitopatogenos o insectos plaga.',
    sintomas: 'Hojas limpias, sin manchas ni picaduras, color verde uniforme y correcto desarrollo de brotes nuevos.',
    condiciones: 'Buenas practicas culturales, riego adecuado y equilibrado, podas regulares de aclareo y nutricion optima del suelo.',
    tratamiento_quimico: 'No se requiere ningun tratamiento quimico ni fitosanitario.',
    tratamiento_organico: 'Mantenimiento del abonado organico, riego sin encharcar y monitoreo regular preventivo cada 15 dias.',
    imagen_referencia_url: '/images/hoja_sana.png',
    meses_riesgo: []
  }
]

export async function GET(request) {
  try {
    // 1. Validar autenticacion mediante Token Bearer
    const authHeader = request.headers.get('authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return Response.json(
        { datos: null, error: 'No autorizado. Se requiere token Bearer.' },
        { status: 401 }
      )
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

    // Obtener informacion del usuario autenticado para validar token
    const { data: { user }, error: authError } = await userSupabase.auth.getUser()
    if (authError || !user) {
      return Response.json(
        { datos: null, error: 'Token invalido o sesion expirada.' },
        { status: 401 }
      )
    }

    // 2. Consultar las plagas existentes en la base de datos
    const { data: plagasExistentes, error: selectError } = await userSupabase
      .from('plagas_catalogo')
      .select('*')

    if (selectError) {
      console.error('Error al consultar plagas_catalogo:', selectError)
      return Response.json(
        { datos: null, error: 'No se pudieron recuperar los datos del catalogo.' },
        { status: 500 }
      )
    }

    // 3. Sembrado automatico si la tabla esta vacia
    if (!plagasExistentes || plagasExistentes.length === 0) {
      const { data: plagasInsertadas, error: insertError } = await userSupabase
        .from('plagas_catalogo')
        .insert(PLAGAS_PREDEFINIDAS)
        .select()

      if (insertError) {
        console.error('Error al realizar seeding en plagas_catalogo:', insertError)
        return Response.json(
          { datos: null, error: 'Error al inicializar el catalogo de plagas.' },
          { status: 500 }
        )
      }

      return Response.json({ datos: plagasInsertadas, error: null })
    }

    // Retornar los datos existentes
    return Response.json({ datos: plagasExistentes, error: null })

  } catch (error) {
    console.error('Error critico en API route de catalogo:', error)
    return Response.json(
      { datos: null, error: 'Ocurrio un error inesperado al procesar el catalogo.' },
      { status: 500 }
    )
  }
}
