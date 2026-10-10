// ============================================================
// ARCHIVO: tests/integration/CP-CU14-02_integracion_pdf.test.js
// CASO DE PRUEBA: CP-CU14-02 (Prueba de Integración)
// MODULO: Reportabilidad y Exportación PDF (UC-14 / RF-006)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generarPDF } from '@/lib/pdf'
import { jsPDF } from 'jspdf'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

let ultimoBufferGenerado = null
let totalReportesGuardados = 0

vi.mock('jspdf', async () => {
  const actual = await vi.importActual('jspdf')
  return {
    ...actual,
    jsPDF: class MockJsPDF extends actual.jsPDF {
      constructor(...args) {
        super(...args)
        this.save = (nombre) => {
          totalReportesGuardados++
          ultimoBufferGenerado = this.output('arraybuffer')
          return this
        }
      }
    },
  }
})

describe('CP-CU14-02: Integración de datos e imágenes en el PDF (Prueba de Integración)', () => {

  beforeEach(() => {
    ultimoBufferGenerado = null
    totalReportesGuardados = 0
  })

  it('1. Debe generar un documento PDF íntegro a partir de datos del subsistema de diagnósticos', async () => {
    const diagnostico = MOCK_DIAGNOSTICOS_BASE[0] // Mosca del olivo, severidad grave
    const resultado = await generarPDF(diagnostico, 'Bruno Enrique Ancco')

    expect(resultado).toBe(true)
    expect(ultimoBufferGenerado).toBeDefined()
    expect(ultimoBufferGenerado.byteLength).toBeGreaterThan(1500)

    // Verificar cabecera mágica estándar de PDF (%PDF-)
    const uint8 = new Uint8Array(ultimoBufferGenerado)
    const cabecera = String.fromCharCode(...uint8.slice(0, 5))
    expect(cabecera).toBe('%PDF-')

    // Verificar finalización de archivo PDF (%%EOF)
    const cola = String.fromCharCode(...uint8.slice(uint8.length - 20))
    expect(cola).toContain('%%EOF')
  })

  it('2. Debe procesar diagnósticos múltiples del agricultor manteniendo la consistencia de cada reporte', async () => {
    for (const diag of MOCK_DIAGNOSTICOS_BASE) {
      const exito = await generarPDF(diag, 'Agricultor Titular')
      expect(exito).toBe(true)
    }
    expect(totalReportesGuardados).toBe(MOCK_DIAGNOSTICOS_BASE.length)
  })

  it('3. Debe preservar la integridad estructural del PDF con imágenes simuladas de Cloudinary', async () => {
    const diagConImagen = {
      ...MOCK_DIAGNOSTICOS_BASE[1],
      imagen_url: 'https://res.cloudinary.com/olivoscan/image/upload/v12345/hoja_olivo_repilo.jpg',
    }

    const res = await generarPDF(diagConImagen, 'Augusto Rivera')
    expect(res).toBe(true)
    expect(ultimoBufferGenerado).toBeDefined()
    expect(ultimoBufferGenerado.byteLength).toBeGreaterThan(2000)
  })
})
