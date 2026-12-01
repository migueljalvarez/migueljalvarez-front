/**
 * Limpieza y políticas del formulario de contacto. Puro (sin Nitro) para poder probarlo.
 *
 * - Limpieza: normaliza Unicode y quita caracteres de control, invisibles y de dirección de texto (se usan para
 *   suplantar o esconder contenido en el panel y en el correo).
 * - Políticas de correo: formato estricto, dominios reservados o de prueba, correos desechables y errores de
 *   escritura típicos. La comprobación del dominio en el DNS vive en `emailDomain.ts`.
 */

/** Secuencia de escape de un código Unicode, para armar las expresiones sin escribir caracteres invisibles. */
const escape = (code: number) => `\\u${code.toString(16).padStart(4, '0')}`
const toClass = (ranges: [number, number][]) =>
  ranges
    .map(([from, to]) => (from === to ? escape(from) : `${escape(from)}-${escape(to)}`))
    .join('')

// Control (salvo tabulación y salto de línea), guion blando, ancho cero, marcas de dirección, BOM y similares.
const INVISIBLE = new RegExp(
  `[${toClass([
    [0x0, 0x8],
    [0xb, 0xc],
    [0xe, 0x1f],
    [0x7f, 0x9f],
    [0xad, 0xad],
    [0x200b, 0x200f],
    [0x202a, 0x202e],
    [0x2060, 0x2064],
    [0x2066, 0x2069],
    [0xfeff, 0xfeff]
  ])}]`,
  'g'
)
// Saltos de línea de todo tipo, incluidos los separadores de línea y de párrafo de Unicode.
const BREAK_CLASS = `\\r\\n${escape(0x2028)}${escape(0x2029)}`
const ANY_BREAK = new RegExp(`[${BREAK_CLASS}]+`, 'g')
const BREAK_RUN = new RegExp(`\\r\\n?|${escape(0x2028)}|${escape(0x2029)}`, 'g')

/** Una sola línea: sin saltos, espacios repetidos ni invisibles. Para nombre y correo. */
export const sanitizeLine = (value: string): string =>
  value.normalize('NFKC').replace(INVISIBLE, '').replace(ANY_BREAK, ' ').replace(/\s+/g, ' ').trim()

/** Varias líneas: conserva los saltos (máximo una línea en blanco seguida) y limpia el resto. */
export const sanitizeBlock = (value: string): string =>
  value
    .normalize('NFKC')
    .replace(BREAK_RUN, '\n')
    .replace(INVISIBLE, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/ ?\n ?/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()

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
