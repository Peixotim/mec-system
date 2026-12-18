# Sistema da oficina

Site da oficina: cadastra clientes e veículos, abre ordens de serviço, documenta o trabalho com fotos, confere o carro na entrada e na entrega, monta o orçamento e finaliza. O cliente vê o resultado por QR code ou entrando com celular e código de acesso de 6 números.

Os dados ficam na API (repositório `mec-system-back`, NestJS). Integração descrita em `docs/superpowers/specs/2026-12-04-api-integration-design.md`.

## Stack

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, lucide-react, qrcode, jspdf, Vitest, Playwright, pnpm.

## Arquitetura

```
src/
  app/          rotas finas: buscam dados e compõem
  features/     auth, customers, vehicles, orders, inspection, quotes, team, shop
  shared/       ui, theme, auth, data, lib
```

O navegador só fala com o próprio site: `src/proxy.ts` repassa `/api` para a API, e os cookies de sessão ficam no domínio do site. `shared/api` faz as chamadas, renova a sessão e recarrega os dados depois de cada mudança. Quem valida formulário, permissão e sessão é a API; as telas só escondem o que o papel não pode.

## Design

Sistema da oficina Nippon Drive, com as cores do logo. Visual inspirado no Komadi (tipografia pesada, rótulos em caixa alta, campos com ícone, cartões que sobem), composição do BreakFlow (menu em ilha flutuante, saudação, login meio a meio) e engenharia do Tabakinho (CSS primeiro, molas em `linear()`, `<dialog>`). Vermelho `#E8121C` como cor de ação; claro em cinza-gelo, escuro em grafite, nunca branco ou preto puros. Bricolage Grotesque nos títulos e Sora no texto, provisório. Tokens em `src/styles/tokens.css`, claro e escuro por `light-dark()`. Sistema completo em `docs/superpowers/specs/2026-12-03-design-system-design.md`.

## Regras

- Situação da OS: Aberta, Aguardando aprovação, Em execução, Concluída. Concluída é somente leitura até reabrir.
- Situação do veículo é calculada a partir das ordens.
- Vistoria: feita em etapas. Aberta a ordem, o carro é conferido na entrada (com a quilometragem, que é a da ordem) e o cliente aceita (assinatura no balcão ou confirmação pelo link). Depois do aceite não muda. Na entrega, com a ordem concluída, confere de novo e quem recebe assina. A página Vistorias lista a situação de todas as ordens, feitas e não feitas.
- Orçamento: a aba Orçamento envia o link ou baixa o PDF. O cliente aprova pelo nome, só com a OS em Aguardando aprovação; mudar itens anula a aprovação, e aprovar não muda a situação.
- QR code existe só em OS concluída.
- Imprimir o QR gera um PDF no próprio navegador: só o código, no tamanho do adesivo (etiqueta avulsa ou folha A4), ou uma folha A4 com os dados da ordem, sem custo. O nome do arquivo leva carro, primeiro nome do cliente e número da ordem. O QR usa `NEXT_PUBLIC_SITE_URL` quando definida.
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

A matriz que vale é a da API. A cópia em `src/shared/auth/permissions.ts` só decide o que as telas mostram.

## Rotas

Caminhos e parâmetros em inglês; textos em português.

| Rota | Quem usa |
|---|---|
| `/` | Página pública da oficina: endereço e horários |
| `/login`, `/customer/login` | Entrada da equipe e do cliente |
| `/dashboard`, `/orders`, `/inspections`, `/customers`, `/vehicles`, `/team` | Oficina |
| `/customer` | Área do cliente |
| `/track/[token]` | Link do QR code |
| `/track/[token]/quote` | Orçamento enviado ao cliente, com aprovação e PDF |

Os endereços antigos (`/entrar`, `/cliente/entrar`, `/painel`, `/os/...`) redirecionam em `next.config.ts`.

## Busca e compartilhamento

- Dados da oficina (endereço, horários, descrição) em `src/shared/config.ts`. A página, os metadados e os dados estruturados saem de lá; o texto da imagem de compartilhamento e o `opengraph-image.alt.txt` são fixos.
- Só a página `/` entra nos buscadores. As demais levam `noindex`; `robots.ts` ainda bloqueia a área interna.
- Link no WhatsApp: título e descrição por rota, imagem em `src/app/opengraph-image.jpg` (1200×630).
- Dados estruturados `AutoRepair` (schema.org) na página `/`.
- Ícones: `favicon.ico`, `icon.png` e `apple-icon.png` em `src/app`, e `icon-192.png` e `icon-512.png` em `public`.

## Desenvolvimento

Variáveis: copie `.env.example` para `.env.local` e ajuste.

Com a API rodando em `http://localhost:3333` (passos no README do `mec-system-back`):

```bash
pnpm install
pnpm dev
pnpm lint && pnpm typecheck && pnpm test
```

### Teste de ponta a ponta

Precisa de uma API local com um banco só para testes, `APP_ORIGINS=http://localhost:3117` e um dono criado por `pnpm owner:create` com o usuário `dono`.

```bash
pnpm exec playwright install chromium   # uma vez
E2E_OWNER_PASSWORD=<senha do dono> pnpm e2e
```

## Publicar na Vercel

Publique a API antes. Variáveis do site:

| Variável | Valor |
|---|---|
| `API_URL` | Endereço da API, sem `/api` (ex.: `https://api.exemplo.com.br`). Sem ela, o site abre, mas nenhum dado carrega. |
| `PROXY_SECRET` | O mesmo segredo da API. Com ele, o site informa o endereço do visitante e o limite de tentativas de login vale por pessoa. |
| `NEXT_PUBLIC_SITE_URL` | Só com domínio próprio, para os links absolutos e o endereço dentro do QR code. |

Na API, `APP_ORIGINS` precisa listar o endereço do site. O endereço do visitante vem do cabeçalho `x-real-ip`, que a Vercel preenche; em outra hospedagem, garanta que o proxy da frente sobrescreve esse cabeçalho.
