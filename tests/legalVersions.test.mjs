import assert from 'node:assert/strict'
import test from 'node:test'
import {
  EMPTY_LEGAL_VERSIONS,
  formatLegalDate,
  lastUpdated,
  normalizeLegalVersions
} from '../utils/legalVersions.ts'

test('sin respuesta de la API, las listas quedan vacías', () => {
  for (const raw of [undefined, null, 5, 'x', [], {}]) {
    assert.deepEqual(normalizeLegalVersions(raw), EMPTY_LEGAL_VERSIONS)
  }
})

test('ordena de la más reciente a la más antigua y recorta la nota', () => {
  const { privacy } = normalizeLegalVersions({
    privacy: [
      { date: '2026-11-20', note: 'Primera versión' },
      { date: '2026-12-02', note: '  Plazos en un solo párrafo  ' }
    ]
  })
  assert.deepEqual(
    privacy.map(item => item.date),
    ['2026-12-02', '2026-11-20']
  )
  assert.equal(privacy[0].note, 'Plazos en un solo párrafo')
})

test('descarta fechas imposibles, notas vacías, repetidas y entradas que no son objetos', () => {
  const { terms } = normalizeLegalVersions({
    terms: [
      { date: '2026-02-30', note: 'No existe' },
      { date: '26-11-20', note: 'Formato malo' },
      { date: '2026-11-25', note: '   ' },
      { date: '2026-11-25', note: 'Sí' },
      { date: '2026-11-25', note: 'Repetida' },
      null,
      'texto',
      { date: 5, note: 'x' }
    ]
  })
  assert.deepEqual(terms, [{ date: '2026-11-25', note: 'Sí' }])
})

test('claves heredadas o desconocidas no entran', () => {
  const polluted = normalizeLegalVersions({ cookies: [{ date: '2026-11-25', note: 'x' }] })
  assert.deepEqual(polluted, EMPTY_LEGAL_VERSIONS)
  const proto = normalizeLegalVersions(
    Object.create({ privacy: [{ date: '2026-11-25', note: 'x' }] })
  )
  assert.deepEqual(proto, EMPTY_LEGAL_VERSIONS)
})

test('la última actualización es la de la versión más reciente o, sin versiones, la de respaldo', () => {
  assert.equal(lastUpdated([{ date: '2026-12-02', note: 'a' }], '2026-11-20'), '2026-12-02')
  assert.equal(lastUpdated([], '2026-11-20'), '2026-11-20')
})

test('la fecha se escribe en español sin desfase', () => {
  assert.equal(formatLegalDate('2026-12-02'), '2 de diciembre de 2026')
  assert.equal(formatLegalDate('2026-01-01'), '1 de enero de 2026')
})
