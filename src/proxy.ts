import { NextResponse, type NextRequest } from 'next/server'

const localApi = 'http://localhost:3333'

// The browser only talks to the site, so the session cookies belong to it and there is no CORS.
export function proxy(request: NextRequest) {
  const api = process.env.API_URL || (process.env.NODE_ENV === 'production' ? '' : localApi)
  if (!api) return NextResponse.json({ error: 'A API ainda não foi configurada.' }, { status: 503 })

  const headers = new Headers(request.headers)
  // Only the site may name the visitor, so whatever arrived with these names is dropped.
  headers.delete('x-proxy-secret')
  headers.delete('x-visitor-ip')
  const secret = process.env.PROXY_SECRET
  // Set by the host in front of the site (Vercel overwrites what the visitor sends).
  const visitor = request.headers.get('x-real-ip') ?? request.headers.get('x-forwarded-for')?.split(',')[0].trim()
  if (secret && visitor) {
    headers.set('x-proxy-secret', secret)
    headers.set('x-visitor-ip', visitor)
  }

  return NextResponse.rewrite(new URL(`${request.nextUrl.pathname}${request.nextUrl.search}`, api), { request: { headers } })
}

export const config = { matcher: '/api/:path*' }
