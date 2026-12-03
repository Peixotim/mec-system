# Regras do projeto

Antes de mudar código, leia o `README.md` (system design). Antes de escrever código Next, leia o guia correspondente em `node_modules/next/dist/docs/`. Antes de criar tela ou comportamento de CSS/JS no cliente, consulte o modern-web-guidance (https://github.com/GoogleChrome/modern-web-guidance).

## Código

- Clean Code, SOLID, YAGNI. Simples antes de esperto, sem abstração para um caso só, sem código morto.
- Comentários só quando o porquê não é óbvio. Nunca para explicar o quê.
- TypeScript strict. Sem `any`, `@ts-ignore`, `eslint-disable`, `.skip` ou `.only`.
- Nomes em inglês, camelCase ou PascalCase, sem `_` ou `-`, exceto onde a plataforma exige. URLs e textos de interface em português do Brasil.
- `src/features` e `src/shared`: aspas simples, sem ponto e vírgula. `src/app`: aspas duplas com ponto e vírgula.
- `app` importa `features` (só pelo `index.ts`) e `shared`. Feature não importa feature. `shared` não importa `features`.
- Valores em centavos inteiros. Datas e moeda com `Intl` em `pt-BR`.

## Segurança

- Toda página e toda Server Action protegida chama `requireMechanic()` ou `requireCustomer()`. Layout sozinho não protege.
- Custo interno e dados de outros clientes nunca chegam ao navegador do cliente.
- Entradas validadas com zod na borda.

## Interface

- Celular primeiro (390px), desktop igualmente cuidado, temas claro e escuro.
- Design system em `docs/superpowers/specs/2026-12-03-design-system-design.md` (Komadi no visual, BreakFlow na composição, Tabakinho na engenharia).
- Animação em CSS (`press`, `--spring-soft`, `--spring-stamp`, `@keyframes`). Sem biblioteca de animação.
- Só tokens semânticos. Nunca `#FFFFFF` ou `#000000` puros. Controles de 44, 56 ou 64px, raios 10, 14, 18, 24 ou 28px, campos com 16px ou mais, alvos de toque de 44px ou mais.
- WCAG 2.2 AA, `prefers-reduced-motion` respeitado.
- Sem logo nas telas, sem emoji, sem roxo. Gradiente só nas ondas do painel de login.

## Git

- Um commit por arquivo (`package.json` e `pnpm-lock.yaml` juntos).
- Conventional Commits em inglês, no imperativo.
- Commits e pull requests nunca mencionam IA, assistentes ou ferramentas de geração de código. Sem trailers de coautoria.
- Nunca `--no-verify`. Antes de commitar: `pnpm lint && pnpm typecheck && pnpm test`.
