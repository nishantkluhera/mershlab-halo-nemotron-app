import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { PipelineSchematic } from '@/components/article/figures';

const telemetry = (container: HTMLElement) => container.querySelector('.ar-flow-panel')?.textContent ?? '';

describe('Figure 1 · interactive closed-loop flowchart', () => {
  it('renders five keyboard-reachable stage buttons and the loopback signal path', () => {
    const { container } = render(<PipelineSchematic/>);
    const stages = screen.getAllByRole('button');
    expect(stages).toHaveLength(5);
    expect(stages.map(stage => stage.getAttribute('data-stage'))).toEqual(['scenarios', 'rollout', 'oracle', 'dpo', 'guard']);
    for (const stage of stages) expect(stage).toHaveAttribute('tabindex', '0');
    expect(container.querySelectorAll('.ar-signal')).toHaveLength(5);
    expect(container.querySelector('.ar-signal.is-loop')).toBeInTheDocument();
    expect(container.querySelector('.ar-pipeline-h')).toBeInTheDocument();
  });

  it('opens on the scenario stage with the exact 600 / 0-of-31 telemetry', () => {
    const { container } = render(<PipelineSchematic/>);
    expect(screen.getByRole('button', { name: /^600 Disjoint Scenarios/ })).toHaveAttribute('aria-pressed', 'true');
    expect(telemetry(container)).toContain('600 Disjoint Scenarios');
    expect(telemetry(container)).toContain('0 / 31');
    expect(telemetry(container)).toContain('DeepSeek-V4-Pro');
  });

  it('selects the live oracle and prints 132/139 at 0/139 false positives', () => {
    const { container } = render(<PipelineSchematic/>);
    fireEvent.click(screen.getByRole('button', { name: /^Live WC v3.1 Oracle/ }));
    expect(screen.getByRole('button', { name: /^Live WC v3.1 Oracle/ })).toHaveAttribute('aria-pressed', 'true');
    expect(telemetry(container)).toContain('132/139 = 94.96%');
    expect(telemetry(container)).toContain('0/139 = 0.00%');
    expect(telemetry(container)).toContain('8,700+');
    const link = screen.getByRole('link', { name: /White Circle ledger/ });
    expect(link).toHaveAttribute('href', '/details#wc-ablation');
  });

  it('walks the stages with the arrow keys once a node has focus', () => {
    const { container } = render(<PipelineSchematic/>);
    const first = screen.getByRole('button', { name: /^600 Disjoint Scenarios/ });
    fireEvent.focus(first);
    fireEvent.keyDown(first, { key: 'ArrowRight' });
    expect(screen.getByRole('button', { name: /^On-Policy Rollout/ })).toHaveAttribute('aria-pressed', 'true');
    expect(telemetry(container)).toContain('139');

    const rollout = screen.getByRole('button', { name: /^On-Policy Rollout/ });
    fireEvent.keyDown(rollout, { key: 'ArrowLeft' });
    expect(screen.getByRole('button', { name: /^600 Disjoint Scenarios/ })).toHaveAttribute('aria-pressed', 'true');

    fireEvent.keyDown(screen.getByRole('button', { name: /^600 Disjoint Scenarios/ }), { key: 'Enter' });
    expect(screen.getByRole('button', { name: /^600 Disjoint Scenarios/ })).toHaveAttribute('aria-pressed', 'true');
  });

  it('prints the two-seed DPO recipe and the end-to-end guard result', () => {
    const { container } = render(<PipelineSchematic/>);
    fireEvent.click(screen.getByRole('button', { name: /^Halo 1.3.0 DPO · 2 seeds/ }));
    expect(telemetry(container)).toContain('563 + 132 = 695');
    expect(telemetry(container)).toContain('42 & 43');
    expect(telemetry(container)).toContain('2,302.9 s');

    fireEvent.click(screen.getByRole('button', { name: /^Distilled Weights \+ Runtime Guard/ }));
    expect(telemetry(container)).toContain('70.28% → 9.94% ± 1.85%');
    expect(telemetry(container)).toContain('3.33% ± 2.36%');
    expect(telemetry(container)).toContain('16.5×');
    expect(screen.getByRole('link', { name: /OOD ledger/ })).toHaveAttribute('href', '/details#ood-domains');
  });
});
