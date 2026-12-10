---
layout: post
title: "Java para Node.js: observabilidade por item e balanço da migração"
date: 2026-12-09
categories: [migracao, engenharia]
---
![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Migracao%20RTC&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.rtc_observabilidade)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/RapportTecnologia/AgenticSpace)](https://github.com/RapportTecnologia/AgenticSpace/issues)

## Um lote inválido não precisa apagar todos os resultados

O décimo primeiro pacote inicia o port do `ObservabilidadeService` Java. O novo `POST /calculadora/observabilidade/regime-geral` utiliza o motor fiscal já portado, mas isola falhas por item. O endpoint convencional continua interrompendo o cálculo no primeiro erro.

A entrada é o mesmo documento da apuração geral. Experimente na aba **Regime geral**, em **Executar lote misto**, ou envie JSON com Content-Type application/json:

```json
{
  "municipio": 2611606,
  "uf": "PE",
  "tpDoc": 55,
  "dhFatoGerador": "2026-01-15T10:00:00",
  "itens": [
    {"numero": 1, "ncm": "04011010", "cst": "000", "cClassTrib": "000001", "baseCalculo": "100.00"},
    {"numero": 2, "ncm": "04011010", "cst": "000", "cClassTrib": "999999", "baseCalculo": "100.00"}
  ]
}
```

O primeiro item recebe `CALCULADO`, com CBS de 0,90 e IBS de 0,10 sobre a base 100. O segundo recebe `INCONSISTENCIA_ENTRADA`, código `NOT_FOUND` e ponteiro `#/itens/1`. A resposta HTTP é 200: isso indica processamento do lote, não sucesso fiscal de todos os itens. O total inclui apenas o primeiro item. Se nenhum item for calculado, `total` será `null`.

Os resultados são ordenados por `nObj`; os ponteiros preservam o índice da entrada. Alíquotas nominais identificam `CALCULO_SIMULADO`. Falhas técnicas recebem mensagem genérica e `CAL-999`, sem stack. Erros globais, como UF inválida, ainda interrompem a operação com status de erro.

## Onde estamos

| Família | Situação no Node |
|---|---|
| Bases CBS/IBS e IS de mercadorias | Portadas, com aritmética decimal |
| Bases unificadas NF-e/NFC-e e NFS-e | Portadas, com exemplos e validação |
| Pedágio e rateio geográfico | Portados |
| Serviços auxiliares NFS-e | Portados |
| Dados abertos, NCM/NBS, CST e classificações | Consultas portadas com catálogo derivado do Flyway |
| Fundamentações, alíquotas por ente e demais auxiliares | Portados |
| Catálogo de erros, download e status de versão | Portados |
| Apuração final CBS/IBS/IS e memória | Implementadas; ainda precisam de mais vetores diferenciais fiscais |
| Observabilidade por item | Primeiro incremento entregue neste pacote |
| Geração e validação XML | Pendentes |
| Validação nativa em Vercel/Cloudflare | Pendente; contratos locais não substituem deploy real |

Não há percentual de conclusão confiável: contar endpoints não mede a complexidade nem comprova equivalência fiscal.

## Limites e próximos passos

O isolamento e a totalização seguem o desenho do Java, mas ainda não há equivalência integral do coletor: o Node retorna o primeiro erro detectado por item e mantém seus códigos seguros existentes, em vez de mapear integralmente REG/CAL/VAL e acumular todas as violações Bean Validation. O paralelismo com virtual threads também não foi reproduzido; o núcleo atual é síncrono e independente do provedor.

As prioridades seguintes são completar esse contrato de validação, ampliar os vetores diferenciais de compra governamental, diferimento e monofasia e portar XML com validação segura. A implementação permanece de homologação, não constitui certificação fiscal.

## Arquitetura e segurança

O serviço existente é construído pela Factory; a aplicação Fetch escolhe o modo de processamento. Não há nova dependência, persistência de payload ou chamada externa. O limite de 64 KiB, erros globais estruturados, request ID e orientação `nest_step` permanecem. O evento de conclusão registra somente quantidade de itens e falhas. A API é pública, sem autenticação, utilizável por agentes de nível público e humanos. OpenAPI, Swagger e ReDoc compartilham o contrato atualizado.

## Evidências de validação

- Backend: `node --test --experimental-test-coverage`, 101 testes aprovados (98 anteriores + 3 cenários de observabilidade), incluindo sanitização de falhas técnicas e simulação.
- Cliente: `npm test`, 14 testes aprovados, incluindo contrato de observabilidade e erros de transporte.
- TypeScript e build: aprovados por `npm run test:e2e`.
- E2E: 14 testes aprovados contra backend real após instalar o Chromium ausente na primeira tentativa.
- `calculo-tributos.js`: 73,26% de linhas e 59,44% de ramos; antes deste pacote, 72,98% de linhas registradas. O HTTP tem 100% de linhas. A cobertura ainda evidencia lacunas fiscais; não prova equivalência integral ao Java.
- Logs revisados e teste de regressão verificando contagem de falhas sem código fiscal consultado.
- Renderização Jekyll não concluída: `bundle exec jekyll build` encontrou launcher inválido e `ruby -S bundle exec jekyll build` não encontrou o executável Jekyll no bundle. Estrutura Markdown/frontmatter e link local do README conferidos; publicação visual ainda precisa ser validada no ambiente de documentação.

## Changelog

| Data | Entrega | Descrição |
|---|---|---|
| 2026-12-09 | Pacote 11 | Observabilidade incremental, exemplo de lote misto e balanço com pendências explícitas |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
