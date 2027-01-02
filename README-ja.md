# dsh-evidence-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応） · Node `^24.22.3 || >=26.13.1` · オフライン・ローカル読み取り専用プラグイン
<!-- /automd:compat -->

## 概要

`dsh-evidence-check` は弁護士・訴訟支援チーム向けのオフライン読み取り専用 DeepSeek Harness（DSH）検査プラグインです。JSON または YAML 形式の証拠目録（事件ヘッダー＋証拠ごとの行）を読み込み、同梱ルールパック `rules/evidence-check.yaml`（`EV-001`〜`EV-007`）に基づき証拠名称・立証趣旨の記載、出所の明記、手続別証拠形態、取得日と提出日の前後関係、証拠番号の一意性、事件番号・提出当事者ヘッダー、テンプレートプレースホルダー残存を行・列単位で検証します。

![dsh-evidence-check ツールカードスクリーンショット](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## クイックスタート

### 1. プラグインのインストール

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

または Git チャネルからインストールします：

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. オフライン動作確認

```bash
node samples/quickstart/run.mjs
```

期待される出力サマリー：`evidence_check: 1 issue(s) — error 0, warn 1, info 0`（`skipped: 1`）。

![クイックスタート実行スクリーンショット](docs/assets/quickstart.png)

### 3. DSH セッションからの呼び出し

```text
samples/quickstart/input/EV-001-unsafe.json を evidence_check で検査し、検出された問題数と重大度を教えてください。
```

## 主な機能

- **データ駆動の 7 ルール（`EV-001`〜`EV-007`）**：証拠名・立証趣旨の必須チェック、出所記載、手続別証拠形態（`EV-003`）、`obtainedAt <= submittedAt` の日付順序（`EV-004`）、`exhibitNo` の一意性、事件ヘッダー、プレースホルダー残存を検証します。
- **引用・重大度ガード**：ロード時に引用整合性と重大度上限（`derived-from-principle` は `warn` 上限、`institutional-configuration` は `info` 上限）を検証します。
- **未設定ルールの明示的 `skipped` 報告**：`EV-003` は既定 `values` が空のため、設定前は暗黙通過せず `skipped[]` に記録します。
- **元列名保持とパース警告**：中英バイリンガル列名に対応し、`locator`・`found`・`expected`・`fix` と非致命的 `warnings` を返します。

## 動作の仕組み

![dsh-evidence-check 検証フロー図](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. `file` パスまたはインライン `material` から JSON/YAML 証拠目録を読み取り専用で読み込みます。
2. 元列名と行番号を保持したままヘッダー 3 列＋証拠行 7 列を正規化します。
3. `EV-001`〜`EV-007` を評価し、検出結果を `issues[]`、未設定・実行不可の検査を `skipped[]` に振り分けます。
4. `markdown` レポート、`reportJson`、`summary` を返却します。

## コマンド・ツール・UI

DeepSeek Harness に 1 つの読み取り専用ツール（`R0`）を登録します：

| ツール名 | 権限レベル | 役割 |
| --- | --- | --- |
| `evidence_check` | `R0`（読み取り専用） | ローカル JSON/YAML 証拠目録を読み込み、行単位の差異レポートと集計を出力 |

詳細な引数とルール定義は [docs/configuration.md](docs/configuration.md) を参照してください。

## 設定

主なプラグイン設定項目：

| 設定キー | 型 | 既定値 | 説明 |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | パッケージルート基準の YAML ルールパックパス |
| `disabledRules` | `string[]` | `[]` | 無効化するルール ID 一覧（`skipped` に記録） |
| `onlyRules` | `string[]` | `[]` | 実行するルール ID のホワイトリスト（空で全件実行） |
| `skipNotes` | `string` | `""` | 各 `skipped` 理由に追記する組織メモ |
| `timeoutMs` | `number` | `120000` | 協調タイムアウト予算（ミリ秒） |

ルール別オプションは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **完全読み取り専用・オフライン**：元ファイル改変、ディスク書き込み、ネットワーク通信、外部モデル呼び出しを一切行いません。
- **証拠能力・証明力の判断は対象外**：真正性・適法性・関連性や採否判断は行いません。
- **提出期限の計算は対象外**：`EV-004` は目録内の `obtainedAt` と `submittedAt` の前後比較のみ行います。
- **証拠形態は手続別に設定が必要**：民事・行政・刑事手続ごとに `EV-003` の `values` を設定してください。

## 互換性

- **DeepSeek Harness**：`>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC デフォルトモード対応）
- **Node.js**：`^24.22.3 || >=26.13.1`（Pure ESM）
- **参照基準**：最高人民法院「民事訴訟証拠に関する若干の規定」（法釈〔2019〕19 号）

## 拡張と応用

- **証拠形態リストの設定**：`rules/evidence-check.yaml` を複製して `EV-003` の `values` を設定し、`rulesFile` で指定します。
- **一括チェック**：複数目録を連続検査する場合は `ptc` ツールモードを推奨します。
- **アンインストール**：`dsh plugin --profile <name> remove dsh-evidence-check` を実行します。

## FAQ

**1. `EV-003` の証拠形態リスト未設定時に暗黙通過しますか？**  
いいえ。`values` が空の場合は理由付きで `skipped[]` に記録されます。

**2. `EV-004` で裁判所指定の立証期限内か判定できますか？**  
できません。`obtainedAt` が `submittedAt` より後でないかのみを比較します。

**3. 証拠目録データが外部送信または保存されますか？**  
いいえ。すべての処理はローカルメモリ上で完結します。

## エコシステムと相互運用

PerryLink DSH プラグイン群の一員として `dsh-pleading-draft`、`dsh-lawcite-adapter`、`dsh-protest-deadline` と連携できます。全カタログは [docs/family.md](docs/family.md) を参照してください。

## 開発とライセンス

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` は `typecheck`、`test`、`check:citations`、`check:readmes`、`verify:self-contained`、`check:lockfile` を実行します。[Apache-2.0](LICENSE) ライセンスで公開されています。
