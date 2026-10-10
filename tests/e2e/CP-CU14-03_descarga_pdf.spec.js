// ============================================================
// ARCHIVO: tests/e2e/CP-CU14-03_descarga_pdf.spec.js
// CASO DE PRUEBA: CP-CU14-03 (Prueba Funcional E2E)
// MODULO: Reportabilidad y Exportación PDF (UC-14 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { MOCK_DIAGNOSTICOS_BASE } from '../fixtures/diagnosticos_mock'

test.describe('CP-CU14-03: Descarga E2E del reporte técnico en PDF', () => {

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

  test('Debe pulsar el botón Exportar a PDF y descargar el reporte técnico generado', async ({ page }) => {
    // Navegar al historial
    await page.goto('/historial')
    await page.waitForLoadState('networkidle')

    // Esperar a que el encabezado y las tarjetas de diagnósticos estén presentes
    await expect(page.locator('h2')).toContainText('Historial de Diagnósticos', { timeout: 15000 })
    const tarjetas = page.locator('h4')
    await expect(tarjetas.first()).toBeVisible({ timeout: 10000 })

    // Captura antes de exportar
    await page.screenshot({
      path: 'evidencias/UC14/UC14_CP-CU14-03_captura_boton_exportar.png',
      fullPage: false,
    })

    // Localizar botón de Exportar PDF de la primera tarjeta
    const botonExportar = page.locator('button[title*="Exportar a PDF"]').first()
    await expect(botonExportar).toBeVisible()

    // Configurar escucha de evento de descarga del navegador
    const downloadPromise = page.waitForEvent('download', { timeout: 20000 })

    // Hacer clic en el botón de exportación a PDF
    await botonExportar.click()

    // Esperar a que el archivo se genere y comience la descarga
    const download = await downloadPromise
    const nombreSugerido = download.suggestedFilename()

    // Validar nombre dinámico de archivo generado
    expect(nombreSugerido).toMatch(/^olivoscan-reporte-.*\.pdf$/)

    // Guardar archivo descargado en la carpeta de evidencias
    const rutaDestino = path.resolve('evidencias/UC14/olivoscan-reporte-descargado.pdf')
    await download.saveAs(rutaDestino)

    // Validar que el archivo físico exista en disco y tenga peso significativo (> 1KB)
    expect(fs.existsSync(rutaDestino)).toBe(true)
    const stats = fs.statSync(rutaDestino)
    expect(stats.size).toBeGreaterThan(1000)

    // Captura tras la descarga
    await page.screenshot({
      path: 'evidencias/UC14/UC14_CP-CU14-03_captura_descarga_exitosa.png',
      fullPage: false,
    })
  })
})
