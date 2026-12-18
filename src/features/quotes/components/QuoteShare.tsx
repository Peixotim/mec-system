'use client'

import { CheckCircle2, ExternalLink, Send, Share2 } from 'lucide-react'
import { useState, useTransition } from 'react'
import { shopName } from '@/shared/config'
import type { OrderDetail } from '@/shared/data/model'
import { formatDate } from '@/shared/lib/date'
import { formatOrderNumber } from '@/shared/lib/orderNumber'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { fieldClasses } from '@/shared/ui/fieldClasses'
import { sendForApprovalAction } from '../actions'
import { documentOfOrder } from '../quoteDocument'
import { DownloadQuoteButton } from './DownloadQuoteButton'

type QuoteShareProps = { order: OrderDetail; origin: string; reachable: boolean; canSend: boolean }

export function QuoteShare({ order, origin, reachable, canSend }: QuoteShareProps) {
  const path = `/track/${order.token}/quote`
  const url = `${origin}${path}`
  const [notice, setNotice] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [pending, startTransition] = useTransition()
  const { approvedAt, approvedBy } = order.quote

  async function share() {
    setNotice('')
    if (navigator.share) {
      try {
        await navigator.share({ title: `Orçamento OS ${formatOrderNumber(order.number)} · ${shopName}`, url })
        return
      } catch (cause) {
        // Closing the share sheet is a choice, not a failure.
        if (cause instanceof DOMException && cause.name === 'AbortError') return
      }
    }
    try {
      await navigator.clipboard.writeText(url)
      setNotice('Link copiado.')
    } catch {
      setNotice('Selecione e copie o link acima.')
    }
  }

  const sendForApproval = () => startTransition(async () => setError((await sendForApprovalAction(order.id)).error))

  return (
    <section aria-labelledby="shareTitle" className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
      <div className="grid gap-1">
        <h2 id="shareTitle" className="font-display text-xl font-extrabold tracking-[-0.03em]">
          Enviar ao cliente<span className="text-action">.</span>
        </h2>
        <p className="text-sm text-muted">O cliente lê e aprova pelo link, ou guarda o PDF.</p>
      </div>
      {approvedAt && (
        <div className="grid gap-1">
          <p className="flex items-center gap-2 font-bold">
            <CheckCircle2 size={20} aria-hidden className="shrink-0 text-ok" />
            Aprovado por {approvedBy} em {formatDate(approvedAt)}
          </p>
          <p className="text-sm text-muted">Mudar itens anula a aprovação.</p>
        </div>
      )}
      {order.status === 'open' && (
        <div className="grid gap-3 rounded-md bg-warnbg p-3">
          <p className="text-sm font-medium text-warn">O cliente só consegue aprovar com a ordem em Aguardando aprovação.</p>
          {canSend && (
            <button type="button" disabled={pending} onClick={sendForApproval} className={buttonClasses('secondary')}>
              <Send size={18} aria-hidden />
              Enviar para aprovação
            </button>
          )}
          {error && (
            <p role="alert" className="text-sm font-medium text-danger">
              {error}
            </p>
          )}
        </div>
      )}
      {!reachable && (
        <p className="rounded-md bg-warnbg px-3 py-2 text-sm font-medium text-warn">
          Abra o sistema pelo IP do computador para o link funcionar em outro aparelho.
        </p>
      )}
      <input readOnly value={url} aria-label="Link do orçamento" onFocus={(event) => event.target.select()} className={`${fieldClasses} min-h-11 text-sm`} />
      <div className="grid gap-2 sm:grid-cols-2">
        <button type="button" onClick={share} className={`${buttonClasses('primary', 'lg')} sm:col-span-2`}>
          <Share2 size={18} aria-hidden />
          Enviar link
        </button>
        <DownloadQuoteButton quote={documentOfOrder(order)} url={url} />
        <a href={path} target="_blank" rel="noreferrer" className={buttonClasses('secondary', 'lg')}>
          <ExternalLink size={18} aria-hidden />
          Ver como o cliente
        </a>
      </div>
      <p role="status" className="text-sm font-medium empty:hidden">
        {notice}
      </p>
    </section>
  )
}
