/**
 * Lógica pura (sin Nuxt) de las ofertas de `/como-cobro`: formato del precio y qué se muestra según el
 * interruptor de lanzamiento. Se prueba en `tests/pricing.test.mjs`.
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
  /** Precio «desde» normal, o `undefined` si la oferta se cotiza según el alcance. */
  regular?: string
  /** Precio de lanzamiento (solo si es menor que el normal). */
  launch?: string
  /** Equivalente en dólares, solo de referencia, cuando el precio está en pesos. */
  regularRef?: string
  launchRef?: string
  /** Fecha de la TRM con la que se calculó la referencia. */
  refDate?: string
  /** Texto para lectores de pantalla que explica ambos precios. */
  label: string
}

export const describeOfferPrice = (offer: {
  priceFromUsd?: number
  launchPriceFromUsd?: number
  launchNote?: string
  priceFromCop?: number
  launchPriceFromCop?: number
  trmReferenceDate?: string
}): OfferPrice => {
  const { priceFromUsd, launchPriceFromUsd, launchNote, priceFromCop, launchPriceFromCop } = offer
  if (priceFromCop !== undefined) {
    // Precio en pesos: es el que se cobra. El dólar va aparte, como referencia con la fecha de su TRM.
    const regular = formatCop(priceFromCop)
    const hasLaunch = launchPriceFromCop !== undefined && launchPriceFromCop < priceFromCop
    const regularRef = priceFromUsd === undefined ? undefined : `≈ ${formatUsd(priceFromUsd)}`
    const launchRef =
      hasLaunch && launchPriceFromUsd !== undefined
        ? `≈ ${formatUsd(launchPriceFromUsd)}`
        : undefined
    const refDate = offer.trmReferenceDate ? formatTrmDate(offer.trmReferenceDate) : undefined
    const reference = (ref?: string) =>
      ref ? `, equivalente de referencia ${ref}${refDate ? ` con la TRM del ${refDate}` : ''}` : ''
    if (!hasLaunch) {
      return { regular, regularRef, refDate, label: `Desde ${regular}${reference(regularRef)}` }
    }
    const note = launchNote ? ` (${launchNote})` : ''
    const launch = formatCop(launchPriceFromCop)
    return {
      regular,
      launch,
      regularRef,
      launchRef,
      refDate,
      label: `Precio de lanzamiento desde ${launch}${note}${reference(launchRef)}; precio normal desde ${regular}`
    }
  }
  if (priceFromUsd === undefined) return { label: 'Precio según el alcance' }
  const regular = formatUsd(priceFromUsd)
  if (launchPriceFromUsd === undefined || launchPriceFromUsd >= priceFromUsd) {
    return { regular, label: `Desde ${regular}` }
  }
  const launch = formatUsd(launchPriceFromUsd)
  const note = launchNote ? ` (${launchNote})` : ''
  return {
    regular,
    launch,
    label: `Precio de lanzamiento desde ${launch}${note}; precio normal desde ${regular}`
  }
}
