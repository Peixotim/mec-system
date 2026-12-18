import type { ClientOrder, OrderDetail } from '@/shared/data/model'

export type QuoteDocument = Pick<ClientOrder, 'number' | 'vehicle' | 'mileageKm' | 'customerFirstName' | 'items' | 'totalCents' | 'quote'>

const firstName = (name: string) => name.trim().split(/\s+/)[0]

// Every field is named, so the cost cannot come along by accident.
export function documentOfOrder({ number, vehicle, mileageKm, owner, items, totals, quote }: OrderDetail): QuoteDocument {
  const { plate, brand, model, year } = vehicle
  return {
    number,
    mileageKm,
    quote: { ...quote, approvedBy: quote.approvedBy && firstName(quote.approvedBy) },
    vehicle: { plate, brand, model, year },
    customerFirstName: firstName(owner.name),
    items: items.map(({ description, kind, quantity, unitPriceCents }) => ({
      description,
      kind,
      quantity,
      unitPriceCents,
      totalCents: quantity * unitPriceCents,
    })),
    totalCents: totals.priceCents,
  }
}

const groupLabels = { part: 'Peças', labor: 'Mão de obra' }

export function itemGroups(items: ClientOrder['items']) {
  return (['part', 'labor'] as const).flatMap((kind) => {
    const found = items.filter((item) => item.kind === kind)
    if (!found.length) return []
    const totalCents = found.reduce((total, item) => total + item.totalCents, 0)
    return [{ kind, label: groupLabels[kind], items: found, totalCents }]
  })
}
