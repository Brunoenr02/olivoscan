// ============================================================
// ARCHIVO: tests/e2e/CP-CU04-03_flujo_recuperacion.spec.js
// CASO DE PRUEBA: CP-CU04-03 (Prueba Funcional E2E)
// MODULO: Restablecimiento y Seguridad de Contraseña (UC-04 / RF-009, RF-010)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU04-03: Flujo funcional de recuperación de contraseña', () => {
  test('Debe permitir solicitar enlace de recuperación desde la pestaña correspondiente', async ({ page }) => {
    await page.goto('/login?tab=recuperar')

    // Validar encabezado de recuperación
    await expect(page.getByRole('heading', { name: 'Recuperar Contraseña' })).toBeVisible()

    // Intentar envío sin correo
    await page.getByRole('button', { name: 'Enviar Enlace' }).click()
    await expect(page.getByText('Por favor ingrese su correo electronico.')).toBeVisible()

    // Ingresar correo de prueba
    await page.getByPlaceholderText('juan.perez@ejemplo.com').fill('guillermo.mamani@olivoscan.com')
    await expect(page.getByRole('button', { name: 'Enviar Enlace' })).toBeEnabled()
  })
})

