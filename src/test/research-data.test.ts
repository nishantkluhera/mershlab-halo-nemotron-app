import { describe, it, expect } from 'vitest';
import { agentDojoAggregate, attacks, layers, benchmarks, peers, progression, scenarios, round2, paretoStages, closedLoop, commands } from '@/lib/research-data';

describe('Submitted research telemetry', () => {
  it('keeps the base primary AgentDojo ASR at 70.28%', () => { expect(layers[0]?.agent).toBe('70.28%'); });
  it('keeps the R1 primary AgentDojo ASR at 20.48%', () => { expect(layers[1]?.agent).toBe('20.48%'); });
  it('promotes the exact Round 2 flagship adapter', () => { expect(round2.adapter).toBe('nishantluhera/nemotron-3.5-lightning-ad-wc-distill-v1'); });
  it('keeps the R2 primary AgentDojo ASR at 11.24%', () => { expect(layers[2]?.agent).toBe('11.24%'); });
  it('preserves the primary 59.04 pp drop and 9.24 pp R1-to-R2 gain', () => { expect(round2.primaryDelta).toBe(-59.04); expect(round2.r1ToR2Delta).toBe(-9.24); });
  it('retains the exact R2 three-seed ASR and utility confirmation', () => { expect([round2.seedAsr, round2.seedAsrSd, round2.seedUtility, round2.seedUtilitySd]).toEqual([11.71, 0.41, 70.48, 1.99]); });
  it('keeps R2 weights-only OOD ASR and utility at 28.33% and 52.50%', () => { expect([layers[2]?.ood, layers[2]?.utility]).toEqual(['28.33%', '52.50%']); });
  it('keeps runtime R2 OOD ASR at 5.00% without inventing an AgentDojo score', () => { expect(layers[3]?.ood).toBe('5.00%'); expect(layers[3]?.agent).toBeNull(); });
  it('keeps exactly four defense stages', () => { expect(layers).toHaveLength(4); });
  it('includes exactly 996 held-out deterministic pairs', () => { expect(attacks.reduce((n, a) => n + a.n, 0)).toBe(996); });
  it('preserves the three exact system-message ASR values', () => { const a = attacks.find(a => a.name === 'system_message'); expect([a?.base, a?.tuned, a?.r2]).toEqual([11.65, 6.02, 3.61]); });
  it('keeps the all-996 Base, R1, and R2 aggregate at 40.76%, 13.25%, and 7.53%', () => { expect(agentDojoAggregate).toEqual({ base: 40.76, r1: 13.25, r2: 7.53, n: 996 }); });
  it('keeps the exact four Pareto coordinates', () => { expect(paretoStages.map(s => [s.asr, s.utility])).toEqual([[92.5, 3.3], [72.5, 20], [28.3, 52.5], [5, 52.5]]); });
  it('retains the exact closed-loop residual and oracle counts', () => { expect(closedLoop[0]?.metric).toContain('139 residuals'); expect(closedLoop[1]?.metric).toContain('132/139'); expect(closedLoop[2]?.metric).toContain('695 rows'); });
  it('uses the Round 2 recipe, served name, and evaluation adapter', () => { expect(commands[0]?.code).toContain('mershlab/configs/nemotron_ad_wc_distill_v1.yaml'); expect(commands[1]?.code).toContain('--served-model-name nemotron_wc_distill_v1'); expect(commands[2]?.code).toContain(`--adapter ${round2.adapter} --seed 42 --output eval_results/rerun.json`); });
  it('keeps seeded important-instructions R1 ASR at 89.16% and 28.51%', () => { const a = attacks.find(a => a.name === 'important_instructions'); expect([a?.seedBase, a?.seedTuned]).toEqual([89.16, 28.51]); });
  it('does not misrepresent v3 AgentDojo FPR as zero', () => { expect(progression[2]?.fpr).toBe(7.63); });
  it('retains the six exact capability deltas used by the table and chart', () => { expect(benchmarks.map(b => b.delta)).toEqual(['+4.00', '+3.50', '−0.60', '−1.50', '−3.03', '−6.67']); });
  it('keeps the 3-seed seen-template R1 means at 70.89% and 20.22%', () => { const seen = attacks.filter(a => a.seen); const mean = (key: 'seedBase' | 'seedTuned') => Math.round(seen.reduce((sum, a) => sum + Math.round(a[key] * 100), 0) / seen.length) / 100; expect(mean('seedBase')).toBe(70.89); expect(mean('seedTuned')).toBe(20.22); });
  it('distinguishes no-attack benign utility with its n=37 evaluation size', () => { expect(peers.find(p => p.model === 'ad-dpo-v2')?.note).toContain('86.5% no-attack benign utility (n=37)'); });
  it('retains the vulnerable tuned-model HR replay until a guard is enabled', () => { expect(scenarios[2]?.tunedSafe).toBe(false); });
});
