/** Official brand marks loaded from each platform's own URL; shown for attribution only. */
const logos = [
  { name: 'White Circle', src: 'https://whitecircle.com/apple-icon.png' },
  { name: 'NVIDIA', sub: 'Nemotron-3.5', src: 'https://cdn.simpleicons.org/nvidia/111827' },
  { name: 'Modal', src: 'https://modal.com/assets/favicon.svg' },
  { name: 'Baseten', src: 'https://www.datocms-assets.com/104802/1792619555-favicon.png' },
  { name: 'OpenRouter', src: 'https://openrouter.ai/favicon/glyph.png' },
  { name: 'Firecrawl', src: 'https://www.firecrawl.dev/favicon.png' },
  { name: 'Nebius', src: 'https://nebius.com/favicon/favicon.svg' },
  { name: 'Tavily', src: 'https://tavily.com/logos/tavily-mark-black.svg' },
  { name: 'Lovable', src: 'https://www.google.com/s2/favicons?domain=lovable.dev&sz=128' },
] as const;

export function PlatformLogoBar() {
  return <figure className="logo-bar" aria-label="Platforms used in this submission">
    <ul>{logos.map(item => <li key={item.name}><img src={item.src} alt="" width={20} height={20} loading="lazy" referrerPolicy="no-referrer" className="h-5 w-5 object-contain grayscale opacity-80 transition hover:grayscale-0 hover:opacity-100"/><span>{item.name}{'sub' in item && <small>{item.sub}</small>}</span></li>)}</ul>
    <figcaption>Compute, model, and API platforms used in this Halo Competition submission; listed for attribution only, not partner endorsement.</figcaption>
  </figure>;
}
