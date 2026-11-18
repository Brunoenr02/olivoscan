// ============================================================
// ARCHIVO: tests/e2e/CP-CU13-03_flujo_comparacion_evolutiva.spec.js
// CASO DE PRUEBA: CP-CU13-03 (Prueba E2E)
// MODULO: Comparador Evolutivo (UC-13 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU13-03: Comparación lado a lado de análisis foliares (E2E)', () => {
  test('Navegación al módulo de comparación y selección de diagnósticos', async ({ page }) => {
    await page.goto('/comparar')
    const heading = page.locator('h1, h2').first()
    await expect(heading).toBeVisible()
  })
})

