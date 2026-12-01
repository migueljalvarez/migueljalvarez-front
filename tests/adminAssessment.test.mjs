import assert from 'node:assert/strict'
import test from 'node:test'
import {
  MODULE_CATALOG,
  assessmentPayloadSchema,
  buildPayload,
  emptyAssessment,
  estimate,
  formFromPayload,
  importAssessment,
  milestoneAmounts,
  parseAmount,
  stepErrors
} from '../utils/admin/assessment.ts'

const form = (overrides = {}) => ({
  ...emptyAssessment(),
  clientName: 'Cliente de ejemplo',
  email: 'ejemplo@example.com',
  title: 'Proyecto de ejemplo',
  modules: [{ ...MODULE_CATALOG[0], leadHours: '16', qaHours: '4', supportHours: '4' }],
  weeks: '4',
  price: '2.500.000',
  hourlyRateUsd: '25',
  supportCostUsd: '10',
  trm: '4000',
  ...overrides
})

test('parseAmount entiende miles con punto y decimales con coma', () => {
  assert.equal(parseAmount('2.500.000'), 2500000)
  assert.equal(parseAmount('25,5'), 25.5)
  assert.equal(parseAmount('25.5'), 25.5)
  assert.equal(parseAmount('abc'), 0)
  assert.equal(parseAmount('-3'), 0)
})

test('estima en pesos con la TRM y calcula el margen', () => {
  // 16 h propias + 4 de apoyo + 4 de QA = 24 h
  const result = estimate(form())
  assert.equal(result.ownHours, 16)
  assert.equal(result.supportHours, 8)
  assert.equal(result.suggestedPrice, 24 * 25 * 4000)
  assert.equal(result.supportCost, 8 * 10 * 4000)
  assert.equal(result.margin, 2500000 - 320000)
})

test('en dólares no usa la TRM; en pesos sin TRM no sugiere', () => {
  assert.equal(estimate(form({ country: 'INT', trm: '' })).suggestedPrice, 600)
  assert.equal(estimate(form({ trm: '' })).suggestedPrice, null)
})

test('sin costo de apoyo no inventa el margen', () => {
  assert.equal(estimate(form({ supportCostUsd: '' })).margin, null)
})

test('los hitos suman exactamente el total', () => {
  assert.deepEqual(milestoneAmounts(1000001, [40, 30, 30]), [400000, 300000, 300001])
})

test('cada paso pide lo mínimo', () => {
  assert.deepEqual(Object.keys(stepErrors(emptyAssessment(), 0)), ['clientName', 'title'])
  assert.deepEqual(Object.keys(stepErrors(emptyAssessment(), 1)), ['modules'])
  assert.deepEqual(Object.keys(stepErrors(emptyAssessment(), 2)), ['price', 'weeks'])
  for (const step of [0, 1, 2]) assert.deepEqual(stepErrors(form(), step), {})
  const uneven = form({ milestones: [{ label: 'Único', percentage: '90' }] })
  assert.match(stepErrors(uneven, 2).milestones, /90 %/)
})

test('el borrador guardado se vuelve a abrir igual', () => {
  const payload = buildPayload(form())
  assert.equal(payload.timelineAndPricing.currency, 'COP')
  assert.equal(payload.timelineAndPricing.paymentMilestones[0].amount, 1250000)
  const reopened = formFromPayload(assessmentPayloadSchema.parse(payload))
  assert.deepEqual(buildPayload(reopened), payload)
})

test('importa la estructura del prompt, aun entre comillas de código', () => {
  const json = {
    source: 'JSON_IMPORT',
    clientInfo: { name: 'Ana', company: '', country: 'INT', email: '' },
    projectSummary: { title: 'Tienda', projectType: 'MVP' },
    modules: [{ name: 'Catálogo', deliverables: ['Listado'] }],
    exclusions: ['Otra cosa'],
    timelineAndPricing: { estimatedWeeks: 4, currency: 'USD', totalPrice: 0 }
  }
  const result = importAssessment('```json\n' + JSON.stringify(json) + '\n```')
  assert.equal(result.ok, true)
  assert.equal(result.form.source, 'JSON_IMPORT')
  assert.equal(result.form.price, '')
  assert.equal(result.form.extraExclusions, 'Otra cosa')
  assert.deepEqual(result.form.standardExclusions, [])
  assert.equal(result.form.milestones.length, 2)
})

test('rechaza texto que no es JSON o no tiene la forma', () => {
  assert.equal(importAssessment('hola').ok, false)
  assert.match(importAssessment('{"modules": []}').error, /clientInfo/)
})

test('el catálogo no trae horas', () => {
  for (const module of MODULE_CATALOG) {
    assert.equal(module.leadHours, '')
    assert.equal(module.designHours, '')
    assert.equal(module.supportHours, '')
    assert.equal(module.qaHours, '')
  }
})
