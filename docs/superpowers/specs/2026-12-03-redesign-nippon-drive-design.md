# Redesign: Nippon Drive

Data: 2026-12-03. Status: aprovado em conversa; ajustes acontecem a cada entrega.

## Intenção

O protótipo funciona, mas não tem identidade, movimento nem padrão. Este redesign vira a base do sistema final da oficina Nippon Drive. O sistema é só desta oficina: expandir para outras oficinas será outro projeto.

## Decisões

- Marca: cores do logo da Nippon Drive, sem logo nas telas.
- Estética inspirada na Apple: caixas pequenas e encorpadas, cantos levemente arredondados, molas suaves, cor só onde importa. Referências: widgets do iOS, listas agrupadas dos Ajustes, anéis do Fitness, materiais com vidro fosco.
- Claro: branco e vermelho. Escuro: grafite e vermelho. Nunca `#FFFFFF` nem `#000000` puros.
- Fonte Inter.
- Login: no desktop, meio a meio (cor sólida à esquerda, campos à direita); no celular, só os campos, grandes. Abas Oficina e Sou cliente. Sem a bola que brilha.
- Painel: menu lateral de vidro, saudação com data, widgets quadrados, widgets largos de faturamento e próxima entrega, "Na oficina agora" em lista ou cartões. No celular, barra de abas flutuante e botão de nova ordem.
- Escuro funciona desde já; acabamento fino fica para depois.

## Cores

| Token | Claro | Escuro |
| --- | --- | --- |
| Fundo | `#F2F2F4` | `#141416` |
| Superfície | `#FCFCFD` | `#1E1E21` |
| Preenchimento | `#E9E9EC` | `#2F2F33` |
| Linha | `#E2E2E6` | `#2C2C30` |
| Texto | `#1D1D1F` | `#F2F2F4` |
| Texto de apoio | `#68686E` | `#A1A1A8` |
| Ação (preenchimento) | `#E8121C` | `#E8121C` |
| Texto e link vermelho | `#C70F18` | `#FF6B70` |

Status: aberta azul, aguardando laranja, em execução vermelho suave, concluída verde. Sempre com palavra.

## Forma e movimento

- Controles 44, 52 e 56px; campos de login 64px. Raios 10, 14, 18 e 20px.
- Mola `cubic-bezier(.34,1.56,.64,1)` para posição e escala; tocar encolhe para 97%.
- Tudo respeita `prefers-reduced-motion`.

## Ordem de entrega

1. Base (cores, fonte, componentes) e login.
2. Menu e estrutura.
3. Painel.
4. Listas em lista e cartões.
5. Ordem de serviço e clientes.
6. Responsivo interno no celular.
