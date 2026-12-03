import { Crown, Headset, Wallet, Wrench, type LucideIcon } from 'lucide-react'
import type { Role } from '@/shared/auth/permissions'

export const roleIcons: Record<Role, LucideIcon> = { owner: Crown, mechanic: Wrench, attendant: Headset, finance: Wallet }
