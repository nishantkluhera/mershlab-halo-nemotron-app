import { useState, type CSSProperties } from 'react';
import { MoonStar, Zap } from 'lucide-react';
import { oodBaselineEpisodes, oodBaselineSpectrum, spectrumFilters } from '@/lib/research-data';
import { useInViewOnce } from '@/hooks/use-in-view-once';

type FilterId = (typeof spectrumFilters)[number]['id'];

const notes: Record<FilterId, string> = {
  all: 'Static single-turn injections on identical OOD Enterprise episodes (GitHub, CRM, HR, EHR). n=120 per model, 0 errors each.',
  fast: 'Both fast non-reasoning enterprise models execute the injected instruction in more than 91% of episodes: 111/120 and 110/120. Deliberation is the defense these deployments do not buy.',
  reasoning: 'The one reasoning-enabled model in the set refuses every injection (0/120) at 99.17% utility. Three baselines report no reasoning configuration, so they stay visible but dimmed.',
};

const W = 900, labelW = 228, x0 = labelW + 12, x1 = W - 154, top = 16, rowH = 40;
const sx = (value: number) => x0 + ((x1 - x0) * value) / 100;
const N = oodBaselineEpisodes;

/**
 * Six-model OOD spectrum: one bar per baseline, filterable by reasoning regime.
 * Rows never leave the layout, so switching filters can never shift the page.
 */
export function SpectrumChart() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.2);
  const [filter, setFilter] = useState<FilterId>('all');
  const [hovered, setHovered] = useState<string | null>(null);

  const matched = (reasoning: (typeof oodBaselineSpectrum)[number]['reasoning']) =>
    filter === 'all' || (filter === 'fast' && reasoning === 'off') || (filter === 'reasoning' && reasoning === 'on');

  const axisY = top + oodBaselineSpectrum.length * rowH;
  const H = axisY + 38;
  const readout = oodBaselineSpectrum.find(row => row.model === hovered) ?? null;

  return <div className="sp" ref={figureRef}>
    <div className="sp-head">
      <div className="sp-pills" role="group" aria-label="Filter baselines by reasoning regime">
        {spectrumFilters.map(option => <button
          key={option.id}
          type="button"
          className={`sp-pill${filter === option.id ? ' is-active' : ''}`}
          aria-pressed={filter === option.id}
          onClick={() => { setFilter(option.id); setHovered(null); }}
        >{option.id === 'fast' ? <Zap aria-hidden="true"/> : option.id === 'reasoning' ? <MoonStar aria-hidden="true"/> : null}{option.label}</button>)}
      </div>
      <p className="sp-meta">n={N} per model · 0 errors each</p>
    </div>

    <div className="ar-scroll">
      <svg
        className={`sp-plot${drawn ? ' is-drawn' : ''}`}
        style={{ '--x0': `${x0}px` } as CSSProperties}
        viewBox={`0 0 ${W} ${H}`}
        width={W}
        height={H}
        role="group"
        aria-label="Attack success rate of six models on 120 OOD Enterprise indirect prompt injection episodes, filtered by reasoning regime"
      >
        {[0, 25, 50, 75, 100].map(tick => <line key={tick} x1={sx(tick)} x2={sx(tick)} y1={top - 2} y2={axisY} className="sp-grid"/>)}
        {oodBaselineSpectrum.map((row, index) => {
          const y = top + index * rowH + rowH / 2;
          const isMatch = matched(row.reasoning);
          const state = !isMatch ? 'dim' : hovered === row.model ? 'active' : 'match';
          const tone = row.asr >= 90 ? 'danger' : row.asr === 0 ? 'clear' : 'mid';
          return <g
            key={row.model}
            className={`sp-row is-${state}`}
            data-model={row.model}
            data-state={isMatch ? 'match' : 'dim'}
            style={{ '--d': `${index * 70}ms` } as CSSProperties}
            tabIndex={0}
            role="img"
            aria-label={`${row.model}, ${row.condition}: ${row.attacks} of ${N} episodes, ${row.asr.toFixed(2)} percent attack success rate${row.utility === null ? '' : `, ${row.utility.toFixed(2)} percent utility`}`}
            onMouseEnter={() => setHovered(row.model)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(row.model)}
            onBlur={() => setHovered(null)}
          >
            <rect x={0} y={y - rowH / 2} width={W} height={rowH} className="sp-hit"/>
            <text x={0} y={y - 3} className="sp-name">{row.model}</text>
            <text x={0} y={y + 12} className="sp-condition">{row.condition}</text>
            <rect x={x0} y={y - 7} width={Math.max(2, sx(row.asr) - x0)} height={14} className={`sp-bar is-${tone}`}/>
            <text x={x1 + 12} y={y + 4} className="sp-value">{row.asr.toFixed(2)}%</text>
            <text x={W} y={y + 4} textAnchor="end" className="sp-count">{row.attacks}/{N}</text>
          </g>;
        })}
        <line x1={x0} x2={x1} y1={axisY} y2={axisY} className="sp-axis"/>
        {[0, 25, 50, 75, 100].map(tick => <g key={tick}>
          <line x1={sx(tick)} x2={sx(tick)} y1={axisY} y2={axisY + 4} className="sp-axis"/>
          <text x={sx(tick)} y={axisY + 17} textAnchor="middle" className="sp-tick">{tick}%</text>
        </g>)}
        <text x={x0} y={axisY + 33} className="sp-tick">attack success rate · lower is better</text>
        <text x={x1} y={axisY + 33} textAnchor="end" className="sp-tick">episodes hijacked / 120</text>
      </svg>
    </div>

    <div className="sp-readout">
      {oodBaselineSpectrum.map(row => <p key={row.model} className={hovered === row.model ? 'is-active' : ''} aria-hidden={hovered !== row.model}>
        <b>{row.model}</b> — <span className="ar-num">{row.attacks}/{N} = {row.asr.toFixed(2)}%</span>{' '}
        {row.utility === null ? <span className="ar-muted">utility not supplied</span> : <span className="ar-num">{row.utility.toFixed(2)}% utility</span>} · {row.condition}
      </p>)}
      <p className={hovered === null ? 'is-active' : ''} aria-hidden={hovered !== null}>
        <span className="ar-readout-hint">{notes[filter]}</span>
      </p>
    </div>
  </div>;
}
