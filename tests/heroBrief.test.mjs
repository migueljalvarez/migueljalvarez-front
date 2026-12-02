import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'
import { nextScenarioIndex, tabIndexForKey } from '../utils/heroBrief.ts'

const read = path => readFileSync(path, 'utf8')

test('la rotación avanza y vuelve al primer escenario', () => {
  assert.equal(nextScenarioIndex(0, 3), 1)
  assert.equal(nextScenarioIndex(2, 3), 0)
  assert.equal(nextScenarioIndex(0, 0), 0)
})

test('las pestañas navegan con flechas, Inicio y Fin', () => {
  assert.equal(tabIndexForKey('ArrowRight', 2, 3), 0)
  assert.equal(tabIndexForKey('ArrowLeft', 0, 3), 2)
  assert.equal(tabIndexForKey('Home', 2, 3), 0)
  assert.equal(tabIndexForKey('End', 0, 3), 2)
  assert.equal(tabIndexForKey('Enter', 0, 3), null)
})

test('los escenarios viven en constantes y reflejan las tres tarjetas de servicios', () => {
  const src = read('constants/heroBrief.ts')
  assert.equal([...src.matchAll(/id: '/g)].length, 3)
  for (const tab of ['Tengo una idea', 'Ya tengo algo', 'Debo decidir']) assert.ok(src.includes(tab))
  assert.ok(src.includes('Ejemplos ilustrativos de cómo arranco cada conversación.'))
  assert.ok(!read('components/organisms/HeroBriefCard/HeroBriefCard.vue').includes('Tengo una idea'))
})

test('el hero tiene un único h1 con el titular completo y sin hexágonos', () => {
  const main = read('components/templates/Main/Main.vue')
  assert.equal([...main.matchAll(/<h1\b/g)].length, 1)
  assert.ok(!/hexagon/i.test(main))
  assert.ok(!main.includes('a la medida')) // el texto vive en HOME_HERO_COPY
  const copy = read('constants/common/index.ts')
  assert.ok(copy.includes("before: 'Consultoría y desarrollo de '") && copy.includes("muted: 'software'"))
  assert.ok(/accent: 'tu.+negocio'/.test(copy))
  assert.ok(copy.includes('Desarrollador de software'))
})

test('el enlace de WhatsApp del hero no cambia y la tarjeta lleva su ID de conteo', () => {
  assert.ok(read('constants/common/index.ts').includes("WHATSAPP_URL = 'https://wa.link/bxjfgq'"))
  const main = read('components/templates/Main/Main.vue')
  assert.ok(main.includes(`v-track="'wa_hero'"`) && main.includes(`v-track="'cta_ver_como_trabajo'"`))
  assert.ok(read('constants/heroBrief.ts').includes("ctaTrackId: 'cta_hero_card'"))
  assert.ok(read('constants/track.ts').includes("'cta_hero_card'"))
  assert.ok(read('components/organisms/HeroBriefCard/HeroBriefCard.vue').includes('v-track="HERO_BRIEF.ctaTrackId"'))
})

test('la tarjeta es accesible y no anima el texto para lectores de pantalla', () => {
  const card = read('components/organisms/HeroBriefCard/HeroBriefCard.vue')
  for (const needle of ['role="tablist"', 'role="tab"', 'role="tabpanel"', 'sr-only', 'aria-hidden="true"'])
    assert.ok(card.includes(needle), needle)
  assert.ok(card.includes('prefers-reduced-motion'))
})

test('los títulos usan el átomo Heading (escala única) y no quedan h1 a mano fuera de la portada', () => {
  const heading = read('components/atoms/Heading/Heading.vue')
  assert.ok(heading.includes('text-3xl md:text-4xl') && heading.includes('text-2xl md:text-3xl'))
  for (const file of [
    'components/templates/LegalDocument/LegalDocument.vue',
    'pages/portfolio/[slug].vue',
    'pages/login.vue',
    'components/molecules/SectionHeader/SectionHeader.vue'
  ])
    assert.ok(read(file).includes('Heading'), file)
  assert.equal(/<h1\b/.test(read('components/templates/LegalDocument/LegalDocument.vue')), false)
  assert.equal(/<h1\b/.test(read('pages/portfolio/[slug].vue')), false)
})

test('las promesas del sitio coinciden con los Términos (24 horas hábiles, consulta sin costo ni compromiso)', () => {
  const copy = read('constants/common/index.ts')
  // El plazo y la consulta gratuita vienen de los parámetros del sitio; el contacto y los Términos los comparten.
  assert.ok(copy.includes('Procuro responder en menos de ${settings.responseHours} horas hábiles'))
  assert.ok(copy.includes("'Primera consulta sin costo ni compromiso'"))
  assert.equal(/menos de (24|\$\{settings\.responseHours\}) horas['.`]/.test(copy), false) // siempre «horas hábiles»
  const terms = read('data/terms.ts')
  assert.ok(terms.includes('${settings.responseHours} horas hábiles'))
  assert.ok(terms.includes('settings.freeFirstConsultation'))
})

test('la política de privacidad cubre el flujo de testimonios', () => {
  const privacy = read('data/privacy.ts')
  assert.ok(privacy.includes("id: 'testimonios'") && privacy.includes("id: 'testimonios-publicacion'"))
  assert.ok(privacy.includes('autorización expresa'))
})

test('la política explica las prórrogas de los plazos y la conversación por WhatsApp', () => {
  const privacy = read('data/privacy.ts')
  assert.ok(privacy.includes('${settings.queryExtensionDays} días hábiles más'))
  assert.ok(privacy.includes('${settings.claimExtensionDays} días hábiles más'))
  assert.ok(privacy.includes('WhatsApp (Meta)'))
  assert.ok(read('data/terms.ts').includes('WhatsApp, mis perfiles profesionales'))
})
