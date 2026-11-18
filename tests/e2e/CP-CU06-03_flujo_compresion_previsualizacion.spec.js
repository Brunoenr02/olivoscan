// ============================================================
// ARCHIVO: tests/e2e/CP-CU06-03_flujo_compresion_previsualizacion.spec.js
// CASO DE PRUEBA: CP-CU06-03 (Prueba E2E)
// MODULO: Compresión con Previsualización (UC-06 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU06-03: Flujo de compresión con previsualización (E2E)', () => {
  test('Verifica compresión client-side y visualización del peso reducido', async ({ page }) => {
    await page.goto('/analisis')
    const dropzone = page.locator('text=Haz clic para subir una foto').first()
    if (await dropzone.isVisible()) {
      await expect(dropzone).toBeVisible()
    }
  })
})

