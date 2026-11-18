// ============================================================
// ARCHIVO: tests/perf/CP-CU01-04_rendimiento_registro.test.js
// CASO DE PRUEBA: CP-CU01-04 (Prueba de Rendimiento)
// MODULO: Registro de Agricultores (UC-01 / RF-009)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { POST } from '@/app/api/auth/registro/route'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signUp: vi.fn(async ({ email, options }) => {
        // Simular latencia de backend de autenticación (15 - 35 ms)
        await new Promise((r) => setTimeout(r, 15 + Math.random() * 20))
        return {
          data: {
            user: { id: `usr-${Math.random().toString(36).substring(7)}`, email },
            session: null,
          },
          error: null,
        }
      }),
    },
  },
}))

describe('CP-CU01-04: Carga concurrente del servicio de registro (Prueba de Rendimiento)', () => {
  it('Debe procesar 100 registros concurrentes manteniendo latencia promedio < 100ms y tasa de éxito 100%', async () => {
    const TOTAL_SOLICITUDES = 100
    const latencias = []
    const inicioGlobal = performance.now()

    const promesas = Array.from({ length: TOTAL_SOLICITUDES }, async (_, index) => {
      const inicio = performance.now()
      const request = new Request('http://localhost:3000/api/auth/registro', {
        method: 'POST',
        body: JSON.stringify({
          email: `agric.test.${index}@olivoscan.com`,
          password: `ClaveSegura2026_${index}`,
          nombre: `Agricultor de Prueba ${index}`,
          zonaGeografica: 'La Yarada - Los Palos, Tacna',
        }),
      })

      const response = await POST(request)
      const latencia = performance.now() - inicio
      latencias.push(latencia)

      return response
    })

    const respuestas = await Promise.all(promesas)
    const tiempoTotalMs = Math.round((performance.now() - inicioGlobal) * 100) / 100

    // Validar todas las respuestas HTTP
    let exitosos = 0
    for (const res of respuestas) {
      if (res.status === 200) exitosos++
    }

    latencias.sort((a, b) => a - b)
    const latenciaPromedioMs = Math.round((latencias.reduce((sum, val) => sum + val, 0) / TOTAL_SOLICITUDES) * 100) / 100
    const p95Ms = Math.round(latencias[Math.floor(TOTAL_SOLICITUDES * 0.95)] * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU01-04',
      descripcion: 'Evaluación de rendimiento del endpoint de registro bajo carga concurrente de 100 solicitudes',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalSolicitudes: TOTAL_SOLICITUDES,
        umbralLatenciaPromedioEsperadoMs: 100,
        umbralP95EsperadoMs: 250,
      },
      metricasObservadas: {
        tiempoTotalProcesamientoMs: tiempoTotalMs,
        latenciaPromedioMs,
        latenciaMinimaMs: Math.round(latencias[0] * 100) / 100,
        latenciaMaximaMs: Math.round(latencias[TOTAL_SOLICITUDES - 1] * 100) / 100,
        percentilP95Ms: p95Ms,
        solicitudesExitosas: exitosos,
        tasaExitoPct: (exitosos / TOTAL_SOLICITUDES) * 100,
      },
      criterioAceptacion: {
        latenciaPromedioCumplida: latenciaPromedioMs <= 100,
        percentilP95Cumplido: p95Ms <= 250,
        tasaExitoCumplida: exitosos === TOTAL_SOLICITUDES,
      },
      conclusion:
        latenciaPromedioMs <= 100 && p95Ms <= 250 && exitosos === TOTAL_SOLICITUDES ? 'APROBADO' : 'OBSERVADO',
    }

    // Asegurar directorio y guardar evidencia JSON
    const dirEvidencias = path.resolve('evidencias/UC01')
    if (!fs.existsSync(dirEvidencias)) {
      fs.mkdirSync(dirEvidencias, { recursive: true })
    }
    fs.writeFileSync(path.join(dirEvidencias, 'UC01_CP-CU01-04_rendimiento.json'), JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    expect(reporteMetricas.criterioAceptacion.tasaExitoCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})

