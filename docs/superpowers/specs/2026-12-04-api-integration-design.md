# Integração do site com a API

## Objetivo

Tirar os dados do navegador e usar a API (`mec-system-back`), para que a oficina, o cliente e o link do QR code vejam a mesma coisa em qualquer aparelho. A API ainda não está publicada, então a mudança fica pronta em uma pull request e só entra na `main` depois da publicação.

## Fora do escopo

- Publicar a API e cadastrar variáveis na hospedagem.
- Migrar o que está salvo no navegador: eram dados de exemplo.
- Funções novas de tela.

## Caminhos considerados

| Caminho | Prós e contras |
|---|---|
| Navegador chama a API direto | Simples, mas exige CORS e cookies entre domínios, e a API não saberia o endereço do visitante com segurança. |
| Telas no servidor buscando a API | Menos código no navegador, mas o site teria de repassar e renovar cookies em cada página e reescrever todas as telas. |
| **Proxy do Next em `/api` e telas buscando no navegador (escolhido)** | Cookies no domínio do site, sem CORS, o segredo do proxy fica no servidor e as telas mudam pouco. É o caminho previsto em `docs/deploy.md` da API. |

## Como funciona

- `src/proxy.ts` reescreve `/api/*` para `API_URL`. Descarta `x-proxy-secret` e `x-visitor-ip` que cheguem de fora e, havendo `PROXY_SECRET`, envia os do servidor.
- `shared/api/client.ts` faz as chamadas e transforma `{ "error": "..." }` na mensagem das telas. No `401`, renova a sessão uma única vez para todas as chamadas em andamento e repete.
- `shared/api/resource.ts` carrega cada endereço uma vez, divide a resposta entre quem pede e recarrega o que está na tela depois de uma mudança, ao entrar ou sair e quando a janela volta ao foco. Sem dependência nova.
- A sessão vem de `GET auth/me`. Permissão, validação e custo são decididos na API; o site só deixa de mostrar o que o papel não pode.
- Fotos e assinaturas são endereços da API, buscados pelo navegador com o cookie.

## O que saiu

O banco no navegador, o exemplo inicial, as fotos em IndexedDB, as senhas conferidas no navegador, o aviso de demonstração, `pnpm demo` e a dependência `zod`.

## Mudança na API

A lista e o detalhe das ordens passam a trazer `inspection` (aceite, entrega e quantidade de avarias e fotos), usado pela página de vistorias. Pull request separada no `mec-system-back`, que entra primeiro.

## Testes

- Unitários: chamadas e renovação de sessão, proxy, etapas e comparação da vistoria, componentes existentes.
- Ponta a ponta contra a API local: ordem completa com fotos, vistoria e assinaturas; cliente em outro aparelho sem ver custo; aceite pelo link; papel de mecânico.

## Para publicar

1. Publicar a API (com a pull request dela já na `main`).
2. Cadastrar `API_URL` e `PROXY_SECRET` no site e `APP_ORIGINS` e `PROXY_SECRET` na API.
3. Entrar com o dono criado na API e criar os acessos da equipe.
4. Aceitar a pull request do site.
