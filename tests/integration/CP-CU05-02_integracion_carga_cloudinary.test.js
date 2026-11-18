// ============================================================
// ARCHIVO: tests/integration/CP-CU05-02_integracion_carga_cloudinary.test.js
// CASO DE PRUEBA: CP-CU05-02 (Prueba de Integración)
// MODULO: Carga de Imágenes a Storage (UC-05 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { subirImagen } from '@/lib/cloudinary'
import { v2 as cloudinary } from 'cloudinary'

vi.mock('cloudinary', () => ({
  v2: {
    config: vi.fn(),
    uploader: {
      upload: vi.fn(),
      destroy: vi.fn(),
    },
  },
}))

describe('CP-CU05-02: Integración de carga de imagen con Cloudinary / Storage (Prueba de Integración)', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('1. Debe rechazar la invocación si el buffer binario es inválido o nulo', async () => {
    await expect(subirImagen(null, 'image/jpeg')).rejects.toThrow(
      'Buffer de imagen no proporcionado o inválido.'
    )
    await expect(subirImagen('no-es-un-buffer', 'image/jpeg')).rejects.toThrow(
      'Buffer de imagen no proporcionado o inválido.'
    )
  })

  it('2. Debe procesar un buffer válido y retornar la URL segura de Cloudinary', async () => {
    const mockSecureUrl = 'https://res.cloudinary.com/olivoscan/image/upload/v1/analisis/hoja123.jpg'
    cloudinary.uploader.upload.mockResolvedValueOnce({
      secure_url: mockSecureUrl,
      public_id: 'olivoscan/analisis/hoja123',
    })

    const bufferTest = Buffer.from('mock-leaf-pixel-data')
    const urlResultado = await subirImagen(bufferTest, 'image/jpeg')

    expect(cloudinary.uploader.upload).toHaveBeenCalled()
    expect(urlResultado).toBe(mockSecureUrl)
  })

  it('3. Debe capturar y propagar errores cuando el servicio de almacenamiento falla', async () => {
    cloudinary.uploader.upload.mockRejectedValueOnce(new Error('Cloudinary quota exceeded'))

    const bufferTest = Buffer.from('mock-leaf-pixel-data')
    await expect(subirImagen(bufferTest, 'image/jpeg')).rejects.toThrow('Cloudinary quota exceeded')
  })
})

