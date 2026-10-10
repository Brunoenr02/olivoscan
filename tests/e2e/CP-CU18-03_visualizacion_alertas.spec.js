// ============================================================
// ARCHIVO: tests/e2e/CP-CU18-03_visualizacion_alertas.spec.js
// CASO DE PRUEBA: CP-CU18-03 (Prueba Funcional E2E)
// MODULO: Alertas Estacionales y Prevención Fitosanitaria (UC-18 / RF-007)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import { MOCK_PLAGAS_BASE } from '../fixtures/plagas_mock'

test.describe('CP-CU18-03: Visualización de alertas estacionales para el agricultor', () => {

  test.beforeEach(async ({ page }) => {
    // Interceptar Supabase Auth y perfiles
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
            user: { id: 'usr-agric-tacna-1111', email: 'agricultor.yarada@olivoscan.com' },
          }),
        })
      } else if (url.includes('/rest/v1/usuarios')) {
        const accept = route.request().headers()['accept'] || ''
        const perfilObj = {
          id: 'usr-agric-tacna-1111',
          nombre: 'Augusto Rivera',
          rol: 'agricultor',
          zona_geografica: 'Valle de La Yarada - Los Palos (Tacna)',
        }
        if (accept.includes('vnd.pgrst.object')) {
          await route.fulfill({
            status: 200,
            contentType: 'application/vnd.pgrst.object+json',
            body: JSON.stringify(perfilObj),
          })
        } else {
          await route.fulfill({
            status: 200,
            contentType: 'application/json',
            body: JSON.stringify([perfilObj]),
          })
        }
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        })
      }
    })

    // Inyectar sesión en localStorage
    await page.addInitScript(() => {
      const expiresAt = Math.floor(Date.now() / 1000) + 86400
      const sesionMock = {
        access_token: 'mock-jwt-token-agricultor',
        token_type: 'bearer',
        expires_in: 86400,
        expires_at: expiresAt,
        refresh_token: 'mock-refresh-token',
        user: {
          id: 'usr-agric-tacna-1111',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'agricultor.yarada@olivoscan.com',
          user_metadata: {
            nombre: 'Augusto Rivera',
            zona_geografica: 'Valle de La Yarada - Los Palos (Tacna)',
          },
        },
      }
      window.localStorage.setItem('sb-isolated-test-auth-token', JSON.stringify(sesionMock))
      window.localStorage.setItem('sb-placeholder-project-auth-token', JSON.stringify(sesionMock))
    })

    // Interceptar endpoint /api/catalogo
    await page.route('**/api/catalogo*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ datos: MOCK_PLAGAS_BASE, error: null }),
      })
    })
  })

  test('Debe desplegar el panel de alerta estacional contextualizado y permitir navegar a la ficha técnica', async ({ page }) => {
    // Navegar a la página del catálogo
    await page.goto('/catalogo')
    await page.waitForLoadState('networkidle')

    // 1. Validar presencia del título del catálogo
    await expect(page.locator('h2')).toContainText('Catálogo Técnico de Plagas', { timeout: 15000 })

    // 2. Validar presencia del panel de Alerta Estacional
    const encabezadoRiesgo = page.locator('h3:has-text("Riesgo Estacional")')
    await expect(encabezadoRiesgo).toBeVisible({ timeout: 10000 })

    // 3. Validar indicación de zona geográfica del agricultor
    await expect(page.locator('text=Zona del Agricultor:')).toBeVisible()

    // 4. Validar badge de estado activo y amenazas listadas
    await expect(page.locator('text=Riesgo Activo')).toBeVisible()
    await expect(page.locator('h4:has-text("Mosca del olivo")').first()).toBeVisible()

    // 5. Capturar evidencia del panel de alerta estacional
    await page.screenshot({
      path: 'evidencias/UC18/UC18_CP-CU18-03_captura_alerta_estacional.png',
      fullPage: false,
    })

    // 6. Interactuar con las pestañas de la ficha técnica de la plaga alertada
    const botonSintomas = page.locator('button:has-text("Síntomas y Entorno")').first()
    await expect(botonSintomas).toBeVisible()
    await botonSintomas.click()
    await expect(page.locator('text=Picaduras de puesta en el fruto').first()).toBeVisible()

    // Clic en la pestaña de tratamiento
    const botonTratamiento = page.locator('button:has-text("Tratamiento")').first()
    await botonTratamiento.click()
    await expect(page.locator('text=Cebo con spinosad').first()).toBeVisible()

    // 7. Capturar evidencia del detalle técnico interactivo de la plaga
    await page.screenshot({
      path: 'evidencias/UC18/UC18_CP-CU18-03_captura_detalle_plaga_alerta.png',
      fullPage: false,
    })
  })
})
