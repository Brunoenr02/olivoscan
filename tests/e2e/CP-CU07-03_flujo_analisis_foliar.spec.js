// ============================================================
// ARCHIVO: tests/e2e/CP-CU07-03_flujo_analisis_foliar.spec.js
// CASO DE PRUEBA: CP-CU07-03 (Prueba Funcional E2E)
// MODULO: Inferencia y Diagnóstico con IA (UC-07 / RF-002)
// RESPONSABLE: Augusto Rivera
// ============================================================

import { test, expect } from '@playwright/test'
import path from 'path'

test.describe('CP-CU07-03: Flujo E2E de Inferencia Foliar con Gemini IA y Visualización de Resultados', () => {

  test('1. Agricultor sube foto de hoja de olivo con Repilo y recibe diagnóstico con IA, confianza y severidad', async ({ page }) => {
    // 1. Interceptar Supabase Auth y tabla usuarios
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
            user: {
              id: 'usr-agric-test-1111',
              email: 'agricultor.test@olivoscan.com',
              user_metadata: { nombre: 'Augusto Rivera', zona_geografica: 'La Yarada, Tacna' },
            },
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

    // 2. Inyectar sesión autenticada en localStorage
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

    // 3. Interceptar POST /api/analisis
    await page.route('**/api/analisis', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 200,
          contentType: 'application/json',
          body: JSON.stringify({
            datos: {
              id: 'diag-ia-7777-8888',
              usuario_id: 'usr-agric-test-1111',
              plaga_detectada: 'Repilo del olivo (Spilocaea oleagina)',
              confianza: 94.5,
              severidad: 'grave',
              descripcion: 'Manchas foliares circulares de aspecto oleoso con halo clorótico amarillento en haz de hoja, características de infección activa por Spilocaea oleagina.',
              imagen_url: '/images/repilo_olivo.png',
              recomendacion: `#### Tratamiento Organico y Preventivo
- **Control Cultural y Mecánico**: Realizar poda de aclareo para favorecer la ventilación de la copa tras la cosecha en el olivar de La Yarada.
- **Control Biológico y Ecológico**: Aplicar preparados de Caldo Bordelés o Cobre tribásico en periodos de alta humedad relativa.

#### Tratamiento Quimico
- **Control Químico (SENASA)**: Difenoconazol 25% EC o Tebufenpirad siguiendo dosis oficial del registro SENASA Perú.

#### Advertencias y Seguridad
- **Regulaciones y Seguridad**: Aplicar bajo supervisión técnica agronómica. Respetar los periodos de carencia antes de la cosecha.`,
              modelo_version: 'gemini-1.5-flash-v2.0',
              creado_en: '2026-11-17T15:30:00Z',
            },
            error: null,
          }),
        })
      } else {
        await route.continue()
      }
    })

    // 4. Navegar a /analisis
    await page.goto('/analisis')
    await page.waitForLoadState('networkidle')

    await expect(page.locator('h1')).toContainText('Diagnóstico de Plagas')

    const isMobile = page.viewportSize().width < 600

    // Capturar pantalla inicial
    if (isMobile) {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_mobile_inicial.png',
        fullPage: true,
      })
    } else {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_desktop_inicial.png',
        fullPage: true,
      })
    }

    // 5. Cargar imagen de hoja de olivo (repilo_olivo.png)
    const rutaImagen = path.resolve('public/images/repilo_olivo.png')
    const inputArchivo = page.locator('input[type="file"]').first()
    await inputArchivo.setInputFiles(rutaImagen)

    // Validar previsualización
    await expect(page.locator('text=Verifica tu fotografía')).toBeVisible({ timeout: 10000 })
    await expect(page.locator('img[alt="Previsualización de la hoja de olivo"]')).toBeVisible()

    // 6. Confirmar análisis pulsando botón Analizar
    const botonAnalizar = page.locator('button:has-text("Analizar")').last()
    await expect(botonAnalizar).toBeVisible()
    await botonAnalizar.click()

    // 7. Validar resultado del diagnóstico asistido por IA
    await expect(page.locator('text=Repilo del olivo (Spilocaea oleagina)')).toBeVisible({ timeout: 15000 })
    await expect(page.locator('text=94.5%')).toBeVisible()
    await expect(page.locator('text=Grave').first()).toBeVisible()
    await expect(page.locator('text=Plan de Tratamiento Sugerido por IA')).toBeVisible()

    // Capturar pantalla del diagnóstico final en alta resolución
    if (isMobile) {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_mobile_resultado_ia.png',
        fullPage: true,
      })
    } else {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_desktop_resultado_ia.png',
        fullPage: true,
      })
    }
  })

  test('2. Validación de rechazo cuando la imagen analizada no corresponde a la especie olivo', async ({ page }) => {
    // Interceptar Supabase Auth y tabla usuarios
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
            user: {
              id: 'usr-agric-test-1111',
              email: 'agricultor.test@olivoscan.com',
              user_metadata: { nombre: 'Augusto Rivera', zona_geografica: 'La Yarada, Tacna' },
            },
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

    // Interceptar respuesta de descarte de especie no olivo
    await page.route('**/api/analisis', async (route) => {
      if (route.request().method() === 'POST') {
        await route.fulfill({
          status: 400,
          contentType: 'application/json',
          body: JSON.stringify({
            datos: null,
            error: 'La imagen analizada no corresponde a una hoja de olivo (Olea europaea). Por favor, capture únicamente material foliar del olivo.',
          }),
        })
      } else {
        await route.continue()
      }
    })

    await page.goto('/analisis')
    await page.waitForLoadState('networkidle')

    const rutaImagen = path.resolve('public/images/repilo_olivo.png')
    const inputArchivo = page.locator('input[type="file"]').first()
    await inputArchivo.setInputFiles(rutaImagen)

    await expect(page.locator('text=Verifica tu fotografía')).toBeVisible({ timeout: 10000 })

    const botonAnalizar = page.locator('button:has-text("Analizar")').last()
    await botonAnalizar.click()

    // Validar mensaje de error
    await expect(page.locator('text=no corresponde a una hoja de olivo')).toBeVisible({ timeout: 10000 })

    // Capturar evidencia de discriminación de especie
    const isMobile = page.viewportSize().width < 600
    if (isMobile) {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_mobile_descarte_no_olivo.png',
        fullPage: true,
      })
    } else {
      await page.screenshot({
        path: 'evidencias/UC07/UC07_CP-CU07-03_captura_desktop_descarte_no_olivo.png',
        fullPage: true,
      })
    }
  })

})
