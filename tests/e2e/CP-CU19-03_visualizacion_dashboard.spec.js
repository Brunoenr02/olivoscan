// ============================================================
// ARCHIVO: tests/e2e/CP-CU19-03_visualizacion_dashboard.spec.js
// CASO DE PRUEBA: CP-CU19-03 (Prueba Funcional E2E)
// MODULO: Métricas y Estadísticas de Monitoreo (UC-19 / RF-008)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { test, expect } from '@playwright/test'

test.describe('CP-CU19-03: Despliegue visual de gráficos y tarjetas de métricas en dashboard', () => {

  test.beforeEach(async ({ page }) => {
    // Interceptar llamadas a Supabase Auth y perfiles
    await page.route('**/*.supabase.co/**', async (route) => {
      const url = route.request().url()
      if (url.includes('/auth/v1/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'mock-jwt-token-dashboard-user',
            token_type: 'bearer',
            expires_in: 86400,
            expires_at: Math.floor(Date.now() / 1000) + 86400,
            user: { id: 'usr-agric-dashboard-01', email: 'augusto.agric@olivoscan.com' },
          }),
        })
      } else if (url.includes('/rest/v1/usuarios')) {
        const accept = route.request().headers()['accept'] || ''
        const perfilObj = {
          id: 'usr-agric-dashboard-01',
          nombre: 'Augusto Rivera',
          rol: 'agricultor',
          zona_geografica: 'La Yarada - Los Palos (Tacna)',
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

    // Inyectar sesión de autenticación en localStorage
    await page.addInitScript(() => {
      const expiresAt = Math.floor(Date.now() / 1000) + 86400
      const sesionMock = {
        access_token: 'mock-jwt-token-dashboard-user',
        token_type: 'bearer',
        expires_in: 86400,
        expires_at: expiresAt,
        refresh_token: 'mock-refresh-token',
        user: {
          id: 'usr-agric-dashboard-01',
          aud: 'authenticated',
          role: 'authenticated',
          email: 'augusto.agric@olivoscan.com',
          user_metadata: {
            nombre: 'Augusto Rivera',
            zona_geografica: 'La Yarada - Los Palos (Tacna)',
          },
        },
      }
      window.localStorage.setItem('sb-isolated-test-auth-token', JSON.stringify(sesionMock))
      window.localStorage.setItem('sb-placeholder-project-auth-token', JSON.stringify(sesionMock))
    })

    // Interceptar endpoint /api/dashboard
    await page.route('**/api/dashboard*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          datos: {
            totalAnalisis: 42,
            alertasActivas: 2,
            cultivosInfectados: 5,
            ultimoAnalisis: {
              id: 'ana-001',
              plaga_detectada: 'Mosca del olivo',
              plaga_corregida: null,
              creado_en: '2026-10-09T18:30:00Z',
              severidad: 'grave',
            },
            datosGrafico: [
              { mes: 'May 2026', sanas: 8, plagas: 2 },
              { mes: 'Jun 2026', sanas: 12, plagas: 5 },
              { mes: 'Jul 2026', sanas: 15, plagas: 9 },
              { mes: 'Ago 2026', sanas: 20, plagas: 14 },
              { mes: 'Sep 2026', sanas: 18, plagas: 8 },
              { mes: 'Oct 2026', sanas: 10, plagas: 4 },
            ],
            plagasMasFrecuentes: [
              { nombre: 'Mosca del olivo', cantidad: 18 },
              { nombre: 'Repilo del olivo (Spilocaea oleagina)', cantidad: 12 },
              { nombre: 'Cochinilla tiznada (Saissetia oleae)', cantidad: 7 },
              { nombre: 'Prays del olivo (Polilla)', cantidad: 5 },
            ],
          },
          error: null,
        }),
      })
    })
  })

  test('Debe desplegar la faja de bienvenida, tarjetas de métricas y gráfico mensual interactivo', async ({ page }, testInfo) => {
    // 1. Navegar a /dashboard
    await page.goto('/dashboard')
    await page.waitForLoadState('networkidle')

    // 2. Validar faja de bienvenida
    await expect(page.locator('h2')).toContainText('Hola, Augusto Rivera', { timeout: 15000 })
    await expect(page.locator('text=Nuevo Análisis')).toBeVisible()

    // 3. Validar las 4 tarjetas de indicadores clave
    // Tarjeta 1: Análisis Realizados
    await expect(page.locator('text=Análisis Realizados')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('span.text-3xl:has-text("42")')).toBeVisible()

    // Tarjeta 2: Zonas en Riesgo
    await expect(page.locator('text=Zonas en Riesgo (30d)')).toBeVisible()
    await expect(page.locator('span.text-3xl:has-text("5")')).toBeVisible()

    // Tarjeta 3: Alertas Activas
    await expect(page.locator('text=Casos Graves Detectados')).toBeVisible()
    await expect(page.locator('text=2 Activas')).toBeVisible()

    // Tarjeta 4: Último Diagnóstico
    await expect(page.locator('text=Último Diagnóstico')).toBeVisible()
    await expect(page.locator('text=Mosca del olivo').first()).toBeVisible()

    // 4. Validar panel de gráficos de barras SVG
    await expect(page.locator('text=Frecuencia de Diagnósticos (Últimos 6 Meses)')).toBeVisible()
    await expect(page.getByText('Hojas Sanas', { exact: true })).toBeVisible()
    await expect(page.getByText('Plagas', { exact: true })).toBeVisible()

    // Elemento SVG visible
    const graficoSvg = page.locator('svg').first()
    await expect(graficoSvg).toBeVisible()

    // 5. Capturar evidencia según viewport (Desktop o Mobile)
    const isMobile = testInfo.project.name.toLowerCase().includes('mobile')
    const screenshotPath = isMobile
      ? 'evidencias/UC19/UC19_CP-CU19-03_captura_dashboard_mobile.png'
      : 'evidencias/UC19/UC19_CP-CU19-03_captura_dashboard_desktop.png'

    await page.screenshot({
      path: screenshotPath,
      fullPage: false,
    })
  })
})
