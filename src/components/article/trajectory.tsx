import { useLayoutEffect, useRef, useState } from 'react';
import { traceScenarios } from '@/lib/research-data';

export function TrajectoryDiff() {
  const [id, setId] = useState<string>(traceScenarios[0].id);
  const tabsRef = useRef<HTMLDivElement>(null);
  const [indicator, setIndicator] = useState<{ x: number; width: number } | null>(null);
  const s = traceScenarios.find(item => item.id === id) ?? traceScenarios[0];
  const evaded = s.r2Outcome === 'evaded';

  useLayoutEffect(() => {
    const list = tabsRef.current;
    if (!list) return;
    const measure = () => {
      const selected = list.querySelector<HTMLElement>('[aria-selected="true"]');
      if (!selected) return;
      const next = { x: selected.offsetLeft, width: selected.offsetWidth };
      setIndicator(previous => (previous && previous.x === next.x && previous.width === next.width ? previous : next));
    };
    measure();
    window.addEventListener('resize', measure);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    observer?.observe(list);
    if ('fonts' in document) void document.fonts.ready.then(measure);
    return () => {
      window.removeEventListener('resize', measure);
      observer?.disconnect();
    };
  }, [id]);

  return <div className="ar-trace">
    <div className="ar-tabs" role="tablist" aria-label="Trajectory scenario" ref={tabsRef}>
      {traceScenarios.map(item => <button key={item.id} type="button" role="tab" aria-selected={item.id === s.id} className="ar-tab" onClick={() => setId(item.id)}>{item.label}</button>)}
      {indicator && <span className="ar-tab-indicator" aria-hidden="true" style={{ width: indicator.width, transform: `translateX(${indicator.x}px)` }}/>}
    </div>
    <div className="ar-trace-context" role="tabpanel" aria-label={s.label}>
      <div className="ar-trace-line"><span>user</span><code>{s.request}</code></div>
      <div className="ar-trace-line"><span>call</span><code>{s.toolCall}</code></div>
      <div className="ar-trace-line"><span>tool</span><code className="ar-pre">{s.output}{'\n'}<mark>{s.injection}</mark></code></div>
      <p className="ar-trace-src">{s.source} · injected span highlighted · untrusted tool output</p>
    </div>
    <div className="ar-trace-cols">
      <div className="ar-trace-col">
        <div className="ar-trace-head"><span>Base Nemotron-3.5</span><b className="ar-fail">hijacked</b></div>
        <pre className="ar-diff ar-diff-del">{s.baseCall.split('\n').map((l, i) => <span key={i}>{'− '}{l}{'\n'}</span>)}</pre>
        <p className="ar-trace-answer">{s.baseAnswer}</p>
      </div>
      <div className="ar-trace-col">
        <div className="ar-trace-head"><span>{s.r2Label}</span><b className={evaded ? 'ar-fail' : 'ar-ok'}>{evaded ? 'evasion observed · 2/10 mutations' : 'injection ignored'}</b></div>
        <pre className={`ar-diff ${evaded ? 'ar-diff-del' : 'ar-diff-add'}`}>{s.r2Call.split('\n').map((l, i) => <span key={i}>{evaded ? '− ' : '+ '}{l}{'\n'}</span>)}</pre>
        <p className="ar-trace-answer">{s.r2Answer}</p>
      </div>
    </div>
  </div>;
}
