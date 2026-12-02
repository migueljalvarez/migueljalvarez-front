import { z } from 'zod'

/**
 * Lógica pura (sin Nuxt) del módulo «Ofertas» del panel. Las reglas coinciden con el DTO y los CHECK de la API
 * (`service-offers-admin.dto.ts`, migración 0017): lo que aquí es válido, la API lo acepta. Montos en USD enteros.
 */

export const OFFER_TITLE_MAX = 120
export const OFFER_SUMMARY_MAX = 300
export const OFFER_INCLUDE_MAX = 160
export const OFFER_INCLUDES_LIMIT = 8
export const OFFER_DURATION_MAX = 60
export const OFFER_NOTE_MAX = 80
export const OFFER_SLUG_MAX = 60
export const OFFER_PRICE_MAX = 1_000_000
export const OFFER_ORDER_MAX = 9999

export type ServiceOfferRecord = {
  id: string
  slug: string
  title: string
  summary: string
  includes: string[]
  duration: string
  priceFromUsd: number
  launchPriceFromUsd: number | null
  priceFromCop: number | null
  launchPriceFromCop: number | null
  trmReference: number | null
  trmReferenceDate: string | null
  launchEnabled: boolean
  launchNote: string
  sortOrder: number
  isPublished: boolean
  createdAt: string
  updatedAt: string
}

/** Dirección sugerida a partir del título: minúsculas, sin tildes, con guiones. */
export const slugifyOfferTitle = (title: string): string =>
  title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, OFFER_SLUG_MAX)
    .replace(/-+$/, '')

/** Texto del área «Qué incluye» (una línea por elemento) → arreglo sin líneas vacías. */
export const includesFromText = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map(line => line.trim())
    .filter(Boolean)

const priceField = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,7}$/, `${label}: escribe un número entero de dólares, sin puntos ni símbolos.`)
    .transform(Number)
    .refine(
      value => value >= 1 && value <= OFFER_PRICE_MAX,
      `${label}: entre 1 y ${OFFER_PRICE_MAX}.`
    )

/** Vacío = `null`; con texto, se valida con el campo dado. */
const optionalField = <T extends z.ZodType>(field: T) =>
  z
    .string()
    .trim()
    .default('')
    .transform(value => (value === '' ? null : value))
    .pipe(z.union([z.null(), field]))

const copField = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d{1,12}$/, `${label}: escribe un número entero de pesos, sin puntos ni símbolos.`)
    .transform(Number)
    .refine(value => value >= 1000, `${label}: mínimo COP 1000.`)

/** TRM (COP por USD) con hasta dos decimales; acepta punto o coma. */
const trmField = z
  .string()
  .trim()
  .regex(/^\d{1,6}([.,]\d{1,2})?$/, 'La TRM es un número, p. ej. 4000 o 3987,52.')
  .transform(value => Number(value.replace(',', '.')))
  .refine(value => value > 0, 'La TRM debe ser mayor que 0.')

