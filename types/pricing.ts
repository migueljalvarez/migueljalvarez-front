/** Nivel o modalidad de un servicio con su propio precio (p. ej. «Esencial» y «Completo»). */
export type ServiceTierView = {
  /** Slug de la oferta del panel que, si existe, aporta el precio vigente y el dólar de referencia. */
  slug?: string
  label?: string
  detail?: string
  /** «Desde» solo en los niveles de los paquetes; las consultas llevan precio fijo. */
  from?: boolean
  /** Precio sin monto (p. ej. «Gratis»). */
  priceText?: string
  priceFromCop?: number
  priceFromUsd?: number
  /** YYYY-MM-DD */
  trmReferenceDate?: string
}

/** Oferta de servicio tal como la muestra `/como-cobro`. */
export type ServiceOfferView = {
  id: string
  slug: string
  title: string
  summary: string
  includes: string[]
  duration?: string
  /** Lo que el servicio no incluye. */
  excludes?: string
  /** Nota de cobro de la tarjeta, bajo los precios. */
  note?: string
  /** Niveles con precio propio; si existen, sustituyen al precio único de la oferta. */
  tiers?: ServiceTierView[]
  /** Sin precio: la tarjeta indica que se cotiza según el alcance. */
  priceFromUsd?: number
  /** Precio que se cobra, en pesos. Si existe, el de USD es solo una referencia calculada con `trmReference`. */
  priceFromCop?: number
  trmReference?: number
  /** YYYY-MM-DD */
  trmReferenceDate?: string
}

/** Condición de cobro que acompaña a las ofertas (anticipo, moneda, cotización de proyectos). */
export type PricingTerm = { title: string; text: string }
