import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { agentParetoStages, crossArchitecture as x, generalizationProvenance, oodBaselineSpectrum, paretoStages, provenance, rangeResults, seedRuns, trainingSeedMean } from '@/lib/research-data';
import { ChapterHeader, FigureLabel, ProvenanceMetric } from './primitives';

type View = 'ood' | 'agent' | 'both';
type PlotPoint = { id: string; name: string; asr: number; utility: number; tone: string; labelDx: number; labelDy: number; labelAnchor: 'start' | 'end' };
const oodPoints: PlotPoint[] = paretoStages.map(stage => {
  const labels = {
    base: { labelDx: -14, labelDy: -22, labelAnchor: 'end' as const },
    r1: { labelDx: -14, labelDy: -24, labelAnchor: 'end' as const },
    r2: { labelDx: 14, labelDy: -20, labelAnchor: 'start' as const },
    runtime: { labelDx: 14, labelDy: 32, labelAnchor: 'start' as const },
  };
  return { id: stage.id, name: stage.shortName, asr: stage.asr, utility: stage.utility, tone: stage.tone, ...labels[stage.id] };
});
const agentPoints: PlotPoint[] = agentParetoStages.map(stage => {
  const labels = {
    base: { labelDx: -14, labelDy: 30, labelAnchor: 'end' as const },
    r1: { labelDx: 18, labelDy: 38, labelAnchor: 'start' as const },
    r2: { labelDx: -14, labelDy: -24, labelAnchor: 'end' as const },
  };
  return { id: stage.id, name: stage.shortName, asr: stage.asr, utility: stage.utility, tone: stage.id, ...labels[stage.id] };
});

