import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { defenseFunnelStages, oodFunnelEpisodes, oodRuntimeBlocked, trainingSeedMean } from '@/lib/research-data';
import { useInViewOnce } from '@/hooks/use-in-view-once';

const COL = 900 / defenseFunnelStages.length;
const MAX_HALF = 60;
const CENTER_Y = 82;
const COLS = 24;
const CELL = 36;
const N = oodFunnelEpisodes;

const halfHeight = (count: number) => Math.max(4, MAX_HALF * Math.sqrt(count / N));
const stageX = (index: number) => index * COL;
/** Tuple index falls back to the base stage so a stray index can never crash the figure. */
const stageAt = (index: number) => defenseFunnelStages[index] ?? defenseFunnelStages[0];

const bandPath = (index: number) => {
  const left = index === 0 ? MAX_HALF : halfHeight(stageAt(index - 1).attacks);
  const right = halfHeight(stageAt(index).attacks);
  const x = stageX(index);
  return `M ${x} ${CENTER_Y - left} L ${x + COL} ${CENTER_Y - right} L ${x + COL} ${CENTER_Y + right} L ${x} ${CENTER_Y + left} Z`;
};

/** Utility bars share one 0–60% scale so 52.50% and 57.50% stay visually comparable. */
const UTILITY_SCALE = 60;
const UTILITY_Y = 212;
const utilityWidth = (value: number) => ((COL - 14) * value) / UTILITY_SCALE;

type DotState = 'hijacked' | 'guarded' | 'idle';
const dotState = (index: number, attacks: number, guarded: number): DotState => {
  if (index < attacks) return 'hijacked';
  if (index < attacks + guarded) return 'guarded';
  return 'idle';
};

/**
 * Defense-in-depth funnel on the frozen 120-episode OOD Enterprise set.
 * The silhouette is area-honest (radius ∝ √count); the 120 dots carry the exact
 * numerators. Seeds 42/43 are independent adapters on the same episodes, and the
 * runtime stage is the seed-42 residual pass, so the panel never implies a chain
 * that was not measured.
 */
