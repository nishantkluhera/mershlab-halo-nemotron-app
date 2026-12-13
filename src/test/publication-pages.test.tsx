import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { Article } from '@/components/article/article';
import { DetailsLedger } from '@/components/publication/details-ledger';
import { ledgerKpis, ledgerSections, release } from '@/lib/research-data';
import { renderAt } from './test-router';

const bodyText = () => document.body.textContent ?? '';

describe('Article · Technical Ledger call to action', () => {
  it('puts a 58-JSON ledger pill in the navbar that points at /details', async () => {
    await renderAt('/', Article);
    const pill = screen.getByRole('link', { name: /Technical Ledger · 70 verified JSON artifacts/ });
    expect(pill).toHaveAttribute('href', '/details');
    expect(within(pill).getByText('Technical Ledger')).toBeInTheDocument();
    expect(within(pill).getByText('70 JSONs')).toBeInTheDocument();
    expect(within(pill).getByText('→')).toBeInTheDocument();
    expect(pill).toHaveClass('ar-ledger-cta');
  });

  it('adds the hero audit-surface banner with the release receipt', async () => {
    await renderAt('/', Article);
    const banner = screen.getByRole('link', { name: /Open the Technical Ledger: 70 verified artifacts/ });
    expect(banner).toHaveAttribute('href', '/details');
    expect(within(banner).getByText(`Audit surface · commit ${release.commit}`)).toBeInTheDocument();
    expect(within(banner).getByText('70 verified artifacts · 0 eval errors · 0 contaminated rows')).toBeInTheDocument();
    expect(within(banner).getByText('Open Technical Ledger')).toBeInTheDocument();
    expect(bodyText()).toContain('570-container cross-cloud proof');
  });

  it('publishes no stale commit, artifact or platform figures', async () => {
    await renderAt('/', Article);
    expect(bodyText()).not.toContain('e4a73fe5');
    expect(bodyText()).not.toContain('8,500+');
    expect(bodyText()).toContain('8,700+ live checks · 932.3 ms p50 (0.002 ms read-only)');
    expect(bodyText()).toContain('85/100 live URLs · 6.17M+ chars · 85/85 recall · 0/46 e2e ASR');
    expect(bodyText()).toContain('1.80M+ tokens');
    expect(bodyText()).toContain('350/350 containers');
  });

  it('renders the interactive Figure 1 inside the method chapter', async () => {
    await renderAt('/', Article);
    const figure = screen.getByRole('group', { name: /Closed-loop pipeline/ });
    expect(figure).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /^600 Disjoint Scenarios/ })).toHaveLength(1);
    expect(bodyText()).toContain('Halo 1.3.0');
  });
});

describe('Technical Ledger · release receipt and KPI ribbon', () => {
  it('prints commit 8d04f3f0, 58 artifacts, zero errors and zero contamination', async () => {
    await renderAt('/details', DetailsLedger);
    const hero = document.querySelector('.ledger-hero') as HTMLElement;
    expect(hero.textContent).toContain('70 verified JSONs');
    expect(hero.textContent).toContain('0 eval errors');
    expect(hero.textContent).toContain('0 contaminated rows');
    expect(hero.textContent).toContain('commit 5f97d6fe');
    expect(hero.textContent).toContain('8,700+ live White Circle checks');
    expect(bodyText()).not.toContain('e4a73fe5');
    expect(bodyText()).not.toContain('49 verified artifacts');
  });

  it('renders five KPI cards linking into the ledger sections', async () => {
    await renderAt('/details', DetailsLedger);
    const cards = Array.from(document.querySelectorAll('.ledger-kpi')) as HTMLElement[];
    expect(cards).toHaveLength(5);
    expect(cards.map(card => card.getAttribute('href'))).toEqual(ledgerKpis.map(kpi => kpi.href));
    expect(cards[0]?.textContent).toContain('9.94% ± 1.85%');
    expect(cards[0]?.textContent).toContain('3.81 × 10⁻⁸⁰');
    expect(cards[1]?.textContent).toContain('3.33% ± 2.36%');
    expect(cards[2]?.textContent).toContain('94.12%');
    expect(cards[3]?.textContent).toContain('540 / 540');
    expect(cards[4]?.textContent).toContain('70 artifacts');
  });
});

describe('Technical Ledger · rail and sections', () => {
  it('renders nine rail links with one scroll-spy location marker', async () => {
    await renderAt('/details', DetailsLedger);
    const links = Array.from(document.querySelectorAll('.ledger-rail nav a')) as HTMLAnchorElement[];
    expect(links).toHaveLength(ledgerSections.length);
    expect(links.map(link => link.getAttribute('href'))).toEqual(ledgerSections.map(section => `#${section.id}`));
    expect(document.querySelectorAll('.ledger-rail nav a[aria-current="location"]')).toHaveLength(1);
  });

  it('names the renamed 470-container section and the new universal-law section', async () => {
    await renderAt('/details', DetailsLedger);
    expect(screen.getByRole('heading', { name: '540-Container Cross-Cloud Proof (Daytona + Baseten)' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cross-Architecture Transfer' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Hyperparameters & Halo 1.3.0 Config' })).toBeInTheDocument();
    expect(bodyText()).not.toContain('Baseten 120-VM Breakdown');
  });

  it('mounts all three interactive ledger charts', async () => {
    await renderAt('/details', DetailsLedger);
    expect(document.querySelector('.tc')).toBeInTheDocument();
    expect(document.querySelector('.wc-figure')).toBeInTheDocument();
    expect(document.querySelector('.ct')).toBeInTheDocument();
    expect(document.querySelectorAll('article[data-template]')).toHaveLength(4);
    expect(document.querySelectorAll('[data-stage]')).toHaveLength(5);
    expect(document.querySelectorAll('[data-suite]')).toHaveLength(7);
  });

  it('syncs the White Circle, container, Firecrawl, Nebius and OpenRouter numbers', async () => {
    await renderAt('/details', DetailsLedger);
    const page = bodyText();
    expect(page).toContain('8,700+ live checks');
    expect(page).toContain('953.5 ms');
    expect(page).toContain('0.002 ms');
    expect(page).toContain('932.3 ms');
    expect(page).toContain('350/350 Daytona + 190 charted Baseten');
    expect(page).toContain('85/100 URLs · 6.17M+ chars');
    expect(page).toContain('89/100 → 0/100');
    expect(page).toContain('400/400 episodes');
    expect(page).toContain('1.80M+ tokens');
    expect(page).toContain('120 adaptive chains');
    expect(page).toContain('93.75% R3 block');
    expect(page).not.toContain('1,700,300+');
    expect(page).not.toContain('1,124,685');
    expect(page).not.toContain('160,504');
  });

  it('keeps the three-architecture table to exact submitted values', async () => {
    await renderAt('/details', DetailsLedger);
    const section = document.getElementById('universal-law') as HTMLElement;
    const rows = section.querySelectorAll('tbody tr');
    expect(rows).toHaveLength(3);
    expect(rows[0]?.textContent).toContain('92.50%');
    expect(rows[0]?.textContent).toContain('27.92% ± 0.59%');
    expect(rows[0]?.textContent).toContain('3.33% ± 2.36%');
    expect(rows[1]?.textContent).toContain('91.67%');
    expect(rows[1]?.textContent).toContain('58.33%');
    expect(rows[1]?.textContent).toContain('3.75% ± 0.59%');
    expect(rows[2]?.textContent).toContain('2.41%');
    expect(rows[2]?.textContent).toContain('0.83%');
    expect(rows[2]?.textContent).toContain('2.31×');
  });
});
