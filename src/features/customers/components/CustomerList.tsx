import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Customer } from '@/shared/data/model'
import { formatPhone } from '@/shared/lib/phone'
import { panelClasses } from '@/shared/ui/panelClasses'

export function CustomerList({ customers }: { customers: (Customer & { plates: string[] })[] }) {
  return (
    <ul className={`${panelClasses} divide-y divide-line overflow-hidden`}>
      {customers.map((customer) => (
        <li key={customer.id}>
          <Link href={`/clientes/${customer.id}`} className="grid grid-cols-[1fr_auto] items-center gap-3 px-4 py-3 hover:bg-subtle lg:grid-cols-[1fr_12rem_16rem_auto]">
            <span className="truncate font-semibold">{customer.name}</span>
            <span className="order-last text-sm text-muted tabular-nums lg:order-none">{formatPhone(customer.phone)}</span>
            <span className="hidden truncate text-sm tabular-nums lg:block">{customer.plates.join(', ')}</span>
            <ChevronRight size={18} aria-hidden className="row-span-2 text-muted lg:row-span-1" />
          </Link>
        </li>
      ))}
    </ul>
  )
}
