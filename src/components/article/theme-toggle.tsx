import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { THEME_STORAGE_KEY, applyTheme, currentTheme, type Theme } from '@/lib/theme';

/**
 * Light/dark control for the 48px header. Both glyphs are always in the DOM and
 * CSS picks one from <html data-theme>, so server markup never flickers or
 * mismatches hydration; state only drives aria-pressed after mount.
 */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    setTheme(currentTheme());
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const followSystem = (event: MediaQueryListEvent) => {
      try {
        if (window.localStorage.getItem(THEME_STORAGE_KEY)) return;
      } catch {
        return;
      }
      const next = event.matches ? 'dark' : 'light';
      applyTheme(next, false);
      setTheme(next);
    };
    query.addEventListener('change', followSystem);
    return () => query.removeEventListener('change', followSystem);
  }, []);

  const toggle = () => {
    const next = (theme ?? currentTheme()) === 'dark' ? 'light' : 'dark';
    applyTheme(next, true);
    setTheme(next);
  };

  return <button
    type="button"
    className={`ar-theme ${className}`.trim()}
    onClick={toggle}
    aria-pressed={theme === null ? undefined : theme === 'dark'}
    aria-label="Toggle dark theme"
    title="Light / dark"
  >
    <Sun aria-hidden="true" className="ar-theme-sun"/>
    <Moon aria-hidden="true" className="ar-theme-moon"/>
  </button>;
}
