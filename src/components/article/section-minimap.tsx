import { useEffect, useState } from 'react';
import { articleSections } from '@/lib/research-data';

const firstSection = articleSections[0] ?? { id: 'abstract', number: '00', label: 'Abstract' };
const lastSection = articleSections[articleSections.length - 1] ?? firstSection;

/**
 * Left-gutter chapter index. Fixed to the viewport, hidden below 1360px so the
 * prose column and Tufte sidenotes keep their full measure. Scroll tracking runs
 * inside one rAF and only commits when the active id actually changes.
 */
export function SectionMinimap() {
  const [activeId, setActiveId] = useState<string>(firstSection.id);

  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const threshold = 132;
      let current: string = firstSection.id;
      for (const section of articleSections) {
        const node = document.getElementById(section.id);
        if (!node) continue;
        if (node.getBoundingClientRect().top - threshold <= 0) current = section.id;
      }
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
        current = lastSection.id;
      }
      setActiveId(previous => (previous === current ? previous : current));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return <nav className="ar-minimap" aria-label="Section index">
    <span className="ar-minimap-title">Contents</span>
    <ol>
      {articleSections.map(section => <li key={section.id}>
        <a href={`#${section.id}`} aria-current={activeId === section.id ? 'location' : undefined}>
          <span className="ar-minimap-num">{section.number}</span>
          <span className="ar-minimap-label">{section.label}</span>
        </a>
      </li>)}
    </ol>
  </nav>;
}
