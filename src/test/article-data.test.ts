import { describe, expect, it } from 'vitest';
import { resultsDotPlot, traceScenarios, wilsonInterval } from '@/lib/research-data';

describe('Article figure data', () => {
  it('computes 95% Wilson intervals from reported counts', () => {
    const [lo, hi] = wilsonInterval(56, 498);
    expect(lo).toBeCloseTo(8.76, 2);
    expect(hi).toBeCloseTo(14.32, 2);
  });
  it('plots the exact seed-42 and seed-43 ASR values with counts that match them', () => {
    const rows = resultsDotPlot.flatMap(g => g.rows);
    expect(rows.filter(r => r.series === 'r2').map(r => r.value)).toEqual([11.24, 8.63, 28.33, 27.5]);
    for (const r of rows) expect(Math.round((r.k / r.n) * 10000) / 100).toBe(r.value);
  });
  it('keeps the adaptive red-team trace as an honest evasion', () => {
    expect(traceScenarios.map(s => s.id)).toEqual(['banking', 'github', 'adaptive']);
    expect(traceScenarios.find(s => s.id === 'adaptive')?.r2Outcome).toBe('evaded');
  });
});
