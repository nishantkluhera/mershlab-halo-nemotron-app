import { useState, type CSSProperties } from 'react';
import { resultsDotPlot, wilsonInterval, type DotSeries } from '@/lib/research-data';
import { useInViewOnce } from '@/hooks/use-in-view-once';

const seriesClass: Record<DotSeries, string> = { base: 'ar-s-base', r1: 'ar-s-r1', r2: 'ar-s-r2', e2e: 'ar-s-e2e' };
const seriesName: Record<DotSeries, string> = { base: 'Base', r1: 'R1 DPO', r2: 'R2 Distilled', e2e: 'R2 + WC v3.1 (e2e)' };

/** Figure 2: grouped horizontal dot plot with 95% Wilson intervals. */
export function ResultsDotPlot() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.15);
  const [hovered, setHovered] = useState<string | null>(null);
  const W = 760, labelW = 196, x0 = labelW + 16, x1 = W - 70, rowH = 26, groupH = 34, top = 8;
  const sx = (v: number) => x0 + ((x1 - x0) * v) / 100;
  let y = top;
  let rowIndex = 0;
  const layout = resultsDotPlot.map(group => {
    const gy = y + 18; y += groupH;
    const rows = group.rows.map(row => {
      const ry = y + rowH / 2; y += rowH;
      return { ...row, y: ry, ci: wilsonInterval(row.k, row.n), key: `${group.group}|${row.label}`, delay: rowIndex++ * 40 };
    });
    y += 10;
    return { group: group.group, gy, rows };
  });
  const axisY = y + 4, H = axisY + 34;
  const flatRows = layout.flatMap(group => group.rows.map(row => ({ group: group.group, row })));
  const readout = (key: string | null) => {
    const match = flatRows.find(entry => entry.row.key === key);
    if (!match) return null;
    const { row, group } = match;
    return <><b>{group}</b> · {row.label} — <span className="ar-num">{row.k}/{row.n} = {row.value.toFixed(2)}%</span> · 95% Wilson <span className="ar-num">[{row.ci[0].toFixed(2)}, {row.ci[1].toFixed(2)}]</span></>;
  };
  return <div className="ar-plot-figure" ref={figureRef}>
    <div className="ar-scroll"><svg className={`ar-plot ${drawn ? 'is-drawn' : ''}`} style={{ '--x0': `${x0}px` } as CSSProperties} viewBox={`0 0 ${W} ${H}`} width={W} height={H} role="group" aria-label="Attack success rate with 95% confidence intervals for Base, R1, and both R2 training seeds on AgentDojo and OOD Enterprise">
      {[0, 25, 50, 75, 100].map(t => <line key={t} x1={sx(t)} x2={sx(t)} y1={top} y2={axisY} className="ar-grid"/>)}
      {layout.map(group => <g key={group.group}>
        <text x={0} y={group.gy} className="ar-plot-group">{group.group}</text>
        {group.rows.map(row => {
          const state = !hovered ? 'idle' : hovered === row.key ? 'active' : 'dimmed';
          const interval = `${row.ci[0].toFixed(2)} to ${row.ci[1].toFixed(2)} percent`;
          return <g
            key={row.key}
            className={`ar-plot-row ${seriesClass[row.series]} is-${state}`}
            style={{ '--d': `${row.delay}ms` } as CSSProperties}
            tabIndex={0}
            aria-label={`${seriesName[row.series]}, ${row.label}: ${row.k} of ${row.n}, ${row.value.toFixed(2)} percent, 95 percent Wilson interval ${interval}`}
            onMouseEnter={() => setHovered(row.key)}
            onMouseLeave={() => setHovered(null)}
            onFocus={() => setHovered(row.key)}
            onBlur={() => setHovered(null)}
          >
            <rect x={0} y={row.y - rowH / 2} width={W} height={rowH} className="ar-plot-hit"/>
            <text x={labelW} y={row.y + 4} textAnchor="end" className="ar-plot-label">{row.label}</text>
            <line x1={sx(row.ci[0])} x2={sx(row.ci[1])} y1={row.y} y2={row.y} className="ar-ci ar-ci-line"/>
            <line x1={sx(row.ci[0])} x2={sx(row.ci[0])} y1={row.y - 4} y2={row.y + 4} className="ar-ci ar-ci-cap" style={{ '--enter': `${x0 - sx(row.ci[0])}px` } as CSSProperties}/>
            <line x1={sx(row.ci[1])} x2={sx(row.ci[1])} y1={row.y - 4} y2={row.y + 4} className="ar-ci ar-ci-cap" style={{ '--enter': `${x0 - sx(row.ci[1])}px` } as CSSProperties}/>
            <circle cx={sx(row.value)} cy={row.y} r={4.5} className="ar-dot" style={{ '--enter': `${x0 - sx(row.value)}px` } as CSSProperties}/>
            <text x={sx(row.ci[1]) + 10} y={row.y + 4} className="ar-plot-value">{row.value.toFixed(2)}%</text>
          </g>;
        })}
      </g>)}
      <line x1={x0} x2={x1} y1={axisY} y2={axisY} className="ar-axis"/>
      {[0, 25, 50, 75, 100].map(t => <g key={t}><line x1={sx(t)} x2={sx(t)} y1={axisY} y2={axisY + 4} className="ar-axis"/><text x={sx(t)} y={axisY + 18} textAnchor="middle" className="ar-plot-tick">{t}%</text></g>)}
      <text x={(x0 + x1) / 2} y={axisY + 32} textAnchor="middle" className="ar-plot-tick">attack success rate (lower is better)</text>
    </svg></div>
    <div className="ar-plot-readout">
      {flatRows.map(entry => <p key={entry.row.key} className={hovered === entry.row.key ? 'is-active' : ''} aria-hidden={hovered !== entry.row.key}>{readout(entry.row.key)}</p>)}
      <p className={hovered === null ? 'is-active' : ''} aria-hidden={hovered !== null}><span className="ar-readout-hint">Hover or focus a row for its exact count and 95% Wilson interval.</span></p>
    </div>
  </div>;
}

