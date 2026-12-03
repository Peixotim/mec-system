# Protótipo navegável do sistema da oficina

Data: 2026-12-03. Status: aprovado em 2026-12-03.

Legenda: **(decidido)** escolhido pelo dono do produto; **(proposta)** escolha da engenharia, válida até alguém contestar.

## 1. Intenção

O mecânico que cuida do carro do dono do produto pediu um sistema para a oficina. Este protótipo existe para ele ver e entender o fluxo completo e dar retorno antes do sistema real.

Fluxo (decidido): o mecânico entra, cadastra cliente e veículo, abre uma ordem de serviço (OS), documenta os serviços com fotos de antes e depois, monta o orçamento e finaliza. A finalização muda a situação do veículo e gera um QR code que o cliente escaneia para ver o que foi feito. O cliente também pode entrar e ver o histórico.

## 2. Objetivos, não objetivos e anti-objetivos

Objetivos:
- Demonstração real entre dois aparelhos: criar a OS em um, escanear o QR com outro.
- Celular primeiro (cerca de 90% do uso), desktop igualmente cuidado.
- Cara de sistema corporativo, nos temas claro e escuro, navegação óbvia.
- Código reaproveitável quando o back em NestJS chegar.

Não objetivos: várias oficinas, pagamento, estoque, nota fiscal, envio de WhatsApp, SMS ou e-mail, aprovação de orçamento pelo cliente **(proposta)**, PDF, deploy público, outros idiomas.

Anti-objetivos (falhamos mesmo que funcione):
- Custo interno chegar ao navegador do cliente.
- Interface com cara de modelo pronto ou gerado: gradientes decorativos, emoji, enfeites sem função.
- O mecânico precisar de muitos passos para abrir uma OS ou anexar uma foto.

## 3. Restrições

- Replica o padrão do Tabakinho (README como system design, `features/` e `shared/`), derivado do Aperam COE Design System (decidido).
- Sem roxo (decidido).
- Segue o modern-web-guidance (decidido). Antes de cada tela, consultar o guia correspondente.
- Interface em português do Brasil; código e commits em inglês.
- Produto novo, sem ligação com o mecUp, uma oficina só (decidido). Back futuro: NestJS e PostgreSQL.

## 4. Abordagens

| Opção | Troca | Situação |
| --- | --- | --- |
| A. Next.js com Server Actions, dados em arquivo JSON e fotos em disco, atrás de repositórios | Funciona entre aparelhos e com foto real; não persiste em hospedagem sem disco | **Escolhida (decidido)** |
| B. Só front, dados no navegador | Publica fácil, mas o QR não mostra em outro aparelho o que foi criado | Descartada |
| C. NestJS, PostgreSQL e storage desde já | Quase o sistema real, mas demora e o retorno do mecânico pode mudar o modelo | Depois do retorno |

## 5. Quem usa e telas

Endereços em português **(proposta)**.

Mecânico (exige login):

| Rota | Tela |
| --- | --- |
| `/entrar` | Login |
| `/painel` | Contadores (abertas, aguardando, em execução, faturado no mês), OS ativas, busca por placa, "Nova ordem" |
| `/ordens` | Lista com filtro por situação e busca |
| `/ordens/nova` | Digita a placa; se existe, escolhe; se não, cadastra cliente e veículo ali mesmo; descreve o problema e quilometragem |
| `/ordens/[id]` | Abas Serviços (com fotos antes e depois) e Orçamento; situação; Finalizar, Reabrir, QR code |
| `/clientes`, `/clientes/novo`, `/clientes/[id]` | Cadastro, edição, veículos do cliente |
| `/veiculos/novo`, `/veiculos/[id]` | Cadastro, edição, situação e histórico do veículo |

Cliente:

| Rota | Tela |
| --- | --- |
| `/os/[token]` | Aberta pelo QR, sem login: veículo, serviços, fotos |
| `/os/[token]/orcamento` | Orçamento sem custos |
| `/cliente/entrar` | Placa e celular (decidido) |
| `/cliente` | Todos os veículos do cliente e o histórico de OS **(proposta)** |
| `/cliente/ordens/[id]` e `/cliente/ordens/[id]/orcamento` | Mesmas visões do QR, para quem entrou |

A raiz `/` oferece as duas entradas: "Sou cliente" em destaque, "Acesso da oficina" abaixo **(proposta)**.

Navegação **(proposta)**: no celular, barra inferior (Painel, Ordens, Nova, Clientes) e botão principal na zona do polegar; no desktop, menu lateral e tabelas densas. Cliente não tem menu: uma coluna, leitura de cima para baixo.

## 6. Regras

- Situação da OS **(proposta)**: Aberta, Aguardando aprovação, Em execução, Concluída. O mecânico muda à mão. Concluída fica somente leitura; "Reabrir" volta para Em execução.
- Situação do veículo é calculada, nunca gravada: com OS não concluída, "Em serviço"; senão, havendo OS concluída, "Pronto"; sem OS, "Sem ordens".
- QR code existe só em OS concluída. Aponta para `/os/[token]`, token aleatório (`crypto.randomUUID`). Reaberta, o link continua válido e mostra a situação atual.
- Serviços documentados (título, descrição, fotos antes e depois) e itens do orçamento (descrição, peça ou mão de obra, quantidade, preço, custo) são listas separadas **(proposta)**.
- O cliente vê preço e total. O mecânico vê também custo e margem. A visão do cliente é montada no servidor por uma função que copia só os campos permitidos; nenhum tipo do cliente tem custo.
- Valores em centavos inteiros; datas e moeda com `Intl` em `pt-BR`.
- Placa nos formatos `ABC1234` e `ABC1D23`, única. Celular com DDD, 10 ou 11 dígitos.
- Mecânico pode editar cliente e veículo e remover serviços, fotos e itens de OS não concluída. Não há exclusão de cliente, veículo ou OS.

