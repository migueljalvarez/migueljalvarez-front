/**
 * Versiones de Privacidad y Términos en el panel: tipos, formulario y validación. Lógica pura y sin Nuxt. La API
 * valida de nuevo; aquí se avisa antes. La nota es pública: no debe llevar datos personales.
 */
export type LegalPageKey = 'privacy' | 'terms'

export type LegalVersionRecord = {
  id: string
  page: LegalPageKey
  /** YYYY-MM-DD */
  date: string
  note: string
}

export const LEGAL_PAGE_OPTIONS = [
  { value: 'privacy', label: 'Política de privacidad' },
  { value: 'terms', label: 'Términos y condiciones' }
]

export const LEGAL_PAGE_LABEL: Record<LegalPageKey, string> = {
  privacy: 'Política de privacidad',
  terms: 'Términos y condiciones'
}

export const LEGAL_NOTE_MAX = 300

export type LegalVersionForm = { page: string; versionDate: string; note: string }

export const emptyLegalVersionForm = (today: string): LegalVersionForm => ({
  page: 'privacy',
  versionDate: today,
  note: ''
})

const DAY_MS = 86_400_000

export type LegalVersionPayload = { page: LegalPageKey; versionDate: string; note: string }

/** Valida el formulario: devuelve el cuerpo del POST o los errores por campo. */
export const buildLegalVersionPayload = (
  form: LegalVersionForm,
  now = Date.now()
):
  | { payload: LegalVersionPayload }
  | { errors: Partial<Record<keyof LegalVersionForm, string>> } => {
  const errors: Partial<Record<keyof LegalVersionForm, string>> = {}
  if (form.page !== 'privacy' && form.page !== 'terms') errors.page = 'Elige la página.'
  const date = form.versionDate.trim()
  const parsed = new Date(`${date}T00:00:00Z`)
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(date) ||
    Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== date
  ) {
    errors.versionDate = 'Elige una fecha válida.'
  } else if (parsed.getTime() > now + DAY_MS) {
    errors.versionDate = 'La fecha no puede ser futura.'
  }
  const note = form.note.trim()
  if (!note) errors.note = 'Escribe qué cambió, en una frase.'
  else if (note.length > LEGAL_NOTE_MAX) errors.note = `Máximo ${LEGAL_NOTE_MAX} caracteres.`
  if (Object.keys(errors).length) return { errors }
  return { payload: { page: form.page as LegalPageKey, versionDate: date, note } }
}

/** Agrupa por página, de la más reciente a la más antigua. */
export const groupLegalVersions = (
  records: LegalVersionRecord[]
): { page: LegalPageKey; label: string; items: LegalVersionRecord[] }[] =>
  (['privacy', 'terms'] as const).map(page => ({
    page,
    label: LEGAL_PAGE_LABEL[page],
    items: records
      .filter(record => record.page === page)
      .sort((a, b) => b.date.localeCompare(a.date))
  }))
