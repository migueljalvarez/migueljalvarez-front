import assert from 'node:assert/strict'
import test from 'node:test'
import {
  NO_LINK,
  documentFormDefaults,
  documentFormSchema,
  filterDocuments,
  formatDocumentDate,
  voidReasonSchema
} from '../utils/admin/legalDocuments.ts'

test('el formulario convierte «sin vínculo» en null y recorta el nombre', () => {
  const parsed = documentFormSchema.parse({
    docType: 'invoice',
    title: '  Anticipo  ',
    clientId: NO_LINK,
    projectId: 'abc'
  })
  assert.deepEqual(parsed, {
    docType: 'invoice',
    title: 'Anticipo',
    clientId: null,
    projectId: 'abc'
  })
})

test('un documento nuevo exige tipo y nombre', () => {
  const result = documentFormSchema.safeParse(documentFormDefaults(null))
  assert.equal(result.success, false)
  assert.deepEqual(
    result.error.issues.map(issue => issue.path[0]),
    ['docType', 'title']
  )
})

test('anular exige un motivo de hasta 500 caracteres', () => {
  assert.equal(voidReasonSchema.safeParse({ reason: '   ' }).success, false)
  assert.equal(voidReasonSchema.safeParse({ reason: 'a'.repeat(501) }).success, false)
  assert.equal(voidReasonSchema.safeParse({ reason: 'Valor equivocado' }).success, true)
})

test('filtra por estado', () => {
  const documents = [{ status: 'draft' }, { status: 'issued' }, { status: 'voided' }]
  assert.equal(filterDocuments(documents, 'all').length, 3)
  assert.deepEqual(filterDocuments(documents, 'issued'), [{ status: 'issued' }])
})

test('la fecha usa la hora de Colombia', () => {
  assert.match(formatDocumentDate('2026-01-01T02:00:00.000Z'), /31.*dic.*2025/)
})
