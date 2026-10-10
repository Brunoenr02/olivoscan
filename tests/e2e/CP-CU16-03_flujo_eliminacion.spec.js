// ============================================================
// ARCHIVO: tests/e2e/CP-CU16-03_flujo_eliminacion.spec.js
// CASO DE PRUEBA: CP-CU16-03 (Prueba Funcional E2E)
// MODULO: Historial y Eliminación de Registros (UC-16 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

test.describe('CP-CU16-03: Flujo E2E de eliminación desde el historial', () => {

  test.beforeEach(async ({ page }) => {
    // Interceptar Supabase Auth
    await page.route('**/*.supabase.co/**', async (route) => {
      const url = route.request().url()
      if (url.includes('/auth/v1/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'mock-jwt-token-agricultor',
            token_type: 'bearer',
            expires_in: 86400,
            expires_at: Math.floor(Date.now() / 1000) + 86400,
            user: { id: 'usr-agric-test-1111', email: 'agricultor.test@olivoscan.com' },
          }),
        })
      } else if (url.includes('/rest/v1/usuarios')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([{ id: 'usr-agric-test-1111', nombre: 'Augusto Rivera', rol: 'agricultor' }]),
        })
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        })
      }
    })

    // Inyectar sesión autenticada en localStorage
    await page.addInitScript(() => {
      const expiresAt = Math.floor(Date.now() / 1000) + 86400
      const sesionMock = {
        access_token: 'mock-jwt-token-agricultor',
        token_type: 'bearer',
        expires_in: 86400,
        expires_at: expiresAt,
        refresh_token: 'mock-refresh-token',
        user: {
          id: 'usr-agric-test-1111',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'agricultor.test@olivoscan.com',
          user_metadata: { nombre: 'Augusto Rivera' },
        },
      }
      window.localStorage.setItem('sb-isolated-test-auth-token', JSON.stringify(sesionMock))
      window.localStorage.setItem('sb-placeholder-project-auth-token', JSON.stringify(sesionMock))
    })

    // Interceptar llamadas GET y DELETE a /api/historial
    let baseDiagnosticos = [...MOCK_DIAGNOSTICOS_BASE]

    await page.route('**/api/historial*', async (route) => {
      const metodo = route.request().method()
      if (metodo === 'GET') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ datos: baseDiagnosticos, error: null }),
        })
      } else if (metodo === 'DELETE') {
        const url = new URL(route.request().url())
        const id = url.searchParams.get('id')
        baseDiagnosticos = baseDiagnosticos.filter((d) => d.id !== id)
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({ datos: { id }, error: null }),
        })
      } else {
        await route.continue()
      }
    })
  })

  test('Debe solicitar confirmación, permitir cancelar y eliminar el registro permanentemente al confirmar', async ({ page }) => {
    // Navegar al historial
    await page.goto('/historial')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('h2')).toContainText('Historial de Diagnósticos', { timeout: 15000 })

    // Verificar presencia inicial de diagnósticos
    const tarjetas = page.locator('h4')
    await expect(tarjetas.first()).toBeVisible({ timeout: 10000 })
    const cantidadInicial = await tarjetas.count()
    expect(cantidadInicial).toBeGreaterThan(1)

    // Localizar botón de eliminación de la primera tarjeta
    const botonEliminar = page.locator('button[title*="Eliminar del historial"]').first()
    await expect(botonEliminar).toBeVisible()

    // 1. Clic para abrir el modal de confirmación
    await botonEliminar.click()

    // Validar visualización del modal
    await expect(page.locator('text=¿Eliminar Diagnóstico?')).toBeVisible()
    await expect(
      page.locator('text=¿Está seguro de que desea eliminar este diagnóstico del historial?')
    ).toBeVisible()

    // Captura del modal de confirmación
    await page.screenshot({
      path: 'evidencias/UC16/UC16_CP-CU16-03_captura_modal_confirmacion.png',
      fullPage: false,
    })

    // 2. Probar cancelación: hacer clic en 'Cancelar'
    const botonCancelar = page.getByRole('button', { name: 'Cancelar' })
    await botonCancelar.click()

    // El modal debe desaparecer y el diagnóstico debe permanecer intacto
    await expect(page.locator('text=¿Eliminar Diagnóstico?')).not.toBeVisible()
    const cantidadTrasCancelar = await page.locator('h4').count()
    expect(cantidadTrasCancelar).toBe(cantidadInicial)

    // 3. Confirmar eliminación real: hacer clic nuevamente en eliminar
    await botonEliminar.click()
    await expect(page.locator('text=¿Eliminar Diagnóstico?')).toBeVisible()

    // Clic en el botón rojo 'Eliminar' del modal
    const botonConfirmarEliminar = page.locator('div.fixed').getByRole('button', { name: 'Eliminar' })
    await botonConfirmarEliminar.click()

    // Esperar a que el modal se cierre
    await expect(page.locator('text=¿Eliminar Diagnóstico?')).not.toBeVisible()

    // Validar que la cantidad de tarjetas en la lista disminuyó en 1
    await expect(page.locator('h4')).toHaveCount(cantidadInicial - 1, { timeout: 10000 })

    // Captura de la lista con el registro ya eliminado
    await page.screenshot({
      path: 'evidencias/UC16/UC16_CP-CU16-03_captura_eliminacion_exitosa.png',
      fullPage: false,
    })
  })
})
