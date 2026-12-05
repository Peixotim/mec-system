import { expect, test } from 'vitest'
import { pdfFileName } from './fileName'

const order = (brand: string, model: string, name: string, number = 12) => ({
  number,
  vehicle: { id: 'v', plate: 'ABC1D23', brand, model, year: 2019 },
  owner: { id: 'o', name },
})

test('the file is named after the car, the first name and the order', () => {
  expect(pdfFileName(order('Honda', 'Civic', 'Pedro Teste'), 'sheet')).toBe('honda_civic_pedro_os_0012.pdf')
  expect(pdfFileName(order('Honda', 'Civic', 'Pedro Teste'), 'qr')).toBe('honda_civic_pedro_os_0012_qr.pdf')
})

test('accents and punctuation never reach the file name', () => {
  expect(pdfFileName(order('Citroën', 'C4 Cactus', ' João da Silva', 7), 'sheet')).toBe('citroen_c4_cactus_joao_os_0007.pdf')
  expect(pdfFileName(order('Honda', 'HR-V 1.8', '??'), 'sheet')).toBe('honda_hr_v_1_8_os_0012.pdf')
})
