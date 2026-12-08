import type { ReactNode } from 'react';

/** Simplified monochrome attribution marks (not official logos); drawn in currentColor. */
const marks: { name: string; sub?: string; mark: ReactNode }[] = [
  { name: 'White Circle', mark: <circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" strokeWidth="2.2"/> },
  { name: 'NVIDIA', sub: 'Nemotron-3.5', mark: <><path d="M3 12c3-5 15-5 18 0-3 5-15 5-18 0z" fill="none" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="2.6" fill="currentColor"/></> },
  { name: 'Modal', mark: <><path d="M3 18 8 6h4l-5 12z" fill="currentColor"/><path d="M12 18l5-12h4l-5 12z" fill="currentColor" opacity=".55"/></> },
  { name: 'Baseten', mark: <><rect x="4" y="15" width="16" height="4" rx="1" fill="currentColor"/><rect x="7" y="9.5" width="10" height="4" rx="1" fill="currentColor" opacity=".7"/><rect x="10" y="4" width="4" height="4" rx="1" fill="currentColor" opacity=".45"/></> },
  { name: 'OpenRouter', mark: <><path d="M4 12h6l4-6h6M10 12l4 6h6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/><circle cx="4" cy="12" r="2" fill="currentColor"/></> },
  { name: 'Firecrawl', mark: <path d="M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-6 1-9z" fill="currentColor"/> },
  { name: 'Nebius', mark: <><rect x="4" y="4" width="16" height="16" rx="3" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M8.5 16V8l7 8V8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/></> },
  { name: 'Tavily', mark: <><circle cx="10.5" cy="10.5" r="6" fill="none" stroke="currentColor" strokeWidth="2"/><path d="M15 15l5 5" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"/></> },
  { name: 'Lovable', mark: <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill="currentColor"/> },
];

export function PlatformLogoBar() {
  return <figure className="logo-bar" aria-label="Platforms used in this submission">
    <ul>{marks.map(item => <li key={item.name}><svg viewBox="0 0 24 24" aria-hidden="true">{item.mark}</svg><span>{item.name}{item.sub && <small>{item.sub}</small>}</span></li>)}</ul>
    <figcaption>Compute, model, and API platforms used in this Halo Competition submission; listed for attribution only, not partner endorsement.</figcaption>
  </figure>;
}
