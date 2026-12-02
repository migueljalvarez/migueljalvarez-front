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
  parseNumber,
  payloadLimitError,
  projectPrefill,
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

test('parseNumber lee decimales con punto o coma y parseAmount no los multiplica por mil', () => {
  assert.equal(parseNumber('0.125'), 0.125)
  assert.equal(parseNumber('33.333'), 33.333)
  assert.equal(parseNumber('2,5'), 2.5)
  assert.equal(parseAmount('0.125'), 0.125)
  assert.equal(parseAmount('4.123,45'), 4123.45)
  assert.equal(parseAmount('2.500'), 2500)
})

test('hitos con decimales que suman 100 son válidos', () => {
  const milestones = ['33.3', '33.3', '33.4'].map((percentage, i) => ({
    label: 'Hito ' + i,
    percentage
  }))
  assert.equal(stepErrors(form({ milestones }), 2).milestones, undefined)
})

test('un correo largo del cliente se guarda y se vuelve a abrir', () => {
  const email = 'a'.repeat(200) + '@example.com'
  const payload = buildPayload(form({ email }))
  assert.equal(assessmentPayloadSchema.safeParse(payload).success, true)
})

test('al guardar se avisa de textos que luego no se podrían leer', () => {
  assert.equal(payloadLimitError(form()), '')
  const long = form({ modules: [{ ...MODULE_CATALOG[0], deliverables: 'x'.repeat(600) }] })
  assert.match(payloadLimitError(long), /modules/)
  const manyMilestones = form({
    milestones: Array.from({ length: 11 }, () => ({ label: 'h', percentage: '9' }))
  })
  assert.match(payloadLimitError(manyMilestones), /paymentMilestones/)
})

test('la propuesta precarga el proyecto: nombre, tarifa, horas y plazo', () => {
  const payload = buildPayload(
    form({
      modules: [
        {
          ...MODULE_CATALOG[0],
          leadHours: '16',
          designHours: '2.5',
          supportHours: '4',
          qaHours: '4'
        }
      ],
      weeks: '4'
    })
  )
  const prefill = projectPrefill(payload, '2026-12-01')
  assert.equal(prefill.name, 'Proyecto de ejemplo')
  assert.equal(prefill.rateUsd, '25')
  assert.equal(prefill.budgetHours, '26.5')
  assert.equal(prefill.startDate, '2026-12-01')
  assert.equal(prefill.deadline, '2026-12-29')
})

test('la precarga deja vacío lo que la propuesta no trae y rechaza lo que no es propuesta', () => {
  const payload = buildPayload(
    form({ hourlyRateUsd: '', modules: [MODULE_CATALOG[0]], weeks: '1.5' })
  )
  const prefill = projectPrefill(payload, '2026-12-30')
  assert.equal(prefill.rateUsd, '')
  assert.equal(prefill.budgetHours, '')
  assert.equal(prefill.deadline, '2027-01-10')
  assert.equal(projectPrefill({}, '2026-12-01'), null)
})
