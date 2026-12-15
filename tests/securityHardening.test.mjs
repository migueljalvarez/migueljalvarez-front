import assert from 'node:assert/strict'
import test from 'node:test'
import { tokenPolicy } from '../server/utils/formToken.ts'
import { isTrackOriginAllowed } from '../server/utils/sameOrigin.ts'
import { logRejection, rejectionLine } from '../server/utils/securityLog.ts'
import { serializeJsonLd } from '../utils/jsonLd.ts'

const SITE = ['https://www.migueljalvarez.com']

test('JSON-LD: un texto con </script> no cierra la etiqueta y sigue siendo JSON válido', () => {
  const data = { name: 'Hola </script><script>alert(1)</script>' }
  const out = serializeJsonLd(data)
  assert.ok(!out.includes('<'))
  assert.deepEqual(JSON.parse(out), data)
})

test('conteo de clics: exige Origin o Referer propio', () => {
  assert.equal(isTrackOriginAllowed('https://www.migueljalvarez.com', undefined, SITE), true)
  assert.equal(isTrackOriginAllowed(undefined, 'https://www.migueljalvarez.com/x', SITE), true)
  assert.equal(isTrackOriginAllowed('https://otro.example', undefined, SITE), false)
  assert.equal(isTrackOriginAllowed(undefined, undefined, SITE), false)
})

test('registro de rechazos: una línea con solo el código, sin datos personales', () => {
  const lines = []
  const original = console.warn
  console.warn = line => lines.push(String(line))
  try {
    logRejection('contact', 'rate_limited')
  } finally {
    console.warn = original
  }
  assert.equal(lines.length, 1)
  assert.equal(lines[0], rejectionLine('contact', 'rate_limited'))
  assert.match(lines[0], /^\[security\] rejected route=\w+ code=[a-z_]+$/)
  assert.ok(!/@|\d+\.\d+\.\d+\.\d+/.test(lines[0]))
})

test('token del formulario: producción sin clave falla cerrado; con clave exige; desarrollo sin clave lo omite', () => {
  assert.equal(tokenPolicy('', true), 'closed')
  assert.equal(tokenPolicy(undefined, true), 'closed')
  assert.equal(tokenPolicy('a'.repeat(32), true), 'enforce')
  assert.equal(tokenPolicy('', false), 'skip')
})
