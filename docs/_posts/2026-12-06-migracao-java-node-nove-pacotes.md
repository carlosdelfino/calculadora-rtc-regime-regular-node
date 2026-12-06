---
title: "Migração Java → Node.js: nove pacotes portados, o que já funciona"
slug: migracao-java-node-nove-pacotes
description: Panorama dos nove pacotes já migrados da calculadora RTC Java para o backend Node.js, com exemplos de requisição/resposta de cada família de endpoints e o que ainda falta portar.
date: 2026-12-06 10:00:00 -0300
last_modified_at: 2026-12-06 10:00:00 -0300
topic: Estado da migração
series_order: 7
---

![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Nove%20Pacotes%20Portados&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.rtc_nove-pacotes-portados)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/RapportTecnologia/AgenticSpace)](https://github.com/RapportTecnologia/AgenticSpace/issues)

A transcodificação da calculadora RTC do projeto Java para Node.js chegou ao
**nono pacote**. Este artigo apresenta o que já está funcional — com exemplos
reais de requisição e resposta — e o que permanece no backlog. A migração é
incremental e de homologação: cada pacote reproduz as regras do Java no trecho
portado, mas **não substitui** a implementação completa (apuração final dos
tributos e XML seguem pendentes).

<details class="rtc-article-toc" markdown="1">
<summary>Sumário</summary>

- [Arquitetura preservada](#arquitetura-preservada)
- [Bases de cálculo (pacotes 1–4)](#bases-de-cálculo-pacotes-14)
- [Apoio NFS-e (pacote 5)](#apoio-nfs-e-pacote-5)
- [Dados abertos (pacotes 6–8)](#dados-abertos-pacotes-68)
- [Serviços operacionais (pacote 9)](#serviços-operacionais-pacote-9)
- [Frontend de exemplos](#frontend-de-exemplos)
- [O que falta portar](#o-que-falta-portar)
- [Como executar e testar](#como-executar-e-testar)

</details>

## Arquitetura preservada

O backend Node usa um contrato **Fetch** (`Request`/`Response`) independente
do servidor: a mesma aplicação atende o servidor Node local e os adaptadores
para Vercel e Cloudflare Workers. Os serviços de domínio não importam APIs do
provedor; a composição fica na `ServiceFactory`, e os catálogos fiscais são
gerados por replay das migrações Flyway do Java em SQLite (`node:sqlite`) —
sem banco em runtime.

Decimais fiscais são manipulados como inteiros escalados (precisão interna de
10⁻³⁶ no rateio) e publicados como strings com arredondamento `HALF_EVEN`,
como no Java. Erros trafegam código, mensagem e `nest_step` — sem stack trace.

## Bases de cálculo (pacotes 1–4)

| Pacote | Endpoint | Origem Java |
|---|---|---|
| 1 | `POST /calculadora/base-calculo/cbs-ibs-mercadorias`, `…/is-mercadorias` | `BaseCalculoService` |
| 2 | `POST /calculadora/base-calculo/base-calculo-unificada` | `BaseCalculoUnificadaService` |
| 3 | `POST /calculadora/base-calculo/base-calculo-unificada-nfse` | `BaseCalculoUnificadaNfseService` |
| 4 | `POST /calculadora/pedagio` | `PedagioService` |

Exemplo — base unificada NF-e:

```bash
curl -s http://localhost:3107/calculadora/base-calculo/base-calculo-unificada \
  -H 'content-type: application/json' \
  -d '{"naturezaOperacao":"venda","modelo":"55","vProd":"1000.00","vDesc":"100.00"}'
```

```json
{ "baseRG": "900.00", "baseIS": "900.00", "baseSN": "900.00", "avisos": [] }
```

O pacote NFS-e preserva a distinção do Java entre **erros de negócio**
(`erros` no corpo com HTTP 200) e falhas estruturais (422), incluindo Simples
Nacional, documentos de ajuste e locação 99.03 com copropriedade.

O pedágio rateia CBS, IBS estadual e municipal por trechos geográficos usando
o algoritmo do **maior resto** de `ArredondamentoUtils.ratearValorFiscal`,
sobre catálogos IBGE e de alíquotas extraídos do Flyway.

## Apoio NFS-e (pacote 5)

Sete endpoints do `NfseService`: base simples com vigências 2026/2027/2033,
validador de combinação `nbs + cClassTrib + cIndOp + cTribNac` (com o
`cTribNac` formatado como no Java: `0101` → `1.01`) e os catálogos
`local-operacao`, `indicador-operacao`, `locais-fornecimento`,
`locais-incidencia` e `situacoes-classificacoes-tributarias`.

## Dados abertos (pacotes 6–8)

O `DadosAbertosController` Java foi portado **integralmente** em três pacotes:

- **Localidades e nomenclaturas**: `ufs`, `ufs/municipios`, `ncm`,
  `ncm/vigentes`, `nbs`, `nbs/lista`, `nbs-aplicaveis` — hierarquia de
  descrições, tributação do Imposto Seletivo por alíquota vigente (prefixo
  mais longo com exceções, como na JPA) e `Cache-Control: public, max-age=3600`.
- **Situações e classificações**: árvore CST → classificações por DF-e,
  detalhes CBS/IBS e IS (tratamento, reduções, créditos) e validade de uma
  classificação para um documento fiscal.
- **Auxiliares**: fundamentações legais, alíquota por ente, grupos de DF-e e
  de atores, nomenclatura por DF-e, validadores NBS/NCM aplicável (tabela
  verdade A/E/S), redutores de compra governamental, transferências CBS/IBS e
  versão da base.

A paridade foi verificada por **oráculo diferencial**: as queries Java
executadas sobre o replay SQLite foram comparadas à saída do serviço Node em
**7.252 casos (pacote 7) e 54 casos (pacote 8), sem divergências**.

## Serviços operacionais (pacote 9)

Três endpoints de apoio, sem acoplamento ao cálculo:

```bash
# Catálogo de erros (ErroService: ProblemType + CodigoValidacao)
curl -s 'http://localhost:3107/calculadora/observabilidade/erros?codigo=REG-002'
# {"codigo":"REG-002","titulo":"...","descricao":"..."}
# código desconhecido → 404

# URL de download por plataforma (DownloadService)
curl -s 'http://localhost:3107/calculadora/download/url?platform=windows'
# {"downloadUrl":"..."} | 204 sem URL configurada | 404 desconhecida

# Status de versão offline (VersaoOfflineService)
curl -s http://localhost:3107/versao/status
# {"aplicacaoAtualizada":true,"dbAtualizada":true,"dataDbAtualizada":false,
#  "versaoAplicacaoLocal":"0.10.0","versaoAplicacaoRemota":"0.10.0",...}
```

A comparação de versões usa prefixo SemVer `major.minor.patch` tolerante a
sufixos; versão e data da base exigem igualdade exata; falha remota é absorvida
com indicadores `false` — o mesmo comportamento do perfil offline do Java.

## Frontend de exemplos

O frontend (React + TypeScript + Vite, servido de `backend/public/`) registra
as abas de forma declarativa — cada pacote entra com uma linha:

**Bases · Bases unificadas · Bases NFS-e · Pedágio · Apoio NFS-e ·
Dados abertos · Classificações · Auxiliares · Operacional**

Todas as abas oferecem cenários restauráveis, formulários editáveis, painel de
resultado estruturado, contrato JSON expandível e exibição segura de erros.
Nenhuma regra fiscal é replicada no navegador.

## O que falta portar

- Apuração final de IBS/CBS/IS (`CalculoCbsIbsService`,
  `CalculoImpostoSeletivoService`, `CalculoTributoService`, `ProcessamentoItemService`).
- Memória/detalhes do cálculo (`MemoriaCalculoService`).
- Geração e validação de XML (`XMLController`, `NfeXmlService`, `NfceXmlService`,
  `NfseXmlService`, CT-e, BP-e, NF3e).
- Processamento de observabilidade (`POST regime-geral`).
- Deploy e validação nativa Vercel/Cloudflare (adaptadores têm apenas testes
  de contrato locais).

## Como executar e testar

```bash
npm --prefix backend test        # suíte do backend (89 testes)
npm --prefix backend run test:coverage
npm --prefix frontend test       # testes do cliente tipado (12)
npm run build                    # Vite → backend/public/
npm --prefix frontend run test:e2e   # Playwright contra o backend real (12)
```

Servidor de desenvolvimento: `npm --prefix backend run dev` (porta 3107), com
`GET /health`, `/openapi.json`, `/swagger` e `/redoc`. O guia completo de
contribuição está em [Como colaborar, testar e usar](./2026-11-29-como-colaborar-testar-e-usar.md),
e o mapa detalhado dos seis primeiros pacotes em
[O que já foi portado](./2026-11-30-o-que-ja-foi-portado.md).

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-06 | 0.1.0 | Panorama dos nove pacotes portados com exemplos de cada família de endpoints |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
