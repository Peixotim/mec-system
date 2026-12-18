# Quote Sharing and Approval Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** O mecânico envia o orçamento por link ou PDF, e o cliente lê e aprova numa tela própria.

**Architecture:** A API guarda na ordem uma revisão do orçamento e quem aprovou; mudar itens soma a revisão e apaga a aprovação. O front evolui `ClientQuote` (link e área logada), ganha um PDF com `jspdf` no navegador e um bloco de compartilhar na aba Orçamento.

**Tech Stack:** NestJS 12, TypeORM, zod, Vitest, supertest; Next.js 16, React 19, Tailwind 4, jspdf, Testing Library.

**Spec:** `mec-system-front/docs/superpowers/specs/2026-12-17-quote-sharing-design.md`

## Global Constraints

- Ler `README.md` e `AGENTS.md` do repositório antes de mudar código; antes de código Next, o guia em `node_modules/next/dist/docs/`.
- Antes de UI ou JS de cliente, consultar a skill `modern-web-guidance`.
- Um commit por arquivo, Conventional Commits em inglês no imperativo, **sem nenhuma menção a IA e sem `Co-Authored-By`**. Nunca `--no-verify`. Sem push.
- Trabalhar no branch `feat/quote-approval` nos dois repositórios, criado a partir de `main`.
- Sem dependência nova. Sem comentário que explique o quê. Sem `any`, `.skip`, `.only`.
- `src/features` e `src/shared`: aspas simples, sem ponto e vírgula. `src/app`: aspas duplas, com ponto e vírgula. Back-end: seguir o Prettier do repo.
- `app` importa feature só pelo `index.ts`. Feature não importa feature.
- Valores em centavos inteiros. Custo e margem nunca chegam ao cliente nem ao PDF.
- Celular primeiro (390px), claro e escuro, só tokens semânticos, animação em CSS, alvos de 44px ou mais, campos com 16px ou mais, sem logo, sem emoji, sem roxo.
- Textos de interface em português do Brasil.

## Review Focus

1. Dois toques ou dois aparelhos aprovando juntos: uma aprovação, o outro recebe 409 (Task 2).
2. Item adicionado no mesmo instante da aprovação: nunca fica aprovado um orçamento com item que o cliente não viu (Task 2).
3. Compartilhar cancelado pelo usuário, ou navegador sem `share` e sem `clipboard` (HTTP pela rede local): sem erro falso, link sempre visível (Task 7).
4. Nome do cliente com emoji ou fora do Latin-1: PDF legível e nome de arquivo sem buraco (Task 4).
5. Descrição de 120 caracteres sem espaço, ou 999 × R$ 1.000.000,00: nada sobreposto nem cortado, no PDF e na tela de 390px (Tasks 4 e 8).

---

## Parte A: `mec-system-back`

### Task 1: Campos, visões e invalidação

**Files:**
- Modify: `src/modules/orders/serviceOrder.entity.ts`, `src/database/dataSource.ts`, `src/modules/quotes/quotes.service.ts`, `src/modules/client/client.service.ts`, `src/modules/client/clientView.ts`, `src/modules/orders/orders.view.ts`
- Create: `src/database/migrations/1797500000000-QuoteApproval.ts`
- Test: `src/modules/client/clientView.spec.ts`, `test/client.e2e-spec.ts`, `test/quotes.e2e-spec.ts`

**Interfaces:**
- Produces: colunas `quoteRevision: int not null default 0`, `quoteApprovedAt: timestamptz null`, `quoteApprovedBy: varchar(80) null`.
- Produces: `quote: { revision: number; approvedAt: Date | null; approvedBy: string | null }` em `toClientOrder` e em `orderDetail`.
- Produces: `customerFirstName: string` em `toClientOrder` (exige `vehicle.customer` carregado).

- [ ] **Step 1: Criar o branch** `git switch -c feat/quote-approval`
- [ ] **Step 2: Testes que falham**

Em `clientView.spec.ts`, dar ao `vehicle` `customer: { name: '  Marina Souza ', phone: '31988887777' }`, ao `order` `quoteRevision: 3, quoteApprovedAt: null, quoteApprovedBy: null`, e:

