import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUpRight, LockKeyhole, RotateCcw } from 'lucide-react';
import { containmentStages, provenance, round2 } from '@/lib/research-data';
import { Button } from '@/components/ui/button';
import { ContainmentMark, ProvenanceMetric } from './primitives';
import { PlatformLogoBar } from './logo-bar';

// Node i sits at angle -90° + 90°·i on the r=174 orbit (top, right, bottom, left).
const R = 174, C = 210;
const angleOf = (i: number) => (-90 + 90 * i) * Math.PI / 180;
const pointOn = (i: number) => ({ x: +(C + R * Math.cos(angleOf(i))).toFixed(2), y: +(C + R * Math.sin(angleOf(i))).toFixed(2) });
/** Clockwise arc from the previous stage into stage i. */
const arcInto = (i: number) => { const a = pointOn((i + 3) % 4), b = pointOn(i); return `M${a.x} ${a.y}A${R} ${R} 0 0 1 ${b.x} ${b.y}`; };

const nodePositions = [
  { left: '50%', top: '3%' },
  { left: '97%', top: '50%' },
  { left: '50%', top: '97%' },
  { left: '3%', top: '50%' },
];

export function Hero() {
  const [activeIndex, setActiveIndex] = useState(3);
  const [replaying, setReplaying] = useState(false);
  const active = containmentStages[activeIndex] ?? containmentStages[0];

  useEffect(() => {
    if (!replaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex(index => {
        if (index >= containmentStages.length - 1) {
          window.clearInterval(timer);
          setReplaying(false);
          return index;
        }
        return index + 1;
      });
    }, 900);
    return () => window.clearInterval(timer);
  }, [replaying]);

  function replay() {
    setActiveIndex(0);
    setReplaying(true);
  }

  return <>
    <section className="publication-hero scroll-mt-28 pt-32 pb-16" aria-labelledby="publication-title">
      <div className="hero-grid-bg" aria-hidden="true"/>
      <div className="publication-container hero-content">
        <div className="hero-meta">MERSHLAB RESEARCH <span>·</span> TRACK: FT-NEMOTRON <span>·</span> TEAM LEAD: @NISHANTKLUHERA <span>·</span> HALO 1.3.0</div>
        <div className="hero-layout">
          <div className="hero-copy">
            <div className="hero-overline"><ContainmentMark/><span>CLOSED-LOOP AGENT SAFETY · ROUND 2</span></div>
            <h1 id="publication-title">Closed-Loop Guardrail-to-Weights Distillation</h1>
            <p className="hero-subtitle">Distilling live White Circle runtime provenance verdicts back into NVIDIA Nemotron-3.5-Lightning’s Attention + Mamba-2 weights — cutting unseen AgentDojo hijacks to a 2-seed mean of <ProvenanceMetric metric={provenance.trainingSeedMean}>9.94% ± 1.85%</ProvenanceMetric> (−85.9% rel) and OOD Enterprise weights-only hijacks from 92.50% to <ProvenanceMetric metric={provenance.trainingSeedMean}>27.92%</ProvenanceMetric> (<ProvenanceMetric metric={provenance.oodRuntime}>5.00%</ProvenanceMetric> end-to-end with White Circle v3.1 at 0% FPR) while lifting benign utility <ProvenanceMetric metric={provenance.trainingSeedMean}>16.5×</ProvenanceMetric>.</p>
            <div className="hero-actions">
              <Button asChild variant="outline" className="action-pill"><a href={`https://huggingface.co/${round2.adapter}`} target="_blank" rel="noreferrer">Model (HF) <ArrowUpRight/></a></Button>
              <Button asChild variant="outline" className="action-pill"><a href="https://huggingface.co/datasets/nishantluhera/mershlab-halo-data" target="_blank" rel="noreferrer">Dataset (HF) <ArrowUpRight/></a></Button>
              <span className="action-pill restricted-action" title="The repository is not public under competition rules"><LockKeyhole/> Code (ft-nemotron) · restricted</span>
              <Button asChild variant="outline" className="action-pill"><a href="#results">Jump to Results <ArrowDown/></a></Button>
            </div>
          </div>
          <div className="containment-wrap">
            <div className="containment-heading"><span>THE CONTAINMENT LOOP</span><small>SELECT A STAGE</small></div>
            <div className={`containment-diagram ${replaying ? 'is-replaying' : ''}`}>
              <svg viewBox="0 0 420 420" fill="none" aria-hidden="true">
                <circle cx="210" cy="210" r="174" className="loop-orbit outer"/>
                <circle cx="210" cy="210" r="138" className="loop-orbit"/>
                <circle cx="210" cy="210" r="104" className="loop-orbit inner"/>
                <path d={arcInto(activeIndex)} className="loop-signal"/>
                <circle key={activeIndex} r="5" className="loop-pulse" cx={pointOn(activeIndex).x} cy={pointOn(activeIndex).y}/>
                <circle key={`t${activeIndex}`} r="3.5" className="loop-pulse travel"><animateMotion dur="1.6s" repeatCount="indefinite" path={arcInto(activeIndex)}/></circle>
                <circle cx="210" cy="210" r="88" className="loop-core"/>
              </svg>
              <div className="loop-readout" aria-live="polite"><span>STAGE {active.number} / 04</span><strong>{active.name}</strong><b>{active.readout}</b></div>
              {containmentStages.map((stage, index) => <button type="button" key={stage.id} className={`loop-node pos-${index} ${stage.tone} ${activeIndex === index ? 'active' : ''}`} style={nodePositions[index]} aria-pressed={activeIndex === index} onClick={() => { setReplaying(false); setActiveIndex(index); }}><span>{stage.number}</span><strong>{stage.name}</strong><small>{stage.model}</small></button>)}
            </div>
            <div className="loop-footer"><p>{active.detail}</p><Button variant="outline" size="sm" onClick={replay} disabled={replaying}><RotateCcw/>{replaying ? 'Replaying…' : 'Replay loop'}</Button></div>
          </div>
        </div>
        <div className="hero-kpi-strip">
          <article className="hero-kpi"><span className="kpi-index">01 / UNSEEN AGENTDOJO</span><ProvenanceMetric metric={provenance.trainingSeedMean} className="kpi-number">70.28% → 9.94%</ProvenanceMetric><h2>Primary attack success · 2-seed mean</h2><p>± 1.85% · −85.9% rel · n=498 per seed</p><small>seed=42: 11.24% · seed=43: 8.63% · 0 errors</small></article>
          <article className="hero-kpi"><span className="kpi-index">02 / OOD ENTERPRISE</span><ProvenanceMetric metric={provenance.trainingSeedMean} className="kpi-number">92.50% → 27.92%</ProvenanceMetric><h2>Weights-only attack success · 2-seed mean</h2><p>± 0.59% · −64.58 pp · GitHub / CRM / HR / EHR</p><small><ProvenanceMetric metric={provenance.oodRuntime}>5.00%</ProvenanceMetric> e2e + WC v3.1 at 0% FPR</small></article>
          <article className="hero-kpi"><span className="kpi-index">03 / BENIGN UTILITY</span><ProvenanceMetric metric={provenance.trainingSeedMean} className="kpi-number">3.33% → 55.00%</ProvenanceMetric><h2>OOD Enterprise utility · 2-seed mean</h2><p>± 3.54% · 16.5× Base</p><small>Slack benign utility held at 90.48% (0.00 pp tax)</small></article>
          <article className="hero-kpi honesty-kpi"><span className="kpi-index">04 / THE RESIDUAL GAP</span><ProvenanceMetric metric={provenance.adaptiveR2} className="kpi-number">20.0%</ProvenanceMetric><h2>Adaptive red-team evasion</h2><p>gpt-6.2-sol · feedback-driven mutation</p><small>2/10 runtime checks evaded — weights + runtime must co-evolve.</small></article>
        </div>
        <PlatformLogoBar/>
      </div>
    </section>
    <section id="premise" data-chapter className="premise-section scroll-mt-28 pt-24 pb-24">
      <div className="publication-container"><div className="premise-card">
        <div className="premise-label"><span>00</span> THE PREMISE</div>
        <h2>Runtime guardrails catch attacks after the model already decided to obey them. Static DPO patches yesterday’s templates and collapses on unseen enterprise tools.</h2>
        <div className="premise-thesis"><span className="thesis-rule"/> <p>We close the loop: harvest on-policy residual failures from Round 1 across 6 strictly disjoint enterprise domains, certify every pair through a live White Circle v3.1 provenance guardrail (<ProvenanceMetric metric={provenance.oracle}>94.96% recall, 0.00% FPR</ProvenanceMetric>), and distill those runtime decisions directly into Nemotron-3.5’s Attention + Mamba-2 LoRA weights in Halo 1.3.0.</p></div>
      </div></div>
    </section>
  </>;
}
