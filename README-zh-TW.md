# dsh-evidence-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式） · Node `^24.22.3 || >=26.13.1` · 軸1 執行隔離：Plugin Local-Only（外掛零外連） · 軸2 端到端資料邊界：`Egress: Unknown (Host-Managed)`
<!-- /automd:compat -->

## 簡介

`dsh-evidence-check` 是一款面向律師與訴訟輔助人員的 DeepSeek Harness（DSH）純本機唯讀核查外掛。外掛讀取 JSON 或 YAML 格式的證據清單（案件表頭 + 每份證據一列），依據隨包規則庫 `rules/evidence-check.yaml`（`EV-001`–`EV-007`）逐列核對證據名稱/待證事實齊備性、來源註明、本程序證據形式口徑、取得與提交日期先後、證據編號唯一性、表頭案號與舉證方聲明及範本佔位符殘留，輸出精確到列與欄的覆核差異清單。

![dsh-evidence-check 工具卡片截圖](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## 快速上手

### 1. 安裝外掛

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### 裝完後第一句試試

> 用自帶範例跑一次這項檢查，告訴我發現了幾條問題、分別是什麼級別。

*(自帶範例路徑：`samples/quickstart/input/EV-001-unsafe.json`，零準備直接可測)*

或從 Git 通道安裝最新主幹版本：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. 執行離線快速驗證

```bash
node samples/quickstart/run.mjs
```

預期輸出摘要為 `evidence_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![快速上手執行截圖](docs/assets/quickstart.png)

### 3. 在 DSH 會話中呼叫

```text
請用 evidence_check 核對 samples/quickstart/input/EV-001-unsafe.json 這份證據清單。
```

## 核心能力

- **7 條資料驅動證據清單規則（`EV-001`–`EV-007`）**：覆蓋證據名稱/待證事實必填、來源註明、程序證據形式口徑校驗（`EV-003`）、取得與提交日期先後關係（`EV-004`）、證據編號唯一性、表頭案號與舉證方聲明以及待證事實欄佔位符排查。
- **引文與嚴重級護欄**：規則庫區分逐字條文（`direct`）、原則性條款（`derived-from-principle`，封頂 `warn`）與本機構配置（`institutional-configuration`，封頂 `info`），載入期校驗引文完整性。
- **未執行檢查寫入 `skipped`**：`EV-003` 出廠 `values` 為空，未配置前主動回報 `skipped` 而非靜默通過。
- **保留原始欄名與解析提示**：支援中英文欄名匹配，輸出附帶 `locator`、`found`、`expected`、`fix` 及非致命解析 `warnings` 的結構化報告。

## 工作原理

![dsh-evidence-check 核驗流程圖](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. 透過 `file` 路徑或 `material` 內嵌文字唯讀載入 JSON/YAML 證據清單。
2. 將中英文欄名歸一化至規範欄位（表頭 3 欄 + 證據列 7 欄），保留原始欄名與列號。
3. 依序執行 `EV-001`–`EV-007`，將命中的問題寫入 `issues[]`，將未配置或缺少必要欄的檢查寫入 `skipped[]`。
4. 回傳 `markdown` 報告、`reportJson` 與 `summary` 彙總計數。

## 命令、工具與介面

外掛向 DeepSeek Harness 註冊 1 個唯讀工具（`R0` 級別）：

| 工具名 | 權限級別 | 主要作用 |
| --- | --- | --- |
| `evidence_check` | `R0`（純唯讀） | 讀取本機 JSON/YAML 證據清單並輸出逐列差異報告與彙總計數 |

完整工具參數、欄位對映與規則定義請查閱 [docs/configuration.md](docs/configuration.md)。

## 配置

常用外掛配置項概覽如下：

| 配置項 | 類型 | 預設值 | 說明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | 規則庫檔案路徑（相對外掛包根目錄） |
| `disabledRules` | `string[]` | `[]` | 停用的規則 ID 清單（寫入 `skipped`） |
| `onlyRules` | `string[]` | `[]` | 僅執行的規則 ID 清單；留空執行全部規則 |
| `skipNotes` | `string` | `""` | 附加在每條 `skipped` 原因後的機構備註 |
| `timeoutMs` | `number` | `120000` | 協作式逾時預算（毫秒） |

規則級參數詳見 [docs/configuration.md](docs/configuration.md)。

## 安全邊界、權限與已知限制

- **純唯讀與零外連**：僅讀取傳入的 JSON/YAML 清單，不修改原件、不寫碟、不聯網、不呼叫模型。
- **不替代法庭質證與證據三性審查**：不判斷證據真實性、合法性、關聯性或是否應予採信/排除。
- **不推算舉證期限**：`EV-004` 僅比較清單內 `obtainedAt` 與 `submittedAt` 的先後關係。
- **證據形式需依訴訟程序配置**：民事、行政、刑事程序的證據種類不同，`EV-003` 需填入對應程序的 `values` 後啟用。

## 兼容性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（已適配 `0.4.1-alpha.1` PTC 預設模式）
- **Node.js**：`^24.22.3 || >=26.13.1`（純 ESM 模組）
- **參考依據**：《最高人民法院關於民事訴訟證據的若干規定》（法釋〔2019〕19號）

## 擴展與進階

- **配置訴訟程序證據種類**：複製 `rules/evidence-check.yaml`，為 `EV-003` 填入 `values` 並透過 `rulesFile` 引用。
- **批次目錄核查**：批次核對多份證據清單時，建議使用 `ptc` 工具模式降低 schema 開銷。
- **解除安裝外掛**：執行 `dsh plugin --profile <name> remove dsh-evidence-check`。

## FAQ

**1. 沒配 `EV-003` 的證據形式清單時，會靜默通過嗎？**  
不會。`EV-003` 出廠 `values` 為空時會主動寫入 `skipped` 並說明原因。

**2. `EV-004` 能確認證據是否在法院指定舉證期限內提交嗎？**  
不能。`EV-004` 僅檢查 `obtainedAt` 是否不晚於 `submittedAt`，不推算法院舉證期限。

**3. 證據清單資料會被上傳或落碟嗎？**  
不會。所有解析與規則求值均在本機記憶體完成，不聯網且不改寫來源檔案。

## 生態與互操作

本外掛隸屬於 PerryLink DSH 外掛家族，可與 `dsh-pleading-draft`、`dsh-lawcite-adapter`、`dsh-protest-deadline` 協同運作。完整外掛目錄見 [docs/family.md](docs/family.md)。

## 開發與授權條款

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` 依序執行 `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained` 與 `check:lockfile`。本專案基於 [Apache-2.0](LICENSE) 授權條款開源。
