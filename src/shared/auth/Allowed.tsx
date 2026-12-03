'use client'

import { redirect } from 'next/navigation'
import type { ReactNode } from 'react'
import type { Permission } from './permissions'
import { useCan, useStaff } from './staffSession'

export function Allowed({ permission, children }: { permission: Permission; children: ReactNode }) {
  const staff = useStaff()
  const allowed = useCan(permission)
  if (!staff) return null
  if (!allowed) redirect('/dashboard')
  return children
}
