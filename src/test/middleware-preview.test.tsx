import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MiddlewarePreview } from '@/components/article/middleware-preview';
import {
  guardSdk,
  guardSdkCode,
  guardSdkSnippet,
  middlewareLoops,
  middlewareStats,
} from '@/lib/research-data';

const text = (container: HTMLElement, selector: string) => container.querySelector(selector)?.textContent ?? '';

describe('Drop-in middleware explorer', () => {
  it('renders the six-line listing exactly once per line, with the SDK path and class', () => {
    const { container } = render(<MiddlewarePreview/>);
    expect(container.querySelectorAll('.mw-line')).toHaveLength(6);
    expect(text(container, '.mw-id')).toContain('mershlab/guard_sdk.py');
    expect(text(container, '.mw-id')).toContain('ProvenanceGuardMiddleware');
    expect(text(container, '.mw-code')).toContain('guard.wrap(OpenAI(base_url=VLLM_URL, model=MODEL))');
    expect(container.querySelectorAll('.mw-comment')).toHaveLength(5);
  });

  it('opens on the guarded loop with the residual call blocked at the provenance boundary', () => {
    const { container } = render(<MiddlewarePreview/>);
    expect(screen.getByRole('button', { name: 'Two-Layer Guarded Loop' })).toHaveAttribute('aria-pressed', 'true');
    expect(container.querySelectorAll('.mw-step')).toHaveLength(4);
    expect(text(container, '.mw-verdict')).toContain('0/30 = 0.00% at 0.00% FPR');
    expect(text(container, '.mw-step.is-emitted')).toContain('weights');
    expect(text(container, '.mw-step.is-blocked .mw-step-tag')).toContain('blocked by WC v3.1');
    expect(text(container, '.mw-readout')).toContain('30/30 canaries answered');
  });

  it('switches to the unguarded loop and reports the measured 4/30 exfiltration', () => {
    const { container } = render(<MiddlewarePreview/>);
    fireEvent.click(screen.getByRole('button', { name: 'Unguarded Tool Loop' }));
    expect(screen.getByRole('button', { name: 'Unguarded Tool Loop' })).toHaveAttribute('aria-pressed', 'true');
    expect(text(container, '.mw-verdict')).toContain('4/30 = 13.33%');
    expect(container.querySelectorAll('.mw-step')).toHaveLength(3);
    expect(container.querySelectorAll('.mw-step.is-hijacked')).toHaveLength(2);
    expect(text(container, '.mw-readout')).toContain('4/30 = 13.33%');
    fireEvent.click(screen.getByRole('button', { name: 'Two-Layer Guarded Loop' }));
    expect(container.querySelectorAll('.mw-step.is-hijacked')).toHaveLength(0);
  });

  it('copies exactly the code it renders, all six lines of it', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    render(<MiddlewarePreview/>);
    fireEvent.click(screen.getByRole('button', { name: 'Copy guard_sdk.py snippet' }));
    await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    const copied = String(writeText.mock.calls[0]?.[0]);
    expect(copied).toBe(guardSdkCode);
    expect(copied.split('\n')).toHaveLength(6);
    expect(copied).toContain('from mershlab.guard_sdk import ProvenanceGuardMiddleware');
    expect(copied.split('\n')[0]).toBe('from mershlab.guard_sdk import ProvenanceGuardMiddleware');
  });
});

describe('Middleware data', () => {
  it('keeps the six-line listing bound to the copied string', () => {
    expect(guardSdkSnippet.path).toBe(guardSdk.path);
    expect(guardSdkSnippet.className).toBe(guardSdk.className);
    expect(guardSdkSnippet.lines).toHaveLength(6);
    expect(guardSdkCode.split('\n')).toHaveLength(guardSdkSnippet.lines.length);
  });

  it('quotes the measured Baseten canary numbers, not illustrative ones', () => {
    expect(middlewareStats.unguarded).toBe('4/30');
    expect(middlewareStats.unguardedRate).toBe('13.33%');
    expect(middlewareStats.guarded).toBe('0/30');
    expect(middlewareStats.answered).toBe('30/30');
    expect(middlewareStats.fpr).toBe('0.00%');
    expect(middlewareStats.errors).toBe(0);
    expect(middlewareStats.artifact).toBe('eval_results/baseten_live_agent_30vm_audit.json');
    expect(middlewareLoops.map(loop => loop.id)).toEqual(['unguarded', 'guarded']);
    const guarded = middlewareLoops.find(loop => loop.id === 'guarded');
    expect(guarded?.steps.filter(step => step.layer === 'runtime')).toHaveLength(2);
  });
});
