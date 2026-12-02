import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_SITE_SETTINGS,
  fillYearsToken,
  normalizeSiteSettings,
  yearsSince
} from '../utils/siteSettings.ts'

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

test('el año de inicio admite años razonables y vuelve a 2016 si es inválido', () => {
  assert.equal(normalizeSiteSettings({ careerStartYear: 2012 }).careerStartYear, 2012)
  for (const bad of [1989, 2101, 2016.5, '2016', null]) {
    assert.equal(normalizeSiteSettings({ careerStartYear: bad }).careerStartYear, 2016)
  }
})

test('los años se cuentan desde el año de inicio y nunca son negativos', () => {
  assert.equal(yearsSince(2016, new Date('2026-12-02T12:00:00')), 10)
  assert.equal(yearsSince(2016, new Date('2027-01-01T12:00:00')), 11)
  assert.equal(yearsSince(2030, new Date('2026-12-02T12:00:00')), 0)
})

test('{años} se reemplaza en todos los textos sin modificar el original', () => {
  const content = {
    intro: 'Llevo más de {años} años haciendo software.',
    stats: [
      { value: '{años}+', label: 'años haciendo software' },
      { value: '4', label: 'sectores' }
    ],
    tools: ['Nuxt'],
    cta: null,
    count: 3
  }
  const filled = fillYearsToken(content, 10)
  assert.equal(filled.intro, 'Llevo más de 10 años haciendo software.')
  assert.deepEqual(filled.stats, [
    { value: '10+', label: 'años haciendo software' },
    { value: '4', label: 'sectores' }
  ])
  assert.deepEqual(filled.tools, ['Nuxt'])
  assert.equal(filled.cta, null)
  assert.equal(filled.count, 3)
  assert.equal(content.stats[0].value, '{años}+')
  assert.equal(fillYearsToken('sin marcador', 10), 'sin marcador')
})
