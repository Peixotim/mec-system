const simplify = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[^a-z0-9]/gi, '').toLowerCase()

export function matchesSearch(search: string, fields: string[]): boolean {
  const term = simplify(search)
  return fields.some((field) => simplify(field).includes(term))
}
