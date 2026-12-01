import assert from 'node:assert/strict'
import test from 'node:test'
import { MODULE_CATALOG, buildPayload, emptyAssessment } from '../utils/admin/assessment.ts'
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
  assert.equal(terms.warrantyDays, 30)
  assert.equal(terms.approvalDays, 5)
  assert.equal(terms.finalDeliverables.length, 3)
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
