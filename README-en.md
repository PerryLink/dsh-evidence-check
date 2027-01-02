# dsh-evidence-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode) · Node `^24.22.3 || >=26.13.1` · Offline local read-only plugin
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> npm total downloads: **6,706** (2026-10-07 to 2026-12-21, [official API](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-evidence-check); raw npm count incl. CI/mirrors/bots)
<!-- /automd:npm-downloads -->

## Overview

`dsh-evidence-check` is an offline, read-only DeepSeek Harness (DSH) checking plugin for lawyers and litigation support teams. It reads a JSON or YAML evidence schedule (case header plus one row per exhibit) and runs 7 data-driven rules (`EV-001` through `EV-007`) checking exhibit names/facts to be proved, evidence sources, procedure-specific evidence forms, obtained-vs-submitted date order, unique exhibit numbers, case/party headers, and leftover template placeholders.

![dsh-evidence-check tool card screenshot](docs/assets/dsh-evidence-check-tool-card-2026-12-13.png)

## Quick Start

### 1. Install the Plugin

```bash
dsh plugin --profile <name> add dsh-evidence-check
```

### Try this first after install

> 用自带样例跑一次这项检查，告诉我发现了几条问题、分别是什么级别。

*(Bundled sample: `samples/quickstart/input/EV-001-unsafe.json`)*


Or install from the Git channel:

```bash
dsh plugin --profile <name> add github:PerryLink/dsh-evidence-check
```

### 2. Run the Offline Quickstart Check

Run the bundled fixture (`samples/quickstart/input/EV-001-unsafe.json`) offline:

```bash
node samples/quickstart/run.mjs
```

Expected summary output: `evidence_check: 1 issue(s) — error 0, warn 1, info 0` (`skipped: 1`).

![Quickstart run screenshot](docs/assets/quickstart.png)

### 3. Invoke Inside a DSH Session

Ask DeepSeek Harness to run `evidence_check` on your evidence schedule:

```text
Run evidence_check on samples/quickstart/input/EV-001-unsafe.json.
```

## Core Capabilities

- **7 Data-Driven Evidence Schedule Rules (`EV-001`–`EV-007`)**: Checks exhibit name/claim presence, source attribution, configured evidence-form taxonomy (`EV-003`), `obtainedAt <= submittedAt` ordering (`EV-004`), unique `exhibitNo`, case-number/party header declarations, and placeholder tokens in claims.
- **Citation & Severity Guards**: Enforces load-time citation checks and severity caps (`derived-from-principle` capped at `warn`; `institutional-configuration` capped at `info`).
- **Explicit Skip Reporting**: `EV-003` ships with an empty `values` list (because civil, administrative, and criminal procedures define different evidence categories) and reports itself in `skipped[]` until configured.
- **Original Header Preservation & Parser Warnings**: Matches bilingual headers and emits located findings alongside non-fatal parser `warnings`.

## How It Works

![dsh-evidence-check workflow diagram](docs/assets/dsh-evidence-check-flow-v5-light.svg)

1. Reads the JSON or YAML evidence schedule from `file` or inline `material` without modifying source files.
2. Normalizes header and exhibit-row columns across canonical fields while retaining original column labels.
3. Evaluates `EV-001`–`EV-007`, routing findings to `issues[]` and unconfigured or unrunnable checks to `skipped[]`.
4. Returns a structured `markdown` report, `reportJson`, and `summary` counts.

## Commands, Tools & UI

The plugin registers 1 read-only (`R0`) tool in DeepSeek Harness:

| Tool Name | Permission Level | Purpose |
| --- | --- | --- |
| `evidence_check` | `R0` (read-only) | Reads a local JSON/YAML evidence schedule and returns row-level discrepancy findings and summary counts |

For full tool parameters, field mappings, and rule options, see [docs/configuration.md](docs/configuration.md).

## Configuration

Key plugin configuration options are summarized below:

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `rulesFile` | `string` | `rules/evidence-check.yaml` | Path to the YAML rule pack relative to the plugin root |
| `disabledRules` | `string[]` | `[]` | Rule IDs to disable (listed in `skipped`) |
| `onlyRules` | `string[]` | `[]` | Allowlist of rule IDs to run; empty runs all rules |
| `skipNotes` | `string` | `""` | Optional note appended to each `skipped` reason |
| `timeoutMs` | `number` | `120000` | Cooperative timeout budget in milliseconds |

See [docs/configuration.md](docs/configuration.md) for rule-level options (`values`, `field`/`notAfterField`, `terms`).

## Security Boundaries, Permissions & Known Limitations

- **Read-Only & Offline**: Reads only caller-provided JSON/YAML schedules; never modifies originals, writes to disk, accesses the network, or calls external models.
- **Not a Legal Admissibility Assessment**: Does not judge authenticity, legality, relevance, probative weight, or whether an exhibit should be admitted or excluded by a court.
- **Does Not Compute Filing Deadlines**: `EV-004` checks only whether `obtainedAt` is not later than `submittedAt` (same day allowed); court-assigned evidence deadlines are outside scope.
- **Procedure-Specific Evidence Forms**: Configure `EV-003` `values` to match the applicable civil, administrative, or criminal procedure before enabling form checks.

## Compatibility

- **DeepSeek Harness**: `>=0.4.0-rc.1 <0.5.0-0` (compatible with `0.4.1-alpha.1` PTC default mode)
- **Node.js**: `^24.22.3 || >=26.13.1` (pure ESM)
- **Reference Basis**: *Provisions of the Supreme People's Court on Evidence in Civil Procedures* (Judicial Interpretation [2019] No. 19)

## Extensions & Advanced Usage

- **Configure Evidence Forms**: Copy `rules/evidence-check.yaml`, populate `values` under `EV-003`, and point `rulesFile` to your custom YAML file.
- **Batch Directory Checks**: Prefer `ptc` tool mode when checking large directories of schedules to amortize schema overhead.
- **Uninstall**: Run `dsh plugin --profile <name> remove dsh-evidence-check` or remove the entry from your profile patch.

## FAQ

**1. Does `EV-003` silently pass if I have not configured evidence forms?**  
No. With an empty `values` list, `EV-003` reports itself in `skipped[]` with a reason rather than passing silently.

**2. Can `EV-004` verify whether evidence was submitted before a court deadline?**  
No. `EV-004` compares only `obtainedAt` against `submittedAt` inside the schedule and does not calculate court deadlines or extensions.

**3. Are evidence schedules uploaded or stored externally?**  
No. All parsing and rule evaluation run locally in memory with no network access.

## Ecosystem & Interoperability

This plugin belongs to the PerryLink DSH plugin family and pairs naturally with `dsh-pleading-draft`, `dsh-lawcite-adapter`, and `dsh-protest-deadline`. Browse the full 99-plugin catalog in [docs/family.md](docs/family.md).

## Development & License

### Local Development & Verification

```bash
pnpm install
pnpm run build
pnpm run check
```

`pnpm run check` executes `typecheck`, `test`, `check:citations`, `check:readmes`, `verify:self-contained`, and `check:lockfile`.

### License

Licensed under the [Apache-2.0](LICENSE) License.

<!-- automd:footer -->
