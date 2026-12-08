import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { Check, Copy } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import type { Provenance } from '@/lib/research-data';

export function ContainmentMark({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 32 32" fill="none" aria-hidden="true"><circle cx="16" cy="16" r="13" stroke="currentColor" strokeWidth="1.4"/><circle cx="16" cy="16" r="7" stroke="currentColor" strokeWidth="1.4"/><path d="M16 3v6M29 16h-6M16 29v-6M3 16h6" stroke="currentColor" strokeWidth="1.4"/><circle cx="16" cy="16" r="2" fill="currentColor"/></svg>;
}

export function ProvenanceMetric({ metric, children, className = '' }: { metric: Provenance; children: ReactNode; className?: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return <Popover open={open} onOpenChange={setOpen}>
    <PopoverTrigger asChild>
      <button type="button" className={`provenance-trigger ${className}`} aria-describedby={open ? id : undefined} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)} onFocus={() => setOpen(true)} onBlur={() => setOpen(false)}>{children}</button>
    </PopoverTrigger>
    <PopoverContent id={id} className="provenance-popover" sideOffset={10} collisionPadding={16} onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <div className="provenance-row"><span>ID</span><code>{metric.id}</code></div>
      <div className="provenance-row"><span>ARTIFACT</span><code>{metric.artifact}</code></div>
      <div className="provenance-row"><span>VERIFICATION</span><code>{metric.verification}</code></div>
    </PopoverContent>
  </Popover>;
}

export function ChapterHeader({ number, eyebrow, title, description, aside }: { number: string; eyebrow: string; title: string; description?: string; aside?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    if (!('IntersectionObserver' in window)) { setVisible(true); return; }
    const observer = new IntersectionObserver(([entry]) => { if (entry?.isIntersecting) { setVisible(true); observer.disconnect(); } }, { threshold: 0.15 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return <div ref={ref} className={`chapter-heading chapter-reveal ${visible ? 'is-visible' : ''}`}>
    <div><div className="chapter-eyebrow"><span>STOP {number}</span><i/>{eyebrow}</div><h2>{title}</h2>{description && <p>{description}</p>}</div>
    {aside && <div className="chapter-aside">{aside}</div>}
  </div>;
}

export function CopyButton({ text, label = 'Copy' }: { text: string; label?: string }) {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setState('copied');
      window.setTimeout(() => setState('idle'), 1800);
    } catch { setState('failed'); }
  }
  return <span className="copy-control"><Button type="button" variant="ghost" size="sm" onClick={copy} aria-label={label}>{state === 'copied' ? <Check/> : <Copy/>}<span className="copy-label" aria-hidden="true"><span data-active={state !== 'copied'}>Copy</span><span data-active={state === 'copied'}>Copied</span></span></Button>{state === 'failed' && <span role="alert" className="copy-error">Select the text to copy.</span>}</span>;
}

export function FigureLabel({ number, title, detail }: { number: string; title: string; detail?: string }) {
  return <div className="figure-label"><span>FIGURE {number}</span><div><h3>{title}</h3>{detail && <p>{detail}</p>}</div></div>;
}
