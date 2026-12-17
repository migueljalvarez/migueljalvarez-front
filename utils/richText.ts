/** Negrita mínima con `**texto**`. Solo produce segmentos de texto: nunca HTML, así que quien los pinte
 *  lo hace como texto (sin `v-html`) y cualquier `<` o `&` queda literal. Sin cursiva, listas ni enlaces. */
export type RichSegment = { text: string; bold: boolean }

const MARK = '**'

/** Un `**` sin pareja, vacío o con solo espacios dentro, o que cruce una línea, se queda como texto. */
export const parseBold = (text: string): RichSegment[] => {
  const segments: RichSegment[] = []
  let plain = ''
  const flush = () => {
    if (plain) segments.push({ text: plain, bold: false })
    plain = ''
  }
  let i = 0
  while (i < text.length) {
    if (text.startsWith(MARK, i)) {
      const close = text.indexOf(MARK, i + MARK.length)
      const inner = close === -1 ? '' : text.slice(i + MARK.length, close)
      if (close !== -1 && inner.trim() !== '' && !inner.includes('\n')) {
        flush()
        segments.push({ text: inner, bold: true })
        i = close + MARK.length
        continue
      }
      plain += MARK
      i += MARK.length
      continue
    }
    plain += text[i]
    i += 1
  }
  flush()
  return segments
}

export type BoldEdit = { value: string; start: number; end: number }

/** Envuelve la selección en `**…**`; sin selección inserta `****` con el cursor en medio;
 *  si ya está envuelta (la selección con sus marcas, o las marcas justo alrededor), las quita. */
export const toggleBold = (value: string, start: number, end: number): BoldEdit => {
  const from = Math.max(0, Math.min(start, end))
  const to = Math.min(value.length, Math.max(start, end))
  const selected = value.slice(from, to)
  const before = value.slice(0, from)
  const after = value.slice(to)

  if (selected.length >= MARK.length * 2 && selected.startsWith(MARK) && selected.endsWith(MARK)) {
    const inner = selected.slice(MARK.length, -MARK.length)
    return { value: before + inner + after, start: from, end: from + inner.length }
  }
  if (before.endsWith(MARK) && after.startsWith(MARK)) {
    const cut = from - MARK.length
    return {
      value: value.slice(0, cut) + selected + value.slice(to + MARK.length),
      start: cut,
      end: cut + selected.length
    }
  }
  return {
    value: `${before}${MARK}${selected}${MARK}${after}`,
    start: from + MARK.length,
    end: from + MARK.length + selected.length
  }
}

/** ¿Cabe la edición en el límite? Desenvolver (que acorta) siempre se permite. */
export const boldFits = (before: string, after: string, maxlength?: number): boolean =>
  !maxlength || after.length <= before.length || after.length <= maxlength
