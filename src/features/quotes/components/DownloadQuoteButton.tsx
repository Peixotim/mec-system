'use client'

import { Download } from 'lucide-react'
import { useState } from 'react'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import type { QuoteDocument } from '../quoteDocument'

export function DownloadQuoteButton({ quote, url }: { quote: QuoteDocument; url?: string }) {
  const [busy, setBusy] = useState(false)
  const [failed, setFailed] = useState(false)

  async function download() {
    setBusy(true)
    setFailed(false)
    try {
      // The PDF library only weighs on who asks for the file.
      const { quotePdf, quoteFileName } = await import('../quotePdf')
      quotePdf(quote, url ?? window.location.href, new Date()).save(quoteFileName(quote))
    } catch {
      setFailed(true)
    }
    setBusy(false)
  }

  return (
    <div className="grid gap-2">
      <button type="button" disabled={busy} onClick={download} className={buttonClasses('secondary', 'lg')}>
        <Download size={18} aria-hidden />
        Baixar PDF
      </button>
      {failed && (
        <p role="alert" className="text-sm font-medium text-danger">
          Não deu para gerar o PDF. Tente de novo.
        </p>
      )}
    </div>
  )
}
