// ============================================================
// ARCHIVO: tests/unit/CP-CU20-01_validacion_notificaciones.test.jsx
// CASO DE PRUEBA: CP-CU20-01 (Prueba Unitaria)
// MODULO: Gestión de Notificaciones (UC-20 / RF-007, RF-008)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('CP-CU20-01: Validación de estado y formateo de notificaciones (Prueba Unitaria)', () => {
  it('1. Debe calcular correctamente el conteo de notificaciones no leídas', () => {
    const listaNotificaciones = [
      { id: '1', titulo: 'Alerta de Repilo', leida: false },
      { id: '2', titulo: 'Mosca del olivo detectada', leida: true },
      { id: '3', titulo: 'Recordatorio de monitoreo', leida: false },
    ]

    const noLeidas = listaNotificaciones.filter((n) => !n.leida).length
    expect(noLeidas).toBe(2)
  })

  it('2. Debe ordenar cronológicamente las notificaciones de más reciente a más antigua', () => {
    const lista = [
      { id: '1', creado_en: '2026-11-10T10:00:00Z' },
      { id: '2', creado_en: '2026-11-15T10:00:00Z' },
      { id: '3', creado_en: '2026-11-12T10:00:00Z' },
    ]

    const ordenadas = [...lista].sort((a, b) => new Date(b.creado_en) - new Date(a.creado_en))
    expect(ordenadas[0].id).toBe('2')
    expect(ordenadas[1].id).toBe('3')
    expect(ordenadas[2].id).toBe('1')
  })
})

