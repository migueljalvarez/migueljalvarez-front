/**
 * Parámetros del sitio que se insertan en los textos (plazos, anticipo e interruptores). Los edita el panel
 * (`/admin/settings`) y los entrega la API en `GET /api/site-settings`. Aquí viven su forma, sus valores por
 * defecto (los mismos de la API) y la limpieza de lo que llegue: lógica pura y sin Nuxt, para probarla.
 *
 * Si la API falla o devuelve algo inválido, el sitio usa el valor por defecto de cada parámetro: nunca se rompe
 * una página ni se muestra un texto vacío.
 */
export type SiteSettings = {
  /** Horas hábiles en que procuro responder un mensaje. */
  responseHours: number
  /** Porcentaje de anticipo antes de empezar un servicio. */
  depositPercent: number
  queryDays: number
  queryExtensionDays: number
  claimDays: number
  claimExtensionDays: number
  availableForProjects: boolean
  sellsOnline: boolean
  freeFirstConsultation: boolean
  /** Año en que empezó a hacer software: de ahí salen los «años haciendo software» (marcador {años}). */
  careerStartYear: number
}

export const DEFAULT_SITE_SETTINGS: Readonly<SiteSettings> = Object.freeze({
  responseHours: 24,
  depositPercent: 50,
  queryDays: 10,
  queryExtensionDays: 5,
  claimDays: 15,
  claimExtensionDays: 8,
  availableForProjects: true,
  sellsOnline: false,
  freeFirstConsultation: true,
  careerStartYear: 2016
})

/** Límites de cada entero; los mismos que valida la API. */
const INTEGER_LIMITS: Record<string, [number, number]> = {
  responseHours: [1, 168],
  depositPercent: [0, 100],
  queryDays: [1, 30],
  queryExtensionDays: [1, 30],
  claimDays: [1, 60],
  claimExtensionDays: [1, 60],
  careerStartYear: [1990, 2100]
}

const BOOLEANS = ['availableForProjects', 'sellsOnline', 'freeFirstConsultation'] as const

/** Toma lo que llegue de la API y devuelve parámetros completos: lo inválido o ausente vale su valor por defecto. */
export const normalizeSiteSettings = (raw: unknown): SiteSettings => {
  const source =
    raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as Record<string, unknown>) : {}
  const settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS }
  for (const [key, [min, max]] of Object.entries(INTEGER_LIMITS)) {
    const value = Object.hasOwn(source, key) ? source[key] : undefined
    if (typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max) {
      ;(settings as Record<string, unknown>)[key] = value
    }
  }
  for (const key of BOOLEANS) {
    const value = Object.hasOwn(source, key) ? source[key] : undefined
    if (typeof value === 'boolean') settings[key] = value
  }
  return settings
}

/** Años completos desde `startYear` hasta el año actual (nunca negativo). */
export const yearsSince = (startYear: number, now = new Date()) =>
  Math.max(0, now.getFullYear() - startYear)

export const YEARS_TOKEN = '{años}'

/**
 * Reemplaza el marcador `{años}` por los años calculados en todos los textos de un objeto («{años}+» pasa a
 * «10+»). Recorre objetos y listas sin modificarlos y deja intactos los textos sin marcador.
 */
export const fillYearsToken = <T>(value: T, years: number): T => {
  if (typeof value === 'string') return value.split(YEARS_TOKEN).join(String(years)) as T
  if (Array.isArray(value)) return value.map(item => fillYearsToken(item, years)) as T
  if (value && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value as Record<string, unknown>).map(([key, item]) => [
        key,
        fillYearsToken(item, years)
      ])
    ) as T
  }
  return value
}
