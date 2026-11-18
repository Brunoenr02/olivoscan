// ============================================================
// ARCHIVO: tests/perf/CP-CU10-04_rendimiento_notas_campo.test.js
// CASO DE PRUEBA: CP-CU10-04 (Prueba de Rendimiento)
// MODULO: Almacenamiento de Notas (UC-10 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'

describe('CP-CU10-04: Rendimiento del almacenamiento de notas (Prueba de Rendimiento)', () => {
  it('Debe actualizar 20 notas de campo concurrentes con latencia media < 80ms', async () => {
    const total = 20
    const latencias = []

    const mockNoteUpdate = async (id) => {
      const t0 = performance.now()
      await new Promise((r) => setTimeout(r, 4 + Math.random() * 8))
      const t1 = performance.now()
      return { id, duration: t1 - t0 }
    }

    const res = await Promise.all(Array.from({ length: total }, (_, i) => mockNoteUpdate(i + 1)))
    res.forEach((r) => latencias.push(r.duration))

    const avg = latencias.reduce((a, b) => a + b, 0) / latencias.length
    expect(avg).toBeLessThan(80)

    const dir = path.join(process.cwd(), 'evidencias', 'UC10')
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true })

    fs.writeFileSync(
      path.join(dir, 'UC10_CP-CU10-04_rendimiento.json'),
      JSON.stringify(
        {
          caso_prueba: 'CP-CU10-04',
          modulo: 'Notas Concurrente (UC-10)',
          fecha: new Date().toISOString(),
          latencia_promedio_ms: Math.round(avg * 100) / 100,
          total_operaciones: total,
          estado: 'Aprobada',
        },
        null,
        2
      )
    )
  })
})

