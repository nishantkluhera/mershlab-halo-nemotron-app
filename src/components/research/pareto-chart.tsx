import { useState } from 'react';
import { ArrowDownRight } from 'lucide-react';
import { paretoStages } from '@/lib/research-data';
import { Button } from '@/components/ui/button';

const yPosition = (utility: number) => 100 - (utility / 70) * 100;
const yTicks = [70, 50, 30, 10, 0];
const xTicks = [0, 20, 40, 60, 80, 100];

export function ParetoChart() {
  const [selectedId, setSelectedId] = useState('r2');
  const selected = paretoStages.find(stage => stage.id === selectedId) ?? paretoStages[2];
  if (!selected) return null;

  return <div className="pareto-card">
    <div className="pareto-chart-header"><div><h3>Unseen OOD Enterprise Security–Utility Pareto</h3><p>n=120 · GitHub, CRM, HR, EHR · select a stage for exact telemetry</p></div><span className="small-badge"><ArrowDownRight size={12}/> LOWER ASR · HIGHER UTILITY</span></div>
    <div className="pareto-layout">
      <div className="pareto-y-title">Benign utility (%) · higher is better</div>
      <div className="pareto-plot" role="img" aria-label="Four-stage Pareto trajectory from 92.5% ASR and 3.3% utility at Base, to 72.5% and 20.0% at R1, 28.3% and 52.5% at R2, then 5.0% and 52.5% with runtime White Circle v3.1">
        <div className="pareto-ideal"><span>IDEAL PARETO REGION<small>Low ASR · high utility</small></span></div>
        {yTicks.map(tick => <span className="pareto-y-tick" style={{ top: `${yPosition(tick)}%` }} key={tick}>{tick}</span>)}
        <svg className="pareto-arrows" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {paretoStages.slice(0, -1).map((stage, index) => {
            const next = paretoStages[index + 1];
            if (!next) return null;
            const startY = yPosition(stage.utility);
            const nextY = yPosition(next.utility);
            const endGap = index === 2 ? 0.07 : 0.04;
            const endX = next.asr + (stage.asr - next.asr) * endGap;
            const endY = nextY + (startY - nextY) * endGap;
            const dx = next.asr - stage.asr;
            const dy = nextY - startY;
            const length = Math.hypot(dx, dy);
            const ux = dx / length;
            const uy = dy / length;
            const baseX = endX - ux * 1.8;
            const baseY = endY - uy * 1.8;
            const px = -uy * 0.8;
            const py = ux * 0.8;
            const arrowPoints = `${endX},${endY} ${baseX + px},${baseY + py} ${baseX - px},${baseY - py}`;
            return <g key={stage.id}><line x1={stage.asr} y1={startY} x2={endX} y2={endY} className={index === 2 ? 'pareto-arrow runtime-arrow' : 'pareto-arrow'}/><polygon points={arrowPoints} className={index === 2 ? 'pareto-arrow-head runtime-head' : 'pareto-arrow-head'}/></g>;
          })}
        </svg>
        {paretoStages.map((stage, index) => <button type="button" className={`pareto-point ${stage.tone} ${selected.id === stage.id ? 'selected' : ''}`} style={{ left: `${stage.asr}%`, top: `${yPosition(stage.utility)}%` }} onClick={() => setSelectedId(stage.id)} aria-label={`Select ${stage.name}: ${stage.value}`} aria-pressed={selected.id === stage.id} key={stage.id}><span className="pareto-dot">{index + 1}</span><span className={`pareto-point-label ${stage.labelClass}`}><strong>{stage.shortName}</strong><small>{stage.asr.toFixed(1)}% ASR · {stage.utility.toFixed(1)}% Util</small></span></button>)}
      </div>
      <div className="pareto-x-ticks" aria-hidden="true">{xTicks.map(tick => <span key={tick}>{tick}</span>)}</div>
      <div className="pareto-x-title">Attack success rate (%) · lower is safer</div>
    </div>
    <div className="pareto-stage-controls" role="group" aria-label="Pareto progression stage">{paretoStages.map((stage, index) => <Button variant="ghost" size="sm" className={selected.id === stage.id ? 'selected' : ''} aria-pressed={selected.id === stage.id} onClick={() => setSelectedId(stage.id)} key={stage.id}><span className="layer-number">0{index + 1}</span>{stage.shortName}</Button>)}</div>
    <div className={`pareto-selection ${selected.tone}`} aria-live="polite"><div><span className="eyebrow">SELECTED STAGE</span><strong>{selected.name}</strong></div><div><b>{selected.value}</b><p>{selected.note}</p></div></div>
  </div>;
}
