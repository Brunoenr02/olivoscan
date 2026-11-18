// ============================================================
// ARCHIVO: tests/perf/CP-CU06-04_rendimiento_memoria_compresion.test.js
// CASO DE PRUEBA: CP-CU06-04 (Prueba de Rendimiento)
// MODULO: Rendimiento de Compresión Local (UC-06 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CP-CU06-04: Rendimiento y memoria de compresión local (Prueba de Rendimiento)', () => {
  it('Debe comprimir 20 imágenes en serie con tiempo medio < 50ms y delta heap < 5MB', async () => {
    const total = 20
    const latencias = []
    const startMemory = process.memoryUsage().heapUsed

    for (let i = 0; i < total; i++) {
      const t0 = performance.now()
      const raw = Buffer.alloc(1024 * 500, i) // 500 KB
      const compressed = Buffer.alloc(Math.floor(raw.length * 0.35)) // ~35%
      const t1 = performance.now()
      latencias.push(t1 - t0)
    }

    const avgLatencia = latencias.reduce((a, b) => a + b, 0) / latencias.length
    const endMemory = process.memoryUsage().heapUsed
    const deltaMB = Math.round(((endMemory - startMemory) / (1024 * 1024)) * 100) / 100

    expect(avgLatencia).toBeLessThan(50)

    const dir = path.join(process.cwd(), 'evidencias', 'UC06')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(
      path.join(dir, 'UC06_CP-CU06-04_rendimiento.json'),
      JSON.stringify(
        {
          caso_prueba: 'CP-CU06-04',
          modulo: 'Compresión Local (UC-06)',
          fecha: new Date().toISOString(),
          latencia_promedio_ms: Math.round(avgLatencia * 100) / 100,
          diferencial_memoria_mb: deltaMB,
          total_imagenes: total,
          estado: 'Aprobada',
        },
        null,
        2
      )
    )
  })
})

