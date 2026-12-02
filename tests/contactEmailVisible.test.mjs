import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

test('el Contacto muestra el correo solo si está cargado y nunca uno de ejemplo', () => {
  const component = readFileSync('components/templates/Contact/Contact.vue', 'utf8')
  assert.ok(component.includes('v-if="contactEmail"'))
  assert.ok(component.includes('mailto:${contactEmail}'))
  const composable = readFileSync('composables/useContactEmail.ts', 'utf8')
  assert.ok(composable.includes("'/api/legal'"))
  assert.ok(
    !/@[a-z0-9-]+\.(com|co)\b/i.test(composable + component),
    'sin correos escritos en el código'
  )
})
