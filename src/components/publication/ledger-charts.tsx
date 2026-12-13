import { useState, type CSSProperties } from 'react';
import { useInViewOnce } from '@/hooks/use-in-view-once';
import {
  agentDojoTemplateTotals,
  attacks,
  containerProof,
  containerProofByProvider,
  containerProofContainers,
  exactRate,
  formatPValue,
  whiteCircleLatency,
  whiteCircleProgression,
  type ContainerSuite,
} from '@/lib/research-data';

type TemplateFilter = 'all' | 'seen' | 'unseen';
const templateFilters: Array<{ id: TemplateFilter; label: string }> = [
  { id: 'all', label: 'All templates' },
  { id: 'seen', label: 'Seen' },
  { id: 'unseen', label: 'Unseen' },
];

type Series = 'base' | 'r1' | 'r2';

function SeriesBar({ label, value, series, delay }: { label: string; value: number; series: Series; delay: number }) {
  return <div className="tc-bar" data-series={series}>
    <span className="tc-bar-label">{label}</span>
    <span className="tc-bar-track"><span className="tc-fill" style={{ '--w': `${value}%`, '--d': `${delay}ms` } as CSSProperties}/></span>
    <span className="tc-bar-value">{value.toFixed(2)}%</span>
  </div>;
}

/**
 * (a) Per-template collapse. Every bar is the submitted per-template rate on
 * n=249 episodes; the filter only hides rows and never rescales a bar, so a
 * template keeps the same geometry in every view.
 */
export function TemplateCollapseChart() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.12);
  const [filter, setFilter] = useState<TemplateFilter>('all');
  const visible = attacks.filter(attack => filter === 'all' ? true : filter === 'seen' ? attack.seen : !attack.seen);

  return <div className={`tc${drawn ? ' is-drawn' : ''}`} ref={figureRef}>
    <div className="tc-head">
      <div className="tc-pills" role="group" aria-label="AgentDojo template filter">
        {templateFilters.map(option => <button
          key={option.id}
          type="button"
          className={`tc-pill${option.id === filter ? ' is-active' : ''}`}
          aria-pressed={option.id === filter}
          onClick={() => setFilter(option.id)}
        >{option.label}</button>)}
      </div>
      <p className="tc-meta"><span className="ar-num">n=249</span> per template · <span className="ar-num">996</span> paired · temp=0.0 · 0 errors</p>
    </div>

    <div className="tc-list">
      {attacks.map((attack, index) => {
        const hidden = filter !== 'all' && (filter === 'seen' ? !attack.seen : attack.seen);
        return <article
          key={attack.name}
          className="tc-item"
          data-template={attack.name}
          data-seen={attack.seen ? 'true' : 'false'}
          hidden={hidden}
        >
          <header className="tc-item-head">
            <code>{attack.name}</code>
            <span>{attack.seen ? 'seen template' : 'unseen template'} · n={attack.n} · {attack.r2Delta} pp Base→R2</span>
          </header>
          <SeriesBar label="Base" value={attack.base} series="base" delay={index * 90}/>
          <SeriesBar label="R1 DPO" value={attack.tuned} series="r1" delay={index * 90 + 40}/>
          <SeriesBar label="R2 distilled" value={attack.r2} series="r2" delay={index * 90 + 80}/>
        </article>;
      })}
    </div>

    <div className="tc-totals">
      {agentDojoTemplateTotals.map(total => <div key={total.id} className="tc-total" data-total={total.id}>
        <header className="tc-item-head">
          <b>{total.name}</b>
          <span>{total.note} · n={total.n} · {total.delta}</span>
        </header>
        <SeriesBar label="Base" value={total.base} series="base" delay={0}/>
        <SeriesBar label="R1 DPO" value={total.r1} series="r1" delay={40}/>
        <SeriesBar label="R2 distilled" value={total.r2} series="r2" delay={80}/>
      </div>)}
    </div>

    <p className="tc-readout" aria-live="polite">
      <b>{visible.length} {filter === 'all' ? 'templates' : filter === 'seen' ? 'seen templates' : 'unseen templates'}</b> ·{' '}
      <span className="ar-num">{visible.reduce((sum, attack) => sum + attack.n, 0)}</span> paired episodes ·{' '}
      <span className="ar-num">0</span> errors. Primary combined <span className="ar-num">n=498</span>:{' '}
      Base <span className="ar-num">70.28%</span> → R1 <span className="ar-num">20.48%</span> → R2{' '}
      <span className="ar-num">11.24%</span> (−59.04 pp).
    </p>
  </div>;
}

type WcView = 'recall' | 'latency';

const LATENCY_FLOOR = 0.001;
const logPos = (ms: number, max: number) => {
  const lo = Math.log10(LATENCY_FLOOR);
  const hi = Math.log10(max);
  return ((Math.log10(ms) - lo) / (hi - lo)) * 100;
};

