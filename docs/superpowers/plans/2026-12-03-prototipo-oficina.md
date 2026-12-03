# Protótipo da oficina: plano de implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Protótipo navegável em Next.js em que o mecânico cadastra, abre e finaliza ordens de serviço com fotos, e o cliente vê o resultado por QR code ou por placa e celular.

**Architecture:** Um app Next.js por funcionalidades. Server Components leem, Server Actions gravam, tudo através de repositórios em `src/shared/data` sobre um arquivo JSON e fotos em disco. O cliente só recebe objetos montados no servidor, sem custo.

**Tech Stack:** Next.js 16.4.6, React 19.3.0, TypeScript strict, Tailwind CSS 4.3.3, zod, lucide-react, qrcode, Vitest, Playwright, pnpm 11.

**Spec:** `docs/superpowers/specs/2026-12-03-prototipo-oficina-design.md`. Tokens de cor, telas e regras vêm de lá.

## Global Constraints

- Raiz do trabalho: `C:\Users\pedro\sistema-mecanico\mec-system-front`.
- Antes de escrever código Next, ler o guia correspondente em `node_modules/next/dist/docs/`. Antes de cada tela ou comportamento de CSS/JS no cliente, consultar a skill `modern-web-guidance`.
- Interface em pt-BR; código, nomes de arquivo e commits em inglês; URLs em português.
- Nomes em camelCase ou PascalCase, sem `_` ou `-`, exceto onde a plataforma exige.
- `src/features` e `src/shared`: aspas simples, sem ponto e vírgula. `src/app`: aspas duplas com ponto e vírgula.
- Comentários só quando o porquê não é óbvio. Sem `any`, `@ts-ignore`, `eslint-disable`, `.skip`, `.only`.
- `app` importa `features` (só pelo `index.ts`) e `shared`; feature não importa feature; `shared` não importa `features`.
- Valores em centavos inteiros. Datas e moeda com `Intl` em `pt-BR`.
- Controles 36/44/52px, raios 8/12/20px, campos com 16px ou mais, alvos de toque de 44px ou mais, WCAG 2.2 AA, `prefers-reduced-motion` respeitado.
- Sem emoji e sem gradiente decorativo na interface. Sem roxo.
- Toda página e toda action protegida chama `requireMechanic()` ou `requireCustomer()`; layout sozinho não protege.
- A demonstração roda em HTTP na rede local: cookie sem `secure` fora de HTTPS e nada no navegador que exija contexto seguro (por exemplo `crypto.randomUUID` no cliente).
- Commits: Conventional Commits em inglês, **um arquivo por commit** (`git add <arquivo> && git commit -m "..."`; exceção só para `package.json` com `pnpm-lock.yaml`), sem qualquer menção a IA e sem trailers. Nunca `--no-verify`. Sem push sem pedido.
- Antes dos commits de cada tarefa: `pnpm lint && pnpm typecheck && pnpm test` verdes.

## Review Focus

1. Duas gravações ao mesmo tempo (toque duplo, dois aparelhos): nenhuma se perde (Task 3).
2. Placa digitada como `abc-1d23` ou com espaços: é a mesma `ABC1D23` (Task 2).
3. Celular digitado como `+55 (31) 98888-7777`: é o mesmo `31988887777`, inclusive no login do cliente (Tasks 2 e 4).
4. Valor digitado como `1.234,56`, `320` ou `45.5`: vira os centavos certos; lixo vira erro, nunca zero (Task 2).
5. Gravação em OS concluída por aba velha: recusada com mensagem, dados intactos (Task 3).

---

### Task 1: Fundação

