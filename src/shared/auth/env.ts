export function requiredEnv(name: 'MECHANIC_USER' | 'MECHANIC_PASSWORD' | 'SESSION_SECRET'): string {
  const value = process.env[name]
  if (!value) throw new Error(`Defina ${name} no arquivo .env.local`)
  return value
}
