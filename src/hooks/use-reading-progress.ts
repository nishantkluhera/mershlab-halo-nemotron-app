import { useEffect, useRef } from 'react';

/**
 * Scroll-linked reading progress. Writes scaleX straight to the node inside a
 * requestAnimationFrame, so scrolling never re-renders the article.
 */
export function useReadingProgress<T extends HTMLElement>() {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let frame = 0;
    const paint = () => {
      frame = 0;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      const ratio = max > 0 ? (window.scrollY || doc.scrollTop) / max : 0;
      node.style.transform = `scaleX(${Math.min(1, Math.max(0, ratio)).toFixed(4)})`;
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(paint);
    };
    paint();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
}
