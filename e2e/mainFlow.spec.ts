import { expect, test, type Page } from '@playwright/test'

// The owner the API was started with, in a local database that exists only for tests.
const owner = { user: process.env.E2E_OWNER_USERNAME ?? 'dono', password: process.env.E2E_OWNER_PASSWORD ?? 'senha-local-e2e' }
// Different on every run, so the same database serves many.
const run = String(Date.now()).slice(-6)
const plate = `TST${run[0]}E${run.slice(1, 3)}`
const phone = `319${run}12`
const mechanic = `joao${run}`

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

test('the shop documents and finishes an order, the client reads it without seeing costs', async ({ page, browser }) => {
  await signInStaff(page, owner.user, owner.password)

  await page.goto('/orders/new')
  await page.getByLabel('Placa, nome ou celular').fill(plate.toLowerCase())
  await page.getByRole('button', { name: 'Buscar' }).click()
  await page.getByRole('link', { name: 'Cadastrar cliente e carro novos' }).click()
  await page.getByLabel('Nome do cliente').fill('Cliente Teste')
  await page.getByLabel('Celular com DDD').fill(phone)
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

  // The order offers it next to its progress too.
  const share = page.getByRole('region', { name: /Enviar ao cliente/ })
  await share.getByRole('button', { name: 'Enviar para aprovação' }).click()
  await expect(page.getByRole('button', { name: 'Aprovado, iniciar serviço' })).toBeVisible()
  const quoteLink = await share.getByLabel('Link do orçamento').inputValue()

  const reader = await browser.newPage()
  await reader.goto(new URL(quoteLink).pathname)
  await expect(reader.getByText('Olá, Cliente.')).toBeVisible()
  const quoteFile = reader.waitForEvent('download')
  await reader.getByRole('button', { name: 'Baixar PDF' }).click()
  expect((await quoteFile).suggestedFilename()).toMatch(/^fiat_pulse_cliente_orcamento_os_\d{4,}\.pdf$/)
  await reader.getByLabel('Seu nome').fill('Cliente Teste')
  await reader.getByRole('button', { name: 'Aprovar orçamento' }).click()
  // The public page keeps to the first name.
  await expect(reader.getByText(/Aprovado por Cliente em/)).toBeVisible()
  expect(await reader.content()).not.toMatch(/97,31|9731|unitCost/)
  await reader.close()
  await page.reload()
  await expect(share.getByText(/Aprovado por Cliente Teste em/)).toBeVisible()
  await page.getByRole('button', { name: /Situação/ }).click()
  await page.getByRole('option', { name: 'Em execução' }).click()
  await page.getByRole('button', { name: 'Finalizar ordem' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Finalizar' }).click()
  const link = await page.getByLabel('Link do cliente').inputValue()

  await page.getByRole('button', { name: 'Imprimir' }).click()
  const printing = page.getByRole('dialog')
  const sticker = page.waitForEvent('download')
  await printing.getByRole('button', { name: 'Baixar PDF' }).click()
  expect((await sticker).suggestedFilename()).toMatch(/^fiat_pulse_cliente_os_\d{4,}_qr\.pdf$/)
  await printing.getByText('QR code e dados', { exact: true }).click()
  const orderSheet = page.waitForEvent('download')
  await printing.getByRole('button', { name: 'Baixar PDF' }).click()
  expect((await orderSheet).suggestedFilename()).toMatch(/^fiat_pulse_cliente_os_\d{4,}\.pdf$/)
  await page.getByRole('button', { name: 'Fechar' }).click()

  await page.getByRole('link', { name: /Vistoria do carro/ }).click()
  await answerAll(page)
  await page.getByRole('group', { name: /^Macaco/ }).getByText('Não tem', { exact: true }).click()
  await page.getByLabel('Quilometragem na saída').fill('15010')
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()
  await page.getByRole('link', { name: 'Continuar' }).click()
  await expect(page.getByText('Macaco: chegou com o carro e não está na saída.')).toBeVisible()
  await sign(page, 'Nome de quem recebe', 'Recebedor Teste', 'Entregar o carro')
  await expect(page.getByRole('heading', { name: 'Entrega do carro' })).toBeVisible()

  // The client is on another device, with nothing of the shop in it.
  const client = await browser.newPage()
  await client.goto(new URL(link).pathname)
  await expect(client.getByRole('heading', { name: 'Seu Fiat Pulse está pronto' })).toBeVisible()
  const photo = client.getByRole('img', { name: 'Antes: Troca de bieleta' })
  await expect(photo).toBeVisible()
  await expect(photo).toHaveJSProperty('complete', true)
  await expect(photo).not.toHaveJSProperty('naturalWidth', 0)
  await client.getByRole('link', { name: /Ver itens/ }).click()
  await expect(client.getByText('Bieleta', { exact: true })).toBeVisible()
  expect(await client.content()).not.toMatch(/97,31|9731|unitCost/)
  await client.goto(`${new URL(link).pathname}/inspection`)
  await expect(client.getByText('Capô: amassado')).toBeVisible()
  expect(await client.content()).not.toMatch(/Assinante|Recebedor/)

  await client.goto('/dashboard')
  await expect(client).toHaveURL(/\/login$/)

  await client.goto('/customer/login')
  await client.getByLabel('Celular com DDD').fill(phone)
  await client.getByLabel('Código de acesso').fill('482913')
  await client.getByRole('button', { name: 'Ver meus serviços' }).click()
  await expect(client.getByRole('link', { name: /Barulho na suspensão/ })).toBeVisible()
  await client.close()
})

test('the client accepts the arrival from their own phone and the list shows it', async ({ page, browser }) => {
  await signInStaff(page, owner.user, owner.password)
  await page.goto(`/orders/new?plate=${plate}`)
  await page.getByLabel('O que o cliente relatou').fill('Revisão dos freios')
  await page.getByLabel('Quilometragem').fill('15200')
  await page.getByRole('button', { name: 'Abrir ordem de serviço' }).click()
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}\/inspection$/)
  await answerAll(page)
  await page.getByRole('button', { name: 'Salvar e continuar' }).click()
  for (const heading of ['Fotos', 'Aceite do cliente']) {
    await page.getByRole('link', { name: 'Continuar' }).click()
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  }
  const link = await page.getByRole('link', { name: 'link de acompanhamento' }).getAttribute('href')

  const client = await browser.newPage()
  await client.goto(link!)
  await client.getByLabel('Seu nome').fill('Cliente Teste')
  await client.getByRole('button', { name: /Confirmo/ }).click()
  await expect(client.getByRole('status')).toContainText('Vistoria aceita em')
  await client.close()

  await page.goto(`/inspections?search=${plate}`)
  await expect(page.getByRole('link', { name: /Entrada aceita pelo cliente.*0 avarias · 0 fotos/ })).toBeVisible()
  await expect(page.getByRole('link', { name: /Carro entregue e conferido.*1 avaria · 1 foto/ })).toBeVisible()
})