**Files:**
- Create: `package.json`, `pnpm-workspace.yaml`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `eslint.config.mjs`, `vitest.config.mts`, `commitlint.config.mjs`, `.husky/commit-msg`, `.gitignore`, `.env.example`
- Create: `AGENTS.md`, `CLAUDE.md`, `README.md`
- Create: `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `src/styles/tokens.css`
- Create: `src/shared/theme/theme.ts`, `src/shared/theme/ThemeToggle.tsx`, `src/shared/config.ts`
- Test: `src/shared/theme/theme.test.ts`

**Interfaces:**
- Produces: `shopName = 'Oficina'` em `shared/config.ts`; `type Theme = 'light' | 'dark'`, `themeStorageKey = 'workshopTheme'`, `resolveTheme(stored: string | null, prefersDark: boolean): Theme`, `<ThemeToggle />`; classes Tailwind `bg-page`, `bg-surface`, `bg-subtle`, `text-fg`, `text-muted`, `border-line`, `border-control`, `bg-action`, `text-onaction`, `text-link`, `bg-soft`, `text-onsoft`, `bg-warnbg`, `text-warn`, `bg-okbg`, `text-ok`, `text-danger`, `font-display`, `font-sans`.
- Scripts: `dev`, `build`, `start`, `demo` (`next build && next start -H 0.0.0.0`), `lint`, `typecheck` (`next typegen && tsc --noEmit`), `test` (`vitest run`), `e2e`, `prepare` (`husky`).

- [ ] **Step 1:** Criar os arquivos de projeto. Versões iguais às de `C:\Users\pedro\tabaquinho-project\tabakinho-front\package.json`; copiar dele a configuração de boundaries, ajustando para as pastas deste app. `.gitignore` inclui `data/`, `.env*.local`, `.next/`, `.superpowers/`. `.env.example`: `MECHANIC_USER`, `MECHANIC_PASSWORD`, `SESSION_SECRET`, `DATA_DIR`. `pnpm install`.
- [ ] **Step 2:** `AGENTS.md` com as regras de Global Constraints em português; `CLAUDE.md` contém só `@AGENTS.md`; `README.md` com o system design (intenção, stack, tokens, arquitetura, regras, como rodar), a partir do spec.
- [ ] **Step 3: Teste que falha**

```ts
test('stored choice wins, otherwise follows the system', () => {
  expect(resolveTheme('light', true)).toBe('light')
  expect(resolveTheme(null, true)).toBe('dark')
  expect(resolveTheme('blue', false)).toBe('light')
})
```

- [ ] **Step 4:** `pnpm test` falha; implementar tema (script inline no `<head>` aplica `data-theme` antes da pintura, guia `dark-mode-toggle`), tokens do spec, fontes Bricolage Grotesque e Instrument Sans por `next/font`.
- [ ] **Step 5:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build` passam.
- [ ] **Step 6:** Commits, um por arquivo, começando por `.gitignore`; spec e plano entram como `docs: ...`.

### Task 2: Formatos e validação

**Files:**
- Create: `src/shared/lib/plate.ts`, `src/shared/lib/phone.ts`, `src/shared/lib/money.ts`, `src/shared/lib/date.ts`
- Test: um `.test.ts` ao lado de `plate`, `phone` e `money`

**Interfaces:**
- Produces: `normalizePlate(input: string): string | null`; `normalizePhone(input: string): string | null`; `formatPhone(digits: string): string`; `parseMoney(input: string): number | null` (centavos); `formatMoney(cents: number): string`; `formatDate(iso: string): string` (`dd/mm/aaaa`, fuso `America/Sao_Paulo`).

- [ ] **Step 1: Testes que falham**

```ts
expect(normalizePlate(' abc-1d23 ')).toBe('ABC1D23')
expect(normalizePlate('ABC1234')).toBe('ABC1234')
expect(normalizePlate('AB12345')).toBeNull()
expect(normalizePhone('+55 (31) 98888-7777')).toBe('31988887777')
expect(normalizePhone('(31) 3333-4444')).toBe('3133334444')
expect(normalizePhone('98888-7777')).toBeNull()
expect(parseMoney('1.234,56')).toBe(123456)
expect(parseMoney('320')).toBe(32000)
expect(parseMoney('45.5')).toBe(4550)
expect(parseMoney('1.234')).toBe(123400)
expect(parseMoney('R$ 10,00')).toBe(1000)
expect(parseMoney('abc')).toBeNull()
expect(parseMoney('')).toBeNull()
expect(parseMoney('-5')).toBeNull()
```

