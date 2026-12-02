import type { AboutContent, AboutImage } from '~/types/about'
import type { PortfolioType, SocialMediaType } from '~/types/common'
import type { PortfolioCardProject } from '~/types/portfolio'
import type { ServiceOfferView } from '~/types/pricing'
import { isImageSource } from './imageSource.ts'

/**
 * Forma de las respuestas públicas de la API (migueljalvarez-api, docs/openapi-panel.yaml) y su
 * conversión a los tipos del sitio. Funciones puras, sin Nuxt, para poder probarlas.
 */

export type ApiPortfolioEntry = {
  slug: string
  title: string
  type: 'client' | 'product'
  status: 'published' | 'in-development'
  description: string
  role?: string
  year?: string
  duration?: string
  problem?: string
  decision?: string
  result?: string
  highlights: { value: string; label: string }[]
  scope: string[]
  technologies: string[]
  coverImage: string
  ogImage?: string
  url?: string
  featured: boolean
  audience?: string
  tags: string[]
  gallery: { src: string; alt: string; caption?: string }[]
  /** Último cambio de la ficha o su galería (ISO 8601); falta si la API aún no lo entrega. */
  updatedAt?: string
}

export type ApiSocialLink = { name: string; url: string; icon: string }
export type ApiPolicy = { title: string; body: string }

/** Bloque de política que muestra `/como-trabajo`. */
export type PolicyBlock = { id: string; title: string; body: string }

/** Etiqueta de presentación que usa la ficha de detalle. */
const PORTFOLIO_TYPE_LABEL: Record<ApiPortfolioEntry['type'], string> = {
  product: 'Producto propio',
  client: 'Cliente'
}

/** Las listas vacías y los textos vacíos se omiten: la interfaz solo muestra lo que tiene contenido. */
export const mapApiPortfolioEntry = (entry: ApiPortfolioEntry): PortfolioType => ({
  id: entry.slug,
  slug: entry.slug,
  title: entry.title,
  type: entry.type,
  portfolioType: PORTFOLIO_TYPE_LABEL[entry.type],
  status: entry.status,
  description: entry.description,
  role: entry.role,
  year: entry.year,
  duration: entry.duration,
  problem: entry.problem,
  decision: entry.decision,
  result: entry.result,
  highlights: entry.highlights.length > 0 ? entry.highlights : undefined,
  scope: entry.scope.length > 0 ? entry.scope : undefined,
  technologies: entry.technologies,
  urlImage: entry.coverImage,
  ogImage: entry.ogImage,
  url: entry.url,
  gallery: entry.gallery.length > 0 ? entry.gallery : undefined,
  tags: entry.tags,
  audience: entry.audience,
  featured: entry.featured,
  updatedAt: entry.updatedAt
})

export const mapApiSocialLink = (link: ApiSocialLink): SocialMediaType => ({
  name: link.name,
  link: link.url,
  icon: link.icon
})

/** Identificador estable para la clave de lista: título normalizado (la API no expone ids de política). */
const slugify = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const mapApiPolicy = (policy: ApiPolicy, index: number): PolicyBlock => ({
  id: `${index}-${slugify(policy.title)}`,
  title: policy.title,
  body: policy.body
})

// --- Ofertas de servicio (/como-cobro) ----------------------------------------------------------

/** Forma de `GET /api/service-offers` de la API (precio de lanzamiento y nota solo si está activo). */
export type ApiServiceOffer = {
  slug: string
  title: string
  summary: string
  includes: string[]
  duration?: string
  priceFromUsd: number
  launchPriceFromUsd?: number
  launchNote?: string
  priceFromCop?: number
  launchPriceFromCop?: number
  trmReference?: number
  trmReferenceDate?: string
}

const isPositiveInt = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0

/**
 * Convierte la respuesta de la API en ofertas del sitio. Descarta lo inválido en lugar de romper la página, y
 * ignora un precio de lanzamiento que no sea menor que el normal (no se muestra un «descuento» incoherente).
 */
export const mapApiServiceOffers = (raw: unknown): ServiceOfferView[] => {
  if (!Array.isArray(raw)) return []
  return raw.flatMap((item): ServiceOfferView[] => {
    const offer = item as Partial<ApiServiceOffer> | null
    if (
      !offer ||
      typeof offer.slug !== 'string' ||
      typeof offer.title !== 'string' ||
      typeof offer.summary !== 'string' ||
      !isPositiveInt(offer.priceFromUsd)
    ) {
      return []
    }
    const launch =
      isPositiveInt(offer.launchPriceFromUsd) && offer.launchPriceFromUsd < offer.priceFromUsd
        ? offer.launchPriceFromUsd
        : undefined
    // El precio en pesos solo se acepta completo: con su TRM de referencia y su fecha.
    const hasCop =
      isPositiveInt(offer.priceFromCop) &&
      typeof offer.trmReference === 'number' &&
      offer.trmReference > 0 &&
      typeof offer.trmReferenceDate === 'string' &&
      /^\d{4}-\d{2}-\d{2}$/.test(offer.trmReferenceDate) &&
      !Number.isNaN(Date.parse(`${offer.trmReferenceDate}T00:00:00Z`))
    const launchCop =
      hasCop &&
      isPositiveInt(offer.launchPriceFromCop) &&
      offer.launchPriceFromCop < (offer.priceFromCop as number)
        ? offer.launchPriceFromCop
        : undefined
    return [
      {
        id: offer.slug,
        slug: offer.slug,
        title: offer.title,
        summary: offer.summary,
        includes: Array.isArray(offer.includes)
          ? offer.includes.filter((line): line is string => typeof line === 'string')
          : [],
        duration: offer.duration || undefined,
        priceFromUsd: offer.priceFromUsd,
        launchPriceFromUsd: launch,
        launchNote:
          (launch !== undefined || launchCop !== undefined) && offer.launchNote
            ? offer.launchNote
            : undefined,
        ...(hasCop
          ? {
              priceFromCop: offer.priceFromCop,
              launchPriceFromCop: launchCop,
              trmReference: offer.trmReference,
              trmReferenceDate: offer.trmReferenceDate
            }
          : {})
      }
    ]
  })
}

