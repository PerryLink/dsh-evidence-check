# dsh-evidence-check 配置与规则参考

本文档列出 `dsh-evidence-check` 的插件配置项、工具输入参数、清单字段及 7 条内置规则（`EV-001`–`EV-007`）。

## 插件配置（`src/config.ts`）

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空表示执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

## 工具参数（`evidence_check`）

| 参数 | 类型 | 说明 |
| --- | --- | --- |
| `file` | `string` | 本地 JSON 或 YAML 证据清单路径（与 `material` 二选一） |
| `material` | `string` | 内联 JSON 或 YAML 证据清单文本（与 `file` 二选一） |
| `only` | `string[]` | 单次调用临时限定运行的规则 ID 列表 |

## 规范字段

- **表头字段**：`caseNo`（案号）、`caseName`（案由）、`party`（举证方）
- **行字段**：`exhibitNo`（证据编号）、`claim`（待证事实）、`exhibitName`（证据名称）、`form`（证据形式）、`source`（来源）、`obtainedAt`（取得日期）、`submittedAt`（提交日期）

## 规则一览（`rules/evidence-check.yaml`）

| 规则 ID | 核对内容 | 级别 | 依据类型 | 可调规则参数 |
| --- | --- | --- | --- | --- |
| `EV-001` | 每份证据写明名称 `exhibitName` 与待证事实 `claim`（至少一项） | `warn` | `direct` | — |
| `EV-002` | 每份证据注明来源 `source` | `warn` | `direct` | — |
| `EV-003` | 证据形式 `form` 取自本程序配置的取值口径（出厂为空，默认 `skipped`） | `info` | `institutional-configuration` | `values`（如 `[书证, 物证, 视听资料, 电子数据, 证人证言, 鉴定意见, 勘验笔录]`） |
| `EV-004` | 取得日期 `obtainedAt` 可解析且不晚于提交日期 `submittedAt`（同一天视为不晚于） | `warn` | `derived-from-principle` | `field` / `notAfterField` |
| `EV-005` | 证据编号 `exhibitNo` 在清单内唯一（忽略空白） | `warn` | `derived-from-principle` | — |
| `EV-006` | 表头声明案号 `caseNo` 与举证方 `party` | `warn` | `derived-from-principle` | — |
| `EV-007` | 待证事实栏 `claim` 无未替换的模板占位符 | `warn` | `derived-from-principle` | `terms`（如 `【`、`】`、`{{`、`}}`、`XXX`、`待填`、`TBD`） |

## 参考依据

- 《最高人民法院关于民事诉讼证据的若干规定》（法释〔2019〕19号）
