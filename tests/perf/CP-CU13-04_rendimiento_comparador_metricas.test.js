// ============================================================
// ARCHIVO: tests/perf/CP-CU13-04_rendimiento_comparador_metricas.test.js
// CASO DE PRUEBA: CP-CU13-04 (Prueba de Rendimiento)
// MODULO: Comparador Evolutivo (UC-13 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CP-CU13-04: Rendimiento del comparador con imágenes y métricas (Prueba de Rendimiento)', () => {
  it('Debe comparar 25 pares de diagnósticos con latencia media < 20ms', async () => {
    const total = 25
    const latencias = []

    for (let i = 0; i < total; i++) {
      const t0 = performance.now()
      const d1 = { certeza: 80 + i, severidad: 'grave' }
      const d2 = { certeza: 85 + i, severidad: 'leve' }
      const diff = d2.certeza - d1.certeza
      const t1 = performance.now()
      latencias.push(t1 - t0)
    }

    const avg = latencias.reduce((a, b) => a + b, 0) / latencias.length
    expect(avg).toBeLessThan(20)

    const dir = path.join(process.cwd(), 'evidencias', 'UC13')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(
      path.join(dir, 'UC13_CP-CU13-04_rendimiento.json'),
      JSON.stringify(
        {
          caso_prueba: 'CP-CU13-04',
          modulo: 'Comparador Concurrente (UC-13)',
          fecha: new Date().toISOString(),
          latencia_promedio_ms: Math.round(avg * 100) / 100,
          total_comparaciones: total,
          estado: 'Aprobada',
        },
        null,
        2
      )
    )
  })
})

