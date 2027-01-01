![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Calculadora%20RTC%20—%20Regime%20Regular&fontSize=36&fontAlignY=35&animation=twinkling)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
![Node](https://img.shields.io/badge/Node.js-22-brightgreen)
![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.calculadora-rtc-regime-regular-node_readme)

# Calculadora RTC — Regime Regular (Node.js)

Calculadora da Reforma Tributária do Consumo (RTC) para o **Regime Regular**,
implementada em Node.js. Projeto da Rapport Tecnologia para a Receita Federal
do Brasil.

> **Origem do projeto:** este repositório é um **port para Node.js** do projeto
> original em Java, mantido em
> [ReceitaFederal/calculadora-rtc-regime-regular](https://github.com/ReceitaFederal/calculadora-rtc-regime-regular).
> A lógica de cálculo, regras de negócio e contratos são portados daquele
> repositório, que permanece a referência de implementação.

## Pacote 11 — observabilidade por item

`POST /calculadora/observabilidade/regime-geral` recebe o mesmo documento da apuração convencional, preserva sucessos de um lote misto e totaliza somente os itens calculados. Na aba **Regime geral**, use **Executar lote misto** para experimentar. Erros globais continuam interrompendo o lote. Contrato público, sem autenticação; implementação de homologação.

Os pacotes 12/13 acrescentam acumulação estrutural VAL e códigos REG-001 a REG-006 com títulos do catálogo Java; o pacote 14 cobre os demais erros de negócio já implementados (REG-008 a REG-038 parcial e CAL-001/003/010) com ponteiros por campo (`campoDefault` do Java); o pacote 15 deriva `estadoItem` da categoria (REG/VAL→INCONSISTENCIA, CAL-007→NAO_IMPLEMENTADO, demais CAL→FALHA_TECNICA) e cobre REG-014, REG-022 e os fallbacks REG-023/024. O lote misto do frontend demonstra sucesso, classificação/CST inexistentes, NCM/NBS simultâneos, base de cálculo ausente, tributação regular indevida e violações VAL. O fluxo de negócio retorna o primeiro erro por item, como o Java; a acumulação estrutural VAL é separada. Permanecem pendentes códigos ainda não alcançados, demais serializadores XML, validação XSD e validação nativa nos provedores. Consulte o [balanço da migração](docs/_posts/2026-12-09-observabilidade-e-situacao-da-migracao.md).

## Pacote 22 — validações do Java como testes diferenciais (0.20.0)

Os vetores de validação, tipos de DF-e e indicadores do Java 1.8.0 viraram
testes permanentes. Correções: DF-e não tratado e classificação não implementada
retornam 422 como no Java; o catálogo passa a aplicar o `afterMigrate` do Java,
que deixa as alíquotas do Imposto Seletivo sem valor (exigindo alíquota nominal
a partir de 2028). Requisito RTC-056.

## Pacote 21 — paridade com o Java 1.8.0 (0.19.0)

Motor e catálogos sincronizados com a release 1.8.0 do Java: alíquotas de
referência de 2027, nominais só a partir de 2028, redutor de compras
governamentais, REG-014 desativado e equivalência de entes. Os gabaritos completos
do Java (seis entes de compras governamentais e lote de 262 itens) viraram
testes diferenciais e coincidem integralmente. Requisito RTC-055.

## Pacote 20 — validação XML contra os XSD oficiais (0.18.0)

`POST /calculadora/xml/validate?tipo=&subtipo=grupo|nota` valida NF-e, NFC-e,
NFS-e, CT-e, CT-e Simplificado, BPe, BPe TM e NF3e contra os schemas do Java,
compilados para JavaScript puro (parser sem DTD e validador XSD portáveis para
edge). Todos os XMLs válidos de teste do Java passam; erros trazem linha,
coluna e regra `cvc-*`. Com os pacotes 17–20, o `XMLController` Java está
integralmente portado. Requisitos RTC-053/054.

## Pacote 19 — geração XML dos sete documentos (0.17.0)

`POST /calculadora/xml/generate?tipo=` agora cobre NF-e, NFC-e, CT-e, CT-e
Simplificado, BPe, BPe TM e NF3e, com árvores geradas das classes JAXB e saída
idêntica aos XMLs de referência do Java. Aceita o ROC de `/calculadora/regime-geral`
como está e, com `Accept: application/xml`, devolve o XML bruto. Exemplos por
documento na aba **Operacional**. Requisitos RTC-051/052.

## Pacote 18 — fragmento tributário XML BPe (0.16.0)

`POST /calculadora/xml/generate?tipo=bpe` porta `BpeXmlService` Java:
recebe um ROC de um item e serializa `infBPe`, IBS/CBS e compra governamental
opcional. No Node a resposta usa JSON `{ tipo, xml, nest_step }`, não XML
bruto, para manter a orientação da API. Serviço independente de runtime,
composto pela Factory; acesso público, sem autenticação e utilizável por
humanos/agentes públicos.

A aba **Operacional** oferece os cenários **BPe simples**, **BPe com compra
governamental** e **BPe com dois itens (erro)**, com ROC editável e XML
exibido como texto. Valores ilustrativos; não há recálculo, persistência,
assinatura, nota completa ou validação XSD. Outros serializadores permanecem
pendentes. Consulte os READMEs de backend/frontend e os requisitos RTC-049/050.

## O que é a Reforma Tributária do Consumo

A Reforma Tributária do Consumo (RTC) é a reforma do Sistema Tributário
Nacional instituida pela **Emenda Constitucional nº 132, de 20 de dezembro de
2023**. Ela substitui o atual modelo de tributação sobre o consumo — marcado
por fragmentação, cumulatividade e complexidade — por um Imposto sobre Valor
Agregado (IVA) dual, cobrado sobre o destino e com amplo direito a crédito.

### Tributos extintos e tributos criados

| Tributos extintos | Novos tributos |
|---|---|
| PIS e Cofins (federais) | **CBS** — Contribuição sobre Bens e Serviços (União, administrada pela Receita Federal) |
| ICMS (estadual) e ISS (municipal) | **IBS** — Imposto sobre Bens e Serviços (compartilhado entre Estados, Municípios e DF) |
| IPI (alíquota zero a partir de 2027, exceto ZFM) | **Imposto Seletivo (IS)** — sobre bens e serviços prejudiciais à saúde ou ao meio ambiente |

O IBS é administrado pelo **Comitê Gestor do IBS (CGIBS)**, órgão conjunto dos
entes federativos, que arrecada e distribui a receita ao ente de destino.

### Regime Regular

O **Regime Regular** é a regra geral de incidência do IBS e da CBS: tributação
não cumulativa, ampla e uniforme sobre operações com bens e serviços
(incluindo direitos), com destaque do imposto, direito a crédito amplo e
cobrança no destino. A ele se contrapõem os **regimes diferenciados, específicos
e favorecidos** previstos na LC 214/2025 — por isso esta calculadora implementa
apenas o cálculo da regra geral.

### Cronograma de transição

| Período | O que acontece |
|---|---|
| 2026 | Ano de teste: CBS e IBS com alíquota de referência de 0,9% + 0,1% (compensável com PIS/Cofins) |
| 2027 | CBS e Imposto Seletivo em vigor; PIS/Cofins extintos; IPI zerado (exceto ZFM) |
| 2029–2032 | IBS inicia cobrança com aumento gradual; ICMS e ISS reduzidos na mesma proporção |
| 2033 | ICMS e ISS extintos; novo sistema em pleno vigor |

### Legislação de referência

| Norma | Data | O que faz |
|---|---|---|
| [EC 132/2023](https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc132.htm) | 20/12/2023 | Reforma constitucional: cria IBS, CBS e IS; define extinções e transição |
| [LC 214/2025](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp214.htm) | 16/01/2025 | Institui IBS, CBS e Imposto Seletivo: incidência, cesta básica, cashback, regimes e transição |
| [LC 227/2026](https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp227.htm) | 13/01/2026 | Institui o Comitê Gestor do IBS (CGIBS) e o processo administrativo do IBS |
| Decreto nº 12.955/2026 | 29/04/2026 | Regulamenta a LC 214/2025 |

Referências institucionais:
[Ministério da Fazenda — Reforma Tributária](https://www.gov.br/fazenda/pt-br/acesso-a-informacao/acoes-e-programas/reforma-tributaria) ·
[PGFN — Por dentro da Reforma Tributária do Consumo](https://www.gov.br/pgfn/pt-br/cidadania-tributaria/por-dentro-da-reforma-tributaria-do-consumo)

## Estrutura do monorepo

Este repositório orquestra os componentes como **submódulos Git**:

| Pasta | Repositório | Componente |
|---|---|---|
| `backend/` | [calculadora-rtc-regime-regular-node-backend](https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node-backend) | API do cálculo (IBS/CBS, Regime Regular) |
| `frontend/` | [calculadora-rtc-regime-regular-node-frontend](https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node-frontend) | Exemplos em React + TypeScript + Vite; build servido pelo backend |

## Requisitos

- Node.js 22 (ver `.nvmrc` — com nvm: `nvm use`)
- Git

## Uso

Clone com os submódulos:

```bash
git clone --recurse-submodules https://github.com/carlosdelfino/calculadora-rtc-regime-regular-node.git
```

Ou, em um clone existente:

```bash
git submodule update --init --recursive
```

```bash
nvm use
npm --prefix backend ci
npm --prefix frontend ci
npm run build
npm test
npm start
```

O frontend gerado fica em **`backend/public/`** e é servido pelo backend em
`http://127.0.0.1:3000`, na mesma origem da API. Não exige servidor frontend
separado em produção. Para desenvolvimento: `npm --prefix frontend run dev`.

### Estado da conversão

Primeira fatia funcional: bases de cálculo de mercadorias **CBS/IBS** e **IS**,
portadas de `BaseCalculoService.java`, com validação de vigência, decimais exatos,
erros seguros, logs e exemplos React/TypeScript.

Segundo pacote: `POST /calculadora/base-calculo/base-calculo-unificada` calcula
as bases RG, IS e SN para NF-e/NFC-e, com seleção por natureza, modelo e vigência.
O frontend inclui três resultados, avisos de campos ignorados e cenários restauráveis.
Este endpoint preserva a política Java: admite bases negativas e publica duas casas
com HALF_EVEN. Componentes nulos valem zero. O catálogo é limitado a 2026–2033;
fora dele os componentes são ignorados com aviso quando não zero, sem extrapolar regras.

Terceiro pacote: `POST /calculadora/base-calculo/base-calculo-unificada-nfse`
calcula `baseRG` e `baseSN` para NFS-e por opção do Simples Nacional, situação
(comum, salão parceiro, locação 99.03) e documentos de ajuste. Erros de negócio
retornam em `erros` com HTTP 200; falhas estruturais usam 422. O frontend traz
uma aba com documentos editáveis e cenários restauráveis.

Quarto pacote: `POST /calculadora/pedagio` rateia CBS, IBS estadual e IBS
municipal por trechos geográficos, com catálogos IBGE e de alíquotas extraídos
das migrações Flyway (vigência 2026). O frontend traz uma aba com trechos
editáveis, totais por tributo e cenários restauráveis.

Quinto pacote: serviços de apoio NFS-e do `NfseService` Java —
`POST /calculadora/nfse/base-calculo` (base simples com vigências 2026/2027/2033),
`POST /calculadora/nfse/indicador-operacao/validate` (combinação NBS + cClassTrib
+ cIndOp + cTribNac) e os GETs `local-operacao`, `indicador-operacao`,
`locais-fornecimento`, `locais-incidencia` e `situacoes-classificacoes-tributarias`
sobre catálogo versionado extraído das migrações Flyway (replay SQLite). O
frontend traz a aba Apoio NFS-e com cenários e consultas interativas.

Sexto pacote: dados abertos de localidades e nomenclaturas do
`DadosAbertosService` Java — `GET /calculadora/dados-abertos/ufs`,
`/ufs/municipios`, `/ncm`, `/ncm/vigentes`, `/nbs`, `/nbs/lista` e
`/nbs-aplicaveis`, com hierarquia de descrições, tributação do Imposto
Seletivo por alíquota vigente, cache público de 1h nos mesmos recursos do
Java e catálogo versionado extraído do Flyway. O frontend traz a aba Dados
abertos com consultas e listagens.

Sétimo pacote: situações (CST) e classificações tributárias (`cClassTrib`) dos
dados abertos — árvore CST → classificações por DF-e, listas e detalhe CBS/IBS
e IS, classificações por CST e validade de uma classificação para um DF-e,
com paridade verificada por oráculo diferencial contra as queries Java. O
frontend traz a aba Classificações com cenários de uso restauráveis.

Oitavo pacote: dados abertos auxiliares — fundamentações legais, alíquotas
por ente (União/UF/município), grupos de DF-e e de atores, nomenclatura por
DF-e, validadores NBS/NCM aplicável, classificações por NBS e por atores,
redutores de compra governamental, cronogramas de transferências CBS/IBS e
versão da base, completando o `DadosAbertosController` Java. O frontend traz
a aba Auxiliares.

Nono pacote: serviços operacionais — catálogo de erros
(`GET /calculadora/observabilidade/erros`), URL de download por plataforma
(`GET /calculadora/download/url`) e status de versão offline
(`GET /versao/status`), portados de `ErroService`, `DownloadService` e
`VersaoOfflineService`. O frontend traz a aba Operacional.

A apuração final dos tributos, demais tabelas fiscais, memória de cálculo,
XML e o processamento de observabilidade (`POST regime-geral`) ainda não
foram portados. Não use esta versão como
substituta integral do Java ou para validação fiscal definitiva.

A API usa contrato Fetch independente do provedor. Existem adaptadores para Node,
Vercel e Cloudflare Workers; somente Node foi validado como servidor real nesta
entrega. Os demais têm testes de contrato locais, sem deploy ou configuração
de conta. Consulte [backend/README.md](backend/README.md),
[frontend/README.md](frontend/README.md) e [REQUIREMENTS.md](REQUIREMENTS.md).

Documentação local: `/openapi.json`, `/swagger` e `/redoc`.
Rotas de cálculo públicas, sem autenticação; nenhum dado é persistido.

## Convenções

Este projeto adota convenções obrigatórias para commits e branches.
Consulte [CONVENCIONAL.md](./CONVENCIONAL.md):

- **Commits:** [Conventional Commits v1.0.0-beta.4](https://www.conventionalcommits.org/pt-br/v1.0.0-beta.4/)
- **Branches:** [Conventional Branch v1.1.0](https://conventionalbranch.org/pt-br/)

## Documentos do projeto

| Documento | Conteúdo |
|---|---|
| [GOVERNANCE.md](./GOVERNANCE.md) | Papéis, versionamento SemVer e processo decisório |
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Guia de contribuição e boas práticas de GitHub Issues |
| [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md) | Código de Conduta (Contributor Covenant 2.1) |
| [SECURITY.md](./SECURITY.md) | Política de segurança e canal privado de reporte |
| [CHANGELOG.md](./CHANGELOG.md) | Histórico de versões (Keep a Changelog) |
| [LICENSE](./LICENSE) | Licença MIT |

## Fluxo de trabalho Git

1. Abra uma issue descrevendo o que será implementado e o problema relacionado;
2. Crie uma branch convencional (`feature/`, `fix/`, `chore/`, ...);
3. Faça commits no formato Conventional Commits referenciando a issue;
4. Comente na issue explicando o que foi feito e por quê;
5. Finalize a issue após o merge.

## Autor

Carlos Delfino — <consultoria@carlosdelfino.eti.br>
WhatsApp: +55 (85) 98520-5490

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-07 | 0.11.0 | Décimo pacote: apuração final de tributos regime-geral (CBS/IBS/IS, ROC, memória de cálculo); aba Regime geral; RTC-032 a RTC-034 validados |
| 2026-12-06 | 0.10.0 | Nono pacote: serviços operacionais (catálogo de erros, download por plataforma, status de versão offline); aba Operacional; RTC-030 e RTC-031 validados |
| 2026-12-02 | 0.9.0 | Oitavo pacote: dados abertos auxiliares completam o controller Java; aba Auxiliares no frontend; RTC-028 e RTC-029 validados |
| 2026-11-27 | 0.1.0 | Inicialização do projeto e convenções Git |
| 2026-11-27 | 0.1.1 | Adicionada seção sobre a Reforma Tributária do Consumo com legislação de referência |
| 2026-11-27 | 0.1.2 | Documentada origem como port Node.js do projeto Java da Receita Federal |
| 2026-11-27 | 0.1.3 | Adicionados GOVERNANCE, CHANGELOG, LICENSE (MIT), Código de Conduta e Política de Segurança |
| 2026-11-27 | 0.1.4 | Adicionados submódulos `backend/` e `frontend/` |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
