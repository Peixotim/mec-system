'use client'

import { useState } from 'react'
import type { ClientAccess } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { TextField } from '@/shared/ui/TextField'
import { approveQuoteAction } from '../actions'

export function ApproveQuoteForm({ access, revision }: { access: ClientAccess; revision: number }) {
  // Coming back to the tab reloads the quote, so a change would otherwise slip past the reader.
  const [firstRead] = useState(revision)

  return (
    <section aria-labelledby="approveTitle" className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
      <h2 id="approveTitle" className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Tudo certo com o orçamento?
      </h2>
      {revision !== firstRead && (
        <p role="status" className="rounded-md bg-warnbg px-3 py-2 text-sm font-medium text-warn">
          O orçamento foi atualizado. Confira os itens e o total antes de aprovar.
        </p>
      )}
      <ActionForm action={approveQuoteAction.bind(null, access)} submitLabel="Aprovar orçamento" pendingLabel="Aprovando…">
        <p className="text-muted">Confira os itens antes. Se ficar alguma dúvida, fale com a oficina.</p>
        <input type="hidden" name="revision" value={revision} />
        <TextField label="Seu nome" name="name" required minLength={2} maxLength={80} autoComplete="name" enterKeyHint="done" />
      </ActionForm>
    </section>
  )
}
