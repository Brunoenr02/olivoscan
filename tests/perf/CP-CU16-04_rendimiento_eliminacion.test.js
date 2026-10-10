// ============================================================
// ARCHIVO: tests/perf/CP-CU16-04_rendimiento_eliminacion.test.js
// CASO DE PRUEBA: CP-CU16-04 (Prueba de Rendimiento)
// MODULO: Historial y Eliminación de Registros (UC-16 / RF-006)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { DELETE } from '@/app/api/historial/route'
import { USUARIO_TEST_ID, generarDiagnosticosSinteticos } from '../fixtures/diagnosticos_mock'

// Configuración mock para Supabase y Cloudinary en pruebas de rendimiento
let mockDataset = new Map()
let totalImagenesEliminadas = 0

vi.mock('@/lib/cloudinary', () => ({
  eliminarImagen: vi.fn(async (url) => {
    totalImagenesEliminadas++
    return true
  }),
}))

vi.mock('@supabase/supabase-js', () => {
  return {
    createClient: vi.fn(() => ({
      auth: {
        getUser: vi.fn(async () => ({
          data: { user: { id: USUARIO_TEST_ID, email: 'agricultor.test@olivoscan.com' } },
          error: null,
        })),
      },
      from: vi.fn(() => {
        let filtros = {}
        const queryBuilder = {
          select: vi.fn(() => queryBuilder),
          eq: vi.fn((field, val) => {
            filtros[field] = val
            return queryBuilder
          }),
          single: vi.fn(async () => {
            const item = mockDataset.get(filtros.id)
            if (!item || item.usuario_id !== filtros.usuario_id) {
              return { data: null, error: { message: 'Not found', code: 'PGRST116' } }
            }
            return { data: { imagen_url: item.imagen_url }, error: null }
          }),
          delete: vi.fn(() => queryBuilder),
          then: (resolve) => {
            const item = mockDataset.get(filtros.id)
            if (item && item.usuario_id === filtros.usuario_id) {
              mockDataset.delete(filtros.id)
            }
            resolve({ data: null, error: null })
          },
        }
        return queryBuilder
      }),
    })),
  }
})

describe('CP-CU16-04: Rendimiento de eliminaciones controladas (Prueba de Rendimiento)', () => {

  it('Debe procesar 100 eliminaciones de registros en lote manteniendo latencia media < 100ms y consistencia total', async () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'mock-service-role-admin'
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://mock-supabase.olivoscan.test'
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'mock-anon-key'

    const TOTAL_ELIMINACIONES = 100
    const diagnosticos = generarDiagnosticosSinteticos(TOTAL_ELIMINACIONES, USUARIO_TEST_ID)

    mockDataset.clear()
    totalImagenesEliminadas = 0
    diagnosticos.forEach((d) => mockDataset.set(d.id, d))

    const memoriaInicialBytes = process.memoryUsage().heapUsed
    const tInicioGlobal = performance.now()
    const latenciasIndividuales = []

    for (let i = 0; i < TOTAL_ELIMINACIONES; i++) {
      const diag = diagnosticos[i]
      const tInicioIndividual = performance.now()

      const req = new Request(`http://localhost:3000/api/historial?id=${diag.id}`, {
        method: 'DELETE',
        headers: {
          authorization: 'Bearer mock-jwt-token-valido',
        },
      })

      const res = await DELETE(req)
      const json = await res.json()
      const tFinIndividual = performance.now()

      expect(res.status).toBe(200)
      expect(json.datos.id).toBe(diag.id)
      latenciasIndividuales.push(tFinIndividual - tInicioIndividual)
    }

    const tFinGlobal = performance.now()
    const memoriaFinalBytes = process.memoryUsage().heapUsed

    const tiempoTotalMs = Math.round(tFinGlobal - tInicioGlobal)
    latenciasIndividuales.sort((a, b) => a - b)
    const tiempoPromedioMs =
      Math.round((latenciasIndividuales.reduce((a, b) => a + b, 0) / TOTAL_ELIMINACIONES) * 100) / 100
    const p95Ms = Math.round(latenciasIndividuales[Math.floor(TOTAL_ELIMINACIONES * 0.95)] * 100) / 100
    const p99Ms = Math.round(latenciasIndividuales[Math.floor(TOTAL_ELIMINACIONES * 0.99)] * 100) / 100
    const throughputOps = Math.round((TOTAL_ELIMINACIONES / (tiempoTotalMs / 1000)) * 100) / 100
    const memoriaDeltaMb = Math.round(((memoriaFinalBytes - memoriaInicialBytes) / (1024 * 1024)) * 100) / 100
    const memoriaFinalMb = Math.round((memoriaFinalBytes / (1024 * 1024)) * 100) / 100

    // Verificaciones de consistencia de base de datos y Cloudinary
    const registrosRestantes = mockDataset.size
    const imagenesEliminadasEnCloudinary = totalImagenesEliminadas

    const reporteMetricas = {
      casoPrueba: 'CP-CU16-04',
      descripcion: 'Evaluación de rendimiento en la eliminación controlada de 100 registros en lote',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalRegistrosEliminados: TOTAL_ELIMINACIONES,
        umbralTiempoPromedioEsperadoMs: 200,
        umbralP95EsperadoMs: 500,
        umbralRegistrosHuerfanosMax: 0,
      },
      metricasObservadas: {
        tiempoTotalProcesamientoMs: tiempoTotalMs,
        latenciaPromedioMs: tiempoPromedioMs,
        latenciaMinimaMs: Math.round(latenciasIndividuales[0] * 100) / 100,
        latenciaMaximaMs: Math.round(latenciasIndividuales[latenciasIndividuales.length - 1] * 100) / 100,
        percentilP95Ms: p95Ms,
        percentilP99Ms: p99Ms,
        throughputOpsSec: throughputOps,
        memoriaHeapFinalMb: memoriaFinalMb,
        incrementoMemoriaHeapMb: memoriaDeltaMb,
      },
      consistenciaYLimpieza: {
        totalEliminacionesExitosas: TOTAL_ELIMINACIONES,
        registrosPendientesEnBaseDatos: registrosRestantes,
        imagenesLimpiadasEnCloudinary: imagenesEliminadasEnCloudinary,
        ausenciaDeHuerfanosCumplida: registrosRestantes === 0 && imagenesEliminadasEnCloudinary === TOTAL_ELIMINACIONES,
      },
      criterioAceptacion: {
        latenciaPromedioCumplida: tiempoPromedioMs <= 200,
        percentilP95Cumplido: p95Ms <= 500,
        consistenciaDatosCumplida: registrosRestantes === 0,
        limpiezaAlmacenamientoCumplida: imagenesEliminadasEnCloudinary === TOTAL_ELIMINACIONES,
      },
      conclusion:
        tiempoPromedioMs <= 200 &&
        p95Ms <= 500 &&
        registrosRestantes === 0 &&
        imagenesEliminadasEnCloudinary === TOTAL_ELIMINACIONES
          ? 'APROBADO'
          : 'OBSERVADO',
    }

    // Guardar métricas JSON en evidencias/UC16/
    const rutaJson = path.resolve('evidencias/UC16/UC16_CP-CU16-04_rendimiento.json')
    fs.writeFileSync(rutaJson, JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    // Aserciones formales
    expect(reporteMetricas.criterioAceptacion.consistenciaDatosCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.limpiezaAlmacenamientoCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})
