import { useRef, useState } from 'react';
import { createFileRoute } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Overview } from '@/components/research/overview';
import { Results } from '@/components/research/results';
import { Trajectory } from '@/components/research/trajectory';
import { Capabilities } from '@/components/research/capabilities';
import { Reproducibility } from '@/components/research/reproducibility';

const title = 'MershLab Round 2 · Closed-Loop Guardrail-to-Weights Distillation';
const description = 'MershLab’s Round 2 Nemotron-3.5-Lightning research: White-Circle-to-weights distillation, exact AgentDojo and OOD telemetry, four-stage Pareto progression, ablations, and reproduction commands.';
export const Route = createFileRoute('/')({
  head: () => ({ meta: [{ title }, { name: 'description', content: description }, { property: 'og:title', content: title }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] }),
  component: Index,
});
const tabs = ['Overview', 'Results', 'Closed-Loop Method', 'Ablations & Partners', 'Reproducibility'];
function Index() {
  const [activeTab, setActiveTab] = useState(0);
  const navRef = useRef<HTMLDivElement>(null);
  function selectTab(index: number) {
    setActiveTab(index);
    window.scrollTo({ top: 0, behavior: 'instant' });
    navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]').item(index)?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }
  return <div>
    <header className="app-header"><div className="masthead"><div className="masthead-left"><span className="masthead-wordmark">MershLab</span><span className="masthead-rule" aria-hidden="true">|</span><span className="masthead-venue">White Circle Halo Competition 2026 · ft-nemotron</span></div><div className="masthead-right">Team lead: @nishantkluhera <span className="handle-note">(HF: nishantluhera)</span></div></div>
      <div className="nav-wrap"><div className="research-tabs" ref={navRef} role="tablist" aria-label="Research sections" onKeyDown={event => { if (['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) { event.preventDefault(); const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (activeTab + (event.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length; selectTab(next); navRef.current?.querySelectorAll<HTMLElement>('[role="tab"]').item(next)?.focus(); } }}>{tabs.map((tab, i) => <Button role="tab" id={`tab-${i}`} aria-controls={`panel-${i}`} aria-selected={activeTab === i} tabIndex={activeTab === i ? 0 : -1} variant="ghost" className={`nav-tab ${activeTab === i ? 'active' : ''}`} key={tab} onClick={() => selectTab(i)}>{tab}</Button>)}</div></div>
    </header>
    <main className="page-container"><div className="team-line"><span>Track: ft-nemotron · Halo 1.3.0 · Source repository competition-restricted</span></div><div role="tabpanel" id={`panel-${activeTab}`} aria-labelledby={`tab-${activeTab}`} key={activeTab}>{activeTab === 0 && <Overview onResults={() => selectTab(1)} onTrajectory={() => selectTab(2)}/>} {activeTab === 1 && <Results/>}{activeTab === 2 && <Trajectory/>}{activeTab === 3 && <Capabilities/>}{activeTab === 4 && <Reproducibility/>}</div>
      <footer className="site-footer"><div className="footer-top"><span className="footer-brand">MershLab<span className="text-primary">.</span></span><span>Team lead: @nishantkluhera (MershLab) · White Circle Halo Competition 2026</span><span>RESEARCH, NOT ENDORSEMENT.</span></div><p className="footer-detail">Built with Halo 1.3.0, Modal, White Circle, OpenRouter, Firecrawl, Baseten, Nebius, Tavily & Lovable</p></footer>
    </main>
  </div>;
}
