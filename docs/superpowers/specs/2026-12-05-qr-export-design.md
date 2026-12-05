# Exportar o QR code em PDF

Data: 2026-12-05. Tamanho: mudança pequena, só no front. A API não muda.

## Intenção

O mecânico cola no carro um adesivo com o QR code. O cliente lê depois e vê o que foi feito. Hoje o botão Imprimir usa a impressão do navegador, que leva ao papel endereço, data e título, e não deixa escolher tamanho nem nome de arquivo.

## Objetivos

- Ao clicar em Imprimir, escolher entre **só o QR code** e **QR code e dados**.
- Só o QR code: nada além do código. Sem endereço, texto, título ou data.
- Escolher o tamanho do adesivo na hora, começando pelo da etiqueta de troca de óleo.
- Arquivo salvo com nome fácil de achar no computador.

## Fora do escopo

- Mudar o que o link abre: continua a ordem, como hoje.
- Mudar quando o QR aparece: só com a ordem finalizada.
- Baixar o QR como imagem.
- Conversar direto com impressora ou com programa de etiquetas.
- Logo no PDF (a logo fica só em ícones e na prévia de link).

## Caminhos considerados

| Caminho | Ganha | Perde |
|---|---|---|
| A. Tela própria com impressão do navegador | sem biblioteca nova | tamanho e nome dependem da janela de impressão |
| **B. Gerar o PDF no próprio app (escolhido)** | tamanho exato, nome garantido, nenhum texto do navegador | biblioteca nova, layout escrito em código |
| C. Só baixar a imagem do QR | simples | não resolve dados nem tamanho |

O B foi escolhido pelo dono do produto.

## Tela

O botão **Imprimir** do painel do QR abre o `Modal` que já existe:

```
Imprimir
[ Só QR code ] [ QR code e dados ]

Tamanho  4×4  5×5  5×7 (óleo)  6×6  5,5×4,5  7×6  10×10  Outro: __ × __ mm
Papel    Etiqueta avulsa | Folha A4 com linhas de corte
Cópias   1

        prévia na proporção escolhida

[ Baixar PDF ]  [ Imprimir ]
```

Tamanho, papel e cópias só aparecem em "Só QR code". "QR code e dados" é sempre A4. Na primeira vez vem marcado 5×7 cm (largura × altura), etiqueta avulsa, 1 cópia.

## PDF: só o QR code

- Etiqueta avulsa: a página tem exatamente a medida escolhida, uma por cópia.
- Folha A4: cópias em grade, com linhas de corte finas, em quantas folhas precisar.
- O código é um quadrado centrado no menor lado, desenhado em vetor, na cor grafite, sem fundo.
- Margem branca de 4 módulos e correção de erro nível Q, para aguentar risco e sol.
- Medida livre: de 30 a 200 mm por lado, de 1 a 100 cópias.

## PDF: QR code e dados (A4)

```
Nippon Drive                                  OS 0012
Rua P, 69 · Jardim Primavera · Coronel Fabriciano, MG
Segunda a sexta, 8h às 18h

Honda Civic 2019 · ABC1D23 · 45.000 km
Cliente: Pedro      Entrada: 01/12/2026

Relato do cliente
  ...

O que foi feito
  1. Título
     detalhes

Orçamento
  Item               Qtd     Unitário      Total
                                    Total  R$ ...

Aponte a câmera para ver as fotos            [QR]
```

- Passa para outra página quando não couber.
- **Nunca** leva custo ou margem, mesmo para quem pode ver.
- Sem fotos, vistoria, pertences ou telefone do cliente. Nenhum endereço de site escrito.
- Fonte padrão do PDF, que cobre os acentos do português.

## Nome do arquivo

`marca_modelo_primeironome_os_0012.pdf`, e `..._os_0012_qr.pdf` para só o QR. Minúsculas, sem acento, o resto vira `_`. Exemplo: `honda_civic_pedro_os_0012.pdf`.

## Endereço dentro do QR

O adesivo dura meses. Quando `NEXT_PUBLIC_SITE_URL` está definida, o QR usa esse endereço, mesmo que o mecânico tenha entrado por `www` ou por IP. Sem ela (desenvolvimento), usa o endereço aberto, como hoje.

## Restrições

- Biblioteca `jspdf` (MIT), carregada só quando o mecânico pede o PDF, com `pnpm audit` limpo. `pdf-lib` foi descartada por estar sem versão nova desde 2022.
- Mobile primeiro (390 px), claro e escuro, tokens do projeto.
- O botão antigo de impressão do navegador sai.

## Critérios de aceite

- Os dois PDFs saem com o nome acima.
- O PDF de só QR não contém nenhum texto, e a página tem a medida escolhida.
- O PDF de dados não contém custo.
- Testes de unidade para nome do arquivo, disposição na página e conteúdo do PDF; teste de ponta a ponta do download.
- Conferência manual: imprimir na impressora da oficina e ler com um celular.

## A critério de quem constrói

- Como o botão Imprimir envia o PDF à impressora em cada navegador. Onde não for possível, abre o PDF para imprimir por lá.
- Lembrar no aparelho o último tamanho, papel e cópias usados.