```ts
it('carries only the first name and the state of the quote', () => {
  expect(view.customerFirstName).toBe('Marina');
  expect(view.quote).toEqual({ revision: 3, approvedAt: null, approvedBy: null });
  expect(JSON.stringify(view)).not.toContain('Souza');
});
```

Em `client.e2e-spec.ts`, no teste `tracks by token...`, renomear para `tracks by token without cost, surname, phone or access code`, trocar `Marina` por `Souza` na expressão e afirmar `customerFirstName: 'Marina'`.

Em `quotes.e2e-spec.ts`:

```ts
it('drops the approval and counts a revision when the items change', async () => {
  const order = await openOrder();
  const orders = test.dataSource.getRepository(ServiceOrder);
  const client = await signInStaff(test.app, 'owner');
  const approve = () => orders.update(order.id, { quoteApprovedAt: new Date(), quoteApprovedBy: 'Marina' });
  const state = () => orders.findOneByOrFail({ id: order.id });

  await approve();
  const created = await client.post(`/api/orders/${order.id}/items`).send(item).expect(201);
  expect(await state()).toMatchObject({ quoteRevision: 1, quoteApprovedAt: null, quoteApprovedBy: null });

  await approve();
  const { id } = created.body as { id: string };
  await client.delete(`/api/orders/${order.id}/items/${id}`).expect(204);
  expect(await state()).toMatchObject({ quoteRevision: 2, quoteApprovedAt: null, quoteApprovedBy: null });

  const detail = await client.get(`/api/orders/${order.id}`).expect(200);
  expect(detail.body).toMatchObject({ quote: { revision: 2, approvedAt: null, approvedBy: null } });
});
```

- [ ] **Step 3: Ver falhar** `pnpm test && pnpm test:integration` (precisa do PostgreSQL do `docker-compose.yml`). Esperado: FAIL nos testes novos.
- [ ] **Step 4: Implementar.** Migração no formato de `1796525000000-OrderTrash.ts`, classe `QuoteApproval1797500000000`, registrada em `dataSource.ts`. Em `QuotesService.add` e `remove`, usar a `order` que `orders.edit` já entrega travada e gravar `quoteRevision + 1` com os dois campos de aprovação nulos (no `remove`, só depois de confirmar `affected`). `ClientService.find` passa a carregar `vehicle: { customer: true }`.
- [ ] **Step 5: Ver passar** `pnpm test && pnpm test:integration && pnpm migration:check && pnpm lint && pnpm typecheck`. Esperado: tudo verde e nenhuma migração pendente.
- [ ] **Step 6: Commits**, um por arquivo (ex.: `feat: store the approval of a quote`, `test: cover the approval dropping on item change`).

### Task 2: Rotas de aprovação

**Files:**
- Modify: `src/modules/quotes/quotes.schemas.ts`, `src/modules/quotes/quotes.service.ts`, `src/modules/quotes/quotes.module.ts`, `src/modules/client/client.module.ts`, `src/modules/client/track.controller.ts`, `src/modules/client/me.controller.ts`, `src/docs/examples.ts`, `src/docs/examples.spec.ts`, `test/support/routes.ts`
- Test: `test/quoteApproval.e2e-spec.ts` (novo)

**Interfaces:**
- Consumes: colunas e `quote` da Task 1.
- Produces: `approvalSchema` = `{ name: text(2, 80, 'Informe seu nome.'), revision: inteiro coagido, 'Pedido inválido.' }`; `QuotesService.approve(orderId: string, input: ApprovalInput): Promise<void>`, exportado pelo módulo.
- Produces: `POST /api/track/:token/quote/approve` (pública) e `POST /api/me/orders/:id/quote/approve` (cliente), corpo `{ name, revision }`, resposta 204. Métodos `approveQuote` nos dois controllers.

Respostas 409 (`DomainError`), nesta ordem de verificação:

| Situação | Mensagem |
|---|---|
| status diferente de `awaitingApproval` | `O orçamento não está aguardando aprovação.` |
| sem itens | `O orçamento está vazio.` |
| já aprovado | `O orçamento já foi aprovado.` |
| revisão diferente | `O orçamento mudou. Confira de novo antes de aprovar.` |

- [ ] **Step 1: Testes que falham**, no formato de `client.e2e-spec.ts`. Ajudante `waiting()` cria cliente, carro, ordem em `awaitingApproval` e um `QuoteItem`. `anonymous()` é `createClient(test.app)`, que já envia `Origin`.

