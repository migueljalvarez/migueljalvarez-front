import assert from 'node:assert/strict'
import test from 'node:test'
import {
  buildSettingsPayload,
  defaultText,
  groupSettings,
  parseSettingInteger,
  settingsFormFrom
} from '../utils/admin/siteSettings.ts'

const record = (key, overrides = {}) => ({
  key,
  label: key,
  hint: '',
  type: 'integer',
  min: 1,
  max: 168,
  default: 24,
  value: 24,
  isDefault: true,
  updatedAt: null,
  ...overrides
})
const flag = (key, value, def = false) =>
  record(key, { type: 'boolean', min: undefined, max: undefined, default: def, value })

test('un entero escrito debe ser número entero dentro del rango', () => {
  assert.deepEqual(parseSettingInteger(' 48 ', 1, 168), { ok: true, value: 48 })
  for (const bad of ['', '  ', 'doce', '2.5', '-3', '1e2', '0', '169']) {
    assert.equal(parseSettingInteger(bad, 1, 168).ok, false, bad)
  }
})

test('el formulario parte de lo que vale hoy cada parámetro', () => {
  const form = settingsFormFrom([record('responseHours', { value: 48 }), flag('sellsOnline', true)])
  assert.deepEqual(form, { responseHours: '48', sellsOnline: true })
})

test('sin cambios no se envía nada', () => {
  const records = [record('responseHours'), flag('sellsOnline', false)]
  const { payload, errors } = buildSettingsPayload(records, settingsFormFrom(records))
  assert.deepEqual(payload, {})
  assert.deepEqual(errors, {})
})

test('solo viaja lo que cambió; volver al valor por defecto envía null', () => {
  const records = [
    record('responseHours', { value: 48, isDefault: false }),
    record('depositPercent', { default: 50, value: 50, min: 0, max: 100 }),
    flag('sellsOnline', false)
  ]
  const form = { responseHours: '24', depositPercent: '30', sellsOnline: true }
  const { payload, errors } = buildSettingsPayload(records, form)
  assert.deepEqual(payload, { responseHours: null, depositPercent: 30, sellsOnline: true })
  assert.deepEqual(errors, {})
})

test('un valor inválido da error por parámetro y no bloquea el resto del análisis', () => {
  const records = [
    record('responseHours'),
    record('queryDays', { default: 10, value: 10, max: 30 })
  ]
  const { payload, errors } = buildSettingsPayload(records, {
    responseHours: 'mucho',
    queryDays: '12'
  })
  assert.equal(typeof errors.responseHours, 'string')
  assert.deepEqual(payload, { queryDays: 12 })
})

test('los parámetros se agrupan y los que no tienen grupo van a «Otros»', () => {
  const groups = groupSettings([
    record('responseHours'),
    flag('sellsOnline', false),
    record('parametroNuevo', { default: 1, value: 1 })
  ])
  assert.deepEqual(
    groups.map(group => [group.title, group.items.map(item => item.key)]),
    [
      ['Contacto', ['responseHours']],
      ['Estado del negocio', ['sellsOnline']],
      ['Otros', ['parametroNuevo']]
    ]
  )
})

test('el valor por defecto se muestra legible', () => {
  assert.equal(defaultText(record('responseHours')), '24')
  assert.equal(defaultText(flag('sellsOnline', false, false)), 'No')
  assert.equal(defaultText(flag('freeFirstConsultation', true, true)), 'Sí')
})