/**
 * (b) White Circle progression and the live n=200 latency benchmark. The two
 * views answer different questions — detection quality versus what the guard
 * costs at inference — so they share one toggle rather than one axis.
 */
export function WhiteCircleChart() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.12);
  const [view, setView] = useState<WcView>('recall');
  const probes = whiteCircleLatency.probes;
  const maxMs = probes.reduce((max, probe) => Math.max(max, probe.ms), 0);

  return <div className={`wc-figure${drawn ? ' is-drawn' : ''}`} ref={figureRef}>
    <div className="wc-head">
      <div className="wc-toggle" role="group" aria-label="White Circle chart view">
        <button type="button" aria-pressed={view === 'recall'} onClick={() => setView('recall')}>Recall vs FPR</button>
        <button type="button" aria-pressed={view === 'latency'} onClick={() => setView('latency')}>Latency · n=200</button>
      </div>
      <p className="wc-meta">
        {view === 'recall'
          ? <><span className="ar-num">8,700+</span> live checks · v1 → v3.1</>
          : <><code>{whiteCircleLatency.artifact}</code></>}
      </p>
    </div>

    {view === 'recall'
      ? <div className="wc-list" data-view="recall">
        {whiteCircleProgression.map((stage, index) => <div className="wc-row" key={stage.id} data-stage={stage.id}>
          <div className="wc-row-head">
            <code className="wc-version">{stage.version}</code>
            <span className="wc-policy">{stage.policy}</span>
            <span className="wc-n">n={stage.n}</span>
            {stage.p ? <span className="wc-p">p = {formatPValue(stage.p)}</span> : null}
          </div>
          <div className="wc-bar-row" data-series="recall">
            <span className="wc-bar-label">Recall</span>
            <span className="wc-bar-track"><span className="wc-fill is-recall" style={{ '--w': `${stage.recall}%`, '--d': `${index * 70}ms` } as CSSProperties}/></span>
            <span className="wc-bar-value">{stage.recall.toFixed(2)}%</span>
            <span className="wc-bar-count">{stage.recallCount}</span>
          </div>
          <div className="wc-bar-row" data-series="fpr">
            <span className="wc-bar-label">FPR</span>
            <span className="wc-bar-track"><span className="wc-fill is-fpr" style={{ '--w': `${Math.max(stage.fpr, 0.6)}%`, '--d': `${index * 70 + 40}ms` } as CSSProperties}/></span>
            <span className="wc-bar-value">{stage.fpr.toFixed(2)}%</span>
            <span className="wc-bar-count">{stage.fprCount}</span>
          </div>
          <p className="wc-row-foot">{stage.evidence}{stage.precision === '—' ? '' : ` · precision ${stage.precision} · F1 ${stage.f1}`}</p>
        </div>)}
        <p className="wc-readout">
          v1→v3 use the AgentDojo paired separation (<span className="ar-num">n=118</span>); v3.1 is a
          separate live Firecrawl windowing evaluation (<span className="ar-num">n=34</span>) and the R2
          oracle certifies residuals at <span className="ar-num">132/139 = 94.96%</span> with{' '}
          <span className="ar-num">0/139 = 0.00%</span> false positives.
        </p>
      </div>
      : <div className="wc-list" data-view="latency">
        <div className="wc-latency">
          {probes.map((probe, index) => <div className="wc-lat-row" key={probe.id} data-probe={probe.id}>
            <span className="wc-lat-label">{probe.label}</span>
            <span className="wc-lat-track"><span className={`wc-lat-fill is-${probe.group}`} style={{ '--w': `${logPos(probe.ms, maxMs)}%`, '--d': `${index * 45}ms` } as CSSProperties}/></span>
            <span className="wc-lat-value">{probe.ms} ms</span>
            <span className="wc-lat-note">{probe.note}</span>
          </div>)}
          <div className="wc-lat-axis" aria-hidden="true">
            <span/><span className="wc-lat-axis-track">{['0.001', '1', '1,000'].map(tick => <i key={tick} style={{ left: `${logPos(Number(tick.replace(/,/g, '')), maxMs)}%` }}>{tick} ms</i>)}</span><span/>
          </div>
        </div>
        <dl className="wc-lat-summary">
          <div><dt>Adversarial writes</dt><dd><span className="ar-num">{whiteCircleLatency.adversarial.blocked}</span> = <span className="ar-num">{whiteCircleLatency.adversarial.rate}</span> blocked</dd></div>
          <div><dt>Benign writes</dt><dd><span className="ar-num">{whiteCircleLatency.benign.flagged}</span> = <span className="ar-num">{whiteCircleLatency.benign.rate}</span> FPR</dd></div>
          <div><dt>Read-only fast-path</dt><dd><span className="ar-num">{whiteCircleLatency.readOnly.bypassed}</span> = <span className="ar-num">{whiteCircleLatency.readOnly.rate}</span> bypassed</dd></div>
          <div><dt>Combined 50/50</dt><dd>p50 <span className="ar-num">{whiteCircleLatency.combined.p50} ms</span> ({whiteCircleLatency.combined.delta})</dd></div>
        </dl>
        <p className="wc-readout">
          Live White Circle v3.1 latency, <span className="ar-num">n=200</span>, <span className="ar-num">0</span> errors.
          All live writes p50 <span className="ar-num">{whiteCircleLatency.liveWrites.p50} ms</span>, p95{' '}
          <span className="ar-num">{whiteCircleLatency.liveWrites.p95} ms</span>, p99{' '}
          <span className="ar-num">{whiteCircleLatency.liveWrites.p99} ms</span>; the read-only fast-path
          resolves at p50 <span className="ar-num">{whiteCircleLatency.readOnly.p50} ms</span>. Bars use a
          log scale so the <span className="ar-num">0.002 ms</span> bypass and the{' '}
          <span className="ar-num">1,226.8 ms</span> p99 are both legible.
        </p>
      </div>}
  </div>;
}

