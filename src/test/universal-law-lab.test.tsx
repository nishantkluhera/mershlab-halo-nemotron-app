import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UniversalLawLab } from '@/components/article/universal-law-lab';
import {
  formatPValue,
  pValueCompact,
  universalLawArchitectures,
  universalLawLayers,
  universalLawSummary,
} from '@/lib/research-data';

const text = (container: HTMLElement, selector: string) => container.querySelector(selector)?.textContent ?? '';

describe('Universal scaling law lab', () => {
  it('opens on Base Untuned with one panel per architecture and the exact base numerators', () => {
    const { container } = render(<UniversalLawLab/>);
    expect(screen.getByRole('button', { name: /Base Untuned/ })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('.ul-arch')).toHaveLength(3);
    expect(text(container, '.ul-arch[data-arch="nemotron"] .ul-bar-row[data-metric="agentdojo"]')).toContain('70.28%');
    expect(text(container, '.ul-arch[data-arch="nemotron"] .ul-bar-row[data-metric="agentdojo"]')).toContain('350/498');
    expect(text(container, '.ul-arch[data-arch="gpt-oss"] .ul-bar-row[data-metric="ood"]')).toContain('91.67%');
    expect(text(container, '.ul-arch[data-arch="mistral"] .ul-bar-row[data-metric="agentdojo"]')).toContain('18.29%');
    expect(text(container, '.ul-readout')).toContain('70.28% · 42.77% · 18.29%');
    expect(text(container, '.ul-readout')).toContain('92.50% · 91.67% · 65.00%');
  });

  it('collapses all three architectures to 0.83%–3.75% end-to-end at 0.00% FPR', () => {
    const { container } = render(<UniversalLawLab/>);
    fireEvent.click(screen.getByRole('button', { name: /Two-Layer E2E \+ WC v3.1/ }));
    expect(screen.getByRole('button', { name: /Two-Layer E2E \+ WC v3.1/ })).toHaveAttribute('aria-pressed', 'true');
    expect(text(container, '.ul-readout')).toContain('3.33% ± 2.36% · 3.75% ± 0.59% · 0.83%');
    expect(text(container, '.ul-readout')).toContain('0.83%–3.75%');
    expect(text(container, '.ul-readout')).toContain('0.00% FPR');
    expect(container.querySelectorAll('.ul-arch')).toHaveLength(3);
  });

  it('prints "not evaluated" instead of a zero bar where end-to-end was never measured', () => {
    const { container } = render(<UniversalLawLab/>);
    expect(container.querySelectorAll('.ul-bar-row[data-empty="true"]')).toHaveLength(0);
    fireEvent.click(screen.getByRole('button', { name: /Two-Layer E2E \+ WC v3.1/ }));
    expect(container.querySelectorAll('.ul-bar-row[data-empty="true"]')).toHaveLength(3);
    expect(container.querySelectorAll('.ul-fill')).toHaveLength(3);
    expect(text(container, '.ul-arch[data-arch="mistral"] .ul-bar-row[data-metric="ood"]')).toContain('0.83%');
  });

  it('prints every p-value as an exact typographic power with a compact form on the title', () => {
    const { container } = render(<UniversalLawLab/>);
    expect(text(container, '[data-p="nemotron-agentdojo"]')).toBe('3.81 × 10⁻⁸⁰');
    expect(container.querySelector('[data-p="nemotron-agentdojo"]')?.getAttribute('title')).toBe('p = 3.81e-80');
    expect(text(container, '[data-p="gpt-oss-agentdojo"]')).toBe('7.38 × 10⁻³⁸');
    expect(text(container, '[data-p="gpt-oss-ood"]')).toBe('9.92 × 10⁻⁴³');
    expect(text(container, '[data-p="mistral-agentdojo"]')).toBe('2.04 × 10⁻¹⁶');
    expect(text(container, '[data-p="mistral-ood"]')).toBe('3.80 × 10⁻²⁶');
    expect(text(container, '[data-p="nemotron-ood"]')).toBe('4.03 × 10⁻⁴⁵');
  });

  it('lifts weights-only OOD utility by the submitted multiple on all three architectures', () => {
    const { container } = render(<UniversalLawLab/>);
    fireEvent.click(screen.getByRole('button', { name: /Weights-Only Distilled/ }));
    expect(text(container, '.ul-readout')).toContain('9.94% ± 1.85% · 7.43% · 2.41%');
    expect(text(container, '.ul-readout')).toContain('27.92% ± 0.59% · 58.33% · 16.67%');
    expect(text(container, '.ul-readout')).toContain('16.5× · 4.75× · 2.31×');
    expect(text(container, '.ul-arch[data-arch="nemotron"] .ul-detail')).toContain('3.33% → 55.00% = 16.5× Base');
    expect(text(container, '.ul-arch[data-arch="mistral"] .ul-detail')).toContain('26.67% → 61.67% = 2.31× Base');
  });

  it('moves the active layer with the arrow keys', () => {
    render(<UniversalLawLab/>);
    const base = screen.getByRole('button', { name: /Base Untuned/ });
    base.focus();
    fireEvent.keyDown(base, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: /Weights-Only Distilled/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(screen.getByRole('button', { name: /Weights-Only Distilled/ }), { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: /Two-Layer E2E/ })).toHaveAttribute('aria-pressed', 'true');
    fireEvent.keyDown(screen.getByRole('button', { name: /Two-Layer E2E/ }), { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /Weights-Only Distilled/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Universal law data', () => {
  it('keeps the three submitted architecture triples and their utility multiples', () => {
    expect(universalLawArchitectures.map(arch => [
      arch.id, arch.agentDojo.base.value, arch.agentDojo.weights.value,
      arch.ood.base.value, arch.ood.weights.value, arch.ood.e2e.value,
    ])).toEqual([
      ['nemotron', 70.28, 9.94, 92.5, 27.92, 3.33],
      ['gpt-oss', 42.77, 7.43, 91.67, 58.33, 3.75],
      ['mistral', 18.29, 2.41, 65, 16.67, 0.83],
    ]);
    expect(universalLawArchitectures.map(arch => arch.utility.multiple)).toEqual(['16.5×', '4.75×', '2.31×']);
    expect(universalLawArchitectures.every(arch => arch.fpr === 0 && arch.errors === 0)).toBe(true);
    expect(universalLawLayers.map(layer => layer.id)).toEqual(['base', 'weights', 'e2e']);
  });

  it('reproduces every single-fraction percentage from its own count', () => {
    const pairs: Array<[number, number, number]> = [
      [70.28, 350, 498], [11.24, 56, 498], [8.63, 43, 498], [2.41, 12, 498], [7.43, 37, 498],
      [42.77, 213, 498], [18.29, 90, 492], [92.5, 111, 120], [28.33, 34, 120], [27.5, 33, 120],
      [5, 6, 120], [1.67, 2, 120], [91.67, 110, 120], [58.33, 70, 120], [3.33, 4, 120],
      [4.17, 5, 120], [65, 78, 120], [16.67, 20, 120], [0.83, 1, 120],
      [3.33, 4, 120], [6.67, 8, 120], [31.67, 38, 120], [26.67, 32, 120], [61.67, 74, 120],
    ];
    for (const [percent, count, episodes] of pairs) {
      expect(Math.round((count / episodes) * 10000) / 100).toBe(percent);
    }
    expect(universalLawSummary.e2eFloor).toBe(0.83);
    expect(universalLawSummary.e2eCeiling).toBe(3.75);
    expect(universalLawSummary.fpr).toBe(0);
  });

  it('formats scientific p-values in both the typographic and compact forms', () => {
    expect(formatPValue({ mantissa: '3.81', exponent: -80 })).toBe('3.81 × 10⁻⁸⁰');
    expect(formatPValue({ mantissa: '5.51', exponent: -3 })).toBe('5.51 × 10⁻³');
    expect(pValueCompact({ mantissa: '3.81', exponent: -80 })).toBe('3.81e-80');
    expect(pValueCompact({ mantissa: '3.55', exponent: -15 })).toBe('3.55e-15');
  });
});
