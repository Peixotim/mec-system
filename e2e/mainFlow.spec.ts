import { expect, test, type Page } from '@playwright/test'

async function pngPhoto(page: Page) {
  const base64 = await page.evaluate(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 2000
    canvas.height = 1500
    canvas.getContext('2d')!.fillRect(0, 0, 1000, 1500)
    return canvas.toDataURL('image/png').split(',')[1]
  })
  return { name: 'before.png', mimeType: 'image/png', buffer: Buffer.from(base64, 'base64') }
}

test('mechanic documents and finishes an order, the client reads it without seeing costs', async ({ page, context }) => {
  await page.goto('/entrar')
  await page.getByLabel('Usuário').fill('mecanico')
  await page.getByLabel('Senha', { exact: true }).fill('e2epassword')
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL('**/painel')

  await page.goto('/ordens/nova')
  await page.getByLabel('Placa do veículo').fill('tst1e23')
  await page.getByRole('button', { name: 'Continuar' }).click()
  await page.getByLabel('Nome do cliente').fill('Cliente Teste')
  await page.getByLabel('Celular com DDD').fill('(31) 91234-5678')
  await page.getByLabel('Código de acesso').fill('482913')
  await page.getByLabel('Marca').fill('Fiat')
  await page.getByLabel('Modelo').fill('Pulse')
  await page.getByLabel('Ano').fill('2024')
  await page.getByLabel('O que o cliente relatou').fill('Barulho na suspensão')
  await page.getByLabel('Quilometragem').fill('15000')
  await page.getByRole('button', { name: 'Abrir ordem de serviço' }).click()
  await page.waitForURL(/\/ordens\/[0-9a-f-]{36}$/)

  await page.getByRole('button', { name: 'Registrar serviço' }).click()
  await page.getByLabel('Serviço feito').fill('Troca de bieleta')
  await page.getByRole('dialog').getByRole('button', { name: 'Registrar serviço' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { name: 'Troca de bieleta' })).toBeVisible()
  await page.locator('input[type=file]').first().setInputFiles(await pngPhoto(page))
  await expect(page.getByRole('img', { name: 'Antes: Troca de bieleta' })).toBeVisible()

  await page.getByRole('link', { name: 'Orçamento' }).click()
  await page.getByRole('button', { name: 'Adicionar item' }).click()
  await page.getByLabel('Descrição').fill('Bieleta')
  await page.getByLabel('Preço unitário (R$)').fill('180,00')
  await page.getByLabel('Seu custo unitário (R$)').fill('97,31')
  await page.getByRole('dialog').getByRole('button', { name: 'Adicionar item' }).click()
  await expect(page.getByText('Custo R$ 97,31')).toBeVisible()

  await page.getByRole('button', { name: 'Enviar para aprovação' }).click()
  await expect(page.getByRole('button', { name: 'Aprovado, iniciar serviço' })).toBeVisible()
  await page.getByRole('button', { name: /Situação/ }).click()
  await page.getByRole('option', { name: 'Em execução' }).click()
  await page.getByRole('button', { name: 'Finalizar ordem' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Finalizar' }).click()
  const link = await page.getByLabel('Link do cliente').inputValue()

  // Demo data lives in this browser, so the client is the same browser without the mechanic session.
  await context.clearCookies()
  const client = await context.newPage()
  await client.goto(new URL(link).pathname)
  await expect(client.getByRole('heading', { name: 'Seu Fiat Pulse está pronto' })).toBeVisible()
  await expect(client.getByRole('img', { name: 'Antes: Troca de bieleta' })).toBeVisible()
  await client.getByRole('link', { name: /Ver itens/ }).click()
  await expect(client.getByText('Bieleta', { exact: true })).toBeVisible()
  expect(await client.content()).not.toMatch(/97,31|9731|unitCost/)

  await client.goto('/painel')
  await expect(client).toHaveURL(/\/entrar$/)

  await client.goto('/cliente/entrar')
  await client.getByLabel('Celular com DDD').fill('31912345678')
  await client.getByLabel('Código de acesso').fill('482913')
  await client.getByRole('button', { name: 'Ver meus serviços' }).click()
  await expect(client.getByRole('link', { name: /Barulho na suspensão/ })).toBeVisible()
})
