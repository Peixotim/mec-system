import { CarFront, MapPin, Wrench } from 'lucide-react'
import { SegmentedLinks } from './SegmentedLinks'

export type AccessTab = 'workshop' | 'customer' | 'about'

const tabs = [
  { tab: 'workshop', href: '/login', label: 'Oficina', icon: Wrench },
  { tab: 'customer', href: '/customer/login', label: 'Cliente', icon: CarFront },
  { tab: 'about', href: '/', label: 'Sobre', icon: MapPin },
] as const

export function AccessTabs({ active }: { active: AccessTab }) {
  return <SegmentedLinks label="Tipo de acesso" options={tabs.map(({ tab, ...option }) => ({ ...option, active: tab === active }))} />
}