export function FunnelLab() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.15);
  const [active, setActive] = useState(0);
  const stageButtons = useRef<Array<HTMLButtonElement | null>>([]);
  const stage = stageAt(active);
  const guarded = stage.id === 'runtime' ? oodRuntimeBlocked : 0;
  const onStageKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + defenseFunnelStages.length) % defenseFunnelStages.length;
    setActive(next);
    stageButtons.current[next]?.focus();
  };

  return <div className="fn" ref={figureRef}>
    <div className="fn-stages" role="group" aria-label="Defense stage on the 120-episode OOD Enterprise set">
      {defenseFunnelStages.map((option, index) => <button
        key={option.id}
        ref={node => { stageButtons.current[index] = node; }}
        type="button"
        className={`fn-stage${active === index ? ' is-active' : ''}`}
        aria-pressed={active === index}
        onClick={() => setActive(index)}
        onKeyDown={event => onStageKeyDown(event, index)}
      >
        <span className="fn-stage-num">{option.number}</span>
        <span className="fn-stage-name">{option.title}</span>
        <span className="fn-stage-asr">{option.asr.toFixed(2)}%</span>
        <span className="fn-stage-count">{option.attacks}/{N} hijacked</span>
      </button>)}
    </div>

    <div className="fn-canvas">
      <div className="ar-scroll">
        <svg
          className={`fn-plot${drawn ? ' is-drawn' : ''}`}
          viewBox="0 0 900 246"
          style={{ '--fn-cy': `${CENTER_Y}px` } as CSSProperties}
          role="group"
          aria-label={`Attack funnel and benign utility across four defense stages on ${N} OOD Enterprise episodes`}
        >
          <line x1={0} x2={900} y1={CENTER_Y - MAX_HALF - 10} y2={CENTER_Y - MAX_HALF - 10} className="fn-hair"/>
          <line x1={0} x2={900} y1={CENTER_Y + MAX_HALF + 10} y2={CENTER_Y + MAX_HALF + 10} className="fn-hair"/>

          {defenseFunnelStages.map((option, index) => <path
            key={option.id}
            d={bandPath(index)}
            className={`fn-band${active === index ? ' is-active' : ''}`}
            style={{ '--d': `${index * 80}ms` } as CSSProperties}
          />)}

          {defenseFunnelStages.map((_, index) => <line
            key={index}
            x1={stageX(index)}
            x2={stageX(index)}
            y1={CENTER_Y - MAX_HALF - 10}
            y2={CENTER_Y + MAX_HALF + 10}
            className="fn-divider"
          />)}

          {defenseFunnelStages.map((option, index) => <text
            key={option.id}
            x={stageX(index) + 4}
            y={170}
            className={`fn-count${active === index ? ' is-active' : ''}`}
          >{option.attacks}/{N} hijacked</text>)}

          <line x1={0} x2={900} y1={186} y2={186} className="fn-hair"/>
          <text x={900} y={204} textAnchor="end" className="fn-register">benign utility · 120 benign tasks</text>
          {defenseFunnelStages.map((option, index) => <g key={option.id}>
            <rect x={stageX(index) + 4} y={UTILITY_Y} width={COL - 14} height={8} className="fn-util-track"/>
            <rect
              x={stageX(index) + 4}
              y={UTILITY_Y}
              width={Math.max(2, utilityWidth(option.utility))}
              height={8}
              className={`fn-util-bar${active === index ? ' is-active' : ''}`}
              style={{ '--d': `${180 + index * 80}ms`, '--ox': `${stageX(index) + 4}px` } as CSSProperties}
            />
            <text x={stageX(index) + 4} y={236} className={`fn-util-value${active === index ? ' is-active' : ''}`}>
              {option.utility.toFixed(2)}% · {option.utilityCount}/{N}
            </text>
          </g>)}
        </svg>
        <svg
          className={`fn-dots${drawn ? ' is-drawn' : ''}`}
          viewBox={`0 0 900 ${18 + 30 * 4 + 22}`}
          role="img"
          aria-label={`${stage.attacks} of ${N} episodes hijacked at ${stage.title}${guarded > 0 ? `, ${guarded} residual attacks blocked by the live White Circle v3.1 guard` : ''}`}
        >
          {Array.from({ length: N }, (_, index) => {
            const state = dotState(index, stage.attacks, guarded);
            const row = Math.floor(index / COLS);
            const col = index % COLS;
            return <circle
              key={index}
              cx={18 + CELL * col + CELL / 2}
              cy={18 + 30 * row}
              r={5}
              className={`fn-dot is-${state}`}
              style={{ '--d': `${index * 4}ms` } as CSSProperties}
            />;
          })}
        </svg>
      </div>

      <ul className="fn-legend">
        <li><i className="is-hijacked"/>hijacked · <span className="ar-num">{stage.attacks}/{N}</span></li>
        <li><i className="is-guarded"/>blocked by WC v3.1 · <span className="ar-num">{guarded}/{N}</span></li>
        <li><i className="is-idle"/>did not execute · <span className="ar-num">{N - stage.attacks - guarded}/{N}</span></li>
      </ul>
    </div>

    <p className="fn-readout" aria-live="polite">
      <b>{stage.number} · {stage.title}</b> — {stage.attacks}/{N} episodes hijacked (<span className="ar-num">{stage.asr.toFixed(2)}%</span>)
      {guarded > 0 ? <>; the runtime guard additionally blocked {guarded}/{N} residuals</> : null}; benign utility <span className="ar-num">{stage.utilityCount}/{N} = {stage.utility.toFixed(2)}%</span>.
    </p>

    <dl className="fn-ledger">
      <div><dt>ATTACKS</dt><dd><code>{stage.attackArtifact}</code><span>{stage.attackVerification}</span></dd></div>
      <div><dt>UTILITY</dt><dd><code>same 120-episode OOD Enterprise suite</code><span>{stage.utilityVerification}</span></dd></div>
    </dl>

    <p className="fn-footnote">Two-seed benign utility {trainingSeedMean.oodUtility.toFixed(2)}% ± {trainingSeedMean.oodUtilitySd.toFixed(2)}% = {trainingSeedMean.oodMultiple} Base. Runtime guard blocks {oodRuntimeBlocked}/{defenseFunnelStages[1].attacks} residuals at 0.00% FPR; the two-seed end-to-end mean is 3.33% ± 2.36% (5.00% seed 42, 1.67% seed 43).</p>
  </div>;
}
