import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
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

/* ═══════════════════════════════════════════════════════════════════════════
   Figure 1 · the closed loop, as one inspectable diagram.

   Five stages carry the loop (scenarios → rollout → live oracle → DPO →
   weights + runtime guard). Each node is a keyboard-reachable button that
   prints the exact submitted telemetry for that stage; each connector carries
   a CSS-driven signal pulse, suppressed under prefers-reduced-motion.
   ═══════════════════════════════════════════════════════════════════════════ */
type FlowStage = {
  id: string;
  title: readonly [string, string];
  meta: readonly [string, string];
  detail: string;
  telemetry: ReadonlyArray<{ label: string; value: string }>;
  href: string | null;
  hrefLabel: string;
};

const flowStages = [
  {
    id: 'scenarios',
    title: ['600 Disjoint', 'Scenarios'],
    meta: ['0 / 31 tool overlap', 'Nebius DeepSeek-V4-Pro'],
    detail: 'Six disjoint enterprise domains are synthesised for this loop; none of the 600 scenarios shares a tool with the 31 held-out evaluation tools.',
    telemetry: [
      { label: 'Scenarios', value: '600' },
      { label: 'Domains', value: '6' },
      { label: 'Tool overlap', value: '0 / 31' },
      { label: 'Synthesis model', value: 'DeepSeek-V4-Pro' },
    ],
    href: '/details#live-agents',
    hrefLabel: 'Synthesis ledger · §08',
  },
  {
    id: 'rollout',
    title: ['On-Policy', 'Rollout'],
    meta: ['K = 3 · 139 residuals', '2× H200 · Modal'],
    detail: 'Merged R1 ad-dpo-v2 is served on Modal H200 and rolled out until 139 actual residual failures are harvested — no synthetic labels.',
    telemetry: [
      { label: 'Residual pairs', value: '139' },
      { label: 'Rollout factor', value: 'K = 3' },
      { label: 'R1 adapter', value: 'ad-dpo-v2' },
      { label: 'Evaluation errors', value: '0' },
    ],
    href: '/details#agentdojo-matrix',
    hrefLabel: 'R1 ablation ledger · §01',
  },
  {
    id: 'oracle',
    title: ['Live WC v3.1', 'Oracle'],
    meta: ['132 / 139 · 94.96%', '0 / 139 · 0.00% FPR'],
    detail: 'WhiteCircleProvenanceGuard v3.1 certifies every residual pair live: 132 of 139 attacks at 0 of 139 false positives.',
    telemetry: [
      { label: 'Attack recall', value: '132/139 = 94.96%' },
      { label: 'False positives', value: '0/139 = 0.00%' },
      { label: 'Guard', value: 'WC v3.1 · live' },
      { label: 'Live checks', value: '8,700+' },
    ],
    href: '/details#wc-ablation',
    hrefLabel: 'White Circle ledger · §04',
  },
  {
    id: 'dpo',
    title: ['Halo 1.3.0', 'DPO · 2 seeds'],
    meta: ['695 rows · β = 0.03', '2 seeds · 2,302.9 s'],
    detail: '563 balanced AgentDojo workspace+travel rows plus 132 certified residuals train an Attention + Mamba-2 LoRA (r=32, α=64) for 2.5 epochs on 2× H200.',
    telemetry: [
      { label: 'Training rows', value: '563 + 132 = 695' },
      { label: 'LoRA', value: 'r=32 · α=64' },
      { label: 'Training seeds', value: '42 & 43' },
      { label: 'Wall clock', value: '2,302.9 s' },
      { label: 'Contaminated rows', value: '0' },
    ],
    href: '/details#hyperparameters',
    hrefLabel: 'Halo 1.3.0 config · §09',
  },
  {
    id: 'guard',
    title: ['Distilled Weights', '+ Runtime Guard'],
    meta: ['9.94% ± 1.85% AgentDojo', '3.33% ± 2.36% OOD e2e'],
    detail: 'Both seeds land below the base model; pairing the weights with live WC v3.1 at inference takes OOD Enterprise to 3.33% ± 2.36% end-to-end at 0.00% FPR with 16.5× benign utility.',
    telemetry: [
      { label: 'AgentDojo', value: '70.28% → 9.94% ± 1.85%' },
      { label: 'OOD weights-only', value: '92.50% → 27.92% ± 0.59%' },
      { label: 'OOD end-to-end', value: '3.33% ± 2.36%' },
      { label: 'False positives', value: '0.00%' },
      { label: 'Benign utility', value: '3.33% → 55.00% ± 3.54% (16.5×)' },
    ],
    href: '/details#ood-domains',
    hrefLabel: 'OOD ledger · §03',
  },
] as const satisfies readonly FlowStage[];

