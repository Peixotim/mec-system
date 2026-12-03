# Design system Nippon Drive

Substitui a direção visual de `2026-12-03-redesign-nippon-drive-design.md` (cores e regras de marca continuam valendo). Nasce do estudo de três projetos do mesmo autor: Komadi, BreakFlow e Tabakinho. O conteúdo deles é outro (restaurante, equipe, loja); o que vem para cá é o visual e o sistema.

## Intenção

O sistema da oficina precisa ter alma: tipografia com peso, números que contam uma história, movimento que responde ao toque. Nada de painel genérico de IA. É a fundação do produto final.

## O que vem de cada um

| Origem | O que pegamos |
| --- | --- |
| **Komadi** | Linguagem visual. Tipografia pesada com tracking negativo. Rótulos em caixa alta em Sora. Campos preenchidos com ícone à esquerda e rótulo acima. Botão de ação com seta e sombra na cor da marca. Item ativo do menu como pílula de tinta que desliza. Cartões que sobem no hover com sombra em três camadas. Indicadores em que o "órgão de baixo" muda com a métrica (medidor, linha de tendência, texto). Número que sobe até o valor. Chips de estado sempre com ícone. Barra inferior flutuante no celular. Login meio a meio com ondas animadas na cor da marca. |
| **BreakFlow** | Composição. Menu lateral como ilha flutuante de vidro, descolada da borda. Cabeçalho com saudação. Ação principal no topo do menu. Cartão de vidro sobre o painel de marca do login. Medidor em anel. Ícone em ladrilho com variação em pílula. |
| **Tabakinho** | Engenharia. CSS primeiro, sem biblioteca de animação. Molas como `linear()`. `<dialog>` nativo. Tokens semânticos. Abas que deslizam com variável CSS. Testes de comportamento. |

## Decisões

- **Sem framer-motion** (decisão de engenharia). Komadi e BreakFlow usam; aqui tudo sai em CSS: transições, `linear()`, `@keyframes`, variáveis CSS para posição. JavaScript só onde CSS não alcança (número que sobe, barra que some ao rolar).
- **Fontes (provisório, dono vai escolher):** Bricolage Grotesque nos títulos e números grandes; Sora no texto e nos rótulos. Trocar é uma linha em `layout.tsx` e uma em `globals.css` (`--font-display`, `--font-sans`, `--font-label`). Opções em aberto: Bricolage + Sora, Plus Jakarta Sans + Sora (Komadi), Bricolage + Instrument Sans (Tabakinho).
- **Cores:** as da marca, sem mudança: vermelho `#E8121C` para ação; claro em cinza-gelo, escuro em grafite; nunca branco ou preto puros. Vermelho em no máximo 10% da tela: botão principal, foco, ponto final dos títulos.
- **Tinta:** o item ativo do menu e o filtro ativo usam a cor do texto como fundo (pílula escura no claro, clara no escuro). O vermelho fica livre para a ação.
- **Ponto vermelho:** o ponto final dos títulos grandes é vermelho. É o único aceno à bandeira; sem logo e sem sol.
- **Gradiente:** permitido só nas ondas do painel de marca do login. No resto, cor sólida.
- **Contraste:** WCAG 2.2 AA continua. Diferente do Komadi, rótulos e textos de apoio não usam opacidade baixa, e o contorno dos campos mantém 3:1.

## Fundação

- Corpo com peso 500 e tracking -0.01em. Títulos em 800 com tracking de -0.03em a -0.05em.
- Rótulo (`kicker`): Sora 11px, 700, caixa alta, tracking 0.12em, cor secundária.
- Raios: 10 (itens internos), 14 (controles pequenos), 18 (campos, botões, cartões), 24 (folhas), 28 (ilha do menu), cheio (pílulas).
- Controles: 44 (padrão), 56 (campos e botão principal no desktop), 64 (campos e botão principal no celular).
- Molas: `--spring-soft` (abas, botões, pílula do menu) e `--spring-stamp` (impacto), em `linear()`. Saída `--ease-out-quint` `cubic-bezier(0.16, 1, 0.3, 1)` para entradas.
- Sombras: `shadow-card` nas superfícies; `shadow-action` (vermelho, 28%) só no botão principal e no botão flutuante.

## Componentes

