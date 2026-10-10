// ============================================================
// ARCHIVO: tests/e2e/CP-CU15-03_compartir_diagnostico.spec.js
// CASO DE PRUEBA: CP-CU15-03 (Prueba Funcional E2E)
// MODULO: Trazabilidad y Compartición (UC-15 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

test.describe('CP-CU15-03: Compartir Diagnóstico y Acceso Público Externo', () => {

  test('1. Debe copiar el enlace público desde el historial y mostrar feedback visual', async ({ page, context }) => {
    // Otorgar permisos de portapapeles
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])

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

    // Inyectar sesión autenticada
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

    // Interceptar historial
    await page.route('**/api/historial*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ datos: MOCK_DIAGNOSTICOS_BASE, error: null }),
      })
    })

    await page.goto('/historial')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('h2')).toContainText('Historial de Diagnósticos', { timeout: 15000 })

    // Localizar botón de compartir en la primera tarjeta
    const botonCompartir = page.locator('button[title*="Copiar enlace para compartir"]').first()
    await expect(botonCompartir).toBeVisible()

    // Clic en botón compartir
    await botonCompartir.click()

    // Validar mensaje feedback '¡Copiado!'
    await expect(page.locator('text=¡Copiado!')).toBeVisible({ timeout: 5000 })

    // Capturar evidencia de enlace copiado
    await page.screenshot({
      path: 'evidencias/UC15/UC15_CP-CU15-03_captura_enlace_copiado.png',
      fullPage: false,
    })
  })

  test('2. Agrónomo externo consulta la vista pública sin iniciar sesión', async ({ browser }) => {
    // Crear contexto de incógnito completamente limpio (sin credenciales ni almacenamiento)
    const contextAnonimo = await browser.newContext()
    const pageAnonimo = await contextAnonimo.newPage()

    // Interceptar el endpoint público /api/analisis/compartido/ana-001
    await pageAnonimo.route('**/api/analisis/compartido/ana-001', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          datos: {
            ...MOCK_DIAGNOSTICOS_BASE[0],
            descripcion: 'Puntuaciones en la epidermis del fruto por picaduras de oviposición.',
            recomendacion: 'Tratamiento fitosanitario con spinosad o trampas cromotrópicas.',
            modelo_version: 'OlivoScan-YOLO-v1',
          },
          error: null,
        }),
      })
    })

    // Navegar directamente a la URL pública compartida
    await pageAnonimo.goto('/analisis/compartido/ana-001')
    await pageAnonimo.waitForLoadState('networkidle')

    // Verificar encabezados y banner de advertencia pública
    await expect(pageAnonimo.locator('text=Reporte Fitosanitario Compartido')).toBeVisible({ timeout: 10000 })
    await expect(pageAnonimo.locator('h1')).toContainText('Diagnóstico Fitosanitario')

    // Verificar datos técnicos del diagnóstico
    await expect(pageAnonimo.locator('h3').first()).toContainText('Mosca del olivo')
    await expect(pageAnonimo.locator('text=96.4%')).toBeVisible()
    await expect(pageAnonimo.locator('text=Puntuaciones en la epidermis')).toBeVisible()

    // Verificar recomendación técnica y botón CTA hacia login/registro
    await expect(pageAnonimo.locator('text=spinosad')).toBeVisible()
    await expect(pageAnonimo.getByRole('link', { name: 'Comenzar Ahora Gratis' })).toBeVisible()

    // Capturar evidencia de vista pública del agrónomo
    await pageAnonimo.screenshot({
      path: 'evidencias/UC15/UC15_CP-CU15-03_captura_vista_publica.png',
      fullPage: false,
    })

    await contextAnonimo.close()
  })

  test('3. Debe mostrar pantalla de error amigable cuando el reporte compartido no existe', async ({ browser }) => {
    const contextAnonimo = await browser.newContext()
    const pageAnonimo = await contextAnonimo.newPage()

    // Interceptar con error 404
    await pageAnonimo.route('**/api/analisis/compartido/ana-inexistente', async (route) => {
      await route.fulfill({
        status: 404,
        contentType: 'application/json',
        body: JSON.stringify({
          datos: null,
          error: 'El diagnóstico solicitado no existe o ha sido retirado por su propietario.',
        }),
      })
    })

    await pageAnonimo.goto('/analisis/compartido/ana-inexistente')
    await pageAnonimo.waitForLoadState('networkidle')

    // Validar mensaje amigable de no disponibilidad
    await expect(pageAnonimo.locator('text=Reporte no disponible')).toBeVisible({ timeout: 10000 })
    await expect(pageAnonimo.getByRole('link', { name: 'Registrarse en OlivoScan' })).toBeVisible()

    // Capturar evidencia de reporte inexistente
    await pageAnonimo.screenshot({
      path: 'evidencias/UC15/UC15_CP-CU15-03_captura_reporte_inexistente.png',
      fullPage: false,
    })

    await contextAnonimo.close()
  })
})
