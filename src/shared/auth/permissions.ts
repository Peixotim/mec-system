export const roles = ['owner', 'mechanic', 'attendant', 'finance'] as const

export type Role = (typeof roles)[number]

export const roleInfo: Record<Role, { label: string; description: string }> = {
  owner: { label: 'Dono', description: 'Tudo, inclusive a equipe' },
  mechanic: { label: 'Mecânico', description: 'Serviços, fotos e andamento' },
  attendant: { label: 'Atendente', description: 'Clientes, ordens e preços' },
  finance: { label: 'Financeiro', description: 'Orçamento, custo e faturamento' },
}

const grants = {
  'service.write': ['owner', 'mechanic'],
  'status.change': ['owner', 'mechanic', 'attendant'],
  'order.open': ['owner', 'mechanic', 'attendant'],
  'inspection.write': ['owner', 'mechanic', 'attendant'],
  'customers.write': ['owner', 'attendant'],
  'quote.write': ['owner', 'attendant', 'finance'],
  'cost.view': ['owner', 'finance'],
  'revenue.view': ['owner', 'finance'],
  'team.manage': ['owner'],
  'order.delete': ['owner'],
} satisfies Record<string, Role[]>

export type Permission = keyof typeof grants

export const can = (role: Role, permission: Permission) => (grants[permission] as Role[]).includes(role)
