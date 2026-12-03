export const shopTimeZone = 'America/Sao_Paulo'

const day = new Intl.DateTimeFormat('pt-BR', { timeZone: shopTimeZone, day: '2-digit', month: '2-digit', year: 'numeric' })

export function formatDate(iso: string): string {
  return day.format(new Date(iso))
}