```ts
it('approves by the link with a name', async () => {
  const { order } = await waiting();
  await anonymous().post(`/api/track/${order.token}/quote/approve`).send({ name: ' Marina ', revision: 0 }).expect(204);
  expect(await stored(order.id)).toMatchObject({ quoteApprovedBy: 'Marina', quoteApprovedAt: expect.any(Date), status: 'awaitingApproval' });
});
```

E os demais, cada um afirmando status e corpo `{ error }`:
- `approves from the customer area` → 204; `refuses another customer order` → 404.
- `it.each(['open', 'inProgress', 'finished'])` → 409, primeira mensagem.
- `refuses an empty quote`, `refuses a second approval`, `refuses an old revision` → 409.
- `it.each([{ name: ' ' }, { name: 'M' }, { name: 'x'.repeat(81) }, { revision: 'abc' }])` → 400.
- `refuses a trashed order` → 404.
- `keeps one approval out of two sent together`: `Promise.all` com dois POSTs; `statuses.sort()` é `[204, 409]`.
- `never approves a quote that gained an item meanwhile`: `Promise.all` entre aprovar (revisão 0) e o dono adicionar item; o item responde 201 e, ao fim, `quoteApprovedAt` é `null` e `quoteRevision` é `1`, qualquer que seja a resposta da aprovação (204 ou 409).

- [ ] **Step 2: Ver falhar** `pnpm test:integration quoteApproval`. Esperado: 404 nas rotas.
- [ ] **Step 3: Implementar.** `approve` usa `orders.locked` e `manager.existsBy(QuoteItem, { orderId })`. Os controllers resolvem a ordem por `trackedOrder` / `ownedOrder`, como o `confirm` da vistoria. Exemplo `{ name: 'Marina Souza', revision: 1 }` para `TrackController.approveQuote` e `MeController.approveQuote` em `examples.ts` e `examples.spec.ts`; duas linhas em `routes.ts`.
- [ ] **Step 4: Ver passar** `pnpm test && pnpm test:integration && pnpm lint && pnpm typecheck`.
- [ ] **Step 5: Commits**, um por arquivo.

---

## Parte B: `mec-system-front`

### Task 3: Base compartilhada para PDF

**Files:**
- Create: `src/shared/lib/pdfWriter.ts`, `src/shared/lib/slug.ts`
- Modify: `src/features/orders/qrExport/sheetPdf.ts`, `src/features/orders/qrExport/fileName.ts`, `src/features/orders/qrExport/sheetPdf.test.ts`

**Interfaces:**
- Produces: `printable(text: string): string`; `slug(text: string): string`.
- Produces: `page = { width: 210, height: 297, margin: 15 }` e `pdfWriter(ink: string)` devolvendo `{ doc: jsPDF, y (getter), advance(mm), room(mm), style(size, bold), write(text, options?), rule(), heading(text), row(item, quantity, unit, total, bold?) }`, com o comportamento atual de `sheetPdf.ts`.

- [ ] **Step 1: Criar o branch** `git switch -c feat/quote-approval` e commitar spec e plano (um commit cada, `docs: ...`).
- [ ] **Step 2: Mover o código** para os dois arquivos novos, sem mudar o que se desenha. `sheetPdf.test.ts` passa a importar `printable` de `@/shared/lib/pdfWriter`.
- [ ] **Step 3: Verificar** `pnpm exec vitest run src/features/orders && pnpm lint && pnpm typecheck`. Esperado: verde, sem mudar nenhuma asserção.
- [ ] **Step 4: Commits**, um por arquivo (`refactor: ...`).

### Task 4: Documento e PDF do orçamento

**Files:**
- Create: `src/features/quotes/quoteDocument.ts`, `src/features/quotes/quotePdf.ts`
- Modify: `src/shared/data/model.ts`
- Test: `src/features/quotes/quotePdf.test.ts`

