import { openingHours } from '@/shared/config'
import { shopTimeZone } from '@/shared/lib/date'

export const weekdays = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado']

const weekdayKeys = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const clock = new Intl.DateTimeFormat('en-US', { timeZone: shopTimeZone, weekday: 'short', hour: 'numeric', hourCycle: 'h23' })

const opensOn = (weekday: number) => openingHours.days.includes(weekday)

export const hoursOn = (weekday: number) => (opensOn(weekday) ? `${openingHours.opens}h às ${openingHours.closes}h` : 'Fechado')

export function openState(now: Date) {
  const parts = Object.fromEntries(clock.formatToParts(now).map((part) => [part.type, part.value]))
  const weekday = weekdayKeys.indexOf(parts.weekday)
  const hour = Number(parts.hour)
  const open = opensOn(weekday) && hour >= openingHours.opens && hour < openingHours.closes
  if (open) return { open, weekday, label: `Aberto agora · fecha às ${openingHours.closes}h` }
  const wait = opensOn(weekday) && hour < openingHours.opens ? 0 : [1, 2, 3, 4, 5, 6, 7].find((days) => opensOn((weekday + days) % 7))!
  const day = wait === 0 ? 'hoje' : wait === 1 ? 'amanhã' : weekdays[(weekday + wait) % 7].toLowerCase()
  return { open, weekday, label: `Fechado agora · abre ${day} às ${openingHours.opens}h` }
}
