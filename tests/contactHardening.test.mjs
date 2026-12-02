import assert from 'node:assert/strict'
import test from 'node:test'
import { contactSchema } from '../server/utils/contactSchema.ts'
import {
  checkEmailPolicy,
  countLinks,
  emailDomain,
  isPlausibleName,
  normalizeEmail,
  sanitizeBlock,
  sanitizeLine
} from '../server/utils/contactValidation.ts'
import { checkMailDomain, clearMailDomainCache } from '../server/utils/emailDomain.ts'
import { createFormToken, deriveFormKey, verifyFormToken } from '../server/utils/formToken.ts'
import { isAllowedOrigin } from '../server/utils/sameOrigin.ts'

// Caracteres invisibles o de control, construidos por código para que ningún editor los altere.
const ch = code => String.fromCharCode(code)
const ZERO_WIDTH = ch(0x200b)
const RTL_OVERRIDE = ch(0x202e)
const SOFT_HYPHEN = ch(0xad)
const BOM = ch(0xfeff)
const NUL = ch(0)
const LINE_SEP = ch(0x2028)

const valid = {
  name: 'Ana Prueba',
  email: 'ana@prueba.test',
  subject: 'consulta',
  message: 'Necesito una web para mi negocio',
  consent: true
}

// --- Limpieza de texto ---------------------------------------------------------------------------

test('sanitizeLine quita invisibles, controles y saltos, y compacta espacios', () => {
  assert.equal(
    sanitizeLine(`  Ana${ZERO_WIDTH}  ${RTL_OVERRIDE}Pérez${NUL}\r\n  López${BOM}  `),
    'Ana Pérez López'
  )
  assert.equal(sanitizeLine(`a${SOFT_HYPHEN}b${LINE_SEP}c`), 'ab c')
})

test('sanitizeLine normaliza Unicode (letras de ancho completo → normales)', () => {
  assert.equal(sanitizeLine(`${ch(0xff21)}${ch(0xff4e)}${ch(0xff41)}`), 'Ana')
})

test('sanitizeBlock conserva los párrafos pero limita las líneas en blanco', () => {
  const text = `Hola${ZERO_WIDTH}\r\n\r\n\r\n\r\nQuiero  una   web.\r\n${NUL}Gracias`
  assert.equal(sanitizeBlock(text), 'Hola\n\nQuiero una web.\nGracias')
})

test('un nombre no puede traer etiquetas, enlaces ni arrobas', () => {
  for (const bad of [
    '<script>alert(1)</script>',
    'Visita https://spam.test',
    'www.spam.test',
    'ana@spam.test'
  ]) {
    assert.equal(isPlausibleName(bad), false, bad)
  }
  for (const good of ["María José O'Brien", 'Jean-Luc Picard', 'Nguyễn Văn An']) {
    assert.equal(isPlausibleName(good), true, good)
  }
})

test('cuenta los enlaces del mensaje', () => {
  assert.equal(countLinks('Sin enlaces'), 0)
  assert.equal(countLinks('Mira https://a.test y http://b.test y www.c.test'), 3)
})

// --- Políticas de correo ---------------------------------------------------------------------------

test('acepta correos normales y los normaliza', () => {
  assert.equal(normalizeEmail(`  Ana.Perez${ZERO_WIDTH}@Empresa.CO `), 'ana.perez@empresa.co')
  for (const ok of [
    'ana@empresa.co',
    'ana.perez+web@gmail.com',
    'a@b.com.co',
    'info@xn--espaa-rta.es'
  ]) {
    assert.equal(checkEmailPolicy(ok), null, ok)
  }
})

test('rechaza formatos que no son un correo real', () => {
  for (const bad of [
    'sin-arroba',
    '@dominio.com',
    'ana@',
    'ana@dominio',
    'ana@dominio.c',
    '.ana@dominio.com',
    'ana.@dominio.com',
    'ana..perez@dominio.com',
    'ana@-dominio.com',
    'ana@dominio-.com',
    'ana@dominio..com',
    'ana@dominio.123',
    `${'a'.repeat(65)}@dominio.com`
  ]) {
    assert.deepEqual(checkEmailPolicy(bad), { code: 'email_invalid' }, bad)
  }
})

test('rechaza dominios reservados para pruebas o ejemplos', () => {
  for (const bad of [
    'ana@example.com',
    'ana@example.org',
    'ana@prueba.test',
    'ana@sitio.invalid',
    'ana@mi.local'
  ]) {
    assert.deepEqual(checkEmailPolicy(bad), { code: 'email_invalid' }, bad)
  }
})

test('rechaza correos temporales', () => {
  for (const bad of [
    'a@mailinator.com',
    'a@yopmail.com',
    'a@guerrillamail.com',
    'a@temp-mail.org'
  ]) {
    assert.deepEqual(checkEmailPolicy(bad), { code: 'email_disposable' }, bad)
  }
})

