# 🚚 Painel de Entregas — React + Node.js

Painel de entregas logísticas feito em **React** (frontend) e **Node.js** (API), reaproveitando o conjunto de dados do meu [projeto de análise logística](https://github.com/Ti31-o/Projeto-log-stico): **120 entregas fictícias** em 5 rotas a partir do Rio de Janeiro (São Paulo, Belo Horizonte, Vitória, Campinas e Juiz de Fora), entre janeiro e junho de 2026.

> **Transparência:** este é um **projeto de estudo**, feito para aprender React na prática. Não é um sistema em produção, não usa dados reais de empresa e não representa experiência profissional com React — representa estudo aplicado, com código e testes que qualquer pessoa pode rodar e conferir.

## O que o painel mostra

- **Cards de resumo**: total de entregas, custo total, percentual no prazo e custo por km — recalculados conforme os filtros.
- **Filtros**: por rota, por status (No prazo/Atrasada) e busca por cidade, veículo ou código da entrega.
- **Gráfico de barras** (feito com divs, sem biblioteca): custo total e atrasos por rota. Destaque dos dados: Vitória é a rota mais barata por km, mas a mais atrasada (11 de 20 entregas).
- **Tabela de entregas** com data, destino, veículo, distância, custo, prazo e selo de status.
- Se a API estiver offline, o frontend usa uma **amostra embutida** e avisa na tela.

## Stack

- **Backend**: Node.js puro (`node:http`), **sem nenhuma dependência** — endpoints JSON com CORS para desenvolvimento local.
- **Frontend**: React 18 + Vite, componentes funcionais e hooks.
- **Testes**: script Node que sobe a API numa porta de teste e confere os endpoints.

## Como rodar

Pré-requisito: Node.js 18+.

```bash
# 1) instalar dependências do frontend
npm install

# 2) terminal 1 — subir a API (porta 3001; mude com PORT=xxxx)
npm run api

# 3) terminal 2 — subir o frontend (http://localhost:5173)
npm run dev
```

O Vite faz proxy de `/api` para `http://localhost:3001`, então o frontend chama a API sem problema de CORS em desenvolvimento (a API também libera CORS para uso direto).

Para gerar a versão de produção do frontend: `npm run build`.
Para rodar os testes da API: `npm test`.

## Endpoints da API

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/entregas` | Lista de entregas. Filtros: `?rota=R1`, `?status=Atrasada`, `?busca=vitória` (combináveis) |
| GET | `/api/resumo` | Totais: entregas, custo total, distância, % no prazo, custo/km (aceita os mesmos filtros) |
| GET | `/api/rotas` | Agregados por rota: entregas, custo, atrasos, % no prazo, custo/km |

Exemplo: `GET http://localhost:3001/api/resumo` → custo total de R$ 92.746,64, 79,2% no prazo, R$ 1,98/km.

## Estrutura

```
painel-entregas-react/
├── backend/
│   ├── server.js      # API Node puro (node:http)
│   └── dados.json     # 120 entregas + 5 rotas (dados fictícios)
├── frontend/
│   ├── index.html
│   └── src/
│       ├── App.jsx                    # estado, fetch e filtros
│       ├── components/
│       │   ├── CardsResumo.jsx
│       │   ├── Filtros.jsx
│       │   ├── GraficoRotas.jsx
│       │   └── TabelaEntregas.jsx
│       └── data/amostra.json          # fallback se a API estiver offline
├── testes.js          # 12 conferências dos endpoints
└── vite.config.js
```

## Conceitos que pratiquei

- **Componentes** funcionais e **props** (cards, filtros, gráfico e tabela separados).
- **Hooks**: `useState` para filtros e dados, `useEffect` para buscar na API ao abrir a página, `useMemo` para filtrar e resumir sem recalcular à toa.
- **Fetch** com tratamento de erro e fallback para dados embutidos.
- **Renderização de listas** com `map` e `key`, formatação de moeda/data com `Intl`.
- **API REST** com Node puro: rotas, query params, JSON, CORS e códigos HTTP (404/405).
- **Testes** automatizados conferindo contagens e totais conhecidos do conjunto de dados.

## Limitações (honestas)

- Dados fictícios e fixos em JSON — sem banco de dados, sem cadastro/edição de entregas.
- Sem autenticação; pensado para rodar localmente como estudo.
- O gráfico é simples de propósito (divs), sem biblioteca de charts.