## 7. Arquitetura

Next.js 16 (App Router), React 19, TypeScript strict, Tailwind CSS 4, zod, `lucide-react`, `qrcode`, Vitest, Playwright, pnpm, commitlint com husky.

```
src/
  app/                rotas finas: buscam dados e compõem
  features/
    auth/             sessão do mecânico e do cliente
    customers/        clientes
    vehicles/         veículos
    orders/           OS, serviços, fotos, QR
    quotes/           orçamento
  shared/
    ui/               design system
    theme/
    data/             repositórios, arquivo JSON, fotos, modelo, visão do cliente
    lib/
data/                 db.json e uploads, fora do git
```

- `app` importa `features` e `shared`; uma feature não importa outra; `shared` não importa `features`. Verificado por lint.
- Leitura em Server Components, escrita em Server Actions com validação zod. Toda action e rota confere a sessão no servidor.
- `shared/data` é o único código que sabe onde os dados moram. O NestJS substitui essa camada.
- Gravação serializada em um processo e troca atômica do arquivo.
- Sem `db.json`, o app cria dados de exemplo fictícios. Fotos de exemplo são placeholders rotulados "foto de exemplo". Apagar `data/` zera.

### Acesso

- Mecânico: um usuário, credenciais em `.env.local`; cookie `httpOnly` assinado com HMAC.
- Cliente: placa e celular. É um acesso fraco por escolha do produto: quem sabe os dois vê o histórico. Mitigação: mensagem de erro genérica e limite de 5 tentativas por 15 minutos. Rever antes do sistema real.
- QR: quem tem o link vê aquela OS, sem custos e sem celular do cliente.

### Fotos

- `<input type="file" accept="image/*">`, câmera ou galeria.
- Redimensionadas no navegador para no máximo 1600px antes do envio.
- Servidor aceita JPEG, PNG e WebP conferidos pelos bytes, até 5 MB, com nome aleatório.
- Servidas por rota própria; o nome aleatório é a proteção no protótipo.
- Storage do sistema real: compatível com S3, sugestão Cloudflare R2 **(proposta, decidir depois)**.

### Demonstração

`pnpm demo` faz o build e sobe na rede local. O mecânico abre pelo IP do notebook; o QR usa o endereço da requisição. Aberto por `localhost`, a tela do QR avisa que outro aparelho não vai conseguir abrir.

## 8. Design

Maquetes aprovadas em `.superpowers/brainstorm/` (paleta e tipografia).

- Fontes (decidido): Bricolage Grotesque para títulos de 22px ou mais e números grandes; Instrument Sans na interface. Via `next/font`. `tabular-nums` em placas, valores e números de OS. Campos com 16px ou mais.
- Cor (decidido, azul cobalto):

| Token | Claro | Escuro |
| --- | --- | --- |
| `bg-page` | `#F8F8F8` | `#111111` |
| `bg-surface` | `#FFFFFF` | `#1C1C1C` |
| `bg-subtle` | `#F2F2F2` | `#2C2C2C` |
| `text-primary` | `#111111` | `#F8F8F8` |
| `text-secondary` | `#545454` | `#A3A3A3` |
| `border-subtle` | `#E6E6E6` | `#2C2C2C` |
| `border-control` | `#737373` | `#737373` |
| `action-primary` | `#1D4ED8` | `#2563EB` |
| `on-action-primary` | `#FFFFFF` | `#FFFFFF` |
| `text-link` | `#1D4ED8` | `#8AB4FF` |
| `action-subtle` / texto | `#EAF1FF` / `#1E3A8A` | `#0F1F45` / `#CFE0FF` |
| aviso fundo / texto | `#FFF4DD` / `#8A5300` | `#3A2A05` / `#FFCF7A` |
| sucesso fundo / texto | `#E5F6EE` / `#14653F` | `#0B2F20` / `#7BE0AE` |
| erro texto | `#C4252B` | `#FF8A80` |

- Forma do COE: grade de 4px, controles 36/44/52, raios 8/12/20, sombra só no que flutua.
- Corporativo: linhas finas, hierarquia por tipo e espaço, tabelas no desktop, listas no celular.
- Status sempre com palavra. Alvos de toque de 44px ou mais. WCAG 2.2 AA.
- Tema segue o sistema até o usuário escolher; sem piscar na carga.
- Movimento discreto (140 a 240ms), respeitando `prefers-reduced-motion`.
- Toda tela tem estado vazio, carregando e erro, com texto que diz o próximo passo.
- Nome da oficina vem de uma constante; provisório "Oficina" até o mecânico dizer o nome.

## 9. Qualidade e convenções

- `AGENTS.md` com as regras e `CLAUDE.md` apontando para ele. `README.md` vira o system design vivo.
- Comentários só quando o porquê não é óbvio.
- Um commit por arquivo, Conventional Commits em inglês, sem qualquer menção a IA (decidido).
- Clean Code, SOLID e YAGNI. Sem `any`, sem código morto.
- Vitest nas regras: visão do cliente sem custo, totais, situação do veículo, validações, sessão, limite de tentativas, upload.
- Um Playwright do fluxo principal em 390px: abrir OS, anexar foto, finalizar, abrir o link do QR.

## 10. Fica a critério de quem implementa

Divisão de componentes, textos de interface, ícones, dados de exemplo e layout fino das telas dentro das regras acima.
