# Vistoria de entrada e entrega

## Intenção

Registrar como o carro chegou e conferir como ele sai, com a concordância do cliente, para devolver igual e não haver disputa depois.

## Abordagens

| Aceite do cliente | Troca | Situação |
|---|---|---|
| Assinatura na tela, no balcão | Prova forte, exige o cliente presente | **Escolhida** |
| Confirmação pelo link ou pela área do cliente | Atende quem não espera, pode nunca acontecer | **Escolhida**, junto com a primeira |
| Só registro com fotos | Mais rápido, prova fraca | Descartada |

A vistoria pertence à **ordem de serviço**, não ao carro: o estado muda entre visitas.

## Regras

- Uma vistoria por ordem. Nasce no primeiro salvamento.
- Entrada: combustível, todos os itens respondidos (presente ou não), luzes do painel acesas, pertences deixados, observações, avarias (peça, tipo, nota) e fotos (frente, traseira, laterais, painel ou de uma avaria).
- Cada alteração soma 1 na revisão. O aceite informa a revisão vista: se mudou, é recusado.
- Aceite por assinatura (colhida pela equipe, com o nome de quem assinou) ou por confirmação do cliente no link ou na área dele (nome digitado).
- Depois do aceite a entrada não muda mais.
- Entrada só se altera com a ordem não concluída.
- Entrega: só com a ordem concluída. Combustível, itens, quilometragem, observações e avarias novas, encerrada com assinatura de quem recebe. Depois disso nada muda.
- A tela mostra as diferenças: item que veio e não voltou, combustível menor, avaria nova.
- Falta de vistoria não bloqueia a ordem; a ordem avisa que está pendente.
- Permissão `inspection.write`: dono, mecânico e atendente. Toda a equipe lê.
- Cliente e quem tem o link veem a vistoria da própria ordem. Nada de custo, nada de dados de outra pessoa.

## Entregas

1. API (`mec-system-back`): tabelas, migration, rotas, testes.
2. Front: dados no navegador (como o resto hoje), página de vistoria, conferência de entrega, visão do cliente com confirmação.

## Fora

Orçamento de avaria, PDF separado (a página imprime), assinatura com certificado digital, ligação do front com a API.

## Ajustes de 2026-12-04

- A tela da oficina é dividida em etapas, com a etapa no endereço (`?step=`). Entrada: checklist, avarias, fotos, aceite. Entrega: conferência, avarias novas, assinatura.
- O checklist de entrada confirma ou corrige a quilometragem, que continua guardada na ordem. Salvar o checklist de novo descarta a conferência de entrega anterior.
- `/inspections` lista a situação da vistoria de todas as ordens.
