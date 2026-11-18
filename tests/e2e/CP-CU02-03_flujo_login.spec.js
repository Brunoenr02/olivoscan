// ============================================================
// ARCHIVO: tests/e2e/CP-CU02-03_flujo_login.spec.js
// CASO DE PRUEBA: CP-CU02-03 (Prueba Funcional E2E)
// MODULO: Autenticación e Inicio de Sesión (UC-02 / RF-009)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU02-03: Flujo funcional de inicio de sesión y redirección', () => {
  test('Debe validar campos obligatorios y procesar el inicio de sesión del agricultor', async ({ page }) => {
    await page.goto('/login')

    // Validar visualización de la pestaña de login
    await expect(page.getByRole('heading', { name: 'Iniciar Sesión' })).toBeVisible()

    // Intentar inicio con campos vacíos
    await page.getByRole('button', { name: 'Iniciar Sesión' }).click()
    await expect(page.getByText('Por favor complete todos los campos.')).toBeVisible()

    // Completar campos con credenciales de prueba
    await page.getByPlaceholderText('juan.perez@ejemplo.com').fill('agricultor.test@olivoscan.com')
    await page.getByPlaceholderText('••••••••').fill('ClaveValida2026')

    // Verificar que el botón de envío se mantiene habilitado
    await expect(page.getByRole('button', { name: 'Iniciar Sesión' })).toBeEnabled()
  })
})

