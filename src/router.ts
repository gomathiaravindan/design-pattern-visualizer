import { useEffect, useState } from 'react';

export type Route =
  | { page: 'home' }
  | { page: 'premium' }
  | { page: 'pattern'; id: string; step: number };

/** Reads "#/observer/3" style links. Steps in the URL are 1-based. */
export function parseHash(hash: string): Route {
  const parts = hash.replace(/^#\/?/, '').split('/').filter(Boolean);
  if (parts.length === 0) return { page: 'home' };
  if (parts[0] === 'premium') return { page: 'premium' };
  const step = Number.parseInt(parts[1] ?? '1', 10);
  return { page: 'pattern', id: parts[0], step: Number.isFinite(step) && step > 0 ? step : 1 };
}

export function patternHref(id: string, step = 1): string {
  return `#/${id}/${step}`;
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseHash(window.location.hash));
  useEffect(() => {
    const onChange = () => setRoute(parseHash(window.location.hash));
    window.addEventListener('hashchange', onChange);
    return () => window.removeEventListener('hashchange', onChange);
  }, []);
  return route;
}

export function go(href: string) {
  if (window.location.hash !== href) window.location.hash = href;
}