test('detecta errores de escritura y sugiere el dominio correcto', () => {
  assert.deepEqual(checkEmailPolicy('ana@gmial.com'), {
    code: 'email_typo',
    suggestion: 'gmail.com'
  })
  assert.deepEqual(checkEmailPolicy('ana@hotmail.con'), {
    code: 'email_typo',
    suggestion: 'hotmail.com'
  })
  assert.deepEqual(checkEmailPolicy('ana@gmail.co'), {
    code: 'email_typo',
    suggestion: 'gmail.com'
  })
})

test('emailDomain devuelve lo que sigue a la última arroba', () => {
  assert.equal(emailDomain('ana@empresa.co'), 'empresa.co')
})

// --- Dominio con servidor de correo (DNS) ---------------------------------------------------------

const dnsError = code => Object.assign(new Error(code), { code })
const resolver = overrides => ({
  resolveMx: async () => [{ exchange: 'mx.empresa.co', priority: 10 }],
  resolve4: async () => [],
  resolve6: async () => [],
  ...overrides
})

test('un dominio con MX recibe correo', async () => {
  clearMailDomainCache()
  assert.equal(await checkMailDomain('empresa.co', resolver()), 'ok')
})

test('un dominio que no existe no recibe correo', async () => {
  clearMailDomainCache()
  const dns = resolver({
    resolveMx: async () => {
      throw dnsError('ENOTFOUND')
    }
  })
  assert.equal(await checkMailDomain('no-existe.co', dns), 'no-mail')
})

test('sin MX sirve el A o AAAA implícito; si tampoco hay, no recibe correo', async () => {
  clearMailDomainCache()
  const noMx = async () => {
    throw dnsError('ENODATA')
  }
  assert.equal(
    await checkMailDomain(
      'solo-a.co',
      resolver({ resolveMx: noMx, resolve4: async () => ['1.2.3.4'] })
    ),
    'ok'
  )
  assert.equal(
    await checkMailDomain(
      'solo-aaaa.co',
      resolver({ resolveMx: noMx, resolve6: async () => ['::1'] })
    ),
    'ok'
  )
  assert.equal(await checkMailDomain('vacio.co', resolver({ resolveMx: noMx })), 'no-mail')
})

test('un MX nulo declara que el dominio no recibe correo', async () => {
  clearMailDomainCache()
  const dns = resolver({ resolveMx: async () => [{ exchange: '.', priority: 0 }] })
  assert.equal(await checkMailDomain('sin-correo.co', dns), 'no-mail')
})

test('un fallo transitorio al buscar A/AAAA no marca el dominio como sin correo', async () => {
  clearMailDomainCache()
  const noMx = async () => {
    throw dnsError('ENODATA')
  }
  const timeout = async () => {
    throw dnsError('ETIMEOUT')
  }
  assert.equal(
    await checkMailDomain(
      'transitorio.co',
      resolver({ resolveMx: noMx, resolve4: timeout, resolve6: timeout })
    ),
    'unknown'
  )
})

test('si el DNS falla o tarda, se deja pasar (falla en abierto)', async () => {
  clearMailDomainCache()
  const servfail = resolver({
    resolveMx: async () => {
      throw dnsError('ESERVFAIL')
    }
  })
  assert.equal(await checkMailDomain('falla.co', servfail), 'unknown')
  const slow = resolver({ resolveMx: () => new Promise(() => {}) })
  assert.equal(await checkMailDomain('lento.co', slow, { timeoutMs: 20 }), 'unknown')
})

test('recuerda el resultado un rato, pero no los fallos', async () => {
  clearMailDomainCache()
  let calls = 0
  const dns = resolver({
    resolveMx: async () => {
      calls += 1
      return [{ exchange: 'mx.a.co', priority: 1 }]
    }
  })
  await checkMailDomain('cache.co', dns)
  await checkMailDomain('cache.co', dns)
  assert.equal(calls, 1)
  let failures = 0
  const failing = resolver({
    resolveMx: async () => {
      failures += 1
      throw dnsError('ESERVFAIL')
    }
  })
  await checkMailDomain('falla2.co', failing)
  await checkMailDomain('falla2.co', failing)
  assert.equal(failures, 2)
})

// --- Token firmado --------------------------------------------------------------------------------

const key = deriveFormKey('secreto-de-prueba')
const NOW = 1_800_000_000_000

test('el token vale entre 3 segundos y 2 horas', () => {
  const token = createFormToken(key, NOW)
  assert.equal(verifyFormToken(key, token, NOW + 1000), 'too-fast')
  assert.equal(verifyFormToken(key, token, NOW + 3000), 'ok')
  assert.equal(verifyFormToken(key, token, NOW + 60 * 60 * 1000), 'ok')
  assert.equal(verifyFormToken(key, token, NOW + 2 * 60 * 60 * 1000 + 1), 'expired')
})

