export const customerSignInPath = '/customer/login'

export type AccessRole = 'workshop' | 'customer'

export function accessRole(pathname: string): AccessRole {
  return pathname === customerSignInPath ? 'customer' : 'workshop'
}
