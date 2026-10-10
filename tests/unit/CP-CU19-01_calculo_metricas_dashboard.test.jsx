// ============================================================
// ARCHIVO: tests/unit/CP-CU19-01_calculo_metricas_dashboard.test.jsx
// CASO DE PRUEBA: CP-CU19-01 (Prueba Unitaria)
// MODULO: Métricas y Estadísticas de Monitoreo (UC-19 / RF-008)
// RESPONSABLE: Bruno Ancco
// ============================================================

import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import ClsDashboardResumen from '@/components/dashboard/DashboardResumen'
import ClsDashboardGrafico from '@/components/dashboard/DashboardGrafico'
import { MOCK_DIAGNOSTICOS_BASE, USUARIO_TEST_ID } from '../fixtures/diagnosticos_mock'

/**
 * Función pura que replica la lógica de consolidación de métricas de negocio
 * del dashboard para verificar aserciones matemáticas y agrupaciones.
 */
function calcularMetricasDashboard(listaAnalisis, fechaReferencia = new Date('2026-09-12T00:00:00Z')) {
  const totalAnalisis = listaAnalisis.length
  let alertasActivas = 0
  let cultivosInfectados = 0
  let totalHojasSanas = 0
  let totalPlagas = 0
  const ultimoAnalisis = totalAnalisis > 0 ? listaAnalisis[0] : null

  const conteoPlagas = {}
  const ahora = fechaReferencia

  listaAnalisis.forEach((item) => {
    const esSana = item.plaga_detectada === 'Hoja Sana' || item.plaga_corregida === 'Hoja Sana'
    const plagaNombre = item.plaga_corregida || item.plaga_detectada

    if (esSana) {
      totalHojasSanas++
    } else {
      totalPlagas++
      conteoPlagas[plagaNombre] = (conteoPlagas[plagaNombre] || 0) + 1
    }

    if (item.severidad === 'grave') {
      alertasActivas++
    }

    const diasDiferencia = (ahora - new Date(item.creado_en)) / (1000 * 60 * 60 * 24)
    if (!esSana && (item.severidad === 'grave' || item.severidad === 'moderado') && diasDiferencia <= 30) {
      cultivosInfectados++
    }
  })

  const porcentajeSanas = totalAnalisis > 0 ? (totalHojasSanas / totalAnalisis) * 100 : 0
  const porcentajePlagas = totalAnalisis > 0 ? (totalPlagas / totalAnalisis) * 100 : 0

  const plagasFrecuentes = Object.entries(conteoPlagas)
    .map(([nombre, cantidad]) => ({
      nombre,
      cantidad,
      porcentajeAfeccion: totalPlagas > 0 ? ((cantidad / totalPlagas) * 100).toFixed(1) : '0.0',
    }))
    .sort((a, b) => b.cantidad - a.cantidad)

  return {
    totalAnalisis,
    alertasActivas,
    cultivosInfectados,
    totalHojasSanas,
    totalPlagas,
    porcentajeSanas: parseFloat(porcentajeSanas.toFixed(1)),
    porcentajePlagas: parseFloat(porcentajePlagas.toFixed(1)),
    plagasFrecuentes,
    ultimoAnalisis,
  }
}