- **Campo** (`TextField`, `TextArea`): rótulo `kicker` acima que fica vermelho com o foco, caixa preenchida, ícone opcional à esquerda, conteúdo opcional à direita.
- **Senha:** o olho fecha e abre desenhado (pálpebra achata, íris some, risco se desenha), em CSS.
- **Botão de envio:** seta à direita; enquanto envia, o rótulo troca por "girando + texto" deslizando.
- **Abas de acesso:** Oficina, Cliente e Sobre com ícone, pílula deslizante. Em telas de 320px ficam só os nomes.
- **Página da oficina (`/`):** título grande, "Acompanhar meu carro" e "Como chegar", cartão de horários com o dia de hoje marcado e o aviso de aberto ou fechado, cartão de tinta com o endereço. No computador, texto e horários lado a lado e o endereço embaixo.
- **Marca fora das telas:** o logo aparece só no ícone da aba, no ícone do aplicativo e na imagem de compartilhamento.
- **Menu (desktop):** ilha de vidro fixa a 16px das bordas. Em cima, "Nova ordem" em vermelho. No meio, os destinos com a pílula de tinta deslizando. Embaixo, tema e sair mais discretos, e o nome da oficina como âncora.
- **Menu (celular):** barra flutuante de vidro com os destinos e, ao lado, o botão vermelho de nova OS (padrão de barra do iOS atual). Some ao rolar para baixo e volta ao subir.
- **Placa:** etiqueta no padrão Mercosul (faixa azul) em cartões, listas e cabeçalhos. Na nova ordem, o campo da placa é a própria placa.
- **Chips de estado:** sempre com ícone (aberta, aguardando, em execução, concluída; em serviço, pronto, sem ordens).
- **Cartão de OS:** placa e chip em cima, veículo e cliente no meio, medidor das quatro etapas, número, idade e valor embaixo. Sobe no hover.
- **Painel:** saudação com data. Faturamento do mês em cartão de tinta com número que sobe, variação contra o mês anterior, linha das últimas entregas (só com três ou mais), margem e ticket médio. Pátio em anel com as três etapas e aviso da aprovação mais antiga.
- **Listas:** busca com ícone e botão de tinta, filtros em pílula com contagem, alternância cartões e lista (lista a partir de 640px).
- **Ordem de serviço:** abas Serviços e Orçamento com pílula deslizante; coluna lateral com andamento, relato e QR. Serviços numerados, fotos de antes e depois com área tracejada para enviar. Orçamento com total em cartão de tinta e barra de margem.
- **Modal** (`Modal`, sobre `<dialog>`): folha que sobe do rodapé no celular e janela central a partir de 640px, com o fundo desfocado. Cabeçalho com ícone em ladrilho, foco no primeiro campo, fecha ao salvar, no X, no Esc ou tocando fora. Usado em registrar serviço, adicionar item, novo cliente, edições e acessos.
- **Seleção** (`SelectMenu`): botão com o ícone e a cor da opção, lista própria com marca na atual, setas e Esc no teclado. Para escolhas curtas dentro de formulário, cartões de rádio (`ChoiceField`).
- **Andamento:** botão principal que leva à próxima etapa em um toque (enviar para aprovação, iniciar, finalizar com confirmação). A seleção fica abaixo para voltar ou pular.
- **Equipe e papéis:** aba só do dono, cartões com avatar, usuário e selo do papel. Menu, botões e valores aparecem conforme o papel; o nome e o papel de quem entrou ficam junto do nome da oficina.
- **Telas do cliente final:** casca estreita com cabeçalho de vidro (nome da oficina e tema). Na ordem, cartão do próximo passo em linguagem de cliente (carro recebido, orçamento pronto, em serviço, pronto para buscar) com o medidor de etapas, total do orçamento em cartão de tinta, relato e serviços numerados com fotos. Área logada com saudação pelo primeiro nome e cartões de OS por carro. No computador a casca abre até 64rem: carros lado a lado; na ordem, andamento, total e relato fixos à esquerda e serviços à direita; no orçamento, total fixo ao lado dos itens. No celular fica a coluna única.
- **Código de acesso:** seis casas sobre um único campo nativo (colar, apagar e teclado numérico funcionam). Um olho mostra os números para conferência. A casa ativa sobe, o ponto entra com a mola de impacto, as casas tremem quando o acesso é recusado e o botão fica apagado até o formulário estar completo. Inspirado no PIN do colaborador do Komadi. O cliente entra com celular e código; o mecânico escolhe o código ou deixa sortear, e vê na ficha do cliente.
- **Telas de cadastro:** coluna única centralizada na área de conteúdo.
- **Login:** desktop meio a meio, ondas vermelhas animadas à esquerda com cartão de vidro; formulário à direita. Celular só o formulário. Trocar entre Oficina e Cliente troca o título e move as ondas.

## Entregas

1. Fundação, campos, botões, login e menu. Feita.
2. Painel: saudação, faturamento em destaque, indicadores com órgão próprio, número que sobe. Feita.
3. Listas: cartões com chip de estado, filtros em pílula, alternância cartões e lista. Feita.
4. Ordem de serviço, orçamento, fichas de cliente e veículo, formulários. Feita.
5. Telas do cliente final. Feita.

Cada entrega passa pelo dono antes da próxima.
