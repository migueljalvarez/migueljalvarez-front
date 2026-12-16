import assert from 'node:assert/strict'
import test from 'node:test'
import { applyApiPrices, describeOfferPrice, formatTrmDate, formatUsd } from '../utils/pricing.ts'
import { mapApiServiceOffers } from '../utils/publicContent.ts'
import {
  PRICING_ADJUST,
  PRICING_CATALOG,
  PRICING_COP_NOTICE,
  PRICING_COPY,
  PRICING_CREDIT,
  PRICING_PAY,
  PRICING_REINFORCED
} from '../data/pricing.ts'

test('la modalidad reforzada lleva su sobreprecio y la mención de herramientas externas', () => {
  assert.match(PRICING_REINFORCED.body, /desde \+30 % sobre el servicio/)
  assert.match(PRICING_REINFORCED.body, /sin herramientas de IA externas/)
})

const apiOffer = (overrides = {}) => ({
  slug: 'code-review',
  title: 'Revisión de código',
  summary: 'Informe de hallazgos',
  includes: ['Un repositorio'],
  duration: 'Entrega en 7 días hábiles',
  priceFromUsd: 250,
  ...overrides
})

test('formatUsd usa dólares enteros con separador de miles', () => {
  assert.equal(formatUsd(90), 'USD 90')
  assert.equal(formatUsd(250), 'USD 250')
  assert.equal(formatUsd(1200), 'USD 1.200')
  assert.equal(formatUsd(1234567), 'USD 1.234.567')
})

test('describeOfferPrice: sin precio o con un solo precio', () => {
  assert.deepEqual(describeOfferPrice({}), { label: 'Precio según el alcance' })
  assert.deepEqual(describeOfferPrice({ priceFromUsd: 250 }), {
    regular: 'USD 250',
    label: 'Desde USD 250'
  })
})

test('describeOfferPrice ignora cualquier dato de lanzamiento: un solo precio', () => {
  const usd = describeOfferPrice({
    priceFromUsd: 250,
    launchPriceFromUsd: 160,
    launchNote: 'Primeros 3 clientes'
  })
  assert.deepEqual(usd, { regular: 'USD 250', label: 'Desde USD 250' })
  const cop = describeOfferPrice({
    priceFromUsd: 95,
    priceFromCop: 380000,
    launchPriceFromUsd: 60,
    launchPriceFromCop: 240000,
    launchNote: 'Primeros 3 clientes',
    trmReferenceDate: '2026-12-01'
  })
  assert.equal(cop.regular, 'COP 380.000')
  assert.equal(cop.regularRef, '≈ USD 95')
  assert.equal('launch' in cop, false)
  assert.doesNotMatch(cop.label, /lanzamiento|Primeros|240/)
})

test('mapApiServiceOffers convierte la respuesta de la API', () => {
  const [offer] = mapApiServiceOffers([apiOffer()])
  assert.equal(offer.id, 'code-review')
  assert.equal(offer.priceFromUsd, 250)
  assert.deepEqual(offer.includes, ['Un repositorio'])
})

test('mapApiServiceOffers ignora el lanzamiento que todavía devuelva la API', () => {
  const [offer] = mapApiServiceOffers([
    apiOffer({
      launchPriceFromUsd: 160,
      launchNote: 'Primeros 3',
      priceFromCop: 380000,
      launchPriceFromCop: 240000,
      trmReference: 4000,
      trmReferenceDate: '2026-12-01'
    })
  ])
  assert.equal(offer.priceFromUsd, 250)
  assert.equal(offer.priceFromCop, 380000)
  for (const key of ['launchPriceFromUsd', 'launchPriceFromCop', 'launchNote']) {
    assert.equal(key in offer, false, key)
  }
})

test('mapApiServiceOffers descarta elementos inválidos y respuestas que no son una lista', () => {
  const offers = mapApiServiceOffers([
    apiOffer(),
    null,
    { slug: 'sin-precio', title: 'x', summary: 'y' },
    apiOffer({ slug: 'precio-malo', priceFromUsd: -5 }),
    apiOffer({ slug: 'decimal', priceFromUsd: 10.5 }),
    apiOffer({ slug: 'sin-titulo', title: undefined })
  ])
  assert.deepEqual(
    offers.map(offer => offer.slug),
    ['code-review']
  )
  assert.deepEqual(mapApiServiceOffers(null), [])
  assert.deepEqual(mapApiServiceOffers({ error: true }), [])
})

test('el catálogo de respaldo trae 4 servicios y el proyecto, en pesos y sin inventar el dólar', () => {
  assert.deepEqual(
    PRICING_CATALOG.map(offer => offer.title),
    [
      'Primera consulta',
      'Consulta de pago',
      'Diagnóstico técnico',
      'Definir tu proyecto',
      'Proyecto de desarrollo'
    ]
  )
  assert.equal(new Set(PRICING_CATALOG.map(offer => offer.slug)).size, PRICING_CATALOG.length)
  const tiers = PRICING_CATALOG.flatMap(offer => offer.tiers ?? [])
  for (const tier of tiers) assert.equal(tier.priceFromUsd, undefined, tier.label)
  const prices = Object.fromEntries(
    tiers.filter(tier => tier.slug).map(tier => [tier.slug, tier.priceFromCop])
  )
  assert.deepEqual(prices, {
    'consultation-30': 40000,
    'consultation-60': 81000,
    'diagnosis-essential': 1130000,
    'diagnosis-complete': 2100000,
    'define-essential': 810000,
    'define-complete': 2180000
  })
})

