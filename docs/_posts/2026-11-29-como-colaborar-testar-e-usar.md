---
title: "Como colaborar, testar e usar a Calculadora RTC Node"
slug: como-colaborar-testar-e-usar
description: Guia prático para usar a API e o frontend da calculadora RTC em Node.js, executar a suíte de testes e contribuir novos pacotes de migração a partir do projeto Java.
date: 2026-11-29 10:00:00 -0300
last_modified_at: 2026-11-29 10:00:00 -0300
topic: Colaboração e testes
series_order: 5
---

![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Como%20Colaborar&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.rtc_como-colaborar-testar-e-usar)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/RapportTecnologia/AgenticSpace)](https://github.com/RapportTecnologia/AgenticSpace/issues)

Este guia explica como **usar** a calculadora RTC em Node.js, como **testar** o
que já foi portado e como **colaborar** com novos pacotes de migração a partir
do projeto Java da Receita Federal/SERPRO. O port é incremental e de
homologação: cada pacote preserva as regras fiscais do Java no trecho migrado,
sem alegar paridade integral.

<details class="rtc-article-toc" markdown="1">
<summary>Neste artigo</summary>

* Sumário
{:toc}

</details>

## Visão geral do monorepo

O repositório raiz
[calculadora-rtc-regime-regular-node](https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node)
reúne dois submódulos Git independentes — não há workspace npm:

| Pasta | Repositório | Conteúdo |
|---|---|---|
| `backend/` | `calculadora-rtc-regime-regular-node-backend` | API Fetch (Request → Response), domínio fiscal, adaptadores Node, Vercel e Cloudflare Workers |
| `frontend/` | `calculadora-rtc-regime-regular-node-frontend` | Exemplos React 19 + TypeScript + Vite; o build é depositado em `backend/public/` |

O `REQUIREMENTS.md` na raiz é a fonte de verdade dos requisitos (RTC-001 em
diante) e registra os critérios e evidências de cada pacote.

### Requisitos de ambiente

- **Node.js 22** (o `.nvmrc` fixa a versão; `nvm use` resolve);
- npm para instalar dependências de cada módulo;
- navegador Chromium do Playwright apenas para os testes E2E.

## Como usar

### Instalação e execução

```bash
git clone --recurse-submodules https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node.git
cd calculadora-rtc-regime-regular-node
npm --prefix backend ci
npm --prefix frontend ci
npm run build   # gera o frontend em backend/public/
npm start       # backend na porta 3000
```

A aplicação fica em `http://127.0.0.1:3000` e a API e o frontend são servidos
pela mesma origem — não há CORS. `HOST` e `PORT` configuram a escuta.

### Endpoints disponíveis

| Operação | O que calcula |
|---|---|
| `POST /calculadora/base-calculo/cbs-ibs-mercadorias` | Base de cálculo de mercadorias CBS/IBS |
| `POST /calculadora/base-calculo/is-mercadorias` | Base de cálculo do Imposto Seletivo |
| `POST /calculadora/base-calculo/base-calculo-unificada` | Bases RG, IS e SN (NF-e/NFC-e) |
| `POST /calculadora/base-calculo/base-calculo-unificada-nfse` | Bases RG e SN (NFS-e, Simples Nacional, ajustes, locação) |
| `POST /calculadora/pedagio` | Rateio de CBS/IBS por trechos geográficos |
| `GET /health` | Saúde do serviço |
| `GET /openapi.json`, `/swagger`, `/redoc` | Contrato e documentação interativa |

Exemplo rápido:

```bash
curl -s http://127.0.0.1:3000/calculadora/base-calculo/cbs-ibs-mercadorias \
  -H 'content-type: application/json' \
  -d '{"anoFatoGerador":2026,"valorBem":"105.00"}'
# {"baseCalculo":"105.00","nest_step":"Consulte as regras fiscais antes de utilizar a base; ..."}
```

Todos os endpoints são públicos (sem autenticação) e toda resposta — sucesso ou
erro — traz `nest_step`, um texto de orientação para o próximo passo do agente
ou do usuário. Erros seguem o formato `error.code`, `error.message` e
`error.details`, sem stack traces. Strings decimais preservam precisão; números
JSON simples também são aceitos nos campos monetários.

### Frontend de exemplos

A página inicial oferece abas para cada cálculo portado, com cenários
restauráveis, resultado, avisos/erros de negócio e o JSON do contrato. O
frontend não executa regras fiscais: tudo é delegado à API.

## Como testar

| Comando | Escopo |
|---|---|
| `npm --prefix backend test` | Suíte do domínio e dos contratos HTTP/adaptadores (45 testes) |
| `npm --prefix backend run test:coverage` | Cobertura nativa do Node, com relatório por módulo |
| `npm --prefix frontend test` | Testes do cliente tipado com transporte injetável |
| `npm --prefix frontend run build` | TypeScript + Vite, gerando `backend/public/` |
| `npm --prefix frontend exec -- playwright install chromium` | Instala o navegador do E2E (uma vez) |
| `npm --prefix frontend run test:e2e` | Playwright contra o backend real na porta 3107 |
| `npm audit` em cada módulo | Auditoria de vulnerabilidades |

O E2E sobe um backend real e exercita cálculos, rejeições fiscais, fallback SPA,
isolamento da API e viewport móvel — sem rede externa nem API simulada. Se o
Chrome do sistema estiver instalado, `PLAYWRIGHT_CHANNEL=chrome` dispensa o
download do Chromium.

Os testes registram os IDs de requisito no nome (ex.: `RTC-019`). Vetores de
cálculo são transcritos dos testes Java; a suíte Java em si não é executada
pelo Node. Ao relatar resultados, inclua os comandos e saídas — a regra PDCL
(Plan, Do, Check Logs) exige evidências antes de considerar o trabalho concluído.

## Como colaborar

### Fluxo por pacote (obrigatório)

1. **Abra uma issue** descrevendo o que será implementado e o problema
   relacionado — uma por repositório tocado (backend, frontend e raiz quando
   integrar os gitlinks). Este passo vem antes de qualquer alteração.
2. **Escolha a próxima fatia** no projeto Java: prefira serviços autossuficientes
   e estude DTOs, enums, serviço e testes de integração como vetores.
3. **Implemente no backend primeiro**: domínio determinístico sem dependência de
   provedor, composto pela `ServiceFactory`, seguido do contrato Fetch e do
   OpenAPI.
4. **Amplie o frontend**: cliente tipado e componente de exemplo, sem fórmulas
   fiscais no navegador.
5. **Valide** com a suíte completa da seção anterior, revisando os logs.
6. **Atualize a documentação**: READMEs dos módulos tocados, `REQUIREMENTS.md`
   da raiz (critérios, evidências, changelog) e OpenAPI.
7. **Commite e publique na ordem** backend → frontend → raiz, referenciando a
   issue (`refs #N`), **comente na issue** o que foi feito e por quê, e **feche-a**.

### Convenções de código

- Todo arquivo-fonte carrega docblock com `Author`, `Email` e `WhatsApp`
  (ver `documentation-code` nas regras `.devin/rules/`).
- Serviços são instanciados via Factory; o domínio não importa APIs de Node nem
  de provedor — portabilidade para Vercel/Workers vem dos adaptadores.
- Aritmética fiscal é exata (BigInt escalado em `fiscal-decimal.js`); publicação
  HALF_EVEN uma única vez, na casa do leiaute.
- Logs estruturados sem valores fiscais, segredos ou payloads privados.
- Erros seguros: nada de stack, segredos ou detalhes exploráveis nas respostas.
- Não versione `node_modules`, `backend/public/`, cobertura nem artefatos gerados.
- Arquivos Markdown levam cabeçalho/badges/rodapé capsule-render (ver
  `documentation` nas regras).

### Catálogos versionados

Algumas regras Java consultam banco de dados. Quando a fonte oficial está nas
migrações Flyway do projeto original, o catálogo é extraído para `src/data/`
como dado versionado — foi o caso das localidades IBGE e das alíquotas de
referência do pedágio (vigência 2026). Novos catálogos devem registrar a
origem exata no cabeçalho do arquivo.

## Limites conhecidos

- O port é parcial: apuração final de IBS/CBS/IS, tabelas fiscais completas,
  XML e dados abertos ainda não foram migrados.
- O catálogo de alíquotas vigente cobre somente 2026, como no banco de testes.
- Vercel e Cloudflare possuem testes locais de contrato; não houve deploy nem
  validação nos runtimes nativos.
- Não use esta versão para validação fiscal definitiva nem como substituta do
  projeto Java oficial.

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-11-29 | 0.1.0 | Guia inicial de uso, testes e colaboração |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
