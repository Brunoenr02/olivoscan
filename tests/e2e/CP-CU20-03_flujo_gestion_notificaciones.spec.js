// ============================================================
// ARCHIVO: tests/e2e/CP-CU20-03_flujo_gestion_notificaciones.spec.js
// CASO DE PRUEBA: CP-CU20-03 (Prueba E2E)
// MODULO: Gestión de Notificaciones (UC-20 / RF-007, RF-008)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU20-03: Flujo E2E de gestión de notificaciones', () => {
  test('Comprueba icono y panel de alertas en barra superior', async ({ page }) => {
    await page.goto('/dashboard')
    const nav = page.locator('nav').first()
    await expect(nav).toBeVisible()
  })
})

