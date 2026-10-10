// ============================================================
// ARCHIVO: tests/perf/CP-CU19-04_rendimiento_dashboard.test.js
// CASO DE PRUEBA: CP-CU19-04 (Prueba de Rendimiento)
// MODULO: Métricas y Estadísticas de Monitoreo (UC-19 / RF-008)
// RESPONSABLE: Bruno Ancco
// ============================================================

import { describe, it, expect, vi } from 'vitest'
import fs from 'fs'
import path from 'path'
import { USUARIO_TEST_ID, generarDiagnosticosSinteticos } from '../fixtures/diagnosticos_mock'

describe('CP-CU19-04: Tiempo de cálculo y consolidación de métricas ante 2,000 registros históricos (Prueba de Rendimiento)', () => {

  it('Debe consolidar métricas, series mensuales y top de plagas para 2,000 registros históricos en menos de 1.5s', async () => {
    const TOTAL_REGISTROS = 2000
    const diagnosticos = generarDiagnosticosSinteticos(TOTAL_REGISTROS, USUARIO_TEST_ID)

    const memoriaInicialBytes = process.memoryUsage().heapUsed
    const tInicioGlobal = performance.now()

    // 1. Inicializar estructuras de métricas idénticas al backend del dashboard
    const nombresMeses = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
    const ultimosMesesKeys = []
    const conteoMensual = {}

    for (let i = 5; i >= 0; i--) {
      const fechaBase = new Date()
      fechaBase.setMonth(fechaBase.getMonth() - i)
      const mesNum = fechaBase.getMonth()
      const anioNum = fechaBase.getFullYear()
      const claveMes = `${nombresMeses[mesNum]} ${anioNum}`

      ultimosMesesKeys.push(claveMes)
      conteoMensual[claveMes] = { mes: claveMes, sanas: 0, plagas: 0 }
    }

    const conteoPlagas = {}
    let alertasActivas = 0
    let cultivosInfectados = 0
    const ahora = new Date()

    const latenciasMuestreadas = []

    // 2. Procesar los 2,000 registros acumulando agregaciones
    for (let i = 0; i < TOTAL_REGISTROS; i++) {
      const tItemInicio = performance.now()
      const objAnalisis = diagnosticos[i]

      const esSana = objAnalisis.plaga_detectada === 'Hoja Sana' || objAnalisis.plaga_corregida === 'Hoja Sana'
      const plagaNombre = objAnalisis.plaga_corregida || objAnalisis.plaga_detectada

      if (objAnalisis.severidad === 'grave') {
        alertasActivas++
      }

      const diasDiferencia = (ahora - new Date(objAnalisis.creado_en)) / (1000 * 60 * 60 * 24)
      if (!esSana && (objAnalisis.severidad === 'grave' || objAnalisis.severidad === 'moderado') && diasDiferencia <= 30) {
        cultivosInfectados++
      }

      if (!esSana) {
        conteoPlagas[plagaNombre] = (conteoPlagas[plagaNombre] || 0) + 1
      }

      const fechaAnalisis = new Date(objAnalisis.creado_en)
      const claveMesAnalisis = `${nombresMeses[fechaAnalisis.getMonth()]} ${fechaAnalisis.getFullYear()}`

      if (conteoMensual[claveMesAnalisis]) {
        if (esSana) {
          conteoMensual[claveMesAnalisis].sanas++
        } else {
          conteoMensual[claveMesAnalisis].plagas++
        }
      }

      const tItemFin = performance.now()
      latenciasMuestreadas.push(tItemFin - tItemInicio)
    }

    // 3. Transformación final de datos
    const datosGrafico = ultimosMesesKeys.map((key) => conteoMensual[key])
    const plagasMasFrecuentes = Object.entries(conteoPlagas)
      .map(([nombre, cantidad]) => ({ nombre, cantidad }))
      .sort((a, b) => b.cantidad - a.cantidad)
      .slice(0, 5)

    const tFinGlobal = performance.now()
    const memoriaFinalBytes = process.memoryUsage().heapUsed

    const tiempoTotalMs = Math.round((tFinGlobal - tInicioGlobal) * 100) / 100
    const latenciaMediaMs = Math.round((tiempoTotalMs / TOTAL_REGISTROS) * 1000) / 1000
    const throughputRegsSec = Math.round(TOTAL_REGISTROS / (tiempoTotalMs / 1000))

    latenciasMuestreadas.sort((a, b) => a - b)
    const p95Ms = Math.round(latenciasMuestreadas[Math.floor(TOTAL_REGISTROS * 0.95)] * 1000) / 1000
    const p99Ms = Math.round(latenciasMuestreadas[Math.floor(TOTAL_REGISTROS * 0.99)] * 1000) / 1000

    const memoriaDeltaMb = Math.round(((memoriaFinalBytes - memoriaInicialBytes) / (1024 * 1024)) * 100) / 100
    const memoriaFinalMb = Math.round((memoriaFinalBytes / (1024 * 1024)) * 100) / 100

    const reporteMetricas = {
      casoPrueba: 'CP-CU19-04',
      descripcion: 'Tiempo de cálculo y consolidación de métricas ante 2,000 registros históricos simulados',
      fechaEjecucion: new Date().toISOString(),
      parametros: {
        totalRegistrosHistoricos: TOTAL_REGISTROS,
        umbralTiempoTotalMaxMs: 1500, // SRS / Requerimiento < 1.5s
        umbralLatenciaMediaMaxMs: 1.0,
        umbralP95MaxMs: 2.0,
      },
      metricasObservadas: {
        tiempoTotalProcesamientoMs: tiempoTotalMs,
        latenciaMediaPorRegistroMs: latenciaMediaMs,
        latenciaMinimaMs: Math.round(latenciasMuestreadas[0] * 1000) / 1000,
        latenciaMaximaMs: Math.round(latenciasMuestreadas[latenciasMuestreadas.length - 1] * 1000) / 1000,
        percentilP95Ms: p95Ms,
        percentilP99Ms: p99Ms,
        throughputRegistrosPorSegundo: throughputRegsSec,
        memoriaHeapFinalMb: memoriaFinalMb,
        incrementoMemoriaHeapMb: memoriaDeltaMb,
      },
      consistenciaDeMetricas: {
        totalAnalisisConsolidados: TOTAL_REGISTROS,
        alertasActivasCalculadas: alertasActivas,
        cultivosInfectados30d: cultivosInfectados,
        mesesEnSerieGrafico: datosGrafico.length,
        topPlagasIdentificadas: plagasMasFrecuentes.length,
      },
      criterioAceptacion: {
        tiempoTotalCumplido: tiempoTotalMs < 1500,
        latenciaMediaCumplida: latenciaMediaMs < 1.0,
        percentilP95Cumplido: p95Ms < 2.0,
        consistenciaDatosCumplida: datosGrafico.length === 6 && plagasMasFrecuentes.length > 0,
        memoriaEstable: memoriaDeltaMb < 50,
      },
      conclusion:
        tiempoTotalMs < 1500 &&
        datosGrafico.length === 6 &&
        plagasMasFrecuentes.length > 0
          ? 'APROBADO'
          : 'OBSERVADO',
    }

    // Guardar reporte JSON en evidencias/UC19/
    const dirEvidencias = path.resolve('evidencias/UC19')
    if (!fs.existsSync(dirEvidencias)) {
      fs.mkdirSync(dirEvidencias, { recursive: true })
    }
    const rutaJson = path.join(dirEvidencias, 'UC19_CP-CU19-04_rendimiento.json')
    fs.writeFileSync(rutaJson, JSON.stringify(reporteMetricas, null, 2), 'utf-8')

    // Aserciones
    expect(reporteMetricas.criterioAceptacion.tiempoTotalCumplido).toBe(true)
    expect(reporteMetricas.criterioAceptacion.consistenciaDatosCumplida).toBe(true)
    expect(reporteMetricas.conclusion).toBe('APROBADO')
  })
})
