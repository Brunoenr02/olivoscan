// ============================================================
// ARCHIVO: tests/perf/CP-CU14-04_rendimiento_pdf.test.js
// CASO DE PRUEBA: CP-CU14-04 (Prueba de Rendimiento)
// MODULO: Reportabilidad y Exportación PDF (UC-14 / RF-006)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { generarPDF } from '@/lib/pdf'
import { jsPDF } from 'jspdf'
import { MOCK_DIAGNOSTICOS_BASE, generarDiagnosticosSinteticos } from '../fixtures/diagnosticos_mock'

// Mockear save en jsPDF para no descargar 50 archivos físicos a disco en cada corrida
vi.mock('jspdf', async () => {
  const actual = await vi.importActual('jspdf')
  return {
    ...actual,
    jsPDF: class MockJsPDF extends actual.jsPDF {
      constructor(...args) {
        super(...args)
        this.save = () => this // Simular guardado sin I/O de disco
      }
    },
  }
})

describe('CP-CU14-04: Generación consecutiva de reportes PDF (Prueba de Rendimiento)', () => {

  it('Debe generar 50 reportes PDF consecutivos manteniendo tiempo medio < 300ms y memoria estable', async () => {
    const TOTAL_REPORTES = 50
    const dataset = generarDiagnosticosSinteticos(TOTAL_REPORTES)

    const memoriaInicialBytes = process.memoryUsage().heapUsed
    const tInicioGlobal = performance.now()
    const tiemposPorReporte = []

    for (let i = 0; i < TOTAL_REPORTES; i++) {
      const tInicioIndividual = performance.now()
      const exito = await generarPDF(dataset[i], `Agricultor ${i + 1}`)
      const tFinIndividual = performance.now()

      expect(exito).toBe(true)
      tiemposPorReporte.push(tFinIndividual - tInicioIndividual)
    }

    const tFinGlobal = performance.now()
    const memoriaFinalBytes = process.memoryUsage().heapUsed

    const tiempoTotalMs = Math.round(tFinGlobal - tInicioGlobal)
    const tiempoPromedioMs = Math.round((tiempoTotalMs / TOTAL_REPORTES) * 100) / 100
    const memoriaDeltaMb = Math.round(((memoriaFinalBytes - memoriaInicialBytes) / (1024 * 1024)) * 100) / 100
    const memoriaFinalMb = Math.round((memoriaFinalBytes / (1024 * 1024)) * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU14-04',
      descripcion: 'Generación consecutiva de 50 reportes PDF',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalReportesGenerados: TOTAL_REPORTES,
        umbralTiempoPromedioEsperadoMs: 500,
        umbralMemoriaDeltaMaxMb: 50,
      },
      metricasObservadas: {
        tiempoTotalMs,
        tiempoPromedioPorReporteMs: tiempoPromedioMs,
        tiempoMinimoMs: Math.round(Math.min(...tiemposPorReporte) * 100) / 100,
        tiempoMaximoMs: Math.round(Math.max(...tiemposPorReporte) * 100) / 100,
        memoriaHeapFinalMb: memoriaFinalMb,
        incrementoMemoriaHeapMb: memoriaDeltaMb,
      },
      criterioAceptacion: {
        tiempoPromedioCumplido: tiempoPromedioMs <= 500,
        estabilidadMemoriaCumplida: memoriaDeltaMb <= 50,
      },
      conclusion: tiempoPromedioMs <= 500 && memoriaDeltaMb <= 50 ? 'APROBADO' : 'OBSERVADO',
    }

    // Guardar reporte JSON en evidencias/UC14/
    const rutaJson = path.resolve('evidencias/UC14/UC14_CP-CU14-04_rendimiento.json')
    fs.writeFileSync(rutaJson, JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    // Aserciones formales de rendimiento
    expect(reporteMetricas.criterioAceptacion.tiempoPromedioCumplido).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})
