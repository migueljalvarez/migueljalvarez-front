import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import {
  ADJUSTMENT_WINDOW_DAYS,
  MODULE_CATALOG,
  buildPayload,
  emptyAssessment
} from '../utils/admin/assessment.ts'
import { proposalView } from '../utils/admin/proposal.ts'

const payload = buildPayload({
  ...emptyAssessment(),
  clientName: 'Cliente de ejemplo',
  title: 'Proyecto de ejemplo',
  modules: [MODULE_CATALOG[0]],
  price: '1000000',
  weeks: '4',
  hourlyRateUsd: '77',
  supportCostUsd: '33',
  trm: '4111',
  requiresSubcontracting: true,
  subcontractorRoles: 'Rol interno'
})

test('la propuesta lleva entregables, precio e hitos', () => {
  const view = proposalView(payload)
  assert.equal(view.title, 'Proyecto de ejemplo')
  assert.equal(view.total, 1000000)
  assert.equal(view.currency, 'COP')
  assert.equal(view.modules[0].deliverables.length, 3)
  assert.deepEqual(
    view.milestones.map(item => item.percentage),
    [50, 50]
  )
})

test('nunca incluye datos internos', () => {
  const text = JSON.stringify(proposalView(payload))
  for (const internal of ['Hours', 'internal', 'complexity', 'legalFlags', 'Rol interno', '4111']) {
    assert.ok(!text.includes(internal), internal)
  }
})

test('un contenido que no es una propuesta no se muestra', () => {
  assert.equal(proposalView({}), null)
})

test('las condiciones por defecto quedan guardadas en la propuesta', () => {
  const { terms } = proposalView(payload)
  assert.equal(terms.validityDays, 15)
  assert.equal(terms.warrantyDays, 10)
  assert.equal(terms.approvalDays, 5)
  assert.equal(terms.finalDeliverables.length, 3)
})

test('la ventana de ajustes es fija en 10 días hábiles y solo se enciende o apaga', () => {
  const build = warrantyDays =>
    buildPayload({ ...emptyAssessment(), clientName: 'C', title: 'P', warrantyDays }).terms
      .warrantyDays
  assert.equal(build('30'), ADJUSTMENT_WINDOW_DAYS)
  assert.equal(build(''), 0)
})

test('la hoja muestra la frase de Lex y no una garantía de N días', () => {
  const sheet = readFileSync(
    new URL('../components/admin/documents/proposal/ProposalSheet.vue', import.meta.url),
    'utf8'
  ).replace(/\s+/g, ' ')
  assert.ok(
    sheet.includes(
      'Ventana de ajustes: {{ ADJUSTMENT_WINDOW_DAYS }} días hábiles desde la entrega final para correcciones y ajustes sin costo dentro de lo pactado en esta propuesta. Todo cambio fuera de lo pactado se cotiza y se aprueba por escrito antes de empezar. No es una garantía de resultados de negocio.'
    )
  )
  assert.equal(ADJUSTMENT_WINDOW_DAYS, 10)
  assert.ok(!/garantía de\s+(\d|\{\{)/i.test(sheet))
})

test('una propuesta guardada sin condiciones no las inventa', () => {
  const old = { ...payload }
  delete old.terms
  assert.equal(proposalView(old).terms, null)
})

test('«No responsable de IVA» solo aparece si se marca', () => {
  assert.equal(proposalView(payload).terms.vatNote, '')
  const marked = buildPayload({
    ...emptyAssessment(),
    clientName: 'Cliente',
    title: 'Proyecto',
    showVatNote: true
  })
  assert.equal(proposalView(marked).terms.vatNote, 'No responsable de IVA.')
})
