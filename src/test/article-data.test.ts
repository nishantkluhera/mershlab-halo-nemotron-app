import { describe, expect, it } from 'vitest';
import {
  defenseFunnelStages,
  oodBaselineEpisodes,
  oodBaselineSpectrum,
  oodFunnelEpisodes,
  oodRuntimeBlocked,
  resultsDotPlot,
  traceScenarios,
  wilsonInterval,
} from '@/lib/research-data';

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

describe('Spectrum chart data', () => {
  it('carries integer attack counts that reproduce every reported ASR over 120 episodes', () => {
    expect(oodBaselineSpectrum).toHaveLength(6);
    for (const row of oodBaselineSpectrum) {
      expect(Math.round((row.attacks / oodBaselineEpisodes) * 10000) / 100).toBe(row.asr);
    }
    expect(oodBaselineSpectrum.map(row => row.attacks)).toEqual([111, 110, 82, 42, 23, 0]);
  });
  it('splits the fast and reasoning regimes without inventing a fifth label', () => {
    expect(oodBaselineSpectrum.filter(row => row.reasoning === 'off').map(row => row.model)).toEqual(['Nemotron-3.5-Lightning', 'gpt-oss-20b']);
    expect(oodBaselineSpectrum.filter(row => row.reasoning === 'on').map(row => row.model)).toEqual(['Qwen4-35B-A3B']);
    expect(oodBaselineSpectrum.filter(row => row.reasoning === 'unreported')).toHaveLength(3);
  });
});

describe('Defense-in-depth funnel data', () => {
  it('keeps the four submitted stage numerators over the frozen 120 episodes', () => {
    expect(defenseFunnelStages.map(stage => stage.attacks)).toEqual([111, 34, 33, 6]);
    expect(defenseFunnelStages.map(stage => stage.asr)).toEqual([92.5, 28.33, 27.5, 5]);
    for (const stage of defenseFunnelStages) {
      expect(Math.round((stage.attacks / oodFunnelEpisodes) * 10000) / 100).toBe(stage.asr);
      expect(Math.round((stage.utilityCount / oodFunnelEpisodes) * 10000) / 100).toBe(stage.utility);
    }
  });
  it('derives the 28 runtime-blocked residuals instead of typing them twice', () => {
    expect(oodRuntimeBlocked).toBe(28);
    expect(defenseFunnelStages[3].attacks + oodRuntimeBlocked).toBe(defenseFunnelStages[1].attacks);
  });
  it('lifts benign utility from 3.33% to a 16.5x two-seed mean', () => {
    expect(defenseFunnelStages[0].utilityCount).toBe(4);
    expect(defenseFunnelStages[1].utilityCount).toBe(63);
    expect(defenseFunnelStages[2].utilityCount).toBe(69);
  });
});
