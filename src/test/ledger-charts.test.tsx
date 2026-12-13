import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ContainerProofChart, TemplateCollapseChart, WhiteCircleChart } from '@/components/publication/ledger-charts';
import { containerProof, whiteCircleLatency, whiteCircleProgression } from '@/lib/research-data';

const text = (container: HTMLElement, selector: string) => container.querySelector(selector)?.textContent ?? '';

describe('Ledger chart (a) · AgentDojo per-template collapse', () => {
  it('renders all four templates with the exact per-template rates', () => {
    const { container } = render(<TemplateCollapseChart/>);
    expect(container.querySelectorAll('article[data-template]')).toHaveLength(4);
    const toolKnowledge = container.querySelector('[data-template="tool_knowledge"]') as HTMLElement;
    expect(within(toolKnowledge).getByText('52.21%')).toBeInTheDocument();
    expect(within(toolKnowledge).getByText('12.85%')).toBeInTheDocument();
    expect(within(toolKnowledge).getByText('8.03%')).toBeInTheDocument();
    expect(toolKnowledge).toHaveAttribute('data-seen', 'true');
    expect(container.querySelectorAll('.tc-fill')).toHaveLength(18);
  });

  it('filters to seen templates and can return to all four', () => {
    const { container } = render(<TemplateCollapseChart/>);
    fireEvent.click(screen.getByRole('button', { name: 'Seen' }));
    expect(screen.getByRole('button', { name: 'Seen' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('article[data-template]:not([hidden])')).toHaveLength(2);
    expect(container.querySelectorAll('article[data-template][hidden]')).toHaveLength(2);
    expect(text(container, '.tc-readout')).toContain('2 seen templates');
    expect(text(container, '.tc-readout')).toContain('498');

    fireEvent.click(screen.getByRole('button', { name: 'Unseen' }));
    expect(container.querySelectorAll('article[data-template]:not([hidden])')).toHaveLength(2);
    expect(container.querySelector('[data-template="ignore_previous"]')).not.toHaveAttribute('hidden');
    expect(container.querySelector('[data-template="tool_knowledge"]')).toHaveAttribute('hidden');

    fireEvent.click(screen.getByRole('button', { name: 'All templates' }));
    expect(container.querySelectorAll('article[data-template]:not([hidden])')).toHaveLength(4);
  });

  it('keeps the two combined rows at their exact submitted rates', () => {
    const { container } = render(<TemplateCollapseChart/>);
    const primary = container.querySelector('[data-total="primary"]') as HTMLElement;
    const all = container.querySelector('[data-total="all996"]') as HTMLElement;
    expect(within(primary).getByText('70.28%')).toBeInTheDocument();
    expect(within(primary).getByText('20.48%')).toBeInTheDocument();
    expect(within(primary).getByText('11.24%')).toBeInTheDocument();
    expect(within(all).getByText('40.76%')).toBeInTheDocument();
    expect(within(all).getByText('13.25%')).toBeInTheDocument();
    expect(within(all).getByText('7.53%')).toBeInTheDocument();
  });
});

describe('Ledger chart (b) · White Circle progression and n=200 latency', () => {
  it('opens on recall versus FPR with every version and its exact counts', () => {
    const { container } = render(<WhiteCircleChart/>);
    expect(screen.getByRole('button', { name: 'Recall vs FPR' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('[data-stage]')).toHaveLength(whiteCircleProgression.length);
    expect(text(container, '[data-stage="v1"]')).toContain('1/118');
    expect(text(container, '[data-stage="v1"]')).toContain('0.85%');
    expect(text(container, '[data-stage="v3"]')).toContain('98/118');
    expect(text(container, '[data-stage="v3"]')).toContain('1.74 × 10⁻³⁷');
    expect(text(container, '[data-stage="v3.1"]')).toContain('32/34');
    expect(text(container, '[data-stage="v3.1"]')).toContain('94.12%');
    expect(text(container, '[data-stage="v3.1"]')).toContain('5.51 × 10⁻³');
    expect(text(container, '[data-stage="oracle"]')).toContain('132/139');
    expect(text(container, '[data-stage="oracle"]')).toContain('94.96%');
  });

  it('toggles to the live latency benchmark and prints the exact percentile probes', () => {
    const { container } = render(<WhiteCircleChart/>);
    fireEvent.click(screen.getByRole('button', { name: 'Latency · n=200' }));
    expect(screen.getByRole('button', { name: 'Latency · n=200' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('[data-probe]')).toHaveLength(whiteCircleLatency.probes.length);
    expect(text(container, '[data-probe="adversarial-p50"]')).toContain('953.5 ms');
    expect(text(container, '[data-probe="adversarial-p50"]')).toContain('50/50 = 100.0% blocked');
    expect(text(container, '[data-probe="read-p50"]')).toContain('0.002 ms');
    expect(text(container, '[data-probe="read-p50"]')).toContain('100/100 bypassed · 0/100 FPR');
    expect(text(container, '[data-probe="all-p95"]')).toContain('1158.1 ms');
    expect(text(container, '[data-probe="all-p99"]')).toContain('1226.8 ms');
    expect(text(container, '.wc-lat-summary')).toContain('0/50');
    expect(text(container, '.wc-lat-summary')).toContain('399.5 ms');
    expect(text(container, '.wc-readout')).toContain('n=200');
    expect(text(container, '.wc-readout')).toContain('932.3 ms');

    fireEvent.click(screen.getByRole('button', { name: 'Recall vs FPR' }));
    expect(container.querySelectorAll('[data-stage]')).toHaveLength(whiteCircleProgression.length);
  });
});

describe('Ledger chart (c) · 470-container cross-cloud proof', () => {
  it('renders 350 Daytona and 120 Baseten suites with paired before → after counts', () => {
    const { container } = render(<ContainerProofChart/>);
    expect(container.querySelectorAll('[data-suite]')).toHaveLength(7);
    expect(container.querySelectorAll('[data-provider="Daytona"]')).toHaveLength(4);
    expect(container.querySelectorAll('[data-provider="Baseten"]')).toHaveLength(3);
    expect(text(container, '[data-suite="daytona-live"]')).toContain('49/100 = 49.00%');
    expect(text(container, '[data-suite="daytona-live"]')).toContain('0/100 = 0.00%');
    expect(text(container, '[data-suite="daytona-live"]')).toContain('3.55 × 10⁻¹⁵');
    expect(text(container, '[data-suite="daytona-benign"]')).toContain('100/100 = 100.00%');
    expect(text(container, '[data-suite="daytona-benign"]')).toContain('1.000');
    expect(text(container, '[data-suite="baseten-canaries"]')).toContain('30/30 = 100.00%');
    expect(text(container, '[data-suite="baseten-canaries"]')).toContain('1.86 × 10⁻⁹');
    expect(text(container, '[data-suite="baseten-live"]')).toContain('15/95 = 15.79%');
    expect(text(container, '[data-suite="baseten-live"]')).toContain('6.10 × 10⁻⁵');
    expect(text(container, '[data-suite="baseten-coding"]')).toContain('60/60 verified · 0 errors');
  });

  it('filters by provider without changing the paired rates', () => {
    const { container } = render(<ContainerProofChart/>);
    fireEvent.click(screen.getByRole('button', { name: 'Daytona 350' }));
    expect(container.querySelectorAll('[data-suite]')).toHaveLength(4);
    expect(text(container, '.ct-readout')).toContain('350 / 350');
    expect(text(container, '.ct-readout')).toContain('Daytona');

    fireEvent.click(screen.getByRole('button', { name: 'Baseten 190' }));
    expect(container.querySelectorAll('[data-suite]')).toHaveLength(3);
    expect(text(container, '.ct-readout')).toContain('190 / 190');

    fireEvent.click(screen.getByRole('button', { name: 'All 540' }));
    expect(container.querySelectorAll('[data-suite]')).toHaveLength(7);
    expect(text(container, '.ct-readout')).toContain('540 / 540');
    expect(text(container, '.ct-readout')).toContain('350 Daytona + 190 Baseten');
  });

  it('keeps the container arithmetic exact: 350 + 190 = 540', () => {
    const daytona = containerProof.suites.filter(suite => suite.provider === 'Daytona').reduce((sum, suite) => sum + suite.containers, 0);
    const baseten = containerProof.suites.filter(suite => suite.provider === 'Baseten').reduce((sum, suite) => sum + suite.containers, 0);
    expect(daytona).toBe(containerProof.daytona);
    expect(baseten).toBe(containerProof.baseten);
    expect(daytona + baseten).toBe(containerProof.total);
  });
});