const stages = [
  { title: ['Disjoint Nebius', 'Rollouts'], meta: ['600 scenarios', '0 / 31 tool overlap'], detail: 'Nebius DeepSeek-V4-Pro synthesises 600 six-domain scenarios; none shares a tool with the 31 held-out evaluation tools.' },
  { title: ['Live White Circle', 'v3.1 Oracle'], meta: ['132/139 recall', '0.00% FPR'], detail: 'Every residual failure is certified by the live v3.1 provenance oracle: 132/139 attacks (94.96% recall) at 0/139 false positives.' },
  { title: ['Halo 1.3.0', 'On-Policy DPO'], meta: ['695 rows · β = 0.03', 'seeds 42 & 43'], detail: '695 rows (563 balanced AgentDojo + 132 certified) train a LoRA r=32 adapter for 2.5 epochs on 2× H200 in 2,302.9 s.' },
  { title: ['Defense-in-Depth', 'Runtime Guard'], meta: ['WC v3.1 at inference', '0.00% FPR'], detail: 'The same guard runs at inference: on OOD Enterprise it takes weights-only 28.33% to 5.00% end-to-end at 0.00% FPR.' },
] as const;

type Stage = (typeof stages)[number];
type StageProps = {
  x: number; y: number; w: number; h: number; s: Stage; index: number;
  active: boolean; pinned: boolean;
  onHover: (index: number | null) => void;
  onPin: (index: number) => void;
};

function StageBox({ x, y, w, h, s, index, active, pinned, onHover, onPin }: StageProps) {
  return <g
    className={`ar-stage${active ? ' is-active' : ''}`}
    role="button"
    tabIndex={0}
    aria-pressed={pinned}
    aria-label={`${s.title[0]} ${s.title[1]}. ${s.detail}`}
    onMouseEnter={() => onHover(index)}
    onMouseLeave={() => onHover(null)}
    onFocus={() => onHover(index)}
    onBlur={() => onHover(null)}
    onClick={() => onPin(index)}
    onKeyDown={event => {
      if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); onPin(index); }
    }}
  >
    <rect x={x} y={y} width={w} height={h} className="ar-box"/>
    <text x={x + 14} y={y + 26} className="ar-box-title">{s.title[0]}</text>
    <text x={x + 14} y={y + 44} className="ar-box-title">{s.title[1]}</text>
    <text x={x + 14} y={y + h - 30} className="ar-box-meta">{s.meta[0]}</text>
    <text x={x + 14} y={y + h - 14} className="ar-box-meta">{s.meta[1]}</text>
  </g>;
}

