# Compartilhamento e aprovação do orçamento

Data: 2026-12-17. Repositórios: `mec-system-front` e `mec-system-back`.

Trechos marcados com **(proposta)** foram decididos na escrita e podem ser corrigidos. O restante foi pedido ou escolhido na conversa.

## Intenção

O mecânico entrega o orçamento ao cliente por PDF ou por link. O cliente lê numa tela própria, entende cada item sem ajuda e, se quiser, aprova ali mesmo.

## Objetivos

- PDF bem acabado, com peças e mão de obra detalhadas.
- Link para uma tela de leitura do orçamento, com botão de aprovação.
- Leitura fácil, cada item identificável.
- Design system do projeto, com acabamento no nível de grandes produtos.

## Fora do escopo (proposta)

- Botão de recusar, comentários ou aprovação parcial por item.
- Aviso ao mecânico (push, e-mail, WhatsApp) e marca de aprovação na lista de ordens ou no painel.
- Desconto, imposto, validade do orçamento e pagamento.
- Histórico de versões ou de aprovações anteriores.

Anti-objetivos: custo ou margem aparecerem para o cliente; o cliente aprovar um valor diferente do que está vendo; um segundo sistema de orçamento ao lado do atual.

## O que já existe

- Itens do orçamento (`quote_items`): descrição, tipo `part` ou `labor`, quantidade, preço e custo, em centavos.
- Tela pública `/track/[token]/quote` e tela logada `/customer/orders/[id]/quote`, ambas com `ClientQuote`.
- `toClientOrder` copia campo por campo, sem custo.
- O link e o QR só aparecem para o mecânico com a ordem finalizada (`QrPanel`), tarde demais para orçamento.
- A vistoria já tem aceite do cliente por link, com nome e número de revisão. A aprovação segue o mesmo padrão.
- `jspdf` instalado; `sheetPdf.ts` já desenha uma folha A4 com itens.

## Abordagens

Sobre o efeito de aprovar:

| Abordagem | Ganho | Custo |
|---|---|---|
| **A. Só registra a aprovação** (escolhida) | Aprovar e começar ficam separados; a situação nunca mente sobre o carro | O mecânico dá um toque a mais para iniciar |
| B. Registra e muda para "Em execução" | Um toque a menos | O cliente pode ver o carro "em serviço" parado, esperando peça |

Descartado: botão que só abre o WhatsApp, porque não deixa registro e a oficina ainda não tem telefone cadastrado.

## Regras da aprovação (proposta)

- A ordem guarda três campos novos: `quoteRevision` (inteiro, começa em 0), `quoteApprovedAt` e `quoteApprovedBy`.
- Adicionar ou remover item soma 1 em `quoteRevision` e apaga a aprovação.
- O cliente envia `{ name, revision }`. A API aprova somente se: a ordem está em `awaitingApproval`, há pelo menos um item, ainda não há aprovação e a revisão é a atual. Caso contrário, responde 409 com mensagem em português. Nome de 2 a 80 caracteres.
- A verificação e a escrita acontecem com a ordem travada (`OrdersService.locked`).
- Mudar a situação da ordem não apaga a aprovação; só mudança de item apaga.
- Ordens existentes ficam sem aprovação.

## API

- `POST /api/track/:token/quote/approve` (pública) e `POST /api/me/orders/:id/quote/approve` (cliente logado), resposta 204.
- A visão do cliente e o detalhe da ordem passam a trazer `quote: { revision, approvedAt, approvedBy }`.
- A visão do cliente passa a trazer `customerFirstName`, somente o primeiro nome **(proposta)**: quem tiver o link verá esse nome.
- Uma migração com as três colunas. Atualizar a tabela de rotas dos testes e a documentação do Swagger.

## Tela do cliente

A mesma tela para link e área logada.

```
NIPPON DRIVE
Orçamento · OS 0042
Olá, João. Honda Civic 2018 [ABC1D23] · entrada 15/12/2026

Peças                        R$ 480,00
  Pastilha de freio   2 × 150,00   300,00
  Disco de freio      1 × 180,00   180,00
Mão de obra                  R$ 200,00
  Troca de freios     1 × 200,00   200,00

Total                        R$ 680,00

Seu nome [__________]
[ Aprovar orçamento ]
Baixar PDF
Endereço e horários da oficina
```

- Grupos vazios não aparecem.
- Área de aprovação conforme o estado: em `awaitingApproval` sem aprovação, o formulário; aprovado, "Aprovado por João em 17/12/2026"; nos demais, nada.
- Se a revisão mudou enquanto o cliente lia, a tela recarrega os itens e mostra o aviso de conferir de novo.
- Celular primeiro (390px), temas claro e escuro, só tokens semânticos, animação em CSS, `prefers-reduced-motion`, WCAG 2.2 AA.
- Na tela da ordem (`ClientOrderView`), o texto de `awaitingApproval` passa a convidar a aprovar, ou informa que já foi aprovado.

## Tela do mecânico

Na aba Orçamento, quando há itens, um bloco de compartilhamento:

- **Enviar link**: menu nativo de compartilhar (`navigator.share`); sem suporte, copia o link. O link também fica visível num campo, porque em HTTP pela rede local as duas funções faltam **(proposta)**.
- **Baixar PDF** e **Ver como o cliente**.
- Com a ordem em `open`, avisar que o cliente só aprova em "Aguardando aprovação" e oferecer o botão "Enviar para aprovação" ali **(proposta)**.
- Com aprovação registrada: "Aprovado por João em 17/12" e o aviso de que mudar itens anula a aprovação. Para aprovar de novo, a ordem volta para "Aguardando aprovação".

## PDF (proposta)

- Gerado no navegador com `jspdf`, carregado sob demanda, como o PDF atual. Mesmo arquivo para mecânico e cliente.
- A4: nome da oficina (sem logo), endereço e horários; número da OS e data de emissão; primeiro nome, carro, placa e quilometragem; peças e mão de obra com quantidade, unitário, total e subtotal; total em destaque; aprovação, se houver; link clicável do orçamento.
- Vermelho da marca só como destaque, texto grafite, Helvetica embutida (as fontes da marca ainda são provisórias).
- Orçamento longo quebra de página sem separar título do primeiro item.
- A função recebe um tipo sem campos de custo.
- Os utilitários de desenho de `sheetPdf.ts` vão para `src/shared`, porque uma feature não importa outra.
- Nome do arquivo: `marca_modelo_nome_orcamento_os_0042.pdf`.

## Testes

- API: aprova; recusa revisão antiga, situação errada, orçamento vazio e segunda aprovação; mudar item apaga a aprovação; a visão do cliente continua sem custo.
- Front: agrupamento e subtotais; os três estados da área de aprovação; o PDF contém itens e total e não contém custo.

## Publicação

A API (com a migração) precisa subir antes do front.

## Fica a critério de quem constrói

Divisão dos componentes, espaçamentos, hierarquia visual dentro do design system e textos secundários.
