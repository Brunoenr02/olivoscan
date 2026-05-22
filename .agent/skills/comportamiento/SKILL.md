# SKILL — OlivoScan
# Reglas de desarrollo que el editor debe seguir siempre en este proyecto.
# Estas reglas aplican a todo el código que se genere, modifique o sugiera.

---

## STACK TECNOLOGICO

- Framework: Next.js con App Router
- Estilos: Tailwind CSS unicamente, sin CSS en linea, sin archivos .css separados
- Base de datos y autenticacion: Supabase
- Almacenamiento de imagenes: Cloudinary
- Modelo de IA: Hugging Face Spaces (mockup durante desarrollo)
- IA Generativa: API de Claude o OpenAI
- Lenguaje: JavaScript, no TypeScript

---

## CONVENCION DE NOMBRES

# Clases y Componentes React
# Usar prefijo Cls en PascalCase (primera letra en mayuscula para compatibilidad con JSX)
# Ejemplos:
#   ClsSubirImagen
#   ClsResultadoDiagnostico
#   ClsHistorialAnalisis
#   ClsDashboard

# Objetos y variables que representan entidades del sistema
# Usar prefijo obj seguido del nombre en camelCase
# Ejemplos:
#   objAnalisis
#   objUsuario
#   objPlaga
#   objNotificacion
# Para listas, arreglos o colecciones de objetos, mantener el prefijo obj y usar el sustantivo en plural:
# Ejemplos:
#   objUsuarios
#   objPlagas
#   objNotificaciones
#   objAnalisisLista (o objAnalisis en plural cuando se entienda por contexto)

# Funciones
# Usar verbos en camelCase que describan claramente la accion
# Ejemplos:
#   obtenerHistorial()
#   subirImagen()
#   analizarPlaga()
#   guardarAnalisis()
#   generarPDF()

# Constantes
# Usar MAYUSCULAS con guion bajo
# Ejemplos:
#   USAR_MOCKUP
#   SEVERIDAD_LEVE
#   SEVERIDAD_MODERADO
#   SEVERIDAD_GRAVE

# Archivos de componentes
# PascalCase con prefijo que indique el modulo
# Ejemplos:
#   AnalisisSubirImagen.jsx
#   AnalisisResultado.jsx
#   HistorialLista.jsx
#   HistorialFiltros.jsx
#   DashboardResumen.jsx
#   DashboardGrafico.jsx

# Archivos de API Routes
# Siempre llamarse route.js dentro de su carpeta correspondiente

# Variables de estado en React
# Usar corchetes con nombre descriptivo
# Ejemplos:
#   const [datosAnalisis, setDatosAnalisis] = useState(null)
#   const [cargando, setCargando] = useState(false)
#   const [error, setError] = useState(null)

---

## COMENTARIOS OBLIGATORIOS

# Todo el codigo debe estar comentado para que sea facil de leer y explicar.
# Los comentarios deben estar en español.
# Los comentarios deben explicar el POR QUE de la logica, no solo el QUE hace.

# Estructura de comentarios requerida:

# 1. Encabezado en cada archivo
# Ejemplo:
#
# // ============================================================
# // ARCHIVO: AnalisisSubirImagen.jsx
# // MODULO: Analisis
# // DESCRIPCION: Componente que permite al usuario subir
# //              una fotografia de hoja de olivo para analizar.
# // SPRINT: 2
# // RF: RF-001, RF-002
# // ============================================================

# 2. Comentario antes de cada funcion
# Ejemplo:
#
# // Funcion que envia la imagen al servidor para ser analizada.
# // Recibe el archivo de imagen seleccionado por el usuario.
# // Devuelve el resultado del diagnostico con plaga y severidad.
# async function analizarImagen(archivo) { ... }

# 3. Comentario antes de cada bloque logico importante
# Ejemplo:
#
# // Verificar que el archivo sea una imagen valida antes de enviarlo
# if (!archivo.type.startsWith('image/')) { ... }

# 4. Comentario en variables que no son obvias
# Ejemplo:
#
# // Tiempo de espera maximo en milisegundos para la respuesta del modelo
# const TIEMPO_ESPERA_MODELO = 30000

---

## ESTRUCTURA DE COMPONENTES REACT

# Todo componente debe seguir esta estructura en orden:
#
# 1. Comentario de encabezado del archivo
# 2. Importaciones agrupadas:
#    - Primero React y hooks
#    - Luego componentes propios
#    - Luego librerias externas
#    - Luego utilidades y lib
# 3. Definicion de constantes del componente
# 4. Definicion del componente con nombre en PascalCase + prefijo Cls (primera letra en mayuscula)
# 5. Variables de estado con useState
# 6. Efectos con useEffect
# 7. Funciones del componente
# 8. Return con el JSX
# 9. Export default

# Ejemplo de estructura:
#
# // ============================================================
# // ARCHIVO: AnalisisResultado.jsx
# // MODULO: Analisis
# // DESCRIPCION: Muestra el resultado del diagnostico de plaga
# //              incluyendo confianza, severidad y recomendacion.
# // SPRINT: 2
# // RF: RF-003
# // ============================================================
#
# import { useState } from 'react'
# import NivelSeveridad from './NivelSeveridad'
# import { generarPDF } from '@/lib/pdf'
#
# // Colores asociados a cada nivel de severidad
# const COLORES_SEVERIDAD = {
#   leve: 'green',
#   moderado: 'yellow',
#   grave: 'red'
# }
#
# function ClsAnalisisResultado({ objAnalisis }) {
#
#   // Estado para saber si el PDF se esta generando
#   const [generandoPDF, setGenerandoPDF] = useState(false)
#
#   // Funcion para descargar el reporte en PDF del analisis actual
#   async function descargarReporte() { ... }
#
#   return ( ... )
# }
#
# export default ClsAnalisisResultado

