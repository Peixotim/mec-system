import { expect, test } from 'vitest'
import { can, roles, type Permission } from './permissions'

const matrix: Record<Permission, string[]> = {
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
}

test.each(Object.entries(matrix))('%s is granted exactly to the agreed roles', (permission, allowed) => {
  expect(roles.filter((role) => can(role, permission as Permission))).toEqual(allowed)
})
