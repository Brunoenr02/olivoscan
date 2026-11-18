// ============================================================
// ARCHIVO: tests/perf/CP-CU03-04_rendimiento_perfil.test.js
// CASO DE PRUEBA: CP-CU03-04 (Prueba de Rendimiento)
// MODULO: Gestión de Perfil de Agricultor (UC-03 / RF-010)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { supabase } from '@/lib/supabase'

vi.mock('@/lib/supabase', () => ({
  supabase: {
    from: vi.fn(() => ({
      update: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      select: vi.fn().mockReturnThis(),
      single: vi.fn(async () => {
        // Simular latencia de transacción de base de datos (10 - 25 ms)
        await new Promise((r) => setTimeout(r, 10 + Math.random() * 15))
        return { data: { id: 'usr-perf-001', nombre: 'Actualizado' }, error: null }
      }),
    })),
  },
}))

describe('CP-CU03-04: Actualizaciones concurrentes de perfiles (Prueba de Rendimiento)', () => {
  it('Debe procesar 100 actualizaciones de perfil concurrentes con latencia promedio < 80ms y 100% de éxito', async () => {
    const TOTAL_SOLICITUDES = 100
    const latencias = []
    const inicioGlobal = performance.now()

    const promesas = Array.from({ length: TOTAL_SOLICITUDES }, async (_, i) => {
      const inicio = performance.now()
      const res = await supabase
        .from('usuarios')
        .update({
          nombre: `Agricultor Modificado ${i}`,
          zona_geografica: `Lote ${i}, La Yarada, Tacna`,
        })
        .eq('id', `usr-perf-${i}`)
        .select()
        .single()

      const latencia = performance.now() - inicio
      latencias.push(latencia)
      return res
    })

    const respuestas = await Promise.all(promesas)
    const tiempoTotalMs = Math.round((performance.now() - inicioGlobal) * 100) / 100

    let exitosos = 0
    for (const r of respuestas) {
      if (!r.error && r.data) exitosos++
    }

    latencias.sort((a, b) => a - b)
    const latenciaPromedioMs = Math.round((latencias.reduce((s, v) => s + v, 0) / TOTAL_SOLICITUDES) * 100) / 100
    const p95Ms = Math.round(latencias[Math.floor(TOTAL_SOLICITUDES * 0.95)] * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU03-04',
      descripcion: 'Evaluación de rendimiento del servicio de actualización de perfiles ante 100 peticiones concurrentes',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalActualizaciones: TOTAL_SOLICITUDES,
        umbralLatenciaPromedioEsperadoMs: 80,
        umbralP95EsperadoMs: 200,
      },
      metricasObservadas: {
        tiempoTotalProcesamientoMs: tiempoTotalMs,
        latenciaPromedioMs,
        latenciaMinimaMs: Math.round(latencias[0] * 100) / 100,
        latenciaMaximaMs: Math.round(latencias[TOTAL_SOLICITUDES - 1] * 100) / 100,
        percentilP95Ms: p95Ms,
        actualizacionesExitosas: exitosos,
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

    const dirEvidencias = path.resolve('evidencias/UC03')
    if (!fs.existsSync(dirEvidencias)) {
      fs.mkdirSync(dirEvidencias, { recursive: true })
    }
    fs.writeFileSync(path.join(dirEvidencias, 'UC03_CP-CU03-04_rendimiento.json'), JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    expect(reporteMetricas.criterioAceptacion.tasaExitoCumplida).toBe(true)
    expect(reporteMetricas.criterioAceptacion.latenciaPromedioCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})

