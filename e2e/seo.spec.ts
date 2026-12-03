import { expect, test } from '@playwright/test'

test('the home page describes the shop to people, search engines and shared links', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Cada serviço, registrado.')
  await expect(page.getByText('Rua P, 69').first()).toBeVisible()
  await expect(page).toHaveTitle('Nippon Drive | Oficina mecânica em Coronel Fabriciano')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'index, follow')
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', /^https?:\/\/[^/]+\/?$/)
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /Nippon Drive/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /opengraph-image/)
  const shop = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!)
  expect(shop).toMatchObject({ '@type': 'AutoRepair', address: { addressLocality: 'Coronel Fabriciano', addressRegion: 'MG' } })
})

test('a shared service link has its own text and stays out of search results', async ({ request }) => {
  const html = await (await request.get('/track/abc')).text()
  expect(html).toContain('<meta property="og:title" content="Seu serviço | Nippon Drive"')
  expect(html).toMatch(/property="og:description" content="Veja o que foi feito no seu carro/)
  expect(html).toMatch(/property="og:image" content="[^"]*opengraph-image/)
  expect(html).toContain('<meta name="robots" content="noindex, nofollow"')
})

test('crawlers get robots, sitemap, manifest and icons', async ({ request }) => {
  const robots = await (await request.get('/robots.txt')).text()
  expect(robots).toContain('Disallow: /dashboard')
  expect(robots).not.toContain('Disallow: /track')
  expect(robots).toMatch(/Sitemap: https?:\/\/.+\/sitemap\.xml/)
  expect(await (await request.get('/sitemap.xml')).text()).toContain('<loc>')
  expect(await (await request.get('/manifest.webmanifest')).json()).toMatchObject({ short_name: 'Nippon Drive' })
  for (const icon of ['/favicon.ico', '/icon-192.png', '/icon-512.png']) expect((await request.get(icon)).ok()).toBe(true)
})

test('old Portuguese addresses still arrive', async ({ request }) => {
  const moved = { '/entrar': '/login', '/cliente/entrar': '/customer/login', '/painel': '/dashboard', '/os/abc': '/track/abc', '/os/abc/orcamento': '/track/abc/quote' }
  for (const [from, to] of Object.entries(moved)) {
    const response = await request.get(from, { maxRedirects: 0 })
    expect([response.status(), response.headers().location]).toEqual([308, to])
  }
})
