import assert from 'node:assert/strict'
import test from 'node:test'
import { GUIDE_REWRITE_OR_IMPROVE } from '../data/guides.ts'
import { readFileSync } from 'node:fs'

test('la guía «¿Rehacer o mejorar?» trae preguntas frecuentes completas y sin cifras inventadas', () => {
  const faq = GUIDE_REWRITE_OR_IMPROVE.faq ?? []
  assert.ok(faq.length >= 4)
  for (const item of faq) {
    assert.ok(item.question.startsWith('¿') && item.question.endsWith('?'), item.question)
    assert.ok(item.answer.length > 40, item.question)
    // Única cifra permitida: la duración de la primera conversación (15 a 30 minutos).
    assert.ok(
      !/\d/.test(item.answer.replace('entre 15 y 30 minutos', '')),
      `sin cifras: ${item.question}`
    )
  }
})

test('los servicios de mejorar y de decidir enlazan a la guía', () => {
  const source = readFileSync('data/services.ts', 'utf8')
  assert.equal(source.match(/to: GUIDE_REWRITE_OR_IMPROVE\.path/g)?.length, 2)
})