**Interfaces:**
- Consumes: `pdfWriter`, `printable`, `slug` (Task 3); `quote` e `customerFirstName` (Task 1).
- Produces em `model.ts`: `QuoteApproval = { revision: number; approvedAt: string | null; approvedBy: string | null }`; `ClientOrder` ganha `customerFirstName: string` e `quote: QuoteApproval`; `OrderDetail` ganha `quote: QuoteApproval`; `ClientAccess = { token: string } | { orderId: string }`.
- Produces em `quoteDocument.ts`: `QuoteDocument = Pick<ClientOrder, 'number' | 'vehicle' | 'mileageKm' | 'customerFirstName' | 'items' | 'totalCents' | 'quote'>`; `documentOfOrder(order: OrderDetail): QuoteDocument` (monta item por item, sem custo, primeiro nome de `owner.name`); `itemGroups(items: ClientOrder['items']): { kind: 'part' | 'labor'; label: 'Peças' | 'Mão de obra'; items: ClientOrder['items']; totalCents: number }[]`, peças primeiro, sem grupo vazio.
- Produces em `quotePdf.ts`: `quotePdf(quote: QuoteDocument, url: string, issuedAt: Date): jsPDF`; `quoteFileName(quote: QuoteDocument): string`.

- [ ] **Step 1: Teste que falha.** Fixture: OS 42, Honda Civic 2018 `ABC1D23`, 45000 km, `João`, peças `Pastilha de freio` 2 × 15000 e `Disco de freio` 1 × 18000, mão de obra `Troca de freios` 1 × 20000, total 68000, sem aprovação; `url = 'https://nippondrive.com.br/track/abc/quote'`; `issuedAt = new Date('2026-12-17T12:00:00Z')`.

```ts
test('the pdf lists parts and labor with their subtotals', () => {
  const raw = quotePdf(quote, url, issuedAt).output()
  for (const text of ['Nippon Drive', 'OS 0042', '17/12/2026', 'João', 'Honda Civic 2018', 'ABC1D23', '45.000 km', 'Peças', 'Mão de obra', 'Pastilha de freio', 'Disco de freio', 'Troca de freios', url])
    expect(raw).toContain(text)
  for (const value of [/R\$.480,00/, /R\$.200,00/, /R\$.680,00/]) expect(raw).toMatch(value)
  expect(raw).not.toMatch(/custo|margem|Aprovado/i)
})

test('an approved quote says who and when', () => {
  const approved = { ...quote, quote: { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João Silva' } }
  expect(quotePdf(approved, url, issuedAt).output()).toContain('Aprovado por João Silva em 17/12/2026')
})

test('cost never leaves the mechanic screen', () => {
  expect(JSON.stringify(documentOfOrder(detail))).not.toMatch(/cost|margin|Silva/i)
})

test('long and large items wrap onto more pages', () => {
  const big = { description: 'x'.repeat(120), kind: 'part' as const, quantity: 999, unitPriceCents: 100_000_000, totalCents: 99_900_000_000 }
  const doc = quotePdf({ ...quote, items: Array(60).fill(big) }, url, issuedAt)
  expect(doc.getNumberOfPages()).toBeGreaterThan(1)
  expect(doc.output()).not.toContain('x'.repeat(120))
})

test('the file name survives a name the fonts cannot draw', () => {
  expect(quoteFileName(quote)).toBe('honda_civic_joao_orcamento_os_0042.pdf')
  expect(quoteFileName({ ...quote, customerFirstName: '🚗' })).toBe('honda_civic_orcamento_os_0042.pdf')
})
```

`detail` é um `OrderDetail` mínimo com `owner.name: 'João Silva'` e um item com `unitCostCents: 9731`.

- [ ] **Step 2: Ver falhar** `pnpm exec vitest run src/features/quotes/quotePdf.test.ts`.
- [ ] **Step 3: Implementar.** Layout do spec, seção PDF: texto grafite `#1d1d20`, filete e total em `#E8121C`, link com `doc.textWithLink`. Linha do link sem quebra, para continuar clicável.
- [ ] **Step 4: Ver passar** o mesmo comando, depois `pnpm typecheck` (ajustar fixtures tipadas que passarem a exigir os campos novos).
- [ ] **Step 5: Commits**, um por arquivo.

### Task 5: Tela de leitura e aprovação do cliente

