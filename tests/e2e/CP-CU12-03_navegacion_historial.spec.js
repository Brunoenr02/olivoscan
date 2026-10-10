// ============================================================
// ARCHIVO: tests/e2e/CP-CU12-03_navegacion_historial.spec.js
// CASO DE PRUEBA: CP-CU12-03 (Prueba Funcional E2E)
// MODULO: Historial Fitosanitario (UC-12 / RF-005)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

test.describe('CP-CU12-03: Navegación, filtrado y apertura de registros históricos', () => {

  test.beforeEach(async ({ page }) => {
    // 1. Interceptar cualquier llamada a la nube de Supabase simulada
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
          body: JSON.stringify([{ id: 'usr-agric-test-1111', nombre: 'Bruno Ancco', rol: 'agricultor' }]),
        })
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        })
      }
    })

    // 2. Inyectar sesión válida en localStorage antes del primer script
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
          user_metadata: { nombre: 'Bruno Ancco' },
        },
      }
      window.localStorage.setItem('sb-isolated-test-auth-token', JSON.stringify(sesionMock))
      window.localStorage.setItem('sb-placeholder-project-auth-token', JSON.stringify(sesionMock))
    })

    // 3. Interceptar endpoint /api/historial para suministrar los diagnósticos
    await page.route('**/api/historial*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ datos: MOCK_DIAGNOSTICOS_BASE, error: null }),
      })
    })
  })

  test('Debe cargar el historial, aplicar filtros reactivos y abrir detalles', async ({ page }, testInfo) => {
    const isMobile = testInfo.project.name.includes('Mobile')
    const prefix = isMobile ? 'mobile_' : 'desktop_'

    // Paso 1: Navegar a /historial
    await page.goto('/historial')
    await page.waitForLoadState('networkidle')

    // Verificar encabezado principal
    await expect(page.locator('h2')).toContainText('Historial de Diagnósticos', { timeout: 10000 })

    // Verificar que se renderizan las tarjetas de diagnósticos
    const tarjetas = page.locator('h4')
    await expect(tarjetas.first()).toBeVisible({ timeout: 10000 })
    expect(await tarjetas.count()).toBeGreaterThanOrEqual(3)

    // Captura inicial
    await page.screenshot({
      path: `evidencias/UC12/UC12_CP-CU12-03_captura_${prefix}inicial.png`,
      fullPage: false,
    })

    // Paso 2: Filtrar por Severidad Grave
    const selectSeveridad = page.locator('select#severidadSelect')
    await selectSeveridad.selectOption('grave')
    await page.waitForTimeout(300)

    // Captura con filtro de severidad grave
    await page.screenshot({
      path: `evidencias/UC12/UC12_CP-CU12-03_captura_${prefix}filtrado_grave.png`,
      fullPage: false,
    })

    // Paso 3: Buscar por texto libre en notas
    await selectSeveridad.selectOption('todos')
    const inputBusqueda = page.locator('input#busquedaInput')
    await inputBusqueda.fill('canal de regadío')
    await page.waitForTimeout(300)

    // Debe mostrar únicamente la tarjeta de Repilo del olivo
    await expect(page.locator('h4')).toContainText('Repilo del olivo (Spilocaea oleagina)')

    // Captura con búsqueda por notas
    await page.screenshot({
      path: `evidencias/UC12/UC12_CP-CU12-03_captura_${prefix}busqueda_notas.png`,
      fullPage: false,
    })

    // Paso 4: Abrir y expandir el detalle del diagnóstico
    const botonExpandir = page.locator('button[title*="Ver recomendaciones"]').first()
    await botonExpandir.click()
    await page.waitForTimeout(300)

    // Verificar que las recomendaciones de IA y notas de campo son visibles
    await expect(page.locator('text=Notas de Campo registradas')).toBeVisible()
    await expect(page.locator('text=Recomendaciones de Tratamiento Generadas por IA')).toBeVisible()

    // Captura con detalle expandido
    await page.screenshot({
      path: `evidencias/UC12/UC12_CP-CU12-03_captura_${prefix}detalle_expandido.png`,
      fullPage: false,
    })

    // Paso 5: Probar botón "Limpiar filtros"
    const botonLimpiar = page.locator('text=Limpiar filtros')
    await botonLimpiar.click()
    await page.waitForTimeout(300)
    await expect(inputBusqueda).toHaveValue('')

    // Paso 6: Búsqueda con cero coincidencias (Estado Vacío)
    await inputBusqueda.fill('PlagaInexistenteXYZ999')
    await page.waitForTimeout(300)
    await expect(page.locator('text=No se encontraron diagnósticos registrados en tu historial.')).toBeVisible()

    // Captura de estado vacío
    await page.screenshot({
      path: `evidencias/UC12/UC12_CP-CU12-03_captura_${prefix}sin_resultados.png`,
      fullPage: false,
    })
  })
})
