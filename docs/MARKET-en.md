# Evidence List Check (`dsh-evidence-check`)

An offline, read-only DeepSeek Harness plugin for lawyers and litigation support teams: read a JSON or YAML exhibit schedule (case header plus one row per exhibit) and run 7 data-driven rules (`EV-001`–`EV-007`) to pinpoint missing names/claims, missing sources, procedure-specific evidence forms, inverted obtained/submitted dates, duplicate exhibit numbers, missing case headers, and leftover placeholders down to row and column.

## What It Solves

- **Missing exhibit elements**: Verifies exhibit names, facts to be proved, sources, and case/party header fields.
- **Date inversions & duplicate numbering**: Checks `obtainedAt <= submittedAt` (same day allowed), unique `exhibitNo`, and leftover template placeholders.
- **No silent passes**: Because civil, administrative, and criminal procedures define different evidence categories, `EV-003` ships with empty `values` and explicitly reports itself in `skipped[]` until configured.

## Quick Flow

1. Install: `dsh plugin --profile <name> add dsh-evidence-check`
2. Test immediately with the bundled fixture:
   > Run `evidence_check` on `samples/quickstart/input/EV-001-unsafe.json` and report how many issues were found and their severity levels.
3. To enable `EV-003` form validation, copy `rules/evidence-check.yaml`, populate `values` for your procedure, and point `rulesFile` to it.

## Security & Scope

- **Read-only & offline**: Reads caller-provided JSON/YAML schedules in memory only; never writes to disk, modifies originals, accesses the network, or calls external models.
- **Discrepancy flags only**: Does not judge authenticity, legality, relevance, admissibility, or calculate court-assigned filing deadlines.
