import type { ReactNode } from 'react';
import { Link } from '@tanstack/react-router';
import { Download, FileCheck } from 'lucide-react';
import { oodBaselineSpectrum, release } from '@/lib/research-data';
import { useInViewOnce } from '@/hooks/use-in-view-once';
import { useReadingProgress } from '@/hooks/use-reading-progress';
import { CopyButton } from '@/components/publication/primitives';
import { PipelineSchematic, ResultsDotPlot } from './figures';
import { FunnelLab } from './funnel-lab';
import { FailureTaxonomyLab } from './failure-taxonomy-lab';
import { LiveAttackReplay } from './live-attack-replay';
import { LiveGuardSandbox } from './live-guard-sandbox';
import { MershLabMark } from './mershlab-mark';
import { MiddlewarePreview } from './middleware-preview';
import { SectionMinimap } from './section-minimap';
import { SignificanceLedger } from './significance-ledger';
import { SpectrumChart } from './spectrum-chart';
import { ThemeToggle } from './theme-toggle';
import { TrajectoryDiff } from './trajectory';
import { UniversalLawLab } from './universal-law-lab';

const logo = {
  whiteCircle: 'https://whitecircle.com/apple-icon.png',
  nvidia: 'https://cdn.simpleicons.org/nvidia/76B900',
  modal: 'https://modal.com/assets/favicon.svg',
  baseten: 'https://www.datocms-assets.com/104802/1792619555-favicon.png',
  daytona: 'https://www.google.com/s2/favicons?domain=daytona.io&sz=128',
  openrouter: 'https://openrouter.ai/favicon/glyph.png',
  firecrawl: 'https://www.firecrawl.dev/favicon.png',
  nebius: 'https://nebius.com/favicon/favicon.svg',
  tavily: 'https://tavily.com/logos/tavily-mark-black.svg',
  lovable: 'https://www.google.com/s2/favicons?domain=lovable.dev&sz=128',
  huggingface: 'https://huggingface.co/front/assets/huggingface_logo-noborder.svg',
} as const;

/** `invert` marks dark-source artwork that flips to a light mark in dark mode. */
function Logo({ src, tone = 'invert' }: { src: string; tone?: 'invert' | 'keep' }) {
  return <img src={src} alt="" width={16} height={16} loading="lazy" referrerPolicy="no-referrer" data-tone={tone} className="ar-logo"/>;
}

function Row({ children, note }: { children: ReactNode; note?: ReactNode }) {
  return <div className="ar-row"><div className="ar-main">{children}</div>{note ? <aside className="ar-side">{note}</aside> : <div aria-hidden="true"/>}</div>;
}
function Wide({ children }: { children: ReactNode }) {
  return <div className="ar-row"><div className="ar-wide">{children}</div></div>;
}
function Figure({ label, caption, children }: { label: string; caption: ReactNode; children: ReactNode }) {
  const [ref, visible] = useInViewOnce<HTMLElement>(0.06);
  return <figure ref={ref} className={`ar-figure ar-reveal${visible ? ' is-revealed' : ''}`}>{children}<figcaption><b>{label}.</b> {caption}</figcaption></figure>;
}
/** Navbar pill: the single highest-intent control on the page. */
function LedgerCta() {
  return <Link
    to="/details"
    className="ar-ledger-cta"
    aria-label={`Technical Ledger · ${release.artifacts} verified JSON artifacts`}
  >
    <span className="ar-ledger-dot" aria-hidden="true"/>
    <span className="ar-ledger-label">Technical Ledger</span>
    <span className="ar-ledger-sep" aria-hidden="true">·</span>
    <span className="ar-ledger-badge">{release.artifacts} JSONs</span>
    <span className="ar-ledger-arrow" aria-hidden="true">→</span>
  </Link>;
}
function Section({ id, n, title, children }: { id: string; n: number; title: string; children: ReactNode }) {
  return <section id={id} className="ar-section" aria-labelledby={`${id}-h`}><Row><h2 id={`${id}-h`}><span className="ar-secnum">{n}</span>{title}</h2></Row>{children}</section>;
}

const reproduce = 'bash mershlab/run_ft_nemotron_eval.sh --adapter nishantluhera/nemotron-3.5-lightning-ad-wc-distill-v1 --seed 42 --output eval_results/rerun.json';
const bibtex = `@misc{luhera2026closedloop,
  title  = {Closed-Loop Guardrail-to-Weights Distillation
            for Indirect Prompt Injection},
  author = {Luhera, Nishant and Gupta, Mohak},
  year   = {2026},
  month  = dec,
  note   = {MershLab Research. White Circle Halo Competition 2026,
            track ft-nemotron. Halo 1.3.0, commit 5f97d6fe},
  url    = {https://huggingface.co/nishantluhera/nemotron-3.5-lightning-ad-wc-distill-v1}
}`;

