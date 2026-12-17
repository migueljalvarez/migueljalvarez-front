import assert from 'node:assert/strict'
import test from 'node:test'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import RichText from '../components/atoms/RichText/RichText.ts'
import { splitIntroParagraphs } from '../utils/aboutParagraphs.ts'
import { boldFits, parseBold, toggleBold } from '../utils/richText.ts'

// Quita los marcadores de fragmento de Vue (`<!--[-->`) para comparar solo el contenido.
const render = async text =>
  (await renderToString(createSSRApp({ render: () => h('p', [h(RichText, { text })]) }))).replace(
    /<!--[\[\]]-->/g,
    ''
  )

test('parseBold: separa el texto normal y la negrita', () => {
  assert.deepEqual(parseBold('Hola **mundo** feliz'), [
    { text: 'Hola ', bold: false },
    { text: 'mundo', bold: true },
    { text: ' feliz', bold: false }
  ])
  assert.deepEqual(parseBold('**a** y **b**'), [
    { text: 'a', bold: true },
    { text: ' y ', bold: false },
    { text: 'b', bold: true }
  ])
  assert.deepEqual(parseBold(''), [])
})

test('parseBold: asteriscos sin pareja, vacíos o con solo espacios se muestran tal cual', () => {
  for (const raw of ['**', '****', '**a', 'a**', '** **', '**a\nb**', 'un * suelto']) {
    const segments = parseBold(raw)
    assert.ok(
      segments.every(s => !s.bold),
      raw
    )
    assert.equal(segments.map(s => s.text).join(''), raw)
  }
})

test('parseBold: sin cursiva, listas ni enlaces', () => {
  assert.deepEqual(parseBold('*a* [x](http://y) - z'), [
    { text: '*a* [x](http://y) - z', bold: false }
  ])
})

test('render: la negrita sale en strong con peso 600 y tinta', async () => {
  const html = await render('Soy **Miguel** hoy')
  assert.equal(html, '<p>Soy <strong class="font-semibold text-brand-ink">Miguel</strong> hoy</p>')
})

test('render: el HTML escrito queda como texto literal', async () => {
  const html = await render('<script>alert(1)</script> **<b>x</b>** & más')
  assert.ok(!html.includes('<script'))
  assert.ok(!html.includes('<b>'))
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'))
  assert.ok(html.includes('&lt;b&gt;x&lt;/b&gt;</strong>'))
  assert.ok(html.includes('&amp; más'))
})

test('párrafos: un ** abierto no afecta al párrafo siguiente', async () => {
  const [one, two] = splitIntroParagraphs('Primero **abierto\n\nSegundo **negro** fin')
  assert.equal(await render(one), '<p>Primero **abierto</p>')
  assert.equal(
    await render(two),
    '<p>Segundo <strong class="font-semibold text-brand-ink">negro</strong> fin</p>'
  )
})

test('toggleBold: envuelve la selección', () => {
  assert.deepEqual(toggleBold('Hola mundo', 5, 10), { value: 'Hola **mundo**', start: 7, end: 12 })
})

test('toggleBold: sin selección inserta **** con el cursor en medio', () => {
  assert.deepEqual(toggleBold('ab', 1, 1), { value: 'a****b', start: 3, end: 3 })
  assert.deepEqual(toggleBold('', 0, 0), { value: '****', start: 2, end: 2 })
})

test('toggleBold: desenvuelve si la selección incluye las marcas', () => {
  assert.deepEqual(toggleBold('Hola **mundo**', 5, 14), { value: 'Hola mundo', start: 5, end: 10 })
})

test('toggleBold: desenvuelve si las marcas rodean la selección o el cursor', () => {
  assert.deepEqual(toggleBold('Hola **mundo**', 7, 12), { value: 'Hola mundo', start: 5, end: 10 })
  assert.deepEqual(toggleBold('a****b', 3, 3), { value: 'ab', start: 1, end: 1 })
})

test('toggleBold: aplicar dos veces vuelve al texto original', () => {
  const on = toggleBold('uno dos', 4, 7)
  assert.equal(toggleBold(on.value, on.start, on.end).value, 'uno dos')
})

test('parseBold: ***a*** fija el comportamiento actual (negrita «*a» y un «*» literal)', () => {
  assert.deepEqual(parseBold('***a***'), [
    { text: '*a', bold: true },
    { text: '*', bold: false }
  ])
})

test('boldFits: envolver respeta el límite y desenvolver siempre cabe', () => {
  const full = 'a'.repeat(10)
  assert.equal(boldFits(full, toggleBold(full, 0, 3).value, 14), true)
  assert.equal(boldFits(full, toggleBold(full, 0, 3).value, 13), false)
  assert.equal(boldFits(full, toggleBold(full, 3, 3).value, 13), false)
  const wrapped = '**aaa**'
  assert.equal(boldFits(wrapped, toggleBold(wrapped, 2, 5).value, 3), true)
  assert.equal(boldFits(full, toggleBold(full, 0, 3).value, undefined), true)
})
