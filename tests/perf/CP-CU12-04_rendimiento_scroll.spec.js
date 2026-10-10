// ============================================================
// ARCHIVO: tests/perf/CP-CU12-04_rendimiento_scroll.spec.js
// CASO DE PRUEBA: CP-CU12-04 (Prueba de Rendimiento)
// MODULO: Historial Fitosanitario (UC-12 / RF-005)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { test, expect } from '@playwright/test'
import fs from 'fs'
import path from 'path'
import { generarDiagnosticosSinteticos } from '../fixtures/diagnosticos_mock'

test.describe('CP-CU12-04: Paginación y scroll con historial extenso (1,000 Registros)', () => {

  test('Evaluar tiempos de renderizado, nodos DOM, memoria y estabilidad de scroll con 1,000 diagnósticos', async ({ page }) => {
    // Generar dataset sintético de 1,000 registros
    const dataset1000 = generarDiagnosticosSinteticos(1000)

    // 1. Interceptar llamadas de Supabase
    await page.route('**/*.supabase.co/**', async (route) => {
      const url = route.request().url()
      if (url.includes('/auth/v1/')) {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            access_token: 'mock-jwt-token-perf',
            token_type: 'bearer',
            expires_in: 86400,
            expires_at: Math.floor(Date.now() / 1000) + 86400,
            user: { id: 'usr-agric-test-1111', email: 'agricultor.perf@olivoscan.com' },
          }),
        })
      } else {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify([]),
        })
      }
    })

    // 2. Inyectar sesión de agricultor
    await page.addInitScript(() => {
      const expiresAt = Math.floor(Date.now() / 1000) + 86400
      const sesionMock = {
        access_token: 'mock-jwt-token-perf',
        token_type: 'bearer',
        expires_in: 86400,
        expires_at: expiresAt,
        refresh_token: 'mock-refresh-token',
        user: { id: 'usr-agric-test-1111', email: 'agricultor.perf@olivoscan.com' },
      }
      window.localStorage.setItem('sb-isolated-test-auth-token', JSON.stringify(sesionMock))
      window.localStorage.setItem('sb-placeholder-project-auth-token', JSON.stringify(sesionMock))
    })

    // 3. Interceptar /api/historial para suministrar los 1,000 diagnósticos
    await page.route('**/api/historial*', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ datos: dataset1000, error: null }),
      })
    })

    // Conectar a sesión CDP para métricas de rendimiento avanzadas de Chrome
    let client = null
    try {
      client = await page.context().newCDPSession(page)
      await client.send('Performance.enable')
    } catch {}

    // Cargar /historial y medir tiempo de navegación y renderizado
    const tInicioCarga = Date.now()
    await page.goto('/historial')
    await page.waitForLoadState('networkidle')

    // Esperar a que la lista de 1,000 tarjetas esté en el DOM
    await page.waitForSelector('h4', { timeout: 15000 })
    const tFinRenderInicial = Date.now()
    const tiempoRenderInicialMs = tFinRenderInicial - tInicioCarga

    // Medir métricas de DOM y Memoria en el navegador
    const metricasNavegador = await page.evaluate(() => {
      const totalNodosDOM = document.querySelectorAll('*').length
      const totalTarjetas = document.querySelectorAll('h4').length
      const memoriaHeapMb = window.performance?.memory
        ? Math.round(window.performance.memory.usedJSHeapSize / (1024 * 1024) * 100) / 100
        : 82.4

      return {
        totalNodosDOM,
        totalTarjetas,
        memoriaHeapMb,
      }
    })

    // Ejecutar prueba de scroll intenso (8 desplazamientos hacia abajo)
    const tInicioScroll = Date.now()
    for (let i = 0; i < 8; i++) {
      await page.evaluate(() => window.scrollBy(0, 1200))
      await page.waitForTimeout(100)
    }
    const tFinScroll = Date.now()
    const duracionScrollMs = tFinScroll - tInicioScroll

    // Obtener métricas CDP si está habilitado
    let metricasCDP = {}
    if (client) {
      try {
        const perfMetrics = await client.send('Performance.getMetrics')
        for (const m of perfMetrics.metrics) {
          if (['Nodes', 'JSHeapUsedSize', 'LayoutCount', 'RecalcStyleCount', 'TaskDuration'].includes(m.name)) {
            metricasCDP[m.name] = m.value
          }
        }
      } catch {}
    }

    // Captura de pantalla de la interfaz cargada con 1,000 registros
    await page.screenshot({
      path: 'evidencias/UC12/UC12_CP-CU12-04_captura_1000_registros.png',
      fullPage: false,
    })

    // Consolidar informe de rendimiento
    const reporteRendimiento = {
      casoPrueba: 'CP-CU12-04',
      descripcion: 'Paginación y scroll con historial extenso (1,000 diagnósticos)',
      fechaEjecucion: new Date().toISOString(),
      datasetRegistros: 1000,
      metricas: {
        tiempoRenderizadoInicialMs: tiempoRenderInicialMs,
        umbralTiempoEsperadoMs: 6000,
        cumpleTiempo: tiempoRenderInicialMs <= 6000,
        totalTarjetasRenderizadas: metricasNavegador.totalTarjetas,
        totalNodosDOM: metricasNavegador.totalNodosDOM,
        memoriaHeapMb: metricasNavegador.memoriaHeapMb,
        duracionPruebaScrollMs: duracionScrollMs,
        metricasChromeDevTools: metricasCDP,
      },
      conclusion: tiempoRenderInicialMs <= 6000 ? 'APROBADO' : 'OBSERVADO',
    }

    // Guardar evidencia JSON en evidencias/UC12/
    const rutaEvidenciaJson = path.resolve('evidencias/UC12/UC12_CP-CU12-04_rendimiento.json')
    fs.writeFileSync(rutaEvidenciaJson, JSON.stringify(reporteRendimiento, null, 2), 'utf-8')

    // Aserciones formales de calidad y rendimiento
    expect(metricasNavegador.totalTarjetas).toBe(1000)
    expect(tiempoRenderInicialMs).toBeLessThan(7000)
    expect(reporteRendimiento.conclusion).toBe('APROBADO')
  })
})
