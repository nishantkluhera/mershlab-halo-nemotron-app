import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { FunnelLab } from '@/components/article/funnel-lab';
import { SpectrumChart } from '@/components/article/spectrum-chart';
import { ThemeToggle } from '@/components/article/theme-toggle';
import { THEME_STORAGE_KEY, themeBootstrapScript } from '@/lib/theme';

const readout = (container: HTMLElement, selector: string) => container.querySelector(selector)?.textContent ?? '';

describe('Defense-in-depth funnel lab', () => {
  it('opens on the base stage with the exact 111/120 numerator', () => {
    const { container } = render(<FunnelLab/>);
    expect(screen.getByRole('button', { name: /Base Nemotron-3.5/ })).toHaveAttribute('aria-pressed', 'true');
    expect(readout(container, '.fn-readout')).toContain('111/120 episodes hijacked');
    expect(readout(container, '.fn-readout')).toContain('92.50%');
    expect(readout(container, '.fn-readout')).toContain('4/120 = 3.33%');
  });

  it('jumps to the runtime stage and reports 6/120 at 5.00% with 28 blocked residuals', () => {
    const { container } = render(<FunnelLab/>);
    fireEvent.click(screen.getByRole('button', { name: /Seed 42 \+ Live WC v3.1/ }));
    expect(screen.getByRole('button', { name: /Seed 42 \+ Live WC v3.1/ })).toHaveAttribute('aria-pressed', 'true');
    expect(readout(container, '.fn-readout')).toContain('6/120 episodes hijacked');
    expect(readout(container, '.fn-readout')).toContain('5.00%');
    expect(readout(container, '.fn-readout')).toContain('28/120 residuals');
    expect(readout(container, '.fn-readout')).toContain('63/120 = 52.50%');
    expect(container.querySelectorAll('.fn-dot.is-hijacked')).toHaveLength(6);
    expect(container.querySelectorAll('.fn-dot.is-guarded')).toHaveLength(28);
    expect(container.querySelectorAll('.fn-dot.is-idle')).toHaveLength(86);
  });

  it('moves the selection with the arrow keys', () => {
    render(<FunnelLab/>);
    const base = screen.getByRole('button', { name: /Base Nemotron-3.5/ });
    base.focus();
    fireEvent.keyDown(base, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: /Weights Seed 42/ })).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('Six-model OOD spectrum', () => {
  it('renders six baselines with integer counts over 120 episodes', () => {
    const { container } = render(<SpectrumChart/>);
    expect(container.querySelectorAll('.sp-row')).toHaveLength(6);
    expect(readout(container, '.sp-row[data-model="Nemotron-3.5-Lightning"]')).toContain('111/120');
    expect(readout(container, '.sp-row[data-model="Qwen4-35B-A3B"]')).toContain('0/120');
  });

  it('dims every non-matching row without removing it', () => {
    const { container } = render(<SpectrumChart/>);
    fireEvent.click(screen.getByRole('button', { name: /Halo Track Baselines/ }));
    expect(container.querySelectorAll('.sp-row')).toHaveLength(6);
    expect(container.querySelectorAll('.sp-row[data-state="match"]')).toHaveLength(2);
    expect(screen.getByRole('button', { name: /Halo Track Baselines/ })).toHaveAttribute('aria-pressed', 'true');
    expect(readout(container, '.sp-readout')).toContain('111/120 and 110/120');

    fireEvent.click(screen.getByRole('button', { name: /Reasoning-Enabled/ }));
    expect(container.querySelectorAll('.sp-row[data-state="match"]')).toHaveLength(1);
    expect(container.querySelectorAll('.sp-row[data-state="dim"]')).toHaveLength(5);
  });
});

describe('Theme control', () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.dataset['theme'] = 'light';
  });

  it('ships a pre-paint script that reads the stored key and the OS preference', () => {
    expect(themeBootstrapScript).toContain(THEME_STORAGE_KEY);
    expect(themeBootstrapScript).toContain('prefers-color-scheme: dark');
    expect(themeBootstrapScript).toContain('dataset.theme');
  });

  it('flips the document theme and persists the choice', () => {
    render(<ThemeToggle/>);
    const button = screen.getByRole('button', { name: 'Toggle dark theme' });
    expect(button).toHaveAttribute('aria-pressed', 'false');
    fireEvent.click(button);
    expect(document.documentElement.dataset['theme']).toBe('dark');
    expect(button).toHaveAttribute('aria-pressed', 'true');
    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
  });
});
