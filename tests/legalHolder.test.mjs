import assert from 'node:assert/strict'
import test from 'node:test'
import {
  EMPTY_LEGAL_HOLDER,
  contactChannel,
  isLegalHolderComplete,
  legalHolderSentence,
  legalContactSentence,
  legalIdentityContact,
  legalIdText,
  normalizeLegalHolder,
  toPublicLegalHolder
} from '../utils/legalHolder.ts'

// Datos ficticios solo para la prueba.
const full = {
  name: 'Titular De Prueba',
  idType: 'CC',
  idNumber: '0000000000',
  email: 'titular@example.com',
  city: 'Ciudad Prueba'
}

test('sin datos: vacío, incompleto y sin frase', () => {
  const holder = normalizeLegalHolder(undefined)
  assert.deepEqual(holder, EMPTY_LEGAL_HOLDER)
  assert.equal(isLegalHolderComplete(holder), false)
  assert.equal(legalHolderSentence(holder), '')
  assert.equal(legalIdText(holder), '')
})

test('completo: frase con C.C. y correo/ciudad disponibles', () => {
  const holder = normalizeLegalHolder(full)
  assert.equal(isLegalHolderComplete(holder), true)
  assert.equal(
    legalHolderSentence(holder),
    'Este sitio web es operado por Titular De Prueba, identificado con C.C. 0000000000.'
  )
})

test('NIT se escribe como NIT', () => {
  const holder = normalizeLegalHolder({ ...full, idType: 'nit', idNumber: '900000000-0' })
  assert.equal(legalIdText(holder), 'NIT 900000000-0')
})

test('acepta "C.C." y recorta espacios', () => {
  const holder = normalizeLegalHolder({ ...full, idType: ' c.c. ', name: '  Titular De Prueba ' })
  assert.equal(holder.idType, 'CC')
  assert.equal(holder.name, 'Titular De Prueba')
})

test('tipo de documento inválido se descarta y no se imprime el documento', () => {
  const holder = normalizeLegalHolder({ ...full, idType: 'PASAPORTE' })
  assert.equal(holder.idType, '')
  assert.equal(isLegalHolderComplete(holder), false)
  assert.equal(legalHolderSentence(holder), 'Este sitio web es operado por Titular De Prueba.')
})

test('solo nombre: frase sin documento; sin nombre: nada, aunque haya documento', () => {
  assert.equal(
    legalHolderSentence(normalizeLegalHolder({ name: 'Titular De Prueba' })),
    'Este sitio web es operado por Titular De Prueba.'
  )
  assert.equal(legalHolderSentence(normalizeLegalHolder({ idType: 'CC', idNumber: '1' })), '')
})

test('nunca imprime undefined, null ni marcadores', () => {
  for (const raw of [null, {}, { name: null, idType: 5, idNumber: undefined }, full]) {
    const holder = normalizeLegalHolder(raw)
    const text = legalHolderSentence(holder) + legalIdText(holder)
    assert.doesNotMatch(text, /undefined|null|\[|\]/)
  }
})

test('acepta la cédula de extranjería', () => {
  const holder = normalizeLegalHolder({ ...full, idType: 'c.e.', idNumber: '000000' })
  assert.equal(holder.idType, 'CE')
  assert.match(legalHolderSentence(holder), /identificado con C\.E\. 000000\./)
})

test('en público solo sale el NIT: el número de una cédula (C.C. o C.E.) nunca', () => {
  const nit = toPublicLegalHolder(
    normalizeLegalHolder({ ...full, idType: 'NIT', idNumber: '900000000-0' })
  )
  assert.equal(nit.idNumber, '900000000-0')
  for (const idType of ['CC', 'CE']) {
    const holder = toPublicLegalHolder(
      normalizeLegalHolder({ ...full, idType, idNumber: '123456' })
    )
    assert.equal(holder.idType, '')
    assert.equal(holder.idNumber, '')
    assert.equal(JSON.stringify(holder).includes('123456'), false)
    assert.equal(holder.name, full.name) // el resto de los datos se conserva
    assert.equal(legalHolderSentence(holder), `Este sitio web es operado por ${full.name}.`)
  }
})

test('dirección y teléfono se muestran solo si están cargados', () => {
  assert.equal(legalContactSentence(normalizeLegalHolder(full)), '')
  const both = normalizeLegalHolder({
    ...full,
    address: ' Calle 1 # 2-3, Ciudad ',
    phone: '+57 300 000 0000'
  })
  assert.equal(
    legalContactSentence(both),
    'Dirección de notificación judicial: Calle 1 # 2-3, Ciudad. Teléfono: +57 300 000 0000.'
  )
  assert.equal(
    legalContactSentence(normalizeLegalHolder({ ...full, phone: '123' })),
    'Teléfono: 123.'
  )
  // La cédula no se publica, pero dirección y teléfono sí se conservan.
  const pub = toPublicLegalHolder(
    normalizeLegalHolder({ ...full, idType: 'CE', idNumber: '999', phone: '123' })
  )
  assert.equal(pub.idNumber, '')
  assert.equal(pub.phone, '123')
})

test('identificación del proveedor: dirección, teléfono y correo solo si están cargados', () => {
  const complete = normalizeLegalHolder({
    ...full,
    address: 'Calle 1 # 2-3, Ciudad',
    phone: '123'
  })
  assert.equal(
    legalIdentityContact(complete),
    'Dirección de notificación judicial: Calle 1 # 2-3, Ciudad. Teléfono: 123. Correo: titular@example.com.'
  )
  assert.equal(
    legalIdentityContact(normalizeLegalHolder({ ...full, phone: '123', email: '' })),
    'Teléfono: 123.'
  )
  assert.equal(
    legalIdentityContact(normalizeLegalHolder({ ...full, email: 'titular@example.com' })),
    'Correo: titular@example.com.'
  )
  for (const empty of [undefined, { ...full, email: '' }]) {
    const text = legalIdentityContact(normalizeLegalHolder(empty))
    assert.equal(text, '')
  }
})

test('sin correo, se remite al formulario del sitio y nunca a un correo de ejemplo', () => {
  const withMail = contactChannel(normalizeLegalHolder({ ...full, email: 'titular@dominio.test' }))
  assert.equal(withMail.toWrite, 'escribir a titular@dominio.test')
  assert.equal(withMail.writing, 'escribiendo a titular@dominio.test')
  assert.equal(withMail.sendTo, 'a titular@dominio.test')
  const without = contactChannel(normalizeLegalHolder({ ...full, email: '' }))
  for (const text of Object.values(without)) {
    assert.match(text, /formulario de contacto/)
    assert.doesNotMatch(text, /@|example|undefined/)
  }
})
