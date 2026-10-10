// ============================================================
// ARCHIVO: tests/unit/CP-CU18-01_reglas_alertas.test.jsx
// CASO DE PRUEBA: CP-CU18-01 (Prueba Unitaria)
// MODULO: Alertas Estacionales y Prevención Fitosanitaria (UC-18 / RF-007)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import CatalogoAlertaEstacional from '@/components/catalogo/CatalogoAlertaEstacional'
import { MOCK_PLAGAS_BASE } from '../fixtures/plagas_mock'

describe('CP-CU18-01: Evaluación de reglas de alertas estacionales (Prueba Unitaria)', () => {

  beforeEach(() => {
    vi.clearAllMocks()
    vi.useRealTimers()
  })

  it('1. Debe desplegar "Riesgo Activo" y listar las plagas correspondientes cuando el mes actual coincide con su periodo de riesgo', () => {
    // Simular fecha en Octubre (mes 9 en 0-indexed Date)
    const fechaOctubre = new Date(2026, 9, 15) // Octubre
    vi.useFakeTimers()
    vi.setSystemTime(fechaOctubre)

    render(
      <CatalogoAlertaEstacional
        plagas={MOCK_PLAGAS_BASE}
        zonaUsuario="Valle de La Yarada - Los Palos"
      />
    )

    // En octubre, según MOCK_PLAGAS_BASE, coinciden:
    // - Mosca del olivo (Julio-Noviembre)
    // - Prays del olivo (Septiembre-Octubre)
    // - Cochinilla tiznada (Junio-Octubre)
    // - Repilo del olivo (Octubre-Noviembre)
    expect(screen.getByText('Riesgo Estacional - Octubre')).toBeInTheDocument()
    expect(screen.getByText('Riesgo Activo')).toBeInTheDocument()
    expect(screen.getByText('Mosca del olivo')).toBeInTheDocument()
    expect(screen.getByText('Prays del olivo (Polilla)')).toBeInTheDocument()
    expect(screen.getByText('Cochinilla tiznada (Saissetia oleae)')).toBeInTheDocument()
    expect(screen.getByText('Repilo del olivo (Spilocaea oleagina)')).toBeInTheDocument()
  })

  it('2. Debe desplegar "Follaje Seguro" cuando el mes actual no presenta condiciones de riesgo activo', () => {
    // Simular fecha en Diciembre (mes 11 en 0-indexed Date) donde ninguna plaga del mock tiene riesgo
    const fechaDiciembre = new Date(2026, 11, 20) // Diciembre
    vi.useFakeTimers()
    vi.setSystemTime(fechaDiciembre)

    render(
      <CatalogoAlertaEstacional
        plagas={MOCK_PLAGAS_BASE}
        zonaUsuario="Valle Viejo de Pocollay"
      />
    )

    expect(screen.getByText('Riesgo Estacional - Diciembre')).toBeInTheDocument()
    expect(screen.getByText('Follaje Seguro')).toBeInTheDocument()
    expect(
      screen.getByText(/no se registran amenazas estacionales críticas activas por defecto para tu cultivo/i)
    ).toBeInTheDocument()
    expect(screen.queryByText('Mosca del olivo')).not.toBeInTheDocument()
  })

  it('3. Debe mostrar la zona geográfica del agricultor cuando está configurada en su perfil', () => {
    render(
      <CatalogoAlertaEstacional
        plagas={MOCK_PLAGAS_BASE}
        zonaUsuario="La Yarada - Lote 12 (Tacna)"
      />
    )

    expect(screen.getByText('Zona del Agricultor:')).toBeInTheDocument()
    expect(screen.getByText('La Yarada - Lote 12 (Tacna)')).toBeInTheDocument()
  })

  it('4. Debe presentar fallback "No especificada en perfil" cuando el agricultor no tiene zona registrada', () => {
    render(
      <CatalogoAlertaEstacional
        plagas={MOCK_PLAGAS_BASE}
        zonaUsuario=""
      />
    )

    expect(screen.getByText('No especificada en perfil')).toBeInTheDocument()
  })

  it('5. Debe manejar robustamente catálogos vacíos o plagas sin campo meses_riesgo sin arrojar excepciones', () => {
    const plagasAnomalas = [
      { id: 'p-1', nombre: 'Plaga Sin Meses' },
      { id: 'p-2', nombre: 'Plaga con Null', meses_riesgo: null },
      { id: 'p-3', nombre: 'Plaga con Arreglo Vacío', meses_riesgo: [] },
    ]

    expect(() => {
      render(
        <CatalogoAlertaEstacional
          plagas={plagasAnomalas}
          zonaUsuario="Magollo"
        />
      )
    }).not.toThrow()

    expect(screen.getByText('Follaje Seguro')).toBeInTheDocument()
  })

  it('6. Debe filtrar únicamente las plagas del mes relevante cuando solo una tiene riesgo en ese periodo', () => {
    // Simular Febrero (mes 1 en 0-indexed Date)
    // En febrero, solo 'Repilo del olivo' tiene riesgo activo en MOCK_PLAGAS_BASE
    const fechaFebrero = new Date(2026, 1, 10)
    vi.useFakeTimers()
    vi.setSystemTime(fechaFebrero)

    render(
      <CatalogoAlertaEstacional
        plagas={MOCK_PLAGAS_BASE}
        zonaUsuario="Sama Las Yaras"
      />
    )

    expect(screen.getByText('Riesgo Estacional - Febrero')).toBeInTheDocument()
    expect(screen.getByText('Riesgo Activo')).toBeInTheDocument()
    expect(screen.getByText('Repilo del olivo (Spilocaea oleagina)')).toBeInTheDocument()
    expect(screen.queryByText('Mosca del olivo')).not.toBeInTheDocument()
    expect(screen.queryByText('Prays del olivo (Polilla)')).not.toBeInTheDocument()
  })
})