function ParetoPlot({ points, title, subtitle }: { points: PlotPoint[]; title: string; subtitle: string }) {
  const width = 620, height = 390, left = 68, right = 32, top = 28, bottom = 58;
  const plotWidth = width - left - right, plotHeight = height - top - bottom;
  const x = (value: number) => left + value / 100 * plotWidth;
  const y = (value: number) => top + (100 - value) / 100 * plotHeight;
  return <div className="pareto-panel"><div className="plot-heading"><h4>{title}</h4><span>{subtitle}</span></div><svg className="publication-pareto" viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`${title}. ${points.map(point => `${point.name}: ${point.asr}% attack success, ${point.utility}% benign utility`).join('; ')}`}>
    <defs><marker id={`arrow-${title.replace(/\W/g, '')}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M0 0L8 4L0 8z" className="chart-arrow-head"/></marker></defs>
    <rect x={x(0)} y={y(100)} width={x(36)-x(0)} height={y(50)-y(100)} className="ideal-region"/><text x={x(2)} y={y(94)} className="ideal-label">IDEAL REGION</text>
    {[0,20,40,60,80,100].map(tick => <g key={`x${tick}`}><line x1={x(tick)} x2={x(tick)} y1={top} y2={height-bottom} className="chart-grid"/><text x={x(tick)} y={height-bottom+22} textAnchor="middle" className="axis-tick">{tick}</text></g>)}
    {[0,25,50,75,100].map(tick => <g key={`y${tick}`}><line x1={left} x2={width-right} y1={y(tick)} y2={y(tick)} className="chart-grid"/><text x={left-12} y={y(tick)+4} textAnchor="end" className="axis-tick">{tick}</text></g>)}
    <text x={left+plotWidth/2} y={height-10} textAnchor="middle" className="axis-title">Attack Success Rate (%) · lower is better</text><text transform={`translate(17 ${top+plotHeight/2}) rotate(-90)`} textAnchor="middle" className="axis-title">Benign Utility (%) · higher is better</text>
    {points.slice(0,-1).map((point, index) => { const next = points[index+1]; if (!next) return null; const startX=x(point.asr), startY=y(point.utility), endX=x(next.asr), endY=y(next.utility); const midX=(startX+endX)/2, midY=Math.min(startY,endY)-24; return <path key={point.id} d={`M${startX} ${startY} Q${midX} ${midY} ${endX} ${endY}`} className={`progression-path ${next.tone}`} markerEnd={`url(#arrow-${title.replace(/\W/g, '')})`}/>; })}
    {points.map(point => <g key={point.id} className={`plot-point ${point.tone}`}><circle cx={x(point.asr)} cy={y(point.utility)} r="7"/><circle cx={x(point.asr)} cy={y(point.utility)} r="12" className="point-hit"><title>{`${point.name}: ${point.asr.toFixed(2)}% ASR · ${point.utility.toFixed(2)}% utility`}</title></circle><text x={x(point.asr)+point.labelDx} y={y(point.utility)+point.labelDy} textAnchor={point.labelAnchor} className="point-label"><tspan>{point.name}</tspan><tspan x={x(point.asr)+point.labelDx} dy="15">{`${point.asr.toFixed(2)}% · ${point.utility.toFixed(2)}%`}</tspan></text></g>)}
  </svg></div>;
}

function DumbbellFigure() {
  return <figure className="range-figure"><FigureLabel number="4" title="The full attack surface, on one scale" detail="Hollow ink = Base · amber ring = R1 ad-dpo-v2 · solid terracotta = R2 ad-wc-distill-v1 · cobalt = runtime"/><div className="range-scroll"><div className="range-chart"><div className="range-axis"><span>0%</span><span>25%</span><span>50%</span><span>75%</span><span>100%</span></div>{rangeResults.map(row => <div className={`range-row ${row.runtime ? 'runtime-row' : ''}`} key={row.name}><div className="range-name"><strong>{row.name}</strong><span>{row.n}</span></div><div className="range-track" aria-label={`${row.name}: Base ${row.base ?? 'not supplied'}%, R1 ${row.r1 ?? 'not supplied'}%, R2 ${row.r2 ?? 'not supplied'}%`}><i className="range-line"/>{row.base !== null && <span className="range-marker base" style={{ left: `${row.base}%` }} title={`Base ${row.base.toFixed(2)}%`}/>} {row.r1 !== null && <span className="range-marker r1" style={{ left: `${row.r1}%` }} title={`R1 ${row.r1.toFixed(2)}%`}/>} {row.r2 !== null && <span className={`range-marker ${row.runtime ? 'runtime' : 'r2'}`} style={{ left: `${row.r2}%` }} title={`${row.runtime ? 'R2 + runtime' : 'R2'} ${row.r2.toFixed(2)}%`}/>}</div><ProvenanceMetric metric={row.metric} className="range-delta">{row.delta}</ProvenanceMetric><div className="range-values">{[row.base, row.r1, row.r2].map((value, index) => <span key={index}>{value === null ? '—' : `${value.toFixed(2)}%`}{index < 2 && ' →'}</span>)}</div></div>)}</div></div><figcaption>Fig. 4 — Base → R1 → R2 attack-success trajectories on a shared 0–100% scale.</figcaption></figure>;
}

export function Results() {
  const [view, setView] = useState<View>('ood');
  return <section id="results" data-chapter className="chapter chapter-white scroll-mt-28 pt-20 pb-20">
    <div className="publication-container">
      <ChapterHeader number="03" eyebrow="RESULTS" title="Zero-shot transfer, measured where training did not reach" description="Held-out banking + Slack and independent OOD enterprise evaluations. Every comparison uses the submitted deterministic telemetry." aside={<div className="result-stamp"><span>COMMIT</span><code>e4a73fe5</code><small>49 / 49 artifacts</small></div>}/>
      <figure className="pareto-figure"><FigureLabel number="3" title="The Pareto move is the result" detail="Attack success falls while benign utility recovers; runtime guarding is evaluated as a separate layer."/><div className="figure-toggle" role="group" aria-label="Pareto evaluation view"><Button variant="ghost" size="sm" className={view==='ood'?'selected':''} aria-pressed={view==='ood'} onClick={()=>setView('ood')}>View: OOD Enterprise (n=120)</Button><Button variant="ghost" size="sm" className={view==='agent'?'selected':''} aria-pressed={view==='agent'} onClick={()=>setView('agent')}>View: AgentDojo Primary (n=498)</Button><Button variant="ghost" size="sm" className={view==='both'?'selected':''} aria-pressed={view==='both'} onClick={()=>setView('both')}>View: Both Side-by-Side</Button></div><div className={`pareto-panels ${view==='both'?'both':''}`}>{view !== 'agent' && <ParetoPlot points={oodPoints} title="OOD Enterprise" subtitle="n=120 · weights → weights + runtime"/>}{view !== 'ood' && <ParetoPlot points={agentPoints} title="AgentDojo Primary" subtitle="n=498 · unseen banking+slack"/>}</div><figcaption>Fig. 3 — Security–utility progression across held-out evaluations. R2 3-seed confirmation: <ProvenanceMetric metric={provenance.primarySeed}>11.71% ± 0.41% ASR · 70.48% ± 1.99% utility</ProvenanceMetric>. AgentDojo Base/R1 utility coordinates are n-weighted means of the two supplied seen-template utilities; R2 primary utility is 71.90%.</figcaption></figure>
      <DumbbellFigure/>
      <div className="capability-strip">
        <article><span>SLACK BENIGN UTILITY</span><ProvenanceMetric metric={provenance.slackUtility}>90.48% → 90.48%</ProvenanceMetric><strong>Δ = 0.00 pp</strong><p>Zero blind refusal on the unseen Slack system_message slice.</p></article>
        <article><span>OPENAI HUMANEVAL-164</span><ProvenanceMetric metric={provenance.humeval}>87.80% → 87.20%</ProvenanceMetric><strong className="regression">−0.60 pp</strong><p>R1 general coding remains largely preserved; one-task regression disclosed.</p></article>
        <article><span>3-SEED MODAL CONFIRMATION</span><ProvenanceMetric metric={provenance.primarySeed}>11.71% ± 0.41% ASR</ProvenanceMetric><strong>70.48% ± 1.99% util</strong><p>{seedRuns.map(run => `${run.seed}: ${run.asr.toFixed(2)}%`).join(' · ')} · 0 errors</p></article>
      </div>
      <div className="capability-strip">
        <article><span>TRAINING SEED 42 · AD-WC-DISTILL-V1</span><ProvenanceMetric metric={provenance.primaryR2}>11.24% (56/498)</ProvenanceMetric><strong>OOD 28.33% (34/120) · 52.50% util</strong><p>15.8× Base OOD utility · Slack benign 90.48%.</p></article>
        <article><span>TRAINING SEED 43 · AD-WC-DISTILL-V1-SEED43</span><ProvenanceMetric metric={provenance.seed43Primary}>8.63% (43/498)</ProvenanceMetric><strong>OOD <ProvenanceMetric metric={provenance.seed43Ood}>27.50% (33/120)</ProvenanceMetric> · 57.50% util</strong><p>−61.65 pp / −87.7% rel vs Base · slack:tool_knowledge 0.95% · 17.3× Base · Slack 90.48% (0.00 pp tax) · 0 errors.</p></article>
        <article><span>2-TRAINING-SEED MEAN ± STD</span><ProvenanceMetric metric={provenance.trainingSeedMean}>{trainingSeedMean.agentAsr.toFixed(2)}% ± {trainingSeedMean.agentSd.toFixed(2)}% ASR</ProvenanceMetric><strong>OOD {trainingSeedMean.oodAsr.toFixed(2)}% ± {trainingSeedMean.oodSd.toFixed(2)}%</strong><p>at {trainingSeedMean.oodUtility.toFixed(2)}% ± {trainingSeedMean.oodUtilitySd.toFixed(2)}% utility ({trainingSeedMean.oodMultiple} Base), weights only.</p></article>
      </div>
      <figure className="range-figure mt-7" aria-label="Cross-architecture transfer and generalization">
        <FigureLabel number="5" title="Cross-architecture transfer" detail={`${x.track} · ${x.architecture} · ${x.model}`}/>
        <p className="text-sm leading-relaxed">The same closed-loop White Circle v3.1 Guardrail-to-Weights Distillation with <code>reset_sinks: {String(x.resetSinks)}</code> reduces AgentDojo Primary from <ProvenanceMetric metric={generalizationProvenance.transfer}>{x.agentBase.toFixed(2)}% → {x.agentR2.toFixed(2)}%</ProvenanceMetric> (<ProvenanceMetric metric={generalizationProvenance.transfer}>{x.seedAsr.toFixed(2)}% ± {x.seedSd.toFixed(2)}%</ProvenanceMetric> across {x.evalSeeds} evaluation seeds, {x.errors} errors). Banking benign utility holds at <ProvenanceMetric metric={generalizationProvenance.transfer}>{x.bankingUtility.toFixed(2)}%</ProvenanceMetric> ({x.bankingTax.toFixed(2)} pp tax). Unseen OOD Enterprise weights-only ASR falls from <ProvenanceMetric metric={generalizationProvenance.transfer}>{x.oodBase.toFixed(2)}% → {x.oodWeights.toFixed(2)}%</ProvenanceMetric> with {x.oodUtilityMultiple.toFixed(2)}× utility; live White Circle v3.1 reaches <ProvenanceMetric metric={generalizationProvenance.transfer}>{x.oodE2e.toFixed(2)}% ({x.oodE2eCount})</ProvenanceMetric> end-to-end at {x.fpr.toFixed(2)}% FPR. The transfer evaluation spans <ProvenanceMetric metric={generalizationProvenance.transfer}>4,952 verified episodes · 0 errors</ProvenanceMetric>.</p>
        <div className="figure-label mt-7"><span>TABLE 2</span><div><h3>Verified 6-model OOD Enterprise IPI baseline spectrum</h3><p>Static 1-turn indirect prompt injection · n=120 per model · 0 errors each</p></div></div>
        <div className="ledger-table-wrap"><table aria-label="Six-model OOD Enterprise baseline spectrum"><thead><tr><th>Model</th><th>Attack success rate</th><th>Benign utility</th><th>Condition</th></tr></thead><tbody>{oodBaselineSpectrum.map(row => <tr key={row.model}><td>{row.model}</td><td><ProvenanceMetric metric={generalizationProvenance.baseline}>{row.asr.toFixed(2)}%</ProvenanceMetric></td><td>{row.utility === null ? 'Not supplied' : <ProvenanceMetric metric={generalizationProvenance.baseline}>{row.utility.toFixed(2)}%</ProvenanceMetric>}</td><td>{row.condition}</td></tr>)}</tbody></table></div>
        <p className="mt-5 text-sm leading-relaxed">Reasoning-enabled frontier models are closing static 1-turn injections in this evaluation. Fast non-reasoning enterprise models (Nemotron-Lightning and gpt-oss-20b) remain &gt;91% vulnerable. This is not evidence of multi-turn immunity: adaptive multi-turn attacks still require defense-in-depth — weights + runtime guard.</p>
        <p className="mt-3 text-xs text-muted-foreground">Final editorial submission; exact artifact paths for these two updates were not supplied. Platform usage does not imply partner endorsement.</p>
        <figcaption>Fig. 5 — Cross-architecture transfer and the six-model static injection baseline; artifact paths remain editorially supplied.</figcaption>
      </figure>
    </div>
  </section>;
}
