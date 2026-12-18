'use client'

import type { ClientAccess } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { TextField } from '@/shared/ui/TextField'
import { approveQuoteAction } from '../actions'

export function ApproveQuoteForm({ access, revision }: { access: ClientAccess; revision: number }) {
  return (
    <section aria-labelledby="approveTitle" className="grid gap-4 rounded-xl bg-surface p-5 shadow-card">
      <h2 id="approveTitle" className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Tudo certo com o orçamento?
      </h2>
      <ActionForm action={approveQuoteAction.bind(null, access)} submitLabel="Aprovar orçamento" pendingLabel="Aprovando…">
        <p className="text-muted">Confira os itens antes. Se ficar alguma dúvida, fale com a oficina.</p>
        <input type="hidden" name="revision" value={revision} />
        <TextField label="Seu nome" name="name" required minLength={2} maxLength={80} autoComplete="name" enterKeyHint="done" />
      </ActionForm>
    </section>
  )
}
