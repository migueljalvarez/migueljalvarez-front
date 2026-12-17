/** Texto plano de la presentación: una línea en blanco separa párrafos; sin ella, un solo párrafo. */
export const splitIntroParagraphs = (text: string): string[] =>
  text
    .split(/\r?\n[^\S\r\n]*\r?\n/)
    .map(part => part.trim())
    .filter(Boolean)