**Files:**
- Modify: `src/features/quotes/components/ClientQuote.tsx`, `src/features/quotes/actions.ts`, `src/features/quotes/index.ts`, `src/features/inspection/actions.ts` (passa a importar `ClientAccess` do model), `src/app/track/[token]/PublicOrderScreen.tsx`, `src/app/customer/orders/[id]/CustomerOrderScreen.tsx`
- Create: `src/features/quotes/components/QuoteIntro.tsx`, `src/features/quotes/components/ApproveQuoteForm.tsx`, `src/features/quotes/components/DownloadQuoteButton.tsx`
- Test: `src/features/quotes/components/ClientQuote.test.tsx`

**Interfaces:**
- Consumes: `itemGroups`, `quotePdf`, `quoteFileName` (Task 4); rotas da Task 2.
- Produces: `approveQuoteAction(access: ClientAccess, state: ActionState, form: FormData): Promise<ActionState>`; `ClientQuote({ order: ClientOrder; access: ClientAccess })`; `QuoteIntro({ order })`, a saudação `Olá, {nome}.`, carro com ano, `PlateTag` e `entrada {data}`; `DownloadQuoteButton({ quote: QuoteDocument; url?: string })`, que importa `quotePdf` sob demanda, salva com `doc.save(quoteFileName(quote))`, usa `window.location.href` sem `url` e mostra `Não deu para gerar o PDF. Tente de novo.` em `role="alert"` se falhar.

- [ ] **Step 1: Consultar `modern-web-guidance`** (formulário, total e hierarquia em 390px).
- [ ] **Step 2: Testes que falham**, substituindo o teste atual (simular `next/navigation` com `useRouter`). Mesma fixture da Task 4, em `status: 'awaitingApproval'`.

```tsx
test('groups parts and labor with subtotals and never mentions cost', () => {
  const { container } = show(order)
  expect(screen.getByRole('region', { name: 'Peças' }).textContent).toContain('480,00')
  expect(screen.getByRole('region', { name: 'Mão de obra' }).textContent).toContain('200,00')
  expect(container.textContent).toContain('680,00')
  expect(container.textContent).not.toMatch(/custo|margem/i)
})

test('asks for a name while waiting for approval', () => {
  show(order)
  expect(screen.getByLabelText('Seu nome')).toBeRequired()
  expect(screen.getByRole('button', { name: 'Aprovar orçamento' })).toBeInTheDocument()
})

test('says who approved and offers no second approval', () => {
  show({ ...order, quote: { revision: 1, approvedAt: '2026-12-17T12:00:00Z', approvedBy: 'João' } })
  expect(screen.getByText('Aprovado por João em 17/12/2026')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Aprovar orçamento' })).toBeNull()
})

test.each(['open', 'inProgress', 'finished'] as const)('offers no approval when %s', (status) => {
  show({ ...order, status })
  expect(screen.queryByRole('button', { name: 'Aprovar orçamento' })).toBeNull()
})
```

Mais: orçamento só de peças não mostra `Mão de obra`; orçamento vazio mantém o `EmptyState` atual e não mostra botões.

- [ ] **Step 3: Ver falhar** `pnpm exec vitest run src/features/quotes`.
- [ ] **Step 4: Implementar.** `ApproveQuoteForm` usa `ActionForm` (`submitLabel="Aprovar orçamento"`, `pendingLabel="Aprovando…"`), `TextField label="Seu nome" name="name" required maxLength={80} autoComplete="name"` e `revision` oculto. Caminhos: `/track/{token}/quote/approve` e `/me/orders/{id}/quote/approve`. A recusa 409 já recarrega os dados (`change`), então os itens atualizam junto com a mensagem. Cada grupo é uma `section` com `aria-labelledby`. Com itens, `ClientQuote` mostra `DownloadQuoteButton` (rótulo `Baixar PDF`) abaixo do total e da área de aprovação. Nas duas telas: `kicker` `OS 0042`, `title` `Orçamento`, `description` `<QuoteIntro />`.
- [ ] **Step 5: Ver passar** `pnpm exec vitest run src/features && pnpm lint && pnpm typecheck`.
- [ ] **Step 6: Commits**, um por arquivo.

### Task 6: Convite na tela da ordem

**Files:**
- Modify: `src/features/orders/components/ClientOrderView.tsx`
- Test: `src/features/orders/components/ClientOrderView.test.tsx`

