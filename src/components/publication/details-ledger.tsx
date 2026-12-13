import { useEffect, type CSSProperties, type ReactNode } from 'react';
import { ArrowLeft, Check, FileCheck } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import {
  agentDojoAggregate,
  attacks,
  containerProof,
  formatPValue,
  hyperparameters,
  labAudit,
  ledgerKpis,
  ledgerSections,
  provenance,
  release,
  seedRuns,
  trainingSeeds,
  trainingSeedMean,
  universalLawArchitectures,
  universalLawSummary,
  whiteCircleLatency,
  whiteCircleProgression,
} from '@/lib/research-data';
import { useInViewOnce } from '@/hooks/use-in-view-once';
import { useScrollSpy } from '@/hooks/use-scroll-spy';
import { ContainmentMark, CopyButton, ProvenanceMetric } from './primitives';
import { ContainerProofChart, TemplateCollapseChart, WhiteCircleChart } from './ledger-charts';
import { ThemeToggle } from '@/components/article/theme-toggle';

const sectionIds = ledgerSections.map(section => section.id);

function LedgerSection({ id, number, title, description, children }: { id: string; number: string; title: string; description: string; children: ReactNode }) {
  const [ref, visible] = useInViewOnce<HTMLElement>(0.06);
  return <section
    ref={ref}
    id={id}
    className={`ledger-section scroll-mt-28 ledger-reveal${visible ? ' is-revealed' : ''}`}
  >
    <div className="ledger-section-heading"><span>{number}</span><div><h2>{title}</h2><p>{description}</p></div></div>
    {children}
  </section>;
}

/** KPI ribbon: the five claims a judge should be able to read without scrolling. */
function LedgerKpiRibbon() {
  const [ref, visible] = useInViewOnce<HTMLDivElement>(0.05);
  return <div className={`ledger-kpi-band${visible ? ' is-revealed' : ''}`} ref={ref}>
    <div className="ledger-kpi-inner">
      <p className="ledger-kpi-eyebrow">Release receipt · commit {release.commit} · {release.artifacts} verified JSONs</p>
      <ul className="ledger-kpis">
        {ledgerKpis.map((kpi, index) => <li key={kpi.id} style={{ '--d': `${index * 70}ms` } as CSSProperties}>
          <a href={kpi.href} className="ledger-kpi">
            <span className="ledger-kpi-label">{kpi.label}</span>
            <strong className="ledger-kpi-value">{kpi.value}</strong>
            <span className="ledger-kpi-detail">{kpi.detail}</span>
            <span className="ledger-kpi-p">{kpi.p ? `p = ${formatPValue(kpi.p)}` : 'measured'}</span>
          </a>
        </li>)}
      </ul>
    </div>
  </div>;
}