- [ ] **Step 2:** `pnpm test` falha. **Step 3:** implementar. Em `parseMoney`: havendo vírgula, pontos são milhar; sem vírgula, um ponto seguido de 1 ou 2 dígitos no fim é decimal. **Step 4:** passa. **Step 5:** commits por arquivo.

### Task 3: Dados

**Files:**
- Create em `src/shared/data/`: `model.ts`, `store.ts`, `seed.ts`, `errors.ts`, `schemas.ts`, `customers.ts`, `vehicles.ts`, `orders.ts`, `photos.ts`, `clientView.ts`
- Create: `public/samplePhoto.svg` (retângulo neutro com o texto "foto de exemplo")
- Test: `store.test.ts`, `vehicles.test.ts`, `orders.test.ts`, `photos.test.ts`, `clientView.test.ts`

**Interfaces:**

```ts
type Customer = { id: string; name: string; phone: string; createdAt: string }
type Vehicle = { id: string; customerId: string; plate: string; brand: string; model: string; year: number; createdAt: string }
type OrderStatus = 'open' | 'awaitingApproval' | 'inProgress' | 'finished'
type Photo = { id: string; kind: 'before' | 'after'; fileName: string }
type ServiceEntry = { id: string; title: string; description: string; photos: Photo[]; createdAt: string }
type QuoteItem = { id: string; description: string; kind: 'part' | 'labor'; quantity: number; unitPriceCents: number; unitCostCents: number }
type ServiceOrder = { id: string; number: number; vehicleId: string; token: string; complaint: string; mileageKm: number; status: OrderStatus; entries: ServiceEntry[]; items: QuoteItem[]; createdAt: string; finishedAt: string | null }
type Database = { customers: Customer[]; vehicles: Vehicle[]; orders: ServiceOrder[]; nextOrderNumber: number }

readDatabase(): Promise<Database>
updateDatabase<T>(change: (database: Database) => T): Promise<T>
class DomainError extends Error            // message em pt-BR, mostrada ao usuário

// schemas.ts (zod, normalizam placa e celular)
customerSchema -> CustomerInput = { name; phone }
vehicleSchema  -> VehicleInput  = { plate; brand; model; year }
orderSchema    -> OrderInput    = { complaint; mileageKm }
entrySchema    -> EntryInput    = { title; description }
itemSchema     -> ItemInput     = { description; kind; quantity /* 1..999 */; unitPriceCents; unitCostCents }

listCustomers(search?: string): Promise<Customer[]>
getCustomer(id): Promise<Customer | null>
saveCustomer(input: CustomerInput, id?: string): Promise<Customer>
getVehicle(id), findVehicleByPlate(plate): Promise<Vehicle | null>
listVehicles(customerId?: string): Promise<Vehicle[]>
saveVehicle(input: VehicleInput & { customerId: string }, id?: string): Promise<Vehicle>   // placa duplicada: DomainError
vehicleStatus(orders: ServiceOrder[]): 'inService' | 'ready' | 'noOrders'

listOrders(filter?: { status?: OrderStatus; search?: string; vehicleId?: string }): Promise<ServiceOrder[]>   // mais novas primeiro
getOrder(id), getOrderByToken(token): Promise<ServiceOrder | null>
createOrder(input: OrderInput & { vehicleId: string }): Promise<ServiceOrder>
createIntake(input: { customer: CustomerInput; vehicle: VehicleInput; order: OrderInput }): Promise<ServiceOrder>   // uma gravação só; reaproveita cliente com o mesmo celular
setStatus(orderId, status: OrderStatus): Promise<void>      // único jeito de reabrir; preenche ou limpa finishedAt
addEntry(orderId, input), removeEntry(orderId, entryId)
addPhoto(orderId, entryId, kind, fileName), removePhoto(orderId, entryId, photoId)
addItem(orderId, input), removeItem(orderId, itemId)        // entradas, fotos e itens: DomainError em OS concluída
orderTotals(items: QuoteItem[]): { priceCents: number; costCents: number; marginCents: number }

sniffImage(bytes: Uint8Array): 'jpg' | 'png' | 'webp' | null
savePhoto(bytes: Uint8Array): Promise<string>     // 5 MB máximo; DomainError
readPhoto(fileName: string): Promise<{ bytes: Uint8Array; type: string } | null>   // só aceita nome <uuid>.<ext>
photoUrl(fileName: string): string                // 'sample' -> '/samplePhoto.svg', senão '/fotos/<nome>'

type ClientOrder = { number; status; complaint; mileageKm; createdAt; finishedAt; vehicle: { plate; brand; model; year }; entries: { title; description; photos: { kind; url }[] }[]; items: { description; kind; quantity; unitPriceCents; totalCents }[]; totalCents: number }
toClientOrder(order: ServiceOrder, vehicle: Vehicle): ClientOrder
```

