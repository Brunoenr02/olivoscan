// ============================================================
// NOMBRE OBJETO: lib/cloudinary.js
// FECHA CREACION: 2026-08-31
// PROPIETARIO: Equipo de Desarrollo OlivoScan
// REQUERIMIENTO: RF-01 (Interfaz de captura y subida de imagen)
// DESCRIPCION: Módulo utilitario de servicio para la carga y eliminación
//              de imágenes en el almacenamiento en la nube de Cloudinary,
//              con sistema de persistencia local en public/uploads como fallback.
// ============================================================

import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs/promises'
import path from 'path'

// Verificar si se cuenta con las credenciales de Cloudinary configuradas
const tieneCredenciales =
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET

if (tieneCredenciales) {
  // Configurar el SDK de Cloudinary
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  })
}

// Funcion que sube un buffer de imagen a Cloudinary, o lo guarda localmente como fallback
// Recibe el buffer del archivo de imagen y su tipo MIME (p. ej. 'image/jpeg')
// Devuelve la URL publica de la imagen subida
export async function subirImagen(fileBuffer, mimeType) {
  try {
    if (tieneCredenciales) {
      // Subir directamente a Cloudinary convirtiendo el buffer a Data URI
      const base64Data = fileBuffer.toString('base64')
      const fileUri = `data:${mimeType};base64,${base64Data}`
      
      const objResultado = await cloudinary.uploader.upload(fileUri, {
        folder: 'olivoscan/analisis',
      })
      
      return objResultado.secure_url
    } else {
      // Fallback: Guardar de manera local en public/uploads
      console.warn('Advertencia: Sin credenciales de Cloudinary en .env.local. Usando almacenamiento local fallback.')
      
      // Generar un nombre unico para el archivo
      const nombreUnico = `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`
      const extension = mimeType.split('/')[1] || 'jpg'
      const nombreArchivo = `${nombreUnico}.${extension}`
      
      // Ruta absoluta de la carpeta de uploads dentro de public
      const dirUploads = path.join(process.cwd(), 'public', 'uploads')
      
      // Crear el directorio recursivamente si no existe
      await fs.mkdir(dirUploads, { recursive: true })
      
      // Guardar el archivo en el sistema de archivos local
      const pathCompleto = path.join(dirUploads, nombreArchivo)
      await fs.writeFile(pathCompleto, fileBuffer)
      
      // Retornar la ruta relativa servida por Next.js desde public
      return `/uploads/${nombreArchivo}`
    }
  } catch (error) {
    console.error('Error al subir la imagen en lib/cloudinary:', error)
    throw new Error('No se pudo procesar y almacenar la imagen subida.')
  }
}

// Funcion interna para extraer el Public ID de una URL de Cloudinary
// Recibe la URL completa de la imagen
// Retorna el Public ID (con carpetas incluidas) o null si no es una URL valida
function obtenerPublicId(urlImagen) {
  if (!urlImagen || !urlImagen.includes('res.cloudinary.com')) return null

  try {
    // Dividir la URL por '/upload/' para aislar la ruta del archivo
    const partesUpload = urlImagen.split('/upload/')
    if (partesUpload.length < 2) return null

    // Descartar la version del archivo (p. ej. 'v1779411516/')
    let rutaConVersion = partesUpload[1]
    const partesRuta = rutaConVersion.split('/')
    if (partesRuta[0].startsWith('v') && !isNaN(partesRuta[0].substring(1))) {
      partesRuta.shift()
    }

    // Volver a unir y eliminar la extension (.jpg, .png, etc.)
    const rutaCompleta = partesRuta.join('/')
    const ultimoPunto = rutaCompleta.lastIndexOf('.')
    if (ultimoPunto !== -1) {
      return rutaCompleta.substring(0, ultimoPunto)
    }
    return rutaCompleta
  } catch (error) {
    console.error('Error al extraer el Public ID de Cloudinary:', error)
    return null
  }
}

// Funcion que elimina una imagen de Cloudinary a partir de su URL
// Recibe la URL completa de la imagen a eliminar
// Devuelve true si se elimino correctamente, o false si fallo o no aplica
export async function eliminarImagen(urlImagen) {
  try {
    if (!tieneCredenciales) {
      console.warn('Advertencia: Sin credenciales de Cloudinary. Omitiendo eliminacion fisica.')
      return false
    }

    const publicId = obtenerPublicId(urlImagen)
    if (!publicId) {
      console.warn('Advertencia: URL no valida para eliminar en Cloudinary:', urlImagen)
      return false
    }

    // Invocar el SDK de Cloudinary para destruir la imagen
    const objResultado = await cloudinary.uploader.destroy(publicId)
    return objResultado.result === 'ok'
  } catch (error) {
    console.error('Error al eliminar la imagen en lib/cloudinary:', error)
    return false
  }
}