test('rechaza tokens ausentes, alterados, de otra clave o mal formados', () => {
  const token = createFormToken(key, NOW)
  const later = NOW + 10_000
  assert.equal(verifyFormToken(key, undefined, later), 'missing')
  assert.equal(verifyFormToken(key, '', later), 'missing')
  const [issuedAt, signature] = token.split('.')
  assert.equal(verifyFormToken(key, `${Number(issuedAt) - 60_000}.${signature}`, later), 'invalid')
  assert.equal(verifyFormToken(key, `${issuedAt}.${signature.slice(0, -2)}xx`, later), 'invalid')
  assert.equal(verifyFormToken(deriveFormKey('otro-secreto'), token, later), 'invalid')
  for (const bad of ['abc', '123.', '.abc', 'x.y', `${issuedAt}.${signature}.extra`]) {
    assert.equal(verifyFormToken(key, bad, later), 'invalid', bad)
  }
  // Emitido en el futuro: no es válido.
  assert.equal(verifyFormToken(key, createFormToken(key, NOW + 60_000), NOW), 'invalid')
})

// --- Origen ---------------------------------------------------------------------------------------

test('solo se acepta el origen del propio sitio', () => {
  const allowed = ['https://www.migueljalvarez.com', 'http://localhost:3000']
  assert.equal(isAllowedOrigin('https://www.migueljalvarez.com', undefined, allowed), true)
  assert.equal(isAllowedOrigin('https://www.migueljalvarez.com/', undefined, allowed), true)
  assert.equal(isAllowedOrigin('https://spam.test', undefined, allowed), false)
  assert.equal(isAllowedOrigin(undefined, 'https://www.migueljalvarez.com/contacto', allowed), true)
  assert.equal(isAllowedOrigin(undefined, 'https://spam.test/pagina', allowed), false)
  assert.equal(isAllowedOrigin(undefined, 'no-es-url', allowed), false)
  // Sin Origin ni Referer (servidor a servidor): mandan las demás defensas.
  assert.equal(isAllowedOrigin(undefined, undefined, allowed), true)
  // El origen «null» de algunos contextos aislados no es el nuestro.
  assert.equal(isAllowedOrigin('null', undefined, allowed), false)
})

// --- Esquema ---------------------------------------------------------------------------------------

test('el esquema limpia nombre, correo y mensaje antes de validarlos', () => {
  const parsed = contactSchema.parse({
    ...valid,
    name: `  Ana${ZERO_WIDTH}   Pérez `,
    email: `  Ana@Prueba.TEST${ZERO_WIDTH} `,
    message: `Necesito${ZERO_WIDTH} una web\r\n\r\n\r\npara mi negocio`
  })
  assert.equal(parsed.name, 'Ana Pérez')
  assert.equal(parsed.email, 'ana@prueba.test')
  assert.equal(parsed.message, 'Necesito una web\n\npara mi negocio')
})

test('el esquema rechaza nombres con enlaces y mensajes demasiado cortos', () => {
  assert.equal(
    contactSchema.safeParse({ ...valid, name: 'Compra en https://spam.test' }).success,
    false
  )
  assert.equal(contactSchema.safeParse({ ...valid, name: '<b>Ana</b>' }).success, false)
  assert.equal(contactSchema.safeParse({ ...valid, message: 'Hola' }).success, false)
  assert.equal(
    contactSchema.safeParse({ ...valid, message: `${ZERO_WIDTH}   Hola   ${ZERO_WIDTH}` }).success,
    false
  )
  assert.equal(contactSchema.safeParse({ ...valid, message: 'x'.repeat(20_001) }).success, false)
})

test('el token del formulario es opcional en el esquema y se conserva', () => {
  assert.equal(contactSchema.parse(valid).formToken, undefined)
  assert.equal(contactSchema.parse({ ...valid, formToken: '1.abc' }).formToken, '1.abc')
  assert.equal(contactSchema.safeParse({ ...valid, formToken: 'x'.repeat(201) }).success, false)
})

test('una inyección típica se rechaza o llega al correo ya inofensiva', () => {
  const CRLF = ch(13) + ch(10)
  // Con una dirección en el nombre se rechaza; sin ella, el salto de línea desaparece.
  assert.equal(
    contactSchema.safeParse({ ...valid, name: `Ana${CRLF}Bcc: victima@dominio.com` }).success,
    false
  )
  const parsed = contactSchema.parse({
    ...valid,
    name: `Ana${CRLF}Bcc: alguien`,
    message: `Hola${CRLF}Bcc: alguien${CRLF}<script>alert(1)</script> necesito ayuda`
  })
  assert.ok(!parsed.name.includes(ch(10)) && !parsed.name.includes(ch(13)))
  assert.equal(parsed.name, 'Ana Bcc: alguien')
})

test('la limpieza común es la misma que usa el formulario público de testimonios', async () => {
  const shared = await import('../utils/textSanitize.ts')
  assert.equal(shared.sanitizeLine, sanitizeLine)
  assert.equal(shared.sanitizeBlock, sanitizeBlock)
})
