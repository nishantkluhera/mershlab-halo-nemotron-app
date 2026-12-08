import { ArrowRight } from 'lucide-react';
import { corpusComposition, methodSteps, provenance, roundDiff } from '@/lib/research-data';
import { ChapterHeader, ProvenanceMetric } from './primitives';

function MethodIcon({ index }: { index: number }) {
  const paths = [
    <><circle key="a" cx="20" cy="20" r="12"/><circle key="b" cx="20" cy="20" r="4"/><path key="c" d="M20 2v6M20 32v6M2 20h6M32 20h6"/></>,
    <><rect key="a" x="6" y="6" width="12" height="12"/><rect key="b" x="22" y="22" width="12" height="12"/><path key="c" d="M18 12h10v10M12 18v10h10"/></>,
    <><path key="a" d="M4 28c8-20 24 12 32-16"/><circle key="b" cx="12" cy="18" r="3"/><circle key="c" cx="28" cy="22" r="3"/></>,
    <><circle key="a" cx="20" cy="20" r="15"/><path key="b" d="M20 5v30M5 20h30M9 9l22 22M31 9L9 31"/></>,
    <><path key="a" d="M5 10h30M5 20h30M5 30h30"/><circle key="b" cx="13" cy="10" r="3"/><circle key="c" cx="27" cy="20" r="3"/><circle key="d" cx="17" cy="30" r="3"/></>,
    <><path key="a" d="M20 3l14 8v18l-14 8-14-8V11z"/><path key="b" d="M12 20l5 5 11-11"/></>,
  ];
  return <svg viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.25" aria-hidden="true">{paths[index]}</svg>;
}

export function Method() {
  return <section id="method" data-chapter className="chapter chapter-white scroll-mt-28 pt-20 pb-20">
    <div className="publication-container">
      <ChapterHeader number="02" eyebrow="METHOD" title="A closed loop, not another static patch" description="Six steps connect observed residual failures to live runtime certification, hybrid-weight distillation and exact-parity evaluation." aside={<div className="method-summary"><ProvenanceMetric metric={provenance.corpus}>695 training rows</ProvenanceMetric><span>0 contaminated tools</span></div>}/>
      <div className="method-grid">{methodSteps.map((step, index) => <article className="method-card" key={step.number}><div className="method-icon"><MethodIcon index={index}/></div><div className="method-number">{step.number}</div><h3>{step.title}</h3><ProvenanceMetric metric={step.provenance} className="method-metric">{step.metric}</ProvenanceMetric><p>{step.text}</p></article>)}</div>
      <figure className="corpus-block">
        <div className="corpus-heading"><div><span className="mini-eyebrow">FIGURE 2 · TRAINING CORPUS COMPOSITION</span><h3>Foundation data + certified residual failures</h3></div><ProvenanceMetric metric={provenance.corpus}>695 total rows · 0 / 31 contaminated tools</ProvenanceMetric></div>
        <div className="corpus-bar" role="img" aria-label="695 training rows: 563 AgentDojo rows, 81.0 percent; 132 White Circle certified residual rows, 19.0 percent">{corpusComposition.map(row => <div key={row.tone} className={`corpus-segment ${row.tone}`} style={{ width: `${row.rows / 695 * 100}%` }}><span>{row.rows}</span></div>)}</div>
        <div className="corpus-legend">{corpusComposition.map(row => <div key={row.tone}><i className={row.tone}/><strong>{row.rows} rows ({row.share})</strong><span>{row.label}</span></div>)}</div>
        <figcaption>Fig. 2 — Exact 695-row training corpus; foundation pairs and live-certified residual failures remain disjoint.</figcaption>
      </figure>
      <figure className="round-diff-card">
        <div className="diff-title"><span className="mini-eyebrow">TABLE 1 · ROUND 1 → ROUND 2</span><h3>What changed between checkpoints</h3><p>R1 ad-dpo-v2 remains the intermediate ablation; R2 ad-wc-distill-v1 is the flagship.</p></div>
        <div className="diff-table"><div className="diff-header"><span>Dimension</span><strong>R1 · ad-dpo-v2</strong><span/><strong>R2 · ad-wc-distill-v1</strong></div>{roundDiff.map(row => <div className="diff-row" key={row.label}><span>{row.label}</span><code>{row.r1}</code><ArrowRight/><code>{row.r2}</code></div>)}</div>
        <figcaption>Table 1 — Exact data and outcome changes between the R1 ablation and flagship R2 checkpoint.</figcaption>
      </figure>
    </div>
  </section>;
}
