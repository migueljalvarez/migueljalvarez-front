import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import test from 'node:test'

const ts = createRequire(import.meta.url)('typescript')

/**
 * Guarda de redacción para los textos fijos del sitio (data/*.ts y constants/common/index.ts).
 * No juzga el estilo: impide que vuelvan las muletillas y que una palabra se repita más de la cuenta.
 *
 * Funciona como un «trinquete»: los topes de `WATCHED` son los usos que hay hoy. Si añades una repetición, la
 * prueba falla; si corriges textos, baja el tope. Una palabra nueva que quieras vigilar se añade aquí.
 */
const FILES = [
  ...readdirSync('data')
    .filter(file => file.endsWith('.ts'))
    .map(file => `data/${file}`),
  'constants/common/index.ts'
]

/** Textos visibles: cadenas y plantillas con espacios y letras, sin clases, iconos ni rutas de importación. */
const extractTexts = () => {
  const texts = []
  for (const file of FILES) {
    const source = ts.createSourceFile(
      file,
      readFileSync(file, 'utf8'),
      ts.ScriptTarget.Latest,
      true
    )
    const add = (text, node) => {
      if (ts.isImportDeclaration(node.parent) || ts.isExportDeclaration(node.parent)) return
      if (text.length < 25 || !/\s/.test(text) || !/[a-záéíóúñ]/i.test(text)) return
      if (/^(class|text-|bg-|mdi:)/.test(text)) return
      texts.push({ file, text })
    }
    const visit = node => {
      if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) add(node.text, node)
      else if (ts.isTemplateExpression(node)) {
        add(node.head.text + node.templateSpans.map(span => ` ${span.literal.text}`).join(''), node)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  return texts
}

const texts = extractTexts()
const corpus = texts
  .map(item => item.text)
  .join('\n')
  .toLowerCase()
const count = pattern => (corpus.match(pattern) ?? []).length

/** Palabras y giros vigilados: [nombre, expresión, máximo de usos]. Las muletillas parten de 0. */
const WATCHED = [
  ['claro / claridad', /\bclar[oa]s?\b|\bclaridad\b/g, 2],
  ['solución / soluciones', /\bsoluci(?:ón|ones)\b/g, 1],
  ['cuéntame', /\bcuéntame\b/g, 2],
  ['ayudo / ayudarte', /\bayud(?:o|arte|ar|a)\b/g, 4],
  ['realmente', /\brealmente\b/g, 0],
  ['de verdad', /\bde verdad\b/g, 0],
  ['simplemente', /\bsimplemente\b/g, 0],
  ['básicamente', /\bbásicamente\b/g, 0],
  ['obviamente', /\bobviamente\b/g, 0],
  ['sin duda', /\bsin duda\b/g, 0],
  ['hoy en día', /\bhoy en día\b/g, 0],
  ['en la actualidad', /\ben la actualidad\b/g, 0],
  ['a nivel de', /\ba nivel de\b/g, 0],
  ['cabe destacar', /\bcabe destacar\b/g, 0],
  ['muy', /\bmuy\b/g, 0]
]

test('las muletillas y palabras vigiladas no superan su tope', () => {
  for (const [name, pattern, max] of WATCHED) {
    const used = count(pattern)
    assert.ok(
      used <= max,
      `«${name}» aparece ${used} veces y el tope es ${max}: varía la redacción`
    )
  }
})

test('ninguna palabra de contenido se repite 20 veces o más en los textos fijos', () => {
  const frequency = new Map()
  // Texto legal de Lex: repite «proyecto», «propuesta» y «trabajo» a propósito, sin dar pie a interpretaciones.
  const prose = texts
    .filter(item => item.file !== 'data/terms.ts')
    .map(item => item.text)
    .join('\n')
    .toLowerCase()
  for (const word of prose.match(/[a-záéíóúñü]{6,}/g) ?? []) {
    frequency.set(word, (frequency.get(word) ?? 0) + 1)
  }
  const excessive = [...frequency].filter(([, used]) => used >= 20)
  assert.deepEqual(excessive, [], 'palabras demasiado repetidas')
})

test('un mismo texto largo no se escribe dos veces (salvo el título de la guía, que se enlaza)', () => {
  const allowed = new Set(['¿rehacer o mejorar tu software? cómo decido antes de invertir'])
  const seen = new Map()
  for (const { file, text } of texts) {
    if (text.length < 40) continue
    const key = text.trim().toLowerCase()
    seen.set(key, [...(seen.get(key) ?? []), file])
  }
  const repeated = [...seen]
    .filter(([key, files]) => files.length > 1 && !allowed.has(key))
    .map(([key, files]) => `${files.join(', ')}: ${key.slice(0, 70)}`)
  assert.deepEqual(repeated, [])
})

test('ningún texto fijo lleva un correo, teléfono o dominio de ejemplo', () => {
  assert.equal(
    count(/@(?:example|ejemplo)\.|example\.(?:com|org|net)|\.(?:test|invalid)/g),
    0,
    'hay un correo o dominio de ejemplo en los textos'
  )
  assert.equal(count(/\b573\d{9}\b|\b0{6,}\b/g), 0, 'hay un número de ejemplo en los textos')
})

test('Privacidad y Términos no usan un correo de respaldo escrito en el código', () => {
  for (const file of ['data/privacy.ts', 'data/terms.ts']) {
    const source = readFileSync(file, 'utf8')
    assert.equal(/PRIVACY_CONTACT_EMAIL|@example\./.test(source), false, file)
  }
})