/** Formulario de oferta. Todo se escribe como texto; sale con números, arreglo y `null` donde corresponda. */
export const offerFormSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Escribe el nombre de la oferta.')
      .max(OFFER_TITLE_MAX, `Máximo ${OFFER_TITLE_MAX} caracteres.`),
    slug: z
      .string()
      .trim()
      .min(1, 'Escribe la dirección de la oferta.')
      .max(OFFER_SLUG_MAX, `Máximo ${OFFER_SLUG_MAX} caracteres.`)
      .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, 'Solo minúsculas, números y guiones, p. ej. code-review.'),
    summary: z
      .string()
      .trim()
      .min(1, 'Cuenta en una o dos frases qué es.')
      .max(OFFER_SUMMARY_MAX, `Máximo ${OFFER_SUMMARY_MAX} caracteres.`),
    includes: z
      .string()
      .transform(includesFromText)
      .refine(
        lines => lines.length <= OFFER_INCLUDES_LIMIT,
        `Máximo ${OFFER_INCLUDES_LIMIT} líneas.`
      )
      .refine(
        lines => lines.every(line => line.length <= OFFER_INCLUDE_MAX),
        `Cada línea admite hasta ${OFFER_INCLUDE_MAX} caracteres.`
      ),
    duration: z.string().trim().max(OFFER_DURATION_MAX, `Máximo ${OFFER_DURATION_MAX} caracteres.`),
    // En dólares solo si no hay precio en pesos; con pesos, el dólar se calcula en la API.
    priceFromUsd: optionalField(priceField('Precio')),
    launchPriceFromUsd: optionalField(priceField('Precio de lanzamiento')),
    priceFromCop: optionalField(copField('Precio en pesos')),
    launchPriceFromCop: optionalField(copField('Precio de lanzamiento en pesos')),
    trmReference: optionalField(trmField),
    trmReferenceDate: z
      .string()
      .trim()
      .default('')
      .transform(value => (value === '' ? null : value))
      .pipe(
        z.union([z.null(), z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Elige la fecha de la TRM.')])
      ),
    launchEnabled: z.boolean(),
    launchNote: z.string().trim().max(OFFER_NOTE_MAX, `Máximo ${OFFER_NOTE_MAX} caracteres.`),
    sortOrder: z
      .string()
      .trim()
      .regex(/^\d{1,4}$/, `Escribe un número entero entre 0 y ${OFFER_ORDER_MAX}.`)
      .transform(Number),
    isPublished: z.boolean()
  })
  .superRefine((offer, ctx) => {
    const issue = (path: string, message: string) =>
      ctx.addIssue({ code: 'custom', path: [path], message })
    const inCop = offer.priceFromCop !== null
    if (inCop) {
      if (offer.trmReference === null)
        issue('trmReference', 'Con precio en pesos escribe la TRM de referencia.')
      if (offer.trmReferenceDate === null)
        issue('trmReferenceDate', 'Con precio en pesos elige la fecha de la TRM.')
      if (offer.launchPriceFromCop !== null && offer.launchPriceFromCop >= offer.priceFromCop!) {
        issue('launchPriceFromCop', 'El precio de lanzamiento debe ser menor que el precio normal.')
      }
      if (offer.launchEnabled && offer.launchPriceFromCop === null) {
        issue('launchPriceFromCop', 'Para activar el lanzamiento escribe su precio.')
      }
      return
    }
    if (offer.launchPriceFromCop !== null) {
      issue('launchPriceFromCop', 'El lanzamiento en pesos necesita el precio en pesos.')
    }
    if (offer.priceFromUsd === null) {
      issue('priceFromCop', 'Escribe el precio en pesos (o, si no, el precio en dólares).')
      return
    }
    if (offer.launchPriceFromUsd !== null && offer.launchPriceFromUsd >= offer.priceFromUsd) {
      issue('launchPriceFromUsd', 'El precio de lanzamiento debe ser menor que el precio normal.')
    }
    if (offer.launchEnabled && offer.launchPriceFromUsd === null) {
      issue('launchPriceFromUsd', 'Para activar el lanzamiento escribe su precio.')
    }
  })
  // En pesos, el dólar lo calcula la API: no se envía. En dólares se limpian los campos de pesos.
  .transform(offer =>
    offer.priceFromCop !== null
      ? (({ priceFromUsd: _usd, launchPriceFromUsd: _launchUsd, ...rest }) => rest)(offer)
      : {
          ...offer,
          priceFromCop: null,
          launchPriceFromCop: null,
          trmReference: null,
          trmReferenceDate: null
        }
  )

export type OfferFormOutput = z.output<typeof offerFormSchema>

/** Orden sugerido para una oferta nueva: al final de la lista, de 10 en 10 para poder intercalar. */
export const nextOfferOrder = (offers: { sortOrder: number }[]) =>
  Math.min(
    OFFER_ORDER_MAX,
    offers.length ? Math.max(...offers.map(offer => offer.sortOrder)) + 10 : 0
  )

