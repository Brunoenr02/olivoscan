# 📋 Reporte de Revisión de Código — RF-01: Interfaz de Captura y Subida de Imagen

**Proyecto:** OlivoScan — Detección Temprana de Plagas en el Olivo  
**Requerimiento Funcional Evaluado:** **RF-01 (Interfaz de captura y subida de imagen)**  
**Archivos Involucrados:**
- [`components/analisis/AnalisisSubirImagen.jsx`](file:///c:/QWERTY/olivoscan/components/analisis/AnalisisSubirImagen.jsx)
- [`app/analisis/page.jsx`](file:///c:/QWERTY/olivoscan/app/analisis/page.jsx)
- [`hooks/useAnalisis.js`](file:///c:/QWERTY/olivoscan/hooks/useAnalisis.js)
- [`app/api/analisis/route.js`](file:///c:/QWERTY/olivoscan/app/api/analisis/route.js)
- [`lib/cloudinary.js`](file:///c:/QWERTY/olivoscan/lib/cloudinary.js)

---

## 📊 Matriz Resumen de Cumplimiento

| # | Principio / Criterio | Estado | Nivel de Cumplimiento | Resumen del Cambio |
|---|---|:---:|:---:|---|
| 1 | **No te repitas (DRY)** | ⚠️ Parcial | 70% | Centralizar tipos MIME y función de actualización de previsualización. |
| 2 | **Comenta lo necesario** | ⚠️ Parcial | 75% | Limpiar comentarios obvios e implementar JSDoc formal (`@param`, `@returns`). |
| 3 | **Fail Fast** | ✅ Cumple | 90% | Cláusula de guarda inicial en `useAnalisis` y validación de payload en backend. |
| 4 | **Evita los números mágicos** | ❌ No Cumple | 50% | Extraer constantes `CALIDAD_COMPRESION_JPEG`, `RESOLUCION_MAXIMA_PX`, etc. |
| 5 | **Utiliza buenos nombres** | ⚠️ Parcial | 70% | Eliminar notación húngara (`obj*`, `Cls*`, `ref*`) a nombres idiomáticos. |
| 6 | **No uses variables globales** | ✅ Cumple | 100% | Mantener encapsulamiento estricto en hooks y módulos. |
| 7 | **Devuelve valores, no los imprimas** | ⚠️ Parcial | 70% | Propagar excepciones y suprimir `console.log/error` directos en capas intermedias. |
| 8 | **Utiliza los espacios en blanco para mejor lectura** | ✅ Cumple | 95% | Formateo limpio con espaciado lógico consistente. |

---

## 🔍 Evaluación Detallada por Principio y Código de Mejora

---

### 1. No te repitas (DRY — Don't Repeat Yourself)
> **Premisa del PPTX:** Duplicar código es un riesgo de seguridad y mantenimiento. Si se corrige en un lugar y no en el otro, se propagan fallos.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - En `AnalisisSubirImagen.jsx`, la lista de formatos permitidos (`image/jpeg, image/png`) está repetida en dos inputs (`accept="image/jpeg, image/png"`) y en el array `formatosPermitidos`.
  - En `procesarArchivo`, la creación de la URL de objeto (`URL.createObjectURL`) y la asignación de estados se duplica en el bloque `try` y en el `catch` de fallback.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Código duplicado en AnalisisSubirImagen.jsx)
const formatosPermitidos = ['image/jpeg', 'image/jpg', 'image/png']
// ...
try {
  const objArchivoComprimido = await comprimirImagen(objArchivo)
  const url = URL.createObjectURL(objArchivoComprimido)
  setArchivoSeleccionado(objArchivoComprimido)
  setPreviewUrl(url)
} catch (error) {
  console.error('Error al comprimir la imagen:', error)
  const url = URL.createObjectURL(objArchivo)
  setArchivoSeleccionado(objArchivo)
  setPreviewUrl(url)
}

// ✅ DESPUÉS (Código reutilizable y DRY)
const FORMATOS_MIME_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png']
const ATRIBUTO_ACCEPT_INPUT = FORMATOS_MIME_PERMITIDOS.join(', ')

function actualizarImagenPrevisualizada(archivoFinal) {
  if (previewUrl) {
    URL.revokeObjectURL(previewUrl)
  }
  const urlTemporal = URL.createObjectURL(archivoFinal)
  setArchivoSeleccionado(archivoFinal)
  setPreviewUrl(urlTemporal)
}

async function procesarArchivo(archivo) {
  setErrorMensaje(null)
  if (!archivo) return
  if (!FORMATOS_MIME_PERMITIDOS.includes(archivo.type)) {
    setErrorMensaje('Solo se permiten imágenes en formato JPG o PNG.')
    return
  }
  if (archivo.size > LIMITE_TAMANO_ARCHIVO_BYTES) {
    setErrorMensaje('La imagen es demasiado grande. El límite máximo es de 10 MB.')
    return
  }

  try {
    const archivoComprimido = await comprimirImagen(archivo)
    actualizarImagenPrevisualizada(archivoComprimido)
  } catch {
    // Si falla la compresión, se utiliza el archivo original directamente
    actualizarImagenPrevisualizada(archivo)
  }
}
```

---

### 2. Comenta lo necesario
> **Premisa del PPTX:** Comentarios juiciosos, especificaciones previas a métodos/clases y documentación de procedencia. Evitar comentarios redundantes que solo repitan lo que hace la sintaxis.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Existen comentarios obvios como `// Convertir el archivo a Buffer` o `// Boton para abrir la camara`.
  - Faltan bloques JSDoc formales con tipos `@param` y `@returns` en las funciones de compresión y subida.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Comentarios redundantes y sin tipado)
// Comprime y redimensiona una imagen en el cliente para optimizar la transferencia en navegadores moviles.
// Limita el ancho o alto maximo a 1200px y reduce la calidad JPEG al 85%.
function comprimirImagen(objArchivo) { ... }

// ✅ DESPUÉS (JSDoc formal de especificación)
/**
 * Redimensiona y comprime una imagen en el cliente usando HTML5 Canvas
 * para optimizar la transferencia en redes móviles.
 *
 * @param {File} archivoOriginal - Archivo de imagen seleccionado por el usuario.
 * @returns {Promise<File>} Archivo JPEG optimizado o el original si ocurre una falla.
 */
function comprimirImagen(archivoOriginal) {
  return new Promise((resolve) => {
    // Lógica autoexplicativa sin comentarios triviales intermedios
    const lector = new FileReader()
    lector.onload = (evento) => {
      const imagen = new window.Image()
      imagen.onload = () => {
        // ...
      }
      imagen.onerror = () => resolve(archivoOriginal)
      imagen.src = evento.target.result
    }
    lector.onerror = () => resolve(archivoOriginal)
    lector.readAsDataURL(archivoOriginal)
  })
}
```

---

### 3. Fail Fast
> **Premisa del PPTX:** Revelar y detener los fallos lo más pronto posible mediante cláusulas de guarda (*guard clauses*).

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - `AnalisisSubirImagen.jsx` valida inmediatamente existencia, tipo y tamaño.
  - Oportunidad en `hooks/useAnalisis.js` y `route.js`: validar tempranamente antes de hacer solicitudes asíncronas innecesarias.
* **Código a Modificar:**

```javascript
// ❌ ANTES (En hooks/useAnalisis.js: no validaba el parámetro antes de pedir la sesión)
async function crearAnalisis(archivoImagen) {
  setCargando(true)
  setErrorAnalisis(null)
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    // ...
  }
}

// ✅ DESPUÉS (Fail Fast: Validar antes de llamadas a APIs o servicios)
async function crearAnalisis(archivoImagen) {
  if (!archivoImagen || !(archivoImagen instanceof File)) {
    throw new Error('Debe proporcionar un archivo de imagen válido para realizar el análisis.')
  }

  setCargando(true)
  setErrorAnalisis(null)
  try {
    const { data: { session }, error: sessionError } = await supabase.auth.getSession()
    if (sessionError || !session) {
      throw new Error('Debe iniciar sesión para realizar un diagnóstico.')
    }
    // ...
```

---

### 4. Evita los números mágicos
> **Premisa del PPTX:** Reemplazar literales numéricos sin contexto por constantes `UPPER_SNAKE_CASE` autoexplicativas.

* **¿Se cumple?:** ❌ **No Cumple**.
* **Hallazgos:**
  - Valores literales `0.85` (calidad JPEG), `1200` (resolución máxima), `1024` (conversión de bytes a KB) presentes directamente en el flujo.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Números mágicos incrustados en el código)
canvas.toBlob((blob) => { ... }, 'image/jpeg', 0.85)
const RESOLUCION_MAXIMA = 1200
{(archivoSeleccionado.size / 1024).toFixed(0)} KB

// ✅ DESPUÉS (Constantes declaradas al inicio del módulo)
const CALIDAD_COMPRESION_JPEG = 0.85
const RESOLUCION_MAXIMA_PX = 1200
const BYTES_POR_KILOBYTE = 1024
const LIMITE_TAMANO_ARCHIVO_BYTES = 10 * 1024 * 1024 // 10 MB

// Uso limpio en el componente:
canvas.toBlob((blob) => { ... }, 'image/jpeg', CALIDAD_COMPRESION_JPEG)
const tamanoEnKb = (archivoSeleccionado.size / BYTES_POR_KILOBYTE).toFixed(0)
```

---

### 5. Utiliza buenos nombres
> **Premisa del PPTX:** Nombres descriptivos, sin prefijos innecesarios (`obj*`, `Cls*`, `ref*`), variables como sustantivos y métodos como verbos en `camelCase`.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Presencia de notación húngara (`ClsAnalisisSubirImagen`, `objArchivo`, `objImagen`, `refInputArchivo`).
* **Código a Modificar:**

```javascript
// ❌ ANTES (Notación húngara y nombres mezclados)
function ClsAnalisisSubirImagen({ onImagenSeleccionada }) {
  const [tabActiva, setTabActiva] = useState('archivo')
  const [objArchivo, setObjArchivo] = useState(null)
  const refInputArchivo = useRef(null)

  function alCambiarArchivo(evento) { ... }
  function alSoltarArchivo(evento) { ... }
}

// ✅ DESPUÉS (Nombres idiomáticos y limpios)
export default function AnalisisSubirImagen({ onImagenSeleccionada }) {
  const [pestañaActiva, setPestañaActiva] = useState('archivo')
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
  const inputArchivoRef = useRef(null)

  function manejarCambioArchivo(evento) {
    const archivos = evento.target.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }

  function manejarSoltarArchivo(evento) {
    evento.preventDefault()
    const archivos = evento.dataTransfer.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }
}
```

---

### 6. No uses variables globales
> **Premisa del PPTX:** Evitar variables mutables en el ámbito global. Encapsular dentro de funciones, clases o hooks.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - El estado se gestiona íntegramente con hooks de React (`useState`, `useRef`, `useEffect`).
  - No existen variables mutables en el scope global de la ventana o del módulo.
* **Código Propuesto:** Se mantiene el encapsulamiento dentro del scope del componente funcional y de los módulos de servicio.

---

### 7. Devuelve valores, no los imprimas
> **Premisa del PPTX:** Los métodos deben retornar resultados o lanzar errores estructurados hacia las capas superiores, evitando llamadas directas a consola (`console.error`, `console.warn`) en el flujo productivo.

* **¿Se cumple?:** ⚠️ **Cumple Parcialmente**.
* **Hallazgos:**
  - Hay múltiples `console.error` y `console.warn` en `AnalisisSubirImagen.jsx`, `useAnalisis.js` y `lib/cloudinary.js`.
* **Código a Modificar:**

```javascript
// ❌ ANTES (Impresión directa en consola en capa de presentación y hooks)
} catch (error) {
  console.error('Error al realizar el análisis:', error)
  setErrorAnalisis(error.message)
  throw error
}

// ✅ DESPUÉS (Propagación estructurada de errores o logger condicionado)
function registrarErrorDepuracion(mensaje, error) {
  if (process.env.NODE_ENV === 'development') {
    // Solo en entorno de depuración local se habilita la salida a consola
    console.error(`[Depuración OlivoScan] ${mensaje}:`, error)
  }
}

// En el hook o componente:
} catch (error) {
  registrarErrorDepuracion('Falla en creación de análisis', error)
  const mensajeAmigable = error instanceof Error ? error.message : 'Error inesperado al procesar la imagen.'
  setErrorAnalisis(mensajeAmigable)
  throw new Error(mensajeAmigable)
}
```

---

### 8. Utiliza los espacios en blanco para mejor lectura
> **Premisa del PPTX:** Código legible con espaciado consistente entre bloques de declaración, funciones y retorno JSX.

* **¿Se cumple?:** ✅ **Cumple**.
* **Hallazgos:**
  - La indentación es de 2 espacios homogénea en todo el proyecto.
  - La estructura JSX mantiene un orden visual claro.

---

## 🛠️ Código Completo Refactorizado: `AnalisisSubirImagen.jsx`

A continuación se presenta el código completo del componente principal de RF-01 incorporando todas las mejoras evaluadas:

```jsx
import React, { useState, useRef, useEffect } from 'react'
import { Upload, Camera, AlertCircle, Image as ImageIcon } from 'lucide-react'

// Constantes de configuración (Sin números mágicos)
const CALIDAD_COMPRESION_JPEG = 0.85
const RESOLUCION_MAXIMA_PX = 1200
const BYTES_POR_KILOBYTE = 1024
const LIMITE_TAMANO_ARCHIVO_BYTES = 10 * 1024 * 1024 // 10 MB
const FORMATOS_MIME_PERMITIDOS = ['image/jpeg', 'image/jpg', 'image/png']
const ATRIBUTO_ACCEPT_INPUT = FORMATOS_MIME_PERMITIDOS.join(', ')

/**
 * Componente interactivo para capturar una fotografía con la cámara
 * o seleccionarla desde la galería de imágenes del dispositivo.
 *
 * @param {Object} props
 * @param {(archivo: File) => void} props.onImagenSeleccionada - Callback ejecutado al confirmar el análisis.
 */
export default function AnalisisSubirImagen({ onImagenSeleccionada }) {
  const [pestañaActiva, setPestañaActiva] = useState('archivo')
  const [errorMensaje, setErrorMensaje] = useState(null)
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  const inputArchivoRef = useRef(null)

  // Limpieza de URLs de objeto temporales para prevenir fugas de memoria
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  /**
   * Actualiza el archivo seleccionado y su URL de previsualización de manera unificada.
   */
  function actualizarImagenPrevisualizada(archivoFinal) {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    const urlTemporal = URL.createObjectURL(archivoFinal)
    setArchivoSeleccionado(archivoFinal)
    setPreviewUrl(urlTemporal)
  }

  /**
   * Comprime y redimensiona la imagen en el cliente para optimizar la transferencia en redes móviles.
   *
   * @param {File} archivo - Archivo de imagen seleccionado.
   * @returns {Promise<File>} Archivo comprimido en formato JPEG.
   */
  function comprimirImagen(archivo) {
    return new Promise((resolve) => {
      const lector = new FileReader()

      lector.onload = (evento) => {
        const imagen = new window.Image()

        imagen.onload = () => {
          let ancho = imagen.width
          let alto = imagen.height

          if (ancho > alto) {
            if (ancho > RESOLUCION_MAXIMA_PX) {
              alto = Math.round((alto * RESOLUCION_MAXIMA_PX) / ancho)
              ancho = RESOLUCION_MAXIMA_PX
            }
          } else {
            if (alto > RESOLUCION_MAXIMA_PX) {
              ancho = Math.round((ancho * RESOLUCION_MAXIMA_PX) / alto)
              alto = RESOLUCION_MAXIMA_PX
            }
          }

          const canvas = document.createElement('canvas')
          canvas.width = ancho
          canvas.height = alto

          const contexto = canvas.getContext('2d')
          if (!contexto) {
            resolve(archivo)
            return
          }

          contexto.drawImage(imagen, 0, 0, ancho, alto)

          canvas.toBlob(
            (blob) => {
              if (!blob) {
                resolve(archivo)
                return
              }
              const nombreBase = archivo.name.replace(/\.[^/.]+$/, '')
              const archivoComprimido = new File(
                [blob],
                `${nombreBase}_optimizado.jpg`,
                { type: 'image/jpeg', lastModified: Date.now() }
              )
              resolve(archivoComprimido)
            },
            'image/jpeg',
            CALIDAD_COMPRESION_JPEG
          )
        }

        imagen.onerror = () => resolve(archivo)
        imagen.src = evento.target.result
      }

      lector.onerror = () => resolve(archivo)
      lector.readAsDataURL(archivo)
    })
  }

  /**
   * Valida y procesa el archivo seleccionado desde input o arrastre.
   */
  async function procesarArchivo(archivo) {
    setErrorMensaje(null)

    if (!archivo) return

    if (!FORMATOS_MIME_PERMITIDOS.includes(archivo.type)) {
      setErrorMensaje('Solo se permiten imágenes en formato JPG o PNG.')
      return
    }

    if (archivo.size > LIMITE_TAMANO_ARCHIVO_BYTES) {
      setErrorMensaje('La imagen es demasiado grande. El límite máximo es de 10 MB.')
      return
    }

    try {
      const archivoOptimizado = await comprimirImagen(archivo)
      actualizarImagenPrevisualizada(archivoOptimizado)
    } catch {
      actualizarImagenPrevisualizada(archivo)
    }
  }

  function manejarLimpiarPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setArchivoSeleccionado(null)
    setPreviewUrl(null)
    setErrorMensaje(null)
  }

  function manejarConfirmarAnalisis() {
    if (archivoSeleccionado) {
      onImagenSeleccionada(archivoSeleccionado)
    }
  }

  function manejarCambioArchivo(evento) {
    const archivos = evento.target.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }

  function manejarSoltarArchivo(evento) {
    evento.preventDefault()
    const archivos = evento.dataTransfer.files
    if (archivos?.[0]) {
      procesarArchivo(archivos[0])
    }
  }

  const tamanoKb = archivoSeleccionado
    ? (archivoSeleccionado.size / BYTES_POR_KILOBYTE).toFixed(0)
    : null

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-glass border border-olive-100">
      {!previewUrl && (
        <div className="flex bg-olive-50 p-1 rounded-xl border border-olive-100">
          <button
            type="button"
            onClick={() => setPestañaActiva('archivo')}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              pestañaActiva === 'archivo'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <ImageIcon className="w-4 h-4" />
            Galería de fotos
          </button>
          <button
            type="button"
            onClick={() => setPestañaActiva('camara')}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              pestañaActiva === 'camara'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <Camera className="w-4 h-4" />
            Cámara en vivo
          </button>
        </div>
      )}

      {errorMensaje && (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{errorMensaje}</span>
        </div>
      )}

      {previewUrl ? (
        <div className="flex flex-col gap-6 w-full">
          <div className="text-center space-y-1">
            <h3 className="text-base font-bold text-olive-950">
              Verifica tu fotografía
            </h3>
            <p className="text-xs text-olive-600">
              Asegúrate de que la hoja de olivo esté visible y bien enfocada.
            </p>
          </div>

          <div className="flex justify-center items-center relative overflow-hidden w-full h-80 bg-olive-50/30 border-2 border-solid border-olive-200 rounded-2xl">
            <img
              src={previewUrl}
              alt="Previsualización de la hoja de olivo"
              className="w-full h-full object-contain"
            />
            {tamanoKb && (
              <div className="absolute top-3 right-3 px-2.5 py-1 bg-olive-900/85 text-white text-[10px] font-semibold backdrop-blur-xs rounded-md shadow-sm">
                {tamanoKb} KB
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={manejarLimpiarPreview}
              className="px-6 py-2.5 w-full bg-white text-olive-700 border border-olive-200 font-semibold text-sm rounded-lg shadow-sm transition-all duration-200 hover:bg-olive-50 sm:w-auto"
            >
              Cambiar imagen
            </button>
            <button
              type="button"
              onClick={manejarConfirmarAnalisis}
              className="flex justify-center items-center gap-2 px-8 py-2.5 w-full bg-olive-600 text-white font-semibold text-sm rounded-lg shadow-md transition-all duration-200 hover:bg-olive-750 hover:shadow-lg sm:w-auto"
            >
              <Upload className="w-4 h-4" />
              Analizar
            </button>
          </div>
        </div>
      ) : (
        <>
          {pestañaActiva === 'archivo' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={manejarSoltarArchivo}
              onClick={() => inputArchivoRef.current?.click()}
              className="flex flex-col items-center justify-center gap-4 w-full h-72 border-2 border-dashed border-olive-300 hover:border-olive-500 bg-olive-50/50 hover:bg-olive-50 rounded-2xl cursor-pointer transition-all duration-300 group"
            >
              <input
                type="file"
                ref={inputArchivoRef}
                onChange={manejarCambioArchivo}
                accept={ATRIBUTO_ACCEPT_INPUT}
                className="hidden"
              />

              <div className="p-4 bg-white text-olive-600 rounded-full border border-olive-200 shadow-sm group-hover:scale-110 transition-transform duration-300">
                <Upload className="w-8 h-8 text-olive-500" />
              </div>

              <div className="text-center space-y-1">
                <p className="text-base font-semibold text-olive-950">
                  Arrastra tu fotografía aquí
                </p>
                <p className="text-xs text-olive-600">
                  o haz clic para explorar en tu dispositivo
                </p>
              </div>

              <span className="text-[10px] uppercase font-bold tracking-wider text-olive-400 bg-olive-100/60 px-2.5 py-1 rounded">
                JPG, PNG (Máx. 10MB)
              </span>
            </div>
          )}

          {pestañaActiva === 'camara' && (
            <div className="flex flex-col items-center gap-4 w-full">
              <div className="flex flex-col items-center justify-center gap-4 w-full h-72 bg-olive-50/50 rounded-2xl border border-olive-100 p-6 text-center">
                <Camera className="w-12 h-12 text-olive-400" />
                <p className="text-sm font-medium text-olive-750 max-w-sm">
                  Utilice la cámara de su dispositivo móvil para capturar una fotografía directamente.
                </p>

                <label className="flex items-center gap-2 px-5 py-2.5 bg-olive-600 hover:bg-olive-700 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md cursor-pointer transition-all duration-200">
                  <Camera className="w-4 h-4" />
                  Usar cámara del celular
                  <input
                    type="file"
                    accept={ATRIBUTO_ACCEPT_INPUT}
                    capture="environment"
                    onChange={manejarCambioArchivo}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}
```

---

> ✋ **Esperando tu aprobación para continuar con el siguiente requerimiento funcional: RF-03 (Diagnóstico completo y feedback del usuario).**
