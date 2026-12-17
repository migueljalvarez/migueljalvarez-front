import assert from 'node:assert/strict'
import test from 'node:test'
import { ABOUT_SECTORS, ABOUT_SECTORS_TITLE } from '../constants/aboutSectors.ts'

test('sectores de «Sobre mí»: cuatro etiquetas fijas, en orden, y su rótulo', () => {
  assert.deepEqual([...ABOUT_SECTORS], ['IoT', 'Salud', 'Identidad digital', 'LegalTech'])
  assert.equal(ABOUT_SECTORS_TITLE, 'Sectores donde he trabajado')
})
