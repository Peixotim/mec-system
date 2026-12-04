import { DomainError } from '@/shared/data/errors'

export class ApiError extends DomainError {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message)
  }
}

type Options = { method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'; body?: object }

let renewing: Promise<boolean> | null = null

// Calls that expire together share one renewal, so the refresh token is rotated once.
function renewSession() {
  renewing ??= fetch('/api/auth/refresh', { method: 'POST' })
    .then(
      (response) => response.ok,
      () => false,
    )
    .finally(() => {
      renewing = null
    })
  return renewing
}

// On the sign in routes a 401 is the answer itself.
const renewable = (path: string) => path === '/auth/me' || !path.startsWith('/auth/')

export async function api<T = void>(path: string, { method = 'GET', body }: Options = {}): Promise<T> {
  const isForm = body instanceof FormData
  const request = () =>
    fetch(`/api${path}`, {
      method,
      body: isForm ? body : body && JSON.stringify(body),
      headers: body && !isForm ? { 'content-type': 'application/json' } : undefined,
    }).catch(() => {
      throw new ApiError('Sem conexão com o servidor. Tente de novo.', 0)
    })

  let response = await request()
  if (response.status === 401 && renewable(path) && (await renewSession())) response = await request()
  if (response.status === 204) return undefined as T
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new ApiError(data?.error ?? 'O servidor não respondeu como esperado. Tente de novo.', response.status)
  }
  return data as T
}
