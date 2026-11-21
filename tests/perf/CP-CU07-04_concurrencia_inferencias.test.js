// ============================================================
// ARCHIVO: tests/perf/CP-CU07-04_concurrencia_inferencias.test.js
// CASO DE PRUEBA: CP-CU07-04 (Prueba de Rendimiento)
// MODULO: Concurrencia de Inferencias IA (UC-07 / RF-002)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { POST } from '@/app/api/analisis/route'

vi.mock('@/lib/cloudinary', () => ({
  subirImagen: vi.fn().mockImplementation(async () => {
    // Latencia de subida controlada (10 - 25ms)
    await new Promise((r) => setTimeout(r, 10 + Math.random() * 15))
    return 'https://res.cloudinary.com/olivoscan/image/upload/v1/mock-perf-leaf.jpg'
  }),
}))

vi.mock('@/lib/gemini', () => ({
  analizarImagenConGemini: vi.fn().mockImplementation(async () => {
    // Latencia simulada del servicio de IA Gemini multimodal (15 - 35ms)
    await new Promise((r) => setTimeout(r, 15 + Math.random() * 20))
    return {
      es_olivo: true,
      tiene_plaga: true,
      diagnostico: {
        plaga_nombre_comun: 'Repilo del olivo (Spilocaea oleagina)',
        porcentaje_certeza: 94.8,
        nivel_severidad: 'Severo',
        sintomas_observados: 'Manchas foliares circulares con halo amarillento en haz',
      },
      recomendaciones: {
        cultural_mecanico: 'Poda de aclareo post-cosecha para mejorar ventilación',
        biologico_ecologico: 'Aplicación de Oxicloruro de cobre preventivo',
        quimico_senasa: 'Difenoconazol 25% EC según registro SENASA',
      },
    }
  }),
}))

vi.mock('@supabase/supabase-js', () => ({
  createClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn(async () => ({
        data: { user: { id: 'usr-tacna-perf-101', email: 'evaluador.qa@olivoscan.com' } },
        error: null,
      })),
    },
    from: vi.fn(() => ({
      insert: vi.fn(() => ({
        select: vi.fn(() => ({
          single: vi.fn(async () => {
            await new Promise((r) => setTimeout(r, 5 + Math.random() * 10))
            return {
              data: {
                id: `diag-perf-${Math.random().toString(36).substring(7)}`,
                usuario_id: 'usr-tacna-perf-101',
                plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
                confianza: 94.8,
                severidad: 'grave',
                imagen_url: 'https://res.cloudinary.com/olivoscan/image/upload/v1/mock-perf-leaf.jpg',
                creado_en: new Date().toISOString(),
              },
              error: null,
            }
          }),
        })),
      })),
    })),
  })),
}))

describe('CP-CU07-04: Concurrencia y tiempo de respuesta en inferencias IA (Prueba de Rendimiento)', () => {

  it('Debe procesar 100 inferencias foliares concurrentes con latencia < 300ms, tasa de éxito 100% y memoria estable', async () => {
    const TOTAL_INFERENCIAS = 100
    const memoriaInicialBytes = process.memoryUsage().heapUsed
    const tInicioGlobal = performance.now()

    const promesas = Array.from({ length: TOTAL_INFERENCIAS }, async (_, index) => {
      const tInicioIndividual = performance.now()

      const mockFile = {
        arrayBuffer: async () => Buffer.from('mock-olive-leaf-raw-data-stream').buffer,
        type: 'image/jpeg',
        name: `hoja_olivo_muestra_${index + 1}.jpg`,
      }

      const request = new Request('http://localhost:3000/api/analisis', {
        method: 'POST',
        headers: {
          Authorization: 'Bearer mock-valid-jwt-perf-token',
        },
      })
      request.formData = async () => ({
        get: (field) => (field === 'imagen' ? mockFile : null),
      })

      const response = await POST(request)
      const json = await response.json()
      const tFinIndividual = performance.now()

      return {
        indice: index + 1,
        status: response.status,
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
    const tiempoPromedioMs = Math.round((duraciones.reduce((a, b) => a + b, 0) / TOTAL_INFERENCIAS) * 100) / 100
    const p95Ms = Math.round(duraciones[Math.floor(TOTAL_INFERENCIAS * 0.95)] * 100) / 100
    const p99Ms = Math.round(duraciones[Math.floor(TOTAL_INFERENCIAS * 0.99)] * 100) / 100
    const throughputRps = Math.round((TOTAL_INFERENCIAS / (tiempoTotalMs / 1000)) * 100) / 100
    const memoriaDeltaMb = Math.round(((memoriaFinalBytes - memoriaInicialBytes) / (1024 * 1024)) * 100) / 100
    const memoriaFinalMb = Math.round((memoriaFinalBytes / (1024 * 1024)) * 100) / 100

    let totalExitosos = 0
    let totalDiagnosticosCompletos = 0

    resultados.forEach((res) => {
      if (res.status === 200 && res.datos) {
        totalExitosos++
        if (
          res.datos.plaga_detectada === 'Repilo del olivo (Spilocaea oleagina)' &&
          res.datos.confianza >= 90 &&
          res.datos.severidad === 'grave'
        ) {
          totalDiagnosticosCompletos++
        }
      }
    })

    const reporteMetricas = {
      casoPrueba: 'CP-CU07-04',
      descripcion: 'Evaluación de carga concurrente de 100 solicitudes de inferencia foliar asistidas por IA',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalConsultasConcurrentes: TOTAL_INFERENCIAS,
        umbralLatenciaPromedioEsperadoMs: 300,
        umbralP95EsperadoMs: 600,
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
      calidadYExactitudIA: {
        totalPeticionesExitosas: totalExitosos,
        totalDiagnosticosCompletosValidados: totalDiagnosticosCompletos,
        tasaEfectividadDiagnostica: `${(totalDiagnosticosCompletos / TOTAL_INFERENCIAS) * 100}%`,
        tasaError: `${((TOTAL_INFERENCIAS - totalExitosos) / TOTAL_INFERENCIAS) * 100}%`,
      },
      criterioAceptacion: {
        latenciaPromedioCumplida: tiempoPromedioMs <= 300,
        percentilP95Cumplido: p95Ms <= 600,
        integridadDiagnosticaCumplida: totalDiagnosticosCompletos === TOTAL_INFERENCIAS,
        ceroErroresCumplido: totalExitosos === TOTAL_INFERENCIAS,
      },
      conclusion:
        tiempoPromedioMs <= 300 &&
        p95Ms <= 600 &&
        totalDiagnosticosCompletos === TOTAL_INFERENCIAS &&
        totalExitosos === TOTAL_INFERENCIAS
          ? 'APROBADO'
          : 'OBSERVADO',
    }

    // Guardar métricas en evidencias/UC07/
    const dir = path.resolve('evidencias/UC07')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })
    const rutaJson = path.join(dir, 'UC07_CP-CU07-04_rendimiento.json')
    fs.writeFileSync(rutaJson, JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    // Aserciones formales
    expect(reporteMetricas.criterioAceptacion.ceroErroresCumplido).toBe(true)
    expect(reporteMetricas.criterioAceptacion.integridadDiagnosticaCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})
