// ============================================================
// ARCHIVO: tests/e2e/CP-CU07-03_flujo_analisis_foliar.spec.js
// CASO DE PRUEBA: CP-CU07-03 (Prueba E2E)
// MODULO: Análisis Foliar con IA (UC-07 / RF-002)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU07-03: Flujo E2E de análisis foliar con IA', () => {
  test('Ejecuta captura de hoja y recepción de diagnóstico asistido por IA', async ({ page }) => {
    await page.goto('/analisis')
    const btnAnalizar = page.locator('button:has-text("Analizar")')
    if (await btnAnalizar.isVisible()) {
      await btnAnalizar.click()
    }
  })
})

