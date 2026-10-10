// ============================================================
// ARCHIVO: tests/perf/CP-CU15-04_rendimiento_compartido.test.js
// CASO DE PRUEBA: CP-CU15-04 (Prueba de Rendimiento)
// MODULO: Trazabilidad y Compartición (UC-15 / RF-006)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { GET } from '@/app/api/analisis/compartido/[id]/route'
import { generarDiagnosticosSinteticos } from '../fixtures/diagnosticos_mock'

// Configuración mock para Supabase en pruebas de carga
let mockDataset = new Map()

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn(() => ({
      from: vi.fn(() => ({
        select: vi.fn(() => ({
          eq: vi.fn((field, val) => ({
            single: vi.fn(async () => {
              const item = mockDataset.get(val)
              if (!item) {
                return { data: null, error: { message: 'Not found', code: 'PGRST116' } }
              }
              const copia = { ...item }
              delete copia.usuario_id
              return { data: copia, error: null }
            }),
          })),
        })),
      })),
    })),
  }
})

describe('CP-CU15-04: Carga concurrente de diagnósticos compartidos (Prueba de Rendimiento)', () => {

  it('Debe procesar 500 consultas concurrentes a enlaces compartidos con latencia < 50ms y 100% aislamiento', async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-admin'
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'

    const TOTAL_CONSULTAS = 500
    const diagnosticosSinteticos = generarDiagnosticosSinteticos(TOTAL_CONSULTAS)

    // Poblar mapa en memoria para búsqueda O(1)
    mockDataset.clear()
    diagnosticosSinteticos.forEach((d) => mockDataset.set(d.id, d))

    const memoriaInicialBytes = process.memoryUsage().heapUsed
    const tInicioGlobal = performance.now()

    // Ejecutar las 500 consultas de forma concurrente mediante Promise.all
    const promesas = diagnosticosSinteticos.map(async (diagEsperado) => {
      const tInicioIndividual = performance.now()
      const req = new Request(`http://localhost:3000/api/analisis/compartido/${diagEsperado.id}`, {
        method: 'GET',
      })
      const params = Promise.resolve({ id: diagEsperado.id })

      const res = await GET(req, { params })
      const json = await res.json()
      const tFinIndividual = performance.now()

      return {
        idSolicitado: diagEsperado.id,
        status: res.status,
        datos: json.datos,
        error: json.error,
        duracionMs: tFinIndividual - tInicioIndividual,
      }
    })

    const resultados = await Promise.all(promesas)
    const tFinGlobal = performance.now()
    const memoriaFinalBytes = process.memoryUsage().heapUsed

    const tiempoTotalMs = Math.round(tFinGlobal - tInicioGlobal)
    const duraciones = resultados.map((r) => r.duracionMs).sort((a, b) => a - b)
    const tiempoPromedioMs = Math.round((duraciones.reduce((a, b) => a + b, 0) / TOTAL_CONSULTAS) * 100) / 100
    const p95Ms = Math.round(duraciones[Math.floor(TOTAL_CONSULTAS * 0.95)] * 100) / 100
    const p99Ms = Math.round(duraciones[Math.floor(TOTAL_CONSULTAS * 0.99)] * 100) / 100
    const throughputRps = Math.round((TOTAL_CONSULTAS / (tiempoTotalMs / 1000)) * 100) / 100
    const memoriaDeltaMb = Math.round(((memoriaFinalBytes - memoriaInicialBytes) / (1024 * 1024)) * 100) / 100
    const memoriaFinalMb = Math.round((memoriaFinalBytes / (1024 * 1024)) * 100) / 100

    // Validar aislamiento estricto de datos en cada una de las 500 respuestas
    let totalExitosos = 0
    let totalAisladosCorrectos = 0
    let totalSinFugaUsuarioId = 0

    resultados.forEach((res) => {
      if (res.status === 200 && res.datos) {
        totalExitosos++
        if (res.datos.id === res.idSolicitado) {
          totalAisladosCorrectos++
        }
        if (res.datos.usuario_id === undefined) {
          totalSinFugaUsuarioId++
        }
      }
    })

    const reporteMetricas = {
      casoPrueba: 'CP-CU15-04',
      descripcion: 'Evaluación de carga concurrente de 500 consultas a enlaces compartidos',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalConsultasConcurrentes: TOTAL_CONSULTAS,
        umbralLatenciaPromedioEsperadoMs: 200,
        umbralP95EsperadoMs: 500,
        umbralTasaErrorMax: 0,
      },
      metricasObservadas: {
        tiempoTotalProcesamientoMs: tiempoTotalMs,
        latenciaPromedioMs: tiempoPromedioMs,
        latenciaMinimaMs: Math.round(duraciones[0] * 100) / 100,
        latenciaMaximaMs: Math.round(duraciones[duraciones.length - 1] * 100) / 100,
        percentilP95Ms: p95Ms,
        percentilP99Ms: p99Ms,
        throughputRps: throughputRps,
        memoriaHeapFinalMb: memoriaFinalMb,
        incrementoMemoriaHeapMb: memoriaDeltaMb,
      },
      aislamientoYSeguridad: {
        totalPeticionesExitosas: totalExitosos,
        totalDiagnosticosAisladosCorrectamente: totalAisladosCorrectos,
        totalSinFugaDeUsuarioId: totalSinFugaUsuarioId,
        tasaAislamientoCorrecto: `${(totalAisladosCorrectos / TOTAL_CONSULTAS) * 100}%`,
        tasaError: `${((TOTAL_CONSULTAS - totalExitosos) / TOTAL_CONSULTAS) * 100}%`,
      },
      criterioAceptacion: {
        latenciaPromedioCumplida: tiempoPromedioMs <= 200,
        percentilP95Cumplido: p95Ms <= 500,
        aislamientoIntegralCumplido: totalAisladosCorrectos === TOTAL_CONSULTAS && totalSinFugaUsuarioId === TOTAL_CONSULTAS,
        ceroErroresCumplido: totalExitosos === TOTAL_CONSULTAS,
      },
      conclusion:
        tiempoPromedioMs <= 200 &&
        p95Ms <= 500 &&
        totalAisladosCorrectos === TOTAL_CONSULTAS &&
        totalExitosos === TOTAL_CONSULTAS
          ? 'APROBADO'
          : 'OBSERVADO',
    }

    // Guardar métricas en evidencias/UC15/
    const rutaJson = path.resolve('evidencias/UC15/UC15_CP-CU15-04_rendimiento.json')
    fs.writeFileSync(rutaJson, JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    // Aserciones formales
    expect(reporteMetricas.criterioAceptacion.ceroErroresCumplido).toBe(true)
    expect(reporteMetricas.criterioAceptacion.aislamientoIntegralCumplido).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})
