import { useEffect, useState } from 'react';

/**
 * Scroll-spy for a fixed list of section ids. Measurement runs inside one rAF
 * and only commits when the active id actually changes, so scrolling the ledger
 * never re-renders every section. A missing IntersectionObserver is irrelevant
 * here: the rail reads geometry directly and works in jsdom (all zeros).
 */
export function useScrollSpy(ids: readonly string[], fallback: string, threshold = 148) {
  const [activeId, setActiveId] = useState(fallback);
  const key = ids.join('|');

  useEffect(() => {
    const list = key.split('|').filter(Boolean);
    let frame = 0;
    const measure = () => {
      frame = 0;
      let current = list[0] ?? fallback;
      for (const id of list) {
        const node = document.getElementById(id);
        if (!node) continue;
        if (node.getBoundingClientRect().top - threshold <= 0) current = id;
      }
      const doc = document.documentElement;
      if (window.scrollY + window.innerHeight >= doc.scrollHeight - 4) {
        current = list[list.length - 1] ?? current;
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
  }, [key, fallback, threshold]);

  return activeId;
}
