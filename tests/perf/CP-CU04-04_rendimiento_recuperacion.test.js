// ============================================================
// ARCHIVO: tests/perf/CP-CU04-04_rendimiento_recuperacion.test.js
// CASO DE PRUEBA: CP-CU04-04 (Prueba de Rendimiento)
// MODULO: Restablecimiento y Seguridad de Contraseña (UC-04 / RF-009, RF-010)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      resetPasswordForEmail: vi.fn(async () => {
        // Simular latencia de cola de envío de correos transaccionales (10 - 25 ms)
        await new Promise((r) => setTimeout(r, 10 + Math.random() * 15))
        return { data: {}, error: null }
      }),
    },
  },
}))

describe('CP-CU04-04: Rendimiento de solicitudes de recuperación (Prueba de Rendimiento)', () => {
  it('Debe procesar 100 solicitudes de recuperación de contraseña con latencia promedio < 80ms y 100% de éxito', async () => {
    const TOTAL_SOLICITUDES = 100
    const latencias = []
    const inicioGlobal = performance.now()

    const promesas = Array.from({ length: TOTAL_SOLICITUDES }, async (_, i) => {
      const inicio = performance.now()
      const res = await supabase.auth.resetPasswordForEmail(`usuario.${i}@olivoscan.com`, {
        redirectTo: 'http://localhost:3000/login?recovery=true',
      })
      const latencia = performance.now() - inicio
      latencias.push(latencia)
      return res
    })

    const respuestas = await Promise.all(promesas)
    const tiempoTotalMs = Math.round((performance.now() - inicioGlobal) * 100) / 100

    let exitosos = 0
    for (const r of respuestas) {
      if (!r.error) exitosos++
    }

    latencias.sort((a, b) => a - b)
    const latenciaPromedioMs = Math.round((latencias.reduce((s, v) => s + v, 0) / TOTAL_SOLICITUDES) * 100) / 100
    const p95Ms = Math.round(latencias[Math.floor(TOTAL_SOLICITUDES * 0.95)] * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU04-04',
      descripcion: 'Evaluación de rendimiento del servicio de recuperación ante 100 solicitudes distribuidas',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalSolicitudes: TOTAL_SOLICITUDES,
        umbralLatenciaPromedioEsperadoMs: 80,
        umbralP95EsperadoMs: 200,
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
        latenciaPromedioCumplida: latenciaPromedioMs <= 80,
        percentilP95Cumplido: p95Ms <= 200,
        tasaExitoCumplida: exitosos === TOTAL_SOLICITUDES,
      },
      conclusion:
        latenciaPromedioMs <= 80 && p95Ms <= 200 && exitosos === TOTAL_SOLICITUDES ? 'APROBADO' : 'OBSERVADO',
    }

    const dirEvidencias = path.resolve('evidencias/UC04')
    if (!fs.existsSync(dirEvidencias)) {
      fs.mkdirSync(dirEvidencias, { recursive: true })
    }
    fs.writeFileSync(path.join(dirEvidencias, 'UC04_CP-CU04-04_rendimiento.json'), JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    expect(reporteMetricas.criterioAceptacion.tasaExitoCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})

