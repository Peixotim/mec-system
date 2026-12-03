# Sistema da oficina

Protótipo navegável: o mecânico cadastra clientes e veículos, abre ordens de serviço, documenta o trabalho com fotos, monta o orçamento e finaliza. O cliente vê o resultado por QR code ou entrando com celular e código de acesso de 6 números.

Especificação completa: `docs/superpowers/specs/2026-12-03-prototipo-oficina-design.md`.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, zod, lucide-react, qrcode, Vitest, Playwright, pnpm.

## Arquitetura

```
src/
  app/          rotas finas: buscam dados e compõem
  features/     auth, customers, vehicles, orders, quotes
  shared/       ui, theme, auth, data, lib
```

Modo demonstração: os dados ficam no navegador de cada visitante (`localStorage`, fotos em `IndexedDB`), começando com um exemplo. As páginas do servidor conferem o login do mecânico e as telas leem os dados no navegador. `shared/data` é o único código que sabe onde os dados moram; o back em NestJS substitui essa camada.

## Design

Sistema da oficina Nippon Drive, com as cores do logo. Visual inspirado no Komadi (tipografia pesada, rótulos em caixa alta, campos com ícone, cartões que sobem), composição do BreakFlow (menu em ilha flutuante, saudação, login meio a meio) e engenharia do Tabakinho (CSS primeiro, molas em `linear()`, `<dialog>`). Vermelho `#E8121C` como cor de ação; claro em cinza-gelo, escuro em grafite, nunca branco ou preto puros. Bricolage Grotesque nos títulos e Sora no texto, provisório. Tokens em `src/styles/tokens.css`, claro e escuro por `light-dark()`. Sistema completo em `docs/superpowers/specs/2026-12-03-design-system-design.md`.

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
pnpm exec playwright install chromium   # uma vez
pnpm e2e
```

## Demonstração para o mecânico

1. Notebook e celulares na mesma rede Wi-Fi.
2. `pnpm demo` faz o build e sobe na porta 3000.
3. Descubra o IP do notebook com `ipconfig` (linha "Endereço IPv4").
4. Se o celular não abrir, libere o Node.js no Firewall do Windows para redes privadas.
5. Abra `http://IP:3000` no celular. Não use `localhost`: o QR code aponta para o endereço que está aberto.
6. Entre como mecânico com o usuário e a senha do `.env.local`.
7. Roteiro: Nova ordem com a placa do carro dele, registrar um serviço com foto de antes e depois, lançar o orçamento, finalizar e abrir "Ver como o cliente".
8. Entrada do cliente com dados de exemplo: celular `31988887777`, código `246810`.

Para zerar e voltar aos dados de exemplo, use "Restaurar exemplo" no fim do painel.

## Publicar na Vercel

1. Importe o repositório na Vercel (Next.js, sem configuração extra).
2. Cadastre `MECHANIC_USER`, `MECHANIC_PASSWORD` e `SESSION_SECRET` nas variáveis de ambiente.

## Limites do protótipo

- Dados só no navegador: o QR code e a área do cliente funcionam apenas no navegador onde a ordem foi criada.
- Acesso do cliente por celular e código é conferido no navegador. No sistema real, conferir no servidor, com limite de tentativas e código guardado com hash.
- O custo interno fica no navegador de quem usa a demonstração. Com back-end real, ele não sai do servidor.
- Quem tem o link do QR code vê aquela ordem, sem custos e sem telefone.
