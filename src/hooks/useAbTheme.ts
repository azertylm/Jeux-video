import { useEffect, useState } from 'react';

export type AbTheme = 'jour' | 'nuit';

export function useAbTheme(): AbTheme {
  const [theme, setTheme] = useState<AbTheme>(() => {
    const attr = document.documentElement.getAttribute('data-ab-theme');
    return attr === 'nuit' ? 'nuit' : 'jour';
  });

  useEffect(() => {
    const root = document.documentElement;
    const sync = () => {
      const current = root.getAttribute('data-ab-theme') === 'nuit' ? 'nuit' : 'jour';
      setTheme(current);
      root.classList.toggle('dark', current === 'nuit');
    };

    sync();

    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === 'attributes' && m.attributeName === 'data-ab-theme') {
          sync();
        }
      }
    });

    observer.observe(root, { attributes: true, attributeFilter: ['data-ab-theme'] });
    return () => observer.disconnect();
  }, []);

  return theme;
}
