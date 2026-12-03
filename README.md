# Sistema da oficina

Protótipo navegável: o mecânico cadastra clientes e veículos, abre ordens de serviço, documenta o trabalho com fotos, monta o orçamento e finaliza. O cliente vê o resultado por QR code ou entrando com placa e celular.

Especificação completa: `docs/superpowers/specs/2026-12-03-prototipo-oficina-design.md`.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, zod, lucide-react, qrcode, Vitest, Playwright, pnpm.

## Arquitetura

```
src/
  app/          rotas finas: buscam dados e compõem
  features/     auth, customers, vehicles, orders, quotes
  shared/       ui, theme, data, lib
data/           db.json e fotos, fora do git
```

Server Components leem, Server Actions gravam. `shared/data` é o único código que sabe onde os dados moram; o back em NestJS substitui essa camada.

## Design

Derivado do Aperam COE Design System. Azul cobalto como cor de ação, neutros sem matiz, linhas finas. Bricolage Grotesque em títulos, Instrument Sans na interface. Tokens em `src/styles/tokens.css`, claro e escuro por `light-dark()`.

## Regras

- Situação da OS: Aberta, Aguardando aprovação, Em execução, Concluída. Concluída é somente leitura até reabrir.
- Situação do veículo é calculada a partir das ordens.
- QR code existe só em OS concluída.
- O cliente nunca recebe custo nem margem.

## Desenvolvimento

```bash
pnpm install
cp .env.example .env.local   # troque as senhas
pnpm dev
pnpm lint && pnpm typecheck && pnpm test
```
