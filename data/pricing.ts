import type { PricingTerm, ServiceOfferView } from '~/types/pricing'
import { DEFAULT_SITE_SETTINGS, type SiteSettings } from '../utils/siteSettings.ts'

/**
 * Copy de `/como-cobro`. Los PRECIOS no viven aquí: se gestionan en el panel (módulo Ofertas) y llegan por
 * `GET /api/service-offers`. Esto es solo el respaldo mientras la API no responde o no tiene ofertas publicadas:
 * mismas ofertas, SIN precios (se cotizan según el alcance), para no mostrar un monto que ya no sea el vigente.
 */
export const PRICING_COPY = {
  eyebrow: 'Cómo cobro',
  heading: 'Precios claros desde la primera conversación',
  description:
    'Empieza con un servicio acotado y de precio conocido. Si después quieres construir, ya sabemos cómo trabajamos y cuánto cuesta cada paso.',
  offersHeading: 'Servicios para empezar',
  termsHeading: 'Cómo se paga',
  unpriced: 'Se cotiza según el alcance',
  ctaHeading: '¿No sabes cuál te conviene?',
  ctaText: 'Dime tu caso y te digo cuál encaja, o si no necesitas ninguno todavía.'
}

/** Condiciones de cobro en dólares (texto fijo de marca; el anticipo viene de los parámetros del sitio). */
export const pricingTerms = (settings: SiteSettings = DEFAULT_SITE_SETTINGS): PricingTerm[] => [
  {
    title: 'Precio «desde»',
    text: 'Cubre lo que describe cada tarjeta: una sesión, un diagnóstico, un repositorio revisado o el descubrimiento de un proyecto. Si lo que necesitas es más grande, te lo digo antes y te confirmo el valor por escrito antes de empezar.'
  },
  {
    title: 'Primera conversación y consultoría',
    text: 'La primera conversación es gratis, dura entre 15 y 30 minutos y no incluye análisis ni documentos. Después, un análisis a fondo, una estrategia o una propuesta es consultoría y se paga aunque decidas no avanzar. Empiezo cuando aceptas el valor por escrito y entrego el resultado una vez pagado.'
  },
  {
    title: 'El dólar es la referencia',
    text: 'Los precios están en USD. Puedes pagar en pesos colombianos, convertidos a la TRM oficial del día en que pagas.'
  },
  {
    title: 'Anticipo',
    text: `En los servicios para empezar pido el ${settings.depositPercent} % del valor en dólares antes de comenzar y el resto al entregar. Si pagas en pesos, cada pago se convierte a la TRM de ese día.`
  },
  {
    title: 'Proyectos de desarrollo',
    text: 'Se cotizan después del descubrimiento, con alcance, plazos y entregables acordados por escrito. El valor del descubrimiento se descuenta del proyecto.'
  }
]

/**
 * Con precios en pesos el dólar es solo una referencia. Texto vigente, pendiente de validación por un abogado
 * colombiano; va junto a los precios.
 */
export const PRICING_COP_NOTICE =
  'Precios en pesos colombianos (COP). El equivalente en dólares (USD) es solo de referencia, calculado con la TRM de la fecha indicada en cada precio según la Superintendencia Financiera; el cobro se hace en pesos al precio en COP de la propuesta aceptada. El valor definitivo consta en la propuesta.'

/** Condiciones de cobro cuando las ofertas están en pesos (sustituyen a las que hablan del dólar). */
export const pricingTermsCop = (settings: SiteSettings = DEFAULT_SITE_SETTINGS): PricingTerm[] =>
  pricingTerms(settings).map(term => {
    if (term.title === 'El dólar es la referencia') {
      return {
        title: 'Precios en pesos',
        text: 'Los precios están en pesos colombianos (COP). El dólar es solo una referencia: el cobro se hace en pesos al precio de la propuesta aceptada, sin conversión posterior.'
      }
    }
    if (term.title === 'Anticipo') {
      return {
        title: 'Anticipo',
        text: `En los servicios para empezar pido el ${settings.depositPercent} % del valor antes de comenzar y el resto al entregar, en pesos.`
      }
    }
    return term
  })

/** Con los parámetros por defecto: lo que usan las pruebas y el respaldo. */
export const PRICING_TERMS = pricingTerms()
export const PRICING_TERMS_COP = pricingTermsCop()

export const PRICING_FALLBACK_OFFERS: ServiceOfferView[] = [
  {
    id: 'consulting-session',
    slug: 'consulting-session',
    title: 'Sesión de consultoría',
    summary:
      'Una conversación de 90 minutos para aclarar una idea, una decisión técnica o un problema, con un informe corto de próximos pasos.',
    includes: [
      'Sesión de 90 minutos por videollamada',
      'Informe corto con recomendaciones y próximos pasos'
    ]
  },
  {
    id: 'rewrite-or-improve-diagnosis',
    slug: 'rewrite-or-improve-diagnosis',
    title: 'Diagnóstico «¿Rehacer o mejorar?»',
    summary:
      'Reviso el estado de tu sistema y te muestro las opciones (mejorar, rehacer por partes o rehacer), cada una con su costo y su riesgo.',
    includes: [
      'Revisión del sistema y de sus riesgos',
      'Opciones comparadas con costo y riesgo',
      'Una recomendación honesta, incluso si es construir menos'
    ]
  },
  {
    id: 'code-review',
    slug: 'code-review',
    title: 'Revisión de código acotada',
    summary:
      'Reviso un repositorio y te entrego un informe de hallazgos priorizados, con decisiones técnicas explicadas.',
    includes: [
      'Un repositorio revisado',
      'Informe de hallazgos priorizados',
      'Recomendaciones explicadas'
    ]
  },
  {
    id: 'discovery',
    slug: 'discovery',
    title: 'Descubrimiento de proyecto',
    summary:
      'El primer paso de un proyecto: definimos el problema, el alcance, las prioridades y el enfoque técnico antes de construir. Su valor se descuenta del proyecto.',
    includes: [
      'Alcance y prioridades acordados',
      'Arquitectura y enfoque técnico propuestos',
      'Estimación del proyecto'
    ]
  }
]
