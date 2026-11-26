import test from 'node:test'
import assert from 'node:assert/strict'
import { validarResultadoFitosanitario } from '../lib/fitosanitario/validate-result.mjs'

const base = {
  estado: 'sospecha', es_olivo: true,
  hipotesis: [{ nombre: 'Posible queresa', nombre_cientifico: null, motivo: 'Estructuras visibles compatibles' }],
  observaciones: ['Estructuras oscuras sobre una rama'],
  severidad: 'no_evaluable', limitaciones: ['No se distingue la especie'],
  recomendaciones_no_quimicas: [], fuentes_ids: [], requiere_revision_agronomica: true,
}

test('acepta una sospecha coherente', () => {
  assert.equal(validarResultadoFitosanitario(base).estado, 'sospecha')
})

test('rechaza una cita que el backend no entregó', () => {
  assert.throws(() => validarResultadoFitosanitario({ ...base, fuentes_ids: ['inventada'] }), /no fue entregada/)
})

test('rechaza sano con severidad leve', () => {
  assert.throws(() => validarResultadoFitosanitario({ ...base, estado: 'sano', hipotesis: [], severidad: 'leve' }), /no_aplica/)
})

test('rechaza sospecha sin hipótesis', () => {
  assert.throws(() => validarResultadoFitosanitario({ ...base, hipotesis: [] }), /al menos una hipótesis/)
})

