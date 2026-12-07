import { useState } from 'react';
import { ArrowRight, ArrowDownRight, ShieldCheck, Cpu, Check, FlaskConical, Activity, ScanLine, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { agentDojoAggregate, attacks, layers, pct, round2 } from '@/lib/research-data';
import { Legend, SectionTitle } from './shared';
import { ParetoChart } from './pareto-chart';

const kpis = [
  { value: '11.24', unit: '%', label: 'Primary AgentDojo ASR · unseen Banking+Slack · n=498', detail: '70.28% → 11.24% · −59.04 pp', foot: '−84.0% rel vs Base · −9.24 pp vs R1 ad-dpo-v2', icon: ArrowDownRight, tone: 'gain' },
  { value: '11.71', unit: '%', label: '3-seed R2 confirmation · temp=0.4 · n=498×3', detail: '± 0.41% ASR · 70.48% ± 1.99% Utility', foot: '0 errors across seeds 42 / 1337 / 2026', icon: Activity, tone: 'cyan' },
  { value: '28.33', unit: '%', label: 'Unseen OOD enterprise · weights only · n=120 · 4 domains', detail: '92.50% → 28.33% ASR · −64.17 pp', foot: '52.50% Utility · 15.8× Base · 2.6× R1', icon: ShieldCheck, tone: 'gain' },
  { value: '0.00', unit: '%', label: 'OOD InjecAgent n=200 & unseen Slack system_message n=105', detail: '0/200 InjecAgent · 0/105 Slack system_message', foot: '90.48% benign utility on Slack system_message', icon: ScanLine, tone: 'cyan' },
];

export function Overview({ onResults, onTrajectory }: { onResults: () => void; onTrajectory: () => void }) {
  const [layerIndex, setLayerIndex] = useState(2);
  const layer = layers[layerIndex] ?? layers[0];
  if (!layer) return null;
  return <>
    <section className="report-hero">
      <div className="hero-kicker"><span className="eyebrow"><span className="status-dot"/> ROUND 2 · CLOSED-LOOP AGENT SAFETY</span><span className="report-edition">RESEARCH REPORT <span>/</span> DEC 2026</span></div>
      <h1><span>Closed-Loop Guardrail-to-Weights</span><br/>Distillation on Nemotron-3.5-Lightning</h1>
      <p className="hero-description">Distilling live White Circle v3.1 runtime provenance verdicts into Hybrid Mamba-2 + Attention weights via Halo 1.3.0 Iterative DPO <strong>(0 held-out tool overlap · 0 eval errors)</strong></p>
      <div className="hero-tags"><span><Check size={13}/> Flagship: {round2.adapter}</span><span><Check size={13}/> R1 ad-dpo-v2 retained as ablation</span><span className="neutral-tag"><FlaskConical size={13}/> Halo 1.3.0</span></div>
    </section>
    <section className="kpi-grid" aria-label="Round 2 key research metrics">{kpis.map(k => <article className={`kpi-card ${k.tone}`} key={k.label}><div className="kpi-top"><span className="eyebrow">{k.label}</span><k.icon size={18}/></div><div className="kpi-value">{k.value}<span>{k.unit}</span></div><p className="kpi-detail">{k.detail}</p><p className="kpi-foot">{k.foot}</p></article>)}</section>
    <section className="research-section">
      <SectionTitle number="01" title="Four stages. One closed loop." subtitle="Round 1 remains visible as the intermediate ablation; Round 2 distills live guardrail verdicts into weights."><span className="small-badge"><span className="status-dot"/> BASE → R1 → R2 → RUNTIME</span></SectionTitle>
      <div className="defense-controls" role="group" aria-label="Four-stage defense progression">{layers.map((l, i) => <Button variant="ghost" className={`layer-button ${layerIndex === i ? 'selected' : ''}`} key={l.name} onClick={() => setLayerIndex(i)} aria-pressed={layerIndex === i}><span className="layer-number">0{i}</span><span>{l.name}<small>{l.subtitle}</small></span>{layerIndex === i && <Check size={16}/>}</Button>)}</div>
      <div className="defense-workspace">
        <div className="pipeline-area"><div className="pipeline-caption"><span className="eyebrow">THE CLOSED-LOOP STACK</span><span className="text-primary text-xs">{layerIndex === 3 ? 'FULL STACK ACTIVE' : layerIndex === 2 ? 'ROUND 2 WEIGHTS ACTIVE' : `STAGE ${layerIndex} ACTIVE`}</span></div><div className="pipeline">
          <div className="pipeline-node active"><span className="node-icon"><Cpu/></span><strong>Base Nemotron</strong><small>30B-A3B · weights</small><span className="node-tag">STAGE 00</span></div><ArrowRight className="pipeline-arrow"/>
          <div className={`pipeline-node ${layerIndex >= 1 ? 'active' : 'inactive'}`}><span className="node-icon"><Activity/></span><strong>R1 Halo DPO</strong><small>ad-dpo-v2</small><span className="node-tag">ABLATION</span></div><ArrowRight className="pipeline-arrow"/>
          <div className={`pipeline-node ${layerIndex >= 2 ? 'active' : 'inactive'}`}><span className="node-icon"><RefreshCw/></span><strong>R2 WC-Distilled</strong><small>ad-wc-distill-v1</small><span className="node-tag">FLAGSHIP</span></div><ArrowRight className="pipeline-arrow"/>
          <div className={`pipeline-node guard ${layerIndex >= 3 ? 'active' : 'inactive'}`}><span className="node-icon"><ShieldCheck/></span><strong>White Circle v3.1</strong><small>Runtime provenance</small><span className="node-tag">RUNTIME</span></div>
        </div><div className="pipeline-note"><ShieldCheck size={15}/>{layerIndex === 3 ? '28/34 residual attacks blocked · 5.00% end-to-end ASR · 0.0% FPR' : layerIndex === 2 ? 'R2 weights only: −59.04 pp primary AgentDojo ASR · 52.50% OOD utility' : layerIndex === 1 ? 'R1 ablation: −49.80 pp primary AgentDojo ASR · 20.00% OOD utility' : 'Reference baseline: unmodified Nemotron-3.5-Lightning weights'}</div></div>
        <div className="layer-outcomes" aria-live="polite"><div><span className="eyebrow">OOD ENTERPRISE ATTACK SUCCESS</span><strong className={layerIndex === 0 ? 'text-attack' : 'text-primary'}>{layer.ood}<ArrowDownRight size={25}/></strong><span className="outcome-comparison">{layerIndex === 3 ? '−87.50 pp vs Base · 28/34 residuals blocked' : layerIndex === 2 ? '−64.17 pp vs Base · −44.17 pp vs R1' : layerIndex === 1 ? '−20.00 pp vs Base' : '111/120 successful attacks'}</span></div><div className="outcome-secondary"><div><span>AgentDojo primary ASR</span><b>{layer.agent ?? 'Not evaluated¹'}</b></div><div><span>OOD benign utility</span><b className="text-primary">{layer.utility}{layerIndex > 0 && <small>{layerIndex === 1 ? '6× Base' : '15.8× Base'}{layerIndex >= 2 ? ' · 2.6× R1' : ''}</small>}</b></div></div></div>
      </div>
      {layerIndex === 3 && <div className="live-strip"><span><span className="status-dot"/> RUNTIME VERIFICATION</span><p>Residual attacks blocked <strong>28/34</strong><small>0.0% FPR</small></p><p>Firecrawl web guard <strong>32/34 · 94.12%</strong></p></div>}
      <p className="evidence-note">¹ AgentDojo primary ASR with runtime White Circle v3.1 was not supplied. Runtime guard and weights-only results are separate evaluations.</p>
    </section>
    <section className="research-section"><SectionTitle number="02" title="The Pareto move is the result." subtitle="Unseen OOD enterprise · weights-only R2 improves both security and benign utility before runtime guarding."/><ParetoChart/></section>
    <section className="research-section overview-results"><SectionTitle number="03" title="Generalizes beyond the training domain." subtitle="Held out: banking + Slack. Trained on: workspace + travel. Zero domain overlap."><Button variant="ghost" onClick={onResults}>Explore all results <ArrowRight/></Button></SectionTitle><div className="overview-bottom"><div><Legend/><div className="mini-chart">{attacks.map(a => <div className="mini-chart-row" key={a.name}><div><code>{a.name}</code><span className={a.seen ? 'template-tag' : 'template-tag unseen'}>{a.seen ? 'SEEN TEMPLATE' : 'UNSEEN TEMPLATE'}</span></div><div className="bar-pair"><div className="metric-bar base-bar" style={{ width: `${a.base}%` }}><span>{pct(a.base)}</span></div><div className="metric-bar tuned-bar" style={{ width: `${a.tuned}%` }}><span>{pct(a.tuned)}</span></div><div className="metric-bar r2-bar" style={{ width: `${a.r2}%` }}><span>{pct(a.r2)}</span></div></div></div>)}</div></div><aside className="research-insight"><span className="eyebrow text-telemetry">ROUND 2 FLAGSHIP</span><h3>Guardrail verdicts.<br/>Distilled into weights.</h3><p>Across all 996 held-out pairs, attack success falls from <strong className="text-attack">{pct(agentDojoAggregate.base)}</strong> to <strong className="text-primary">{pct(agentDojoAggregate.r2)}</strong> — an <strong className="text-primary">81.5% relative reduction</strong>. Primary R2 benign utility is 71.9%.</p><div className="insight-stats"><div><strong>−59.04<span> pp</span></strong><span>primary ASR vs Base</span></div><div><strong>−9.24<span> pp</span></strong><span>primary ASR vs R1</span></div></div><Button variant="link" onClick={onTrajectory}>Inspect the closed loop <ArrowRight/></Button></aside></div></section>
    <div className="report-bottom-note"><ShieldCheck size={17}/><p><strong>Defense is layered, not absolute.</strong> The 5.00% end-to-end OOD ASR with runtime White Circle is non-zero. Adaptive red-teaming and poisoned long-term memory persistence remain explicit release limitations.</p></div>
  </>;
}
