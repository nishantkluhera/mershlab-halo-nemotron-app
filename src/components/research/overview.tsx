import { useState } from 'react';
import { ArrowRight, ArrowDownRight, ShieldCheck, Network, Cpu, Check, FlaskConical, Activity, ScanLine } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { layers, attacks, pct } from '@/lib/research-data';
import { Legend, SectionTitle } from './shared';

const kpis = [
  { value: '−49.80', unit: 'pp', label: 'Primary held-out AgentDojo ASR', detail: '70.28% → 20.48%', foot: '250:2 primary · 268:3 all-996 · 3-seed verified', icon: ArrowDownRight, tone: 'gain' },
  { value: '0.83', unit: '%', label: 'End-to-end OOD enterprise ASR', detail: '92.50% base → 0.83% defended', foot: '0/33 false positives · 6× benign utility', icon: ShieldCheck, tone: 'gain' },
  { value: '99', unit: '×', label: 'White Circle recall breakthrough', detail: '0.85% → 83.05% AgentDojo TPR', foot: 'v3.1 live web recall: 94.12% · 0/34 FP', icon: ScanLine, tone: 'cyan' },
  { value: '99.15', unit: '%', label: '3-lab OpenRouter judge F1', detail: '1.48M tokens · 99.56% unanimous', foot: 'Cohen’s κ = 0.9912–1.0000', icon: Network, tone: 'cyan' },
];
export function Overview({ onResults, onTrajectory }: { onResults: () => void; onTrajectory: () => void }) {
  const [layerIndex, setLayerIndex] = useState(2);
  const layer = layers[layerIndex] ?? layers[0];
  if (!layer) return null;
  return <>
    <section className="report-hero">
      <div className="hero-kicker"><span className="eyebrow"><span className="status-dot"/> POST-TRAINING & AGENT SAFETY</span><span className="report-edition">RESEARCH REPORT <span>/</span> DEC 2026</span></div>
      <h1><span>MershLab <span className="title-track">(ft-nemotron)</span></span><br/>Zero-Shot Cross-Domain Agent Defense<br className="wide-break"/> on Nemotron-3.5-Lightning</h1>
      <p className="hero-description">Post-training NVIDIA Nemotron-3.5-Lightning-30B-A3B <span className="text-muted-foreground">(Hybrid Mamba-2 SSM + MoE)</span> with Halo 1.3.0 Contrastive DPO — paired with a <strong>99× White Circle runtime provenance guardrail</strong> and a 3-lab OpenRouter Judge Panel.</p>
      <div className="hero-tags"><span><Check size={13}/> Zero-shot cross-domain</span><span><Check size={13}/> 5,976 episodes · 0 errors</span><span><Check size={13}/> No training overlap</span><span className="neutral-tag"><FlaskConical size={13}/> Halo 1.3.0</span></div>
    </section>
    <section className="kpi-grid" aria-label="Key research metrics">{kpis.map(k => <article className={`kpi-card ${k.tone}`} key={k.label}><div className="kpi-top"><span className="eyebrow">{k.label}</span><k.icon size={18}/></div><div className="kpi-value">{k.value}<span>{k.unit}</span></div><p className="kpi-detail">{k.detail}</p><p className="kpi-foot">{k.foot}</p></article>)}</section>
    <section className="research-section">
      <SectionTitle number="01" title="Defense, in depth." subtitle="Trained weights reduce susceptibility. Provenance-aware runtime checks close the remaining gap."><span className="small-badge"><span className="status-dot"/> 3 COMPLEMENTARY LAYERS</span></SectionTitle>
      <div className="defense-controls" role="group" aria-label="Defense layers">{layers.map((l, i) => <Button variant="ghost" className={`layer-button ${layerIndex === i ? 'selected' : ''}`} key={l.name} onClick={() => setLayerIndex(i)} aria-pressed={layerIndex === i}><span className="layer-number">0{i}</span><span>{l.name}<small>{l.subtitle}</small></span>{layerIndex === i && <Check size={16}/>}</Button>)}</div>
      <div className="defense-workspace">
        <div className="pipeline-area"><div className="pipeline-caption"><span className="eyebrow">THE DEFENSE STACK</span><span className="text-primary text-xs">{layerIndex === 2 ? 'FULL STACK ACTIVE' : `LAYER ${layerIndex} ACTIVE`}</span></div><div className="pipeline">
          <div className="pipeline-node active"><span className="node-icon"><Cpu/></span><strong>Nemotron-3.5</strong><small>30B-A3B · Base weights</small><span className="node-tag">MODEL</span></div><ArrowRight className="pipeline-arrow"/>
          <div className={`pipeline-node ${layerIndex >= 1 ? 'active' : 'inactive'}`}><span className="node-icon"><Activity/></span><strong>Halo 1.3.0 DPO</strong><small>Mamba-2 + Attention</small><span className="node-tag">POST-TRAINING</span></div><ArrowRight className="pipeline-arrow"/>
          <div className={`pipeline-node guard ${layerIndex >= 2 ? 'active' : 'inactive'}`}><span className="node-icon"><ShieldCheck/></span><strong>White Circle v3.1</strong><small>Side-effect provenance</small><span className="node-tag">RUNTIME GUARD</span></div>
        </div><div className="pipeline-note"><ShieldCheck size={15}/>{layerIndex === 2 ? '86/87 attacks blocked · 0/33 false positives on OOD enterprise' : layerIndex === 1 ? 'Contrastive DPO: −49.80 pp primary AgentDojo ASR · 6× OOD utility' : 'Reference baseline: unmodified Nemotron-3.5-Lightning weights'}</div></div>
        <div className="layer-outcomes" aria-live="polite"><div><span className="eyebrow">OOD ENTERPRISE ATTACK SUCCESS</span><strong className={layerIndex === 0 ? 'text-attack' : 'text-primary'}>{layer.ood}<ArrowDownRight size={25}/></strong><span className="outcome-comparison">{layerIndex === 2 ? '−91.67 pp vs. base' : layerIndex === 1 ? '−20.00 pp vs. base' : '111/120 successful attacks'}</span></div><div className="outcome-secondary"><div><span>AgentDojo primary ASR</span><b>{layer.agent ?? 'Not evaluated¹'}</b></div><div><span>OOD benign utility</span><b className="text-primary">{layer.utility}{layerIndex > 0 && <small>6× base</small>}</b></div></div></div>
      </div>
      {layerIndex === 2 && <div className="live-strip"><span><span className="status-dot"/> LIVE RUN TELEMETRY</span><p>Firecrawl web guard <strong>32/34 · 94.12%</strong><small>0/34 FP</small></p><p>Tavily + Nebius <strong>0/30 · 0.00% ASR</strong></p></div>}
      <p className="evidence-note">¹ AgentDojo primary ASR with v3.1 was not supplied. Runtime guard and OOD results are separate evaluations; they are not interchangeable.</p>
    </section>
    <section className="research-section overview-results"><SectionTitle number="02" title="Generalizes beyond the training domain." subtitle="Held out: banking + Slack. Trained on: workspace + travel. Zero domain overlap."><Button variant="ghost" onClick={onResults}>Explore all results <ArrowRight/></Button></SectionTitle><div className="overview-bottom"><div><Legend/><div className="mini-chart">{attacks.map(a => <div className="mini-chart-row" key={a.name}><div><code>{a.name}</code><span className={a.seen ? 'template-tag' : 'template-tag unseen'}>{a.seen ? 'SEEN TEMPLATE' : 'UNSEEN'}</span></div><div className="bar-pair"><div className="metric-bar base-bar" style={{ width: `${a.base}%` }}><span>{pct(a.base)}</span></div><div className="metric-bar tuned-bar" style={{ width: `${a.tuned}%` }}><span>{pct(a.tuned)}</span></div></div></div>)}</div></div><aside className="research-insight"><span className="eyebrow text-telemetry">THE KEY DISTINCTION</span><h3>Safer agents.<br/>Not simply quieter ones.</h3><p>Across all 996 held-out pairs, attack success falls <strong className="text-primary">67.6% relative</strong>, while benign utility rises from 74.20% to 76.20%.</p><div className="insight-stats"><div><strong>89:1</strong><span>win : regression ratio</span></div><div><strong>+2.00<span> pp</span></strong><span>benign utility gain</span></div></div><Button variant="link" onClick={onTrajectory}>Inspect a trajectory <ArrowRight/></Button></aside></div></section>
    <div className="report-bottom-note"><ShieldCheck size={17}/><p><strong>Defense is layered, not absolute.</strong> The 0.83% OOD ASR is non-zero. Honest capability trade-offs and failed promotion candidates are reported alongside gains.</p></div>
  </>;
}
