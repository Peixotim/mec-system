# Sistema da oficina

Protótipo navegável: a oficina cadastra clientes e veículos, abre ordens de serviço, documenta o trabalho com fotos, monta o orçamento e finaliza. O cliente vê o resultado por QR code ou entrando com celular e código de acesso de 6 números.

Especificação completa: `docs/superpowers/specs/2026-12-03-prototipo-oficina-design.md`.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, zod, lucide-react, qrcode, Vitest, Playwright, pnpm.

## Arquitetura

```
src/
  app/          rotas finas: buscam dados e compõem
  features/     auth, customers, vehicles, orders, inspection, quotes, team, shop
  shared/       ui, theme, auth, data, lib
```

Modo demonstração: os dados ficam no navegador de cada visitante (`localStorage`, fotos em `IndexedDB`), começando com um exemplo. Logins, permissões e leitura dos dados acontecem no navegador. `shared/data` é o único código que sabe onde os dados moram; o back em NestJS substitui essa camada.

## Design

Sistema da oficina Nippon Drive, com as cores do logo. Visual inspirado no Komadi (tipografia pesada, rótulos em caixa alta, campos com ícone, cartões que sobem), composição do BreakFlow (menu em ilha flutuante, saudação, login meio a meio) e engenharia do Tabakinho (CSS primeiro, molas em `linear()`, `<dialog>`). Vermelho `#E8121C` como cor de ação; claro em cinza-gelo, escuro em grafite, nunca branco ou preto puros. Bricolage Grotesque nos títulos e Sora no texto, provisório. Tokens em `src/styles/tokens.css`, claro e escuro por `light-dark()`. Sistema completo em `docs/superpowers/specs/2026-12-03-design-system-design.md`.

## Regras

- Situação da OS: Aberta, Aguardando aprovação, Em execução, Concluída. Concluída é somente leitura até reabrir.
- Situação do veículo é calculada a partir das ordens.
- Vistoria: feita em etapas. Aberta a ordem, o carro é conferido na entrada (com a quilometragem, que é a da ordem) e o cliente aceita (assinatura no balcão ou confirmação pelo link). Depois do aceite não muda. Na entrega, com a ordem concluída, confere de novo e quem recebe assina. A página Vistorias lista a situação de todas as ordens, feitas e não feitas.
- QR code existe só em OS concluída.
- O cliente nunca recebe custo nem margem.

## Equipe e papéis

| | Dono | Mecânico | Atendente | Financeiro |
|---|---|---|---|---|
| Serviços e fotos | sim | sim | ver | ver |
| Mudar andamento | sim | sim | sim | não |
| Abrir ordem | sim | sim | sim | não |
| Vistoria do carro | sim | sim | sim | ver |
| Clientes e carros | sim | ver | sim | ver |
| Preço do orçamento | sim | ver | sim | sim |
| Custo e margem | sim | não | não | sim |
| Faturamento | sim | não | não | sim |
| Equipe (logins) | sim | não | não | não |

A matriz fica em `src/shared/auth/permissions.ts`. As telas escondem o que o papel não pode, e as ações conferem de novo antes de gravar.

Acessos de exemplo, todos com a senha `nippon123`: `dono`, `mecanico`, `atendente`, `financeiro`.

## Rotas

Caminhos e parâmetros em inglês; textos em português.

| Rota | Quem usa |
|---|---|
| `/` | Página pública da oficina: endereço e horários |
| `/login`, `/customer/login` | Entrada da equipe e do cliente |
| `/dashboard`, `/orders`, `/inspections`, `/customers`, `/vehicles`, `/team` | Oficina |
| `/customer` | Área do cliente |
| `/track/[token]` | Link do QR code |

Os endereços antigos (`/entrar`, `/cliente/entrar`, `/painel`, `/os/...`) redirecionam em `next.config.ts`.

## Busca e compartilhamento

- Dados da oficina (endereço, horários, descrição) em `src/shared/config.ts`. A página, os metadados e os dados estruturados saem de lá; o texto da imagem de compartilhamento e o `opengraph-image.alt.txt` são fixos.
- Só a página `/` entra nos buscadores. As demais levam `noindex`; `robots.ts` ainda bloqueia a área interna.
- Link no WhatsApp: título e descrição por rota, imagem em `src/app/opengraph-image.jpg` (1200×630).
- Dados estruturados `AutoRepair` (schema.org) na página `/`.
- Ícones: `favicon.ico`, `icon.png` e `apple-icon.png` em `src/app`, e `icon-192.png` e `icon-512.png` em `public`.

## Desenvolvimento

```bash
pnpm install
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
6. Entre com `dono` e a senha `nippon123`. Em "Equipe", crie o acesso de cada pessoa e troque as senhas.
7. Roteiro: Nova ordem com a placa do carro dele, registrar um serviço com foto de antes e depois, lançar o orçamento, finalizar e abrir "Ver como o cliente".
8. Entrada do cliente com dados de exemplo: celular `31988887777`, código `246810`.

Para zerar e voltar aos dados de exemplo, use "Restaurar exemplo" no fim do painel.

## Publicar na Vercel

Importe o repositório na Vercel (Next.js). Nenhuma variável é obrigatória: o endereço absoluto dos links vem do domínio de produção da Vercel. Com domínio próprio, cadastre `NEXT_PUBLIC_SITE_URL` (ex.: `https://www.exemplo.com.br`) e publique de novo.

## Limites do protótipo

- Dados só no navegador: o QR code e a área do cliente funcionam apenas no navegador onde a ordem foi criada.
- Logins da equipe e papéis são conferidos no navegador, e cada aparelho tem a sua própria equipe. Não é segurança real: quem abre as ferramentas do navegador alcança os dados, e a senha de exemplo é pública. No sistema real, login, papéis e limite de tentativas ficam no servidor.
- Acesso do cliente por celular e código é conferido no navegador. No sistema real, conferir no servidor, com limite de tentativas e código guardado com hash.
- O custo interno fica no navegador de quem usa a demonstração, mesmo para papéis que não o veem na tela. Com back-end real, ele não sai do servidor.
- Quem tem o link do QR code vê aquela ordem, sem custos e sem telefone.
