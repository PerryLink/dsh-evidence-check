# dsh-evidence-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式） · Node `^24.22.3 || >=26.13.1` · 轴1 执行隔离：Plugin Local-Only（插件零外联） · 轴2 端到端数据边界：`Egress: Unknown (Host-Managed)`（非 `E2E-Airgapped` 自证，取决于宿主机模型端点）
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm 累计下载量：**6,706**（2026-10-07 至 2026-12-21，[官方 API 核验](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-evidence-check)；npm 官方口径，含 CI/镜像/爬虫）
<!-- /automd:npm-downloads -->

## 简介

`dsh-evidence-check` 是一款面向律师与诉讼辅助人员的 DeepSeek Harness（DSH）纯本地只读核查插件。插件读取 JSON 或 YAML 格式的证据清单（案件表头 + 每份证据一行），依据随包规则库 `rules/evidence-check.yaml`（`EV-001`–`EV-007`）逐行核对证据名称/待证事实齐备性、来源注明、本程序证据形式口径、取得与提交日期先后、证据编号唯一性、表头案号与举证方声明及模板占位符残留，输出精确到行与栏的复核差异清单。

![dsh-evidence-check 工具卡片截图](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安装插件

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### 装完后第一句试试

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(自带样例路径：`samples/quickstart/input/EV-001-unsafe.json`，零准备直接可测)*


或从 Git 通道安装最新主干版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. 运行离线快速验证

仓库附带最小样例 `samples/quickstart/input/EV-001-unsafe.json`，可直接运行离线验证脚本：

```bash
node samples/quickstart/run.mjs
```

预期输出摘要为 `evidence_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![快速上手运行截图](docs/assets/quickstart.png)

### 3. 在 DSH 会话中调用

向 DeepSeek Harness 发送自然语言指令即可触发 `evidence_check` 工具：

```text
请用 evidence_check 核对 samples/quickstart/input/EV-001-unsafe.json 这份证据清单。
```


### 从 DSH Desktop 市场安装

所有 PerryLink 插件均可在 DSH Desktop 内置市场中浏览：**市场 → 来源 → 添加来源 → 粘贴** `https://perrylink-dsh-catalog.perrylink.workers.dev/catalog-source.json` **→ 选中**。安装仍需通过市场的 npm 身份校验与你的确认。

## 核心能力

- **7 条数据驱动证据清单规则（`EV-001`–`EV-007`）**：覆盖证据名称/待证事实必填、来源注明、程序证据形式口径校验（`EV-003`）、取得与提交日期先后关系（`EV-004`）、证据编号唯一性、表头案号与举证方声明以及待证事实栏占位符排查。
- **引文与严重级护栏**：规则库区分逐字条文（`direct`）、原则性条款（`derived-from-principle`，封顶 `warn`）与本机构配置（`institutional-configuration`，封顶 `info`），加载期校验引文完整性。
- **未执行检查写入 `skipped`**：`EV-003` 出厂 `values` 为空（因民事、行政、刑事程序证据种类不同），未配置前主动报 `skipped` 而非静默通过。
- **保留原始列名与解析提示**：支持中英文列名匹配，输出带 `locator`、`found`、`expected`、`fix` 及非致命解析 `warnings` 的结构化报告。

## 工作原理

![dsh-evidence-check 核验流程图](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. 通过 `file` 路径或 `material` 内联文本只读加载 JSON/YAML 证据清单。
2. 将中英文列名归一化至规范字段（表头 3 栏 + 证据行 7 栏），保留原始列名与行号。
3. 依次运行 `EV-001`–`EV-007`，将命中的问题写入 `issues[]`，将未配置或缺少必要列的检查写入 `skipped[]`。
4. 返回 `markdown` 报告、`reportJson` 与 `summary` 汇总计数。

## 命令、工具与界面

插件向 DeepSeek Harness 注册 1 个只读工具（`R0` 级别）：

| 工具名 | 权限级别 | 主要作用 |
| --- | --- | --- |
| `evidence_check` | `R0`（纯只读） | 读取本地 JSON/YAML 证据清单并输出逐行差异报告与汇总计数 |

完整的工具参数、字段映射、7 条规则定义及规则级参数请查阅 [docs/configuration.md](docs/configuration.md)。

## 配置

常用插件配置项概览如下：

| 配置项 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | 规则库文件路径（相对插件包根目录） |
| `disabledRules` | `string[]` | `[]` | 停用的规则 ID 列表（写入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 仅运行的规则 ID 列表；留空执行全部规则 |
| `skipNotes` | `string` | `""` | 附加在每条 `skipped` 原因后的机构备注 |
| `timeoutMs` | `number` | `120000` | 协作式超时预算（毫秒） |

规则级参数（如 `EV-003` 的 `values`、`EV-004` 的日期字段对、`EV-007` 的 `terms`）详见 [docs/configuration.md](docs/configuration.md)。

## 安全边界、权限与已知限制

- **纯只读与零外联**：仅读取传入的 JSON/YAML 清单，不修改原件、不写盘、不联网、不调用模型。
- **不替代法庭质证与证据三性审查**：插件不判断证据真实性、合法性、关联性，不判断能否证明待证事实或是否应予采信/排除。
- **不推算举证期限**：`EV-004` 仅比较清单内 `obtainedAt` 与 `submittedAt` 的先后关系（同一天视为不晚于），不判定是否超出法院指定的举证期限。
- **证据形式需按诉讼程序配置**：民事、行政、刑事程序的证据种类不同，`EV-003` 需在规则库中填入对应程序的 `values` 后启用。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已适配 `0.4.1-alpha.1` PTC 默认模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（纯 ESM 模块）
- **参考依据**：《最高人民法院关于民事诉讼证据的若干规定》（法释〔2019〕19号）

## 扩展与进阶

- **配置诉讼程序证据种类**：复制 `rules/evidence-check.yaml`，为 `EV-003` 填入 `values`（如 `[书证, 物证, 视听资料, 电子数据, 证人证言, 鉴定意见, 勘验笔录]`）并通过 `rulesFile` 引用。
- **批量目录核查**：对多份证据清单批量核对时，建议使用 `ptc` 工具模式减少重复 schema 开销。
- **卸载插件**：运行 `dsh plugin --profile <name> remove dsh-evidence-check` 或从 profile patch 移除对应条目。

## FAQ

**1. 没配 `EV-003` 的证据形式清单时，会静默通过吗？**  
不会。`EV-003` 出厂 `values` 为空时会主动写入 `skipped` 并说明原因，空 `issues` 不会被误读为已核对。

**2. `EV-004` 能确认证据是否在法院指定举证期限内提交吗？**  
不能。`EV-004` 仅检查 `obtainedAt` 是否不晚于 `submittedAt`，举证期限涉及法院指定、延长或中止，不在清单内部核对范围内。

**3. 证据清单数据会被上传或落盘吗？**  
不会。所有解析与规则求值均在本地内存完成，不联网且不改写源文件。

## 生态与互操作

本插件隶属于 PerryLink DSH 插件家族，可与 `dsh-pleading-draft`、`dsh-lawcite-adapter`、`dsh-protest-deadline` 等诉讼与文书插件协同运行。完整 99 插件目录见 [docs/family.md](docs/family.md)。

## 开发与许可证

### 本地开发与验证

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 会依次执行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 与 `check:lockfile`。

### 许可证

本项目基于 [Apache-2.0](LICENSE) 许可证开源。

<!-- automd:footer -->
<!-- /automd:footer -->