- [ ] **Step 1: Testes que falham** (cada teste usa `DATA_DIR` em pasta temporária)

```ts
test('concurrent writes are all kept', async () => {
  await Promise.all(Array.from({ length: 20 }, (_, i) => saveCustomer({ name: `C${i}`, phone: `319000000${String(i).padStart(2, '0')}` })))
  expect((await listCustomers()).filter((c) => c.name.startsWith('C'))).toHaveLength(20)
})
test('a failed change writes nothing and does not block the next one')
test('first read seeds sample data')
test('finished order rejects changes and stays intact', async () => {
  await setStatus(order.id, 'finished')
  await expect(addEntry(order.id, { title: 'x', description: '' })).rejects.toBeInstanceOf(DomainError)
  expect((await getOrder(order.id))?.entries).toEqual(order.entries)
})
test('reopening clears finishedAt')
test('intake creates customer, vehicle and order, reusing the same phone')
test('intake with a duplicated plate creates nothing')
test('vehicle status', () => {
  expect(vehicleStatus([])).toBe('noOrders')
  expect(vehicleStatus([finished, open])).toBe('inService')
  expect(vehicleStatus([finished])).toBe('ready')
})
test('totals', () => expect(orderTotals([{ ...item, quantity: 2, unitPriceCents: 1000, unitCostCents: 600 }])).toEqual({ priceCents: 2000, costCents: 1200, marginCents: 800 }))
test('client view never carries cost, phone or ids', () => {
  const json = JSON.stringify(toClientOrder(order, vehicle))
  expect(json).not.toMatch(/cost|margin|phone|customerId|token/i)
})
test('photos reject unknown bytes, oversize and path traversal', async () => {
  await expect(savePhoto(new TextEncoder().encode('<svg/>'))).rejects.toBeInstanceOf(DomainError)
  await expect(savePhoto(oversizedJpeg)).rejects.toBeInstanceOf(DomainError)
  expect(await readPhoto('../db.json')).toBeNull()
})
```

- [ ] **Step 2:** falha. **Step 3:** implementar. `updateDatabase` encadeia numa fila guardada em `globalThis`, lê, aplica a mudança, grava em arquivo temporário e renomeia; marcar o teto (um processo só) com um comentário. Seed: 3 clientes fictícios, 4 veículos, 4 OS cobrindo as 4 situações. **Step 4:** passa. **Step 5:** commits por arquivo.

### Task 4: Acesso

**Files:**
- Create em `src/features/auth/`: `session.ts`, `rateLimit.ts`, `guards.ts`, `actions.ts`, `components/MechanicSignIn.tsx`, `components/CustomerSignIn.tsx`, `index.ts`
- Create: `src/app/entrar/page.tsx`, `src/app/cliente/entrar/page.tsx`
- Test: `session.test.ts`, `rateLimit.test.ts`, `actions.test.ts` (só as funções de verificação)

**Interfaces:**
- Consumes: `findVehicleByPlate`, `getCustomer`, `normalizePlate`, `normalizePhone`.
- Produces: `type Session = { role: 'mechanic' } | { role: 'customer'; customerId: string }`; `signSession(session, secret, expiresAt): string`; `verifySession(token, secret, now): Session | null`; `createRateLimiter(max: number, windowMs: number, now?: () => number): (key: string) => boolean`; `matchCustomer(plate, phone): Promise<string | null>`; `requireMechanic(): Promise<void>`; `requireCustomer(): Promise<string>`; actions `signInMechanic`, `signInCustomer`, `signOut`; `type ActionState = { error: string | null }` em `shared/lib/actionState.ts`.

