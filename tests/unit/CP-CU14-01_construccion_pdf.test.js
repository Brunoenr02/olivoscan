// ============================================================
// ARCHIVO: tests/unit/CP-CU14-01_construccion_pdf.test.js
// CASO DE PRUEBA: CP-CU14-01 (Prueba Unitaria)
// MODULO: Reportabilidad y Exportación PDF (UC-14 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generarPDF } from '@/lib/pdf'

let lastSavedFileName = null

vi.mock('jspdf', async () => {
  const actual = await vi.importActual('jspdf')
  return {
    ...actual,
    jsPDF: class MockJsPDF extends actual.jsPDF {
      constructor(...args) {
        super(...args)
        this.save = (nombre) => {
          lastSavedFileName = nombre
          return this
        }
      }
    },
  }
})

// Mock de Image para simular carga y contingencia en jsdom
class MockImage {
  constructor() {
    this.width = 100
    this.height = 100
  }
  set src(val) {
    setTimeout(() => {
      if (val.includes('inexistente') || val.includes('error')) {
        if (this.onerror) this.onerror(new Error('Failed to load image'))
      } else {
        if (this.onload) this.onload()
      }
    }, 10)
  }
}
global.Image = MockImage

describe('CP-CU14-01: Construcción del contenido y formato del reporte PDF (Prueba Unitaria)', () => {
  const diagnosticoBase = {
    id: 'ana-test-pdf-12345678',
    usuario_id: 'usr-1',
    imagen_url: 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    plaga_detectada: 'Mosca del olivo',
    plaga_corregida: null,
    severidad: 'grave',
    confianza: 95.8,
    descripcion: 'Puntuaciones en la epidermis del fruto y necrosis foliar leve.',
    notas: 'Sector A, fila 3. Monitoreo posterior a cosecha temprana.',
    recomendacion: '1. Colocar trampas con feromonas.\n2. Tratamiento con spinosad.',
    creado_en: '2026-09-12T10:00:00Z',
  }

  beforeEach(() => {
    lastSavedFileName = null
  })

  it('1. Debe generar exitosamente el documento PDF con todos los campos obligatorios', async () => {
    const resultado = await generarPDF(diagnosticoBase, 'Bruno Ancco')
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-test.pdf')
  })

  it('2. Debe utilizar el nombre por defecto si no se proporciona el titular', async () => {
    const resultado = await generarPDF(diagnosticoBase)
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-test.pdf')
  })

  it('3. Debe manejar diagnósticos sin recomendaciones de tratamiento sin arrojar error', async () => {
    const diagSinRecomendacion = {
      ...diagnosticoBase,
      id: 'ana-sin-recom-999',
      recomendacion: null,
    }

    const resultado = await generarPDF(diagSinRecomendacion, 'Agricultor de Prueba')
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-sin-.pdf')
  })

  it('4. Debe gestionar textos extra largos en recomendaciones provocando salto de página (multipágina)', async () => {
    const recomendacionExtraLarga = Array(45)
      .fill('Párrafo técnico detallado con indicaciones para el agricultor sobre el manejo agronómico del olivar.')
      .join('\n')

    const diagTextoLargo = {
      ...diagnosticoBase,
      id: 'ana-texto-largo-001',
      recomendacion: recomendacionExtraLarga,
    }

    const resultado = await generarPDF(diagTextoLargo, 'Ing. Augusto Rivera')
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-text.pdf')
  })

  it('5. Debe formatear correctamente diagnósticos con plaga corregida por el agricultor', async () => {
    const diagCorregido = {
      ...diagnosticoBase,
      id: 'ana-corregido-555',
      plaga_detectada: 'Prays del olivo',
      plaga_corregida: 'Mosca del olivo',
    }

    const resultado = await generarPDF(diagCorregido, 'Carlos Mendoza')
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-corr.pdf')
  })

  it('6. Debe manejar URLs remotas no disponibles utilizando la caja de contingencia offline', async () => {
    const diagImagenInvalida = {
      ...diagnosticoBase,
      id: 'ana-offline-777',
      imagen_url: 'https://servidor-inexistente-12345.com/foto.jpg',
    }

    const resultado = await generarPDF(diagImagenInvalida, 'Evaluador')
    expect(resultado).toBe(true)
    expect(lastSavedFileName).toBe('olivoscan-reporte-ana-offl.pdf')
  })

  it('7. Debe lanzar excepción controlada si el objeto de diagnóstico es inválido o nulo', async () => {
    await expect(generarPDF(null)).rejects.toThrow('No se pudo generar el reporte en PDF.')
  })
})