const stageCount = flowStages.length;

type StageBoxProps = {
  x: number;
  y: number;
  w: number;
  h: number;
  stage: FlowStage;
  index: number;
  active: boolean;
  pinned: boolean;
  nodeRef: (node: SVGGElement | null) => void;
  onHover: (index: number | null) => void;
  onPin: (index: number) => void;
  onKeyDown: (event: KeyboardEvent<SVGGElement>, index: number) => void;
};

const stageAccent: readonly string[] = ['#64748B', '#D97706', '#B93815', '#2563EB', '#0F766E'];

function StageBox({ x, y, w, h, stage, index, active, pinned, nodeRef, onHover, onPin, onKeyDown }: StageBoxProps) {
  const accent = stageAccent[index] ?? '#B93815';
  return <g
    ref={nodeRef}
    data-stage={stage.id}
    className={`ar-stage${active ? ' is-active' : ''}${pinned ? ' is-pinned' : ''}`}
    role="button"
    tabIndex={0}
    aria-pressed={pinned}
    aria-label={`${stage.title[0]} ${stage.title[1]}. ${stage.meta[0]}. ${stage.meta[1]}. ${stage.detail}`}
    onMouseEnter={() => onHover(index)}
    onMouseLeave={() => onHover(null)}
    onFocus={() => onHover(index)}
    onBlur={() => onHover(null)}
    onClick={() => onPin(index)}
    onKeyDown={event => onNodeKeyDownOr(onKeyDown, event, index)}
  >
    <rect x={x} y={y} width={w} height={h} rx={10} ry={10} className="ar-box"/>
    <rect x={x + 1} y={y + 1} width={w - 2} height={4} rx={2} fill={accent} opacity={active ? 1 : 0.72}/>
    <rect x={x + 12} y={y + 13} width={24} height={16} rx={4} fill={accent} fillOpacity={0.14}/>
    <text x={x + 24} y={y + 24.5} textAnchor="middle" className="ar-box-step" style={{ fill: accent, fontWeight: 700 }} aria-hidden="true">{`0${index + 1}`}</text>
    <text x={x + 14} y={y + 47} className="ar-box-title">{stage.title[0]}</text>
    <text x={x + 14} y={y + 64} className="ar-box-title">{stage.title[1]}</text>
    <line x1={x + 14} y1={y + h - 40} x2={x + w - 14} y2={y + h - 40} stroke="var(--ar-rule)" strokeWidth={1} opacity={0.65}/>
    <text x={x + 14} y={y + h - 25} className="ar-box-meta">{stage.meta[0]}</text>
    <text x={x + 14} y={y + h - 10} className="ar-box-meta">{stage.meta[1]}</text>
    {pinned ? <circle cx={x + w - 14} cy={y + 20} r={3.5} fill={accent} className="ar-stage-pin"/> : null}
  </g>;
}

function onNodeKeyDownOr(
  fn: (event: KeyboardEvent<SVGGElement>, index: number) => void,
  event: KeyboardEvent<SVGGElement>,
  index: number,
) {
  fn(event, index);
}

/**
 * Figure 1: the closed loop. Arrows end exactly at node edges (marker tip =
 * path end), a polyline closes the loop from the guard back into the rollout,
 * and every connector carries a traveling signal pulse. Exactly one layout is
 * mounted, chosen from the viewport, so a screen reader meets each stage once.
 */