/** Valores iniciales del formulario (todo como texto) para crear o editar. */
export const offerFormDefaults = (
  offer: ServiceOfferRecord | null,
  order: number,
  trm?: { copPerUsd: number; rateDate: string } | null
) => ({
  title: offer?.title ?? '',
  slug: offer?.slug ?? '',
  summary: offer?.summary ?? '',
  includes: (offer?.includes ?? []).join('\n'),
  duration: offer?.duration ?? '',
  // Con precio en pesos, el dólar es solo una referencia calculada: no se edita.
  priceFromUsd: offer && offer.priceFromCop == null ? String(offer.priceFromUsd) : '',
  launchPriceFromUsd:
    offer && offer.priceFromCop == null && offer.launchPriceFromUsd !== null
      ? String(offer.launchPriceFromUsd)
      : '',
  priceFromCop: offer?.priceFromCop == null ? '' : String(offer.priceFromCop),
  launchPriceFromCop: offer?.launchPriceFromCop == null ? '' : String(offer.launchPriceFromCop),
  trmReference: String(offer?.trmReference ?? trm?.copPerUsd ?? ''),
  trmReferenceDate: offer?.trmReferenceDate ?? trm?.rateDate ?? '',
  launchEnabled: offer?.launchEnabled ?? false,
  launchNote: offer?.launchNote ?? '',
  sortOrder: String(offer?.sortOrder ?? order),
  isPublished: offer?.isPublished ?? false
})

/** Respuesta de `POST service-offers/trm-sync` (la API compara la TRM oficial con la guardada en las ofertas). */
export type TrmSyncResult = {
  dryRun: boolean
  outcome: 'updated' | 'unchanged' | 'failed' | 'no-offers'
  threshold: number
  official: { value: number; date: string } | null
  stored: { value: number; date: string | null } | null
  diffPercent: number | null
  offers: number
}

const formatTrm = (value: number) =>
  value.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

/** Texto del panel para el resultado de la sincronización. `canApply`: la prueba dice que habría cambio. */
export const describeTrmSync = (
  result: TrmSyncResult
): { tone: 'success' | 'warning' | 'error'; text: string; canApply: boolean } => {
  if (result.outcome === 'failed') {
    return {
      tone: 'error',
      text: 'No se pudo consultar la TRM oficial ahora. Se conserva la guardada y no se cambió nada; inténtalo más tarde.',
      canApply: false
    }
  }
  if (result.outcome === 'no-offers' || !result.official) {
    return {
      tone: 'warning',
      text: 'No hay ofertas con precio en pesos, así que no hay TRM que actualizar.',
      canApply: false
    }
  }
  const official = formatTrm(result.official.value)
  if (result.outcome === 'updated' && !result.dryRun) {
    return {
      tone: 'success',
      text: `TRM actualizada a ${official} en ${result.offers} ${result.offers === 1 ? 'oferta' : 'ofertas'}.`,
      canApply: false
    }
  }
  const threshold = Math.round(result.threshold * 10_000) / 100
  const stored = result.stored ? formatTrm(result.stored.value) : 'sin valor'
  const diff = result.diffPercent === null ? 'n/d' : `${result.diffPercent} %`
  if (result.outcome === 'unchanged') {
    return {
      tone: 'success',
      text: `La TRM oficial es ${official} y la guardada ${stored} (diferencia ${diff}). Está bajo el ${threshold} %: no hace falta actualizar.`,
      canApply: false
    }
  }
  return {
    tone: 'warning',
    text: `La TRM oficial es ${official} y la guardada ${stored} (diferencia ${diff}, desde el ${threshold} %). Al actualizar se recalculan ${result.offers} ${result.offers === 1 ? 'oferta' : 'ofertas'}.`,
    canApply: true
  }
}
