import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, expect, test, vi } from 'vitest'
import type { OrderDetail } from '@/shared/data/model'
import { downloadFile, printFile } from '../qrExport/deliver'
import { qrLabelsPdf } from '../qrExport/qrPdf'
import { sheetPdf } from '../qrExport/sheetPdf'
import { ExportForm } from './ExportQr'

vi.mock('../qrExport/qrPdf', () => ({ qrLabelsPdf: vi.fn(() => ({ output: () => new Blob() })) }))
vi.mock('../qrExport/sheetPdf', () => ({ sheetPdf: vi.fn(() => ({ output: () => new Blob() })) }))
vi.mock('../qrExport/deliver', () => ({ downloadFile: vi.fn(), printFile: vi.fn() }))

const url = 'https://nippondrive.com.br/track/3f0c2a9e-5b1d-4c7a-9e2f-8d6b4a1c0e55'

const order = {
  number: 12,
  vehicle: { id: 'v', plate: 'ABC1D23', brand: 'Honda', model: 'Civic', year: 2019 },
  owner: { id: 'o', name: 'Pedro Teste' },
} as OrderDetail

const renderForm = () => render(<ExportForm order={order} url={url} />)
const radio = (name: string) => screen.getByRole('radio', { name })
const press = (name: string) => fireEvent.click(screen.getByRole('button', { name }))

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

test('the oil label is ready to download', async () => {
  renderForm()
  expect(radio('Só QR code')).toBeChecked()
  expect(radio('5×7 óleo')).toBeChecked()
  press('Baixar PDF')
  await waitFor(() => expect(downloadFile).toHaveBeenCalledWith(expect.any(Blob), 'honda_civic_pedro_os_0012_qr.pdf'))
  expect(qrLabelsPdf).toHaveBeenCalledWith(url, { widthMm: 50, heightMm: 70, paper: 'label', copies: 1 })
})

test('the data sheet asks nothing about stickers', async () => {
  renderForm()
  fireEvent.click(radio('QR code e dados'))
  expect(screen.queryByRole('radio', { name: '5×7 óleo' })).not.toBeInTheDocument()
  press('Baixar PDF')
  await waitFor(() => expect(downloadFile).toHaveBeenCalledWith(expect.any(Blob), 'honda_civic_pedro_os_0012.pdf'))
  expect(sheetPdf).toHaveBeenCalledWith(order, url)
})

test('a size out of range explains itself and makes nothing', () => {
  renderForm()
  fireEvent.click(radio('Outro'))
  press('Baixar PDF')
  expect(screen.getByRole('alert')).toHaveTextContent('Use de 30 a 200 mm.')
  const width = screen.getByLabelText('Largura (mm)')
  expect(width).toHaveAttribute('aria-invalid', 'true')
  expect(width).toHaveAccessibleDescription('Use de 30 a 200 mm.')
  expect(width).toHaveFocus()
  expect(qrLabelsPdf).not.toHaveBeenCalled()
})

test('a custom size reaches the PDF', async () => {
  renderForm()
  fireEvent.click(radio('Outro'))
  fireEvent.change(screen.getByLabelText('Largura (mm)'), { target: { value: '45,5' } })
  fireEvent.change(screen.getByLabelText('Altura (mm)'), { target: { value: '60' } })
  fireEvent.change(screen.getByLabelText('Cópias'), { target: { value: '3' } })
  fireEvent.click(radio('Folha A4 com linhas de corte'))
  press('Baixar PDF')
  await waitFor(() => expect(qrLabelsPdf).toHaveBeenCalledWith(url, { widthMm: 45.5, heightMm: 60, paper: 'sheet', copies: 3 }))
})

test('the last choice comes back', async () => {
  const first = renderForm()
  fireEvent.click(radio('10×10'))
  press('Baixar PDF')
  await waitFor(() => expect(downloadFile).toHaveBeenCalled())
  first.unmount()
  renderForm()
  expect(radio('10×10')).toBeChecked()
})

test('blocked storage still prints', async () => {
  const refuse = () => {
    throw new Error('blocked')
  }
  const read = vi.spyOn(Storage.prototype, 'getItem').mockImplementation(refuse)
  const write = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(refuse)
  renderForm()
  expect(radio('5×7 óleo')).toBeChecked()
  press('Imprimir')
  await waitFor(() => expect(printFile).toHaveBeenCalled())
  expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  read.mockRestore()
  write.mockRestore()
})

test('the places for messages are there before any message, so that they are read aloud', () => {
  renderForm()
  expect(screen.getByRole('alert')).toBeEmptyDOMElement()
  expect(screen.getByRole('status')).toBeEmptyDOMElement()
})

test('a browser that cannot print says where the file went', async () => {
  vi.mocked(printFile).mockImplementationOnce((_file, _name, downloaded) => downloaded())
  renderForm()
  press('Imprimir')
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('PDF baixado. Abra o arquivo para imprimir.'))
})

test('a failure is told', async () => {
  vi.mocked(qrLabelsPdf).mockImplementationOnce(() => {
    throw new Error('chunk gone')
  })
  renderForm()
  press('Baixar PDF')
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Não deu para gerar o PDF. Tente de novo.'))
  expect(screen.getByRole('button', { name: 'Baixar PDF' })).toBeEnabled()
})