- [ ] **Step 1: Teste que falha** (dar `quote` à fixture): em `awaitingApproval` sem aprovação aparece `Confira os itens e aprove o orçamento.`; com `approvedAt`, `Orçamento aprovado. A oficina vai iniciar o serviço.`
- [ ] **Step 2: Ver falhar**, implementar só o `text` de `nextSteps.awaitingApproval`, ver passar.
- [ ] **Step 3: Commits** (`feat: invite the customer to approve the quote`, `test: ...`).

### Task 7: Compartilhar na aba Orçamento

**Files:**
- Create: `src/features/quotes/components/QuoteShare.tsx`
- Modify: `src/features/quotes/actions.ts`, `src/features/quotes/index.ts`, `src/app/(workshop)/orders/[id]/OrderScreen.tsx`
- Test: `src/features/quotes/components/QuoteShare.test.tsx`

**Interfaces:**
- Consumes: `documentOfOrder`, `DownloadQuoteButton`.
- Produces: `sendForApprovalAction(orderId: string): Promise<ActionState>` (PATCH `/orders/{id}/status`, `{ from: 'open', to: 'awaitingApproval' }`); `QuoteShare({ order: OrderDetail; origin: string; reachable: boolean; canSend: boolean })`, renderizado na aba quando `order.items.length > 0`, com `canSend={useCan("status.change")}`.

- [ ] **Step 1: Consultar `modern-web-guidance`** (Web Share e Clipboard).
- [ ] **Step 2: Testes que falham.** `url` esperado: `https://site.test/track/{token}/quote`.
  - `shares the quote link`: `navigator.share` chamado com `{ title: 'Orçamento OS 0042 · Nippon Drive', url }`.
  - `stays quiet when the share sheet is dismissed`: `share` rejeita `DOMException` `AbortError`; `queryByRole('alert')` vazio.
  - `copies the link without a share sheet`: `clipboard.writeText(url)` e status `Link copiado.`
  - `points at the field when neither exists`: status `Selecione e copie o link acima.`, e o campo `Link do orçamento` tem `value` igual a `url`.
  - `offers to send for approval only while open`: botão `Enviar para aprovação` com `status: 'open'` e `canSend`; ausente com `canSend={false}` ou `awaitingApproval`.
  - `shows the approval`: `Aprovado por João em 17/12/2026` e `Mudar itens anula a aprovação.`
- [ ] **Step 3: Ver falhar** `pnpm exec vitest run src/features/quotes/components/QuoteShare.test.tsx`.
- [ ] **Step 4: Implementar** no visual do `QrPanel`: título `Enviar ao cliente`, campo somente leitura, botões `Enviar link`, `Baixar PDF` (`DownloadQuoteButton` com o `url`) e link `Ver como o cliente` em nova aba. Falha de `share` que não seja `AbortError` cai na cópia. Com `!reachable`: `Abra o sistema pelo IP do computador para o link funcionar em outro aparelho.` Com `status: 'open'`: `O cliente só consegue aprovar com a ordem em Aguardando aprovação.`
- [ ] **Step 5: Ver passar** `pnpm test && pnpm lint && pnpm typecheck`.
- [ ] **Step 6: Commits**, um por arquivo.

### Task 8: Prova ponta a ponta

**Files:**
- Modify: `e2e/mainFlow.spec.ts`, `README.md`

- [ ] **Step 1: Estender o fluxo** depois de adicionar o item: tocar `Enviar para aprovação`, abrir `Ver como o cliente`, preencher `Seu nome`, tocar `Aprovar orçamento`, ver `Aprovado por`, e ver o mesmo na aba do mecânico. Ajustar os passos seguintes que dependiam da ordem em `Aberta`.
- [ ] **Step 2: README**, em Regras: aprovação só em Aguardando aprovação, por nome, anulada ao mudar itens, sem mudar a situação.
- [ ] **Step 3: Rodar** `pnpm e2e` com a API local (passos no README). Se não houver como subir a API, registrar que não rodou.
- [ ] **Step 4: Conferir no navegador** a 390px e no desktop, claro e escuro: tela do cliente, bloco do mecânico, descrição de 120 caracteres sem espaço, teclado (foco visível). Abrir o PDF baixado e olhar as páginas.
- [ ] **Step 5: Commits**, um por arquivo.

## Publicação

Subir a API (a migração roda ao iniciar) antes do front. Push e pull request só quando pedidos.
