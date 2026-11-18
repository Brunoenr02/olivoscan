// ============================================================
// ARCHIVO: tests/e2e/CP-CU01-03_flujo_registro.spec.js
// CASO DE PRUEBA: CP-CU01-03 (Prueba Funcional E2E)
// MODULO: Registro de Agricultores (UC-01 / RF-009)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU01-03: Flujo funcional completo de registro de agricultor', () => {
  test('Debe validar campos requeridos y completar el flujo de registro en interfaz', async ({ page }) => {
    await page.goto('/login?tab=registro')

    // Verificar renderizado de la pestaña de registro
    await expect(page.getByRole('heading', { name: 'Crear Cuenta' })).toBeVisible()

    // Intentar registrar con campos vacíos
    await page.getByRole('button', { name: 'Registrarse' }).click()
    await expect(page.getByText('Por favor complete todos los campos obligatorios.')).toBeVisible()

    // Ingresar datos con contraseña corta
    await page.getByPlaceholderText('Juan Pérez').fill('Mario Huanca Ramos')
    await page.getByPlaceholderText('juan.perez@ejemplo.com').fill('mario.huanca@olivoscan.com')
    await page.getByPlaceholderText('••••••••').fill('123')
    await page.getByRole('button', { name: 'Registrarse' }).click()
    await expect(page.getByText('La contrasena debe tener al menos 6 caracteres.')).toBeVisible()

    // Ingresar datos completos válidos
    await page.getByPlaceholderText('••••••••').fill('ClaveValida2026')
    await page.getByPlaceholderText('Ej. Valle de Sama, La Yarada, Moquegua').fill('La Yarada Central, Tacna')

    // El formulario está listo para el envío
    await expect(page.getByRole('button', { name: 'Registrarse' })).toBeEnabled()
  })
})

