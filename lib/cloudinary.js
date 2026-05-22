// ============================================================
// ARCHIVO: lib/cloudinary.js
// MODULO: Base
// DESCRIPCION: Modulo para la subida de imagenes a Cloudinary.
//              Implementa un fallback de almacenamiento local en la
//              carpeta public/uploads para desarrollo cuando no hay credenciales.
// SPRINT: 2
// RF: RF-001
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
