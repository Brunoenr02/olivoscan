import test from 'node:test'
import assert from 'node:assert/strict'
import { inspeccionarImagen } from '../lib/image-validation.mjs'

function pngCabecera(ancho, alto) {
  const buffer = Buffer.alloc(33)
  Buffer.from('89504e470d0a1a0a', 'hex').copy(buffer, 0)
  buffer.writeUInt32BE(13, 8)
  buffer.write('IHDR', 12, 'ascii')
  buffer.writeUInt32BE(ancho, 16)
  buffer.writeUInt32BE(alto, 20)
  buffer[24] = 8
  buffer[25] = 2
  return buffer
}

test('acepta una cabecera PNG dentro de límites', () => {
  const resultado = inspeccionarImagen(pngCabecera(800, 600), 'image/png')
  assert.deepEqual({ mime: resultado.mime, ancho: resultado.ancho, alto: resultado.alto }, { mime: 'image/png', ancho: 800, alto: 600 })
})

test('rechaza MIME declarado que no coincide con el contenido', () => {
  assert.throws(() => inspeccionarImagen(pngCabecera(800, 600), 'image/jpeg'), /no coincide/)
})

test('rechaza dimensiones insuficientes', () => {
  assert.throws(() => inspeccionarImagen(pngCabecera(100, 100), 'image/png'), /al menos/)
})

test('rechaza datos que no son imagen', () => {
  assert.throws(() => inspeccionarImagen(Buffer.from('archivo falso'), 'image/png'), /no es una imagen/)
})

