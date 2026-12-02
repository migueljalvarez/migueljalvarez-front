import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildLegalVersionPayload,
  emptyLegalVersionForm,
  groupLegalVersions
} from '../utils/admin/legalVersions.ts'

const NOW = Date.UTC(2026, 11, 2, 12, 0, 0)

test('el formulario parte con la fecha de hoy y Privacidad', () => {
  assert.deepEqual(emptyLegalVersionForm('2026-12-02'), {
    page: 'privacy',
    versionDate: '2026-12-02',
    note: ''
  })
})

test('un formulario válido arma el cuerpo y recorta la nota', () => {
  const result = buildLegalVersionPayload(
    { page: 'terms', versionDate: '2026-12-02', note: '  Precios de referencia  ' },
    NOW
  )
  assert.deepEqual(result, {
    payload: { page: 'terms', versionDate: '2026-12-02', note: 'Precios de referencia' }
  })
})

test('rechaza página desconocida, fechas imposibles o futuras y notas vacías o largas', () => {
  const base = { page: 'privacy', versionDate: '2026-12-02', note: 'Cambio' }
  const errorsOf = form => buildLegalVersionPayload(form, NOW).errors
  assert.ok(errorsOf({ ...base, page: 'cookies' }).page)
  assert.ok(errorsOf({ ...base, versionDate: '2026-02-30' }).versionDate)
  assert.ok(errorsOf({ ...base, versionDate: '' }).versionDate)
  assert.match(errorsOf({ ...base, versionDate: '2026-12-10' }).versionDate, /futura/)
  assert.ok(errorsOf({ ...base, note: '   ' }).note)
  assert.ok(errorsOf({ ...base, note: 'x'.repeat(301) }).note)
  assert.equal(
    buildLegalVersionPayload({ ...base, versionDate: '2026-12-03' }, NOW).errors,
    undefined
  )
})

test('agrupa por página, de la más reciente a la más antigua', () => {
  const groups = groupLegalVersions([
    { id: '1', page: 'privacy', date: '2026-11-20', note: 'a' },
    { id: '2', page: 'terms', date: '2026-11-25', note: 'b' },
    { id: '3', page: 'privacy', date: '2026-12-02', note: 'c' }
  ])
  assert.deepEqual(
    groups.map(group => [group.page, group.items.map(item => item.id)]),
    [
      ['privacy', ['3', '1']],
      ['terms', ['2']]
    ]
  )
})
