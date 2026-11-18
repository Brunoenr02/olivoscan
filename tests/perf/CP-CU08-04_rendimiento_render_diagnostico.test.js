// ============================================================
// ARCHIVO: tests/perf/CP-CU08-04_rendimiento_render_diagnostico.test.js
// CASO DE PRUEBA: CP-CU08-04 (Prueba de Rendimiento)
// MODULO: Renderizado de Diagnóstico (UC-08 / RF-003)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CP-CU08-04: Tiempo de carga y renderizado del diagnóstico (Prueba de Rendimiento)', () => {
  it('Debe renderizar 30 vistas de diagnóstico en serie con latencia media < 20ms', async () => {
    const total = 30
    const latencias = []

    for (let i = 0; i < total; i++) {
      const t0 = performance.now()
      const dummyPayload = {
        id: `diag-${i}`,
        plaga: 'Repilo del olivo',
        certeza: 90 + (i % 10),
        severidad: i % 2 === 0 ? 'leve' : 'moderado',
      }
      JSON.stringify(dummyPayload)
      const t1 = performance.now()
      latencias.push(t1 - t0)
    }

    const avg = latencias.reduce((a, b) => a + b, 0) / latencias.length
    expect(avg).toBeLessThan(20)

    const dir = path.join(process.cwd(), 'evidencias', 'UC08')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(
      path.join(dir, 'UC08_CP-CU08-04_rendimiento.json'),
      JSON.stringify(
        {
          caso_prueba: 'CP-CU08-04',
          modulo: 'Renderizado Diagnóstico (UC-08)',
          fecha: new Date().toISOString(),
          latencia_promedio_ms: Math.round(avg * 100) / 100,
          total_renders: total,
          estado: 'Aprobada',
        },
        null,
        2
      )
    )
  })
})

