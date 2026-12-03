'use client'

import type { Customer } from '@/shared/data/model'
import { ActionForm } from '@/shared/ui/ActionForm'
import { CustomerFields } from '@/shared/ui/CustomerFields'
import { saveCustomerAction } from '../actions'

export function CustomerForm({ customer }: { customer?: Customer }) {
  return (
    <ActionForm action={saveCustomerAction.bind(null, customer?.id ?? null)} submitLabel={customer ? 'Salvar alterações' : 'Cadastrar cliente'}>
      <CustomerFields defaults={customer} />
    </ActionForm>
  )
}
