// ============================================================
// ARCHIVO: components/analisis/AnalisisSubirImagen.jsx
// MODULO: Analisis
// DESCRIPCION: Componente que permite capturar una foto desde la camara
//              en tiempo real o seleccionar una imagen de la galeria.
// SPRINT: 2
// RF: RF-001
// ============================================================

import React, { useState, useRef, useEffect } from 'react'
import { Upload, Camera, Video, VideoOff, RefreshCw, AlertCircle, Image } from 'lucide-react'

// Limite maximo de tamaño de archivo: 10 MB para no saturar el servidor
const LIMITE_TAMANO_ARCHIVO = 10 * 1024 * 1024

function ClsAnalisisSubirImagen({ onImagenSeleccionada }) {
  // Estado para la pestaña activa ('archivo' para subir o 'camara' para capturar en vivo)
  const [tabActiva, setTabActiva] = useState('archivo')
  
  // Estado de carga y control de la camara
  const [camaraActiva, setCamaraActiva] = useState(false)
  const [cargandoCamara, setCargandoCamara] = useState(false)
  const [errorMensaje, setErrorMensaje] = useState(null)

  // Estado para almacenar el archivo de imagen seleccionado y su URL de previsualizacion temporal
  const [archivoSeleccionado, setArchivoSeleccionado] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)
  
  // Referencias HTML para interactuar con la camara y capturar el frame
  const refVideo = useRef(null)
  const refStream = useRef(null)
  const refInputArchivo = useRef(null)

  // Desconectar la camara al desmontar el componente para liberar memoria y recursos de hardware
  useEffect(() => {
    return () => {
      desactivarCamara()
    }
  }, [])

  // Efecto para revocar el URL de previsualizacion temporal y evitar fugas de memoria
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Detener la transmision de video y liberar el sensor de la camara
  function desactivarCamara() {
    if (refStream.current) {
      const objPistas = refStream.current.getTracks()
      objPistas.forEach((pista) => pista.stop())
      refStream.current = null
    }
    setCamaraActiva(false)
    setCargandoCamara(false)
  }

  // Solicitar permiso e inicializar la transmision de video de la camara
  async function activarCamara() {
    setErrorMensaje(null)
    setCargandoCamara(true)
    
    // Validar compatibilidad del navegador con mediaDevices
    if (typeof window === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setErrorMensaje('Su navegador o dispositivo no soporta el acceso a la camara en vivo.')
      setCargandoCamara(false)
      return
    }

    try {
      // Solicitar preferentemente la camara trasera ('environment') para capturar hojas de olivo
      const objTransmision = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      })

      refStream.current = objTransmision
      
      if (refVideo.current) {
        refVideo.current.srcObject = objTransmision
        refVideo.current.play()
      }
      
      setCamaraActiva(true)
    } catch (error) {
      console.error('Error al acceder a la camara:', error)
      setErrorMensaje('No se pudo acceder a la camara. Verifique los permisos de su navegador.')
    } finally {
      setCargandoCamara(false)
    }
  }

  // Capturar el cuadro actual del elemento video y transformarlo a archivo File
  function capturarFoto() {
    if (!refVideo.current || !refStream.current) return

    try {
      const videoElemento = refVideo.current
      const canvasElemento = document.createElement('canvas')
      
      // Ajustar dimensiones del canvas para que coincida con el video
      canvasElemento.width = videoElemento.videoWidth
      canvasElemento.height = videoElemento.videoHeight
      
      const contexto = canvasElemento.getContext('2d')
      contexto.drawImage(videoElemento, 0, 0, canvasElemento.width, canvasElemento.height)
      
      // Convertir el canvas a Blob y luego a File
      canvasElemento.toBlob(async (blob) => {
        if (!blob) {
          setErrorMensaje('No se pudo capturar la imagen del video.')
          return
        }
        
        // Generar archivo unico simulando captura de camara
        const objArchivoCapturado = new File(
          [blob],
          `captura_${Date.now()}.jpg`,
          { type: 'image/jpeg' }
        )
        
        // Apagar la camara tras la captura exitosa para ahorrar energia
        desactivarCamara()

        try {
          // Comprimir la imagen capturada para asegurar el tamaño ideal en móviles
          const objArchivoComprimido = await comprimirImagen(objArchivoCapturado)
          const url = URL.createObjectURL(objArchivoComprimido)
          setArchivoSeleccionado(objArchivoComprimido)
          setPreviewUrl(url)
        } catch (errCompresion) {
          console.error('Error al comprimir captura de camara:', errCompresion)
          const url = URL.createObjectURL(objArchivoCapturado)
          setArchivoSeleccionado(objArchivoCapturado)
          setPreviewUrl(url)
        }
      }, 'image/jpeg', 0.95)

    } catch (error) {
      console.error('Error al capturar fotografia:', error)
      setErrorMensaje('Ocurrio un error al capturar la fotografia de la hoja.')
    }
  }

  // Comprime y redimensiona una imagen en el cliente para optimizar la transferencia en navegadores moviles.
  // Limita el ancho o alto maximo a 1200px y reduce la calidad JPEG al 85%.
  function comprimirImagen(objArchivo) {
    return new Promise((resolve) => {
      const lector = new FileReader()
      lector.onload = (evento) => {
        const objImagen = new window.Image()
        objImagen.onload = () => {
          const RESOLUCION_MAXIMA = 1200
          let ancho = objImagen.width
          let alto = objImagen.height

          // Redimensionar proporcionalmente si supera la resolucion maxima
          if (ancho > alto) {
            if (ancho > RESOLUCION_MAXIMA) {
              alto = Math.round((alto * RESOLUCION_MAXIMA) / ancho)
              ancho = RESOLUCION_MAXIMA
            }
          } else {
            if (alto > RESOLUCION_MAXIMA) {
              ancho = Math.round((ancho * RESOLUCION_MAXIMA) / alto)
              alto = RESOLUCION_MAXIMA
            }
          }

          const canvas = document.createElement('canvas')
          canvas.width = ancho
          canvas.height = alto

          const contexto = canvas.getContext('2d')
          contexto.drawImage(objImagen, 0, 0, ancho, alto)

          // Exportar como JPEG con calidad del 85%
          canvas.toBlob(
            (blob) => {
              if (blob) {
                // Generar un nombre con extension .jpg
                const nombreArchivoOriginal = objArchivo.name.replace(/\.[^/.]+$/, "")
                const objArchivoComprimido = new File(
                  [blob],
                  `${nombreArchivoOriginal}_comprimida.jpg`,
                  { type: 'image/jpeg', lastModified: Date.now() }
                )
                resolve(objArchivoComprimido)
              } else {
                resolve(objArchivo)
              }
            },
            'image/jpeg',
            0.85
          )
        }
        objImagen.onerror = () => resolve(objArchivo)
        objImagen.src = evento.target.result
      }
      lector.onerror = () => resolve(objArchivo)
      lector.readAsDataURL(objArchivo)
    })
  }

  // Procesar archivo seleccionado desde la galeria o dropzone
  async function procesarArchivo(objArchivo) {
    setErrorMensaje(null)
    
    // Validar existencia del archivo
    if (!objArchivo) return

    // Validar tipo MIME (solo JPG y PNG)
    const formatosPermitidos = ['image/jpeg', 'image/jpg', 'image/png']
    if (!formatosPermitidos.includes(objArchivo.type)) {
      setErrorMensaje('Solo se permiten imágenes en formato JPG o PNG.')
      return
    }

    // Validar limite de tamaño maximo para subida
    if (objArchivo.size > LIMITE_TAMANO_ARCHIVO) {
      setErrorMensaje('La imagen es demasiado grande. El limite maximo permitido es de 10 MB.')
      return
    }

    try {
      // Comprimir la imagen antes de subirla
      const objArchivoComprimido = await comprimirImagen(objArchivo)
      const url = URL.createObjectURL(objArchivoComprimido)
      setArchivoSeleccionado(objArchivoComprimido)
      setPreviewUrl(url)
    } catch (error) {
      console.error('Error al comprimir la imagen:', error)
      // Si la compresión falla, usamos el original como fallback
      const url = URL.createObjectURL(objArchivo)
      setArchivoSeleccionado(objArchivo)
      setPreviewUrl(url)
    }
  }

  // Limpiar la previsualizacion actual y restaurar el estado para permitir elegir una nueva imagen
  function alLimpiarPreview() {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }
    setArchivoSeleccionado(null)
    setPreviewUrl(null)
    setErrorMensaje(null)
    
    // Si la pestaña activa es camara, reiniciamos el stream para que el usuario capture nuevamente
    if (tabActiva === 'camara') {
      activarCamara()
    }
  }

  // Confirmar el envio de la imagen previsualizada para realizar el analisis
  function alConfirmarAnalisis() {
    if (archivoSeleccionado) {
      onImagenSeleccionada(archivoSeleccionado)
    }
  }

  // Manejar el cambio manual del input file
  function alCambiarArchivo(evento) {
    const objArchivos = evento.target.files
    if (objArchivos && objArchivos[0]) {
      procesarArchivo(objArchivos[0])
    }
  }

  // Manejar el soltado del archivo (drag & drop)
  function alSoltarArchivo(evento) {
    evento.preventDefault()
    const objArchivos = evento.dataTransfer.files
    if (objArchivos && objArchivos[0]) {
      procesarArchivo(objArchivos[0])
    }
  }

  return (
    <div className="flex flex-col gap-6 w-full max-w-2xl mx-auto bg-white p-6 rounded-2xl shadow-glass border border-olive-100">
      {/* Botonera de control de pestanas con diseño moderno de capsula */}
      {!previewUrl && (
        <div className="flex bg-olive-50 p-1 rounded-xl border border-olive-100">
          <button
            type="button"
            onClick={() => {
              desactivarCamara()
              setTabActiva('archivo')
            }}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              tabActiva === 'archivo'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <Image className="w-4 h-4" />
            Galería de fotos
          </button>
          <button
            type="button"
            onClick={() => {
              setTabActiva('camara')
            }}
            className={`flex-1 flex justify-center items-center gap-2 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 ${
              tabActiva === 'camara'
                ? 'bg-white text-olive-800 shadow-sm border border-olive-100/50'
                : 'text-olive-600 hover:text-olive-800 hover:bg-olive-100/30'
            }`}
          >
            <Camera className="w-4 h-4" />
            Cámara en vivo
          </button>
        </div>
      )}

      {/* Alerta de errores de captura o archivo */}
      {errorMensaje && (
        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-800 border border-red-100 rounded-xl text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-600" />
          <span>{errorMensaje}</span>
        </div>
      )}

      {/* Si hay previsualización, se muestra la imagen y el botón de confirmación en el mismo lugar de la carga */}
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
            {/* Pequeño tag flotante que indica tamaño del archivo comprimido */}
            {archivoSeleccionado && (
              <div className="absolute top-3 right-3 px-2.5 py-1 bg-olive-900/85 text-white text-[10px] font-semibold backdrop-blur-xs rounded-md shadow-sm">
                {(archivoSeleccionado.size / 1024).toFixed(0)} KB
              </div>
            )}
          </div>

          <div className="flex flex-col justify-center items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={alLimpiarPreview}
              className="px-6 py-2.5 w-full bg-white text-olive-700 border border-olive-200 font-semibold text-sm rounded-lg shadow-sm transition-all duration-200 hover:bg-olive-50 sm:w-auto"
            >
              Cambiar imagen
            </button>
            <button
              type="button"
              onClick={alConfirmarAnalisis}
              className="flex justify-center items-center gap-2 px-8 py-2.5 w-full bg-olive-600 text-white font-semibold text-sm rounded-lg shadow-md transition-all duration-200 hover:bg-olive-750 hover:shadow-lg sm:w-auto"
            >
              <Upload className="w-4 h-4" />
              Analizar
            </button>
          </div>
        </div>
      ) : (
        <>
          {/* Contenedor Tab 1: Galeria de archivos / Drag and drop */}
          {tabActiva === 'archivo' && (
            <div
              onDragOver={(e) => e.preventDefault()}
              onDrop={alSoltarArchivo}
              onClick={() => refInputArchivo.current && refInputArchivo.current.click()}
              className="flex flex-col items-center justify-center gap-4 w-full h-72 border-2 border-dashed border-olive-300 hover:border-olive-500 bg-olive-50/50 hover:bg-olive-50 rounded-2xl cursor-pointer transition-all duration-300 group"
            >
              <input
                type="file"
                ref={refInputArchivo}
                onChange={alCambiarArchivo}
                accept="image/jpeg, image/png"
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

          {/* Contenedor Tab 2: Camara en vivo */}
          {tabActiva === 'camara' && (
            <div className="flex flex-col items-center gap-4 w-full">
              {!camaraActiva ? (
                <div className="flex flex-col items-center justify-center gap-4 w-full h-72 bg-olive-50/50 rounded-2xl border border-olive-100">
                  <Camera className="w-12 h-12 text-olive-400 animate-pulse" />
                  <p className="text-sm font-medium text-olive-700">
                    La cámara en vivo requiere permisos de acceso
                  </p>
                  
                  {/* Fallback movil nativo directo por si la camara en vivo falla o no se desea activar */}
                  <label className="flex items-center gap-2 px-4 py-2 bg-white hover:bg-olive-100/30 text-olive-700 hover:text-olive-900 text-xs font-semibold rounded-lg border border-olive-200 shadow-sm cursor-pointer transition-all duration-200">
                    <Upload className="w-3.5 h-3.5" />
                    Usar cámara del celular
                    <input
                      type="file"
                      accept="image/jpeg, image/png"
                      capture="environment"
                      onChange={alCambiarArchivo}
                      className="hidden"
                    />
                  </label>

                  <button
                    type="button"
                    disabled={cargandoCamara}
                    onClick={activarCamara}
                    className="px-5 py-2.5 bg-olive-500 hover:bg-olive-600 disabled:bg-olive-400 text-white text-sm font-semibold rounded-lg shadow-sm hover:shadow-md transition-all duration-200"
                  >
                    {cargandoCamara ? 'Activando cámara...' : 'Activar cámara'}
                  </button>
                </div>
              ) : (
                <div className="relative w-full h-80 bg-black rounded-2xl overflow-hidden border border-olive-200 shadow-md">
                  <video
                    ref={refVideo}
                    className="w-full h-full object-cover"
                    playsInline
                    muted
                  />
                  
                  {/* Controles flotantes de la camara */}
                  <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4 px-4">
                    <button
                      type="button"
                      onClick={desactivarCamara}
                      className="p-3 bg-red-600 hover:bg-red-700 text-white rounded-full shadow-lg transition-transform hover:scale-105"
                      title="Apagar Cámara"
                    >
                      <VideoOff className="w-5 h-5" />
                    </button>
                    
                    <button
                      type="button"
                      onClick={capturarFoto}
                      className="p-4 bg-white hover:bg-olive-50 text-olive-800 rounded-full border-4 border-olive-500 shadow-lg transition-transform hover:scale-110 active:scale-95"
                      title="Tomar Foto"
                    >
                      <div className="w-6 h-6 bg-olive-600 rounded-full" />
                    </button>

                    <button
                      type="button"
                      onClick={activarCamara}
                      className="p-3 bg-olive-700 hover:bg-olive-800 text-white rounded-full shadow-lg transition-transform hover:scale-105"
                      title="Reiniciar Cámara"
                    >
                      <RefreshCw className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  )
}

export default ClsAnalisisSubirImagen
