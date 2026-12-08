export type Theme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'mershlab-theme';

/**
 * Inlined into <head> before the stylesheet paints. Resolves the stored choice,
 * falls back to the OS preference, and stamps <html> so neither page ever flashes
 * the wrong canvas. Kept dependency-free and small enough to survive in markup.
 */
export const themeBootstrapScript = `(function(){try{var k="${THEME_STORAGE_KEY}",s=localStorage.getItem(k),m=window.matchMedia("(prefers-color-scheme: dark)").matches,t=s==="light"||s==="dark"?s:(m?"dark":"light"),r=document.documentElement;r.dataset.theme=t;r.style.colorScheme=t;}catch(e){var r=document.documentElement;r.dataset.theme="light";}})();`;

function storedTheme(): Theme | null {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

/** The theme actually on screen right now. Stays undefined during SSR. */
export function currentTheme(): Theme {
  if (typeof document === 'undefined') return 'light';
  const stamped = document.documentElement.dataset['theme'];
  if (stamped === 'light' || stamped === 'dark') return stamped;
  if (typeof window === 'undefined') return 'light';
  const stored = storedTheme();
  if (stored) return stored;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function applyTheme(theme: Theme, persist: boolean) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset['theme'] = theme;
  root.style.colorScheme = theme;
  if (!persist) return;
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private browsing and storage-blocked contexts keep the in-memory theme only.
  }
}
