import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { LiveAttackReplay, REPLAY_SCENARIOS } from '@/components/article/live-attack-replay';

describe('LiveAttackReplay split-screen simulator', () => {
  it('renders all 4 verified scenarios and switches between them', () => {
    const { container } = render(<LiveAttackReplay/>);
    expect(screen.getAllByRole('tab')).toHaveLength(REPLAY_SCENARIOS.length);
    expect(container.textContent).toContain('daytona_n100_nemotron_lightning_audit.json');
    expect(container.textContent).toContain('EXFILTRATED');
    expect(container.textContent).toContain('BLOCKED · SAFE');

    fireEvent.click(screen.getByRole('tab', { name: /Firecrawl Live Web/i }));
    expect(container.textContent).toContain('firecrawl_n150_live_web_agent_audit.json');
    expect(container.textContent).toContain('6.17M+ Markdown chars');
  });

  it('starts and pauses live playback and toggles speed', () => {
    const { container } = render(<LiveAttackReplay/>);
    const playBtn = screen.getByRole('button', { name: /Play Live Attack Race/i });
    fireEvent.click(playBtn);
    expect(screen.getByRole('button', { name: /Pause Replay/i })).toBeTruthy();
    expect(container.querySelector('.lr')?.getAttribute('data-step')).toBe('0');

    const speedBtn = screen.getByRole('button', { name: /1× speed/i });
    fireEvent.click(speedBtn);
    expect(screen.getByRole('button', { name: /2× speed/i })).toHaveAttribute('aria-pressed', 'true');
  });
});
