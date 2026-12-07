import { ChevronRight, Plus, SearchX, UserPlus } from 'lucide-react'
import Link from 'next/link'
import type { CustomerSummary } from '@/shared/data/model'
import { formatPhone } from '@/shared/lib/phone'
import { Avatar } from '@/shared/ui/Avatar'
import { buttonClasses } from '@/shared/ui/buttonClasses'
import { EmptyState } from '@/shared/ui/EmptyState'
import { PlateTag } from '@/shared/ui/PlateTag'

export function CustomerPicker({ customers, newHref }: { customers: CustomerSummary[]; newHref: string }) {
  const registerBoth = (
    <Link href={newHref} className={buttonClasses(customers.length ? 'secondary' : 'primary')}>
      <UserPlus size={18} aria-hidden />
      Cadastrar cliente e carro novos
    </Link>
  )

  if (!customers.length) {
    return <EmptyState icon={SearchX} title="Nenhum cliente encontrado" description="Busque por outro termo ou cadastre cliente e carro novos." action={registerBoth} />
  }

  return (
    <div className="grid grid-cols-1 gap-4">
      <ul className="grid grid-cols-1 gap-3">
        {customers.map((customer, index) => (
          <li key={customer.id} style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }} className="animate-rise grid grid-cols-1 gap-3 rounded-xl bg-surface p-4 shadow-card">
            <div className="flex items-center gap-4">
              <Avatar name={customer.name} />
              <span className="grid min-w-0 gap-0.5">
                <span className="truncate font-bold">{customer.name}</span>
                <span className="text-sm text-muted tabular-nums">{formatPhone(customer.phone)}</span>
              </span>
            </div>
            {customer.vehicles.length > 0 && (
              <ul className="grid grid-cols-1 gap-2">
                {customer.vehicles.map((vehicle) => (
                  <li key={vehicle.id}>
                    <Link href={`/orders/new?plate=${vehicle.plate}`} className="press group flex min-h-11 items-center gap-3 rounded-lg bg-subtle px-3 py-2">
                      <PlateTag plate={vehicle.plate} />
                      <span className="min-w-0 flex-1 truncate text-sm font-medium">
                        {vehicle.brand} {vehicle.model} {vehicle.year}
                      </span>
                      <ChevronRight size={18} aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            <Link href={`/orders/new?customer=${customer.id}`} className={`${buttonClasses('ghost')} justify-self-start`}>
              <Plus size={18} aria-hidden />
              Novo carro deste cliente
            </Link>
          </li>
        ))}
      </ul>
      {registerBoth}
    </div>
  )
}