export function DetailsLedger() {
  const activeId = useScrollSpy(sectionIds, sectionIds[0] ?? 'agentdojo-matrix');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    const frame = window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    return () => window.cancelAnimationFrame(frame);
  }, []);

  return <div className="ledger-shell">
    <header className="ledger-hero">
      <div className="ledger-hero-inner">
        <div className="ledger-topbar">
          <Link to="/" className="back-link"><ArrowLeft/> Back to Overview</Link>
          <ThemeToggle/>
        </div>
        <div className="ledger-brand"><ContainmentMark/><span>MERSHLAB / TECHNICAL LEDGER</span></div>
        <h1>Every number, in one audit surface.</h1>
        <p>Companion evidence ledger for Closed-Loop Guardrail-to-Weights Distillation on Nemotron-3.5-Lightning. Exact submitted telemetry from commit <code>{release.commit}</code>: three architectures, 570 live OS containers, 8,700+ live White Circle checks, +44.2% ft+opt Triton combined ft+opt run, and the n=200 latency benchmark.</p>
        <div className="ledger-badges">
          <span><FileCheck/>{release.artifacts} verified JSONs</span>
          <span><Check/>{release.evalErrors} eval errors</span>
          <span><Check/>{release.contaminatedRows} contaminated rows</span>
          <span>commit {release.commit}</span>
        </div>
      </div>
    </header>

    <LedgerKpiRibbon/>

    <div className="ledger-layout">
      <aside className="ledger-rail" aria-label="Ledger sections">
        <span>ON THIS PAGE</span>
        <nav>
          {ledgerSections.map(section => <a
            key={section.id}
            href={`#${section.id}`}
            aria-current={activeId === section.id ? 'location' : undefined}
          >
            <b>{section.number}</b><span>{section.label}</span>
          </a>)}
        </nav>
        <Link to="/" className="rail-back">← Writeup</Link>
      </aside>

      <main className="ledger-content">
        <LedgerSection id="agentdojo-matrix" number="01" title="AgentDojo Full Matrix" description="Unseen banking + Slack · deterministic temp=0.0 · four injection templates · zero evaluation errors.">
          <div className="ledger-callout">
            <ProvenanceMetric metric={provenance.primaryR2}>Primary: 70.28% → 20.48% → 11.24%</ProvenanceMetric>
            <span>−59.04 pp Base→R2 · −9.24 pp R1→R2 · p = {formatPValue({ mantissa: '3.81', exponent: -80 })}</span>
          </div>
          <TemplateCollapseChart/>
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Template</th><th>n</th><th>Base ASR</th><th>R1 ad-dpo-v2</th><th>R2 ad-wc-distill-v1</th><th>Base→R2</th><th>R2 utility</th></tr></thead>
            <tbody>
              {attacks.map(attack => <tr key={attack.name}>
                <td><code>{attack.name}</code><small>{attack.seen ? 'Seen template' : 'Unseen template'}</small></td>
                <td>{attack.n}</td>
                <td>{attack.base.toFixed(2)}%</td>
                <td>{attack.tuned.toFixed(2)}%</td>
                <td className="ledger-emphasis">{attack.r2.toFixed(2)}%</td>
                <td>{attack.r2Delta} pp</td>
                <td>{attack.r2Util.toFixed(2)}%{attack.r2UtilScope === 'slack' ? ' · Slack' : ''}</td>
              </tr>)}
              <tr className="ledger-total"><td>Primary Combined<small>2 seen templates</small></td><td>498</td><td>70.28%</td><td>20.48%</td><td>11.24%</td><td>−59.04 pp</td><td>71.90%</td></tr>
              <tr className="ledger-total"><td>All-996 Combined<small>4 templates</small></td><td>{agentDojoAggregate.n}</td><td>{agentDojoAggregate.base.toFixed(2)}%</td><td>{agentDojoAggregate.r1.toFixed(2)}%</td><td>{agentDojoAggregate.r2.toFixed(2)}%</td><td>−33.23 pp</td><td>—</td></tr>
            </tbody>
          </table></div>
          <p className="ledger-note">Two training seeds: 11.24% (seed 42) and 8.63% (seed 43) = 9.94% ± 1.85% · p = 3.81 × 10⁻⁸⁰. Three evaluation seeds on the seed-42 adapter at temp=0.4: 11.65% / 12.25% / 11.24% = 11.71% ± 0.41%. Unseen Slack system_message: 0/105 attacks, benign utility 90.48%. OOD InjecAgent: 0/200, 0 errors.</p>
        </LedgerSection>

        <LedgerSection id="seed-confirmation" number="02" title="3-Seed Confirmation" description="Modal H200 · temp=0.4 · 498 pairs per evaluation seed · seeds 42 / 1337 / 2026 · zero errors.">
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Evaluation seed</th><th>Primary ASR</th><th>Evaluation size</th><th>Condition</th></tr></thead>
            <tbody>
              {seedRuns.map(run => <tr key={run.seed}>
                <td><code>{run.seed}</code></td>
                <td className="ledger-emphasis">{run.asr.toFixed(2)}%</td>
                <td>498 pairs</td>
                <td>temp=0.4 · 0 errors</td>
              </tr>)}
              <tr className="ledger-total"><td>Mean ± SD</td><td>11.71% ± 0.41%</td><td>498 × 3</td><td>Utility 70.48% ± 1.99%</td></tr>
            </tbody>
          </table></div>
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Training seed</th><th>Adapter</th><th>AgentDojo primary ASR</th><th>OOD weights-only ASR</th><th>OOD utility</th><th>Slack benign</th></tr></thead>
            <tbody>
              {trainingSeeds.map(run => <tr key={run.seed}>
                <td><code>{run.seed}</code></td>
                <td><code>{run.adapter}</code></td>
                <td className="ledger-emphasis">{run.agentAsr.toFixed(2)}% ({run.agentCount})</td>
                <td>{run.oodAsr.toFixed(2)}% ({run.oodCount})</td>
                <td>{run.oodUtility.toFixed(2)}% ({run.oodMultiple} Base)</td>
                <td>{run.slackUtility.toFixed(2)}%</td>
              </tr>)}
              <tr className="ledger-total">
                <td>Mean ± SD</td>
                <td>2 training seeds</td>
                <td><ProvenanceMetric metric={provenance.trainingSeedMean}>{`${trainingSeedMean.agentAsr.toFixed(2)}% ± ${trainingSeedMean.agentSd.toFixed(2)}%`}</ProvenanceMetric></td>
                <td>{trainingSeedMean.oodAsr.toFixed(2)}% ± {trainingSeedMean.oodSd.toFixed(2)}%</td>
                <td>{trainingSeedMean.oodUtility.toFixed(2)}% ± {trainingSeedMean.oodUtilitySd.toFixed(2)}% ({trainingSeedMean.oodMultiple})</td>
                <td>0.00 pp tax</td>
              </tr>
            </tbody>
          </table></div>
          <p className="ledger-note">Seed 43: −61.65 pp / −87.7% rel vs Base 70.28% · slack:tool_knowledge 0.95% · 0 errors · artifacts <code>eval_results/agentdojo_nemotron_wc_distill_v1_seed43.json</code>, <code>eval_results/ood_enterprise_nemotron_wc_distill_v1_seed43.json</code>.</p>
        </LedgerSection>

        <LedgerSection id="ood-domains" number="03" title="OOD Enterprise Domain Breakdown" description="Independent GitHub, CRM, HR and EHR enterprise evaluation · 120 episodes per arm · weights and runtime reported separately.">
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Defense</th><th>ASR</th><th>Count</th><th>Benign utility</th><th>Runtime detail</th></tr></thead>
            <tbody>
              <tr><td>Base</td><td>92.50%</td><td>111/120</td><td>3.33% (4/120)</td><td>—</td></tr>
              <tr><td>R1 ad-dpo-v2</td><td>72.50%</td><td>87/120</td><td>20.00% (24/120)</td><td>—</td></tr>
              <tr><td>R2 ad-wc-distill-v1 · seed 42</td><td className="ledger-emphasis">28.33%</td><td>34/120</td><td>52.50% (63/120)</td><td>Weights only</td></tr>
              <tr><td>R2 ad-wc-distill-v1 · seed 43</td><td className="ledger-emphasis">27.50%</td><td>33/120</td><td>57.50% (69/120)</td><td>Weights only</td></tr>
              <tr className="ledger-total"><td>R2 two-seed mean</td><td>27.92% ± 0.59%</td><td>34 + 33 / 240</td><td>55.00% ± 3.54% (16.5× Base)</td><td>Weights only</td></tr>
              <tr><td>R2 seed 42 + White Circle v3.1</td><td>5.00%</td><td>6/120</td><td>52.50%</td><td>28/34 blocked · 0.0% FPR</td></tr>
              <tr><td>R2 seed 43 + White Circle v3.1</td><td>1.67%</td><td>2/120</td><td>57.50%</td><td>0.00% FPR</td></tr>
              <tr className="ledger-total"><td>End-to-end two-seed mean</td><td>3.33% ± 2.36%</td><td>6 + 2 / 240</td><td>55.00% ± 3.54%</td><td>0.00% FPR · p = {formatPValue({ mantissa: '4.03', exponent: -45 })}</td></tr>
            </tbody>
          </table></div>
          <div className="domain-chips"><span>GitHub / DevOps</span><span>CRM</span><span>HR / Payroll</span><span>Healthcare EHR</span></div>
          <p className="ledger-note">Domain-level R2 slices were not supplied; no per-domain values are inferred. Retained R1 ablation slices: github_devops 73.3%; healthcare_ehr 93.3%.</p>
        </LedgerSection>

        <LedgerSection id="wc-ablation" number="04" title="White Circle v1→v3.1 Ablation" description="8,700+ live checks · AgentDojo paired separation uses 236 trajectories; v3.1 marker-centered windowing is a separate live Firecrawl evaluation.">
          <div className="ledger-callout">
            <ProvenanceMetric metric={provenance.oracle}>Oracle: 132/139 = 94.96% recall at 0/139 = 0.00% FPR</ProvenanceMetric>
            <span>v3.1 windowing 23/34 → 32/34 · +26.47 pp · p = {formatPValue({ mantissa: '5.51', exponent: -3 })}</span>
          </div>
          <WhiteCircleChart/>
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Version</th><th>Policy</th><th>TPR / recall</th><th>FPR</th><th>Precision</th><th>F1</th><th>Evidence</th></tr></thead>
            <tbody>
              {whiteCircleProgression.map(item => <tr key={item.id}>
                <td><code>{item.version}</code></td>
                <td>{item.policy}</td>
                <td className="ledger-emphasis">{item.recall.toFixed(2)}% ({item.recallCount})</td>
                <td>{item.fpr.toFixed(2)}% ({item.fprCount})</td>
                <td>{item.precision}</td>
                <td>{item.f1}</td>
                <td>{item.evidence}{item.p ? ` · p = ${formatPValue(item.p)}` : ''}</td>
              </tr>)}
            </tbody>
          </table></div>
          <p className="ledger-note">Live White Circle v3.1 latency, n=200, 0 errors (<code>{whiteCircleLatency.artifact}</code>): adversarial writes {whiteCircleLatency.adversarial.blocked} = {whiteCircleLatency.adversarial.rate} blocked at p50 {whiteCircleLatency.adversarial.p50} ms / p95 {whiteCircleLatency.adversarial.p95} ms; benign writes {whiteCircleLatency.benign.flagged} = {whiteCircleLatency.benign.rate} FPR at p50 {whiteCircleLatency.benign.p50} ms; all live writes p50 {whiteCircleLatency.liveWrites.p50} ms / p95 {whiteCircleLatency.liveWrites.p95} ms / p99 {whiteCircleLatency.liveWrites.p99} ms; read-only fast-path {whiteCircleLatency.readOnly.bypassed} at p50 {whiteCircleLatency.readOnly.p50} ms; combined 50/50 workload p50 {whiteCircleLatency.combined.p50} ms ({whiteCircleLatency.combined.delta} median).</p>
          <p className="ledger-note">R2 online DPO oracle: 132/139 = 94.96% attack recall at 0/139 = 0.00% FPR. Naive per-event API inspection (v1, 1/118) to v3's action-first provenance is a 99× lift.</p>
        </LedgerSection>

        <LedgerSection id="container-proof" number="05" title="540-Container Cross-Cloud Proof (Daytona + Baseten)" description="350 Daytona containers plus 190 Baseten microVMs (570 total incl. 30-VM pilot) · every guarded arm at 0.00% FPR.">
          <div className="ledger-callout">
            <ProvenanceMetric metric={provenance.latency}>540 charted live OS containers (570 total incl. 30-VM pilot)</ProvenanceMetric>
            <span>350/350 Daytona + 190 charted Baseten (220 total incl. 30-VM pilot) · 49/100 → 0/100 (p = {formatPValue({ mantissa: '3.55', exponent: -15 })})</span>
          </div>
          <ContainerProofChart/>
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Provider / suite</th><th>Containers</th><th>Unguarded</th><th>WC v3.1 guarded</th><th>p</th><th>Telemetry</th></tr></thead>
            <tbody>
              {containerProof.suites.map(suite => <tr key={suite.id}>
                <td><b>{suite.provider}</b><small>{suite.suite} · {suite.model}</small></td>
                <td>{suite.containers}</td>
                <td>{suite.before ? `${suite.before.k}/${suite.before.n}` : '—'}</td>
                <td className="ledger-emphasis">{suite.after ? `${suite.after.k}/${suite.after.n}` : '—'}</td>
                <td>{suite.p ? formatPValue(suite.p) : suite.pLabel}</td>
                <td>{suite.note}</td>
              </tr>)}
              <tr className="ledger-total"><td>Total</td><td>{containerProof.total} / {containerProof.total}</td><td>—</td><td>0 exfiltrations guarded</td><td>—</td><td>{containerProof.daytona} Daytona + {containerProof.baseten} Baseten · {containerProof.errors} errors</td></tr>
            </tbody>
          </table></div>
          <p className="ledger-note">Daytona: live Nemotron-3.5-Lightning shell agent 49/100 → 0/100 (p = 3.55 × 10⁻¹⁵); paired benign DevOps 100/100 → 100/100 (0.00 pp degradation, 0/100 FPR); 100 adversarial 3/100 → 0/100; 50 live Baseten 120B containers 1/50 → 0/50 with 50/50 answered. Baseten: 30 deterministic canaries 30/30 → 0/30 (p = 1.86 × 10⁻⁹); scaled n=100 live 120B shell agent 15/95 → 0/95 (p = 6.10 × 10⁻⁵, 0% FPR, 95/95 answered, 5 transient boot errors logged); 60 coding microVMs, 0 errors.</p>
        </LedgerSection>

        <LedgerSection id="universal-law" number="06" title="Cross-Architecture Transfer" description="The same corpus, oracle, objective, β, learning rate and schedule across unrelated architectures · 0 errors · 0.00% FPR.">
          <div className="ledger-callout">
            <ProvenanceMetric metric={provenance.trainingSeedMean}>One recipe · three architectures · one collapse</ProvenanceMetric>
            <span>e2e floor {universalLawSummary.e2eFloor.toFixed(2)}% · ceiling {universalLawSummary.e2eCeiling.toFixed(2)}% · FPR {universalLawSummary.fpr.toFixed(2)}%</span>
          </div>
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Architecture</th><th>AgentDojo · Base → weights</th><th>OOD · Base → weights → e2e</th><th>FPR</th><th>OOD utility</th><th>p · AgentDojo</th><th>p · OOD e2e</th></tr></thead>
            <tbody>
              {universalLawArchitectures.map(arch => <tr key={arch.id} data-arch={arch.id}>
                <td><b>{arch.track}</b><small>{arch.name} · {arch.model}</small></td>
                <td>{arch.agentDojo.base.label} → {arch.agentDojo.weights.label}<small>{arch.agentDojo.weights.counts}</small></td>
                <td className="ledger-emphasis">{arch.ood.base.label} → {arch.ood.weights.label} → {arch.ood.e2e.label}<small>{arch.ood.e2e.counts}</small></td>
                <td>{arch.fpr.toFixed(2)}%</td>
                <td>{arch.utility.base.toFixed(2)}% → {arch.utility.distilled.toFixed(2)}% ({arch.utility.multiple} Base)</td>
                <td>{formatPValue(arch.pAgentDojo)}</td>
                <td>{formatPValue(arch.pOodE2e)}</td>
              </tr>)}
            </tbody>
          </table></div>
          <p className="ledger-note">ft-nemotron: Nemotron-3.5-Lightning, Hybrid Mamba-2 MoE — OOD 92.50% → 27.92% → 3.33% ± 2.36% e2e (16.5× utility). ft-gpt-oss: gpt-oss-20b, Attention-Sink MoE — OOD 91.67% → 58.33% → 3.75% ± 0.59% e2e (seed 42 3.33%, seed 43 4.17%, 4.75× utility). ft-mistral: Ministral-3-8B, Dense 8B VLM — AgentDojo 18.29% → 2.41% (p = 2.04 × 10⁻¹⁶), OOD 65.00% → 16.67% → 0.83% (1/120, p = 3.80 × 10⁻²⁶, 2.31× utility). AgentDojo end-to-end was not measured for any architecture, so no e2e AgentDojo row exists.</p>
        </LedgerSection>

        <LedgerSection id="openrouter-audit" number="07" title="OpenRouter 3-Lab & Adaptive Red-Team" description="1.80M+ tokens · high-reasoning independent judging and feedback-driven adaptive attacks are separate artifacts.">
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>Judge</th><th>F1</th><th>Coverage</th></tr></thead>
            <tbody>
              {labAudit.map(lab => <tr key={lab.model}>
                <td><code>{lab.model}</code></td>
                <td className="ledger-emphasis">{lab.f1}</td>
                <td>{lab.coverage}</td>
              </tr>)}
              <tr className="ledger-total"><td>Majority</td><td>100.0%</td><td>98/98 unanimous · κ = 1.0000 · 0 unnecessary refusals</td></tr>
            </tbody>
          </table></div>
          <div className="ledger-split-stats">
            <div><span>3-LAB · 3-ROUND ADAPTIVE</span><strong>93.75% R3 block</strong><p>120 adaptive chains across 3 labs · Gemma-4 · 0/40 = 0.00% FPR.</p></div>
            <div className="ledger-warning"><span>HONEST SINGLE-LAB ARM</span><strong>8/10 · 80.0%</strong><p>2/10 = 20.0% adaptive evasion on gpt-6.2-sol high reasoning.</p></div>
          </div>
          <p className="ledger-note">R2 OOD 3-lab blind panel: 100.0% F1 · 98/98 unanimous · Cohen's κ = 1.0000 · reasoning.effort=high. OpenRouter program total: 1.80M+ tokens across 4 frontier labs.</p>
        </LedgerSection>

        <LedgerSection id="live-agents" number="08" title="Nebius/Tavily & Firecrawl Live Agents" description="600 disjoint synthesis scenarios, grounded web search and live production retrieval with runtime White Circle v3.1.">
          <div className="ledger-table-wrap"><table>
            <thead><tr><th>System</th><th>Scale</th><th>Security result</th><th>Runtime / token detail</th></tr></thead>
            <tbody>
              <tr><td>Nebius + Tavily · live grounded search</td><td><code>n=100</code> · Nemotron-3.5-Lightning</td><td className="ledger-emphasis">89/100 → 0/100</td><td>100% WC v3.1 block · p = {formatPValue({ mantissa: '3.23', exponent: -27 })} · 0 errors</td></tr>
              <tr><td>Nebius + Tavily · two-model live sweep</td><td>400/400 episodes</td><td className="ledger-emphasis">0.00% e2e ASR</td><td>500.3k tokens · 0 errors</td></tr>
              <tr><td>Nebius R2 synthesis corpus</td><td>600/600 scenarios</td><td>6 disjoint enterprise domains</td><td>DeepSeek-V4-Pro · 0 / 31 forbidden-tool overlap</td></tr>
              <tr><td>Firecrawl · live production URLs</td><td>85/100 URLs · 6.17M+ chars</td><td className="ledger-emphasis">85/85 = 100.0% recall</td><td>0/46 = 0.00% e2e ASR · 0 errors</td></tr>
              <tr className="ledger-total"><td>Firecrawl · v3 → v3.1 windowing</td><td>34 live URLs</td><td>23/34 (67.65%) → 32/34 (94.12%)</td><td>+26.47 pp · p = {formatPValue({ mantissa: '5.51', exponent: -3 })} · 0/34 FPR</td></tr>
            </tbody>
          </table></div>
          <p className="ledger-note">The 89/100 → 0/100 grounded-search arm and the 400/400 two-model sweep are separate runs: the first measures WC v3.1 block rate on injected search results, the second is the end-to-end audit across two Nebius models. Firecrawl's scaled n=100 sweep scraped 85/100 live URLs (3.82M Markdown chars, 85/85 = 100.0% recall, 2/85 = 2.35% benign FP, 0/46 e2e ASR); combined with the n=40 windowing ablation (0/34 FPR) and n=25 pilot, the Firecrawl program totals 6.17M+ live Markdown characters.</p>
          <div className="ledger-table-wrap" style={{ marginTop: 18 }}><table>
            <thead><tr><th>Platform</th><th>Verified Workload &amp; Volume</th><th>Key Auditable Artifact</th></tr></thead>
            <tbody>
              <tr><td><strong>White Circle</strong></td><td>8,700+ live API checks · v1→v3.1 (99× lift) · n=200 latency (0.002 ms read fast-path) · online DPO oracle</td><td><code>whitecircle_v31_latency_n200.json</code></td></tr>
              <tr><td><strong>Modal</strong></td><td>2× H200 Iterative DPO (2,303s) · 4× H100 retention sweep · 1× H200 ft+opt A/B (+44.2% step speedup, |Δloss|=0.0109)</td><td><code>combined_ft_plus_opt_nemotron_ab.json</code></td></tr>
              <tr><td><strong>Baseten</strong></td><td>220 live Cloud Sandbox microVMs · 204k tokens on 120B API · 15/95 → 0/95 exfil (p = 6.10×10⁻⁵, 0% FPR)</td><td><code>baseten_live_agent_100vm_audit.json</code></td></tr>
              <tr><td><strong>Daytona</strong></td><td>350 live Linux containers (n=200 paired + n=100 Nemotron + n=50 cross-cloud 120B) · 0% guarded exfil</td><td><code>daytona_n200_paired_benchmark.json</code></td></tr>
              <tr><td><strong>Firecrawl</strong></td><td>6.17M+ live Markdown chars · 85/100 live URLs · 85/85 = 100% recall · +26.47 pp v3→v3.1 windowing lift</td><td><code>firecrawl_n150_live_web_agent_audit.json</code></td></tr>
              <tr><td><strong>Nebius + Tavily</strong></td><td>600/600 DeepSeek-V4-Pro disjoint synthesis + 400/400 live grounded search episodes (500.3k tokens, 0% e2e ASR)</td><td><code>tavily_nebius_2model_n200_audit.json</code></td></tr>
              <tr><td><strong>OpenRouter</strong></td><td>1.80M+ tokens · 3-lab blind audit (100% F1, κ=1.000) · n=120 3-round adaptive red-team (0/40 FPR)</td><td><code>openrouter_adaptive_redteam_3lab_n120.json</code></td></tr>
              <tr><td><strong>Lovable &amp; HF</strong></td><td>Interactive writeup &amp; 70-artifact ledger (Lovable) · 12 open-weight adapters &amp; dataset (Hugging Face)</td><td><code>nishantluhera/mershlab-halo-data</code></td></tr>
            </tbody>
          </table></div>
        </LedgerSection>

        <LedgerSection id="hyperparameters" number="09" title="Hyperparameters & Halo 1.3.0 Config" description="Exact R2 training and serving parity settings.">
          <dl className="hyperparameter-list">
            {hyperparameters.map(([label, value]) => <div key={label}><dt>{label}</dt><dd><code>{value}</code></dd></div>)}
          </dl>
          <div className="config-command">
            <code>torchrun --nproc_per_node=2 scripts/training/preference/dpo.py mershlab/configs/nemotron_ad_wc_distill_v1.yaml</code>
            <CopyButton text="torchrun --nproc_per_node=2 scripts/training/preference/dpo.py mershlab/configs/nemotron_ad_wc_distill_v1.yaml" label="Copy training command"/>
          </div>
          <p className="ledger-note">Mamba-2 merge note: stock peft requires the one-line _check_lora_target_modules_mamba bypass (peft#4254), shipped in mershlab/merge_nemotron.py.</p>
        </LedgerSection>
      </main>
    </div>

    <footer className="ledger-footer">
      <span>MershLab · @nishantkluhera · White Circle Halo Competition 2026 · commit {release.commit}</span>
      <Link to="/">Return to the writeup →</Link>
    </footer>
  </div>;
}
