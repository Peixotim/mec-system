'use client'

import { Download, Printer } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { OrderDetail } from '@/shared/data/model'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { ChoiceField } from '@/shared/ui/ChoiceField'
import { Modal } from '@/shared/ui/Modal'
import { TextField } from '@/shared/ui/TextField'
import { downloadFile, printFile } from '../qrExport/deliver'
import { pdfFileName, type PdfKind } from '../qrExport/fileName'
import { defaultChoice, labelSizes, readChoice, toLabelJob, type LabelChoice } from '../qrExport/labelOptions'
import { qrSvg, quietModules } from '../qrExport/qrMatrix'

type ExportProps = { order: OrderDetail; url: string }

type Problem = { field?: string; error: string }

const storageKey = 'qrLabelChoice'

const contents = [
  { value: 'qr', label: 'Só QR code' },
  { value: 'sheet', label: 'QR code e dados' },
]
const sizes = [...labelSizes.map(({ id, label }) => ({ value: id, label })), { value: 'custom', label: 'Outro' }]
const papers = [
  { value: 'label', label: 'Etiqueta avulsa' },
  { value: 'sheet', label: 'Folha A4 com linhas de corte' },
]

function storedChoice() {
  try {
    return readChoice(localStorage.getItem(storageKey))
  } catch {
    return defaultChoice
  }
}

function keepChoice(choice: LabelChoice) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(choice))
  } catch {
    // Storage may be refused, as in a private window: only the remembered choice is lost.
  }
}

// Fields that are not on screen keep what they had.
function formChoice(data: FormData, previous: LabelChoice): LabelChoice {
  const text = (name: keyof LabelChoice) => String(data.get(name) ?? previous[name])
  return {
    size: text('size'),
    customWidth: text('customWidth'),
    customHeight: text('customHeight'),
    paper: text('paper') === 'sheet' ? 'sheet' : 'label',
    copies: text('copies'),
  }
}

function Preview({ choice, url }: { choice: LabelChoice; url: string }) {
  const found = toLabelJob({ ...choice, copies: '1' })
  if (!('job' in found)) return null
  const { widthMm, heightMm } = found.job
  return (
    <div
      role="img"
      aria-label={`Prévia da etiqueta de ${widthMm} por ${heightMm} milímetros`}
      // Never taller than 12rem, whatever the shape of the label.
      style={{ aspectRatio: `${widthMm} / ${heightMm}`, width: `min(100%, ${(12 * widthMm) / heightMm}rem)` }}
      className="mx-auto flex items-center justify-center overflow-hidden rounded-md bg-[#fcfcfd] shadow-card"
    >
      <div
        className={`aspect-square [&>svg]:size-full ${widthMm <= heightMm ? 'w-full' : 'h-full'}`}
        dangerouslySetInnerHTML={{ __html: qrSvg(url, quietModules) }}
      />
    </div>
  )
}

export function ExportForm({ order, url }: ExportProps) {
  const [content, setContent] = useState<PdfKind>('qr')
  const [choice, setChoice] = useState(storedChoice)
  const [problem, setProblem] = useState<Problem | null>(null)
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  function change(event: FormEvent<HTMLFormElement>) {
    const data = new FormData(event.currentTarget)
    setContent(data.get('content') === 'sheet' ? 'sheet' : 'qr')
    setChoice((previous) => formChoice(data, previous))
    setProblem(null)
    setNotice('')
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const print = (event.nativeEvent as SubmitEvent).submitter?.getAttribute('value') === 'print'
    setProblem(null)
    setNotice('')
    const labels = content === 'qr' ? toLabelJob(choice) : null
    if (labels && 'error' in labels) {
      setProblem(labels)
      form.querySelector<HTMLInputElement>(`[name="${labels.field}"]`)?.focus()
      return
    }
    setBusy(true)
    try {
      const doc = labels
        ? (await import('../qrExport/qrPdf')).qrLabelsPdf(url, labels.job)
        : (await import('../qrExport/sheetPdf')).sheetPdf(order, url)
      const name = pdfFileName(order, content)
      const file = doc.output('blob')
      if (!print) downloadFile(file, name)
      else if (printFile(file, name) === 'downloaded') setNotice('PDF baixado. Abra o arquivo para imprimir.')
      if (labels) keepChoice(choice)
    } catch {
      setProblem({ error: 'Não deu para gerar o PDF. Tente de novo.' })
    }
    setBusy(false)
  }

  const wrong = (name: string) => (problem?.field === name ? { 'aria-invalid': true, 'aria-describedby': 'qrError' } : {})

  return (
    <form noValidate onChange={change} onSubmit={submit} className="grid gap-5">
      <ChoiceField label="O que imprimir" name="content" options={contents} defaultValue={content} />
      {content === 'qr' && (
        <>
          <ChoiceField label="Tamanho (cm)" name="size" options={sizes} defaultValue={choice.size} />
          {choice.size === 'custom' && (
            <div className="grid grid-cols-2 gap-2">
              <TextField label="Largura (mm)" name="customWidth" inputMode="decimal" autoComplete="off" defaultValue={choice.customWidth} {...wrong('customWidth')} />
              <TextField label="Altura (mm)" name="customHeight" inputMode="decimal" autoComplete="off" defaultValue={choice.customHeight} {...wrong('customHeight')} />
            </div>
          )}
          <ChoiceField label="Papel" name="paper" options={papers} defaultValue={choice.paper} />
          <TextField label="Cópias" name="copies" inputMode="numeric" autoComplete="off" defaultValue={choice.copies} {...wrong('copies')} />
          <Preview choice={choice} url={url} />
        </>
      )}
      {problem && (
        <p id="qrError" role="alert" className="text-sm font-medium text-danger">
          {problem.error}
        </p>
      )}
      {notice && (
        <p role="status" className="text-sm font-medium">
          {notice}
        </p>
      )}
      <div className="grid gap-2">
        <button type="submit" value="download" disabled={busy} className={buttonClasses('primary', 'lg')}>
          <Download size={18} aria-hidden />
          Baixar PDF
        </button>
        <button type="submit" value="print" disabled={busy} className={buttonClasses('secondary', 'lg')}>
          <Printer size={18} aria-hidden />
          Imprimir
        </button>
        <p className="text-center text-[13px] font-medium text-muted">Na janela de impressão, use o tamanho real (escala 100%).</p>
      </div>
    </form>
  )
}

export function ExportQr(props: ExportProps) {
  return (
    <Modal
      title="Imprimir"
      description="Escolha o que sai no papel."
      icon={Printer}
      triggerClassName={buttonClasses('secondary')}
      trigger={
        <>
          <Printer size={18} aria-hidden />
          Imprimir
        </>
      }
    >
      <ExportForm {...props} />
    </Modal>
  )
}