test('the owner creates a mechanic access that never sees cost nor the team', async ({ page }) => {
  await signInStaff(page, owner.user, owner.password)
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Equipe' }).click()
  await page.getByRole('button', { name: 'Novo acesso' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nome').fill('João Silva')
  await dialog.getByLabel('Usuário').fill(mechanic)
  await dialog.getByLabel('Senha', { exact: true }).fill('segredo1')
  await dialog.getByRole('button', { name: 'Criar acesso' }).click()
  await expect(dialog).toBeHidden()
  await expect(page.getByText(`@${mechanic}`)).toBeVisible()
  await page.getByRole('button', { name: 'Sair' }).click()
  await page.waitForURL('**/login')

  await signInStaff(page, mechanic, 'segredo1')
  await expect(page.getByRole('link', { name: 'Equipe' })).toHaveCount(0)
  await expect(page.getByText('Faturamento')).toHaveCount(0)
  await page.goto('/team')
  await expect(page).toHaveURL(/\/dashboard$/)
  await page.goto('/orders')
  await page.getByRole('link', { name: new RegExp(plate) }).last().click()
  await page.getByRole('link', { name: 'Orçamento' }).click()
  await expect(page.getByText('Total do cliente')).toBeVisible()
  await expect(page.getByText(/Custo|Sua margem/)).toHaveCount(0)
  await expect(page.getByRole('button', { name: 'Adicionar item' })).toHaveCount(0)
})

test('the shop corrects a customer and adds another car', async ({ page }) => {
  await signInStaff(page, owner.user, owner.password)
  await page.goto(`/customers?search=${phone}`)
  await page.getByRole('link', { name: /Cliente Teste/ }).click()
  await expect(page.getByText('482913', { exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Editar dados do cliente' }).click()
  await page.getByRole('dialog').getByLabel('Nome do cliente').fill('Cliente Corrigido')
  await page.getByRole('dialog').getByRole('button', { name: 'Salvar alterações' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await expect(page.getByRole('heading', { level: 1, name: /Cliente Corrigido/ })).toBeVisible()

  await page.getByRole('link', { name: 'Adicionar veículo' }).click()
  await page.getByLabel('Placa').fill(plate)
  await page.getByLabel('Marca').fill('Honda')
  await page.getByLabel('Modelo').fill('Fit')
  await page.getByLabel('Ano').fill('2020')
  await page.getByRole('button', { name: 'Cadastrar veículo' }).click()
  await expect(page.getByRole('alert').filter({ hasText: `A placa ${plate} já está cadastrada.` })).toBeVisible()
  await page.getByLabel('Placa').fill(plate.replace('TST', 'OUT'))
  await page.getByRole('button', { name: 'Cadastrar veículo' }).click()
  await page.waitForURL(/\/vehicles\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('heading', { level: 1, name: /Honda Fit 2020/ })).toBeVisible()
})

test('the owner removes an order, finds it in the trash and restores it, and nobody else can', async ({ page }) => {
  await signInStaff(page, owner.user, owner.password)
  await page.goto(`/orders/new?plate=${plate}`)
  await page.getByLabel('O que o cliente relatou').fill('Ordem para a lixeira')
  await page.getByLabel('Quilometragem').fill('15300')
  await page.getByRole('button', { name: 'Abrir ordem de serviço' }).click()
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}\/inspection$/)
  const orderPath = new URL(page.url()).pathname.replace(/\/inspection$/, '')
  const inList = page.locator(`a[href="${orderPath}"]`)

  await page.goto(orderPath)
  await page.getByRole('button', { name: 'Remover ordem' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Remover', exact: true }).click()
  await page.waitForURL('**/orders')
  await expect(page.getByRole('heading', { level: 1, name: /Ordens de serviço/ })).toBeVisible()
  await expect(inList).toHaveCount(0)

  await page.getByRole('link', { name: 'Lixeira' }).click()
  await page.waitForURL('**/orders/trash')
  const row = page.getByRole('listitem').filter({ hasText: plate })
  await expect(row).toBeVisible()
  await row.getByRole('button', { name: 'Restaurar' }).click()
  await expect(page.getByText('Nenhuma ordem na lixeira')).toBeVisible()
  await page.goto('/orders')
  await expect(inList).toHaveCount(1)

  await page.getByRole('button', { name: 'Sair' }).click()
  await page.waitForURL('**/login')
  await signInStaff(page, mechanic, 'segredo1')
  await page.goto(orderPath)
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Remover ordem' })).toHaveCount(0)
  await page.goto('/orders')
  await expect(page.getByRole('link', { name: 'Lixeira' })).toHaveCount(0)
  await page.goto('/orders/trash')
  await expect(page).toHaveURL(/\/dashboard$/)
  await page.getByRole('button', { name: 'Sair' }).click()
  await page.waitForURL('**/login')

  await signInStaff(page, owner.user, owner.password)
  await page.goto(orderPath)
  await page.getByRole('button', { name: 'Remover ordem' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Remover', exact: true }).click()
  await page.waitForURL('**/orders')
  await page.goto('/orders/trash')
  await page.getByRole('listitem').filter({ hasText: plate }).getByRole('button', { name: 'Apagar de vez' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Apagar', exact: true }).click()
  await expect(page.getByText('Nenhuma ordem na lixeira')).toBeVisible()
  await page.goto('/orders')
  await expect(inList).toHaveCount(0)
})

test('the shop opens orders from registered customers and cars without typing them again', async ({ page }) => {
  const carlessPhone = `319${run}34`
  const secondPlate = `TST${run[0]}G${run.slice(1, 3)}`
  // Long on purpose, and its own on every run: the list without a search shows every car ever made here.
  const model = `Corolla Altis Premium Hybrid ${run}`
  const carName = new RegExp(`Toyota ${model} 2022`)
  await signInStaff(page, owner.user, owner.password)
  await page.goto('/customers')
  await page.getByRole('button', { name: 'Novo cliente' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.getByLabel('Nome do cliente').fill('Cliente Sem Carro')
  await dialog.getByLabel('Celular com DDD').fill(carlessPhone)
  await dialog.getByRole('button', { name: 'Cadastrar cliente' }).click()
  await page.waitForURL(/\/customers\/[0-9a-f-]{36}$/)

  await page.goto('/orders/new')
  await page.getByLabel('Placa, nome ou celular').fill(carlessPhone)
  await page.getByRole('button', { name: 'Buscar' }).click()
  await expect(page.getByRole('link', { name: 'Novo carro deste cliente' })).toHaveCount(1)
  await page.getByRole('link', { name: 'Novo carro deste cliente' }).click()
  await expect(page.getByText('Cliente Sem Carro')).toBeVisible()
  await expect(page.getByLabel('Nome do cliente')).toHaveCount(0)
  await page.getByLabel('Placa').fill(secondPlate)
  await page.getByLabel('Marca').fill('Toyota')
  await page.getByLabel('Modelo').fill(model)
  await page.getByLabel('Ano').fill('2022')
  await page.getByLabel('O que o cliente relatou').fill('Primeira visita')
  await page.getByLabel('Quilometragem').fill('30000')
  await page.getByRole('button', { name: 'Abrir ordem de serviço' }).click()
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}\/inspection$/)

  await page.goto(`/customers?search=${carlessPhone}`)
  await expect(page.getByRole('link', { name: /Cliente Sem Carro/ })).toHaveCount(1)
  await expect(page.getByRole('link', { name: new RegExp(`Cliente Sem Carro.*${secondPlate}`) })).toBeVisible()

  await page.goto('/orders/new')
  await expect(page.getByRole('link', { name: carName })).toBeVisible()
  // A long car name is cut short. The phone widens its layout to fit, so the measure is against the screen.
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize()!.width)
  // Typing is enough: the results follow without the send button, and the field keeps the focus and the text.
  const search = page.getByLabel('Placa, nome ou celular')
  await search.pressSequentially('Sem Carro', { delay: 80 })
  await expect(page).toHaveURL(/search=Sem\+Carro$/)
  await expect(page.getByRole('link', { name: 'Novo carro deste cliente' }).first()).toBeVisible()
  await expect(search).toBeFocused()
  await expect(search).toHaveValue('Sem Carro')

  await page.getByLabel('Placa, nome ou celular').fill(secondPlate.toLowerCase())
  await page.getByRole('button', { name: 'Buscar' }).click()
  const car = page.getByRole('link', { name: carName })
  await expect(car).toBeVisible()
  await car.click()
  await expect(page.getByText('Veículo já cadastrado. Falta o atendimento.')).toBeVisible()
  await expect(page.getByLabel('Marca')).toHaveCount(0)
  await page.getByLabel('O que o cliente relatou').fill('Segunda visita')
  await page.getByLabel('Quilometragem').fill('31000')
  await page.getByRole('button', { name: 'Abrir ordem de serviço' }).click()
  await page.waitForURL(/\/orders\/[0-9a-f-]{36}\/inspection$/)

  await page.goto('/orders/new?search=ninguem-com-este-nome')
  await expect(page.getByText('Nenhum cliente encontrado')).toBeVisible()
  await page.getByRole('link', { name: 'Cadastrar cliente e carro novos' }).click()
  await expect(page.getByLabel('Nome do cliente')).toBeVisible()
  await expect(page.getByLabel('Placa')).toHaveValue('')

  await page.goto('/orders/new?customer=nao-existe')
  await expect(page.getByLabel('O que o cliente relatou')).toHaveCount(0)
})
