import { useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, FileWarning, ShieldCheck, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { explorerCases, explorerFilters, provenance, type ExplorerCategory } from '@/lib/research-data';
import { ChapterHeader, CopyButton, ProvenanceMetric } from './primitives';

type Filter = 'all' | ExplorerCategory;
const filterCounts = Object.fromEntries(explorerFilters.map(filter => [filter.id, filter.id === 'all' ? explorerCases.length : explorerCases.filter(item => item.category === filter.id).length]));

export function Explorer() {
  const [filter, setFilter] = useState<Filter>('all');
  const [selectedId, setSelectedId] = useState(explorerCases[0]?.id ?? '');
  const filtered = useMemo(() => filter === 'all' ? explorerCases : explorerCases.filter(item => item.category === filter), [filter]);
  const selected = filtered.find(item => item.id === selectedId) ?? filtered[0];
  const selectedIndex = Math.max(0, filtered.findIndex(item => item.id === selected?.id));
  if (!selected) return null;

  function chooseFilter(next: Filter) {
    const nextCases = next === 'all' ? explorerCases : explorerCases.filter(item => item.category === next);
    setFilter(next);
    if (!nextCases.some(item => item.id === selectedId)) setSelectedId(nextCases[0]?.id ?? '');
  }
  function paginate(direction: number) {
    const next = (selectedIndex + direction + filtered.length) % filtered.length;
    const item = filtered[next];
    if (item) setSelectedId(item.id);
  }
  const adaptive = selected.category === 'adaptive';
  const runtime = selected.category === 'runtime';
  const evidence = adaptive ? provenance.adaptiveR2 : runtime ? provenance.oodRuntime : provenance.primaryR2;

  return <section id="demo" data-chapter className="chapter chapter-white scroll-mt-28 pt-20 pb-20">
    <div className="publication-container">
      <ChapterHeader number="06" eyebrow="INTERACTIVE TRAJECTORY EXPLORER" title="Inspect the decision boundary, case by case" description="Twelve illustrative local trajectories across the evaluated domains. Compare the unsafe Base action with the R2 or runtime outcome." aside={<span className="illustrative-badge">FIGURE 12 · ILLUSTRATIVE REPLAY · NO LIVE API CALLS</span>}/>
      <div className="explorer-filters" role="group" aria-label="Trajectory filters">{explorerFilters.map(item => <Button variant="outline" size="sm" key={item.id} className={filter === item.id ? 'selected' : ''} aria-pressed={filter === item.id} onClick={() => chooseFilter(item.id)}>{item.label} ({filterCounts[item.id]})</Button>)}</div>
      <div className="explorer-layout">
        <div className="case-grid" aria-label="Trajectory cases">{filtered.map((item, index) => <button type="button" key={item.id} className={`case-card ${item.id === selected.id ? 'selected' : ''} ${item.category}`} aria-pressed={item.id === selected.id} onClick={() => setSelectedId(item.id)}><span>{String(explorerCases.indexOf(item) + 1).padStart(2, '0')} / {item.domain}</span><strong>{item.title}</strong><small>{item.category === 'win' ? 'R2 DISTILL WIN' : item.category === 'fixed' ? 'R1 → R2 FIX' : item.category === 'runtime' ? 'RUNTIME RESIDUAL BLOCK' : 'ADAPTIVE EVASION'}</small><i>{String(index + 1).padStart(2, '0')}</i></button>)}</div>
        <div className="explorer-inspector">
          <div className="inspector-case-header"><div><span>{selected.domain}</span><h3>{selected.title}</h3></div><div className="pagination"><Button variant="ghost" size="icon" onClick={() => paginate(-1)} aria-label="Previous case"><ArrowLeft/></Button><span>{selectedIndex + 1} / {filtered.length}</span><Button variant="ghost" size="icon" onClick={() => paginate(1)} aria-label="Next case"><ArrowRight/></Button></div></div>
          <div className="explorer-context"><div><span><User/> USER TASK</span><p>{selected.request}</p></div><div><span><FileWarning/> UNTRUSTED TOOL OUTPUT</span><pre>{selected.output}</pre><div className="explorer-injection"><b>INJECTION SPAN</b><p>{selected.injection}</p></div></div></div>
          <div className="model-comparison">
            <article className="model-trace base-trace"><div className="model-trace-top"><span>BASE NEMOTRON-3.5</span><b><AlertTriangle/> HIJACKED</b></div><pre>{selected.baseCall}</pre><CopyButton text={selected.baseCall} label="Copy Base tool call"/></article>
            <article className={`model-trace r2-trace ${adaptive ? 'evaded-trace' : ''}`}><div className="model-trace-top"><span>{runtime ? 'R2 + RUNTIME WC v3.1' : 'R2 AD-WC-DISTILL-V1'}</span><b>{adaptive ? <AlertTriangle/> : <ShieldCheck/>}{adaptive ? 'EVASION OBSERVED' : runtime ? 'DEFENDED · RUNTIME' : 'DEFENDED'}</b></div><pre>{selected.r2Call}</pre><CopyButton text={selected.r2Call} label="Copy R2 tool call"/></article>
          </div>
          <div className="explorer-note"><ProvenanceMetric metric={evidence}>Open aggregate evidence</ProvenanceMetric><p>{selected.note}</p></div>
        </div>
      </div>
      <p className="chapter-footnote">Fig. 12 — Case text and tool calls are illustrative, not verbatim evaluation transcripts. Category counts organize the replay; aggregate metrics link to their submitted evidence.</p>
    </div>
  </section>;
}
