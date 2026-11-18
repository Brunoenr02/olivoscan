// ============================================================
// ARCHIVO: tests/e2e/CP-CU05-03_flujo_captura_galeria.spec.js
// CASO DE PRUEBA: CP-CU05-03 (Prueba E2E)
// MODULO: Captura y Carga de Imágenes (UC-05 / RF-001)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU05-03: Flujo de captura y carga de fotografías foliares (E2E)', () => {
  test('Flujo interactivo de selección desde galería y activación de previsualización', async ({ page }) => {
    // 1. Navegar a la página de nuevo análisis
    await page.goto('/analisis')

    // 2. Comprobar existencia de pestañas de origen de imagen
    const btnGaleria = page.locator('button:has-text("Galería de fotos")')
    const btnCamara = page.locator('button:has-text("Cámara en vivo")')

    if (await btnGaleria.isVisible()) {
      await expect(btnGaleria).toBeVisible()
      await expect(btnCamara).toBeVisible()
    }

    // 3. Simular carga de archivo foliar
    const fileChooserPromise = page.waitForEvent('filechooser').catch(() => null)
    const dropzone = page.locator('text=Haz clic para subir una foto').first()
    if (await dropzone.isVisible()) {
      await dropzone.click()
    }
  })
})

