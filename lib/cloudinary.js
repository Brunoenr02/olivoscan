import { v2 as cloudinary } from 'cloudinary'
import fs from 'fs/promises'
import path from 'path'
import { randomUUID } from 'crypto'

const CARPETA_CLOUDINARY_ANALISIS = process.env.CLOUDINARY_FOLDER || 'olivoscan-pruebas/analisis'
const tieneCredenciales = Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET)

if (tieneCredenciales) {
  cloudinary.config({ cloud_name: process.env.CLOUDINARY_CLOUD_NAME, api_key: process.env.CLOUDINARY_API_KEY, api_secret: process.env.CLOUDINARY_API_SECRET, secure: true })
}

function datosCloudinary(urlImagen) {
  if (!urlImagen?.includes('res.cloudinary.com')) return null
  try {
    const partes = urlImagen.split('/upload/')[1]?.split('/') || urlImagen.split('/authenticated/')[1]?.split('/') || []
    if (partes[0]?.match(/^s--.+--$/)) partes.shift()
    if (partes[0]?.match(/^v\d+$/)) partes.shift()
    const ruta = partes.join('/')
    const coincidencia = ruta.match(/^(.*)\.([a-zA-Z0-9]+)$/)
    return coincidencia ? { publicId: coincidencia[1], formato: coincidencia[2] } : { publicId: ruta, formato: 'jpg' }
  } catch {
    return null
  }
}

export async function subirImagen(bufferArchivo, tipoMime) {
  if (!Buffer.isBuffer(bufferArchivo) || !bufferArchivo.length) throw new Error('Buffer de imagen inválido.')
  if (tieneCredenciales) {
    const resultado = await cloudinary.uploader.upload(`data:${tipoMime};base64,${bufferArchivo.toString('base64')}`, {
      folder: CARPETA_CLOUDINARY_ANALISIS, resource_type: 'image', type: 'authenticated', overwrite: false,
    })
    return resultado.secure_url
  }
  if (process.env.NODE_ENV === 'production' || process.env.ALLOW_LOCAL_UPLOADS !== 'true') {
    throw new Error('El almacenamiento de imágenes no está configurado para este entorno.')
  }
  const extension = tipoMime === 'image/png' ? 'png' : tipoMime === 'image/webp' ? 'webp' : 'jpg'
  const nombreArchivo = `${randomUUID()}.${extension}`
  const dirUploads = path.join(process.cwd(), 'public', 'uploads')
  await fs.mkdir(dirUploads, { recursive: true })
  await fs.writeFile(path.join(dirUploads, nombreArchivo), bufferArchivo, { flag: 'wx' })
  return `/uploads/${nombreArchivo}`
}

export function crearUrlImagenTemporal(urlImagen, segundos = 900) {
  if (urlImagen?.startsWith('/uploads/')) return urlImagen
  const datos = datosCloudinary(urlImagen)
  if (!datos || !tieneCredenciales) return null
  return cloudinary.utils.private_download_url(datos.publicId, datos.formato, {
    resource_type: 'image', type: 'authenticated', expires_at: Math.floor(Date.now() / 1000) + segundos,
  })
}

export async function eliminarImagen(urlImagen) {
  const datos = datosCloudinary(urlImagen)
  if (datos && tieneCredenciales) {
    try {
      const resultado = await cloudinary.uploader.destroy(datos.publicId, { type: 'authenticated', invalidate: true })
      return ['ok', 'not found'].includes(resultado.result)
    } catch {
      return false
    }
  }
  if (urlImagen?.startsWith('/uploads/')) {
    try {
      await fs.unlink(path.join(process.cwd(), 'public', 'uploads', path.basename(urlImagen)))
      return true
    } catch (error) {
      return error?.code === 'ENOENT'
    }
  }
  return false
}