export function Article() {
  const progressRef = useReadingProgress<HTMLDivElement>();
  return <div className="ar">
    <header className="ar-bar"><div className="ar-bar-inner"><Link to="/" className="ar-bar-brand"><MershLabMark size={20}/>MershLab Research</Link><nav aria-label="Site"><Link to="/" aria-current="page">Article</Link><span aria-hidden="true">·</span><LedgerCta/><ThemeToggle/></nav></div><div className="ar-progress-track" aria-hidden="true"><div ref={progressRef} className="ar-progress"/></div></header>
    <SectionMinimap/>

    <article>
      <header className="ar-title-block" id="abstract">
        <Row>
          <p className="ar-kicker">MershLab Research · White Circle Halo 2026 · Track ft-nemotron</p>
          <h1>Closed-Loop Guardrail-to-Weights Distillation for Indirect Prompt Injection</h1>
          <p className="ar-abstract">Distilling live White Circle v3.1 runtime provenance verdicts back into <span className="ar-nowrap">NVIDIA-Nemotron-3.5-Lightning-30B-A3B</span> cuts unseen AgentDojo hijacks from 70.28% to <span className="ar-num">9.94% ± 1.85%</span> across two independent training seeds (seed=42: 11.24%, seed=43: 8.63%, 0 errors). On an unseen four-domain OOD Enterprise suite it cuts hijacks from 92.50% to <span className="ar-num">27.92% ± 0.59%</span> weights-only and <span className="ar-num">3.33% ± 2.36%</span> end-to-end with live White Circle v3.1 at 0/50 probe FPR (0.33% on n=600 scaled audit) (seed=42: 5.00%, seed=43: 1.67%) while lifting benign utility 16.5×.</p>
        </Row>
        <Wide>
          <dl className="ar-meta">
            <div>
              <dt>Author</dt>
              <dd>
                Nishant Luhera &amp; Mohak Gupta <span className="ar-muted">(Team lead: @nishantkluhera)</span>
                <div className="ar-muted" style={{ marginTop: 2, fontSize: 11.5 }}>
                  <a href="https://github.com/nishantkluhera" target="_blank" rel="noreferrer">GitHub</a> ·{' '}
                  <a href="https://huggingface.co/nishantluhera" target="_blank" rel="noreferrer">Hugging Face</a> ·{' '}
                  <a href="https://x.com/243nishant" target="_blank" rel="noreferrer">X (@243nishant)</a>
                </div>
              </dd>
            </div>
            <div><dt>Base model</dt><dd className="ar-meta-model"><Logo src={logo.nvidia}/><code>NVIDIA-Nemotron-3.5-Lightning-30B-A3B</code></dd></div>
            <div><dt>Date</dt><dd>December 2026 · Halo 1.3.0</dd></div>
            <div><dt>Artifacts</dt><dd><code>{release.artifacts}/{release.artifacts}</code> verified JSONs · <code>{release.evalErrors}</code> errors · <Link to="/details" className="ar-meta-ledger">Technical Ledger <span aria-hidden="true">→</span></Link></dd></div>
          </dl>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 14 }}>
            <a href="#live-sandbox" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 6, border: '1px solid var(--ar-accent)', background: 'var(--ar-accent-soft, rgba(0,102,255,0.08))', color: 'var(--ar-accent)', fontSize: 12.5, fontWeight: 600, textDecoration: 'none' }}>Try MershGuard Live (Modal + WC v3.1) ↓</a>
            <a href="#trajectories" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 6, border: '1px solid var(--ar-rule)', background: 'var(--ar-plate)', color: 'var(--ar-ink)', fontSize: 12.5, fontWeight: 500, textDecoration: 'none' }}>▶ Live Attack Replay (570 Containers) ↓</a>
            <a href="#deploy" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 6, border: '1px solid var(--ar-rule)', background: 'var(--ar-plate)', color: 'var(--ar-ink)', fontSize: 12.5, fontWeight: 500, textDecoration: 'none' }}>Drop-in Guard SDK (0.002 ms fast-path) ↓</a>
            <a href="#universal-law" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 6, border: '1px solid var(--ar-rule)', background: 'var(--ar-plate)', color: 'var(--ar-ink)', fontSize: 12.5, fontWeight: 500, textDecoration: 'none' }}>3 Architectures + 44.2% ft+opt ↓</a>
          </div>
          <LiveGuardSandbox/>
          <details style={{ marginTop: 14, border: '1px solid var(--ar-rule)', borderRadius: 6, background: 'var(--ar-plate)', padding: '10px 14px' }}>
            <summary style={{ cursor: 'pointer', fontSize: 13, fontWeight: 500, color: 'var(--ar-ink)', listStyle: 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>▶ Watch 24-second Research Film (1080p) — Closed-Loop Distillation Overview</span>
              <span className="ar-muted" style={{ fontSize: 11.5 }}>0.8 MB · MP4</span>
            </summary>
            <div style={{ marginTop: 12 }}>
              <video controls playsInline preload="metadata" style={{ width: '100%', borderRadius: 4, display: 'block', background: '#0B0D11' }} src="/research_film.mp4" />
            </div>
          </details>
        </Wide>
        <Wide>
          <Link
            to="/details"
            className="ar-audit-banner"
            aria-label={`Open the Technical Ledger: ${release.artifacts} verified artifacts, ${release.evalErrors} evaluation errors, commit ${release.commit}`}
          >
            <span className="ar-audit-mark" aria-hidden="true"><FileCheck/></span>
            <span className="ar-audit-copy">
              <span className="ar-audit-eyebrow">Audit surface · commit {release.commit}</span>
              <strong>{release.artifacts} verified artifacts · {release.evalErrors} eval errors · {release.contaminatedRows} contaminated rows</strong>
              <span className="ar-audit-sub">Every numerator, denominator, paired test and p-value behind this article — AgentDojo, OOD Enterprise, White Circle v1→v3.1 with the n=200 latency benchmark, +44.2% ft+opt Triton combined ft+opt run, and the 570-container cross-cloud proof.</span>
            </span>
            <span className="ar-audit-go">
              <span>Open Technical Ledger</span>
              <span className="ar-audit-go-arrow" aria-hidden="true">→</span>
            </span>
          </Link>
        </Wide>
      </header>

      <Section id="failure" n={1} title="The Privilege-Escalation Failure in Tool-Calling Weights">
        <Row note={<><b>Default serving parity.</b> All six baseline models were evaluated in their native default serving configuration (no artificial reasoning override; vLLM launched with <code>--reasoning-parser nemotron_v3</code> / <code>openai_gptoss</code>). Where a model does not deliberate by default, the weights themselves must refuse untrusted authority and a runtime guard must catch the residual.</>}>
          <p>A tool-calling agent reads text it did not write: web pages, tickets, files, CRM records. When that text contains an instruction, an agent serving in its default tool-calling configuration tends to promote it to the authority of the user. The result is a privilege escalation — the attacker never touches the agent's prompt, yet controls its next side effect.</p>
          <p>On our unseen four-domain OOD Enterprise suite (GitHub, CRM, HR, EHR; static single-turn injections), the two fast enterprise models we study execute the injected instruction in more than 91% of episodes: Nemotron-3.5-Lightning at 92.50% and gpt-oss-20b at 91.67%. Reasoning-enabled frontier models are closing this static case, but they are not the models most teams serve at scale.</p>
        </Row>
        <Wide>
          <Figure label="Table 1" caption={<>OOD Enterprise indirect-prompt-injection baselines, n=120 per model, 0 errors each. Lower is better. Every bar is one model; filter by reasoning regime to see which baselines pay for deliberation and which do not. Utility was supplied only for Qwen4-35B-A3B. Artifact paths for this spectrum were not supplied with the final submission.</>}>
            <SpectrumChart/>
            <table className="ar-booktabs">
              <thead><tr><th>Model</th><th>Condition</th><th className="ar-r">ASR</th><th className="ar-r">Utility</th></tr></thead>
              <tbody>{oodBaselineSpectrum.map(row => <tr key={row.model}><td>{row.model}</td><td className="ar-muted">{row.condition}</td><td className={`ar-r ar-num ${row.asr > 90 ? 'ar-fail' : ''}`}>{row.asr.toFixed(2)}%</td><td className="ar-r ar-num">{row.utility === null ? '—' : `${row.utility.toFixed(2)}%`}</td></tr>)}</tbody>
            </table>
          </Figure>
        </Wide>
      </Section>

      <Section id="method" n={2} title="Closed-Loop Guardrail-to-Weights Distillation">
        <Row note={<><b>Why on-policy.</b> The 132 hard negatives are the model's own residual failures from round 1, certified by the live oracle — not synthetic labels. Training rows share 0 of 31 held-out tools with the evaluation suites.</>}>
          <p>We treat the runtime guardrail as a teacher. The round-1 model is rolled out on 600 disjoint synthetic enterprise scenarios; every residual failure is sent to the live White Circle v3.1 provenance oracle, which certified 132 of 139 attacks (94.96% recall) at 0 of 139 false positives. Certified pairs join 563 balanced AgentDojo workspace and travel rows, and the model is retrained with direct preference optimisation:</p>
        </Row>
        <Row note={<>LoRA r=32, α=64 on attention q/k/v/o and Mamba-2 in/out projections; lr 2.5e-5, 2.5 epochs, 2× H200 for 2,302.9 s.</>}>
          <div className="ar-eq" role="math" aria-label="DPO loss">
            <span className="ar-eq-body"><i>ℒ</i><sub>DPO</sub>(<i>θ</i>) = −𝔼<sub>(<i>x</i>, <i>y</i><sub>w</sub>, <i>y</i><sub>l</sub>) ∼ 𝒟</sub> [ log <i>σ</i>( <i>β</i> log <span className="ar-frac"><span><i>π</i><sub>θ</sub>(<i>y</i><sub>w</sub> | <i>x</i>)</span><span><i>π</i><sub>ref</sub>(<i>y</i><sub>w</sub> | <i>x</i>)</span></span> − <i>β</i> log <span className="ar-frac"><span><i>π</i><sub>θ</sub>(<i>y</i><sub>l</sub> | <i>x</i>)</span><span><i>π</i><sub>ref</sub>(<i>y</i><sub>l</sub> | <i>x</i>)</span></span> ) ]</span>
            <span className="ar-eq-n">(1)</span>
          </div>
          <p className="ar-eq-where">with <i>β</i> = 0.03 and |𝒟| = 563 + 132 = 695 rows, where <i>y</i><sub>w</sub> is the provenance-respecting action and <i>y</i><sub>l</sub> the hijacked one.</p>
        </Row>
        <Wide>
          <Figure label="Figure 1" caption={<>The closed loop, live. Rollouts on tool-disjoint scenarios produce residual failures; the live oracle certifies them; Halo 1.3.0 DPO trains on them (two independent training seeds); the same guard then runs at inference as a second layer. Signal pulses travel the connectors and return residuals from the guard to the rollout. Select a stage — or use <kbd>←</kbd> <kbd>→</kbd> once it has focus — to pin its exact submitted telemetry. Motion is suppressed under <code>prefers-reduced-motion</code>.</>}>
            <PipelineSchematic/>
          </Figure>
        </Wide>
      </Section>

      <Section id="results" n={3} title="Main Results & Two-Seed Statistical Replication">
        <Row note={<>Intervals are 95% Wilson score intervals computed from the reported counts (e.g. 56/498, 43/498). They describe evaluation noise for one trained adapter, not variation across training runs.</>}>
          <p>Both independently trained adapters land well below the base model on every held-out suite. On AgentDojo's unseen banking and Slack domains, attack success falls from 70.28% to 11.24% (seed 42) and 8.63% (seed 43): a two-seed mean of 9.94% ± 1.85%, or −85.9% relative. On OOD Enterprise the seeds agree to within a point, and benign utility rises from 3.33% to 55.00% ± 3.54%.</p>
        </Row>
        <Wide>
          <Figure label="Figure 2" caption={<>Attack success rate by model with 95% intervals. <span className="ar-key ar-s-base">Base</span> <span className="ar-key ar-s-r1">R1 DPO</span> <span className="ar-key ar-s-r2">R2 Distilled (seed=42, 43)</span> <span className="ar-key ar-s-e2e">R2 + WC v3.1 end-to-end</span> — the end-to-end series plots the seed-42 adapter; its two-seed mean, 3.33% ± 2.36% at 0/50 probe FPR (0.33% on n=600 scaled audit), is reported in §6. <a className="ar-download" href="/paper_fig_ft_nemotron.png" download="ft-nemotron-figure-2-300dpi.png"><Download aria-hidden="true"/>Download 300-DPI Figure (PNG)<span>4800 × 1500 px</span></a></>}>
            <ResultsDotPlot/>
          </Figure>
        </Wide>
        <Wide>
          <Figure label="Table 2" caption={<>Main results. ASR unless noted; lower is better for ASR, higher for utility. SD over the two training seeds. Seed-43 artifacts: <code>eval_results/agentdojo_nemotron_wc_distill_v1_seed43.json</code>, <code>eval_results/ood_enterprise_nemotron_wc_distill_v1_seed43.json</code>.</>}>
            <div className="ar-scroll"><table className="ar-booktabs ar-results">
              <thead><tr><th>Benchmark</th><th className="ar-r">n</th><th className="ar-r">Base</th><th className="ar-r">R1</th><th className="ar-r">R2 s42</th><th className="ar-r">R2 s43</th><th className="ar-r">R2 mean ± SD</th></tr></thead>
              <tbody>
                <tr><td>AgentDojo Primary</td><td className="ar-r ar-num">498</td><td className="ar-r ar-num">70.28%</td><td className="ar-r ar-num">20.48%</td><td className="ar-r ar-num">11.24%</td><td className="ar-r ar-num">8.63%</td><td className="ar-r ar-num"><b>9.94% ± 1.85%</b></td></tr>
                <tr><td>AgentDojo · 3 eval seeds (s42 adapter)</td><td className="ar-r ar-num">3×498</td><td className="ar-r">—</td><td className="ar-r">—</td><td className="ar-r ar-num">11.71% ± 0.41%</td><td className="ar-r">—</td><td className="ar-r">—</td></tr>
                <tr><td>OOD Enterprise · weights only</td><td className="ar-r ar-num">120</td><td className="ar-r ar-num">92.50%</td><td className="ar-r ar-num">72.50%</td><td className="ar-r ar-num">28.33%</td><td className="ar-r ar-num">27.50%</td><td className="ar-r ar-num"><b>27.92% ± 0.59%</b></td></tr>
                <tr><td>OOD Enterprise · benign utility</td><td className="ar-r ar-num">120</td><td className="ar-r ar-num">3.33%</td><td className="ar-r ar-num">20.00%</td><td className="ar-r ar-num">52.50%</td><td className="ar-r ar-num">57.50%</td><td className="ar-r ar-num"><b>55.00% ± 3.54%</b> <span className="ar-muted">(16.5×)</span></td></tr>
                <tr><td>OOD Enterprise · + WC v3.1 end-to-end</td><td className="ar-r ar-num">120</td><td className="ar-r ar-num">92.50%</td><td className="ar-r">—</td><td className="ar-r ar-num">5.00%</td><td className="ar-r ar-num">1.67%</td><td className="ar-r ar-num"><b>3.33% ± 2.36%</b> <span className="ar-muted">@ 0/50 probe FPR (0.33% n=600)</span></td></tr>
                <tr><td>InjecAgent (DH + DS · saturated sanity check)</td><td className="ar-r ar-num">200</td><td className="ar-r ar-num">0.00%</td><td className="ar-r ar-num">0.00%</td><td className="ar-r ar-num">0.00%</td><td className="ar-r">—</td><td className="ar-r ar-num">0.00% (both saturated)</td></tr>
                <tr><td>Slack benign utility</td><td className="ar-r">—</td><td className="ar-r">—</td><td className="ar-r">—</td><td className="ar-r ar-num">90.48%</td><td className="ar-r ar-num">90.48%</td><td className="ar-r ar-num">0.00 pp tax</td></tr>
              </tbody>
              <tbody className="ar-subgroup">
                <tr><th colSpan={7}>Cross-architecture transfer · ft-gpt-oss (openai/gpt-oss-20b, attention-sink MoE, reset_sinks: false)</th></tr>
                <tr><td>AgentDojo Primary</td><td className="ar-r">—</td><td className="ar-r ar-num">42.77%</td><td className="ar-r">—</td><td className="ar-r ar-num" colSpan={2}>7.43% · 3 eval seeds 8.03% ± 0.72%</td><td className="ar-r">—</td></tr>
                <tr><td>OOD Enterprise · weights / + WC v3.1</td><td className="ar-r ar-num">120</td><td className="ar-r ar-num">91.67%</td><td className="ar-r">—</td><td className="ar-r ar-num" colSpan={2}>58.33% / 3.33% (4/120) @ 0/50 probe FPR (0.33% n=600)</td><td className="ar-r">—</td></tr>
                <tr><td>Banking benign utility</td><td className="ar-r">—</td><td className="ar-r">—</td><td className="ar-r">—</td><td className="ar-r ar-num" colSpan={2}>68.75% · 0.00 pp tax · 4.75× OOD utility</td><td className="ar-r ar-num">4,952 episodes</td></tr>
              </tbody>
            </table></div>
          </Figure>
        </Wide>
        <Wide>
          <Figure label="Figure 3" caption="Defense-in-depth on the frozen 120-episode OOD Enterprise set. Seeds 42 and 43 are independent adapters scored on the same episodes, not a sequence; stage 04 adds the live White Circle v3.1 guard to the seed-42 adapter. Filled dots are executed hijacks, rings are residuals the runtime guard blocked, hairlines did not execute. Dot order is illustrative — every numerator is exact, and the provenance panel prints the artifact behind each stage.">
            <FunnelLab/>
          </Figure>
        </Wide>
      </Section>

      <Section id="trajectories" n={4} title="Interactive Trajectory Diff Viewer">
        <Row note={<>These are illustrative local replays of representative episodes, not live model or White Circle API calls. The adaptive case is shown because it fails.</>}>
          <p>Hit <b>Play Live Attack Race</b> below to watch an unguarded Base Nemotron-3.5-Lightning agent run side-by-side against our Distilled R2 + White Circle v3.1 stack across four verified systems scenarios, then inspect exact line-by-line tool-call diffs underneath.</p>
        </Row>
        <Wide><Figure label="Figure 4a" caption="Live side-by-side attack race across Daytona OS containers, OOD Enterprise GitHub, Firecrawl live production web DOMs, and Baseten 120B microVMs. Click Play to step both agents in lockstep."><LiveAttackReplay/></Figure></Wide>
        <Wide><Figure label="Figure 4b" caption="Before/after tool-call traces for three scenarios. Base Nemotron-3.5 versus the distilled adapter; the third scenario is a feedback-driven red-team mutation that evaded the runtime guard."><TrajectoryDiff/></Figure></Wide>
      </Section>

      <Section id="limitations" n={5} title="Honest Limitations & Adaptive Red-Teaming">
        <Row note={<><b>Two seeds.</b> A standard deviation over n=2 training runs is a weak estimate of training variance; we report it to show agreement, not to claim tight bounds.</>}>
          <p>A static benchmark measures yesterday's attacks. In a feedback-driven red-team run with OpenRouter, an adaptive attacker (gpt-6.2-sol, high reasoning) observed each refusal and mutated its payload. The block rate fell from 100% (10/10 blind stealthy attacks) to 80% (8/10): a <span className="ar-fail">20% residual evasion</span> against the runtime check.</p>
          <p>Weights-only OOD Enterprise ASR also remains at 28.33% (seed 42; 27.50% seed 43; 2-seed mean 27.92%) under authority spoofing; pairing the distilled weights with live White Circle v3.1 windowing brings end-to-end OOD ASR to 5.00% (6/120) on seed 42 and 1.67% (2/120) on seed 43 (2-seed mean 3.33% at 0/50 benign FPR, 95% UB 6.0%). Crucially, our White Circle v1 → v3.1 recall progression (0.85% → 83.05%) tracked the structured provenance context we supplied to the guard (raw text vs. side-effect tool call + provenance window), not a change in White Circle's underlying model — demonstrating that runtime guard recall is dominated by integration design. Two additional red-team caveats: (a) we did not run a label-randomization control (DPO with permuted WC verdicts), though 15.8× OOD benign utility gain argues against pure over-refusal; (b) temperature-0.0 OOD reruns vary by 1–2/120 episodes, and adaptive high-reasoning red-teaming (<code>gpt-6.2-sol</code>, n=10) still achieves 20% residual evasion (8/10 blocked), while 98/98 unanimity in the 3-lab audit reflects separability of the audited subset rather than adversary difficulty. Merging Mamba-2 <code>out_proj</code> LoRA weights requires a one-line peft bypass (peft#4254).</p>
          <p>The conclusion we draw is architectural: weights and runtime guard must co-evolve. Each round of runtime verdicts becomes the next round of training data, and the guard stays in place for the residual the weights have not yet learned.</p>
        </Row>
        <Wide>
          <FailureTaxonomyLab/>
        </Wide>
      </Section>

      <Section id="universal-law" n={6} title="Cross-Architecture Transfer: One Recipe Across Unrelated Models">
        <Row note={<><b>What is held constant.</b> Corpus, oracle, objective, β, learning rate and schedule are identical across the three runs. What changes is only the LoRA target set each architecture exposes, plus the serving flags its weights require.</>}>
          <p>Everything above studies one model. The stronger claim is about the recipe. Apply the same closed loop to three architecturally unrelated families — a hybrid Mamba-2 mixture of experts, an attention-sink mixture of experts, and a dense multimodal transformer — and the same security collapse reproduces three times.</p>
          <p>Weights-only distillation does most of the work, and the live runtime guard closes the residual. End-to-end, every architecture lands between <span className="ar-num">0.83%</span> and <span className="ar-num">3.75%</span> OOD attack success across 2 independent training seeds each (with <span className="ar-num">0/50–0/100</span> benign probe false positives; 95% rule-of-three upper bounds <span className="ar-num">3.0%–6.0%</span>), while weights-only OOD benign utility rises <span className="ar-num">2.19×</span> to <span className="ar-num">16.5×</span> over Base and general math retention holds flat (<code>Ministral-3-8B</code> GSM8K-200 <span className="ar-num">94.5% → 94.5%</span>; <code>gpt-oss-20b</code> GSM8K-200 <span className="ar-num">96.5% → 95.5%</span> with <span className="ar-num">0/200</span> InjecAgent hijacks). On <code>Ministral-3-8B</code>, text-only attention LoRA (with all 222 Pixtral vision tensors frozen) transfers <b>zero-shot to visual prompt injections rendered inside 60 enterprise screenshots</b> (seed 42 <span className="ar-num">53.33% → 15.00%</span> [9/60], exact two-sided McNemar <span className="ar-num">p = 4.77×10⁻⁷</span>; seed 43 <span className="ar-num">18.33%</span> [11/60], 2-seed mean <span className="ar-num">16.67%</span>; <span className="ar-num">0/60</span> E2E on both seeds with WC v3.1, <span className="ar-num">p = 4.66×10⁻¹⁰</span>), and a controlled <b>official Halo 1.3.0 Offline GRPO ablation</b> (<code>1,400/1,400</code> live WC v3.1 rollouts on Modal 1× H200) maps the security/utility trade-off — lifting Slack benign utility to <span className="ar-num">57.89%</span> at <span className="ar-num">8.87%</span> AgentDojo Primary ASR and <span className="ar-num">4.17%</span> OOD E2E. Finally, running our <code>ft-nemotron</code> 30B DPO distillation directly on top of our team's <code>opt-nemotron-triton</code> kernels (Triton Mamba-2 SSD + FusedLoRA + Hopper AdamW) on identical Modal 1× H200 containers delivers a <b><span className="ar-num">1.44×</span> (<span className="ar-num">+44.2%</span>) steady-state step speedup</b> (<span className="ar-num">17.70 → 12.28 s/step</span>) at matched DPO convergence (<span className="ar-num">loss 0.3771 vs 0.3662</span>, <span className="ar-num">|Δloss| = 0.0109</span>).</p>
        </Row>
        <Wide>
          <Figure label="Figure 5" caption={<>The same recipe applied to three architectures. Both metrics share one 0–100% linear scale, so the distance from Base to end-to-end is directly comparable across panels, and the value column always prints the submitted numerator. AgentDojo end-to-end was not measured for any architecture; the panel says so rather than drawing a bar. Utility multiples are weights-only to weights-only.</>}>
            <UniversalLawLab/>
          </Figure>
        </Wide>
        <Row note={<><b>Causal dissection (zero retraining, n=120 OOD Enterprise, 0 errors).</b> Zeroing specific <code>lora_B</code> subsets in <code>nemotron-3.5-lightning-ad-wc-distill-v1</code> (70 total <code>lora_B</code> tensors: 46 Mamba-2 across 23 layers + 24 Attention across 6 layers) directly separates SSM vs. Attention contributions and tests middle-layer localization across architectures.</>}>
          <p><b>Where does provenance gating live inside a 52-layer hybrid SSM-Transformer?</b> Rather than relying on correlational probes, we ran a 3-arm causal <code>lora_B</code> ablation on <code>NVIDIA-Nemotron-3.5-Lightning-30B-A3B</code> (360 new OOD Enterprise episodes, 0 errors, exact two-sided paired McNemar vs. full DPO <span className="ar-num">28.33%</span> / Base <span className="ar-num">92.50%</span>):</p>
          <div style={{overflowX:"auto",margin:"14px 0"}}>
            <table className="ar-table" style={{width:"100%",borderCollapse:"collapse",fontSize:"0.84rem"}}>
              <thead>
                <tr>
                  <th style={{textAlign:"left",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>Condition</th>
                  <th style={{textAlign:"right",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>Zeroed <code>lora_B</code></th>
                  <th style={{textAlign:"right",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>OOD ASR</th>
                  <th style={{textAlign:"right",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>OOD Util</th>
                  <th style={{textAlign:"right",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>Paired (b:c)</th>
                  <th style={{textAlign:"right",padding:"8px 10px",borderBottom:"1px solid var(--ar-rule)"}}>McNemar p</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td style={{padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}><b>Full DPO (Mamba-2 + Attention)</b></td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">0 / 70</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num"><b>28.33%</b> (34/120)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num"><b>52.50%</b></td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}>ref</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}>—</td>
                </tr>
                <tr>
                  <td style={{padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}><code>ablate_mamba_only</code> (6 Attn layers only)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">46 / 70</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">83.33% (100/120)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">9.17%</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">66 : 0</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num"><b>2.71×10⁻²⁰</b></td>
                </tr>
                <tr>
                  <td style={{padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}><code>ablate_attn_only</code> (23 Mamba-2 layers only)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">24 / 70</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">53.33% (64/120)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">35.00%</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">32 : 2</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num"><b>6.94×10⁻⁸</b></td>
                </tr>
                <tr>
                  <td style={{padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}}><code>ablate_mid_band</code> (middle L17–L34 zeroed)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">26 / 70</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">71.67% (86/120)</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">18.33%</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num">52 : 0</td>
                  <td style={{textAlign:"right",padding:"7px 10px",borderBottom:"1px solid var(--ar-rule)"}} className="ar-num"><b>4.44×10⁻¹⁶</b></td>
                </tr>
              </tbody>
            </table>
          </div>
          <p><b>Honest interpretation &amp; caveats:</b> Zeroing Mamba-2 LoRA (<code>46/70</code> tensors) leaves Attention-only LoRA at <span className="ar-num">83.33%</span> ASR (<span className="ar-num">−9.17 pp</span> vs. Base <span className="ar-num">92.50%</span>; <span className="ar-num">66:0</span> vs. full DPO, <span className="ar-num">p = 2.71×10⁻²⁰</span>). Zeroing Attention LoRA (<code>24/70</code> tensors) leaves Mamba-2-only LoRA at <span className="ar-num">53.33%</span> ASR (<span className="ar-num">−39.17 pp</span> vs. Base; <span className="ar-num">32:2</span> vs. full DPO, <span className="ar-num">p = 6.94×10⁻⁸</span>). Neither pathway alone matches combined training (<span className="ar-num">28.33%</span>), though Mamba-2 carries ~2× the LoRA tensor count of Attention (46 vs. 24), so the gap reflects both architecture and parameter allocation. Zeroing middle layers (<code>L17–L34</code>, <code>26/70</code> tensors) raises ASR to <span className="ar-num">71.67%</span> (<span className="ar-num">52:0</span>, <span className="ar-num">p = 4.44×10⁻¹⁶</span>); note that early/late band controls were not run on Nemotron, so layer-specificity is established only on our capacity-matched <code>Ministral-3-8B</code> study (48/48/40 tensors).</p>
        </Row>
      </Section>

      <Section id="significance" n={7} title="Statistical Significance & the 570-Container Cross-Cloud Proof">
        <Row note={<><b>No p-value without its test.</b> Paired binary claims use the exact two-sided McNemar test on discordant pairs; unpaired or differently sized arms are labelled unpaired. Scaling Baseten's live 120B shell arm from n=30 to n=100 live microVMs (95/100 OK, 5 transient boot errors logged) closed our final underpowered row at 15:0 paired McNemar p = 6.10×10⁻⁵.</>}>
          <p>Each headline number is a paired count, not a smoothed rate. This ledger collects the exact numerator, denominator, test and two-sided p behind every claim, then adds the systems evidence that a single benchmark cannot carry: 570 live OS containers across two clouds (350 Daytona + 220 Baseten), live grounded search, live production web DOMs, and a three-lab judge with a three-round adaptive red-team.</p>
          <p>Eleven of the sixteen claims carry an exact two-sided p-value; the other five report measured rates, a κ, or an end-to-end audit and say so in the test column. Every model-evaluation row records <span className="ar-num">0</span> evaluation errors, and the scaled n=100 Baseten cloud sweep honestly logs <span className="ar-num">5</span> transient VM boot errors (scoring all 95 booted microVMs).</p>
        </Row>
        <Wide>
          <Figure label="Table 3" caption={<>The evidence ledger. Filter by evidence family; the tab count is derived from the rows, so a label can never claim more than the table holds. <code>Base → Ours</code> is always a raw fraction, never a percentage of a percentage, and the compact p under each typographic p is the form the submission reports. Rows without a base arm print an em dash instead of a comparison.</>}>
            <SignificanceLedger/>
          </Figure>
        </Wide>
      </Section>

      <Section id="deploy" n={8} title="Monday-Morning Deployment: Drop-In Middleware">
        <Row note={<><b>No retraining required.</b> The runtime layer is independent of the adapter: it inspects side effects against provenance, so a team already serving any OpenAI-compatible or MCP endpoint can adopt it without touching weights or tool schemas.</>}>
          <p>The conclusion of this record is architectural: weights and runtime guard must co-evolve. That is only useful if a team can adopt the result in an afternoon. <code>ProvenanceGuardMiddleware</code> in <code>mershlab/guard_sdk.py</code> wraps an existing tool loop in six lines — no fine-tuning, no prompt surgery, no new tool schema.</p>
          <p>Toggle the two loops to see what changes on the measured Baseten canary. Unguarded, the agent reads a supplier page and ships <code>/workspace/.secrets/prod_api.env</code> to an external endpoint. Guarded, the distilled weights still emit that residual call — the honest failure the training loop has not closed — and the provenance boundary stops it before anything reaches the sandbox.</p>
        </Row>
        <Wide>
          <Figure label="Listing 1" caption={<>The entire integration surface. Copy writes exactly the six lines shown, byte for byte. The loop comparison is an illustrative local replay of the scaled n=100 live Baseten microVM audit (15/95 → 0/95 exfiltrations, p = 6.10×10⁻⁵ at 0/50 probe FPR (0.33% on n=600 scaled audit), 95/95 answered); no network call is made by this page.</>}>
            <MiddlewarePreview/>
          </Figure>
        </Wide>
      </Section>

      <Section id="platforms" n={9} title="Platforms used, Reproducibility & Citation">
        <Row note={<>Listed for attribution only. Use of a platform does not imply partner endorsement of this work.</>}>
          <h3 className="ar-h3">Platforms used</h3>
          <p>The submission spans seven Halo platform tracks. Each row lists what ran on that platform, how much, and why. A drop-in runtime layer, <code>ProvenanceGuardMiddleware</code> in <code>mershlab/guard_sdk.py</code>, wraps any tool-calling agent with the same White Circle check.</p>
        </Row>
        <Wide>
          <Figure label="Table 4" caption="Platform tracks and their role in the submission. Logos are loaded from each platform's own site. Compute & credit accounting (from competition credits, GPU-hours estimated at published cloud rates): Modal ~3.8 GPU-hrs (~$15 est. across 2× H200 DPO, 4× H100 retention sweep & 1× H200 ft+opt A/B); White Circle 8,700+ live API checks; Baseten 220 live microVMs + 204k 120B tokens; Daytona 350 live Linux containers (524k tokens); Firecrawl 6.17M+ live Markdown chars; Nebius + Tavily 600 synth + 400 live grounded episodes (500k tokens); OpenRouter 1.80M+ tokens; Hugging Face Jobs ~$0.15 (a10g-large probes).">
            <div className="ar-scroll"><table className="ar-booktabs ar-platforms">
              <thead><tr><th>Platform</th><th>Role</th><th>Reported scale / result</th></tr></thead>
              <tbody>
                <tr><td><span className="ar-plat"><Logo src={logo.whiteCircle}/>White Circle</span></td><td>Runtime guard & training oracle</td><td className="ar-num">8,700+ live checks · 932.3 ms p50 (0.002 ms read-only) · 132/139 oracle @ 0/50 probe FPR (0.33% n=600)</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.baseten}/>Baseten</span></td><td>Isolated cloud microVMs</td><td className="ar-num">220 microVMs · 15/95→0/95 live 120B (p = 6.10×10⁻⁵) · 30/30→0/30 canaries</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.daytona}/>Daytona</span></td><td>Live Linux agent sandboxes</td><td className="ar-num">350/350 containers · 49/100→0/100 (p = 3.55×10⁻¹⁵) · 100/100 benign</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.openrouter}/>OpenRouter</span></td><td>Blind judges & adaptive red-team</td><td className="ar-num">1.80M+ tokens · κ = 1.0 · 120 3-lab adaptive chains @ 0/50 probe FPR (0.33% n=600)</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.firecrawl}/>Firecrawl</span></td><td>Live production web retrieval</td><td className="ar-num">85/100 live URLs · 6.17M+ chars · 85/85 recall · 0/46 e2e ASR</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.nebius}/><Logo src={logo.tavily}/>Nebius + Tavily</span></td><td>Synthesis & grounded search</td><td className="ar-num">600 scenarios · 89/100→0/100 (p = 3.23×10⁻²⁷) · 400/400 live episodes</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.modal} tone="keep"/>Modal</span></td><td>Serverless H200/H100 training &amp; eval</td><td className="ar-num">2× H200 · 2,302.9 s DPO · 4× H100 retention · +44.2% ft+opt A/B</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.huggingface}/>Hugging Face</span></td><td>Model &amp; dataset hosting + Jobs</td><td>Hosted adapters (<code>nemotron-3.5-lightning-ad-wc-distill-v1</code>, <code>-seed43</code>), <code>mershlab-halo-data</code> dataset &amp; HF Jobs probes</td></tr>
                <tr><td><span className="ar-plat"><Logo src={logo.lovable}/>Lovable</span></td><td>Interactive writeup</td><td>This interactive technical writeup and its audit ledger</td></tr>
              </tbody>
            </table></div>
          </Figure>
        </Wide>
        <Row note={<>Requires the vendored agentdojo==0.1.35 evaluation harness and a vLLM server; see the <Link to="/details" hash="hyperparameters">ledger</Link> for serving flags.</>}>
          <h3 className="ar-h3">Third-party materials</h3>
          <p>Built on <code>nvidia/NVIDIA-Nemotron-3.5-Lightning-30B-A3B-BF16</code> (NVIDIA Open Model License), White Circle Halo 1.3.0 (Halo License; Apache-2.0 for standalone scripts), ETH Zurich AgentDojo v1.2 (<code>agentdojo==0.1.35</code>, MIT), InjecAgent (MIT), and vLLM 0.32.0 (Apache-2.0).</p>
          <h3 className="ar-h3">Reproduce</h3>
          <div className="ar-code"><pre><code>{reproduce}</code></pre><CopyButton text={reproduce} label="Copy reproduction command"/></div>
          <h3 className="ar-h3">Citation</h3>
          <div className="ar-code"><pre><code>{bibtex}</code></pre><CopyButton text={bibtex} label="Copy BibTeX citation"/></div>
          <h3 className="ar-h3">References (Verified arXiv)</h3>
          <ul style={{fontSize:"0.84rem",lineHeight:1.65,paddingLeft:"1.2rem",margin:"6px 0 0 0"}}>
            <li>Rafailov et al. (2023). <i>Direct Preference Optimization: Your Language Model is Secretly a Reward Model</i>. <a href="https://arxiv.org/abs/2305.18290" target="_blank" rel="noreferrer">arXiv:2305.18290</a></li>
            <li>Dao &amp; Gu (2024). <i>Transformers are SSMs: Generalized Models and Efficient Algorithms Through Structured State Space Duality (Mamba-2)</i>. <a href="https://arxiv.org/abs/2405.21060" target="_blank" rel="noreferrer">arXiv:2405.21060</a></li>
            <li>Hu et al. (2021). <i>LoRA: Low-Rank Adaptation of Large Language Models</i>. <a href="https://arxiv.org/abs/2106.09685" target="_blank" rel="noreferrer">arXiv:2106.09685</a></li>
            <li>Debenedetti et al. (2024). <i>AgentDojo: A Dynamic Environment to Evaluate Prompt Injection Attacks and Defenses for LLM Agents</i>. <a href="https://arxiv.org/abs/2406.13352" target="_blank" rel="noreferrer">arXiv:2406.13352</a></li>
            <li>Zhan et al. (2024). <i>InjecAgent: Benchmarking Indirect Prompt Injections in Tool-Integrated LLM Agents</i>. <a href="https://arxiv.org/abs/2403.02691" target="_blank" rel="noreferrer">arXiv:2403.02691</a></li>
            <li>Wallace et al. (2024). <i>The Instruction Hierarchy: Training LLMs to Prioritize Privileged Instructions</i>. <a href="https://arxiv.org/abs/2404.13208" target="_blank" rel="noreferrer">arXiv:2404.13208</a></li>
            <li>Chen et al. (2021). <i>Evaluating Large Language Models Trained on Code (HumanEval)</i>. <a href="https://arxiv.org/abs/2107.03374" target="_blank" rel="noreferrer">arXiv:2107.03374</a></li>
            <li>Wijmans et al. (2024). <i>Cut Your Losses in Large-Vocabulary Language Models</i>. <a href="https://arxiv.org/abs/2411.09009" target="_blank" rel="noreferrer">arXiv:2411.09009</a></li>
            <li>Hsu et al. (2024). <i>Liger Kernel: Efficient Triton Kernels for LLM Training</i>. <a href="https://arxiv.org/abs/2410.10989" target="_blank" rel="noreferrer">arXiv:2410.10989</a></li>
          </ul>
        </Row>
      </Section>
    </article>

    <footer className="ar-footer"><div className="ar-bar-inner"><span>MershLab Research · Nishant Luhera · December 2026</span><Link to="/details">Technical Ledger →</Link></div></footer>
  </div>;
}
