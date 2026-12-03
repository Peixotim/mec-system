export const shopTimeZone = 'America/Sao_Paulo'

const day = new Intl.DateTimeFormat('pt-BR', { timeZone: shopTimeZone, day: '2-digit', month: '2-digit', year: 'numeric' })

export function formatDate(iso: string): string {
  return day.format(new Date(iso))
}

const dayKey = new Intl.DateTimeFormat('en-CA', { timeZone: shopTimeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
const relative = new Intl.RelativeTimeFormat('pt-BR', { numeric: 'auto' })

export function relativeDay(iso: string, now: Date): string {
  const days = Math.round((Date.parse(dayKey.format(now)) - Date.parse(dayKey.format(new Date(iso)))) / 86_400_000)
  return relative.format(-days, 'day')
}
