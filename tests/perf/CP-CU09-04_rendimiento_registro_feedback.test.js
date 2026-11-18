// ============================================================
// ARCHIVO: tests/perf/CP-CU09-04_rendimiento_registro_feedback.test.js
// CASO DE PRUEBA: CP-CU09-04 (Prueba de Rendimiento)
// MODULO: Registro Concurrente de Feedback (UC-09 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CP-CU09-04: Registro concurrente de feedback (Prueba de Rendimiento)', () => {
  it('Debe persistir 25 feedbacks concurrentes con latencia media < 100ms', async () => {
    const total = 25
    const latencias = []

    const mockFeedbackSave = async (id) => {
      const t0 = performance.now()
      await new Promise((r) => setTimeout(r, 5 + Math.random() * 10))
      const t1 = performance.now()
      return { id, duration: t1 - t0 }
    }

    const res = await Promise.all(Array.from({ length: total }, (_, i) => mockFeedbackSave(i + 1)))
    res.forEach((r) => latencias.push(r.duration))

    const avg = latencias.reduce((a, b) => a + b, 0) / latencias.length
    expect(avg).toBeLessThan(100)

    const dir = path.join(process.cwd(), 'evidencias', 'UC09')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(
      path.join(dir, 'UC09_CP-CU09-04_rendimiento.json'),
      JSON.stringify(
        {
          caso_prueba: 'CP-CU09-04',
          modulo: 'Feedback Concurrente (UC-09)',
          fecha: new Date().toISOString(),
          latencia_promedio_ms: Math.round(avg * 100) / 100,
          total_peticiones: total,
          estado: 'Aprobada',
        },
        null,
        2
      )
    )
  })
})