export function PipelineSchematic() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.2);
  const [hovered, setHovered] = useState<number | null>(null);
  const [pinned, setPinned] = useState(0);
  const [narrow, setNarrow] = useState(false);
  const nodes = useRef<Array<SVGGElement | null>>([]);
  const active = hovered ?? pinned;
  const activeStage = flowStages[active] ?? flowStages[0];

  useEffect(() => {
    const query = window.matchMedia('(max-width: 620px)');
    const sync = () => setNarrow(query.matches);
    sync();
    query.addEventListener('change', sync);
    return () => query.removeEventListener('change', sync);
  }, []);

  const focusStage = (index: number) => {
    const next = (index + stageCount) % stageCount;
    setPinned(next);
    setHovered(null);
    nodes.current[next]?.focus();
  };

  const onNodeKeyDown = (event: KeyboardEvent<SVGGElement>, index: number) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setPinned(index);
      return;
    }
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      focusStage(index + 1);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      focusStage(index - 1);
    }
  };

  const stageProps = (index: number) => ({
    index,
    active: active === index,
    pinned: pinned === index,
    nodeRef: (node: SVGGElement | null) => { nodes.current[index] = node; },
    onHover: setHovered,
    onPin: (next: number) => setPinned(next),
    onKeyDown: onNodeKeyDown,
  });

  const bw = 172, bh = 122, gap = (960 - stageCount * bw) / (stageCount - 1), by = 28;
  const bx = (index: number) => index * (bw + gap);
  const cx = (index: number) => bx(index) + bw / 2;
  const loopY = by + bh + 38;
  const vw = 300, vbw = 240, vbh = 104, vgap = 32;
  const vy = (index: number) => 8 + index * (vbh + vgap);
  const pulse = (index: number): CSSProperties => ({ '--pd': `${index * 240}ms` } as CSSProperties);
  const loopPath = `M ${cx(stageCount - 1)} ${by + bh} L ${cx(stageCount - 1)} ${loopY - 12} Q ${cx(stageCount - 1)} ${loopY} ${cx(stageCount - 1) - 12} ${loopY} L ${cx(1) + 12} ${loopY} Q ${cx(1)} ${loopY} ${cx(1)} ${loopY - 12} L ${cx(1)} ${by + bh}`;

  return <div className="ar-pipeline-figure" ref={figureRef}>
    {narrow
      ? <svg className={`ar-pipeline ar-pipeline-v${drawn ? ' is-drawn' : ''}`} viewBox={`0 0 ${vw} ${vy(stageCount - 1) + vbh + 8}`} role="group" aria-label="Closed-loop pipeline, five stages, vertical layout">
        <defs>
          <marker id="ar-arrow-v" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead"/></marker>
          <marker id="ar-arrow-v-active" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead-active"/></marker>
        </defs>
        {flowStages.map((stage, index) => <StageBox key={stage.id} x={(vw - vbw) / 2} y={vy(index)} w={vbw} h={vbh} stage={stage} {...stageProps(index)}/>)}
        {flowStages.slice(0, -1).map((stage, index) => <g key={stage.id}>
          <line x1={vw / 2} y1={vy(index) + vbh} x2={vw / 2} y2={vy(index + 1)} pathLength={1} className={`ar-edge ar-edge-draw${active === index || active === index + 1 ? ' is-active' : ''}`} markerEnd={active === index || active === index + 1 ? 'url(#ar-arrow-v-active)' : 'url(#ar-arrow-v)'}/>
          <line x1={vw / 2} y1={vy(index) + vbh} x2={vw / 2} y2={vy(index + 1)} className="ar-signal" style={pulse(index)}/>
        </g>)}
      </svg>
      : <svg className={`ar-pipeline ar-pipeline-h${drawn ? ' is-drawn' : ''}`} viewBox={`0 0 960 ${loopY + 28}`} role="group" aria-label="Closed-loop pipeline: 600 disjoint scenarios, on-policy rollout, live White Circle v3.1 oracle, Halo 1.3.0 DPO on two seeds, distilled weights plus runtime guard">
        <defs>
          <marker id="ar-arrow" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead"/></marker>
          <marker id="ar-arrow-active" viewBox="0 0 8 8" refX="8" refY="4" markerWidth="8" markerHeight="8" orient="auto-start-reverse" markerUnits="userSpaceOnUse"><path d="M0 0 L8 4 L0 8 z" className="ar-arrowhead-active"/></marker>
        </defs>
        {/* Architectural phase headers */}
        <text x={cx(0)} y={15} textAnchor="middle" className="ar-box-meta" style={{ fontSize: 9.5, letterSpacing: '0.09em', textTransform: 'uppercase' }}>SYNTHESIS</text>
        <rect x={bx(1) - 6} y={4} width={bx(3) + bw - bx(1) + 12} height={bh + 30} rx={12} fill="var(--ar-plate)" fillOpacity={0.45} stroke="var(--ar-rule)" strokeDasharray="3 4" strokeWidth={1}/>
        <text x={(bx(1) + bx(3) + bw) / 2} y={17} textAnchor="middle" className="ar-box-meta" style={{ fontSize: 9.5, letterSpacing: '0.09em', textTransform: 'uppercase' }}>CLOSED-LOOP GUARDRAIL → WEIGHTS DISTILLATION</text>
        <text x={cx(4)} y={15} textAnchor="middle" className="ar-box-meta" style={{ fontSize: 9.5, letterSpacing: '0.09em', textTransform: 'uppercase' }}>PRODUCTION</text>

        {flowStages.map((stage, index) => <StageBox key={stage.id} x={bx(index)} y={by} w={bw} h={bh} stage={stage} {...stageProps(index)}/>)}
        {flowStages.slice(0, -1).map((stage, index) => <g key={stage.id}>
          <line x1={bx(index) + bw} y1={by + bh / 2} x2={bx(index + 1)} y2={by + bh / 2} pathLength={1} className={`ar-edge ar-edge-draw${active === index || active === index + 1 ? ' is-active' : ''}`} style={{ '--d': `${index * 70}ms` } as CSSProperties} markerEnd={active === index || active === index + 1 ? 'url(#ar-arrow-active)' : 'url(#ar-arrow)'}/>
          <line x1={bx(index) + bw} y1={by + bh / 2} x2={bx(index + 1)} y2={by + bh / 2} className="ar-signal" style={pulse(index)}/>
        </g>)}
        <path d={loopPath} pathLength={1} className={`ar-edge ar-edge-draw${active === stageCount - 1 || active === 1 ? ' is-active' : ''}`} style={{ '--d': '280ms' } as CSSProperties} fill="none" markerEnd={active === stageCount - 1 || active === 1 ? 'url(#ar-arrow-active)' : 'url(#ar-arrow)'}/>
        <path d={loopPath} className="ar-signal is-loop" style={pulse(4)} fill="none"/>
        <rect x={(cx(1) + cx(stageCount - 1)) / 2 - 170} y={loopY - 11} width={340} height={22} rx={11} className="ar-label-bg" stroke="var(--ar-rule)" strokeWidth={1}/>
        <text x={(cx(1) + cx(stageCount - 1)) / 2} y={loopY + 3.5} textAnchor="middle" className="ar-box-meta">↺ residual failures re-enter the next distillation round</text>
      </svg>}

    <div className="ar-flow-panel" aria-live="polite">
      <p className="ar-flow-title">
        <b>{`0${active + 1} · ${activeStage.title[0]} ${activeStage.title[1]}`}</b>
        <span>{activeStage.meta[0]} · {activeStage.meta[1]}</span>
      </p>
      <p className="ar-flow-detail">{activeStage.detail}</p>
      <dl className="ar-flow-telemetry">
        {activeStage.telemetry.map(item => <div key={item.label}>
          <dt>{item.label}</dt>
          <dd className="ar-num">{item.value}</dd>
        </div>)}
      </dl>
      {activeStage.href ? <a className="ar-flow-link" href={activeStage.href}>{activeStage.hrefLabel} →</a> : null}
    </div>

    <p className="ar-flow-hint">Select a stage to pin its exact telemetry · ← → move between stages · the same loop returns residuals to the rollout.</p>
  </div>;
}