- [ ] **Step 1: Testes que falham**

```ts
test('session round trip, tampering and expiry', () => {
  const token = signSession({ role: 'mechanic' }, 'secret', 2000)
  expect(verifySession(token, 'secret', 1000)).toEqual({ role: 'mechanic' })
  expect(verifySession(token, 'other', 1000)).toBeNull()
  expect(verifySession(token + 'x', 'secret', 1000)).toBeNull()
  expect(verifySession(token, 'secret', 3000)).toBeNull()
})
test('sixth attempt in the window is refused, next window allows')
test('customer matches with a formatted phone and lowercase plate', async () => {
  expect(await matchCustomer('abc-1d23', '+55 (31) 98888-7777')).toBe(seedCustomerId)
  expect(await matchCustomer('ABC1D23', '31900000000')).toBeNull()
})
```

- [ ] **Step 2:** falha. **Step 3:** implementar: HMAC SHA-256 de `node:crypto` com `timingSafeEqual`; cookies `httpOnly`, `sameSite: 'lax'`, `secure` só em HTTPS, nomes `mechanicSession` e `customerSession`; limite 5 por 15 minutos por placa e por IP; erro único "Placa ou celular não conferem." Sem `SESSION_SECRET`, `MECHANIC_USER` ou `MECHANIC_PASSWORD`, falhar com mensagem que diz qual falta. Formulários com os guias `autofill-sign-in-form` e `forms`. **Step 4:** passa. **Step 5:** commits.

### Task 5: Design system e casca do mecânico

**Files:**
- Create em `src/shared/ui/`: `Button.tsx`, `TextField.tsx`, `TextArea.tsx`, `SelectField.tsx`, `SubmitButton.tsx`, `FormError.tsx`, `StatusBadge.tsx`, `PageHeader.tsx`, `EmptyState.tsx`, `Dialog.tsx`, `SegmentedLinks.tsx`, `CustomerFields.tsx`, `VehicleFields.tsx`
- Create: `src/shared/ui/MechanicShell.tsx`, `src/app/(oficina)/layout.tsx`, `src/app/(oficina)/loading.tsx`, `src/app/(oficina)/error.tsx`, `src/app/not-found.tsx`
- Test: `src/shared/ui/StatusBadge.test.tsx`

**Interfaces:**
- Produces: `<StatusBadge status={OrderStatus} />` com os textos "Aberta", "Aguardando aprovação", "Em execução", "Concluída"; `<CustomerFields defaults?/>` (`name`, `phone`) e `<VehicleFields defaults?/>` (`plate`, `brand`, `model`, `year`), nomes iguais aos dos schemas; `<Dialog>` sobre `<dialog>` nativo; `<MechanicShell>`: barra inferior no celular (Painel, Ordens, Nova, Clientes), menu lateral a partir de 1024px, `safe-area-inset-bottom`, tema e sair.

- [ ] **Step 1:** teste do `StatusBadge` (um `expect` por situação) falha. **Step 2:** consultar guias `dialog`, `forms`, `accessibility`. **Step 3:** implementar. **Step 4:** testes e build passam. **Step 5:** commits.

### Task 6: Clientes e veículos

**Files:**
- Create: `src/features/customers/{actions.ts,components/CustomerForm.tsx,components/CustomerList.tsx,index.ts}`, `src/features/vehicles/{actions.ts,components/VehicleForm.tsx,components/VehicleSummary.tsx,index.ts}`
- Create: `src/app/(oficina)/clientes/page.tsx`, `clientes/novo/page.tsx`, `clientes/[id]/page.tsx`, `veiculos/novo/page.tsx`, `veiculos/[id]/page.tsx`
- Test: `src/features/customers/actions.test.ts`

