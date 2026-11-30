---
title: "O que já foi portado do Java para o Node.js — mapa e exemplos"
slug: o-que-ja-foi-portado
description: Mapa dos seis pacotes já migrados do projeto Java da Receita Federal para a calculadora em Node.js, com exemplos reais de requisições e respostas de cada recurso.
date: 2026-11-30 10:00:00 -0300
last_modified_at: 2026-11-30 10:00:00 -0300
topic: Estado da migração
series_order: 6
---

![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=O%20Que%20J%C3%A1%20Foi%20Portado&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.rtc_o-que-ja-foi-portado)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/RapportTecnologia/AgenticSpace)](https://github.com/RapportTecnologia/AgenticSpace/issues)

Este artigo é o **mapa do que já existe** na transcodificação Node.js da
calculadora RTC. A migração é incremental e de homologação: cada pacote
reproduz as regras fiscais do Java no trecho portado, com vetores oficiais de
teste, mas **não substitui** a implementação completa — a apuração final dos
tributos, o XML e os demais dados abertos ainda não foram migrados.

<details class="rtc-article-toc" markdown="1">
<summary>Neste artigo</summary>

* Sumário
{:toc}
</details>

## Visão geral dos seis pacotes

| # | Pacote | Origem Java | Endpoints | Requisitos |
|---|---|---|---|---|
| 1 | Bases de mercadorias | `BaseCalculoService` | `POST /calculadora/base-calculo/cbs-ibs-mercadorias`, `/is-mercadorias` | RTC-001 a RTC-008 |
| 2 | Base unificada NF-e/NFC-e | `BaseCalculoUnificadaService` | `POST /calculadora/base-calculo/base-calculo-unificada` | RTC-009 a RTC-013 |
| 3 | Base unificada NFS-e | `BaseCalculoUnificadaNfseService` | `POST /calculadora/base-calculo/base-calculo-unificada-nfse` | RTC-014 a RTC-018 |
| 4 | Pedágio | `PedagioService` | `POST /calculadora/pedagio` | RTC-019 e RTC-020 |
| 5 | Apoio NFS-e | `NfseService` + `IndicadorOperacaoRepository` | `POST`/`GET` em `/calculadora/nfse/*` | RTC-021 e RTC-022 |
| 6 | Dados abertos | `DadosAbertosService` (localidades e nomenclaturas) | `GET` em `/calculadora/dados-abertos/*` | RTC-023 e RTC-024 |

Todos os endpoints são públicos, sem autenticação, utilizáveis por humanos e
agentes, e documentados em `/openapi.json`, `/swagger` e `/redoc`.

## Exemplos de uso

### Base de cálculo CBS/IBS de mercadorias

```bash
curl -X POST http://localhost:3000/calculadora/base-calculo/cbs-ibs-mercadorias \
  -H 'content-type: application/json' \
  -d '{"anoFatoGerador": 2026, "vProd": "1500.00", "vFrete": "50.00", "vDesc": "260.00"}'
```

```json
{ "baseCalculo": "1290.00", "nest_step": "..." }
```

Componentes monetários viajam como **strings decimais** e a aritmética interna
usa `BigInt` escalonado — nenhum `Number` de ponto flutuante toca valores
fiscais.

### Base unificada NF-e/NFC-e

Uma operação retorna as três bases (RG, IS e Simples Nacional) com avisos
sobre componentes ignorados por modelo, natureza ou vigência:

```bash
curl -X POST http://localhost:3000/calculadora/base-calculo/base-calculo-unificada \
  -H 'content-type: application/json' \
  -d '{"anoFatoGerador": 2026, "tipoDocumento": 55, "natureza": "BEM", "vProd": "1000.00", "vSeg": "100.00", "vDesc": "250.00"}'
```

```json
{ "baseRG": "850.00", "baseIS": "850.00", "baseSN": "850.00", "avisos": [], "nest_step": "..." }
```

### Base unificada NFS-e

Distinção importante do Java: falhas estruturais retornam 422, mas **erros de
negócio chegam em `erros` com HTTP 200** — regime ausente, documento sem
descrição, base negativa. O Simples Nacional, os documentos de ajuste
(`tpAjusteBC` 9, 101–105, 199) e a locação 9903 com copropriedade em precisão
de 10⁻²⁴ já estão portados.

### Pedágio por trechos

```bash
curl -X POST http://localhost:3000/calculadora/pedagio \
  -H 'content-type: application/json' \
  -d '{"dataHoraEmissao": "2026-06-01", "codigoMunicipioOrigem": 3550308, "ufMunicipioOrigem": "SP", "cst": "000", "cClassTrib": "000001", "baseCalculo": "200.00", "trechos": [
      {"numero": 1, "municipio": 3550308, "uf": "SP", "extensao": "10"},
      {"numero": 2, "municipio": 3552205, "uf": "SP", "extensao": "20"},
      {"numero": 3, "municipio": 3509502, "uf": "SP", "extensao": "30"},
      {"numero": 4, "municipio": 3520400, "uf": "SP", "extensao": "40"}]}'
```

O rateio replica `ArredondamentoUtils.ratearValorFiscal`: parcela exata em
unidades de 10⁻³⁶, total arredondado uma única vez com HALF_EVEN, centavos
restantes distribuídos por **maior resto** com desempate pelo menor trecho —
o vetor oficial produz CBS de 1.80 e IBS estadual de 0.20.

### Apoio NFS-e

```bash
curl -X POST http://localhost:3000/calculadora/nfse/base-calculo \
  -H 'content-type: application/json' \
  -d '{"anoFatoGerador": 2026, "valorServico": "100.00", "descontoIncondicional": "5.00", "vCalcReeRepRes": "6.00", "vCalcDedRedIBSCBS": "4.00", "iss": "5.00", "pis": "1.65", "cofins": "7.60"}'
# → { "baseCalculo": 70.75, ... }

curl -X POST http://localhost:3000/calculadora/nfse/indicador-operacao/validate \
  -H 'content-type: application/json' \
  -d '{"nbs": "115021000", "cClassTrib": "000001", "cIndOp": "100301", "dataOcorrenciaFatoGerador": "2026-01-01"}'
# → { "valido": true, ... }
```

Os GETs cobrem `local-operacao`, `indicador-operacao` (com filtro NBS e
fallback geral), `locais-fornecimento`, `locais-incidencia` e
`situacoes-classificacoes-tributarias` (fallback `000001`, como no Java).

### Dados abertos (sexto pacote)

```bash
curl 'http://localhost:3000/calculadora/dados-abertos/ncm?ncm=24021000&data=2027-01-01'
```

```json
{
  "tributadoPeloImpostoSeletivo": true,
  "temAliquotaAdRem": true,
  "aliquotaAdRem": 21.3,
  "unidade": "VN",
  "capitulo": "Fumo e sucedâneos manufaturados do fumo",
  "nest_step": "..."
}
```

O NCM 24021000 só é tributado a partir de 2027 — a alíquota do IS tem
vigência própria e a seleção hierárquica usa o **prefixo mais longo** do
código, com exceções eliminando o vínculo nos dois sentidos, como na consulta
JPA original. A partir de 2027 a resposta traz também o cabeçalho
`x-warning-dados-simulados`, e UFs/municípios/NCMs vigentes usam
`Cache-Control: public, max-age=3600`, igual ao Java.

Demais consultas: `/nbs`, `/nbs/lista`, `/ncm/vigentes` e
`/nbs-aplicaveis?cClassTrib=` — esta última retorna todas as NBS quando a
classificação não possui vínculo registrado, e lista vazia quando a
nomenclatura não inclui `NBS`.

## Como o catálogo funciona sem banco

Os dados vivem em arquivos versionados (`src/data/*.js`) gerados por
`scripts/gerar-catalogo-flyway.mjs`, que reexecuta as 74 migrações Flyway do
projeto Java em SQLite embarcado (`node:sqlite`) e exporta as tabelas
consultadas — 15.162 NCMs, 1.237 NBS, 5.573 municípios, vínculos e alíquotas.
O script é determinístico e roda com `npm run catalogo:nfse`; o runtime não
depende de banco.

## O que falta portar

- Apuração final de IBS/CBS/IS, reduções, diferimento e compras
  governamentais.
- Demais endpoints de dados abertos: classificações por CST/atores,
  fundamentações legais, alíquota por ente, validade DF-e, nomenclatura por
  DF-e, validadores NCM/NBS aplicável, grupos, atores, redutores,
  transferências e versão da base.
- Totalização e geração de XML.
- Validação nativa e deploy em Vercel e Cloudflare Workers.

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-11-30 | 0.1.0 | Mapa dos seis pacotes portados com exemplos de requisição/resposta |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
