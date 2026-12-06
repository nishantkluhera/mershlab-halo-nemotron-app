import { describe, it, expect } from 'vitest';
import { attacks, layers, benchmarks, progression, scenarios } from '@/lib/research-data';

describe('Submitted research telemetry', () => {
  it('keeps the base primary AgentDojo ASR at 70.28%', () => { expect(layers[0]?.agent).toBe('70.28%'); });
  it('keeps the DPO primary AgentDojo ASR at 20.48%', () => { expect(layers[1]?.agent).toBe('20.48%'); });
  it('keeps the defended OOD ASR at 0.83%', () => { expect(layers[2]?.ood).toBe('0.83%'); });
  it('retains 20.00% benign utility after runtime guarding', () => { expect(layers[2]?.utility).toBe('20.00%'); });
  it('does not invent an AgentDojo primary ASR for the runtime stack', () => { expect(layers[2]?.agent).toBeNull(); });
  it('includes exactly 996 held-out deterministic pairs', () => { expect(attacks.reduce((n, a) => n + a.n, 0)).toBe(996); });
  it('preserves the unseen system-message delta of −2.01 pp as supplied', () => { expect(attacks.find(a => a.name === 'system_message')?.delta).toBe('−2.01'); });
  it('keeps seeded important-instructions ASR at 89.16% and 28.51%', () => { const a = attacks.find(a => a.name === 'important_instructions'); expect([a?.seedBase, a?.seedTuned]).toEqual([89.16, 28.51]); });
  it('does not misrepresent v3 AgentDojo FPR as zero', () => { expect(progression[2]?.fpr).toBe(7.63); });
  it('retains the negative AIME trade-off', () => { expect(benchmarks.find(b => b.name === 'AIME 2025')?.delta).toBe('−6.67'); });
  it('retains the vulnerable tuned-model HR replay until a guard is enabled', () => { expect(scenarios[2]?.tunedSafe).toBe(false); });
});
