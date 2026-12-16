/**
 * Lógica pura (sin Nuxt) de las ofertas de `/como-cobro`: formato del precio y qué se muestra de cada
 * oferta. Se prueba en `tests/pricing.test.mjs`.
 */

/** «USD 1.200»: monto entero en dólares, con separador de miles de es-CO. */
export const formatUsd = (amount: number): string =>
  `USD ${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`

/** «COP 380.000»: monto entero en pesos, con separador de miles de es-CO. */
export const formatCop = (amount: number): string =>
  `COP ${String(Math.round(amount)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')}`

/** «1 de diciembre de 2026» a partir de YYYY-MM-DD (sin desfase por zona horaria). */
export const formatTrmDate = (isoDate: string): string => {
  const date = new Date(`${isoDate}T00:00:00Z`)
  // Una fecha imposible (p. ej. 2026-13-45) no debe romper la página: se muestra tal cual.
  if (Number.isNaN(date.getTime())) return isoDate
  return new Intl.DateTimeFormat('es-CO', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(date)
}

export type OfferPrice = {
  /** Precio «desde», o `undefined` si la oferta se cotiza según el alcance. */
  regular?: string
  /** Equivalente en dólares, solo de referencia, cuando el precio está en pesos. */
  regularRef?: string
  /** Fecha de la TRM con la que se calculó la referencia. */
  refDate?: string
  /** Texto para lectores de pantalla que explica el precio. */
  label: string
}

// Un solo precio por oferta: los datos de lanzamiento que llegue a traer la API se ignoran.
// `from: false` es el precio fijo (consultas): sin «Desde».
export const describeOfferPrice = (
  offer: { priceFromUsd?: number; priceFromCop?: number; trmReferenceDate?: string },
  { from = true }: { from?: boolean } = {}
): OfferPrice => {
  const { priceFromUsd, priceFromCop } = offer
  const prefix = from ? 'Desde ' : ''
  if (priceFromCop !== undefined) {
    // Precio en pesos: es el que se cobra. El dólar va aparte, como referencia con la fecha de su TRM.
    const regular = formatCop(priceFromCop)
    const regularRef = priceFromUsd === undefined ? undefined : `≈ ${formatUsd(priceFromUsd)}`
    const refDate = offer.trmReferenceDate ? formatTrmDate(offer.trmReferenceDate) : undefined
    const reference = regularRef
      ? `, equivalente de referencia ${regularRef}${refDate ? ` con la TRM del ${refDate}` : ''}`
      : ''
    return { regular, regularRef, refDate, label: `${prefix}${regular}${reference}` }
  }
  if (priceFromUsd === undefined) return { label: 'Precio según el alcance' }
  const regular = formatUsd(priceFromUsd)
  return { regular, label: `${prefix}${regular}` }
}

type PricedTier = {
  slug?: string
  priceFromCop?: number
  priceFromUsd?: number
  trmReferenceDate?: string
}

/**
 * Precio vigente de cada nivel: si la API trae una oferta con el slug del nivel y con su precio en pesos
 * completo, manda ella (con el dólar de referencia y la fecha de su TRM); si no, queda el del respaldo, sin dólar.
 */
export const applyApiPrices = <T extends { tiers?: PricedTier[] }>(
  catalog: T[],
  apiOffers: PricedTier[]
): T[] =>
  catalog.map(offer => ({
    ...offer,
    tiers: offer.tiers?.map(tier => {
      const api = tier.slug ? apiOffers.find(item => item.slug === tier.slug) : undefined
      if (!api || api.priceFromCop === undefined) return tier
      return {
        ...tier,
        priceFromCop: api.priceFromCop,
        priceFromUsd: api.priceFromUsd,
        trmReferenceDate: api.trmReferenceDate
      }
    })
  }))
