# dsh-evidence-check 截图分镜（Screenshot Storyboard）

## 已有实拍与配图清单

- `docs/assets/dsh-evidence-check-tool-card-2026-12-13.png`：DSH Web UI 工具卡片实拍（已嵌入 11 语 README）。
- `docs/assets/dsh-evidence-check-flow-v5-light.svg`：`EV-001`–`EV-007` 核验流程图（已嵌入 11 语 README）。
- `docs/assets/quickstart.png`：`node samples/quickstart/run.mjs` 终端输出实拍（已嵌入 11 语 README）。

## 市场三图建议分镜（1440×900，脱敏样例数据）

1. **图 1（主图 / 工具卡片输出）**：在 DSH Web UI 中执行 `evidence_check` 核对 `samples/quickstart/input/EV-001-unsafe.json`，清晰展示 `issues[]` 定位（行号 + 原始列名）与 `skipped[]` 透明提示。
2. **图 2（规则与日期/编号排查）**：展示含日期倒置（`EV-004`）、重复编号（`EV-005`）与占位符残留（`EV-007`）的合成清单核对报告。
3. **图 3（配置与只读边界）**：展示 `rulesFile` 自定义证据种类列表（启用 `EV-003`）及纯本地只读摘要。
