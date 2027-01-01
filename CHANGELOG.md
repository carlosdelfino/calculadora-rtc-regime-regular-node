---
tags:
  - changelog
  - semver
---

![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Changelog&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.calculadora-rtc-regime-regular-node_changelog)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/carlosdelfino/calculadora-rtc-regime-regular-node)](https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node/issues)

# Changelog

Todas as mudanças notáveis deste projeto são documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/)
e este projeto adere ao [Versionamento Semântico](https://semver.org/lang/pt-BR/),
conforme definido em [GOVERNANCE.md](./GOVERNANCE.md).

## [Não lançado]

### Adicionado

- Pacote 22 (0.20.0): vetores de validação, tipos de DF-e, alíquotas nominais
  por ano e indicadores do Java como testes diferenciais; DF-e não tratado e
  ajuste não implementado passam a 422; catálogo aplica o `afterMigrate` do Java
  (IS sem valor); frontend indica ad rem não definido em lei; RTC-056.
- Pacote 21 (0.19.0): paridade com a release 1.8.0 do Java — catálogos Flyway
  V0078 (referência e redutor de 2027, IS a partir de 2027-03-01), nominais só a
  partir de 2028, REG-014 desativado, IBSCBS sempre emitido, equivalência de entes
  de compras governamentais e validação de `tpOperGov`; gabaritos Java (compras
  governamentais e 262 itens) como testes diferenciais; exemplos do frontend
  atualizados; RTC-055.
- Pacote 20 (0.18.0): validação XML contra os XSD grupo/nota dos oito
  documentos (`XmlService.validarXml`) com parser XML seguro e validador XSD em
  JavaScript puro, catálogos compilados por `scripts/gerar-esquemas-xsd.mjs`;
  erros 422 `XML_INVALIDO` com linha, coluna e regra `cvc-*`; exemplos de
  validação no frontend; RTC-053/054. Conclui o porte do `XMLController`.
- Pacote 19 (0.17.0): geração XML dos sete documentos do `XmlService` Java
  (NF-e, NFC-e, CT-e, CT-e Simplificado, BPe, BPe TM, NF3e) em
  `XmlGeracaoService`, com árvores geradas das classes JAXB
  (`scripts/gerar-esquemas-xml.mjs`) e saída idêntica aos XMLs de referência do
  Java; formatação numérica dos serializers do ROC; `Accept: application/xml`
  retorna XML bruto. Substitui `XmlBpeService` e adota o recuo JAXB. Exemplos por
  documento no frontend; RTC-051/052.
- Pacote 18 (0.16.0): port de `BpeXmlService` e modelos `bpe.normal` em
  `XmlBpeService`, via Factory e `POST /calculadora/xml/generate?tipo=bpe`.
  Fragmento `infBPe` com grupos opcionais, ordem JAXB, namespace, escape de
  texto e redutor HALF_EVEN. Envelope Node `{ tipo, xml, nest_step }` em JSON
  difere do XML bruto Java. Sem validação XSD, assinatura ou nota completa.
  Exemplos editáveis de BPe simples, compra governamental e dois itens
  inválidos na aba Operacional. Requisitos RTC-049/050, testes de unidade,
  HTTP, adaptadores locais e E2E; manifests e lockfiles em 0.16.0.
- Décimo sétimo pacote de migração: listagens de tipos de documento XML do
  `XMLController` Java — `GET /calculadora/xml/generate` (7 tipos geráveis) e
  `GET /calculadora/xml/validate` (8 validáveis, inclui nfse) via
  `TiposXmlService`; POST de geração/validação XSD documentado como pendente
  (405); aba Operacional com os dois cenários e cliente `listarTiposXml`;
  RTC-047 e RTC-048 validados.
- Décimo sexto pacote de migração: formato `ErroDetalhe` no transporte de
  observabilidade — erros globais de validação (VAL) e de negócio (ex.:
  REG-018/019) interrompem com HTTP 422 e corpo `{ errors: [...] }` (`type`
  apontando `{origem}/calculadora/observabilidade/erros?codigo={code}`,
  `pointer` por campo); erros por item ganham `type`; frontend demonstra
  erro global via botão dedicado; RTC-045 e RTC-046 validados.
- Décimo quinto pacote de migração: `estadoItem` derivado da categoria do erro conforme `ProblemType`/`EstadoItemEnum` Java (REG/VAL → `INCONSISTENCIA_ENTRADA`, `CAL-007` → `NAO_IMPLEMENTADO`, demais `CAL`/`CAL-999` → `FALHA_TECNICA`); novos códigos REG-014 e REG-022 e fallbacks REG-023/REG-024; lote misto do frontend com tributação regular indevida; RTC-043 e RTC-044 validados.
- Décimo quarto pacote de migração: paridade incremental dos códigos de erro
  de negócio na observabilidade — REG-008 a REG-013, REG-015/016, REG-018 a
  REG-021, REG-025 a REG-030, REG-032 a REG-038 e CAL-001/CAL-003/CAL-010, com
  ponteiros por campo conforme o `campoDefault` de `ProblemType` Java; lote
  misto do frontend ganha item com base de cálculo ausente (REG-025);
  correção do resolvedor de alíquota ad valorem do IS (era passado como
  array); RTC-041 e RTC-042 validados.
- Nono pacote de migração: serviços operacionais — catálogo de erros
  (`GET /calculadora/observabilidade/erros`, enums `ProblemType` e
  `CodigoValidacao`), URL de download por plataforma
  (`GET /calculadora/download/url`) e status de versão offline
  (`GET /versao/status`); aba Operacional no frontend; RTC-030 e RTC-031
  validados.
- Oitavo pacote de migração: dados abertos auxiliares completam o
  `DadosAbertosController` Java (fundamentações legais, alíquotas por ente,
  grupos de DF-e e de atores, nomenclatura por DF-e, validadores NBS/NCM
  aplicável, classificações por NBS e por atores, redutores, transferências
  CBS/IBS e versão da base); aba Auxiliares no frontend; RTC-028 e RTC-029
  validados.

## [0.1.0] - 2026-11-27

### Adicionado

- Estrutura inicial do projeto Node.js (`package.json`, `.gitignore`);
- `README.md` com descrição do projeto, Reforma Tributária do Consumo
  (EC 132/2023, LC 214/2025, LC 227/2026) e cronograma de transição;
- `CONVENCIONAL.md` — convenções de Conventional Commits e Conventional Branch;
- `CONTRIBUTING.md` — guia de contribuição com boas práticas de GitHub Issues;
- Issue forms: `bug_report.yml`, `feature_request.yml`, `question.yml`,
  `suggestion.yml` e `config.yml`;
- Template de Pull Request;
- `GOVERNANCE.md` — papéis, versionamento SemVer e processo decisório;
- `LICENSE` — licença MIT;
- `CODE_OF_CONDUCT.md` — Código de Conduta do Contributor Covenant;
- `SECURITY.md` — política de segurança e canal privado de reporte;
- `CHANGELOG.md` — este arquivo.

### Alterado

- Nota de origem: port Node.js do projeto Java em
  [ReceitaFederal/calculadora-rtc-regime-regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular).

[Não lançado]: https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node/releases/tag/v0.1.0

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