/**
 * Tarjeta del portafolio (home y /portafolio). Las etiquetas y el público objetivo vienen de la ficha;
 * sin ficha de detalle mientras el proyecto está en desarrollo (no hay contenido real que mostrar).
 */
export const toPortfolioCardProject = (
  item: PortfolioType,
  options: { primary?: boolean } = {}
): PortfolioCardProject => {
  const slug = item.slug || item.id
  return {
    id: item.id,
    slug,
    title: item.title,
    description: item.description,
    type: item.type === 'client' ? 'client' : 'product',
    tags: item.tags ?? [],
    audience: item.audience ?? '',
    image: item.urlImage,
    href: item.status === 'in-development' ? '' : `/portafolio/${slug}`,
    url: item.url && /^https:\/\//.test(item.url) ? item.url : undefined,
    primary: options.primary,
    featured: item.featured,
    status: item.status,
    sample: item.sample
  }
}

/** Tarjetas de la home: las primeras `limit`, la primera marcada como destacada. */
export const toHomeCardProjects = (items: PortfolioType[], limit = 5): PortfolioCardProject[] =>
  items.slice(0, limit).map((item, index) => toPortfolioCardProject(item, { primary: index === 0 }))

// --- Sobre mí -----------------------------------------------------------------------------------

/** Forma de `GET /api/about` de la API (los opcionales vacíos vienen omitidos). */
export type ApiAbout = {
  eyebrow: string
  heading: string
  intro: string
  role?: string
  tagline?: string
  name?: string
  quote?: string
  howIWork?: string
  beyondWork?: string
  location?: string
  workMode?: string
  availability?: string
  stats: { value: string; label: string }[]
  tools: string[]
  interests?: string[]
  cta?: { label: string; href: string }
  images: { src: string; alt: string; width?: number; height?: number }[]
}

/** El carrusel muestra como máximo estas imágenes (el máximo de la API). */
export const ABOUT_MAX_IMAGES = 4

const isText = (value: unknown): value is string =>
  typeof value === 'string' && value.trim().length > 0
const optionalText = (value: unknown): string | undefined =>
  isText(value) ? value.trim() : undefined
const isDimension = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value > 0

const isSafeHref = (value: unknown): value is string =>
  typeof value === 'string' && /^(\/(?!\/)|https:\/\/)\S*$/.test(value)

/**
 * Convierte la respuesta de la API en contenido del sitio. Devuelve `null` ante cualquier forma
 * inválida (faltan título o presentación, o no hay imágenes ni cargo/nombre): el llamador usa entonces el respaldo del código.
 * Lo opcional vacío se omite y las listas se recortan a su máximo.
 */
export const mapApiAbout = (raw: unknown): AboutContent | null => {
  if (!raw || typeof raw !== 'object') return null
  const data = raw as Partial<ApiAbout>
  if (!isText(data.heading) || !isText(data.intro) || !Array.isArray(data.images)) return null

  const images: AboutImage[] = data.images
    .filter(item => item && isImageSource(item.src) && isText(item.alt))
    .slice(0, ABOUT_MAX_IMAGES)
    .map(item => ({
      src: item.src,
      alt: item.alt.trim(),
      ...(isDimension(item.width) && isDimension(item.height)
        ? { width: item.width, height: item.height }
        : {})
    }))
  // Sin fotos válidas el sitio muestra el placeholder de marca, pero solo si hay quién la presente.
  if (images.length === 0 && !isText(data.role) && !isText(data.name)) return null

  const stats = (Array.isArray(data.stats) ? data.stats : [])
    .filter(item => item && isText(item.value) && isText(item.label))
    .slice(0, 4)
    .map(item => ({ value: item.value.trim(), label: item.label.trim() }))
  const tools = (Array.isArray(data.tools) ? data.tools : []).filter(isText).slice(0, 12)
  const interests = (Array.isArray(data.interests) ? data.interests : [])
    .filter(isText)
    .map(item => item.trim())
    .slice(0, 6)
  const cta =
    data.cta && isText(data.cta.label) && isSafeHref(data.cta.href)
      ? { label: data.cta.label.trim(), href: data.cta.href }
      : undefined

  return {
    eyebrow: optionalText(data.eyebrow) ?? 'Sobre mí',
    heading: data.heading.trim(),
    intro: data.intro.trim(),
    role: optionalText(data.role),
    tagline: optionalText(data.tagline),
    name: optionalText(data.name),
    quote: optionalText(data.quote),
    howIWork: optionalText(data.howIWork),
    beyondWork: optionalText(data.beyondWork),
    location: optionalText(data.location),
    workMode: optionalText(data.workMode),
    availability: optionalText(data.availability),
    stats,
    tools,
    interests: interests.length ? interests : undefined,
    cta,
    images
  }
}