---

## ESTRUCTURA DE API ROUTES

# Toda API Route debe seguir esta estructura:
#
# 1. Comentario de encabezado
# 2. Importaciones
# 3. Funcion exportada con el metodo HTTP en mayusculas (GET, POST, etc)
# 4. Validacion de datos de entrada
# 5. Logica principal
# 6. Respuesta en formato JSON

# Ejemplo:
#
# // ============================================================
# // ARCHIVO: app/api/analisis/route.js
# // DESCRIPCION: Endpoint que recibe una imagen, la sube a
# //              Cloudinary, llama al modelo de IA y guarda
# //              el resultado en Supabase.
# // SPRINT: 2
# // RF: RF-001, RF-002, RF-003
# // ============================================================
#
# import { supabase } from '@/lib/supabase'
# import { subirImagen } from '@/lib/cloudinary'
# import { analizarImagen } from '@/lib/huggingface'
#
# export async function POST(request) {
#
#   // Obtener la imagen enviada por el usuario desde el formulario
#   const formData = await request.formData()
#   const imagen = formData.get('imagen')
#
#   // Validar que se haya enviado una imagen
#   if (!imagen) {
#     return Response.json(
#       { error: 'No se recibio ninguna imagen' },
#       { status: 400 }
#     )
#   }
#
#   // Subir la imagen a Cloudinary para obtener una URL publica
#   const urlImagen = await subirImagen(imagen)
#
#   // Enviar la URL al modelo de IA para obtener el diagnostico
#   const objResultado = await analizarImagen(urlImagen)
#
#   // Devolver el resultado al frontend
#   return Response.json(objResultado)
# }

---

## REGLAS DE ESTILO CON TAILWIND

# Usar unicamente clases de Tailwind CSS.
# No usar estilos en linea (style={{}}).
# No crear archivos .css separados salvo globals.css.
# Agrupar las clases de Tailwind en este orden:
#   1. Layout (flex, grid, block)
#   2. Espaciado (p, m, gap)
#   3. Tamano (w, h)
#   4. Colores (bg, text, border)
#   5. Tipografia (font, text-size)
#   6. Efectos (shadow, rounded)
#   7. Estados (hover, focus)
#   8. Responsive (sm:, md:, lg:)

# Ejemplo correcto:
# <div className="flex flex-col gap-4 w-full p-6 bg-white text-gray-800 rounded-lg shadow-md hover:shadow-lg">

---

## MANEJO DE ERRORES

# Todo bloque async debe tener try/catch.
# Los errores deben mostrarse al usuario en español con mensajes claros.
# Nunca mostrar errores tecnicos al usuario final.
# Siempre registrar el error en consola para depuracion.

# Ejemplo:
#
# try {
#   // Intentar analizar la imagen con el modelo
#   const objResultado = await analizarImagen(urlImagen)
#   setDatosAnalisis(objResultado)
# } catch (error) {
#   // Registrar el error tecnico en consola para depuracion
#   console.error('Error al analizar imagen:', error)
#   // Mostrar mensaje amigable al usuario
#   setError('No se pudo analizar la imagen. Por favor intente de nuevo.')
# }

---

## ESTADOS DE CARGA

# Toda operacion asincrona debe mostrar un estado de carga al usuario.
# Usar la variable de estado "cargando" de tipo boolean.
# Mientras cargando sea true, mostrar un indicador visual.
# Deshabilitar botones mientras una operacion esta en curso.

# Ejemplo:
#
# // Mostrar indicador mientras el modelo procesa la imagen
# {cargando && (
#   <p className="text-center text-gray-500">
#     Analizando imagen, por favor espere...
#   </p>
# )}

---

## PROHIBICIONES

# No usar emojis en ningun parte del codigo ni en textos de la interfaz.
# No usar TypeScript, solo JavaScript.
# No usar CSS en linea.
# No usar archivos .css adicionales salvo globals.css.
# No dejar funciones sin comentario de descripcion.
# No dejar archivos sin comentario de encabezado.
# No usar console.log para depuracion en componentes de produccion,
#   solo en API Routes y funciones de lib durante desarrollo.
# No traducir nombres de variables al ingles si el contexto es en español,
#   salvo terminos tecnicos que no tienen traduccion clara.

---

## MOCKUP DEL MODELO

# Durante el desarrollo (Sprints 1 al 4) el modelo de IA usa un mockup.
# El mockup vive en lib/huggingface.js controlado por la constante USAR_MOCKUP.
# Nunca cambiar USAR_MOCKUP a false hasta que el modelo real este desplegado
#   en Hugging Face Spaces y probado correctamente.
# El mockup debe simular un delay de 2 segundos para que la interfaz
#   de carga se pueda ver y probar correctamente.

---

## ESTRUCTURA DE RESPUESTA JSON ESTANDAR

# Todas las API Routes deben responder con esta estructura:
#
# Exito:
# { "datos": { ... }, "error": null }
#
# Error:
# { "datos": null, "error": "Mensaje descriptivo del error en español" }

---

## ARCHIVOS DE LIBRERIA (lib/)

# Cada archivo en lib/ representa la conexion con un servicio externo.
# Cada archivo debe tener su comentario de encabezado.
# Cada funcion exportada debe estar comentada.
# Los archivos son:
#   lib/supabase.js     → cliente de Supabase
#   lib/cloudinary.js   → subida de imagenes
#   lib/huggingface.js  → llamada al modelo (mockup o real)
#   lib/ia-generativa.js → llamada a Claude o OpenAI
#   lib/pdf.js          → generacion de reportes PDF
