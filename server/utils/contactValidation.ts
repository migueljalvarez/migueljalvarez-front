/**
 * Limpieza y políticas del formulario de contacto. Puro (sin Nitro) para poder probarlo.
 *
 * - Limpieza: normaliza Unicode y quita caracteres de control, invisibles y de dirección de texto (se usan para
 *   suplantar o esconder contenido en el panel y en el correo).
 * - Políticas de correo: formato estricto, dominios reservados o de prueba, correos desechables y errores de
 *   escritura típicos. La comprobación del dominio en el DNS vive en `emailDomain.ts`.
 */

import { sanitizeBlock, sanitizeLine } from '../../utils/textSanitize.ts'

export { sanitizeBlock, sanitizeLine }

const LINK = /(?:https?:\/\/|www\.)\S+/gi
export const countLinks = (text: string): number => text.match(LINK)?.length ?? 0
export const MAX_LINKS = 2

/** Un nombre no lleva etiquetas, enlaces ni arrobas: es lo que usan los bots para colar publicidad. */
export const isPlausibleName = (name: string): boolean =>
  !/[<>@]/.test(name) && !/https?:|www\./i.test(name)

// --- Correo -----------------------------------------------------------------------------------------

export type EmailIssue = {
  code: 'email_invalid' | 'email_disposable' | 'email_typo'
  /** Dominio que probablemente quiso escribir (solo en `email_typo`). */
  suggestion?: string
}

/** Correo en minúsculas y sin invisibles. */
export const normalizeEmail = (value: string): string => sanitizeLine(value).toLowerCase()

/** Dominios y terminaciones reservados para pruebas y ejemplos (RFC 2606 y 6761): nadie recibe correo ahí. */
const RESERVED_DOMAINS = new Set(['example.com', 'example.org', 'example.net', 'localhost'])
const RESERVED_TLDS = new Set(['test', 'example', 'invalid', 'localhost', 'local', 'internal'])

/** Servicios de correo temporal. Lista corta de los más usados; se amplía aquí cuando haga falta. */
export const DISPOSABLE_DOMAINS = new Set([
  '10minutemail.com',
  '10minutemail.net',
  'burnermail.io',
  'discard.email',
  'dispostable.com',
  'emailondeck.com',
  'fakeinbox.com',
  'getnada.com',
  'grr.la',
  'guerrillamail.biz',
  'guerrillamail.com',
  'guerrillamail.de',
  'guerrillamail.net',
  'guerrillamail.org',
  'guerrillamailblock.com',
  'maildrop.cc',
  'mailinator.com',
  'mailnesia.com',
  'mintemail.com',
  'moakt.com',
  'mytemp.email',
  'sharklasers.com',
  'spamgourmet.com',
  'temp-mail.io',
  'temp-mail.org',
  'tempail.com',
  'tempinbox.com',
  'tempmail.com',
  'throwawaymail.com',
  'trashmail.com',
  'yopmail.com',
  'yopmail.fr',
  'yopmail.net'
])

/** Errores de escritura habituales en los proveedores más comunes → dominio correcto. */
export const TYPO_DOMAINS: Record<string, string> = {
  'gmial.com': 'gmail.com',
  'gmai.com': 'gmail.com',
  'gamil.com': 'gmail.com',
  'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com',
  'gmail.con': 'gmail.com',
  'gmail.comm': 'gmail.com',
  'gmail.cm': 'gmail.com',
  'hotmial.com': 'hotmail.com',
  'hotmal.com': 'hotmail.com',
  'hotmai.com': 'hotmail.com',
  'hotmail.con': 'hotmail.com',
  'hotmail.co': 'hotmail.com',
  'outlok.com': 'outlook.com',
  'outlook.con': 'outlook.com',
  'yaho.com': 'yahoo.com',
  'yahooo.com': 'yahoo.com',
  'yahoo.con': 'yahoo.com',
  'icloud.con': 'icloud.com',
  'iclod.com': 'icloud.com'
}

const LABEL = /^(?!-)[a-z0-9-]{1,63}(?<!-)$/

/** `null` si el correo pasa las políticas; si no, el motivo (y la sugerencia, si es un error de escritura). */
export const checkEmailPolicy = (email: string): EmailIssue | null => {
  const at = email.lastIndexOf('@')
  if (at < 1 || at === email.length - 1) return { code: 'email_invalid' }
  const local = email.slice(0, at)
  const domain = email.slice(at + 1)

  if (local.length > 64 || local.startsWith('.') || local.endsWith('.') || local.includes('..')) {
    return { code: 'email_invalid' }
  }
  const labels = domain.split('.')
  const tld = labels[labels.length - 1] ?? ''
  const wellFormed =
    labels.length >= 2 &&
    labels.every(label => LABEL.test(label)) &&
    /^(?:[a-z]{2,63}|xn--[a-z0-9-]{1,59})$/.test(tld)
  if (!wellFormed) return { code: 'email_invalid' }
  if (RESERVED_DOMAINS.has(domain) || RESERVED_TLDS.has(tld)) return { code: 'email_invalid' }

  const typo = TYPO_DOMAINS[domain]
  if (typo) return { code: 'email_typo', suggestion: typo }
  if (DISPOSABLE_DOMAINS.has(domain)) return { code: 'email_disposable' }
  return null
}

export const emailDomain = (email: string): string => email.slice(email.lastIndexOf('@') + 1)