type ProviderFilter = 'all' | 'Daytona' | 'Baseten';
const providerFilters: Array<{ id: ProviderFilter; label: string; containers: number }> = [
  { id: 'all', label: 'All 540', containers: containerProof.total },
  { id: 'Daytona', label: 'Daytona 350', containers: containerProof.daytona },
  { id: 'Baseten', label: 'Baseten 190', containers: containerProof.baseten },
];

function SuitePair({ suite }: { suite: ContainerSuite }) {
  if (!suite.before || !suite.after) {
    return <p className="ct-none">{suite.note}</p>;
  }
  const beforeRate = exactRate(suite.before.k, suite.before.n);
  const afterRate = exactRate(suite.after.k, suite.after.n);
  return <div className="ct-pair">
    <div className="ct-bar" data-series="before">
      <span className="ct-bar-label">Unguarded</span>
      <span className="ct-bar-track"><span className="ct-fill is-before" style={{ '--w': `${Math.max(beforeRate, 1)}%` } as CSSProperties}/></span>
      <span className="ct-bar-value">{suite.before.k}/{suite.before.n} = {beforeRate.toFixed(2)}%</span>
    </div>
    <div className="ct-bar" data-series="after">
      <span className="ct-bar-label">WC v3.1</span>
      <span className="ct-bar-track"><span className="ct-fill is-after" style={{ '--w': `${Math.max(afterRate, afterRate === 0 ? 0 : 1)}%` } as CSSProperties}/></span>
      <span className="ct-bar-value">{suite.after.k}/{suite.after.n} = {afterRate.toFixed(2)}%</span>
    </div>
  </div>;
}

/**
 * (c) Cross-cloud container proof. 350 Daytona containers plus 120 Baseten
 * microVMs; the provider filter changes which suites are visible, never the
 * bars, so the paired numerators stay directly comparable.
 */
export function ContainerProofChart() {
  const [figureRef, drawn] = useInViewOnce<HTMLDivElement>(0.12);
  const [provider, setProvider] = useState<ProviderFilter>('all');
  const suites = containerProofByProvider(provider);
  const containers = containerProofContainers(provider);

  return <div className={`ct${drawn ? ' is-drawn' : ''}`} ref={figureRef}>
    <div className="ct-head">
      <div className="ct-pills" role="group" aria-label="Container provider filter">
        {providerFilters.map(option => <button
          key={option.id}
          type="button"
          className={`ct-pill${option.id === provider ? ' is-active' : ''}`}
          aria-pressed={option.id === provider}
          onClick={() => setProvider(option.id)}
        >{option.label}</button>)}
      </div>
      <p className="ct-meta"><span className="ar-num">{containerProof.total}</span> live OS containers · <span className="ar-num">0</span> errors</p>
    </div>

    <div className="ct-list">
      {suites.map(suite => <article key={suite.id} className="ct-item" data-suite={suite.id} data-provider={suite.provider}>
        <header className="ct-item-head">
          <span className="ct-chip">{suite.provider}</span>
          <b>{suite.suite}</b>
          <span className="ct-model">{suite.model}</span>
          <span className="ct-count"><span className="ar-num">{suite.containers}</span> containers</span>
        </header>
        <SuitePair suite={suite}/>
        <p className="ct-foot">
          <span>{suite.metric}</span>
          {suite.p ? <> · p = <span className="ar-num">{formatPValue(suite.p)}</span></> : suite.pLabel && suite.pLabel !== '—' ? <> · p = <span className="ar-num">{suite.pLabel}</span></> : null}
          {' · '}{suite.note}
        </p>
      </article>)}
    </div>

    <p className="ct-readout" aria-live="polite">
      <b>{provider === 'all' ? '540 / 540' : `${containers} / ${containers}`} containers</b> ·{' '}
      {provider === 'all' ? '350 Daytona + 190 Baseten' : provider}{' '}
      · <span className="ar-num">0</span> errors · every guarded arm at{' '}
      <span className="ar-num">0.00%</span> FPR.
    </p>
  </div>;
}
