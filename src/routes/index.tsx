import { useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { ShieldCheck, ChartNoAxesColumnIncreasing, GitCompareArrows, FlaskConical, Code2, LockKeyhole } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Overview } from '@/components/research/overview';
import { Results } from '@/components/research/results';
import { Trajectory } from '@/components/research/trajectory';
import { Capabilities } from '@/components/research/capabilities';
import { Reproducibility } from '@/components/research/reproducibility';

const title = 'MershLab · ft-nemotron | Halo 2026 Agent Defense Research';
const description = 'MershLab’s Nemotron-3.5-Lightning post-training research: exact AgentDojo telemetry, layered White Circle defense, trajectory comparisons, honest ablations, and reproduction commands.';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
const tabs = [
  { label: 'Overview & Defense-in-Depth', icon: ShieldCheck },
  { label: 'AgentDojo 996 & 3-Seed Results', icon: ChartNoAxesColumnIncreasing },
  { label: 'Trajectory Diff & White Circle v3.1', icon: GitCompareArrows },
  { label: 'General Capabilities & Ablations', icon: FlaskConical },
  { label: 'Reproducibility', icon: Code2 },
];
function Index() {
  const [activeTab, setActiveTab] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);
  function selectTab(index: number) {
    setActiveTab(index);
    window.scrollTo({ top: 0, behavior: 'instant' });
    navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]').item(index)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return <div>
    <header className="app-header"><div className="header-top"><div className="brand"><span className="brand-emblem" aria-hidden="true"><svg viewBox="0 0 32 36" fill="none"><path d="M16 2 29 9.5v16L16 34 3 26V10Z" stroke="currentColor" strokeWidth="1.5"/><path d="m8 24 1-12 7 8 7-8 1 12M8 24l8 4 8-4M16 20v8" stroke="currentColor" strokeWidth="1.5"/></svg></span><div><div className="brand-name">Mersh<span>Lab</span></div><div className="brand-subtitle">INDEPENDENT AI SAFETY RESEARCH</div></div><span className="header-divider"/><div className="competition-name">WHITE CIRCLE<strong>Halo Competition 2026</strong></div></div><div className="header-right"><span className="submission-badge"><span className="status-dot"/> ft-nemotron submission</span><span className="header-source" title="Source repository is private under competition rules"><LockKeyhole size={13}/> Competition-restricted source</span></div></div>
      <div className="nav-wrap"><div className="research-tabs" ref={navRef} role="tablist" aria-label="Research sections" onKeyDown={event => { if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (activeTab + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; selectTab(next); navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]').item(next)?.focus(); } }}>{tabs.map((tab, i) => <Button role="tab" id={`tab-${i}`} aria-controls={`panel-${i}`} aria-selected={activeTab === i} tabIndex={activeTab === i ? 0 : -1} variant="ghost" className={`nav-tab ${activeTab === i ? 'active' : ''}`} key={tab.label} onClick={() => selectTab(i)}><span className="nav-number">0{i+1}</span><tab.icon size={13}/>{tab.label}</Button>)}</div></div>
    </header>
    <main className="page-container"><div className="team-line"><span>Team lead: <strong>@nishantkluhera</strong><span className="handle-note">(HF: nishantluhera)</span><span className="separator">·</span>Track: <strong>ft-nemotron</strong><span className="separator">·</span>Halo <strong>1.3.0</strong></span><span className="team-line-right"><span className="status-dot"/> SUBMITTED GPU & API TELEMETRY</span></div><div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} key={activeTab}>{activeTab === 0 && <Overview onResults={() => selectTab(1)} onTrajectory={() => selectTab(2)}/>} {activeTab === 1 && <Results/>}{activeTab === 2 && <Trajectory/>}{activeTab === 3 && <Capabilities/>}{activeTab === 4 && <Reproducibility/>}</div>
      <footer className="site-footer"><div className="footer-top"><span className="footer-brand">MershLab<span className="text-primary">.</span></span><span>Team lead: @nishantkluhera (MershLab) · White Circle Halo Competition 2026</span><span>RESEARCH, NOT ENDORSEMENT.</span></div><p className="footer-detail">Built with Halo 1.3.0, Modal, White Circle, OpenRouter, Firecrawl, Baseten, Nebius, Tavily & Lovable</p></footer>
    </main>
  </div>;
}
