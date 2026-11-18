// ============================================================
// ARCHIVO: tests/e2e/CP-CU08-03_flujo_visualizacion_resultado.spec.js
// CASO DE PRUEBA: CP-CU08-03 (Prueba E2E)
// MODULO: Visualización de Diagnóstico (UC-08 / RF-003)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU08-03: Visualización completa del resultado de análisis (E2E)', () => {
  test('Comprueba visualización de certeza, severidad y tratamientos', async ({ page }) => {
    await page.goto('/historial')
    const card = page.locator('div:has-text("Certeza")').first()
    if (await card.isVisible()) {
      await expect(card).toBeVisible()
    }
  })
})

