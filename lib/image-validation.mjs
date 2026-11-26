const TIPOS_PERMITIDOS = new Set(['image/jpeg', 'image/png', 'image/webp'])

export const LIMITES_IMAGEN = Object.freeze({
  bytesMaximos: 8 * 1024 * 1024,
  anchoMinimo: 320,
  altoMinimo: 320,
  anchoMaximo: 8192,
  altoMaximo: 8192,
  pixelesMaximos: 24_000_000,
})

function dimensionesPng(buffer) {
  const firma = '89504e470d0a1a0a'
  if (buffer.length < 24 || buffer.subarray(0, 8).toString('hex') !== firma) return null
  return { mime: 'image/png', ancho: buffer.readUInt32BE(16), alto: buffer.readUInt32BE(20) }
}

function dimensionesJpeg(buffer) {
  if (buffer.length < 4 || buffer[0] !== 0xff || buffer[1] !== 0xd8) return null
  let posicion = 2
  while (posicion + 8 < buffer.length) {
    if (buffer[posicion] !== 0xff) {
      posicion += 1
      continue
    }
    const marcador = buffer[posicion + 1]
    posicion += 2
    if (marcador === 0xd8 || marcador === 0xd9) continue
    if (posicion + 2 > buffer.length) return null
    const longitud = buffer.readUInt16BE(posicion)
    if (longitud < 2 || posicion + longitud > buffer.length) return null
    const esSof = (marcador >= 0xc0 && marcador <= 0xc3) ||
      (marcador >= 0xc5 && marcador <= 0xc7) ||
      (marcador >= 0xc9 && marcador <= 0xcb) ||
      (marcador >= 0xcd && marcador <= 0xcf)
    if (esSof && longitud >= 7) {
      return {
        mime: 'image/jpeg',
        alto: buffer.readUInt16BE(posicion + 3),
        ancho: buffer.readUInt16BE(posicion + 5),
      }
    }
    posicion += longitud
  }
  return null
}

function dimensionesWebp(buffer) {
  if (buffer.length < 30 || buffer.toString('ascii', 0, 4) !== 'RIFF' || buffer.toString('ascii', 8, 12) !== 'WEBP') return null
  const tipo = buffer.toString('ascii', 12, 16)
  if (tipo === 'VP8X') {
    const ancho = 1 + buffer.readUIntLE(24, 3)
    const alto = 1 + buffer.readUIntLE(27, 3)
    return { mime: 'image/webp', ancho, alto }
  }
  if (tipo === 'VP8 ' && buffer.length >= 30 && buffer[23] === 0x9d && buffer[24] === 0x01 && buffer[25] === 0x2a) {
    return {
      mime: 'image/webp',
      ancho: buffer.readUInt16LE(26) & 0x3fff,
      alto: buffer.readUInt16LE(28) & 0x3fff,
    }
  }
  if (tipo === 'VP8L' && buffer.length >= 25 && buffer[20] === 0x2f) {
    const bits = buffer.readUInt32LE(21)
    return {
      mime: 'image/webp',
      ancho: (bits & 0x3fff) + 1,
      alto: ((bits >> 14) & 0x3fff) + 1,
    }
  }
  return null
}

export function inspeccionarImagen(buffer, mimeDeclarado, limites = LIMITES_IMAGEN) {
  if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
    throw new Error('El archivo de imagen está vacío o no se pudo decodificar.')
  }
  if (buffer.length > limites.bytesMaximos) {
    throw new Error(`La imagen supera el límite de ${Math.round(limites.bytesMaximos / 1024 / 1024)} MB.`)
  }

  const datos = dimensionesPng(buffer) || dimensionesJpeg(buffer) || dimensionesWebp(buffer)
  if (!datos || !TIPOS_PERMITIDOS.has(datos.mime)) {
    throw new Error('El contenido no es una imagen JPEG, PNG o WebP válida.')
  }
  if (mimeDeclarado && mimeDeclarado !== datos.mime) {
    throw new Error('El tipo declarado del archivo no coincide con su contenido real.')
  }
  if (datos.ancho < limites.anchoMinimo || datos.alto < limites.altoMinimo) {
    throw new Error(`La imagen debe medir al menos ${limites.anchoMinimo} × ${limites.altoMinimo} píxeles.`)
  }
  if (datos.ancho > limites.anchoMaximo || datos.alto > limites.altoMaximo || datos.ancho * datos.alto > limites.pixelesMaximos) {
    throw new Error('Las dimensiones de la imagen exceden el límite seguro de procesamiento.')
  }
  return { ...datos, bytes: buffer.length }
}

