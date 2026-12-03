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

- **Campo** (`TextField`, `SelectField`, `TextArea`): rótulo `kicker` acima que fica vermelho com o foco, caixa preenchida, ícone opcional à esquerda, conteúdo opcional à direita.
- **Senha:** o olho fecha e abre desenhado (pálpebra achata, íris some, risco se desenha), em CSS.
- **Botão de envio:** seta à direita; enquanto envia, o rótulo troca por "girando + texto" deslizando.
- **Abas de acesso:** Oficina e Cliente com ícone, pílula deslizante.
- **Menu (desktop):** ilha de vidro fixa a 16px das bordas. Em cima, "Nova ordem" em vermelho. No meio, os destinos com a pílula de tinta deslizando. Embaixo, tema e sair mais discretos, e o nome da oficina como âncora.
- **Menu (celular):** barra flutuante de vidro com os destinos e, ao lado, o botão vermelho de nova OS (padrão de barra do iOS atual). Some ao rolar para baixo e volta ao subir.
- **Login:** desktop meio a meio, ondas vermelhas animadas à esquerda com cartão de vidro; formulário à direita. Celular só o formulário. Trocar entre Oficina e Cliente desliza a pílula, troca o título e move as ondas.

## Entregas

1. Fundação, campos, botões, login e menu. ← esta
2. Painel: saudação, faturamento em destaque, indicadores com órgão próprio, número que sobe.
3. Listas: cartões com chip de estado, filtros em pílula, alternância cartões e lista.
4. Ordem de serviço, orçamento e ficha do cliente.
5. Telas do cliente final.

Cada entrega passa pelo dono antes da próxima.
