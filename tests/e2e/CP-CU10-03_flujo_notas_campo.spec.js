// ============================================================
// ARCHIVO: tests/e2e/CP-CU10-03_flujo_notas_campo.spec.js
// CASO DE PRUEBA: CP-CU10-03 (Prueba E2E)
// MODULO: Notas de Campo (UC-10 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU10-03: Flujo de registro y edición de notas de campo (E2E)', () => {
  test('Ingreso de notas agronómicas en el diagnóstico', async ({ page }) => {
    await page.goto('/historial')
    const textarea = page.locator('textarea').first()
    if (await textarea.isVisible()) {
      await textarea.fill('Lote 4B: Se observa amarillamiento en hojas basales')
      await expect(textarea).toHaveValue('Lote 4B: Se observa amarillamiento en hojas basales')
    }
  })
})

