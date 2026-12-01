/**
 * Limpieza de texto que escriben personas desconocidas (contacto y testimonios). Puro, para usarlo en el
 * servidor y en los esquemas del formulario público.
 *
 * Quita lo que sirve para esconder o suplantar contenido: caracteres de control, guion blando, ancho cero,
 * marcas de dirección de texto y BOM, y normaliza Unicode (NFKC).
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
