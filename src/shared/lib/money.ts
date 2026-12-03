const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })

export function parseMoney(input: string): number | null {
  const raw = input.replace(/R\$|\s/g, '')
  const dotIsDecimal = /^\d+\.\d{1,2}$/.test(raw)
  const normalized = dotIsDecimal ? raw : raw.replace(/\./g, '').replace(',', '.')
  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) return null
  return Math.round(Number(normalized) * 100)
}

export function formatMoney(cents: number): string {
  return currency.format(cents / 100)
}
