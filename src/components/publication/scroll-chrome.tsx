import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from '@tanstack/react-router';
import { chapters, navChapters } from '@/lib/research-data';
import { ContainmentMark } from './primitives';

export function ScrollChrome() {
  const [activeId, setActiveId] = useState<(typeof chapters)[number]['id']>('premise');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => {
        const nodes = chapters.map(chapter => ({ id: chapter.id, node: document.getElementById(chapter.id) }));
        let current: (typeof chapters)[number]['id'] = 'premise';
        for (const item of nodes) {
          if (item.node && item.node.getBoundingClientRect().top <= 160) current = item.id;
        }
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 80) current = 'platforms';
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        setScrollProgress(scrollable > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollable)) : 0);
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

  return <header className="editorial-header" aria-label="Publication navigation">
    <div className="editorial-nav">
      <Link to="/" className="nav-brand" aria-label="Closed-Loop Distillation overview"><ContainmentMark/><span>Closed-Loop Distillation</span></Link>
      <nav className="nav-links" aria-label="Chapters">{navChapters.map(chapter => <a href={`#${chapter.id}`} key={chapter.id} className={activeId === chapter.id ? 'active' : ''} aria-current={activeId === chapter.id ? 'location' : undefined} onClick={event => { event.preventDefault(); jump(chapter.id); }}>{chapter.label.charAt(0) + chapter.label.slice(1).toLowerCase()}</a>)}</nav>
      <Link to="/details" className="nav-details">Details <ArrowRight/></Link>
    </div>
    <span className="header-progress" style={{ '--scroll-progress': `${scrollProgress * 100}%` } as CSSProperties} aria-hidden="true"/>
  </header>;
}