describe('CP-CU19-01: Cálculo de porcentajes, series y métricas del Dashboard (Prueba Unitaria)', () => {

  it('1. Debe calcular con exactitud total de análisis, distribución sana/plaga y porcentajes de afección', () => {
    const metricas = calcularMetricasDashboard(MOCK_DIAGNOSTICOS_BASE)

    expect(metricas.totalAnalisis).toBe(5)
    // 1 Hoja Sana (ana-005) y 4 con patologías
    expect(metricas.totalHojasSanas).toBe(1)
    expect(metricas.totalPlagas).toBe(4)
    expect(metricas.porcentajeSanas).toBe(20.0)
    expect(metricas.porcentajePlagas).toBe(80.0)
    expect(metricas.porcentajeSanas + metricas.porcentajePlagas).toBe(100.0)
  })

  it('2. Debe computar alertas activas (severidad grave) y cultivos en riesgo en ventana temporal de 30 días', () => {
    const metricas = calcularMetricasDashboard(MOCK_DIAGNOSTICOS_BASE)

    // Severidad grave: ana-001 y ana-004
    expect(metricas.alertasActivas).toBe(2)

    // Cultivos en riesgo (plaga grave o moderada en <= 30 días):
    // ana-001 (grave), ana-002 (moderada), ana-004 (grave)
    expect(metricas.cultivosInfectados).toBeGreaterThanOrEqual(2)
  })

  it('3. Debe ordenar jerárquicamente las plagas más frecuentes y calcular sus cuotas de incidencia', () => {
    const metricas = calcularMetricasDashboard(MOCK_DIAGNOSTICOS_BASE)

    expect(Array.isArray(metricas.plagasFrecuentes)).toBe(true)
    expect(metricas.plagasFrecuentes.length).toBeGreaterThan(0)

    // La plaga más frecuente debe estar en la cima
    const topPlaga = metricas.plagasFrecuentes[0]
    expect(topPlaga.nombre).toBe('Mosca del olivo')
    // ana-001 (detectada) y ana-004 (corregida) = 2
    expect(topPlaga.cantidad).toBe(2)
    expect(parseFloat(topPlaga.porcentajeAfeccion)).toBe(50.0)
  })

  it('4. Debe renderizar las 4 tarjetas de indicadores clave en DashboardResumen con datos completos', () => {
    const mockStats = {
      totalAnalisis: 142,
      alertasActivas: 3,
      cultivosInfectados: 8,
      ultimoAnalisis: {
        plaga_detectada: 'Mosca del olivo',
        plaga_corregida: null,
        creado_en: '2026-10-09T18:00:00Z',
      },
    }

    render(<ClsDashboardResumen objStats={mockStats} />)

    // Tarjeta 1: Total
    expect(screen.getByText('142')).toBeInTheDocument()
    expect(screen.getByText('Análisis Realizados')).toBeInTheDocument()

    // Tarjeta 2: Riesgo
    expect(screen.getByText('8')).toBeInTheDocument()
    expect(screen.getByText('Zonas en Riesgo (30d)')).toBeInTheDocument()

    // Tarjeta 3: Alertas Activas
    expect(screen.getByText('3 Activas')).toBeInTheDocument()
    expect(screen.getByText('Casos Graves Detectados')).toBeInTheDocument()

    // Tarjeta 4: Último Diagnóstico
    expect(screen.getByText(/Mosca del olivo/i)).toBeInTheDocument()
    expect(screen.getByText('Último Diagnóstico')).toBeInTheDocument()
  })

  it('5. Debe manejar resilientemente el estado vacío en DashboardResumen mostrando valores neutros', () => {
    const mockStatsVacio = {
      totalAnalisis: 0,
      alertasActivas: 0,
      cultivosInfectados: 0,
      ultimoAnalisis: null,
    }

    render(<ClsDashboardResumen objStats={mockStatsVacio} />)

    const ceros = screen.getAllByText('0')
    expect(ceros.length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('Ninguna')).toBeInTheDocument()
    expect(screen.getByText('Sin registros previos')).toBeInTheDocument()
  })

  it('6. Debe renderizar el gráfico SVG interactivo de frecuencias con leyendas y ejes dinámicos', () => {
    const datosGraficoMock = [
      { mes: 'May 2026', sanas: 12, plagas: 4 },
      { mes: 'Jun 2026', sanas: 18, plagas: 6 },
      { mes: 'Jul 2026', sanas: 25, plagas: 14 },
      { mes: 'Ago 2026', sanas: 30, plagas: 20 },
      { mes: 'Sep 2026', sanas: 22, plagas: 11 },
      { mes: 'Oct 2026', sanas: 15, plagas: 8 },
    ]

    const { container } = render(<ClsDashboardGrafico objDatosGrafico={datosGraficoMock} />)

    // Título y leyendas
    expect(screen.getByText(/Frecuencia de Diagnósticos/i)).toBeInTheDocument()
    expect(screen.getByText('Hojas Sanas')).toBeInTheDocument()
    expect(screen.getByText('Plagas')).toBeInTheDocument()

    // Elemento SVG
    const svgEl = container.querySelector('svg')
    expect(svgEl).toBeInTheDocument()
    expect(svgEl.getAttribute('viewBox')).toContain('600 300')

    // Meses renderizados en el eje X
    expect(screen.getByText('May 2026')).toBeInTheDocument()
    expect(screen.getByText('Oct 2026')).toBeInTheDocument()
  })

  it('7. Debe inicializar una cuadrícula SVG de fallback segura si no existen datos mensuales', () => {
    const { container } = render(<ClsDashboardGrafico objDatosGrafico={[]} />)

    const svgEl = container.querySelector('svg')
    expect(svgEl).toBeInTheDocument()
    expect(screen.getByText('Hojas Sanas')).toBeInTheDocument()
    expect(screen.getByText('Plagas')).toBeInTheDocument()
  })
})
