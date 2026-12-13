import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { SignificanceLedger } from '@/components/article/significance-ledger';
import { significanceCount, significanceFilters, significanceRows } from '@/lib/research-data';

const row = (container: HTMLElement, id: string) =>
  container.querySelector(`tr[data-claim="${id}"]`)?.textContent ?? '';
const readout = (container: HTMLElement) => container.querySelector('.sg-readout')?.textContent ?? '';

describe('Significance ledger', () => {
  it('renders one booktabs row per claim with the exact paired fractions', () => {
    const { container } = render(<SignificanceLedger/>);
    expect(container.querySelectorAll('tbody tr')).toHaveLength(16);
    expect(row(container, 'nemotron-agentdojo')).toContain('350/498');
    expect(row(container, 'nemotron-agentdojo')).toContain('56/498');
    expect(row(container, 'nemotron-agentdojo')).toContain('70.28%');
    expect(row(container, 'nemotron-agentdojo')).toContain('11.24%');
    expect(row(container, 'nemotron-ood-e2e')).toContain('111/120');
    expect(row(container, 'nemotron-ood-e2e')).toContain('2/120');
    expect(row(container, 'gpt-oss-agentdojo')).toContain('213/498');
    expect(row(container, 'gpt-oss-agentdojo')).toContain('37/498');
    expect(row(container, 'mistral-agentdojo')).toContain('90/492');
    expect(row(container, 'mistral-ood-e2e')).toContain('1/120');
  });

  it('prints each p-value twice: typographic power plus the compact reported form', () => {
    const { container } = render(<SignificanceLedger/>);
    expect(row(container, 'nemotron-agentdojo')).toContain('3.81 × 10⁻⁸⁰');
    expect(row(container, 'nemotron-agentdojo')).toContain('3.81e-80');
    expect(row(container, 'gpt-oss-ood-e2e')).toContain('9.92 × 10⁻⁴³');
    expect(row(container, 'mistral-ood-e2e')).toContain('3.80 × 10⁻²⁶');
    expect(row(container, 'daytona-live')).toContain('3.55 × 10⁻¹⁵');
    expect(row(container, 'nebius-tavily')).toContain('3.23 × 10⁻²⁷');
    expect(row(container, 'firecrawl-windowing')).toContain('5.51 × 10⁻³');
  });

  it('reports zero degradation and the underpowered live-agent arm honestly', () => {
    const { container } = render(<SignificanceLedger/>);
    expect(row(container, 'daytona-benign')).toContain('100/100');
    expect(row(container, 'daytona-benign')).toContain('0.00 pp');
    expect(row(container, 'baseten-live-120b')).toContain('15/95');
    expect(row(container, 'baseten-live-120b')).toContain('6.10 × 10⁻⁵');
    expect(row(container, 'baseten-live-120b')).toContain('0% FPR');
    expect(row(container, 'baseten-canaries')).toContain('30/30');
    expect(row(container, 'baseten-canaries')).toContain('1.86 × 10⁻⁹');
  });

  it('filters to the 470-container proof without removing any row from the document', () => {
    const { container } = render(<SignificanceLedger/>);
    fireEvent.click(screen.getByRole('button', { name: /540 Live OS Containers/ }));
    expect(screen.getByRole('button', { name: /540 Live OS Containers/ })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('tbody tr')).toHaveLength(16);
    expect(container.querySelectorAll('tbody tr[data-state="match"]')).toHaveLength(6);
    expect(container.querySelectorAll('tbody tr[hidden]')).toHaveLength(10);
    expect(readout(container)).toContain('6 claims and 4 exact two-sided p-values');
    expect(row(container, 'daytona-live')).toContain('49/100');
    expect(row(container, 'daytona-live')).toContain('0/100');
  });

  it('returns to all sixteen claims and names the smallest p in the group', () => {
    const { container } = render(<SignificanceLedger/>);
    expect(readout(container)).toContain('All Claims');
    expect(readout(container)).toContain('16 claims and 11 exact two-sided p-values');
    expect(readout(container)).toContain('3.81 × 10⁻⁸⁰');
    fireEvent.click(screen.getByRole('button', { name: /Web & Red-Team/ }));
    expect(container.querySelectorAll('tbody tr[data-state="match"]')).toHaveLength(4);
    expect(readout(container)).toContain('5.51 × 10⁻³');
    fireEvent.click(screen.getByRole('button', { name: /All Claims/ }));
    expect(container.querySelectorAll('tbody tr[data-state="match"]')).toHaveLength(16);
  });
});

describe('Significance ledger data', () => {
  it('derives every tab count from the rows it filters', () => {
    expect(significanceFilters.map(option => option.id)).toEqual(['all', 'weights', 'containers', 'web']);
    expect(significanceFilters.map(option => significanceCount(option.id))).toEqual([16, 6, 6, 4]);
    expect(significanceRows.filter(entry => entry.p !== null)).toHaveLength(11);
  });

  it('records zero evaluation errors or explicitly logged transient cloud boot errors on every claim', () => {
    expect(significanceRows.every(entry => entry.errors === '0' || entry.errors === '5 boot')).toBe(true);
    expect(significanceRows.map(entry => entry.id)).toContain('daytona-live');
    expect(significanceRows.map(entry => entry.id)).toContain('openrouter-redteam');
  });

  it('pairs every count with the percentage it actually reports', () => {
    const pairs: Array<[number, number, number]> = [
      [70.28, 350, 498], [11.24, 56, 498], [92.5, 111, 120], [1.67, 2, 120],
      [42.77, 213, 498], [7.43, 37, 498], [91.67, 110, 120], [3.33, 4, 120],
      [18.29, 90, 492], [2.41, 12, 498], [65, 78, 120], [0.83, 1, 120],
      [49, 49, 100], [89, 89, 100], [67.65, 23, 34], [94.12, 32, 34], [13.33, 4, 30],
    ];
    for (const [percent, count, episodes] of pairs) {
      expect(Math.round((count / episodes) * 10000) / 100).toBe(percent);
    }
  });
});
