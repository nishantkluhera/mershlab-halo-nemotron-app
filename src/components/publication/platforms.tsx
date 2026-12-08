import { ArrowUpRight, Check, LockKeyhole } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { platformBento, round2 } from '@/lib/research-data';
import { ChapterHeader, ContainmentMark } from './primitives';

export function Platforms() {
  return <section id="platforms" data-chapter className="chapter chapter-white scroll-mt-28 pt-20 pb-20">
    <div className="publication-container">
      <ChapterHeader number="08" eyebrow="PLATFORMS USED" title="An independent verification stack" description="Each platform contributed a distinct part of the training, runtime defense or evaluation pipeline. Usage does not imply endorsement." aside={<span className="platform-count">7 PLATFORMS · ONE AUDIT TRAIL</span>}/>
      <div className="partner-bento">{platformBento.map((platform, index) => <article key={platform.name} className={`partner-card ${platform.tone} ${platform.size}`}><div className="grain" aria-hidden="true"/><div className="partner-content"><div className="partner-top"><span>0{index + 1}</span>{platform.name === 'Lovable' ? <LockKeyhole/> : <Check/>}</div><span className="partner-category">{platform.category}</span><h3>{platform.name}</h3><p>{platform.text}</p><ul>{platform.metrics.map(metric => <li key={metric}>{metric}</li>)}</ul></div></article>)}</div>
    </div>
  </section>;
}

export function PublicationFooter() {
  return <footer className="publication-footer pb-32">
    <div className="publication-container">
      <div className="footer-headline"><ContainmentMark/><h2>Read it, run it, audit every number.</h2><Link to="/details" className="footer-ledger-link">Open the full ledger <ArrowUpRight/></Link></div>
      <div className="footer-links">
        <a href={`https://huggingface.co/${round2.adapter}`} target="_blank" rel="noreferrer"><span>MODEL</span><code>{round2.adapter}</code><ArrowUpRight/></a>
        <a href="https://huggingface.co/datasets/nishantluhera/mershlab-halo-data" target="_blank" rel="noreferrer"><span>DATASET</span><code>nishantluhera/mershlab-halo-data</code><ArrowUpRight/></a>
        <div><span>CODE</span><code>ft-nemotron · competition-restricted</code><LockKeyhole/></div>
        <Link to="/details"><span>FULL LEDGER</span><code>/details</code><ArrowUpRight/></Link>
      </div>
      <div className="third-party"><span>THIRD-PARTY MATERIALS</span><p>NVIDIA Nemotron-3.5-Lightning-30B-A3B-BF16 · ETH Zurich AgentDojo v1.2 (MIT) · InjecAgent · OpenAI HumanEval-164 · Halo 1.3.0</p></div>
      <div className="footer-credit"><span>MershLab · Team lead: @nishantkluhera (HF: nishantluhera) · White Circle Halo Competition 2026</span><span>RESEARCH, NOT ENDORSEMENT.</span></div>
    </div>
  </footer>;
}
