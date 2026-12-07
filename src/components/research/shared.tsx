import type { ReactNode } from 'react';
import { Check, Copy, ExternalLink, FileCheck } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { platforms } from '@/lib/research-data';

export function SectionTitle({ number, title, subtitle, children }: { number: string; title: string; subtitle?: string; children?: ReactNode }) {
  return <div className="section-heading"><div><div className="eyebrow"><span>{number}</span> RESEARCH FINDINGS</div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>{children}</div>;
}
export function CopyButton({ text, label = 'Copy command' }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);
  const [failed, setFailed] = useState(false);
  async function copy() { try { await navigator.clipboard.writeText(text); setCopied(true); setFailed(false); window.setTimeout(() => setCopied(false), 2000); } catch { setFailed(true); } }
  return <><Button variant="ghost" size="sm" onClick={copy} aria-label={label} title={label}>{copied ? <Check /> : <Copy />}{copied ? 'Copied' : 'Copy'}</Button>{failed && <span role="alert" className="text-tradeoff text-xs">Select the text to copy.</span>}</>;
}
// Competition rules currently prohibit public repository access.
export const repositoryUrl: string = '';
export function RepoLink({ file, compact = false }: { file?: string; compact?: boolean }) {
  if (!repositoryUrl) return <span className="repo-pending" title="Repository is not public under competition rules">{file || 'Submission repository'} <span>Competition-restricted</span></span>;
  return <Button asChild variant="link" size="sm"><a href={`${repositoryUrl}${file ? `/blob/main/${file}` : ''}`} target="_blank" rel="noreferrer">{compact ? 'View source' : file || 'View repository'}<ExternalLink /></a></Button>;
}
export function PlatformGrid() {
  return <><div className="platform-grid">{platforms.map(p => <article className={`platform-card ${p.name === 'Lovable' ? 'md:col-span-3 platform-card-wide' : ''}`} key={p.name}><div className="platform-top"><span className="platform-mark">{p.mark}</span><FileCheck size={16} className="text-muted-foreground" aria-hidden="true" /></div><span className="eyebrow text-telemetry">{p.category}</span><h3>{p.name}</h3><p>{p.text}</p><div className="platform-source"><RepoLink file={p.file} compact /></div></article>)}</div><p className="evidence-note">Platforms used, not endorsements. Metrics are from the supplied submission telemetry; this dashboard does not run live partner checks.</p></>;
}
export function Legend({ guard = false, round2 = true }: { guard?: boolean; round2?: boolean }) { return <div className="chart-legend"><span><i className="dot bg-attack"/>Base Nemotron</span><span><i className="dot bg-primary"/>R1 ad-dpo-v2</span>{round2 && <span><i className="dot bg-telemetry"/>R2 ad-wc-distill-v1</span>}{guard && <span><i className="dot bg-telemetry"/>+ White Circle</span>}</div>; }
