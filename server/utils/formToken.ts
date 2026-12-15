import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Token firmado del formulario de contacto. Se pide al cargar la página y se envía con el mensaje: quien postea
 * directo a la API (sin abrir la página) no lo tiene, y quien lo envía en menos de unos segundos no es una persona.
 * No identifica a nadie: solo lleva la hora de emisión firmada.
 */
const sign = (key: Buffer, issuedAt: string) =>
  createHmac('sha256', key).update(`contact-form:${issuedAt}`).digest('base64url')

/** Clave propia del formulario, derivada de un secreto que ya existe (no se reutiliza el secreto tal cual). */
export const deriveFormKey = (secret: string): Buffer =>
  createHmac('sha256', secret).update('contact-form-token-v1').digest()

export const createFormToken = (key: Buffer, now = Date.now()): string => {
  const issuedAt = String(now)
  return `${issuedAt}.${sign(key, issuedAt)}`
}

export type TokenCheck = 'ok' | 'missing' | 'invalid' | 'too-fast' | 'expired'

export const verifyFormToken = (
  key: Buffer,
  token: string | undefined,
  now = Date.now(),
  limits: { minAgeMs?: number; maxAgeMs?: number } = {}
): TokenCheck => {
  const minAgeMs = limits.minAgeMs ?? 3000
  const maxAgeMs = limits.maxAgeMs ?? 2 * 60 * 60 * 1000
  if (!token) return 'missing'
  const [issuedAt, signature, ...rest] = token.split('.')
  if (!issuedAt || !signature || rest.length || !/^\d{10,16}$/.test(issuedAt)) return 'invalid'
  const expected = Buffer.from(sign(key, issuedAt))
  const received = Buffer.from(signature)
  if (expected.length !== received.length || !timingSafeEqual(expected, received)) return 'invalid'
  const age = now - Number(issuedAt)
  if (age < 0) return 'invalid'
  if (age < minAgeMs) return 'too-fast'
  if (age > maxAgeMs) return 'expired'
  return 'ok'
}

export type TokenPolicy = 'enforce' | 'skip' | 'closed'

// En producción sin clave el formulario falla cerrado; fuera de producción el token es opcional.
export const tokenPolicy = (secret: string | undefined, isProduction: boolean): TokenPolicy =>
  secret ? 'enforce' : isProduction ? 'closed' : 'skip'