test('«Desde» solo en los niveles de los paquetes; las consultas con precio fijo', () => {
  const fromBySlug = Object.fromEntries(
    PRICING_CATALOG.flatMap(offer => offer.tiers ?? [])
      .filter(tier => tier.slug)
      .map(tier => [tier.slug, Boolean(tier.from)])
  )
  assert.deepEqual(fromBySlug, {
    'consultation-30': false,
    'consultation-60': false,
    'diagnosis-essential': true,
    'diagnosis-complete': true,
    'define-essential': true,
    'define-complete': true
  })
  assert.equal(
    describeOfferPrice({ priceFromCop: 40000 }, { from: false }).label,
    'COP 40.000'
  )
  assert.equal(describeOfferPrice({ priceFromCop: 810000 }).label, 'Desde COP 810.000')
})

test('applyApiPrices toma el precio y el dólar de la API por slug; sin coincidencia queda el respaldo', () => {
  const [, consulta, diagnostico] = applyApiPrices(PRICING_CATALOG, [
    {
      slug: 'consultation-30',
      priceFromCop: 42000,
      priceFromUsd: 12,
      trmReferenceDate: '2026-12-17'
    },
    { slug: 'diagnosis-essential', priceFromUsd: 322 },
    { slug: 'code-review', priceFromCop: 1, priceFromUsd: 1 }
  ])
  assert.equal(consulta.tiers[0].priceFromCop, 42000)
  assert.equal(consulta.tiers[0].priceFromUsd, 12)
  assert.equal(consulta.tiers[0].trmReferenceDate, '2026-12-17')
  assert.equal(consulta.tiers[1].priceFromCop, 81000)
  assert.equal(consulta.tiers[1].priceFromUsd, undefined)
  // Una oferta de la API sin precio en pesos no sustituye al respaldo.
  assert.equal(diagnostico.tiers[0].priceFromCop, 1130000)
  assert.equal(diagnostico.tiers[0].priceFromUsd, undefined)
})

test('las condiciones de cobro no llevan montos en dólares ni textos retirados', () => {
  const text = JSON.stringify(PRICING_PAY)
  assert.equal(PRICING_PAY.lines.length, 4)
  assert.ok(!/USD\s*\d|\$\s*\d/.test(text))
  const all = JSON.stringify([PRICING_COPY, PRICING_CATALOG, PRICING_CREDIT, PRICING_ADJUST])
  assert.ok(!/lanzamiento|90 minutos|una vez pagado|TRM del día/i.test(text + all))
})

test('con precio en pesos, el precio es COP y el dólar solo una referencia con fecha', () => {
  const price = describeOfferPrice({
    priceFromUsd: 95,
    priceFromCop: 380000,
    trmReferenceDate: '2026-12-01'
  })
  assert.equal(price.regular, 'COP 380.000')
  assert.equal(price.regularRef, '≈ USD 95')
  assert.equal(price.refDate, '1 de diciembre de 2026')
  assert.match(
    price.label,
    /^Desde COP 380\.000, equivalente de referencia ≈ USD 95 con la TRM del 1 de diciembre de 2026$/
  )
})

test('mapApiServiceOffers acepta el precio en pesos solo completo', () => {
  const full = mapApiServiceOffers([
    apiOffer({
      priceFromUsd: 95,
      priceFromCop: 380000,
      trmReference: 4000,
      trmReferenceDate: '2026-12-01'
    })
  ])[0]
  assert.equal(full.priceFromCop, 380000)
  assert.equal(full.trmReference, 4000)
  const noTrm = mapApiServiceOffers([apiOffer({ priceFromCop: 380000 })])[0]
  assert.equal(noTrm.priceFromCop, undefined)
})

test('las condiciones en pesos no hablan de convertir a la TRM del día de pago', async () => {
  const text = JSON.stringify(PRICING_PAY)
  assert.ok(!/TRM oficial del día/.test(text))
  assert.match(text, /sin conversión posterior/)
  assert.match(PRICING_COP_NOTICE, /solo de referencia/)
})

test('una fecha de TRM imposible no rompe la página: se muestra tal cual y la oferta no la usa', () => {
  assert.equal(formatTrmDate('2026-13-45'), '2026-13-45')
  const offer = mapApiServiceOffers([
    apiOffer({ priceFromCop: 380000, trmReference: 4000, trmReferenceDate: '2026-13-45' })
  ])[0]
  assert.equal(offer.priceFromCop, undefined)
})
