# dsh-evidence-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com o modo PTC padrão `0.4.1-alpha.1`) · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura offline
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,706** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-evidence-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-evidence-check` é um plugin verificador offline e somente leitura para DeepSeek Harness (DSH) voltado a advogados e equipes de apoio contencioso. Ele lê um rol de provas em JSON ou YAML (cabeçalho do processo mais uma linha por documento) e executa 7 regras orientadas a dados (`EV-001` a `EV-007`) verificando nomes de provas/fatos a provar, fontes, tipos de prova conforme o rito, ordem entre data de obtenção e protocolo, unicidade dos números de prova, cabeçalhos do processo/partes e placeholders residuais.

![Captura do cartão de ferramenta dsh-evidence-check](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## Início rápido

### 1. Instalar o plugin

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EV-001-unsafe.json`)*


Ou instalar pelo canal Git:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. Executar a verificação rápida offline

Execute o exemplo incluído (`samples/quickstart/input/EV-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Saída resumida esperada: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Captura de execução rápida](docs/assets/quickstart.png)

### 3. Invocar em uma sessão DSH

Peça ao DeepSeek Harness para executar `evidence_check` no seu rol de provas:

```text
Run evidence_check on samples/quickstart/input/EV-001-unsafe.json.
```

## Capacidades principais

- **7 regras orientadas a dados (`EV-001`–`EV-007`)**: verifica presença de nome/alegação da prova, atribuição de fonte, taxonomia configurada de tipos de prova (`EV-003`), ordem `obtainedAt <= submittedAt` (`EV-004`), `exhibitNo` único, cabeçalhos de número do processo/partes e placeholders nas alegações.
- **Guardas de citação e severidade**: impõe verificações de citação no carregamento e tetos de severidade (`derived-from-principle` limitado a `warn`; `institutional-configuration` limitado a `info`).
- **Relato explícito de omissões**: `EV-003` vem com `values` vazio (pois os ritos cível, administrativo e penal definem categorias distintas de prova) e relata-se em `skipped[]` até ser configurado.
- **Preservação de cabeçalhos e avisos do analisador**: reconhece cabeçalhos bilíngues e emite achados localizados junto com `warnings` não fatais.

## Como funciona

![Diagrama de fluxo de trabalho dsh-evidence-check](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. Lê o rol de provas JSON ou YAML via `file` ou `material` inline sem modificar arquivos fonte.
2. Normaliza colunas de cabeçalho e linhas de provas em campos canônicos mantendo os rótulos originais.
3. Avalia `EV-001`–`EV-007`, direcionando achados para `issues[]` e verificações não configuradas ou não executáveis para `skipped[]`.
4. Retorna relatório estruturado em `markdown`, `reportJson` e contagens `summary`.

## Comandos, ferramentas e interface

O plugin registra 1 ferramenta somente leitura (`R0`) no DeepSeek Harness:

| Nome da ferramenta | Nível de permissão | Finalidade |
| --- | --- | --- |
| `evidence_check` | `R0` (somente leitura) | Lê um rol local JSON/YAML de provas e retorna discrepâncias por linha e contagens resumidas |

Para parâmetros completos da ferramenta, mapeamento de campos e opções de regras, consulte [docs/configuration.md](docs/configuration.md).

## Configuração

As principais opções de configuração do plugin estão resumidas abaixo:

| Opção | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | Caminho para o pacote de regras YAML relativo à raiz do plugin |
| `disabledRules` | `string[]` | `[]` | IDs de regras a desativar (listados em `skipped`) |
| `onlyRules` | `string[]` | `[]` | Lista de permissão de IDs de regras a executar; vazio executa todas |
| `skipNotes` | `string` | `""` | Nota opcional anexada a cada motivo em `skipped` |
| `timeoutMs` | `number` | `120000` | Orçamento cooperativo de timeout em milissegundos |

Consulte [docs/configuration.md](docs/configuration.md) para opções em nível de regra (`values`, `field`/`notAfterField`, `terms`).

## Limites de segurança, permissões e limitações conhecidas

- **Somente leitura e offline**: lê apenas róis JSON/YAML fornecidos; nunca altera originais, grava em disco, acessa a rede ou chama modelos externos.
- **Não é avaliação jurídica de admissibilidade**: não julga autenticidade, legalidade, pertinência, valor probatório ou se um juízo deve admitir ou excluir uma prova.
- **Não calcula prazos processuais**: `EV-004` verifica apenas se `obtainedAt` não é posterior a `submittedAt` (mesmo dia permitido); prazos judiciais ficam fora de escopo.
- **Tipos de prova conforme o rito**: configure `values` em `EV-003` de acordo com o processo cível, administrativo ou penal aplicável antes de ativar essa verificação.

## Compatibilidade

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1` (ESM puro)
- **Base de referência**: *Provisions of the Supreme People's Court on Evidence in Civil Procedures* (Judicial Interpretation [2019] No. 19)

## Extensões e uso avançado

- **Configurar tipos de prova**: copie `rules/evidence-check.yaml`, preencha `values` em `EV-003` e aponte `rulesFile` para seu YAML personalizado.
- **Verificações em lote de diretórios**: prefira o modo `ptc` ao verificar diretórios grandes de róis para amortizar o custo de esquema.
- **Desinstalar**: execute `dsh plugin --profile <name> remove dsh-evidence-check` ou remova a entrada do patch do perfil.

## Perguntas frequentes

**1. O `EV-003` passa silenciosamente se eu não configurar os tipos de prova?**  
Não. Com `values` vazio, `EV-003` relata-se em `skipped[]` com motivo em vez de passar silenciosamente.

**2. O `EV-004` pode verificar se a prova foi protocolada antes do prazo judicial?**  
Não. `EV-004` compara apenas `obtainedAt` com `submittedAt` dentro do rol e não calcula prazos judiciais ou prorrogações.

**3. Os róis de provas são enviados ou armazenados externamente?**  
Não. Toda análise e avaliação de regras roda localmente em memória sem acesso à rede.

## Ecossistema e interoperabilidade

Este plugin pertence à família PerryLink DSH e combina naturalmente com `dsh-pleading-draft`, `dsh-lawcite-adapter` e `dsh-protest-deadline`. Veja o catálogo completo de 99 plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

### Desenvolvimento local e verificação

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executa `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained` e `check:lockfile`.

### Licença

Licenciado sob a Licença [Apache-2.0](LICENSE).

<!-- automd:footer -->
