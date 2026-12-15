import { readFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { loadRuleset } from '../src/shared/ruleset.ts'
import { parseMaterial, runCheck } from '../src/model.ts'
import type { TableCheckOptions } from '../src/shared/rows.ts'

const here = dirname(fileURLToPath(import.meta.url))
const rulesPath = join(here, '..', 'rules', 'evidence-check.yaml')

async function loadPack() {
  return loadRuleset(await readFile(rulesPath, 'utf8'))
}

function runOptions(overrides: Partial<TableCheckOptions> = {}): TableCheckOptions {
  return {
    plugin: 'dsh-evidence-check',
    checkedAt: '2026-12-14T00:00:00.000Z',
    disabledRules: [],
    onlyRules: [],
    ...overrides,
  }
}

async function run(material: unknown, overrides: Partial<TableCheckOptions> = {}) {
  const pack = await loadPack()
  return runCheck(parseMaterial(JSON.stringify(material), 'inline'), pack, runOptions(overrides))
}

describe('regression: missing comparison date', () => {
  it('records EV-004 as skipped when the submission date has no value', async () => {
    const material = { rows: [{ 证据名称: '合同', 取得日期: '2026-01-01', 提交日期: '' }] }
    const report = await run(material, { onlyRules: ['EV-004'] })
    expect(report.issues.filter((issue) => issue.ruleId === 'EV-004')).toHaveLength(0)
    expect(report.skipped.some((entry) => entry.rule === 'EV-004')).toBe(true)
  })
})
