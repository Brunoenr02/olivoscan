// ============================================================
// ARCHIVO: tests/perf/CP-CU02-04_rendimiento_login.test.js
// CASO DE PRUEBA: CP-CU02-04 (Prueba de Rendimiento)
// MODULO: Autenticación e Inicio de Sesión (UC-02 / RF-009)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { POST } from '@/app/api/auth/login/route'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    auth: {
      signInWithPassword: vi.fn(async ({ email }) => {
        // Simular latencia de verificación de hash criptográfico bcrypt/argon2 (10 - 25 ms)
        await new Promise((r) => setTimeout(r, 10 + Math.random() * 15))
        return {
          data: {
            user: { id: 'usr-1001', email },
            session: { access_token: 'valid-perf-jwt-token' },
          },
          error: null,
        }
      }),
    },
  },
}))

describe('CP-CU02-04: Carga concurrente sobre autenticación (Prueba de Rendimiento)', () => {
  it('Debe procesar 100 inicios de sesión concurrentes con latencia promedio < 80ms y 100% de éxito', async () => {
    const TOTAL_SOLICITUDES = 100
    const latencias = []
    const inicioGlobal = performance.now()

    const promesas = Array.from({ length: TOTAL_SOLICITUDES }, async (_, i) => {
      const inicio = performance.now()
      const request = new Request('http://localhost:3000/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          email: `agricultor.${i}@olivoscan.com`,
          password: 'PasswordValida2026',
        }),
      })

      const response = await POST(request)
      const latencia = performance.now() - inicio
      latencias.push(latencia)

      return response
    })

    const respuestas = await Promise.all(promesas)
    const tiempoTotalMs = Math.round((performance.now() - inicioGlobal) * 100) / 100

    let exitosos = 0
    for (const res of respuestas) {
      if (res.status === 200) exitosos++
    }

    latencias.sort((a, b) => a - b)
    const latenciaPromedioMs = Math.round((latencias.reduce((sum, v) => sum + v, 0) / TOTAL_SOLICITUDES) * 100) / 100
    const p95Ms = Math.round(latencias[Math.floor(TOTAL_SOLICITUDES * 0.95)] * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU02-04',
      descripcion: 'Evaluación de latencia y concurrencia del endpoint de login ante 100 peticiones simultáneas',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalPeticiones: TOTAL_SOLICITUDES,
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

    const dirEvidencias = path.resolve('evidencias/UC02')
    if (!fs.existsSync(dirEvidencias)) {
      fs.mkdirSync(dirEvidencias, { recursive: true })
    }
    fs.writeFileSync(path.join(dirEvidencias, 'UC02_CP-CU02-04_rendimiento.json'), JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    expect(reporteMetricas.criterioAceptacion.tasaExitoCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})

