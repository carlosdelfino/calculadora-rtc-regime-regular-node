![header](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=200&section=header&text=Requisitos%20RTC&fontSize=36&fontAlignY=35&animation=twinkling)

![visitors](https://visitor-badge.laobi.icu/badge?page_id=RapportTecnologia.AgenticSpace.rtc_requirements)
[![License: CC BY-SA 4.0](https://img.shields.io/badge/License-CC_BY--SA_4.0-blue.svg)](https://creativecommons.org/licenses/by-sa/4.0/)
![Language: Portuguese](https://img.shields.io/badge/Language-Portuguese-brightgreen.svg)
![Status](https://img.shields.io/badge/Status-Ongoing-yellow)
[![GitHub Issues](https://img.shields.io/github/issues/RapportTecnologia/AgenticSpace)](https://github.com/RapportTecnologia/AgenticSpace/issues)

# Requisitos — migração incremental Java → Node.js

## Propósito e escopo

Registrar critérios verificáveis da primeira fatia de conversão. A referência é
`calculadora-rtc-regime-regular-java`, especialmente `BaseCalculoService.java`,
os DTOs `BaseCalculoCibsInput` e `BaseCalculoISMercadoriasInput`, e os testes
`Teste_BaseCalculoCibs_Controller` e `Teste_BaseCalculoIS_Controller`.
A implementação é de homologação, não uma certificação fiscal nem migração completa.

## Pacote 11 — observabilidade incremental (2026-12-09)

- **RTC-035:** como integrador, quero processar lotes mistos sem perder os itens válidos. Aceitação: ordem por nObj, ponteiro com índice original, estados individuais, total parcial e total null sem sucessos; erros globais interrompem o lote; GET retorna 405/Allow POST. Evidência: `backend/test/calculo-tributos.test.js`.
- **RTC-036:** como usuário, quero executar um exemplo de lote misto na aba Regime geral. Aceitação: mostrar CALCULADO, INCONSISTENCIA_ENTRADA e ponteiro do segundo item. Evidência: `frontend/e2e/calculadora.spec.ts`.
- Limite explícito: sem paridade integral de códigos REG/CAL/VAL, sem acumulação de todas as violações por item e sem reprodução do paralelismo Java. Falhas técnicas não expõem mensagens internas. Reutiliza serviço criado pela Factory, Fetch e o limite HTTP de 64 KiB.
- Evidências: `cd backend && node --test --experimental-test-coverage`: **101/101**; `cd frontend && npm test`: **14/14**; `npm run test:e2e`: **14/14**, TypeScript e build aprovados. Cobertura do motor: 73,26% de linhas (72,98% registrados antes), 59,44% de ramos; HTTP: 100% de linhas. E2E inicialmente bloqueado por Chromium ausente e repetido após instalação. Logs revisados e contagens verificadas por teste. Renderização Jekyll pendente por executável indisponível no bundle; detalhes no artigo.

## Pacote 12 — validação estrutural VAL acumulada (2026-12-13)

- **RTC-037:** como integrador, quero as violações estruturais do Java acumuladas por item com códigos VAL. Aceitação: validador equivalente a Bean Validation de OperacaoInput/ItemOperacaoInput (NotNull, Pattern dígitos, Size, Min/Max, PositiveOrZero, Digits, NotEmpty, sub-objetos impostoSeletivo/tributacaoRegular/aliquotasNominais/gComponentesBC/gCompraGov); erros globais id/versao/municipio/itens → 422; violações por item → INCONSISTENCIA_ENTRADA sem tentar cálculo; ponteiros `#/itens/{i}/{campo}`. Evidência: `backend/test/calculo-tributos.test.js` (`validacao-estrutural.js`).
- **RTC-038:** como usuário, quero um exemplo mostrando várias violações acumuladas em um mesmo item. Aceitação: lote misto na aba Regime geral exibe item com VAL-004/VAL-009/VAL-013 e ponteiros. Evidência: E2E `calculadora.spec.ts`.
- Limite: validação estrutural exigida apenas no modo observabilidade (como o fluxo do ObservabilidadeService); o endpoint convencional mantém os erros atuais. Erros de negócio por item ainda usam códigos do port Node, sem equivalência integral ao ProblemType (REG/CAL).

## Pacote 13 — erros de classificação catalogados

- **RTC-039:** no modo observabilidade, mapear explicitamente as regras de nomenclatura/CST/classificação para REG-001 a REG-006 e títulos do catálogo ProblemType Java, sem classificar pelo texto da mensagem. Preservar isolamento, totais parciais, sanitização técnica e contrato HTTP convencional. Evidência: `backend/test/calculo-tributos.test.js`, seis vetores de erro e regressão HTTP 404/NOT_FOUND.
- **RTC-040:** o lote misto demonstra sucesso, VAL e REG-001/004/005. Evidência: `frontend/e2e/calculadora.spec.ts`.
- Limites: acumulação de múltiplos erros de negócio por item pendente; códigos ainda não alcançados pelo motor (REG-007, REG-017, REG-031 e demais CAL) permanecem pendentes.

### Pacote 15 — estados por categoria e códigos restantes

- **RTC-043:** no modo observabilidade, `estadoItem` deriva da categoria do erro conforme `ProblemType`/`EstadoItemEnum` Java: REG/VAL viram `INCONSISTENCIA_ENTRADA`, `CAL-007` vira `NAO_IMPLEMENTADO` e demais `CAL-*`/erros inesperados viram `FALHA_TECNICA`; erros de negócio sem marcador específico recebem REG-023 e `INVALID_FIELD` por item recebe REG-024 como fallback. Cobertos ainda REG-014 (IS informado indevidamente) e REG-022 (tributação regular indevida). Evidência: `backend/test/calculo-tributos.test.js` (RTC-043).
- **RTC-044:** o lote misto do frontend demonstra também tributação regular indevida (REG-022) com ponteiro `#/itens/6/tributacaoRegular`. Evidência: `frontend/e2e/calculadora.spec.ts`.

### Pacote 14 — códigos de negócio REG/CAL e ponteiros por campo

- **RTC-041:** no modo observabilidade, erros de negócio usam os códigos e títulos de ProblemType Java já alcançados pelo motor (REG-008 a REG-013, REG-015/016, REG-018 a REG-021, REG-025 a REG-030, REG-032 a REG-038, CAL-001/CAL-003/CAL-010) e o pointer adota o campoDefault Java (ex.: `#/itens/1/baseCalculo`, `#/itens/0/impostoSeletivo`), preservando isolamento por item, totais parciais, sanitização técnica e o contrato convencional. Evidência: `backend/test/calculo-tributos.test.js` (RTC-041).
- **RTC-042:** o lote misto do frontend demonstra também base de cálculo ausente (REG-025) com ponteiro por campo. Evidência: `frontend/e2e/calculadora.spec.ts`.
- Evidências (Node 22): `backend: node --test --experimental-test-coverage` → 104/104; `frontend: npm test` → 14/14; `npm run test:e2e` → 14/14, incluindo TypeScript/build em `backend/public`. Cobertura do motor: 73,70% linhas / 60,34% ramos (registro anterior ao pacote 12: 73,26% / 59,44%; sem baseline isolado do pacote 12). Logs revisados: metadados, códigos e contagens, sem payload fiscal. E2E repetido após instalar Chromium ausente; `git diff --check` aprovado nos três repositórios.

### Pacote 16 — formato ErroDetalhe e erros globais de observabilidade

- **RTC-045:** no modo observabilidade, erros globais de validação (VAL) e de negócio (ex.: REG-018/019) interrompem a operação com HTTP 422 e corpo `{ errors: [...] }` no leiaute ErroDetalhe do Java (`type`, `title`, `code`, `pointer`, `detail`); `type` aponta `{origem}/calculadora/observabilidade/erros?codigo={code}` e `pointer` usa `#/{campo}`. Erros por item também carregam `type` no transporte HTTP; o endpoint convencional preserva o formato de erro genérico. Evidência: `backend/test/calculo-tributos.test.js` (RTC-045).
- **RTC-046:** o frontend demonstra erro global (município incompatível) via botão "Executar com erro global", exibindo a lista errors[] com código, detalhe e ponteiro. Evidência: `frontend/e2e/calculadora.spec.ts` (RTC-046).
- Evidências (Node 22): `backend: node --test` → 107/107; `frontend: npm test` → 14/14; `npm run build`/typecheck aprovados; `npm run test:e2e` → 15/15. Logs revisados: metadados e status HTTP, sem payload fiscal.

### Pacote 17 — listagens de tipos de documento XML

- **RTC-047:** como integrador, quero as listas de tipos de documento XML por operação do XMLController Java. Aceitação: `GET /calculadora/xml/generate` retorna os 7 tipos geráveis (nfe, nfce, cte, cte-simplificado, bpe, bpe-tm, nf3e) e `GET /calculadora/xml/validate` os 8 validáveis (inclui nfse), no formato TipoDocumentoDTO; no pacote 17, ambos os POSTs retornavam 405; a geração BPe foi disponibilizada no pacote 18 (RTC-049), e a validação continua pendente com 405. Evidência: `backend/test/servicos-operacionais.test.js` (RTC-047), `TiposXmlService` em `servicos-operacionais.js`.
- **RTC-048:** a aba Operacional lista os tipos por operação (geração/validação) via cliente tipado `listarTiposXml`. Evidência: `frontend/e2e/calculadora.spec.ts` (RTC-048).
- Evidências (Node 22): `backend: node --test` → 108/108; `frontend: npm test` → 14/14; build/typecheck aprovados; `npm run test:e2e` → 16/16.

### Pacote 22 — validações, DF-e e IS sem valor (0.20.0)

- **RTC-056:** como integrador, quero as mesmas rejeições e indicadores do Java
  1.8.0. Aceitação: 19 vetores de `entradas/validacoes` com código ProblemType e
  status HTTP do Java; tpDoc tratados com 200 e não tratados com 422 REG-038;
  ajuste não implementado com 422 CAL-007/NAO_IMPLEMENTADO; cenários de alíquotas
  nominais por ano; indicadores gRed/gDif; catálogo com o `afterMigrate` do Java
  (valores do IS nulos). Evidência: `backend/test/calculo-validacoes-java.test.js`;
  gabaritos do pacote 21 continuam sem divergências.
- Limites: vetores `@Disabled` no Java (5, 9, 14, 16) e cenários de `tpdoc` que
  chamam serviços internos (modo RIGIDO) não foram portados.

### Pacote 21 — paridade com o Java 1.8.0 (0.19.0)

- **RTC-055:** como integrador, quero que a apuração Node produza o mesmo ROC que
  o Java 1.8.0. Aceitação: catálogos do Flyway V0078; nominais proibidas até 2027
  e obrigatórias a partir de 2028; REG-014 desativado; IBSCBS sempre com CST e
  cClassTrib; entes 3→Estado e 5/6→Município; redistribuição de compras
  governamentais a partir de 2027-03-01; `tpOperGov` 1–5. Evidência:
  `backend/test/calculo-paridade-java.test.js` — seis cenários de compras
  governamentais (regime geral e observabilidade) e regressão de 262 itens
  idênticos aos gabaritos Java, inclusive totais; cenários inválidos com 4xx.
  Testes anteriores de 2027 atualizados para a regra nova, sem remoção de casos.
- Limites: vetores desativados no Java (`Teste_totais_1`, `Teste_510002_1`,
  `Teste_620001_1` — ajuste não implementado) continuam fora; a saída JSON do Node
  mantém números onde o Java serializa textos formatados.

### Pacote 20 — validação XML contra XSD (0.18.0)

- **RTC-053:** como integrador, quero validar XML fiscal contra os XSD grupo ou
  nota dos oito documentos. Aceitação: catálogos compilados dos XSD do Java por
  `scripts/gerar-esquemas-xsd.mjs`; parser sem DTD/entidades externas; suporte a
  sequence, choice, any, extensões, facetas, ID e unique; os 17 XMLs válidos do
  Java e os 7 gerados pelo Node aceitos; mutações rejeitadas com regra `cvc-*`,
  linha e coluna; 422 `XML_INVALIDO` no formato de mensagem do Java, 400 para
  parâmetros, 415/413; logs só com tipo/subtipo/código. Evidência:
  `backend/test/xml-validacao.test.js`.
- **RTC-054:** como usuário, quero validar XML na aba Operacional e ver a regra
  e a posição do erro. Evidência: `frontend/test/client.test.ts` e
  `frontend/e2e/calculadora.spec.ts`.
- Limites: textos de mensagem próprios (não Xerces); sem verificação de
  assinatura ou regras de negócio da SEFAZ; facetas/construções XSD fora do
  conjunto usado pelos leiautes (union, list, subtração de classes, blocos
  Unicode) são recusadas na geração do catálogo.
- Cobertura: `parser-xml.js` 100% linhas/95,8% ramos; `validador-xsd.js` 100%
  linhas/92,2% ramos; `regex-xsd.js` 100%; `xml-validacao.js` 100% linhas.

### Pacote 19 — geração XML dos sete documentos (0.17.0)

- **RTC-051:** como integrador, quero gerar o grupo tributário XML de NF-e,
  NFC-e, CT-e, CT-e Simplificado, BPe, BPe TM e NF3e a partir do ROC.
  Aceitação: árvores geradas das classes JAXB por `scripts/gerar-esquemas-xml.mjs`;
  para `entradas/xml/entrada.json` do Java, saída idêntica a `entradas/xml/*.xml`
  (CRLF normalizado); cardinalidade, total, `ide`, atributos `nItem`/`nViagem`
  e agrupamento NF3e/BPe TM como os serviços Java; números formatados pelos
  serializers do ROC Java, textos preservados; JSON por padrão e XML bruto com
  `Accept: application/xml`; 422 `XML_TYPE_NOT_SUPPORTED`/`INVALID_ROC` sem eco;
  logs sem conteúdo. Evidência: `backend/test/xml-geracao.test.js`.
- **RTC-052:** como usuário, quero escolher o documento e serializar o ROC na
  aba Operacional. Evidência: `frontend/test/client.test.ts` e
  `frontend/e2e/calculadora.spec.ts` (NF-e, NF3e, BPe TM, CT-e inválido).
- Limites: não recalcula, não assina e não monta documento completo; exige
  IBSCBS com CST/cClassTrib (guarda mais estrita que o Java).
- Cobertura: `xml-geracao.js` 100% linhas, 97,39% ramos; `xml-esquemas.js` 100%.

### Pacote 18 — serialização do fragmento tributário BPe (0.16.0)

- **RTC-049:** como integrador, quero gerar o fragmento BPe normal a partir
  de exatamente um item ROC. Aceitação: port de `BpeXmlService` e tipos
  `bpe.normal`, namespace BPe, ordem JAXB, grupos IBS/CBS e compra
  governamental opcionais; nenhum I/O no domínio, composição pela Factory.
  `POST /calculadora/xml/generate?tipo=bpe` recebe JSON até 64 KiB e retorna
  `{ tipo, xml, nest_step }` em JSON (diferença explícita do XML bruto Java).
  Tipos omitidos/diferentes de `bpe` retornam 422 `XML_TYPE_NOT_SUPPORTED`;
  ROC malformado retorna 422 `INVALID_ROC`, campos escalares até 128
  caracteres XML 1.0, enums governamentais inteiros válidos, escape de texto
  e tags fixas. Redutor de 0 a 100 com HALF_EVEN e 2–4 casas; strings fiscais
  mantêm representação. GETs preservados, Allow correto, logs sem conteúdo.
  Evidência: `backend/test/xml-bpe.test.js` e `backend/test/adapters.test.js`.
- **RTC-050:** como usuário, quero editar o ROC e experimentar BPe simples,
  compra governamental e dois itens inválidos. Aceitação: cliente
  `gerarXmlBpe` tipado, mesma origem, XML como texto (sem HTML), exibição de
  erro HTTP e de JSON inválido, sem persistência. Evidência:
  `frontend/test/client.test.ts` e `frontend/e2e/calculadora.spec.ts`.
- Limites: o serializador não recalcula tributos, não valida XSD, não assina
  e não produz bilhete completo. Exige CST/cClassTrib na entrada, sem alegar
  validação fiscal dos valores. Campos fora do modelo XML são ignorados.
  Fonte consultada: `BpeXmlService.java`, classes JAXB `bpe.normal` e
  `ArredondamentoUtils.formatarAliquota`. Sem execução diferencial contra
  o runtime Java neste pacote. Outros serializadores e validação pendentes.
- Cobertura: novo módulo sem baseline anterior; `xml-bpe.js` passou a ter
  100% de linhas/ramos/funções nos testes do pacote. Não se infere delta de
  cobertura global a partir de percentuais históricos com escopos distintos.
- Evidências (Node 22.23.4): `backend: npm run test:coverage` e `npm run build`
  aprovados, 113/113 testes; `frontend: npm test` com 15/15 e
  `npm run test:e2e` com 17/17 (inclui TypeScript e build). Logs revisados:
  `xml.generated` registra tipo/contagem e `request.failed` registra apenas
  códigos/status. `git diff --check` nos três repositórios aprovado.

## Histórias e critérios de aceitação

| ID | História / requisito | Aceitação e evidência automatizada |
|---|---|---|
| RTC-001 | Como integrador, quero calcular bases de mercadorias CBS/IBS e IS com as fórmulas Java. | Mesmos componentes de soma e dedução; vetores Java 1290.00, 522.50, 1190.00 e 1345.00 reproduzidos em `backend/test/calculadora.test.js`. |
| RTC-002 | Como usuário dos cálculos de mercadorias, quero preservar valores decimais sem erros de ponto flutuante. | Strings de até 18 dígitos inteiros e 12 decimais; operações BigInt exatas; saída string com ao menos duas casas e sem arredondamento intermediário. Precisão superior é rejeitada. |
| RTC-003 | Como integrador dos cálculos de mercadorias, quero rejeição clara de entrada inconsistente. | Ano mínimo 2026 para CBS/IBS e 2027 para IS; PIS/COFINS rejeitados desde 2027, ICMS/ISS desde 2033; valores negativos, nulos, campos desconhecidos e base negativa rejeitados. |
| RTC-004 | Como operador, quero erros seguros e rastreabilidade sem dados fiscais nos logs. | JSON até 64 KiB; media type obrigatório; erros com code, message, details e nest_step; request ID, início, conclusão, status e duração nos logs; sem payloads/stack nas respostas. |
| RTC-005 | Como agente ou humano, quero descobrir e utilizar a API. | OpenAPI 3.1 em `/openapi.json`, Swagger em `/swagger`, ReDoc em `/redoc`; operações de cálculo declaram sem autenticação, nível público e uso humano permitido. |
| RTC-006 | Como usuário, quero exemplos de consumo extensíveis com estados de sucesso e falha. | React/TypeScript com cliente injetável via Factory, exemplos CBS/IBS e IS, timeout, formulário acessível e valores monetários enviados como strings; testes de cliente e E2E. |
| RTC-007 | Como operador, quero distribuir frontend e backend em uma única aplicação. | Build em `backend/public/`; Node serve assets, fallback SPA somente em navegação HTML e nunca para API; arquivos privados/ocultos e assets ausentes não são entregues; verificação E2E desktop/celular. |
| RTC-008 | Como mantenedor, quero portabilidade sem reescrever regras fiscais. | Núcleo sem imports Node/provedor; adaptadores Node, Vercel Fetch e Worker com ASSETS; testes locais dos contratos dos adaptadores. Validação nativa e deploy nos provedores permanecem pendentes. |
| RTC-009 | Como integrador, quero obter as bases RG, IS e SN em uma operação NF-e/NFC-e. | Endpoint `/calculadora/base-calculo/base-calculo-unificada`; vetores Java NF-e 850.00, NFC-e 830.00, serviço 980.00 e base negativa -100.00 em `backend/test/unificada.test.js`; três bases publicadas. |
| RTC-010 | Como usuário, quero avisos quando o contexto torna um componente inaplicável. | Catálogo dos 15 elementos Java, modelos 55/65 e natureza BEM/SERVICO; prioridade vigência → natureza → modelo; apenas não zero gera aviso; nulo/omitido vale zero; valores negativos são rejeitados mesmo ignorados; ordem estável no Node. |
| RTC-011 | Como integrador, quero publicação idêntica à política numérica do endpoint Java. | Soma/subtração exatas e publicação HALF_EVEN uma vez em duas casas; empates pares/ímpares, resultados negativos, transporte de centavo e zero negativo testados. Os contratos do primeiro pacote não mudam. |
| RTC-012 | Como operador, quero descobrir e rastrear a nova operação sem dados fiscais nos logs. | OpenAPI/Swagger/ReDoc com contrato flat, erros, acesso público e nest_step; logs de avisos somente com quantidade, tipo e request ID; testes de HTTP e adaptadores. |
| RTC-013 | Como usuário, quero explorar cenários da base unificada no frontend. | Formulário contextual, três resultados, avisos, cenários restauráveis, JSON e layout móvel; cliente tipado e E2E contra backend real. |
| RTC-014 | Como integrador, quero obter as bases RG e SN da NFS-e em uma operação. | Endpoint `/calculadora/base-calculo/base-calculo-unificada-nfse`; vetores Java comum/salão 80.00, locação 89.00 e 351.35/360.00, doc9 em salão com regime 1/2 deduz do SN; em `backend/test/nfse.test.js`. |
| RTC-015 | Como integrador, quero os diagnósticos de negócio do Java em HTTP 200. | `erros` com código+mensagem: EXXX-REGAP (optante sem regime; não optante com regime), E1534 (ajustes ≥ vServ), LEIAUTE-XTP (199 sem descrição, doc excluído), EXXX-LOC-SN (locação vedada p/ MEI e ME/EPP), E0436 (docs com MEI) e BASE-NEGATIVA por base publicada negativa. MEI retorna bases nulas e aviso E1302; pendente gera aviso. |
| RTC-016 | Como integrador, quero o produto percentual da locação exato até a publicação. | Copropriedade multiplica vTotOper/vDescIncondTot/somaAjustes em unidades de 10^-24 sem arredondamento intermediário; publicação HALF_EVEN única. somaAjustes não deduz da base SN. Casos de empate e fração sub-centesimal testados. |
| RTC-017 | Como operador, quero fronteira clara entre falha estrutural e diagnóstico NFS-e. | Contexto, enums, grupos e campos inválidos rejeitam com 422/erro estruturado; tipos de ajuste desconhecidos viram aviso; OpenAPI documenta o endpoint, acesso público e `nest_step`; logs só com quantidade/tipo. |
| RTC-018 | Como usuário, quero explorar NFS-e no frontend com documentos e locação. | Aba com situações, regimes, linhas de ajuste adicionáveis/removíveis, grupo locacao, quatro cenários restauráveis, bases nuláveis, avisos e erros de negócio; cliente tipado e E2E contra backend real. |
| RTC-019 | Como integrador, quero o rateio de CBS/IBS por trecho de pedágio do Java. | Endpoint `/calculadora/pedagio`; vetor oficial `PedagioServiceTest` (base 200, extensões 10/20/30/40, CBS 1.80 e IBS UF 0.20) e rateio por maior resto em `backend/test/pedagio.test.js`; catálogo IBGE de UF/município e `ALIQUOTA_REFERENCIA` extraídos do Flyway SQL (vigência 2026 após V0015/V0053). |
| RTC-020 | Como usuário, quero explorar o pedágio no frontend com trechos editáveis. | Aba Pedágio com cabeçalho da operação, linhas de trecho adicionáveis/removíveis, quatro cenários restauráveis (incluindo divergência UF/município e data fora de vigência), tabela por tributo, totais e JSON; cliente tipado `calculatePedagio` e E2E contra backend real. |
| RTC-021 | Como integrador, quero os serviços de apoio NFS-e do `NfseService` Java. | Endpoints `/calculadora/nfse/base-calculo`, `/calculadora/nfse/indicador-operacao/validate` e GETs `local-operacao`, `indicador-operacao`, `locais-fornecimento`, `locais-incidencia` e `situacoes-classificacoes-tributarias`; vetores `NfseServiceTest` (70.75, vigências 2027/2033, fallback 000001) em `backend/test/nfse-apoio.test.js`; catálogo `nfse-catalogo.js` extraído do Flyway SQL por replay SQLite embarcado. |
| RTC-022 | Como usuário, quero explorar o apoio NFS-e no frontend. | Aba Apoio NFS-e com base simples (quatro cenários restauráveis, incluindo base negativa e PIS em 2027), validador de combinação NBS/cClassTrib/cIndOp/cTribNac e consultas de catálogo; cliente tipado e E2E contra backend real. |
| RTC-023 | Como integrador, quero os dados abertos de localidades e nomenclaturas do `DadosAbertosService` Java. | GETs `/calculadora/dados-abertos/ufs`, `/ufs/municipios`, `/ncm`, `/ncm/vigentes`, `/nbs`, `/nbs/lista` e `/nbs-aplicaveis`; hierarquia NCM/NBS, tributação IS por alíquota vigente com prefixo mais longo, exceções e fallback de NBS sem vínculo reproduzidos; cache público de 1h nos mesmos recursos do Java e `x-warning-dados-simulados` para tributado a partir de 2027; catálogo `dados-abertos-catalogo.js` extraído do Flyway; testes em `backend/test/dados-abertos.test.js`. |
| RTC-024 | Como usuário, quero explorar os dados abertos no frontend. | Aba Dados abertos com consulta NCM/NBS (hierarquia e alíquotas IS) e listagens de UFs, municípios, NCMs vigentes, NBS e NBS aplicáveis por cClassTrib; cliente tipado com sete métodos e E2E contra backend real. |
| RTC-025 | Como integrador, quero as situações (CST) e classificações tributárias (cClassTrib) do `DadosAbertosService` Java. | GETs `situacoes-tributarias/{cbs-ibs,is,imposto-seletivo}`, `classificacoes-tributarias/{cbs-ibs,imposto-seletivo}`, `.../{cbs-ibs,is}/class-trib/{c}`, `.../{cbs-ibs,imposto-seletivo}/{cst}`, `.../cbs-ibs/{siglaDfe}/{c}` e o legado `/{idSituacaoTributaria}`; vigências por query como no Java; sigla DF-e normalizada (422 se desconhecida); 404 `CLASSIFICACAO_NAO_ENCONTRADA` com a mensagem Java; cache público na árvore CST; `x-warning-dados-simulados` na lista IS a partir de 2027; paridade verificada por oráculo diferencial; testes em `backend/test/classificacoes.test.js`. |
| RTC-026 | Como mantenedor, quero o roteamento de dados abertos extensível e documentado. | `src/http/dados-abertos-rotas.js` com rotas estáticas e paramétricas na precedência do Spring; segmentos Java não portados (`por-atores`, `nbs`, `nbs-aplicavel`, `ncm-aplicavel`) → 404; segmento mal codificado → 400 `INVALID_PATH`; 405 com `allow: GET, HEAD`; OpenAPI com parâmetros, cabeçalhos e `deprecated` no endpoint legado. |
| RTC-027 | Como usuário, quero explorar classificações tributárias no frontend. | Aba Classificações com cenários restauráveis, detalhe de cClassTrib, validade por DF-e e listagens (árvore CST, todas, por CST) com aviso de dados simulados; cliente tipado com cinco métodos e E2E contra backend real; abas registradas declarativamente. |
| RTC-028 | Como integrador, quero os dados abertos auxiliares restantes do `DadosAbertosController` Java. | GETs `fundamentacoes-legais`, `aliquota-{uniao,uf,municipio}`, `dfe/grupos`, `ator/grupos`, `nomenclatura/{siglaDfe}/{cClassTrib}`, `classificacoes-tributarias/{nbs,nbs-aplicavel,ncm-aplicavel,cbs-ibs/por-atores}`, `redutores-compra-governamental`, `transferencias-{cbs,ibs}` e `versao`; parâmetros obrigatórios e precedência 404/422 como no Java; tabela-verdade A/E/S dos validadores; cache público nas mesmas operações; testes em `backend/test/dados-abertos-auxiliares.test.js` e oráculo diferencial (54 casos). |
| RTC-029 | Como usuário, quero explorar os dados abertos auxiliares no frontend. | Aba Auxiliares com cenários restauráveis, consulta parametrizada (nomenclatura, validadores, alíquota por ente, fundamentações) e catálogos (grupos DF-e/atores, por NBS, por atores, cronogramas e versão); cliente tipado com doze métodos e E2E contra backend real. |
| RTC-030 | Como operador, quero os serviços operacionais portados do Java. | `GET /calculadora/observabilidade/erros?codigo=` com catálogo `catalogo-erros.js` (ProblemType + CodigoValidacao, precedência de tipos, 404 desconhecido); `GET /calculadora/download/url?platform=` com normalização trim/minúsculas, 404 desconhecida, 204 sem URL e `{ "downloadUrl" }` configurada; `GET /versao/status` com comparação SemVer por prefixo `major.minor.patch`, igualdade exata de versão/data da base e absorção de falha remota; testes em `backend/test/servicos-operacionais.test.js`. |
| RTC-031 | Como usuário, quero explorar os recursos operacionais no frontend. | Aba Operacional com cenários restauráveis (erro conhecido/desconhecido, plataforma configurada/sem URL/desconhecida, status de versão); cliente tipado com três métodos e E2E contra backend real. |
| RTC-032 | Como operador, quero a apuração final de tributos do regime geral. | `POST /calculadora/regime-geral` portando CalculadoraService/ProcessamentoItemService/CalculoCbsIbsService/CalculoImpostoSeletivoService/MemoriaCalculoService: resolução de classificação (CBS/IBS tributo 2, IS tributo 1) e tratamento vigente, vínculo DF-e, nomenclatura NCM/NBS (mutuamente exclusivos, completude 8/9 dígitos, anexos vigentes com exceções, exceções 200038/515001, trio rígido e modo permissivo), validação de base legada/componentes e CST, Imposto Seletivo apenas em NF-e/NFC-e com ad valorem/ad rem do catálogo ou nominal, alíquotas nominais obrigatórias em 2027+ para CST do grupo (proibidas antes), avaliação das expressões TRTR_* com parser aritmético restrito sobre decimal exato equivalente a BigDecimal (MathContext 34, HALF_EVEN, publicação 4/2 casas), saída ROC com objetos/totais/memória; testes em `backend/test/calculo-tributos.test.js`. |
| RTC-033 | Como auditor, quero a memória de cálculo e os interruptores do Java. | `CLTR_MEMORIA_CALCULO` com placeholders `[norma]`, `[tratamento]`, `[base_calculo]` etc. substituídos em formato pt-BR (`LC 214/2025`, `0,9000%`); RTC_IBS_ENABLED e RTC_MEMORIA_CALCULO_ENABLED equivalentes a application.ibs.enabled e memoriacalculo.enabled; injeção de catálogo permite desativar IBS/memória em testes. |
| RTC-034 | Como usuário, quero apurar tributos no frontend. | Aba Regime geral com formulário ROC (operação, item, nominais), cenários restauráveis (integral 2026, nominais 2027, IS sobre cigarro, NCM+NBS, classificação inexistente), resultado com grupos CBS/IBS/IS, memória de cálculo e contrato JSON; cliente tipado `calcularRegimeGeral` e E2E contra backend real. |

## Contrato e segurança

As quatro operações POST preservam os caminhos Java em `/calculadora/base-calculo/`.
Componentes omitidos valem zero. Os valores retornados são strings decimais;
a validação de domínio usa HTTP 422, ao contrário do HTTP 400 nos testes Java.
JSON malformado usa 400, método inválido 405, limite de corpo 413, media type 415.
O campo de orientação é **`nest_step`**, conforme regra local, não `next_step`.
O documento OpenAPI é retornado diretamente como especificação, não envelopado.

O endpoint unificado preserva o contrato flat do DTO Java: `anoFatoGerador`,
`tipoDocumento` 55/65, `natureza` e quinze componentes opcionais. Publica as três
bases com duas casas HALF_EVEN. Nulos valem zero, componentes não negativos fora
de contexto são ignorados com aviso e bases negativas são permitidas, conforme
Java; isso não modifica RTC-002/003 dos endpoints de mercadorias. A normalização
aceita caixa e acentos em BEM/SERVICO. Há limite operacional local de ano 1–9999
e de entrada monetária de 18 inteiros/12 decimais; maior precisão é rejeitada,
sem truncamento. O BigDecimal Java possui precisão interna mais ampla.

O catálogo portado termina em 2033; fora de 2026–2033, todas as bases são zero,
com aviso por componente não zero. Não inferimos vigência futura nem rejeitamos
um ano fora do catálogo como se fosse uma regra fiscal do Java. A ordem dos
avisos é determinística no Node; o serviço original itera um Set sem ordem garantida.
O novo cálculo é público e não adiciona persistência, login ou integração externa.

O endpoint NFS-e preserva o contrato flat do DTO Java: `anoFatoGerador`,
`opSimpNac` (1–4), `situacao` (comum, salaoParceiro, locacao9903),
`regApIBSCBSSN` (1–3), cinco componentes monetários **com sinal**,
`documentos` de ajuste e o grupo `locacao` completo. Diagnósticos de negócio
retornam em `erros` com HTTP 200 (distinção do Java), enquanto falhas
estruturais de tipos, enums e grupos usam 422. MEI devolve bases nulas e
encerra cedo; `baseSN` é nula para não optante, MEI e optante sem regime.
Na locação, o percentual é multiplicado em unidades de 10^-24 antes das
deduções — a mesma política do BigDecimal Java, publicada uma vez com
HALF_EVEN. `somaAjustesLocImoveis` deduz apenas da base RG. A vigência
aplicada segue os vetores Java: PIS/COFINS somente em 2026 e ISSQN até 2032;
não extrapolamos regras além do que os testes cobrem.

O endpoint de pedágio preserva o contrato Java de `PedagioInput`/`PedagioOutput`:
`dataHoraEmissao` com fuso, origem, `cst`, `cClassTrib`, `baseCalculo` (13v2) e
`trechos` não vazios. A divisão interna usa unidades de 10^-36 e a publicação
segue a política `ArredondamentoUtils`: total do tributo HALF_EVEN uma vez,
parcela truncada no centavo e resto distribuído ao maior resto (empate pelo
menor número de trecho). A alíquota efetiva do trecho é informativa, em quatro
casas. Município inexistente ou fora da UF e alíquota fora de vigência usam 404;
estrutura inválida, número duplicado e extensão total zero usam 422 — o Java
mapeia `CampoInvalidoException` para 400 e divisão por zero para 500; o Node
uniformiza em 422 com `code` específico. Valores são emitidos como números JSON,
como no Java, não strings. O cabeçalho `x-warning-dados-simulados` (valor 1,
CASO_GERAL) é emitido quando calculável a partir de 2027-01-01; com o catálogo
vigente restrito a 2026, essa data já rejeita por alíquota não encontrada — o
comportamento é mantido para vigências futuras do catálogo. Não há simulação de
alíquotas fora das tabelas Flyway.

Os serviços de apoio NFS-e seguem o `NfseService`/`IndicadorOperacaoRepository`:
a base simples deduz `descontoIncondicional`, `vCalcReeRepRes`,
`vCalcDedRedIBSCBS`, `iss`, `pis` e `cofins` de `valorServico`, com ano mínimo
2026, proibição de PIS/COFINS a partir de 2027 e de ISS a partir de 2033 e
rejeição de base negativa — tudo com 422. O validador de combinação consulta o
vínculo vigente em `CLASSIF_NBS_INDOP_LC` (NBS + cClassTrib + cIndOp na data) e
aceita `cTribNac` opcional de 4 ou 6 dígitos, formatado como no Java
(`0101` → `1.01`, `010101` → `1.01.01`). O local da operação devolve fornecimento
e incidência do indicador na data (404 fora de vigência). Os indicadores são
listados por data com `nbs` opcional; sem vínculo, aplica-se o fallback Java
para a lista geral, e NBS inexistente retorna 404. As situações por NBS usam o
fallback `000001` do Java quando não há vínculo. Os catálogos vivem em
`src/data/nfse-catalogo.js`, gerado por `scripts/gerar-catalogo-flyway.mjs` com
replay transacional das 74 migrações Flyway em SQLite embarcado — mesma fonte
dos catálogos de localidades e alíquotas. Arrays seguem o contrato Java sem
`nest_step`; objetos únicos o incluem.

Não há cadastro, login, persistência ou rotas privadas nesta fatia. Todas as
operações disponíveis são públicas, sem autenticação, para agente público e humanos.
Qualquer futura rota privada requer decisão específica de autenticação e autorização;
não há implementação de identidade blockchain nesta entrega. HTTPS e proteção
contra abuso devem ser configurados antes de exposição pública.
Swagger/ReDoc usam CDN versionada; a API e o frontend gerado não exigem a CDN.
Arquivos em `backend/public/` são públicos e não devem conter dados privados.

## Arquitetura e operação

Domínio determinístico → serviços compostos por Factory → aplicação Fetch →
adaptadores de transporte/arquivos. Estratégias por cálculo compartilham as
validações sem depender de servidor, banco ou provedor. Frontend organizado por
funcionalidade, com contratos tipados e sem regras fiscais duplicadas.

Backend e frontend são submódulos Git independentes. Não há workspace npm.
Use Node 22. Instale com `npm --prefix backend ci` e `npm --prefix frontend ci`.
`npm run build` na raiz gera o frontend em `backend/public/`; `npm start` inicia
o backend na porta 3000. `HOST` e `PORT` configuram a interface e porta.
O build não apaga arquivos existentes no destino; prefira checkout limpo em CI
para não acumular assets antigos. Artefatos são ignorados no Git.

## Estratégia de validação e PDCL

1. **Plan:** comparar fórmulas, DTOs, vigências e vetores Java, explicitando diferenças.
2. **Do:** implementar fatia pequena com testes determinísticos, logs seguros e documentação.
3. **Check Logs:** executar `npm test`, `npm run build`,
   `npm --prefix backend run test:coverage` e
   `PLAYWRIGHT_CHANNEL=chrome npm --prefix frontend run test:e2e` quando Chrome
   estiver instalado; caso contrário instalar Chromium do Playwright e omitir a variável.
4. **Loop:** corrigir divergências e repetir. Auditar dependências de ambos os módulos.

Os nomes dos testes registram os IDs acima. A suíte cobre unidades, HTTP real,
adaptadores com colaboradores de teste e navegador contra backend real, sem
chamadas fiscais externas. Testes Java não são executados pela suíte Node.
Cobertura é medida progressivamente; não há alegação de paridade integral.

## Evidências da primeira entrega — 2026-11-27

Validação executada com Node 22.23.4:

| Comando / camada | Resultado |
|---|---|
| `npm test` | 14 testes backend e 4 testes do cliente frontend aprovados. |
| `npm run build` | Verificação de sintaxe backend, TypeScript e geração Vite em `backend/public/` aprovadas. |
| `PLAYWRIGHT_CHANNEL=chrome npm --prefix frontend run test:e2e` | 2 cenários aprovados contra backend real: dois cálculos, rejeição fiscal, navegação SPA, API isolada e viewport móvel. |
| `npm --prefix backend run test:coverage` | Domínio com 100% de linhas, ramos e funções; aplicação HTTP com 100% de linhas e 95,92% de ramos; adaptador Node com 89,47% de linhas e 85,71% de ramos. |
| `npm audit` em backend e frontend | Nenhuma vulnerabilidade reportada após atualizar Vite para 6.4.6. |
| `git diff --check` na raiz e nos dois submódulos | Sem erros de whitespace. |

Na primeira medição, o domínio tinha 96,92% de linhas e 92,86% de ramos;
os testes de fronteira ampliaram ambos para 100%. Não havia módulo anterior
para comparação histórica. A cobertura do relatório inclui comentários/linhas
segundo o contador nativo do Node; não é evidência de paridade fiscal integral.
Continuam sem cobertura dirigida os erros de filesystem fora de ENOENT/ENOTDIR
e falhas de transporte depois do início da resposta. A suíte Java e os runtimes
nativos Vercel/Cloudflare não foram executados.

O E2E inicialmente detectou `Illegal invocation` ao chamar `fetch` como método
da instância do cliente. A invocação foi desacoplada do receiver, coberta por
regressão unitária e revalidada no navegador. Logs revisados mostraram respostas
200 para cálculos válidos, 422 para base negativa e 404 para API/assets ausentes,
sem registrar valores fiscais nem payloads. Requisitos RTC-001 a RTC-008 foram
exercitados no escopo local descrito na tabela de aceitação.

## Evidências do segundo pacote — 2026-11-27

Escopo: RTC-009 a RTC-013, preservando RTC-001 a RTC-008. Foram transcritos os
vetores de `BaseCalculoUnificadaServiceTest.java` e as quinze regras de
`ElementoBaseCalculo.java`; a suíte Java não foi executada nem alterada.

- `npm test`: **22 testes backend e 5 testes de cliente aprovados**
  (antes: 14 e 4). O teste inicial falhou pela ausência da Factory unificada;
  a implementação passou após adicionar serviço, catálogo e rota.
- `npm run build`: sintaxe backend, TypeScript e Vite aprovados; artefatos em
  `backend/public/`, sem dependências adicionais.
- `PLAYWRIGHT_CHANNEL=chrome npm --prefix frontend run test:e2e`: **4 cenários
  aprovados** (antes: 2), incluindo as três bases, avisos, restauração de cenário,
  tela móvel e recuperação após falha de transporte induzida. As respostas fiscais
  usam backend real; o teste de indisponibilidade apenas interrompe a chamada local.
- `npm --prefix backend run test:coverage`: domínio anterior manteve **100% de
  linhas/ramos/funções**; novos módulos `base-unificada`, `fiscal-decimal` e
  `validation-error` também atingiram **100%**. Aplicação HTTP: ramos de 95,92%
  para **96,72%**, mantendo 100% de linhas e funções. Continuam os riscos de I/O
  e transporte do adaptador Node já descritos na primeira entrega.
- Adaptadores Worker/Vercel locais reproduziram sucesso, avisos, HALF_EVEN e 422
  do novo endpoint. Não houve deploy nem execução nos runtimes nativos.
- Logs revisados: `calculation.warnings` com `kind`, `count` e `requestId`, sem
  componentes monetários; respostas 200 e rejeições 422 esperadas. Campos não
  aplicáveis e bases negativas não são tratados como erro no endpoint unificado.

Documentos atualizados são renderizados localmente com Python-Markdown (tabelas
e blocos de código) e os novos destinos locais foram conferidos. O build completo
Jekyll não foi executado: o binário Bundler instalado não possui interpretador
funcional neste ambiente. Não houve alteração de Ruby, Git ou configuração de CI.

## Evidências do terceiro pacote — 2026-11-29

Escopo: RTC-014 a RTC-018, preservando RTC-001 a RTC-013. Foram transcritos os
vetores de `Teste_BaseCalculoUnificadaNfse_Controller.java` e as regras dos
enums `SituacaoOperacaoNfse`, `OpcaoSimplesNacional`, `RegimeApuracaoIbsCbsSN` e
`TipoAjusteNfse`; a suíte Java não foi executada nem alterada.

- `npm test`: **30 testes backend e 6 testes de cliente aprovados**
  (antes: 22 e 5). O teste inicial falhou pela ausência da Factory NFS-e e
  depois revelou duas correções de fidelidade: `somaAjustesLocImoveis` não deduz
  da base SN e o percentual de copropriedade exigia unidades de 10^-24 para
  não truncar antes da publicação HALF_EVEN.
- `npm run build`: sintaxe backend, TypeScript e Vite aprovados; artefatos em
  `backend/public/`, sem dependências adicionais.
- `PLAYWRIGHT_CHANNEL=chrome npm --prefix frontend run test:e2e`: **6 cenários
  aprovados** (antes: 4), incluindo documentos editáveis, locação, MEI com
  bases nulas, erro estrutural de locacao ausente e recuperação de estado após
  falha de transporte induzida. Respostas fiscais vêm do backend real.
- `npm --prefix backend run test:coverage`: `base-unificada-nfse.js` com
  **100% de linhas e funções, 97,79% de ramos**; total do backend 99,32% de
  linhas e 97,72% de ramos. Continuam os riscos de I/O do adaptador Node já
  descritos.
- Adaptadores Worker/Vercel locais reproduziram o contrato NFS-e. Não houve
  deploy nem execução nos runtimes nativos.
- Logs revisados: `calculation.business-errors` e `calculation.warnings`
  registram apenas `kind`, `count` e `requestId`; respostas 200 com `erros`
  e rejeições 422 conferidas sem valores fiscais.

## Evidências do quarto pacote — 2026-11-29

Escopo: RTC-019 e RTC-020, preservando RTC-001 a RTC-018. Foram transcritos os
vetores de `PedagioServiceTest`/`PedagioControllerTest` e a política
`ArredondamentoUtils.ratearValorFiscal`; os catálogos `UF`, `MUNICIPIO`,
`ALIQUOTA_REFERENCIA` e `ALIQUOTA_PADRAO` foram extraídos das migrações Flyway
(B0001, V0003, V0015, V0053), resultando em alíquotas somente para 2026.
A suíte Java não foi executada nem alterada.

- `npm --prefix backend test`: **45 testes aprovados** (antes: 30), incluindo o
  vetor oficial, maior resto, ordenação, duplicados, divergências UF/município,
  entidades inexistentes, extensão total zero e vigência.
- `npm --prefix frontend test`: **7 testes de cliente aprovados** (antes: 6).
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **7 cenários aprovados** (antes: 6),
  com Chromium do Playwright instalado neste ambiente; inclui rateio, edição de
  trechos, erros 404 e recuperação de transporte.
- `npm --prefix backend run test:coverage`: `pedagio.js` com **94,95% de
  linhas, 82,42% de ramos e 94,12% de funções**; catálogos `localidades.js` e
  `aliquotas-padrao.js` com 100%. Ramos sem cobertura são as formas de aplicação
  de `ALIQUOTA_PADRAO` (catálogo vazio após V0015) e a UF inexistente alcançável
  apenas via trecho sem município validado — caminho coberto pelo erro
  `MUNICIPIO_NAO_PERTENCE_UF`. Total do backend: 98,90% de linhas.
- Logs revisados: `request.failed` com `code`/`status` e
  `calculation.simulated-data` sem valores fiscais; respostas 200, 404 e 422
  conferidas.

## Evidências do quinto pacote — 2026-11-29

Escopo: RTC-021 e RTC-022, preservando RTC-001 a RTC-020. Foram transcritos os
vetores de `NfseServiceTest`/`NfseControllerTest` e as consultas do
`IndicadorOperacaoRepository`; o catálogo foi gerado por replay transacional
das migrações Flyway em `node:sqlite` (74 arquivos, zero falhas; NBS 1.237,
vínculos CNIL 3.280, indicadores IOIC 66, classificações CLTR 202 e situações
SITR 25). A suíte Java não foi executada nem alterada.

- `npm --prefix backend test`: **59 testes aprovados** (antes: 45), incluindo
  base 70.75, vigências 2027/2033, base negativa, formatação `cTribNac` 4/6
  dígitos, local da operação, fallback de indicadores por NBS e fallback de
  classificação 000001; um defeito real de inicialização do catálogo de
  classificações foi detectado pelo teste e corrigido.
- `npm --prefix frontend test`: **8 testes de cliente aprovados** (antes: 7),
  cobrindo os seis métodos novos, serialização, erro 404 e resposta inesperada.
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **8 cenários aprovados** (antes: 7),
  com base 70.75, erro de base negativa, combinação válida, local da operação
  (11/domicílio do adquirente), tabela de situações e layout móvel.
- `npm --prefix backend run test:coverage`: `nfse-apoio.js` com **99,35% de
  linhas, 82,95% de ramos e 87,18% de funções** e `nfse-catalogo.js` com 100%;
  o único trecho sem cobertura é a lista `describe()` de operações, inalcançável
  via HTTP. Total do backend: ~98,9% de linhas.
- Logs revisados: `request.failed` com `code`/`status` e nenhum valor fiscal;
  respostas 200, 404 e 422 conferidas.

## Evidências do sexto pacote — 2026-11-30

Escopo: RTC-023 e RTC-024, preservando RTC-001 a RTC-022. Foram transcritas as
consultas de localidades e nomenclaturas de `DadosAbertosService` e dos
repositórios `NcmRepository`, `NbsRepository`, `NbsAplicavelRepository`,
`AliquotaAdValoremProdutoRepository`, `AliquotaAdRemProdutoRepository` e
`AliquotaAdValoremServicoRepository`; o catálogo `dados-abertos-catalogo.js`
foi gerado pelo replay Flyway já existente (NCM 15.162, NBS 1.237,
NBS_APLICAVEL 118, alíquotas ad valorem 46, vínculos produto 331 e ad rem 3;
sem alíquota de serviço no banco de homologação). A suíte Java não foi
executada nem alterada.

- `npm --prefix backend test`: **66 testes aprovados** (antes: 59), incluindo
  UFs/municípios com `Cache-Control: public, max-age=3600`, NCM 24021000
  tributado via ad rem (21,3 VN) a partir de 2027 e não tributado em 2026,
  warning simulado, 404 `NCM_NAO_ENCONTRADA`/`NBS_NAO_ENCONTRADA`/
  `CLASSIFICACAO_NAO_ENCONTRADA`, NCMs vigentes só com 8 dígitos e fallback de
  classificação sem vínculo para a lista completa de NBS.
- `npm --prefix frontend test`: **9 testes de cliente aprovados** (antes: 8),
  cobrindo os sete métodos novos, serialização, erro 404 e resposta
  inesperada.
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **9 cenários aprovados** (antes: 8),
  com NCM tributado (ad rem 21,3 VN), NBS não tributada, NBS aplicáveis por
  cClassTrib e layout móvel.
- `npm --prefix backend run test:coverage`: `dados-abertos.js` com **99,16% de
  linhas, 92,86% de ramos e 91,89% de funções** e `dados-abertos-catalogo.js`
  com 100%; `application.js` em 100% de linhas. Total do backend: ~98,9%.
- Logs revisados: `calculation.simulated-data` apenas com `kind`/`warning`;
  `request.failed` com `code`/`status`; nenhum valor fiscal registrado.

## Evidências do sétimo pacote — 2026-12-01

Escopo: RTC-025 a RTC-027, preservando RTC-001 a RTC-024. Foram transcritas as
queries nativas de `TratamentoClassificacaoRepository`,
`TipoDfeClassificacaoRepository` e `SituacaoTributariaRepository` e os
mapeamentos de `DadosAbertosService`; o catálogo `classificacoes-catalogo.js`
foi gerado pelo replay Flyway (os dois catálogos anteriores foram regenerados
sem diferença). A suíte Java não foi executada nem alterada.

- Oráculo diferencial (fora do repositório): queries Java extraídas dos
  repositórios executadas no replay SQLite × serviço Node, para 7 datas
  (1980 a 2033), todos os códigos de classificação, CSTs, IDs de situação e
  9 grafias de sigla DF-e: **7.252 casos, 0 divergências** (JSON comparado com
  ordem dos campos).
- `npm --prefix backend test`: **74 testes aprovados** (antes: 66), com os
  vetores de `Teste_dadosabertos_3/4/5/9/10/11/13` (000001, 410002 com tpRBSN 0,
  999999 e 1980 → 404, `XXXX` → 422, `nf-e ` normalizada, datas anteriores → `[]`).
- `npm --prefix frontend test`: **10 testes de cliente aprovados** (antes: 9).
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **10 cenários aprovados** (antes: 9),
  incluindo redução de 60% do 200032, validade NFS-e (não) × NF-e (sim), árvore
  CST filtrada por NF-e, aviso de dados simulados do IS e erro 404.
- `npm --prefix backend run test:coverage`: `classificacoes-tributarias.js` com
  **100% de linhas e funções e 98,01% de ramos**; `dados-abertos-rotas.js`,
  `data-referencia.js` e o catálogo com 100%. Total do backend: 99,34% de linhas.
- Logs revisados: `calculation.simulated-data` apenas com `kind`/`warning`;
  `request.failed` com `code`/`status`; nenhum código consultado registrado.

## Evidências do oitavo pacote — 2026-12-02

Escopo: RTC-028 e RTC-029, preservando RTC-001 a RTC-027. Completa o
`DadosAbertosController` Java: `src/domain/dados-abertos-auxiliares.js` +
`consultarClassificacoesCbsIbsPorAtores` sobre os catálogos Flyway estendidos
(14 tabelas novas em `gerar-catalogo-flyway.mjs`; os catálogos anteriores
regenerados sem diferença). A suíte Java não foi executada nem alterada.

- Oráculo diferencial (fora do repositório): queries Java no replay SQLite ×
  serviço Node para fundamentações, alíquotas por ente, grupos DF-e/atores,
  nomenclatura, validadores e por-atores em 6 datas: **54 casos, 0
  divergências**. O oráculo flagrou e a implementação corrigiu: ordenação de
  grupos por `GRDF_ID`/`GRAT_ORDEM` (não por primeira ocorrência) e obrigação
  de `codigoUf`/`codigoMunicipio`.
- `npm --prefix backend test`: **84 testes aprovados** (antes: 74), incluindo
  catálogo injetável para tributo ausente, alíquota própria e versão
  `-SNAPSHOT-`; os testes do sétimo pacote ajustados às rotas portadas.
- `npm --prefix frontend test`: **11 testes de cliente aprovados** (antes: 10).
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **11 cenários aprovados** (antes: 10),
  incluindo nomenclatura `EXCECAO_NCM`, validadores válido/inválido, alíquota
  de UF, grupos DF-e, classificações por NBS e erro 404.
- `npm --prefix backend run test:coverage`: `dados-abertos-auxiliares.js` com
  **99,28% de linhas**, `dados-abertos-rotas.js` com 100%; total 99,26%.
- Logs revisados: `request.failed` com `code`/`status`; nenhum valor fiscal
  nem código consultado registrado.

## Evidências do nono pacote — 2026-12-06

Escopo: RTC-030 e RTC-031, preservando RTC-001 a RTC-029. Foram portados os
serviços operacionais `ErroService`, `DownloadService` e
`VersaoOfflineService` do Java em `src/domain/servicos-operacionais.js`, com
o catálogo versionado `src/data/catalogo-erros.js` extraído dos enums
`ProblemType` e `CodigoValidacao`. A suíte Java não foi executada nem
alterada.

- `npm --prefix backend test`: **89 testes aprovados** (antes: 84), cobrindo
  precedência REG/CAL sobre VAL, 404 de código e plataforma desconhecidos,
  204 de plataforma sem URL, normalização trim/minúsculas, comparação SemVer
  tolerante a sufixos e absorção de falha remota com indicadores `false`.
- `npm --prefix frontend test`: **12 testes de cliente aprovados** (antes: 11).
- `npm run build`: TypeScript e Vite aprovados; artefatos em `backend/public/`.
- `npm --prefix frontend run test:e2e`: **12 cenários aprovados** (antes: 11),
  incluindo erro conhecido, 404 seguro, download 204/404 e status de versão.
- `npm --prefix backend run test:coverage`: `servicos-operacionais.js` e
  `catalogo-erros.js` com **100% de linhas** (94,44% de ramos); total do
  backend: 99,19% de linhas.
- Logs revisados: `request.failed` com `code`/`status`; nenhum código,
  plataforma ou valor consultado registrado.

## Evidências do décimo pacote — 2026-12-07

Escopo: RTC-032 a RTC-034, preservando RTC-001 a RTC-031. Foi portado o
endpoint de apuração `POST /calculadora/regime-geral` com a cadeia completa
do Java (CalculadoraService, ProcessamentoItemService, CalculoCbsIbsService,
CalculoImpostoSeletivoService, MemoriaCalculoService), incluindo o avaliador
aritmético restrito de expressões TRTR_* e o decimal exato equivalente a
BigDecimal (`src/domain/calculo/decimal.js` e `expressao.js`). O gerador
Flyway emite `src/data/calculo-catalogo.js` (43 tratamentos com expressões,
202 classificações com flags monofásicas e memória) e a coluna AADV_CLTR_ID
das alíquotas fixas/setoriais. A suíte Java não foi executada nem comparada
item a item; a paridade se apoia nas regras transcritas e nos vetores do
catálogo de homologação.

- `npm --prefix backend test`: **98 testes aprovados** (antes: 89), incluindo
  aritmética exata, parser restrito, apuração integral, nominais 2027, IS
  ad valorem+ad rem, 11 rejeições do pipeline e 405.
- `npm --prefix frontend test`: **13 testes aprovados** (antes: 12).
- `npm --prefix frontend run test:e2e`: **13 cenários aprovados** (antes: 12).
- `node --test --experimental-test-coverage`: `calculo-tributos.js` com
  72,98% de linhas no primeiro corte; `decimal.js`, `expressao.js` e
  `calculo-catalogo.js` exercitados pela suíte; total 93,74%.
- Logs revisados: `request.failed` com `code`/`status`; nenhum valor fiscal
  nem código consultado registrado.

## Próximas fatias, fora desta entrega

- Compra governamental plena, desoneração, diferimento e monofasia setorial
  no cálculo (caminhos já estruturados no serviço, ainda sem vetores Java).
- Geração/validação de XML e o `POST` de observabilidade remanescente.
- Configuração e validação nativa Vercel/Cloudflare, HTTPS e proteção de tráfego.

## Changelog

| Data | Versão | Descrição |
|---|---|---|
| 2026-12-07 | 0.11.0 | Décimo pacote: apuração de tributos `POST /calculadora/regime-geral` (pipeline completo Java, avaliador de expressões TRTR_*, decimal exato, memória de cálculo, ROC); aba Regime geral; RTC-032 a RTC-034 validados. |
| 2026-12-06 | 0.10.0 | Serviços operacionais (catálogo de erros REG/CAL/VAL, URL de download por plataforma e status de versão offline); aba Operacional no frontend; RTC-030 e RTC-031 validados. |
| 2026-12-02 | 0.9.0 | Dados abertos auxiliares completam o controller Java (fundamentações, alíquotas por ente, grupos DF-e/atores, nomenclatura, validadores NBS/NCM, por-atores, redutores, transferências, versão); aba Auxiliares; RTC-028 e RTC-029 validados. |
| 2026-11-29 | 0.6.0 | Serviços de apoio NFS-e (base simples, validador de indicador e consultas de catálogo Flyway); aba Apoio NFS-e no frontend; RTC-021 e RTC-022 validados. |
| 2026-12-01 | 0.8.0 | Situações e classificações tributárias (CST/cClassTrib, validade por DF-e) com oráculo diferencial; roteamento de dados abertos extensível; aba Classificações no frontend; RTC-025 a RTC-027 validados. |
| 2026-11-30 | 0.7.0 | Dados abertos de localidades e nomenclaturas NCM/NBS com alíquotas IS e cache público; aba Dados abertos no frontend; RTC-023 e RTC-024 validados. |
| 2026-11-29 | 0.5.0 | Pedágio por trechos com rateio de maior resto e catálogos Flyway (localidades IBGE e alíquota de referência 2026); aba Pedágio no frontend; RTC-019 e RTC-020 validados. |
| 2026-11-29 | 0.4.0 | Base unificada NFS-e com Simples Nacional, documentos de ajuste e locação 99.03; erros de negócio em HTTP 200; aba NFS-e no frontend; RTC-014 a RTC-018 validados. |
| 2026-11-27 | 0.3.0 | Base unificada NF-e/NFC-e, HALF_EVEN, avisos e novos cenários do frontend; RTC-009 a RTC-013 validados. |
| 2026-11-27 | 0.2.0 | Critérios da primeira fatia Node/React e build integrado ao backend. |

![footer](https://capsule-render.vercel.app/api?type=waving&color=gradient&height=100&section=footer&animation=twinkling)
