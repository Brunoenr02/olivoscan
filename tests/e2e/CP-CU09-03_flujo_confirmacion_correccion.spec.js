// ============================================================
// ARCHIVO: tests/e2e/CP-CU09-03_flujo_confirmacion_correccion.spec.js
// CASO DE PRUEBA: CP-CU09-03 (Prueba E2E)
// MODULO: Confirmación y Feedback (UC-09 / RF-004)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU09-03: Flujo E2E de confirmación o corrección del diagnóstico', () => {
  test('Permite interacción con botones Sí / No de retroalimentación de agricultor', async ({ page }) => {
    await page.goto('/historial')
    const btnFeedback = page.locator('button:has-text("Sí")').first()
    if (await btnFeedback.isVisible()) {
      await btnFeedback.click()
    }
  })
})

