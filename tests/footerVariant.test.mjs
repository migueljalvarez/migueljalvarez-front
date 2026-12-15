import assert from 'node:assert/strict'
import test from 'node:test'
import { contactCompactCopy, HOME_COPY } from '../constants/common/index.ts'
import { footerVariant } from '../utils/footerVariant.ts'

test('footerVariant: compact y legal se respetan; lo demás es el pie completo', () => {
  assert.equal(footerVariant('compact'), 'compact')
  assert.equal(footerVariant('legal'), 'legal')
  assert.equal(footerVariant(undefined), 'full')
  assert.equal(footerVariant('otro'), 'full')
})

test('contactCompactCopy: sin variante conserva el texto legal', () => {
  const copy = contactCompactCopy(undefined, { responseHours: 24 })
  assert.equal(copy.heading, '¿Tienes dudas sobre este documento?')
  assert.equal(copy.heading, HOME_COPY.contact.compact.heading)
  assert.match(copy.description, /^Escríbeme; procuro responder en menos de 24 horas hábiles\.$/)
})

test('contactCompactCopy: portfolio usa el texto aprobado con las horas reales', () => {
  const copy = contactCompactCopy('portfolio', { responseHours: 12 })
  assert.equal(copy.heading, '¿Viste algo parecido a lo que necesitas?')
  assert.equal(
    copy.description,
    'Escríbeme y vemos si encaja; procuro responder en menos de 12 horas hábiles.'
  )
})
