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

async function answerAll(page: Page) {
  const present = page.locator('label', { hasText: /^Tem$/ })
  await expect(present).toHaveCount(10)
  for (const answer of await present.all()) await answer.click()
  await page.locator('label', { hasText: /^1\/2$/ }).click()
}

async function sign(page: Page, label: string, name: string, submit: string) {
  await page.getByLabel(label).fill(name)
  const pad = page.getByRole('img', { name: /Quadro de assinatura/ })
  await pad.scrollIntoViewIfNeeded()
  const box = (await pad.boundingBox())!
  await page.mouse.move(box.x + 20, box.y + 20)
  await page.mouse.down()
  await page.mouse.move(box.x + 150, box.y + 70, { steps: 8 })
  await page.mouse.up()
  await page.getByRole('button', { name: submit }).click()
}

async function signInStaff(page: Page, user: string, password: string) {
  await page.goto('/login')
  await page.getByLabel('Usuário').fill(user)
  await page.getByLabel('Senha', { exact: true }).fill(password)
  await page.getByRole('button', { name: 'Entrar' }).click()
  await page.waitForURL('**/dashboard')
}

test('the shop documents and finishes an order, the client reads it without seeing costs', async ({ page, context }) => {
  await signInStaff(page, 'dono', 'nippon123')

  await page.goto('/orders/new')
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
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}\/inspection$/)

  await answerAll(page)
  await expect(page.getByLabel('Quilometragem na entrada')).toHaveValue('15000')
  await page.getByLabel('Quilometragem na entrada').fill('15005')
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()
  await page.getByRole('button', { name: 'Capô' }).click()
  await page.getByRole('dialog').getByText('Amassado', { exact: true }).click()
  await page.getByRole('button', { name: 'Anotar avaria' }).click()
  await page.getByRole('dialog').locator('input[type=file]').setInputFiles(await pngPhoto(page))
  await expect(page.getByRole('dialog').getByRole('img', { name: 'Amassado' })).toBeVisible()
  await page.getByRole('button', { name: 'Fechar' }).click()
  await expect(page.getByRole('button', { name: 'Capô 1 avaria' })).toBeVisible()
  await page.getByRole('link', { name: 'Continuar' }).click()
  await expect(page.getByRole('heading', { name: 'Fotos' })).toBeVisible()
  await page.getByRole('link', { name: 'Continuar' }).click()
  await sign(page, 'Nome de quem assina', 'Assinante Balcao', 'Registrar aceite')
  await expect(page.getByRole('heading', { name: 'Aceite da entrada' })).toBeVisible()
  await page.getByRole('link', { name: /^OS / }).click()
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}$/)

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

  await page.getByRole('link', { name: /Vistoria do carro/ }).click()
  await answerAll(page)
  await page.getByRole('group', { name: /^Macaco/ }).getByText('Não tem', { exact: true }).click()
  await page.getByLabel('Quilometragem na saída').fill('15010')
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()
  await page.getByRole('link', { name: 'Continuar' }).click()
  await expect(page.getByText('Macaco: chegou com o carro e não está na saída.')).toBeVisible()
  await sign(page, 'Nome de quem recebe', 'Recebedor Teste', 'Entregar o carro')
  await expect(page.getByRole('heading', { name: 'Entrega do carro' })).toBeVisible()

  // Demo data lives in this browser, so the client is the same browser after the staff signs out.
  await page.getByRole('button', { name: 'Sair' }).click()
  await page.waitForURL('**/login')
  const client = await context.newPage()
  await client.goto(new URL(link).pathname)
  await expect(client.getByRole('heading', { name: 'Seu Fiat Pulse está pronto' })).toBeVisible()
  await expect(client.getByRole('img', { name: 'Antes: Troca de bieleta' })).toBeVisible()
  await client.getByRole('link', { name: /Ver itens/ }).click()
  await expect(client.getByText('Bieleta', { exact: true })).toBeVisible()
  expect(await client.content()).not.toMatch(/97,31|9731|unitCost/)
  await client.goto(`${new URL(link).pathname}/inspection`)
  await expect(client.getByText('Capô: amassado')).toBeVisible()
  expect(await client.content()).not.toMatch(/Assinante|Recebedor/)

  await client.goto('/dashboard')
  await expect(client).toHaveURL(/\/login$/)

  await client.goto('/customer/login')
  await client.getByLabel('Celular com DDD').fill('31912345678')
  await client.getByLabel('Código de acesso').fill('482913')
  await client.getByRole('button', { name: 'Ver meus serviços' }).click()
  await expect(client.getByRole('link', { name: /Barulho na suspensão/ })).toBeVisible()
})

test('the owner creates a mechanic access that never sees cost nor the team', async ({ page }) => {
  await signInStaff(page, 'dono', 'nippon123')
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Equipe' }).click()
  await page.getByRole('button', { name: 'Novo acesso' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nome').fill('João Silva')
  await dialog.getByLabel('Usuário').fill('joao')
  await dialog.getByLabel('Senha', { exact: true }).fill('segredo1')
  await dialog.getByRole('button', { name: 'Criar acesso' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText('@joao')).toBeVisible()
  await page.getByRole('button', { name: 'Sair' }).click()
  await page.waitForURL('**/login')

  await signInStaff(page, 'joao', 'segredo1')
  await expect(page.getByRole('link', { name: 'Equipe' })).toHaveCount(0)
  await expect(page.getByText('Faturamento')).toHaveCount(0)
  await page.goto('/team')
  await expect(page).toHaveURL(/\/dashboard$/)
  await page.goto('/orders')
  await page.getByRole('link', { name: /ABC1D23/ }).click()
  await page.getByRole('link', { name: 'Orçamento' }).click()
  await expect(page.getByText('Total do cliente')).toBeVisible()
  await expect(page.getByText(/Custo|Sua margem/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Adicionar item' })).toHaveCount(0)
})
