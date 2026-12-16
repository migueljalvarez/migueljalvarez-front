import assert from 'node:assert/strict'
import test from 'node:test'
import { splitIntroParagraphs } from '../utils/aboutParagraphs.ts'

test('presentación: una línea en blanco la separa en dos párrafos', () => {
  assert.deepEqual(splitIntroParagraphs('Primero.\n\nSegundo.'), ['Primero.', 'Segundo.'])
  assert.deepEqual(splitIntroParagraphs('Primero.\r\n\r\nSegundo.'), ['Primero.', 'Segundo.'])
  assert.deepEqual(splitIntroParagraphs('Primero.\n  \nSegundo.'), ['Primero.', 'Segundo.'])
})

test('presentación: sin línea en blanco es un solo párrafo (el salto simple no parte)', () => {
  assert.deepEqual(splitIntroParagraphs('Un solo párrafo.'), ['Un solo párrafo.'])
  assert.deepEqual(splitIntroParagraphs('Una línea\notra línea'), ['Una línea\notra línea'])
})

test('presentación: espacios y saltos al final o al inicio no crean párrafos vacíos', () => {
  assert.deepEqual(splitIntroParagraphs('Primero.  \n\nSegundo.  \n\n  '), ['Primero.', 'Segundo.'])
  assert.deepEqual(splitIntroParagraphs('  \n\nSolo uno.  '), ['Solo uno.'])
  assert.deepEqual(splitIntroParagraphs('  '), [])
})
