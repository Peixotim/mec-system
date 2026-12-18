'use client'

import type { ClientAccess } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { TextField } from '@/shared/ui/TextField'
import { confirmInspectionAction, signDeliveryAction, signIntakeAction } from '../actions'
import { SignaturePad } from './SignaturePad'

const Signer = ({ label }: { label: string }) => <TextField label={label} name="name" autoComplete="off" maxLength={80} />

export function IntakeSignForm({ orderId, revision }: { orderId: string; revision: number }) {
  return (
    <ActionForm action={signIntakeAction.bind(null, orderId)} submitLabel="Registrar aceite" pendingLabel="Registrando…">
      <p className="text-muted">Confira o carro junto com o cliente. Depois do aceite a vistoria não muda mais.</p>
      <input type="hidden" name="revision" value={revision} />
      <Signer label="Nome de quem assina" />
      <SignaturePad name="signature" />
    </ActionForm>
  )
}

export function DeliverySignForm({ orderId }: { orderId: string }) {
  return (
    <ActionForm action={signDeliveryAction.bind(null, orderId)} submitLabel="Entregar o carro" pendingLabel="Registrando…">
      <p className="text-muted">Quem recebe confere o carro e assina. Depois disso a vistoria é encerrada.</p>
      <Signer label="Nome de quem recebe" />
      <SignaturePad name="signature" />
    </ActionForm>
  )
}

export function ConfirmForm({ access, revision }: { access: ClientAccess; revision: number }) {
  return (
    <section aria-labelledby="confirmTitle" className="grid gap-4 rounded-xl bg-surface p-5 shadow-card print:hidden">
      <h2 id="confirmTitle" className="font-display text-xl font-extrabold tracking-[-0.03em]">
        Seu carro chegou assim?
      </h2>
      <ActionForm action={confirmInspectionAction.bind(null, access)} submitLabel="Confirmo a vistoria" pendingLabel="Confirmando…">
        <p className="text-muted">Confira os itens e as fotos. Se algo estiver errado, fale com a oficina antes de confirmar.</p>
        <input type="hidden" name="revision" value={revision} />
        <Signer label="Seu nome" />
      </ActionForm>
    </section>
  )
}
