import assert from 'node:assert/strict'
import test from 'node:test'
import { buildPaymentPayload, maskAccount, paymentFormFrom } from '../utils/admin/paymentProfile.ts'

// Solo valores inventados.
const saved = {
  bankName: 'Banco de Prueba',
  accountType: 'ahorros',
  accountNumber: '000-000000-00',
  accountHolder: 'Titular De Prueba',
  phone: '+57 300 000 0000',
  updatedAt: null
}
const empty = {
  bankName: null,
  accountType: null,
  accountNumber: null,
  accountHolder: null,
  phone: null,
  updatedAt: null
}

test('el formulario parte de lo guardado y vacío es «sin dato»', () => {
  assert.deepEqual(paymentFormFrom(empty), {
    bankName: '',
    accountType: '',
    accountNumber: '',
    accountHolder: '',
    phone: ''
  })
  assert.equal(paymentFormFrom(saved).bankName, 'Banco de Prueba')
})

test('sin cambios no se envía nada', () => {
  const { payload, errors } = buildPaymentPayload(saved, paymentFormFrom(saved))
  assert.deepEqual(payload, {})
  assert.deepEqual(errors, {})
})

test('solo viaja lo que cambió y vaciar un campo envía null', () => {
  const form = { ...paymentFormFrom(saved), phone: ' +57 311 111 1111 ', bankName: '  ' }
  const { payload, errors } = buildPaymentPayload(saved, form)
  assert.deepEqual(payload, { phone: '+57 311 111 1111', bankName: null })
  assert.deepEqual(errors, {})
})

test('la cuenta y el teléfono no admiten letras ni textos cortos', () => {
  const form = { ...paymentFormFrom(empty), accountNumber: '12ab34', phone: 'llámame' }
  const { payload, errors } = buildPaymentPayload(empty, form)
  assert.equal(typeof errors.accountNumber, 'string')
  assert.equal(typeof errors.phone, 'string')
  assert.deepEqual(payload, {})
  assert.equal(
    buildPaymentPayload(empty, { ...paymentFormFrom(empty), accountNumber: '12' }).errors
      .accountNumber !== undefined,
    true
  )
})

test('los textos largos se rechazan', () => {
  const form = {
    ...paymentFormFrom(empty),
    bankName: 'x'.repeat(81),
    accountHolder: 'y'.repeat(121)
  }
  const { errors } = buildPaymentPayload(empty, form)
  assert.equal(typeof errors.bankName, 'string')
  assert.equal(typeof errors.accountHolder, 'string')
})

test('la cuenta se puede mostrar con solo los últimos 4 dígitos', () => {
  assert.equal(maskAccount('000-000000-45'), '•••• 0045')
  assert.equal(maskAccount('12'), '')
  assert.equal(maskAccount(null), '')
})
