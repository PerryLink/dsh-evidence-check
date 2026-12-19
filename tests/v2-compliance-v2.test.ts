import { describe, it, expect } from 'vitest';
import { runEvidenceCheckV2 } from '../src/v2-compliance-v2.js';

describe('dsh-evidence-check v2 compliance', () => {
  it('enforces offlineOnly privilege guard and checks electronic custody hash', () => {
    expect(() =>
      runEvidenceCheckV2({ docId: 'EV-1', text: 'Chat export', fields: { hasCustodyHash: true } }, undefined, {
        asOfDate: '2026-06-01',
        offlineOnly: true,
        remoteLlmAllowed: true,
      }),
    ).toThrow(/offlineOnly/);
    const res = runEvidenceCheckV2(
      { docId: 'EV-2', text: 'Screenshot', fields: { hasCustodyHash: false } },
      undefined,
      { asOfDate: '2026-06-01' },
    );
    expect(res.passedDeterministicGate).toBe(false);
  });
});
