import assert from 'node:assert/strict'
import test from 'node:test'
import { DEFAULT_SITE_SETTINGS, normalizeSiteSettings } from '../utils/siteSettings.ts'

test('sin respuesta de la API, todo vale su valor por defecto', () => {
  for (const raw of [undefined, null, 5, 'x', [], {}]) {
    assert.deepEqual(normalizeSiteSettings(raw), DEFAULT_SITE_SETTINGS)
  }
})

test('los valores válidos reemplazan a los de por defecto', () => {
  const settings = normalizeSiteSettings({
    responseHours: 48,
    depositPercent: 30,
    sellsOnline: true
  })
  assert.equal(settings.responseHours, 48)
  assert.equal(settings.depositPercent, 30)
  assert.equal(settings.sellsOnline, true)
  assert.equal(settings.queryDays, DEFAULT_SITE_SETTINGS.queryDays)
})

test('lo inválido vuelve a su valor por defecto, parámetro por parámetro', () => {
  const settings = normalizeSiteSettings({
    responseHours: 0,
    depositPercent: 101,
    queryDays: '10',
    claimDays: 2.5,
    queryExtensionDays: 999,
    sellsOnline: 'sí',
    availableForProjects: false
  })
  assert.equal(settings.responseHours, 24)
  assert.equal(settings.depositPercent, 50)
  assert.equal(settings.queryDays, 10)
  assert.equal(settings.claimDays, 15)
  assert.equal(settings.queryExtensionDays, 5)
  assert.equal(settings.sellsOnline, false)
  assert.equal(settings.availableForProjects, false)
})

test('claves desconocidas se ignoran y el resultado no comparte referencia con los valores por defecto', () => {
  const settings = normalizeSiteSettings({ desconocida: 1, __proto__: { responseHours: 3 } })
  assert.equal('desconocida' in settings, false)
  assert.equal(settings.responseHours, 24)
  settings.responseHours = 99
  assert.equal(DEFAULT_SITE_SETTINGS.responseHours, 24)
})