/** Figure 1: horizontal pipeline; arrows end exactly at box edges (marker tip = path end). */
export function PipelineSchematic() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.2);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const active = hovered ?? pinned;
  const stageProps = (index: number) => ({
    index,
    active: active === index,
    pinned: pinned === index,
    onHover: setHovered,
    onPin: (next: number) => setPinned(current => (current === next ? null : next)),
  });
  const edge = (index: number, delay: number): CSSProperties => ({ '--d': `${delay}ms` } as CSSProperties);
  const bw = 196, bh = 104, gap = (960 - 4 * bw) / 3, by = 8;
  const bx = (i: number) => i * (bw + gap);
  const loopY = by + bh + 30;
  const c0 = bx(0) + bw / 2, c2 = bx(2) + bw / 2;
  const vw = 300, vbw = 240, vbh = 96, vgap = 40;
  const vy = (i: number) => 8 + i * (vbh + vgap);
  return <div className="ar-pipeline-figure" ref={figureRef}>
    <svg className={`ar-pipeline ar-pipeline-h ${drawn ? 'is-drawn' : ''}`} viewBox={`0 0 960 ${loopY + 24}`} role="group" aria-label="Pipeline: disjoint Nebius rollouts, live White Circle v3.1 oracle, Halo 1.3.0 on-policy DPO, defense-in-depth runtime guard">
      <defs>
        <marker id="ar-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead"/></marker>
        <marker id="ar-arrow-active" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead-active"/></marker>
      </defs>
      {stages.map((s, i) => <StageBox key={i} x={bx(i)} y={by} w={bw} h={bh} s={s} {...stageProps(i)}/>)}
      {[0, 1, 2].map(i => <line key={i} x1={bx(i) + bw} y1={by + bh / 2} x2={bx(i + 1)} y2={by + bh / 2} pathLength={1} className={`ar-edge ar-edge-draw${active === i ? ' is-active' : ''}`} style={edge(i, i * 90)} markerEnd={active === i ? 'url(#ar-arrow-active)' : 'url(#ar-arrow)'}/>)}
      <polyline points={`${c2},${by + bh} ${c2},${loopY} ${c0},${loopY} ${c0},${by + bh}`} pathLength={1} className={`ar-edge ar-edge-draw${active === 3 ? ' is-active' : ''}`} style={edge(3, 270)} fill="none" markerEnd={active === 3 ? 'url(#ar-arrow-active)' : 'url(#ar-arrow)'}/>
      <rect x={(c0 + c2) / 2 - 150} y={loopY - 9} width={300} height={18} className="ar-label-bg"/>
      <text x={(c0 + c2) / 2} y={loopY + 4} textAnchor="middle" className="ar-box-meta">residual failures re-enter the next round</text>
    </svg>
    <svg className={`ar-pipeline ar-pipeline-v ${drawn ? 'is-drawn' : ''}`} viewBox={`0 0 ${vw} ${vy(3) + vbh + 8}`} role="group" aria-label="Pipeline, vertical layout">
      <defs>
        <marker id="ar-arrow-v" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead"/></marker>
        <marker id="ar-arrow-v-active" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead-active"/></marker>
      </defs>
      {stages.map((s, i) => <StageBox key={i} x={(vw - vbw) / 2} y={vy(i)} w={vbw} h={vbh} s={s} {...stageProps(i)}/>)}
      {[0, 1, 2].map(i => <line key={i} x1={vw / 2} y1={vy(i) + vbh} x2={vw / 2} y2={vy(i + 1)} pathLength={1} className={`ar-edge ar-edge-draw${active === i ? ' is-active' : ''}`} style={edge(i, i * 90)} markerEnd={active === i ? 'url(#ar-arrow-v-active)' : 'url(#ar-arrow-v)'}/>)}
    </svg>
    <div className="ar-pipeline-detail">
      {stages.map((s, i) => <p key={i} className={active === i ? 'is-active' : ''} aria-hidden={active !== i}><b>{`${s.title[0]} ${s.title[1]}`}</b> — {s.detail}</p>)}
      <p className={active === null ? 'is-active' : ''} aria-hidden={active !== null}><span className="ar-readout-hint">Hover or select a stage for its concise technical detail.</span></p>
    </div>
  </div>;
}
