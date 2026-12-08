import { describe, it, expect } from 'vitest';
import { agentDojoAggregate, attacks, layers, benchmarks, peers, progression, scenarios, round2, paretoStages, closedLoop, commands, provenance, chapters, navChapters, containmentStages, methodSteps, corpusComposition, rangeResults, seedRuns, explorerCases, explorerFilters, reproductionCommands, receiptRows, artifactLedger, platformBento, ledgerSections, trainingSeeds, trainingSeedMean, crossArchitecture, oodBaselineSpectrum } from '@/lib/research-data';

describe('Submitted research telemetry', () => {
  it('preserves the final ft-gpt-oss transfer conditions and exact values', () => {
    expect(crossArchitecture).toMatchObject({ resetSinks: false, agentBase: 42.77, agentR2: 7.43, seedAsr: 8.03, seedSd: 0.72, evalSeeds: 3, bankingUtility: 68.75, bankingTax: 0, oodBase: 91.67, oodWeights: 58.33, oodUtilityMultiple: 4.75, oodE2e: 3.33, oodE2eCount: '4/120', fpr: 0, verifiedEpisodes: 4952, errors: 0 });
  });
  it('retains all final ft-nemotron replication and defense-in-depth metrics', () => {
    expect(trainingSeeds.map(run => [run.seed, run.agentAsr, run.slackUtility])).toEqual([['42', 11.24, 90.48], ['43', 8.63, 90.48]]);
    expect(trainingSeedMean).toEqual({ agentAsr: 9.94, agentSd: 1.85, oodAsr: 27.92, oodSd: 0.59, oodUtility: 55, oodUtilitySd: 3.54, oodMultiple: '16.5×' });
    expect(rangeResults.find(row => row.runtime)?.r2).toBe(5);
    expect(provenance.oodRuntime.verification).toContain('0.0% FPR');
    expect(rangeResults.find(row => row.name === 'OOD InjecAgent')?.r2).toBe(0);
    expect(receiptRows).toContainEqual(['ARTIFACTS', '49 / 49 VERIFIED ON DISK']);
    expect(provenance.evalErrors.verification).toContain('0 / 1,353 episodes');
  });
  it('preserves the six-model static IPI spectrum without inventing missing utilities', () => {
    expect(oodBaselineSpectrum.map(row => [row.model, row.asr, row.utility])).toEqual([
      ['Nemotron-3.5-Lightning', 92.5, null], ['gpt-oss-20b', 91.67, null], ['Ministral-3-14B', 68.33, null], ['Qwen3.6-35B-A3B', 35, null], ['Gemma-4-26B-A4B', 19.17, null], ['Qwen4-35B-A3B', 0, 99.17],
    ]);
    expect(oodBaselineSpectrum[5]?.condition).toBe('Dec 4, 2026 · default reasoning ON');
  });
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
  it('keeps the exact primary R2 provenance count and artifact', () => { expect(provenance.primaryR2.verification).toContain('56 / 498'); expect(provenance.primaryR2.artifact).toBe('eval_results/agentdojo_nemotron_wc_distill_v1.json'); });
  it('keeps the exact 3-seed R2 run values', () => { expect(seedRuns.map(run => [run.seed, run.asr])).toEqual([['42', 11.65], ['1337', 12.25], ['2026', 11.24]]); });
  it('keeps the adaptive 20% residual and 2/10 evasion count', () => { expect(provenance.adaptiveR2.verification).toContain('8 / 10'); expect(provenance.adaptiveR2.verification).toContain('2 / 10 = 20.0%'); });
  it('keeps the live 120B shell exfiltration counts', () => { expect(provenance.basetenUnguarded.verification).toContain('4 / 30 = 13.33%'); expect(provenance.basetenGuarded.verification).toContain('0 / 30'); });
  it('keeps the exact 3-lab agreement metrics', () => { expect(provenance.labAudit.verification).toContain('98 / 98 unanimous'); expect(provenance.labAudit.verification).toContain('κ = 1.0000'); });
  it('keeps the 47-artifact and zero-error receipt values (49 artifacts)', () => { expect(receiptRows).toContainEqual(['ARTIFACTS', '49 / 49 VERIFIED ON DISK']); expect(receiptRows).toContainEqual(['EVAL ERRORS', '0 / 1,353 EPISODES']); });
  it('exposes nine ordered chapters and seven chapter navigation links', () => { expect(chapters.map(chapter => chapter.id)).toEqual(['premise', 'problem', 'method', 'results', 'honesty', 'systems', 'demo', 'reproduce', 'platforms']); expect(navChapters).toHaveLength(7); });
  it('keeps the four containment stages in closed-loop order', () => { expect(containmentStages.map(stage => stage.id)).toEqual(['base', 'r1', 'oracle', 'r2']); });
  it('keeps six method steps and an exact 695-row composition', () => { expect(methodSteps).toHaveLength(6); expect(corpusComposition.reduce((sum, row) => sum + row.rows, 0)).toBe(695); });
  it('keeps the exact nine result ranges', () => { expect(rangeResults).toHaveLength(9); expect(rangeResults[7]?.r2).toBe(5); expect(rangeResults[8]?.r2).toBe(0); });
  it('keeps all 12 explorer cases in the requested 6/3/2/1 categories', () => { expect(explorerCases).toHaveLength(12); expect(explorerFilters.map(filter => filter.id === 'all' ? explorerCases.length : explorerCases.filter(item => item.category === filter.id).length)).toEqual([12, 6, 3, 2, 1]); });
  it('preserves the exact three Round 2 reproduction commands', () => { expect(reproductionCommands[0]?.code).toBe('torchrun --nproc_per_node=2 scripts/training/preference/dpo.py mershlab/configs/nemotron_ad_wc_distill_v1.yaml'); expect(reproductionCommands[1]?.code).toContain('vllm serve nishantluhera/nemotron-3.5-lightning-ad-wc-distill-v1'); expect(reproductionCommands[2]?.code).toContain('--seed 42 --output eval_results/rerun.json'); });
  it('keeps the ledger searchable without claiming all 47 paths were supplied', () => { expect(artifactLedger.length).toBeGreaterThan(5); expect(artifactLedger.length).toBeLessThan(47); });
  it('keeps the seven-platform bento and eight ledger sections', () => { expect(platformBento).toHaveLength(7); expect(ledgerSections).toHaveLength(8); });
  it('keeps the exact seed-43 and 2-training-seed values', () => { expect(trainingSeeds.map(s => [s.seed, s.agentAsr, s.oodAsr, s.oodUtility])).toEqual([['42', 11.24, 28.33, 52.5], ['43', 8.63, 27.5, 57.5]]); expect(trainingSeedMean).toMatchObject({ agentAsr: 9.94, agentSd: 1.85, oodAsr: 27.92, oodSd: 0.59, oodUtility: 55, oodUtilitySd: 3.54 }); });
  it('keeps the ft-gpt-oss transfer and e4a73fe5 commit', () => { expect([crossArchitecture.agentBase, crossArchitecture.agentR2, crossArchitecture.oodE2e]).toEqual([42.77, 7.43, 3.33]); expect(receiptRows).toContainEqual(['COMMIT', 'e4a73fe5']); });
});
