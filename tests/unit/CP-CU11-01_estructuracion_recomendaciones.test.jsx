// ============================================================
// ARCHIVO: tests/unit/CP-CU11-01_estructuracion_recomendaciones.test.jsx
// CASO DE PRUEBA: CP-CU11-01 (Prueba Unitaria)
// MODULO: Recomendaciones Fitosanitarias (UC-11 / RF-006)
// RESPONSABLE: Augusto Rivera
// ============================================================

import React from 'react'
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import AnalisisRecomendacionTratamiento from '@/components/analisis/AnalisisRecomendacionTratamiento'

describe('CP-CU11-01: Estructuración y sanitización de recomendaciones fitosanitarias (Prueba Unitaria)', () => {
  it('1. Debe parsear y renderizar bloques de tratamiento orgánico y químico', () => {
    const textoRecomendacion = `
#### Control Orgánico / Cultural
- **Poda de aclareo**: Facilitar la aireación para evitar hongos.
- **Oxicloruro de Cobre**: Aplicación foliar preventiva al 0.3%.

#### Control Químico
- **Difenoconazol**: Aplicar 50cc/hl en brotación activa.

#### Advertencias y Seguridad
- **Periodo de carencia**: Respetar 14 días antes de cosecha.
`

    render(<AnalisisRecomendacionTratamiento recomendacionRaw={textoRecomendacion} />)

    expect(screen.getByText(/Tratamiento Orgánico y Preventivo/i)).toBeInTheDocument()
    expect(screen.getByText(/Tratamiento Químico \(Control Sintético\)/i)).toBeInTheDocument()
    expect(screen.getByText(/Poda de aclareo/i)).toBeInTheDocument()
    expect(screen.getByText(/Difenoconazol/i)).toBeInTheDocument()
  })

  it('2. Debe retornar null si no hay recomendaciones proporcionadas', () => {
    const { container } = render(<AnalisisRecomendacionTratamiento recomendacionRaw={null} />)
    expect(container.firstChild).toBeNull()
  })
})
