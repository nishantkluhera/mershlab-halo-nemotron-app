import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { chapters, navChapters } from '@/lib/research-data';
import { ContainmentMark } from './primitives';

export function ScrollChrome() {
  const [activeId, setActiveId] = useState<(typeof chapters)[number]['id']>('premise');
  const activeIndex = Math.max(0, chapters.findIndex(chapter => chapter.id === activeId));
  const active = chapters[activeIndex] ?? chapters[0];

  useEffect(() => {
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const nodes = chapters.map(chapter => ({ id: chapter.id, node: document.getElementById(chapter.id) }));
        let current: (typeof chapters)[number]['id'] = 'premise';
        for (const item of nodes) {
          if (item.node && item.node.getBoundingClientRect().top <= 220) current = item.id;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) current = 'platforms';
        setActiveId(current);
      });
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => { window.cancelAnimationFrame(frame); window.removeEventListener('scroll', update); window.removeEventListener('resize', update); };
  }, []);

  function jump(id: string) {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setActiveId(id as (typeof chapters)[number]['id']);
  }

  return <>
    <header className="floating-nav" aria-label="Publication navigation">
      <Link to="/" className="nav-brand" aria-label="Closed-Loop Distillation overview"><ContainmentMark/><span>Closed-Loop Distillation</span></Link>
      <nav className="nav-links" aria-label="Chapters">{navChapters.map(chapter => <a href={`#${chapter.id}`} key={chapter.id} className={activeId === chapter.id ? 'active' : ''} aria-current={activeId === chapter.id ? 'location' : undefined} onClick={event => { event.preventDefault(); jump(chapter.id); }}>{chapter.label.charAt(0) + chapter.label.slice(1).toLowerCase()}</a>)}</nav>
      <Link to="/details" className="nav-details">Details <ArrowRight/></Link>
    </header>
    <nav className="progress-capsule" aria-label="Chapter progress" style={{ '--chapter-progress': `${((activeIndex + 1) / chapters.length) * 100}%` } as CSSProperties}>
      <span className="progress-current"><b>{active?.number}</b> · {active?.label}</span>
      <div className="progress-steps">{chapters.map(chapter => <button type="button" key={chapter.id} className={activeId === chapter.id ? 'active' : ''} onClick={() => jump(chapter.id)} aria-label={`Jump to ${chapter.number} ${chapter.label}`} aria-current={activeId === chapter.id ? 'step' : undefined}>{chapter.number}</button>)}</div>
      <span className="progress-line" aria-hidden="true"/>
    </nav>
  </>;
}
