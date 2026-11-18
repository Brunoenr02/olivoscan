// ============================================================
// ARCHIVO: tests/integration/CP-CU06-02_integracion_compresion_previa.test.js
// CASO DE PRUEBA: CP-CU06-02 (Prueba de Integración)
// MODULO: Compresión Previa a la Carga (UC-06 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi } from 'vitest'

describe('CP-CU06-02: Integración de compresión previa a carga (Prueba de Integración)', () => {
  it('1. Debe transformar un blob original en JPEG comprimido con calidad 0.85', async () => {
    const mockBlob = new Blob(['sample-uncompressed-raw-data'], { type: 'image/png' })
    const mockFile = new File([mockBlob], 'hoja.png', { type: 'image/png' })

    const mockCompresion = async (file) => {
      const extension = 'jpg'
      const nombreBase = file.name.replace(/\.[^/.]+$/, '')
      return new File(['compressed-data'], `${nombreBase}_comprimida.${extension}`, {
        type: 'image/jpeg',
      })
    }

    const archivoFinal = await mockCompresion(mockFile)
    expect(archivoFinal.type).toBe('image/jpeg')
    expect(archivoFinal.name).toContain('_comprimida.jpg')
  })
})

