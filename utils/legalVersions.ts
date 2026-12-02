/**
 * Historial de versiones de Privacidad y Términos. Lo editan el panel y lo entrega la API en
 * `GET /api/legal-versions`; el sitio muestra la fecha de la última versión como «Última actualización» y el
 * historial al final de la página. Lógica pura y sin Nuxt, para probarla.
 *
 * Si la API falla o no hay versiones cargadas, se usa la fecha fija del código: la página nunca queda sin fecha.
 */
export type LegalVersion = {
  /** YYYY-MM-DD */
  date: string
  note: string
}

export type LegalVersions = { privacy: LegalVersion[]; terms: LegalVersion[] }

export const EMPTY_LEGAL_VERSIONS: Readonly<LegalVersions> = Object.freeze({
  privacy: [],
  terms: []
})

const DATE = /^\d{4}-\d{2}-\d{2}$/

const isRealDate = (value: string) => {
  if (!DATE.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

const cleanList = (raw: unknown): LegalVersion[] => {
  if (!Array.isArray(raw)) return []
  const versions: LegalVersion[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const { date, note } = item as Record<string, unknown>
    if (typeof date !== 'string' || !isRealDate(date)) continue
    if (typeof note !== 'string' || !note.trim()) continue
    versions.push({ date, note: note.trim().slice(0, 300) })
  }
  // De la más reciente a la más antigua, sin fechas repetidas.
  return versions
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((item, index, all) => index === 0 || all[index - 1]!.date !== item.date)
}

/** Toma lo que llegue de la API y devuelve listas limpias: lo inválido se descarta. */
export const normalizeLegalVersions = (raw: unknown): LegalVersions => {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  return {
    privacy: cleanList(Object.hasOwn(source, 'privacy') ? source.privacy : undefined),
    terms: cleanList(Object.hasOwn(source, 'terms') ? source.terms : undefined)
  }
}

/** La fecha de la última versión; sin versiones, la fecha fija de respaldo. */
export const lastUpdated = (versions: LegalVersion[], fallback: string) =>
  versions[0]?.date ?? fallback

/** «2 de diciembre de 2026» a partir de YYYY-MM-DD, sin desfase por zona horaria. */
export const formatLegalDate = (isoDate: string) =>
  new Date(`${isoDate}T12:00:00`).toLocaleDateString('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  })