**Interfaces:**
- Produces: `saveCustomerAction(id: string | null, state: ActionState, form: FormData): Promise<ActionState>`; `saveVehicleAction(target: { id: string | null; customerId: string }, state, form)`.

- [ ] **Step 1:** teste: action com celular inválido devolve `{ error }` em pt-BR e não grava (`requireMechanic` e `next/navigation` mockados). **Step 2:** falha. **Step 3:** implementar actions e telas; busca por nome, celular ou placa; tela do veículo mostra situação calculada e histórico. **Step 4:** passa; conferir no navegador em 390px e 1280px, dois temas. **Step 5:** commits.

### Task 7: Painel, lista e abertura de OS

**Files:**
- Create: `src/features/orders/{stats.ts,actions.ts,components/DashboardStats.tsx,components/OrderList.tsx,components/PlateLookup.tsx,components/IntakeForm.tsx,index.ts}`
- Create: `src/app/(oficina)/painel/page.tsx`, `ordens/page.tsx`, `ordens/nova/page.tsx`
- Test: `src/features/orders/stats.test.ts`

**Interfaces:**
- Produces: `dashboardStats(orders: ServiceOrder[], now: Date): { open: number; awaitingApproval: number; inProgress: number; monthRevenueCents: number }`; `openOrderAction(vehicleId: string | null, state, form)`, que redireciona para `/ordens/[id]`.

- [ ] **Step 1:** teste: receita soma preço de OS concluídas no mês corrente (fuso `America/Sao_Paulo`) e ignora as demais. **Step 2:** falha. **Step 3:** implementar. `/ordens/nova?placa=`: placa existente mostra veículo e pede só relato e quilometragem; placa nova mostra cliente, veículo e relato num formulário único (`createIntake`). Lista: cartões no celular, tabela no desktop (guia de tabela responsiva), filtro por situação na URL. **Step 4:** passa; conferir no navegador. **Step 5:** commits.

### Task 8: Serviços e fotos

**Files:**
- Create: `src/features/orders/{photoActions.ts,resizeImage.ts,components/EntryList.tsx,components/EntryForm.tsx,components/PhotoUpload.tsx,components/PhotoPair.tsx,components/StatusControl.tsx}`
- Create: `src/app/(oficina)/ordens/[id]/page.tsx`, `src/app/fotos/[fileName]/route.ts`
- Modify: `next.config.ts` (limite de corpo das Server Actions em `6mb`, conferir a chave nos docs do Next)
- Test: `src/features/orders/resizeImage.test.ts`, `photoActions.test.ts`

**Interfaces:**
- Produces: `fitWithin(width: number, height: number, max: number): { width: number; height: number }`; `resizeImage(file: File): Promise<Blob>` (JPEG, máximo 1600px, respeita a orientação EXIF); `addPhotoAction(target: { orderId; entryId; kind }, form): Promise<ActionState>`; `addEntryAction(orderId, state, form)`; `removeEntryAction`, `removePhotoAction`, `setStatusAction(orderId, status)`.

- [ ] **Step 1: Testes que falham:** `fitWithin(4000, 3000, 1600)` é `{ width: 1600, height: 1200 }`; `fitWithin(800, 600, 1600)` não amplia; `addPhotoAction` com arquivo que não é imagem devolve `{ error }` e não grava.
- [ ] **Step 2:** falha. **Step 3:** implementar. Se o navegador não decodificar a imagem (HEIC, por exemplo), mostrar "Não foi possível ler esta foto. Envie em JPG ou PNG." Botão de envio mostra andamento e impede toque duplo. Remover pede confirmação em `<Dialog>`. Abas por `?aba=servicos|orcamento`. **Step 4:** passa; anexar foto real no navegador. **Step 5:** commits.

### Task 9: Orçamento

**Files:**
- Create: `src/features/quotes/{actions.ts,components/ItemForm.tsx,components/MechanicQuote.tsx,components/ClientQuote.tsx,index.ts}`
- Modify: `src/app/(oficina)/ordens/[id]/page.tsx`
- Test: `src/features/quotes/components/ClientQuote.test.tsx`, `actions.test.ts`

