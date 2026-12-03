import { ChevronRight } from 'lucide-react'
import Link from 'next/link'
import type { Customer } from '@/shared/data/model'
import { formatPhone } from '@/shared/lib/phone'
import { Avatar } from '@/shared/ui/Avatar'
import { PlateTag } from '@/shared/ui/PlateTag'

export function CustomerList({ customers }: { customers: (Customer & { plates: string[] })[] }) {
  return (
    <div className="@container">
      <ul className="grid gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
        {customers.map((customer, index) => (
          <li key={customer.id} style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }} className="animate-rise">
            <Link href={`/customers/${customer.id}`} className="press lift group flex h-full items-center gap-4 rounded-xl bg-surface p-4 shadow-card">
              <Avatar name={customer.name} />
              <span className="grid min-w-0 flex-1 gap-2">
                <span className="grid gap-0.5">
                  <span className="truncate font-bold">{customer.name}</span>
                  <span className="text-sm text-muted tabular-nums">{formatPhone(customer.phone)}</span>
                </span>
                {customer.plates.length > 0 && (
                  <span className="flex flex-wrap gap-1.5">
                    {customer.plates.map((plate) => (
                      <PlateTag key={plate} plate={plate} />
                    ))}
                  </span>
                )}
              </span>
              <ChevronRight size={18} aria-hidden className="shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