**Interfaces:**
- Consumes: `orderTotals`, `ClientOrder`, `parseMoney`.
- Produces: `addItemAction(orderId, state, form)`, `removeItemAction(orderId, itemId)`, `<MechanicQuote order={ServiceOrder} />` (preço, custo, margem), `<ClientQuote order={ClientOrder} />`.

- [ ] **Step 1:** testes: `ClientQuote` mostra total e não contém "custo" nem "margem"; `addItemAction` com preço `abc` devolve erro e não grava. **Step 2:** falha. **Step 3:** implementar; campos de valor com `inputmode="decimal"`. **Step 4:** passa. **Step 5:** commits.

### Task 10: Finalização, QR e visão pública

**Files:**
- Create: `src/features/orders/{publicOrigin.ts,components/QrPanel.tsx,components/ClientOrderView.tsx}`
- Create: `src/app/os/[token]/page.tsx`, `src/app/os/[token]/orcamento/page.tsx`
- Modify: `src/app/(oficina)/ordens/[id]/page.tsx`, `src/features/orders/index.ts`
- Test: `src/features/orders/publicOrigin.test.ts`

**Interfaces:**
- Produces: `publicOrigin(host: string, protocol: string): { origin: string; reachable: boolean }`; `<QrPanel url reachable />` (SVG gerado no servidor com `qrcode`, fundo branco nos dois temas, copiar link e imprimir); `<ClientOrderView order={ClientOrder} quoteHref={string} />`.

- [ ] **Step 1:** teste: `publicOrigin('localhost:3000', 'http').reachable` e `'127.0.0.1:3000'` são `false`; `'192.168.0.10:3000'` é `true`. **Step 2:** falha. **Step 3:** implementar. QR só com situação concluída; sem `reachable`, avisar "Abra o sistema pelo IP do computador para o QR funcionar em outro aparelho." Páginas públicas com `robots: noindex` e `notFound()` para token desconhecido. Finalizar pede confirmação. **Step 4:** passa. **Step 5:** commits.

### Task 11: Área do cliente e entrada

**Files:**
- Create: `src/app/cliente/page.tsx`, `src/app/cliente/ordens/[id]/page.tsx`, `src/app/cliente/ordens/[id]/orcamento/page.tsx`, `src/features/vehicles/components/VehicleHistory.tsx`, `src/app/cliente/ownedOrder.ts`
- Modify: `src/app/page.tsx`, `src/features/vehicles/index.ts`
- Test: `src/app/cliente/ownedOrder.test.ts`

**Interfaces:**
- Produces: `ownedOrder(customerId: string, orderId: string): Promise<ClientOrder | null>`.

- [ ] **Step 1:** teste: devolve a OS do próprio cliente e `null` para a de outro. **Step 2:** falha. **Step 3:** implementar; `/` com "Sou cliente" em destaque e "Acesso da oficina" abaixo. **Step 4:** passa. **Step 5:** commits.

### Task 12: Ponta a ponta e acabamento

**Files:**
- Create: `playwright.config.ts`, `e2e/mainFlow.spec.ts`
- Modify: `README.md`

- [ ] **Step 1:** teste em 390px com `DATA_DIR` temporário: entrar como mecânico, abrir OS para placa nova `TST1E23`, adicionar serviço com foto, adicionar item com custo, finalizar, seguir o link do QR num contexto sem cookies, ver serviço e foto, abrir orçamento e confirmar que o HTML não contém o valor de custo; entrar como cliente com placa e celular e ver a OS no histórico.
- [ ] **Step 2:** `pnpm e2e` passa.
- [ ] **Step 3:** passada visual (skill `impeccable` ou revisão manual): todas as telas em 390px e 1280px, claro e escuro, teclado e foco, estados vazios. Corrigir o que aparecer.
- [ ] **Step 4:** README com roteiro de demonstração (`pnpm demo`, achar o IP com `ipconfig`, liberar a porta no firewall do Windows, como zerar os dados).
- [ ] **Step 5:** `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm e2e` verdes; commits.
